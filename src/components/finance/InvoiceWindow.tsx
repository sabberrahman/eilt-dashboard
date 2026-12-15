"use client";

// Invoice viewer and draft editor. Opens as a side drawer; the Layout menu turns it into a full
// screen view, a floating pop-up or a minimized pill.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check, ChevronDown, ChevronUp, Ellipsis, FileDown, Link2, Maximize2, MessageSquare, Minimize2, Minus, PanelRight, PanelRightClose, PanelRightOpen, PictureInPicture2, Plus, Receipt, Save, Scan, X,
} from "lucide-react";
import { Send } from "./icons";
import { cn } from "@/components/ui/cn";
import { Switch } from "@/components/ui/form";
import { StagePill } from "@/components/ui/badge";
import { STATUS_TONE } from "@/components/helpdesk/TicketParts";
import { TICKETS } from "@/data/helpdesk";
import { Drawer, DRAWER_HOST_ID } from "@/components/overlay/Drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import { toast } from "@/components/overlay/Toast";
import type { Invoice } from "@/data/finance-invoices";
import { contactName } from "@/data/finance-customers";
import { activity, detailRows, headerAmount, type InvoiceDoc } from "./invoice-doc";
import { DEFAULT_LOOK, InvoicePaper, totals, type Accent, type Look, type PaperLayout, type Rates } from "./InvoicePaper";
import { InvoiceBadge } from "./parts";
import { CurrencySelect } from "./CurrencySelect";

export type WinLayout = "drawer" | "full" | "popup" | "min";

const ICON_BTN =
  "flex size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg";

/* ── Right panels ─────────────────────────────────────────────── */

function DetailsPanel({ inv }: { inv: Invoice }) {
  // The customer's billing questions sit under the invoice they are about.
  const tickets = TICKETS.filter((t) => t.customer === inv.customer && t.queue === "Billing");
  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-caption text-textMuted">Amount</span>
        <span className="text-[26px] leading-8 font-medium text-textPrimary tabular-nums">{headerAmount(inv.amount)}</span>
        <InvoiceBadge status={inv.status} className="w-fit" />
      </div>
      <section aria-label="Details" className="flex flex-col gap-3">
        <h2 className="text-label font-medium text-textPrimary">Details</h2>
        <dl className="grid grid-cols-[92px_minmax(0,1fr)] gap-x-3 gap-y-2.5 text-label leading-5">
          {detailRows(inv).map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-textMuted">{k}</dt>
              <dd className="min-w-0 break-words text-textPrimary">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-label="Activity" className="flex flex-col gap-3">
        <h2 className="text-label font-medium text-textPrimary">Activity</h2>
        <ol className="flex flex-col">
          {activity(inv).map((a, i, all) => (
            <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
              {i < all.length - 1 && <span className="absolute top-4 bottom-0 left-[5px] w-px bg-borderDark" />}
              <span
                className={cn(
                  "relative mt-1.5 size-[11px] shrink-0 rounded-full border-2",
                  a.dot === "done" ? "border-green-500 bg-green-500" : a.dot === "late" ? "border-red-500 bg-appBg" : "border-blue-500 bg-appBg",
                )}
              />
              <span className="flex min-w-0 flex-col">
                <span className="text-label leading-5 text-textPrimary">{a.title}</span>
                <span className="text-caption text-textMuted">{a.sub}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
      {tickets.length > 0 && (
        <section aria-label="Support tickets" className="flex animate-fade-in flex-col gap-2">
          <h2 className="text-label font-medium text-textPrimary">Support tickets</h2>
          <ul className="-mx-2 flex flex-col">
            {tickets.map((t) => (
              <li key={t.id}>
                <Link href={`/helpdesk/${t.id}`} className="flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-panelBg">
                  <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{t.subject}</span>
                  <span title={t.statusTitle} className="flex shrink-0">
                    <StagePill tone={STATUS_TONE[t.status] ?? "neutral"} animate>
                      {t.status}
                    </StagePill>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-caption text-textMuted">{label}</span>
      {children}
    </div>
  );
}

function Sketch({ layout, on }: { layout: PaperLayout; on: boolean }) {
  const bar = (w: string, tone = "bg-textMuted/25", h = "h-1") => <span className={cn("block rounded-full", h, w, tone)} />;
  return (
    <span className={cn("flex h-16 w-full flex-col gap-1.5 rounded-md border bg-card p-2 transition-colors", on ? "border-textPrimary/60" : "border-borderDark")}>
      {layout === "classic" && (
        <>
          <span className="flex justify-between">
            {bar("w-6", "bg-textPrimary/60")}
            <span className="size-2 rounded-sm bg-textMuted/30" />
          </span>
          {bar("w-10")}
          {bar("w-12", "bg-textPrimary/40")}
          <span className="mt-auto flex flex-col gap-1 border-t-2 border-textPrimary/40 pt-1">
            {bar("w-full")}
            {bar("w-full")}
          </span>
        </>
      )}
      {layout === "split" && (
        <>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-sm bg-textMuted/30" />
            {bar("w-6", "bg-textPrimary/60")}
          </span>
          <span className="flex justify-between">
            {bar("w-6")}
            {bar("w-6")}
          </span>
          <span className="mt-auto flex flex-col gap-1">
            {bar("w-full")}
            {bar("w-full")}
            <span className="self-end">{bar("w-8", "bg-textPrimary/40")}</span>
          </span>
        </>
      )}
      {layout === "ledger" && (
        <>
          <span className="flex justify-between">
            {bar("w-6")}
            {bar("w-6")}
          </span>
          {bar("w-full")}
          <span className="self-end">{bar("w-10", "bg-textPrimary/60", "h-1.5")}</span>
          <span className="mt-auto flex justify-between border-t border-borderDark pt-1">
            {bar("w-3")}
            {bar("w-3")}
            {bar("w-3")}
          </span>
        </>
      )}
    </span>
  );
}

const LAYOUTS: { v: PaperLayout; label: string; title: string }[] = [
  { v: "classic", label: "Classic", title: "Amount due up top, dividers between rows" },
  { v: "split", label: "Split", title: "From and To on either side, quiet rows" },
  { v: "ledger", label: "Ledger", title: "Big total, dates along the bottom" },
];
const ACCENTS: { v: Accent; label: string; bg: string }[] = [
  { v: "ink", label: "Ink", bg: "bg-textPrimary" },
  { v: "blue", label: "Blue", bg: "bg-blue-500" },
  { v: "violet", label: "Violet", bg: "bg-violet-500" },
  { v: "green", label: "Green", bg: "bg-green-500" },
  { v: "orange", label: "Orange", bg: "bg-orange-500" },
];

function Seg<T extends string>({ label, items, value, onChange }: { label: string; items: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-lg border border-borderDark bg-panelBg p-0.5">
      {items.map(([v, l]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "h-7 flex-1 rounded-md text-caption transition-[background-color,color,box-shadow] duration-200",
            value === v ? "bg-appBg text-textPrimary shadow-xs" : "text-textMuted hover:text-textSecondary",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function CustomizePanel({ look, setLook, doc, setDoc }: { look: Look; setLook: (l: Look) => void; doc: InvoiceDoc; setDoc: (p: Partial<InvoiceDoc>) => void }) {
  const set = (p: Partial<Look>) => setLook({ ...look, ...p });
  const shows: [keyof Look, string][] = [
    ["logo", "Logo"],
    ["lineDetails", "Line details"],
    ["discount", "Discount"],
    ["tax", "Tax"],
    ["notes", "Notes"],
    ["payment", "Payment details"],
  ];
  return (
    <>
      <Group label="Layout">
        <div className="grid grid-cols-3 gap-2">
          {LAYOUTS.map((l) => (
            <button
              key={l.v}
              type="button"
              aria-pressed={look.layout === l.v}
              title={l.title}
              onClick={() => set({ layout: l.v })}
              className="flex flex-col items-center gap-1.5 rounded-lg text-caption transition-transform duration-200 hover:-translate-y-0.5"
            >
              <Sketch layout={l.v} on={look.layout === l.v} />
              <span className={look.layout === l.v ? "text-textPrimary" : "text-textMuted"}>{l.label}</span>
            </button>
          ))}
        </div>
      </Group>
      <Group label="Accent">
        <div role="radiogroup" aria-label="Accent" className="flex gap-2">
          {ACCENTS.map((a) => (
            <button
              key={a.v}
              type="button"
              role="radio"
              aria-checked={look.accent === a.v}
              aria-label={a.label}
              title={a.label}
              onClick={() => set({ accent: a.v })}
              className={cn(
                "flex size-7 items-center justify-center rounded-full ring-offset-2 ring-offset-appBg transition-[box-shadow,transform] duration-200 hover:scale-110",
                a.bg,
                look.accent === a.v && "ring-2 ring-textMuted/60",
              )}
            >
              {look.accent === a.v && <Check className="size-3.5 text-appBg" />}
            </button>
          ))}
        </div>
      </Group>
      <Group label="Typeface">
        <Seg label="Typeface" items={[["sans", "Sans"], ["mono", "Mono"]]} value={look.mono ? "mono" : "sans"} onChange={(v) => set({ mono: v === "mono" })} />
      </Group>
      <Group label="Spacing">
        <Seg label="Spacing" items={[["roomy", "Roomy"], ["compact", "Compact"]]} value={look.compact ? "compact" : "roomy"} onChange={(v) => set({ compact: v === "compact" })} />
      </Group>
      <Group label="Show">
        <div className="flex flex-col gap-2.5">
          {shows.map(([k, l]) => (
            <label key={k} className="flex items-center justify-between gap-3 text-label text-textSecondary">
              {l}
              <Switch label={l} checked={look[k] as boolean} onChange={(v) => set({ [k]: v } as Partial<Look>)} />
            </label>
          ))}
        </div>
      </Group>
      <Group label="Currency">
        <CurrencySelect value={look.currency} onChange={(v) => set({ currency: v })} />
      </Group>
      <Group label="Payment terms">
        <div className="flex flex-wrap gap-1.5">
          {[7, 14, 30, 45, 60].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={doc.dueIn === n}
              onClick={() => setDoc({ dueIn: n })}
              className={cn(
                "h-7 rounded-md border px-2 text-caption transition-colors",
                doc.dueIn === n ? "border-textPrimary bg-textPrimary text-appBg" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg",
              )}
            >
              Net {n}
            </button>
          ))}
        </div>
      </Group>
    </>
  );
}

/* ── Side panel shell (resizable, collapses to 0) ─────────────── */

function SidePanel({ label, width, shown, padding, children }: { label: string; width: number; shown: boolean; padding: string; children: React.ReactNode }) {
  const [w, setW] = useState(width);
  const drag = (e: React.PointerEvent) => {
    e.preventDefault();
    const x0 = e.clientX;
    const w0 = w;
    const move = (ev: PointerEvent) => setW(Math.min(480, Math.max(240, w0 + x0 - ev.clientX)));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  return (
    <aside
      aria-label={label}
      aria-hidden={!shown}
      className={cn(
        "relative hidden min-h-0 shrink-0 overflow-hidden border-borderDark bg-appBg md:block transition-[width] duration-(--motion-panel) ease-smooth motion-reduce:transition-none",
        shown && "border-l",
      )}
      style={{ width: shown ? w : 0 }}
    >
      <div aria-hidden title="Drag to resize · double-click to reset" onPointerDown={drag} onDoubleClick={() => setW(width)} className="absolute top-0 left-0 z-10 h-full w-1.5 cursor-ew-resize transition-colors hover:bg-textMuted/20" />
      <div className="h-full overflow-x-hidden overflow-y-auto">
        <div className={cn("flex flex-col gap-7 transition-opacity duration-300", padding, shown ? "opacity-100" : "opacity-0")} style={{ width: w }}>
          {children}
        </div>
      </div>
    </aside>
  );
}

/* ── Window ───────────────────────────────────────────────────── */

const ZOOMS = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5];
// Fit to width: 80%, or 60% in the narrow pop-up while the side panel is open.
const FIT = 0.8;
const FIT_POPUP = 0.6;

export type InvoiceWindowProps = {
  open: boolean;
  /** The list row (sent invoices) or null for a fresh draft. */
  invoice: Invoice | null;
  doc: InvoiceDoc | null;
  /** Starting look and rates (wizard templates set these). */
  look?: Look;
  rates?: Rates;
  onClose: () => void;
  onSaveDraft?: (doc: InvoiceDoc, total: number, look: Look, rates: Rates) => void;
  onSend?: (doc: InvoiceDoc, total: number) => void;
};

export function InvoiceWindow({ open, invoice, doc: initial, look: look0, rates: rates0, onClose, onSaveDraft, onSend }: InvoiceWindowProps) {
  const router = useRouter();
  const [doc, setDoc] = useState<InvoiceDoc | null>(initial);
  const [look, setLook] = useState<Look>(DEFAULT_LOOK);
  const [rates, setRates] = useState<Rates>({ discount: "0", tax: "0" });
  const [layout, setLayout] = useState<WinLayout>("drawer");
  const [panel, setPanel] = useState(true);
  const [saved, setSaved] = useState(false);
  const [zoomSet, setZoom] = useState<number | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [drag, setDrag] = useState({ x: 0, y: 0 });

  // Reset (during render, so the first open frame already shows the new document) whenever a
  // different document opens.
  const [seen, setSeen] = useState<string | null>(null);
  if (open && initial && initial.key !== seen) {
    setSeen(initial.key);
    setDoc(initial);
    setLook(look0 ?? DEFAULT_LOOK);
    setRates(rates0 ?? { discount: "0", tax: "0" });
    setPanel(true);
    setZoom(null);
    setDrag({ x: 0, y: 0 });
    setLayout("drawer");
    setSaved(initial.key.startsWith("draft-"));
  }
  if (!open && seen !== null) setSeen(null);
  useEffect(() => setHost(document.getElementById(DRAWER_HOST_ID) ?? document.body), []);

  if (!doc)
    return (
      <>
        <Drawer open={false} onOpenChange={() => {}} label="New invoice" header={null} width={1040} minWidth={720} bodyClassName="!overflow-hidden">
          {null}
        </Drawer>
      </>
    );
  const edit = doc.status === "Draft";
  const set = (p: Partial<InvoiceDoc>) => setDoc((d) => (d ? { ...d, ...p } : d));
  const total = edit ? totals(doc, look, rates).total : (invoice?.amount ?? 0);
  const email = doc.toEmail;

  const header = (popup?: boolean) => (
    <div
      className={cn("flex h-toolbar shrink-0 items-center gap-2 border-b border-borderDark px-4", popup && "cursor-grab touch-none select-none")}
      onPointerDown={popup ? (e) => startMove(e) : undefined}
    >
      <Receipt className="size-4 shrink-0 text-textMuted" />
      <span className="truncate text-label font-medium text-textPrimary">{doc.number}</span>
      <InvoiceBadge status={edit ? (saved ? "Draft" : "Upcoming") : doc.status} />
      <span className="hidden truncate text-caption text-textMuted tabular-nums md:inline">{headerAmount(total)}</span>
      <span className="ml-auto" />
      {edit && (
        <>
          <button
            type="button"
            onClick={() => {
              onSaveDraft?.(doc, total, look, rates);
              setSaved(true);
              toast({ icon: <Save />, message: `${doc.number} saved as a draft` });
            }}
            className="flex h-control items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => {
              onSend?.(doc, total);
              toast({ icon: <Send />, message: `${doc.number} sent to ${email}` });
              onClose();
            }}
            className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
          >
            <Send className="size-4 shrink-0" />
            Send
          </button>
        </>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="More invoice actions" className={ICON_BTN}>
          <Ellipsis className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={6} className="w-56">
          <DropdownMenuItem icon={<Link2 />} onSelect={() => toast({ icon: <Link2 />, message: "Link to invoice copied" })}>
            Copy link
          </DropdownMenuItem>
          <DropdownMenuItem
            icon={<Send />}
            onSelect={() => {
              toast({ icon: <Send />, message: edit ? `${doc.number} sent to ${email}` : `${doc.number} sent again to ${email}` });
              if (edit) {
                onSend?.(doc, total);
                onClose();
              }
            }}
          >
            {edit ? "Send" : "Send again"}
          </DropdownMenuItem>
          <DropdownMenuItem
            icon={<MessageSquare />}
            onSelect={() =>
              toast({
                icon: <MessageSquare />,
                message: `Sent to ${contactName(email)} in Messages`,
                action: { label: "Open", icon: <MessageSquare />, onClick: () => router.push("/messages") },
              })
            }
          >
            Send via message
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            icon={<FileDown />}
            onSelect={() => {
              toast({ icon: <FileDown />, message: "Choose “Save as PDF” in the print dialog" });
              setTimeout(() => window.print(), 300);
            }}
          >
            Save as PDF
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button
        type="button"
        aria-pressed={panel}
        aria-label={edit ? (panel ? "Hide customize panel" : "Show customize panel") : panel ? "Hide details" : "Show details"}
        title={edit ? (panel ? "Hide Customize" : "Show Customize") : panel ? "Hide details" : "Show details"}
        onClick={() => setPanel((p) => !p)}
        className="hidden size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary md:flex"
      >
        {panel ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Layout"
          title="Layout"
          className="flex h-control items-center gap-1 rounded-md px-1.5 text-textSecondary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
        >
          {layout === "full" ? <Maximize2 className="size-4" /> : layout === "popup" ? <PictureInPicture2 className="size-4" /> : <PanelRight className="size-4" />}
          <ChevronDown className="size-3.5 text-textMuted" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={6}>
          {(
            [
              ["drawer", "Side drawer", <PanelRight key="i" />],
              ["full", "Full screen", <Maximize2 key="i" />],
              ["popup", "Pop-up", <PictureInPicture2 key="i" />],
            ] as [WinLayout, string, React.ReactNode][]
          ).map(([v, l, icon]) => (
            <DropdownMenuItem key={v} icon={icon} onSelect={() => { setLayout(v); setZoom(null); }} shortcut={layout === v ? <Check className="size-4 text-textPrimary" /> : undefined}>
              {l}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem icon={<Minimize2 />} onSelect={() => setLayout("min")}>
            Minimize
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" aria-label="Close" onClick={onClose} className="flex size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
        <X className="size-4" />
      </button>
    </div>
  );

  const zoomBtn = "flex size-control-lg items-center justify-center rounded-lg border border-borderDark bg-appBg text-textSecondary shadow-xs transition-[background-color,transform] duration-(--motion-fast) hover:bg-panelBg hover:text-textPrimary active:scale-95 disabled:pointer-events-none disabled:opacity-40";
  const fit = layout === "popup" && panel ? FIT_POPUP : FIT;
  const zoom = zoomSet ?? fit;
  const zi = ZOOMS.indexOf(zoom);

  const body = (popup?: boolean) => (
    <div className="flex min-h-0 flex-1 flex-col">
      {header(popup)}
      <div className="flex min-h-0 flex-1">
        <div className="relative min-h-0 min-w-0 flex-1">
          <div className="size-full overflow-auto bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)] [background-size:18px_18px] px-6 py-8 sm:px-16">
            <div className="mx-auto w-[760px] max-w-none transition-[zoom] duration-(--motion-base) ease-smooth" style={{ zoom }}>
              <InvoicePaper doc={doc} set={set} edit={edit} look={look} rates={rates} setRates={setRates} />
            </div>
          </div>
          <div role="toolbar" aria-label="Zoom" className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
            <button type="button" aria-label="Zoom in" title="Zoom in" disabled={zi === ZOOMS.length - 1} onClick={() => setZoom(ZOOMS[Math.min(ZOOMS.length - 1, zi + 1)])} className={zoomBtn}>
              <Plus className="size-4" />
            </button>
            <button type="button" aria-label="Zoom out" title="Zoom out" disabled={zi === 0} onClick={() => setZoom(ZOOMS[Math.max(0, zi - 1)])} className={zoomBtn}>
              <Minus className="size-4" />
            </button>
            <button type="button" aria-label="Fit to width" title={`Fit to width · ${Math.round(fit * 100)}%`} onClick={() => setZoom(null)} className={zoomBtn}>
              <Scan className="size-4" />
            </button>
          </div>
        </div>
        {edit ? (
          <SidePanel label="Customize invoice" width={272} shown={panel} padding="px-4 py-5">
            <CustomizePanel look={look} setLook={setLook} doc={doc} setDoc={set} />
          </SidePanel>
        ) : (
          invoice && (
            <SidePanel label="Invoice details" width={300} shown={panel} padding="px-5 py-6">
              <DetailsPanel inv={invoice} />
            </SidePanel>
          )
        )}
      </div>
    </div>
  );

  function startMove(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("button")) return;
    const x0 = e.clientX - drag.x;
    const y0 = e.clientY - drag.y;
    const move = (ev: PointerEvent) => setDrag({ x: ev.clientX - x0, y: ev.clientY - y0 });
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <>
      <Drawer open={open && layout === "drawer"} onOpenChange={(o) => !o && onClose()} label="New invoice" header={null} width={1040} minWidth={720} bodyClassName="!overflow-hidden">
        {layout === "drawer" && body()}
      </Drawer>
      {open &&
        host &&
        layout === "full" &&
        createPortal(
          <div role="dialog" aria-label={doc.number} className="absolute inset-0 z-[70] flex animate-fade-in flex-col bg-appBg">
            {body()}
          </div>,
          host,
        )}
      {open &&
        layout === "popup" &&
        createPortal(
          <div
            role="dialog"
            aria-label={doc.number}
            className="fixed right-4 bottom-4 z-[80] flex h-[min(780px,calc(100vh-32px))] w-[min(920px,calc(100vw-32px))] animate-[nw-rise_300ms_var(--ease-smooth)_both] flex-col overflow-hidden rounded-2xl border border-borderDark bg-appBg shadow-[0_32px_100px_-24px_rgba(0,0,0,0.35)]"
            style={{ translate: `${drag.x}px ${drag.y}px` }}
          >
            {body(true)}
          </div>,
          document.body,
        )}
      {open &&
        layout === "min" &&
        createPortal(
          <div className="fixed right-4 bottom-4 z-[80] flex w-80 animate-[nw-rise_250ms_var(--ease-smooth)_both] items-center gap-2 rounded-xl border border-borderDark bg-appBg py-2 pr-2 pl-3 shadow-xl">
            <Receipt className="size-4 shrink-0 text-textMuted" />
            <button type="button" onClick={() => setLayout("drawer")} className="min-w-0 flex-1 truncate text-left text-label text-textPrimary">
              {doc.number} <span className="text-textMuted tabular-nums">· {headerAmount(total)}</span>
            </button>
            <button type="button" aria-label="Restore invoice" title="Restore" onClick={() => setLayout("drawer")} className="flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
              <ChevronUp className="size-4" />
            </button>
            <button type="button" aria-label="Close" onClick={onClose} className="flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
              <X className="size-4" />
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
