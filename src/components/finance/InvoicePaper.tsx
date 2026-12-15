"use client";

// The invoice sheet: Classic, Split or Ledger, editable for drafts and read-only once sent.
import { GripVertical, Plus, X } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { avatarBg } from "@/components/ui/avatar";
import { fmtDay, isoDay } from "./format";
import { docTotal, headerAmount, lineAmount, newLineId, parseNum, type DocLine, type InvoiceDoc } from "./invoice-doc";

export type PaperLayout = "classic" | "split" | "ledger";
export type Accent = "ink" | "blue" | "violet" | "green" | "orange";
export type Look = {
  layout: PaperLayout;
  accent: Accent;
  mono: boolean;
  compact: boolean;
  logo: boolean;
  lineDetails: boolean;
  discount: boolean;
  tax: boolean;
  notes: boolean;
  payment: boolean;
  currency: string;
};

export const DEFAULT_LOOK: Look = {
  layout: "classic",
  accent: "ink",
  mono: false,
  compact: false,
  logo: true,
  lineDetails: true,
  discount: false,
  tax: false,
  notes: true,
  payment: true,
  currency: "USD",
};

const ACCENT_TEXT: Record<Accent, string> = {
  ink: "text-textPrimary",
  blue: "text-blue-600 dark:text-blue-400",
  violet: "text-violet-600 dark:text-violet-400",
  green: "text-green-600 dark:text-green-400",
  orange: "text-orange-600 dark:text-orange-400",
};
const ACCENT_BORDER: Record<Accent, string> = {
  ink: "border-textPrimary",
  blue: "border-blue-500",
  violet: "border-violet-500",
  green: "border-green-500",
  orange: "border-orange-500",
};

const FLD_EDIT = "-mx-1 min-w-0 rounded-md bg-transparent px-1 outline-none transition-colors placeholder:text-textMuted/50 hover:bg-panelBg/70 focus:bg-panelBg focus:ring-1 focus:ring-borderDark";
const FLD_READ = "-mx-1 min-w-0 rounded-md bg-transparent px-1 outline-none transition-colors placeholder:text-textMuted/50 focus:bg-panelBg focus:ring-1 focus:ring-borderDark pointer-events-none hover:bg-transparent";
const NUM_EDIT = "-mx-1 rounded-md bg-transparent px-1 outline-none transition-colors placeholder:text-textMuted/50 hover:bg-panelBg/70 focus:bg-panelBg focus:ring-1 focus:ring-borderDark";
const NUM_READ = "-mx-1 rounded-md bg-transparent px-1 outline-none transition-colors placeholder:text-textMuted/50 focus:bg-panelBg focus:ring-1 focus:ring-borderDark pointer-events-none hover:bg-transparent";

type Setter = (patch: Partial<InvoiceDoc>) => void;

function Text({
  value,
  onChange,
  edit,
  label,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  edit: boolean;
  label: string;
  placeholder?: string;
  className: string;
}) {
  return (
    <textarea
      rows={1}
      value={value}
      readOnly={!edit}
      tabIndex={edit ? undefined : -1}
      aria-label={label}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={cn(edit ? FLD_EDIT : FLD_READ, className)}
    />
  );
}

function Num({ value, onChange, edit, label, suffix }: { value: string; onChange: (v: string) => void; edit: boolean; label: string; suffix?: string }) {
  return (
    <span className="inline-flex items-baseline justify-end">
      <input
        value={value}
        readOnly={!edit}
        tabIndex={edit ? undefined : -1}
        inputMode="decimal"
        aria-label={label}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ""))}
        className={cn(edit ? NUM_EDIT : NUM_READ, "field-sizing-content min-w-6 text-right tabular-nums")}
      />
      {suffix && <span className="text-textMuted">{suffix}</span>}
    </span>
  );
}

function IssueDate({ doc, set, edit }: { doc: InvoiceDoc; set: Setter; edit: boolean }) {
  return (
    <span className={cn(FLD_EDIT, "relative inline-flex cursor-pointer text-label text-textPrimary tabular-nums")}>
      {fmtDay(doc.issued)}
      <input
        type="date"
        aria-label="Issue date"
        disabled={!edit}
        value={isoDay(doc.issued)}
        onChange={(e) => {
          const t = Date.parse(e.target.value);
          if (Number.isFinite(t)) set({ issued: Math.round(t / 86400000) });
        }}
        className="absolute inset-0 cursor-pointer opacity-0 disabled:hidden"
      />
    </span>
  );
}

const DUE_OPTIONS = [7, 14, 30, 45, 60];

function DueSelect({ doc, set, edit }: { doc: InvoiceDoc; set: Setter; edit: boolean }) {
  return (
    <select
      aria-label="Due in"
      disabled={!edit}
      value={doc.dueIn}
      onChange={(e) => set({ dueIn: +e.target.value })}
      className={cn(FLD_EDIT, "field-sizing-content cursor-pointer appearance-none text-label text-textPrimary")}
    >
      {DUE_OPTIONS.map((d) => (
        <option key={d} value={d}>
          {d} days · {fmtDay(doc.issued + d)}
        </option>
      ))}
    </select>
  );
}

function Logo() {
  return <span aria-hidden className="block size-10 shrink-0 rounded-xl shadow-xs" style={avatarBg(1)} />;
}

function Party({ doc, set, edit, side, right, look }: { doc: InvoiceDoc; set: Setter; edit: boolean; side: "from" | "to"; right?: boolean; look: Look }) {
  const from = side === "from";
  const heading = from ? "From" : look.layout === "classic" ? "Bill to" : "To";
  const lab = from ? "From" : heading;
  const r = right ? "text-right " : "";
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", right && "items-end text-right")}>
      <span className="pb-1 text-caption text-textMuted">{heading}</span>
      <Text edit={edit} label={`${lab} name`} placeholder="Company name" value={from ? doc.fromName : doc.toName} onChange={(v) => set(from ? { fromName: v } : { toName: v })} className={`block field-sizing-content w-full resize-none ${r}text-label font-medium text-textPrimary`} />
      <Text edit={edit} label={`${lab} email`} placeholder="Email" value={from ? doc.fromEmail : doc.toEmail} onChange={(v) => set(from ? { fromEmail: v } : { toEmail: v })} className={`block field-sizing-content w-full resize-none ${r}text-label text-textSecondary`} />
      <Text edit={edit} label={`${lab} address`} placeholder="Address" value={from ? doc.fromAddress : doc.toAddress} onChange={(v) => set(from ? { fromAddress: v } : { toAddress: v })} className={`field-sizing-content w-full resize-none ${r}text-label leading-5 text-textSecondary`} />
      {edit && (
        <Text edit={edit} label={`${lab} tax ID`} placeholder="Tax ID (optional)" value={from ? doc.fromTax : doc.toTax} onChange={(v) => set(from ? { fromTax: v } : { toTax: v })} className={`block field-sizing-content w-full resize-none ${r}text-label text-textMuted`} />
      )}
    </div>
  );
}

function Lines({ doc, set, edit, look }: { doc: InvoiceDoc; set: Setter; edit: boolean; look: Look }) {
  const grid = "grid grid-cols-[minmax(0,1fr)_64px_104px_112px]";
  const setLine = (id: number, patch: Partial<DocLine>) => set({ lines: doc.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  const classic = look.layout === "classic";
  return (
    <div className="flex flex-col">
      <div className={cn(grid, "gap-3 border-b pb-2 text-caption text-textMuted", classic && `border-t-2 pt-3 ${ACCENT_BORDER[look.accent]}`, "border-b-borderDark")}>
        <span>Description</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Rate</span>
        <span className="text-right">Amount</span>
      </div>
      {doc.lines.map((l, i) => (
        <div key={l.id} className={cn("group/line relative", grid, "items-start gap-3 transition-colors", look.compact ? "py-2" : "py-3", look.layout !== "split" && "border-b border-borderDark")}>
          {edit && (
            <span draggable title="Drag to reorder" className="absolute top-1/2 -left-7 flex size-6 -translate-y-1/2 cursor-grab items-center justify-center rounded-md text-textMuted opacity-0 transition-opacity group-hover/line:opacity-100">
              <GripVertical className="size-3.5" />
            </span>
          )}
          <span className="flex min-w-0 flex-col">
            <Text edit={edit} label={`Line ${i + 1} description`} placeholder="Item or service" value={l.desc} onChange={(v) => setLine(l.id, { desc: v })} className="field-sizing-content w-full resize-none text-label text-textPrimary" />
            {look.lineDetails && <Text edit={edit} label={`Line ${i + 1} detail`} placeholder="Add a detail" value={l.detail} onChange={(v) => setLine(l.id, { detail: v })} className="field-sizing-content w-full resize-none text-caption text-textMuted" />}
          </span>
          <span className="text-right text-label text-textPrimary">
            <Num edit={edit} label={`Line ${i + 1} quantity`} value={l.qty} onChange={(v) => setLine(l.id, { qty: v })} />
          </span>
          <span className="text-right text-label text-textPrimary">
            <Num edit={edit} label={`Line ${i + 1} rate`} value={l.rate} onChange={(v) => setLine(l.id, { rate: v })} />
          </span>
          <span className="pt-px text-right text-label text-textPrimary tabular-nums">{headerAmount(lineAmount(l))}</span>
          {edit && (
            <button
              type="button"
              aria-label={`Remove line ${i + 1}`}
              onClick={() => set({ lines: doc.lines.filter((x) => x.id !== l.id) })}
              className="absolute top-1/2 -right-8 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-textMuted opacity-0 transition-[opacity,background-color] group-hover/line:opacity-100 hover:bg-panelBg hover:text-textPrimary"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      ))}
      {edit && (
        <button
          type="button"
          onClick={() => set({ lines: [...doc.lines, { id: newLineId(), desc: "", detail: "", qty: "1", rate: "0" }] })}
          className="mt-2 -ml-1.5 flex h-8 items-center gap-1.5 self-start rounded-md px-1.5 text-label text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
        >
          <Plus className="size-3.5" />
          Add line
        </button>
      )}
    </div>
  );
}

export type Rates = { discount: string; tax: string };

export function totals(doc: InvoiceDoc, look: Look, rates: Rates) {
  const sub = docTotal(doc);
  const disc = look.discount ? (sub * parseNum(rates.discount)) / 100 : 0;
  const tax = look.tax ? ((sub - disc) * parseNum(rates.tax)) / 100 : 0;
  return { sub, disc, tax, total: sub - disc + tax };
}

function Totals({ doc, look, edit, rates, setRates }: { doc: InvoiceDoc; look: Look; edit: boolean; rates: Rates; setRates: (r: Rates) => void }) {
  const t = totals(doc, look, rates);
  const ledger = look.layout === "ledger";
  return (
    <div className="ml-auto flex w-full max-w-[320px] flex-col gap-2 text-label">
      <div className="flex justify-between gap-4">
        <span className="text-textMuted">Subtotal</span>
        <span className="text-textPrimary tabular-nums">{headerAmount(t.sub)}</span>
      </div>
      {look.discount && (
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1 text-textMuted">
            Discount
            <Num edit={edit} label="Discount percent" suffix="%" value={rates.discount} onChange={(v) => setRates({ ...rates, discount: v })} />
          </span>
          <span className="text-textPrimary tabular-nums">− {headerAmount(t.disc)}</span>
        </div>
      )}
      {look.tax && (
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1 text-textMuted">
            Tax
            <Num edit={edit} label="Tax percent" suffix="%" value={rates.tax} onChange={(v) => setRates({ ...rates, tax: v })} />
          </span>
          <span className="text-textPrimary tabular-nums">{headerAmount(t.tax)}</span>
        </div>
      )}
      <div className={cn("flex items-baseline justify-between gap-4 border-t border-borderDark", ledger ? "pt-4" : "pt-3")}>
        <span className="text-textMuted">Total</span>
        <span className={cn("font-medium tabular-nums transition-[font-size] duration-300", ACCENT_TEXT[look.accent], ledger ? "text-[28px] leading-9" : "text-body")}>{headerAmount(t.total)}</span>
      </div>
    </div>
  );
}

function Footer({ doc, set, edit, look }: { doc: InvoiceDoc; set: Setter; edit: boolean; look: Look }) {
  const notes = edit && look.notes;
  if (!look.payment && !notes) return null;
  const grid = (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      {look.payment && (
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-caption text-textMuted">Payment details</span>
          <Text edit={edit} label="Payment details" placeholder="Bank, IBAN, reference" value={doc.payment} onChange={(v) => set({ payment: v })} className="field-sizing-content w-full resize-none text-label leading-5 text-textSecondary" />
        </div>
      )}
      {notes && (
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-caption text-textMuted">Notes</span>
          <Text edit={edit} label="Notes" placeholder="A thank-you, terms, anything else" value={doc.notes} onChange={(v) => set({ notes: v })} className="field-sizing-content w-full resize-none text-label leading-5 text-textSecondary" />
        </div>
      )}
    </div>
  );
  return look.layout === "split" ? <div className="border-t border-borderDark pt-6">{grid}</div> : grid;
}

export function InvoicePaper({ doc, set, edit, look, rates, setRates }: { doc: InvoiceDoc; set: Setter; edit: boolean; look: Look; rates: Rates; setRates: (r: Rates) => void }) {
  const title = (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <span className={cn("text-[26px] leading-8 font-medium", ACCENT_TEXT[look.accent])}>Invoice</span>
      <Text edit={edit} label="Invoice title" placeholder="What it's for" value={doc.title} onChange={(v) => set({ title: v })} className="block field-sizing-content w-full resize-none text-body text-textSecondary" />
    </div>
  );
  const number = (cls: string) => (
    <Text edit={edit} label="Invoice number" value={doc.number} onChange={(v) => set({ number: v })} className={cn("block field-sizing-content w-full resize-none text-label text-textPrimary tabular-nums", cls)} />
  );
  const due = fmtDay(doc.issued + doc.dueIn);
  const total = totals(doc, look, rates).total;

  return (
    <article
      data-invoice-paper
      aria-label={`Invoice ${doc.number}`}
      className={cn(
        "flex w-full animate-[nw-rise_420ms_var(--ease-smooth)_both] flex-col rounded-xl border border-borderDark bg-card px-12 py-12 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.25)]",
        look.compact ? "gap-7" : "gap-10",
        look.mono && "font-mono [&_input]:font-mono [&_select]:font-mono [&_textarea]:font-mono",
      )}
    >
      {look.layout === "classic" && (
        <>
          <div className="flex items-start justify-between gap-6">
            {title}
            {look.logo && <Logo />}
          </div>
          <div className="w-full max-w-[320px]">
            <dl className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 text-label">
              <dt className="text-textMuted">Invoice no.</dt>
              <dd>{number("")}</dd>
              <dt className="text-textMuted">Issued</dt>
              <dd>
                <IssueDate doc={doc} set={set} edit={edit} />
              </dd>
              <dt className="text-textMuted">Due</dt>
              <dd>
                <DueSelect doc={doc} set={set} edit={edit} />
              </dd>
            </dl>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <Party doc={doc} set={set} edit={edit} side="from" look={look} />
            <Party doc={doc} set={set} edit={edit} side="to" look={look} />
          </div>
          <p className="text-[20px] leading-7 font-medium text-textPrimary tabular-nums">
            {headerAmount(total)} {look.currency} due {due}
          </p>
        </>
      )}
      {look.layout === "split" && (
        <>
          <div className="flex items-center gap-3">
            {look.logo && <Logo />}
            {title}
          </div>
          <div className="grid grid-cols-2 gap-8">
            <Party doc={doc} set={set} edit={edit} side="from" look={look} />
            <Party doc={doc} set={set} edit={edit} side="to" right look={look} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-caption text-textMuted">Invoice no.</span>
              {number("")}
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-caption text-textMuted">Issue date</span>
              <IssueDate doc={doc} set={set} edit={edit} />
            </div>
            <div className="flex flex-col items-end gap-1 text-right">
              <span className="text-caption text-textMuted">Due in</span>
              <DueSelect doc={doc} set={set} edit={edit} />
            </div>
          </div>
        </>
      )}
      {look.layout === "ledger" && (
        <>
          {look.logo && <Logo />}
          <div className="grid grid-cols-2 gap-8">
            <Party doc={doc} set={set} edit={edit} side="from" look={look} />
            <Party doc={doc} set={set} edit={edit} side="to" look={look} />
          </div>
        </>
      )}
      <Lines doc={doc} set={set} edit={edit} look={look} />
      <Totals doc={doc} look={look} edit={edit} rates={rates} setRates={setRates} />
      <Footer doc={doc} set={set} edit={edit} look={look} />
      {look.layout === "ledger" && (
        <div className="grid grid-cols-3 gap-4 border-t border-borderDark pt-4 text-label">
          <span className="flex items-center gap-2">
            <span className="shrink-0 text-textMuted">Invoice no.</span>
            {number("")}
          </span>
          <span className="flex items-center gap-2">
            <span className="shrink-0 text-textMuted">Issued</span>
            <IssueDate doc={doc} set={set} edit={edit} />
          </span>
          <span className="flex items-center justify-end gap-2">
            <span className="shrink-0 text-textMuted">Due</span>
            <DueSelect doc={doc} set={set} edit={edit} />
          </span>
        </div>
      )}
    </article>
  );
}
