"use client";

// The quote document on its dotted canvas. Drafts are edited in place (every field is a borderless
// input that saves as you type); sent quotes render the same fields read-only.
import { useMemo, useState } from "react";
import { Minus, Plus, Scan, X } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { avatarBg } from "@/components/ui/avatar";
import type { QuoteDetail, QuoteLine } from "@/data/quotes-types";
import { Signature } from "./Signature";

export type PaperLayout = "classic" | "split" | "ledger";
export type PaperOptions = {
  layout: PaperLayout;
  accent: "ink" | "blue" | "violet" | "green" | "orange";
  font: "sans" | "mono";
  spacing: "roomy" | "compact";
  logo: boolean;
  details: boolean;
  discount: boolean;
  tax: boolean;
  terms: boolean;
  validDays: number;
};

export const DEFAULT_OPTIONS: PaperOptions = {
  layout: "classic",
  accent: "ink",
  font: "sans",
  spacing: "roomy",
  logo: true,
  details: true,
  discount: true,
  tax: true,
  terms: true,
  validDays: 30,
};

const ACCENT_BORDER: Record<PaperOptions["accent"], string> = {
  ink: "border-textPrimary",
  blue: "border-blue-500",
  violet: "border-violet-500",
  green: "border-green-500",
  orange: "border-orange-500",
};
const ACCENT_TEXT: Record<PaperOptions["accent"], string> = {
  ink: "text-textPrimary",
  blue: "text-blue-600",
  violet: "text-violet-600",
  green: "text-green-600",
  orange: "text-orange-600",
};

const FIELD = "-mx-1 min-w-0 rounded-md bg-transparent px-1 outline-none transition-colors placeholder:text-textMuted/50 focus:bg-panelBg focus:ring-1 focus:ring-borderDark";
const field = (editable: boolean) => cn(FIELD, editable ? "hover:bg-panelBg/70" : "pointer-events-none hover:bg-transparent");
const GRID = "grid-cols-[minmax(0,1fr)_40px_80px_88px] sm:grid-cols-[minmax(0,1fr)_56px_104px_112px]";

const num = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function NumField({ value, onChange, editable, label, suffix }: { value: string; onChange: (v: string) => void; editable: boolean; label: string; suffix?: string }) {
  return (
    <span className="inline-flex items-baseline justify-end">
      <input
        inputMode="decimal"
        aria-label={label}
        readOnly={!editable}
        tabIndex={editable ? undefined : -1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(field(editable), "field-sizing-content min-w-6 text-right tabular-nums")}
      />
      {suffix && <span className="text-textMuted">{suffix}</span>}
    </span>
  );
}

export function QuotePaper({ q, editable, opts, zoom }: { q: QuoteDetail; editable: boolean; opts: PaperOptions; zoom: number }) {
  const p = q.paper;
  const [title, setTitle] = useState(p.title);
  const [lines, setLines] = useState<QuoteLine[]>(p.lines);
  const [terms, setTerms] = useState(p.terms);
  // Discount and tax are stored as amounts; the fields show them as percents.
  const sum = (k: string) => num(p.sums.find(([l]) => l === k)?.[1] ?? "0");
  const pct = (part: number, of: number) => String(of ? Math.round((part / of) * 1000) / 10 : 0);
  const [disc, setDisc] = useState(() => pct(sum("Discount%"), sum("Subtotal")));
  const [tax, setTax] = useState(() => pct(sum("Tax%"), sum("Subtotal") - sum("Discount%")));
  const compact = opts.spacing === "compact";

  const subtotal = useMemo(() => lines.reduce((a, l) => a + num(l.qty) * num(l.price), 0), [lines]);
  const discount = (subtotal * num(disc)) / 100;
  const taxAmt = ((subtotal - discount) * num(tax)) / 100;
  const total = subtotal - discount + taxAmt;
  const validUntil = p.dl.find(([k]) => k === "Valid until")?.[1] ?? "";
  const totalLine = editable ? `${usd(total)} USD, valid until ${validUntil}` : p.total;

  const setLine = (i: number, k: keyof QuoteLine, v: string) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));

  return (
    <div className="mx-auto w-[760px] max-w-none transition-[zoom] duration-(--motion-base) ease-smooth" style={{ zoom }}>
      <article
        data-quote-paper
        aria-label={`Quote ${q.id}`}
        className={cn(
          "flex w-full flex-col rounded-xl border border-borderDark bg-card px-5 py-7 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.25)] sm:px-12 sm:py-12",
          compact ? "gap-6 sm:gap-7" : "gap-9 sm:gap-10",
          opts.font === "mono" && "font-mono",
          "animate-[nw-rise_420ms_var(--ease-smooth)_both]",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className={cn("text-[26px] leading-8 font-medium", ACCENT_TEXT[opts.accent])}>Quote</span>
            <textarea
              aria-label="Quote title"
              placeholder="What it's for"
              rows={1}
              readOnly={!editable}
              tabIndex={editable ? undefined : -1}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={cn(field(editable), "block field-sizing-content w-full resize-none text-body text-textSecondary")}
            />
          </div>
          {opts.logo && (
            <span className="flex shrink-0 items-center gap-2.5">
              <span className="hidden text-right text-label text-textSecondary sm:block">{p.company}</span>
              <span aria-hidden className="block size-10 rounded-xl shadow-xs" style={avatarBg(1)} />
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="pb-1 text-caption text-textMuted">Prepared for</span>
            <span className="text-label font-medium text-textPrimary">{p.preparedFor.company}</span>
            <span className="text-label text-textSecondary">
              {p.preparedFor.person} <span className="text-textMuted">· {p.preparedFor.role}</span>
            </span>
            <span className="truncate text-label text-textMuted">{p.preparedFor.email}</span>
          </div>
          <dl className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 self-start text-label">
            {p.dl.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-textMuted">{k}</dt>
                <dd>
                  {k === "Valid until" ? (
                    <span className={cn(field(editable), "relative inline-flex text-label text-textPrimary tabular-nums", editable && "cursor-pointer")}>
                      {v}
                      {editable && <input type="date" aria-label="Valid until" className="absolute inset-0 cursor-pointer opacity-0" />}
                    </span>
                  ) : (
                    <span className={cn("text-label text-textPrimary", k !== "Billing" && "tabular-nums")}>{v}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-[20px] leading-7 font-medium text-textPrimary tabular-nums">{totalLine}</p>

        <div className="flex flex-col">
          <div className={cn("grid gap-2 border-b pb-2 text-caption text-textMuted sm:gap-3", GRID, "border-t-2 pt-3", ACCENT_BORDER[opts.accent])}>
            <span>Description</span>
            <span className="text-right">Qty</span>
            <span className="text-right">Price</span>
            <span className="text-right">Amount</span>
          </div>
          {lines.map((l, i) => (
            <div key={i} className={cn("group/line relative grid items-start gap-2 sm:gap-3", GRID, compact ? "py-2" : "py-3", "border-b border-borderDark")}>
              <span className="flex min-w-0 flex-col">
                <textarea
                  aria-label={`Line ${i + 1} description`}
                  placeholder="Item or service"
                  rows={1}
                  readOnly={!editable}
                  tabIndex={editable ? undefined : -1}
                  value={l.desc}
                  onChange={(e) => setLine(i, "desc", e.target.value)}
                  className={cn(field(editable), "field-sizing-content w-full resize-none text-label text-textPrimary")}
                />
                {opts.details && (
                  <textarea
                    aria-label={`Line ${i + 1} detail`}
                    placeholder="Add a detail"
                    rows={1}
                    readOnly={!editable}
                    tabIndex={editable ? undefined : -1}
                    value={l.detail}
                    onChange={(e) => setLine(i, "detail", e.target.value)}
                    className={cn(field(editable), "field-sizing-content w-full resize-none text-caption text-textMuted")}
                  />
                )}
              </span>
              <span className="text-right text-label text-textPrimary">
                <NumField value={l.qty} onChange={(v) => setLine(i, "qty", v)} editable={editable} label={`Line ${i + 1} quantity`} />
              </span>
              <span className="text-right text-label text-textPrimary">
                <NumField value={l.price} onChange={(v) => setLine(i, "price", v)} editable={editable} label={`Line ${i + 1} price`} />
              </span>
              <span className="pt-px text-right text-label text-textPrimary tabular-nums">{editable ? usd(num(l.qty) * num(l.price)) : l.amount}</span>
              {editable && (
                <button
                  type="button"
                  aria-label={`Remove line ${i + 1}`}
                  onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
                  className="absolute top-3 -right-6 flex size-6 items-center justify-center rounded-md text-textMuted opacity-0 transition-[opacity,background-color] group-hover/line:opacity-100 hover:bg-panelBg hover:text-textPrimary focus-visible:opacity-100 sm:-right-9"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          ))}
          {editable && (
            <button
              type="button"
              aria-haspopup="menu"
              onClick={() => setLines((ls) => [...ls, { desc: "", detail: "", qty: "1", price: "0", amount: "$0.00" }])}
              className="mt-2 -ml-1.5 flex h-8 items-center gap-1.5 self-start rounded-md px-1.5 text-label text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <Plus className="size-3.5" />
              Add line
            </button>
          )}
        </div>

        <div className="ml-auto flex w-full max-w-[320px] flex-col gap-2 text-label">
          <div className="flex justify-between gap-4">
            <span className="text-textMuted">Subtotal</span>
            <span className="text-textPrimary tabular-nums">{editable ? usd(subtotal) : p.sums[0][1]}</span>
          </div>
          {(editable ? opts.discount : p.sums.some(([l]) => l === "Discount%")) && (
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1 text-textMuted">
                Discount
                <NumField value={disc} onChange={setDisc} editable={editable} label="Discount percent" suffix="%" />
              </span>
              <span className="text-textPrimary tabular-nums">−{usd(editable ? discount : sum("Discount%"))}</span>
            </div>
          )}
          {(editable ? opts.tax : p.sums.some(([l]) => l === "Tax%")) && (
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1 text-textMuted">
                Tax
                <NumField value={tax} onChange={setTax} editable={editable} label="Tax percent" suffix="%" />
              </span>
              <span className="text-textPrimary tabular-nums">{usd(editable ? taxAmt : sum("Tax%"))}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 border-t border-borderDark pt-3">
            <span className="text-textMuted">Total</span>
            <span className="text-body font-medium text-textPrimary tabular-nums transition-[font-size] duration-300">{editable ? usd(total) : p.sums[p.sums.length - 1][1]}</span>
          </div>
        </div>

        {opts.terms && (
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-caption text-textMuted">Terms</span>
            <textarea
              aria-label="Terms"
              placeholder="Payment terms, start date, anything they should know"
              rows={1}
              readOnly={!editable}
              tabIndex={editable ? undefined : -1}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className={cn(field(editable), "field-sizing-content w-full resize-none text-label leading-5 text-textSecondary")}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 border-t border-borderDark pt-6 sm:grid-cols-2 sm:gap-8">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-caption text-textMuted">Accepted by</span>
            {p.signature ? (
              <>
                {p.signature.drawn ? (
                  <Signature name={p.signature.name} className="h-16 w-auto text-textPrimary" />
                ) : (
                  <span className="block font-serif text-[30px] leading-[64px] text-textPrimary italic">{p.signature.typed}</span>
                )}
                <span className="text-label text-textPrimary">
                  {p.signature.name} <span className="text-textMuted">· {p.signature.role}</span>
                </span>
                <span className="text-caption text-textMuted tabular-nums">{p.signature.date}</span>
              </>
            ) : (
              <>
                <span className="h-16 border-b border-dashed border-borderDark" />
                <span className="text-caption text-textMuted">Signature, name and title</span>
              </>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-1 sm:items-end sm:text-right">
            <span className="text-caption text-textMuted">For {p.company}</span>
            <span className="text-label text-textPrimary">{p.ours}</span>
          </div>
        </div>
      </article>
    </div>
  );
}

const ZOOM_BTN =
  "flex size-control-lg items-center justify-center rounded-lg border border-borderDark bg-appBg text-textSecondary shadow-xs transition-[background-color,transform] duration-(--motion-fast) hover:bg-panelBg hover:text-textPrimary active:scale-95 disabled:pointer-events-none disabled:opacity-40";

export function ZoomBar({ zoom, onZoom }: { zoom: number; onZoom: (z: number) => void }) {
  return (
    <div role="toolbar" aria-label="Zoom" className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
      <button type="button" aria-label="Zoom in" title="Zoom in" disabled={zoom >= 1.5} onClick={() => onZoom(Math.min(1.5, +(zoom + 0.1).toFixed(2)))} className={ZOOM_BTN}>
        <Plus className="size-4" />
      </button>
      <button type="button" aria-label="Zoom out" title="Zoom out" disabled={zoom <= 0.5} onClick={() => onZoom(Math.max(0.5, +(zoom - 0.1).toFixed(2)))} className={ZOOM_BTN}>
        <Minus className="size-4" />
      </button>
      <button type="button" aria-label="Fit to width" title={`Fit to width · ${Math.round(zoom * 100)}%`} onClick={() => onZoom(1)} className={ZOOM_BTN}>
        <Scan className="size-4" />
      </button>
    </div>
  );
}
