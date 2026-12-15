"use client";

import { useMemo, useState } from "react";
import { ChevronDown, FilePenLine, Search, SquareCheck } from "lucide-react";
import { avatarBg } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger, MenuButton } from "@/components/overlay/Popover";
import { RECORD_CATALOG, type CatalogRecord } from "@/data/whiteboards-records";
import { WbDialog } from "./WbDialog";

const CUSTOMERS = RECORD_CATALOG.filter((r) => r.kind === "customer");

/* ── Add a record ─────────────────────────────────────────────── */

const TABS = [
  { key: "all", label: "All" },
  { key: "customer", label: "Customers" },
  { key: "contact", label: "Contacts" },
  { key: "contract", label: "Contracts" },
  { key: "task", label: "Tasks" },
] as const;

function RecordMark({ r }: { r: CatalogRecord }) {
  if (r.kind === "customer") return <span className={`size-5 shrink-0 rounded-md mesh-g${r.mesh ?? 1}`} />;
  if (r.kind === "contact") return <span className="size-5 shrink-0 rounded-full" style={avatarBg(r.avatar ?? 1)} />;
  if (r.kind === "task") return <SquareCheck className="size-4 shrink-0 text-textMuted" />;
  return <FilePenLine className="size-4 shrink-0 text-textMuted" />;
}

export function AddRecordDialog({ open, onOpenChange, customer, onPick }: { open: boolean; onOpenChange: (v: boolean) => void; customer?: string | null; onPick: (r: CatalogRecord) => void }) {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const [active, setActive] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQ("");
      setTab("all");
      setActive(0);
    }
  }

  const { sections, flat } = useMemo(() => {
    const s = q.trim().toLowerCase();
    const rows = RECORD_CATALOG.filter((r) => (tab === "all" || r.kind === tab) && (!s || `${r.title} ${r.sub}`.toLowerCase().includes(s)));
    const mine = customer ? rows.filter((r) => r.title === customer || r.sub.endsWith(`· ${customer}`)) : [];
    // The board's own customer comes first, once.
    const seen = new Set<CatalogRecord>();
    const first = mine.filter((r) => (seen.has(r) ? false : (seen.add(r), true))).slice(0, 3);
    const rest = rows.filter((r) => !first.includes(r));
    const secs: { label: string | null; rows: CatalogRecord[] }[] = first.length ? [{ label: customer!, rows: first }, { label: "Everything else", rows: rest }] : [{ label: null, rows: rest }];
    return { sections: secs.filter((x) => x.rows.length), flat: [...first, ...rest] };
  }, [q, tab, customer]);

  const pick = (r: CatalogRecord | undefined) => {
    if (!r) return;
    onPick(r);
    onOpenChange(false);
  };

  let idx = -1;
  return (
    <WbDialog open={open} onOpenChange={onOpenChange} width={520} title="Add a record" description="Cards stay in sync with the CRM. Double-click one to open it.">
      <label className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-borderDark px-3 focus-within:border-textMuted">
        <Search className="size-4 shrink-0 text-textMuted" />
        <input
          autoFocus
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(flat.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              pick(flat[active]);
            }
          }}
          placeholder="Search customers, contacts, contracts and tasks"
          aria-label="Search records"
          className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
        />
      </label>
      <div role="tablist" aria-label="Record type" className="flex flex-wrap gap-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => {
              setTab(t.key);
              setActive(0);
            }}
            className="h-7 rounded-full border border-borderDark px-3 text-caption text-textSecondary transition-colors hover:bg-panelBg aria-selected:border-textPrimary aria-selected:text-textPrimary"
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="listbox" aria-label="Records" className="-mx-1 flex h-80 flex-col overflow-y-auto px-1">
        {flat.length === 0 && <p className="px-2 py-6 text-center text-label text-textMuted">Nothing matches.</p>}
        {sections.map((sec, si) => (
          <div key={sec.label ?? "all"} className="contents">
            {sec.label && <span className={`px-2 ${si ? "pt-3" : "pt-1"} pb-1 text-micro tracking-wide text-textMuted uppercase`}>{sec.label}</span>}
            {sec.rows.map((r) => {
              idx += 1;
              const i = idx;
              return (
                <button
                  key={`${r.kind}-${r.title}-${r.sub}`}
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => pick(r)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left aria-selected:bg-panelBg"
                >
                  <RecordMark r={r} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-label text-textPrimary">{r.title}</span>
                    <span className="truncate text-caption text-textMuted">{r.sub}</span>
                  </span>
                  <span className="shrink-0 text-caption text-textMuted capitalize">{r.kind}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </WbDialog>
  );
}

/* ── Customer picker (shared by the task and link dialogs) ──── */

function CustomerSelect({ value, onChange, size = "text-label" }: { value: string | null; onChange: (v: string | null) => void; size?: string }) {
  const cur = CUSTOMERS.find((c) => c.title === value);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="flex items-center gap-2 text-left data-[state=open]:border-textMuted">
          {cur && <span className={`size-4 shrink-0 rounded mesh-g${cur.mesh}`} />}
          <span className={`min-w-0 flex-1 truncate ${size} ${cur ? "text-textPrimary" : "text-textMuted"}`}>{cur?.title ?? "Choose a customer"}</span>
          <ChevronDown className="size-4 shrink-0 text-textMuted" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-72 w-72 overflow-y-auto">
        {CUSTOMERS.map((c) => (
          <MenuButton key={c.title} selected={c.title === value} icon={<span className={`size-4 shrink-0 rounded mesh-g${c.mesh}`} />} onClick={() => onChange(c.title)}>
            {c.title}
          </MenuButton>
        ))}
      </PopoverContent>
    </Popover>
  );
}

/* ── Turn into a task ─────────────────────────────────────────── */

const DUE = ["Today", "Tomorrow", "In 3 days", "Next week"];

export function TaskDialog({
  open, onOpenChange, text, customer, onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  text: string;
  customer: string | null;
  onCreate: (t: { title: string; customer: string | null; due: string }) => void;
}) {
  const [title, setTitle] = useState(text);
  const [cust, setCust] = useState(customer);
  const [due, setDue] = useState("In 3 days");
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTitle(text);
      setCust(customer);
      setDue("In 3 days");
    }
  }
  return (
    <WbDialog open={open} onOpenChange={onOpenChange} width={420} title="Turn into a task" description="The sticky becomes a task card, and the task shows in Tasks.">
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          onCreate({ title: title.trim(), customer: cust, due });
          onOpenChange(false);
        }}
      >
        <label className="flex flex-col gap-1.5 text-label text-textSecondary">
          Task
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={(e) => {
              const t = e.currentTarget;
              t.setSelectionRange(t.value.length, t.value.length);
              t.scrollLeft = t.scrollWidth;
            }}
            className="h-control-lg rounded-lg border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none focus:border-textMuted"
          />
        </label>
        <div className="flex flex-col gap-1.5 text-label text-textSecondary">
          Customer
          <CustomerSelect value={cust} onChange={setCust} />
        </div>
        <div className="flex flex-col gap-1.5 text-label text-textSecondary">
          Due
          <div role="radiogroup" aria-label="Due" className="flex flex-wrap gap-1.5">
            {DUE.map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={due === d}
                onClick={() => setDue(d)}
                className="h-8 rounded-full border border-borderDark px-3 text-caption text-textSecondary transition-colors hover:bg-panelBg aria-checked:border-textPrimary aria-checked:text-textPrimary"
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={() => onOpenChange(false)} className="h-control-lg rounded-lg border border-borderDark px-3.5 text-label text-textPrimary transition-colors hover:bg-panelBg">
            Cancel
          </button>
          <button type="submit" disabled={!title.trim()} className="h-control-lg rounded-lg bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity disabled:opacity-40">
            Create task
          </button>
        </div>
      </form>
    </WbDialog>
  );
}

/* ── Link to a customer ───────────────────────────────────────── */

export function LinkCustomerDialog({
  open, onOpenChange, customer, onLink,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  customer: string | null;
  onLink: (c: { name: string; mesh: number } | null) => void;
}) {
  const [cust, setCust] = useState(customer);
  const [about, setAbout] = useState<string>("account");
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setCust(customer);
      setAbout("account");
    }
  }
  const contracts = RECORD_CATALOG.filter((r) => r.kind === "contract" && cust && r.sub.endsWith(`· ${cust}`));
  const radio = "flex w-full items-center gap-2.5 rounded-lg border border-borderDark px-3 py-2 text-left transition-colors hover:bg-panelBg aria-checked:border-textPrimary";
  return (
    <WbDialog open={open} onOpenChange={onOpenChange} width={420} title="Link to a customer" description="The board shows on the customer's page, and on the contract's if you pick one.">
      <div className="flex min-h-0 flex-col gap-4">
        <CustomerSelect value={cust} onChange={(v) => (setCust(v), setAbout("account"))} size="text-body" />
        {cust && (
          <div className="flex min-h-0 flex-col gap-1.5">
            <span className="text-label text-textSecondary">About</span>
            <div role="radiogroup" aria-label="Contract" className="flex max-h-56 flex-col gap-1.5 overflow-y-auto">
              <button type="button" role="radio" aria-checked={about === "account"} onClick={() => setAbout("account")} className={radio}>
                <span className="flex-1 text-label text-textPrimary">The whole account</span>
              </button>
              {contracts.map((c) => (
                <button key={c.sub} type="button" role="radio" aria-checked={about === c.sub} onClick={() => setAbout(c.sub)} className={radio}>
                  <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.title}</span>
                  <span className="shrink-0 text-caption text-textMuted">{c.sub.split(" · ")[0]}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-2 pt-1">
          {customer && (
            <button
              type="button"
              onClick={() => {
                onLink(null);
                onOpenChange(false);
              }}
              className="mr-auto rounded-md px-1 text-label text-textSecondary transition-colors hover:text-textPrimary"
            >
              Unlink
            </button>
          )}
          <button type="button" onClick={() => onOpenChange(false)} className="ml-auto h-control-lg rounded-lg border border-borderDark px-3.5 text-label text-textPrimary transition-colors hover:bg-panelBg">
            Cancel
          </button>
          <button
            type="button"
            disabled={!cust}
            onClick={() => {
              const c = CUSTOMERS.find((x) => x.title === cust);
              if (c) onLink({ name: c.title, mesh: c.mesh ?? 1 });
              onOpenChange(false);
            }}
            className="h-control-lg rounded-lg bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity disabled:opacity-40"
          >
            Link
          </button>
        </div>
      </div>
    </WbDialog>
  );
}

/* ── Keyboard shortcuts ───────────────────────────────────────── */

const SHORTCUTS: [string, [string, string][]][] = [
  ["Tools", [["Select", "V"], ["Hand (or hold Space)", "H"], ["Sticky note", "N"], ["Text", "T"], ["Shape", "R"], ["Connector", "A"], ["Draw", "D"], ["Eraser", "E"], ["Section", "F"]]],
  [
    "Edit",
    [
      ["Edit text", "Enter or double-click"], ["Undo / redo", "⌘Z / ⇧⌘Z"], ["Copy / cut / paste", "⌘C / ⌘X / ⌘V"], ["Duplicate", "⌘D"], ["Delete", "⌫"],
      ["Select all", "⌘A"], ["Add to selection", "Shift-click"], ["Group / ungroup", "⌘G / ⇧⌘G"], ["Bring forward / to front", "⌘] / ⇧⌘]"],
      ["Send backward / to back", "⌘[ / ⇧⌘["], ["Lock or unlock", "⇧⌘L"], ["Nudge", "Arrow keys (Shift: 10)"], ["Move without snapping", "Hold ⌘ while dragging"],
    ],
  ],
  [
    "Text and layout",
    [
      ["Bold / italic / underline", "⌘B / ⌘I / ⌘U"], ["Strikethrough", "⇧⌘X"], ["Next list item / end the list", "Enter / Enter on an empty item"],
      ["Align left / centre / right", "⌥A / ⌥H / ⌥D"], ["Align top / middle / bottom", "⌥W / ⌥V / ⌥S"], ["Distribute across / down", "⌥⇧H / ⌥⇧V"],
    ],
  ],
  [
    "View",
    [
      ["Zoom in / out", "⌘+ / ⌘−"], ["Zoom with the mouse", "⌘ + scroll, or pinch"], ["Zoom to fit", "⌘0 or ⇧1"], ["Zoom to selection", "⇧2"],
      ["Pan", "Scroll, or drag with Space"], ["On a touch screen", "Pinch to zoom, drag with two fingers"], ["Keyboard shortcuts", "?"],
    ],
  ],
];

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <WbDialog open={open} onOpenChange={onOpenChange} width={720} title="Keyboard shortcuts">
      <div className="grid min-h-0 gap-x-8 gap-y-5 overflow-y-auto sm:grid-cols-2">
        {SHORTCUTS.map(([title, rows]) => (
          <section key={title} className="flex flex-col gap-1">
            <h3 className="text-caption text-textMuted">{title}</h3>
            <dl className="flex flex-col">
              {rows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 border-b border-borderDark py-1.5 last:border-0">
                  <dt className="text-label text-textSecondary">{k}</dt>
                  <dd className="text-right text-caption text-textPrimary tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </WbDialog>
  );
}
