"use client";

// "New invoice": a three-step wizard (customer, contract, starting point) with a live preview card
// on the left. Rune can fill the first step from one sentence.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Check, ChevronDown, ChevronLeft, FilePenLine, PenLine, Search, X } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { AgentMark } from "@/components/marks/AgentMark";
import { Dialog, DialogContent, DialogTitle } from "@/components/overlay/Dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/overlay/Popover";
import { CONTRACTS, INVOICES, NEXT_INVOICE_NO } from "@/data/finance-invoices";
import { FIN_CUSTOMERS, SUGGESTED_COUNT, finCustomer, type FinCustomer } from "@/data/finance-customers";
import { FROM, fmtRate, newLineId, parseNum, paymentDetails, type DocLine, type InvoiceDoc } from "./invoice-doc";
import { DEFAULT_LOOK, type Look, type Rates } from "./InvoicePaper";
import { TODAY } from "./format";

export type WizardResult = { doc: InvoiceDoc; look: Look; rates: Rates };

type Template = "rune" | "contract" | "services" | "oneoff" | "blank";

const PERIOD_WORD = { Monthly: "month", Quarterly: "quarter", Annual: "year" } as const;
const EXAMPLES = [
  "Pinnacle Software: 20 extra seats at $40, due in 30 days",
  "Quantum Innovations: 12 hours of training at $150, 8% tax",
  "NexGen Solutions: $2,500 for onboarding, net 14",
  "Global Dynamics: this quarter's billing with a 10% discount",
];

const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const usd0 = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

function contractsFor(customer: string) {
  return Object.entries(CONTRACTS)
    .filter(([, c]) => c.customer === customer)
    .map(([id, c]) => {
      const upcoming = INVOICES.find((i) => i.contract === id && i.status === "Upcoming");
      const last = upcoming ?? INVOICES.find((i) => i.contract === id);
      return { id, ...c, amount: last?.amount ?? 0, active: !!upcoming };
    });
}
type ContractOpt = ReturnType<typeof contractsFor>[number];

/* ── Rune: read one sentence ──────────────────────────────────── */

type Parsed = {
  customer: FinCustomer | null;
  line: { desc: string; detail: string; qty: number; rate: number } | null;
  tax: number;
  discount: number;
  dueIn: number;
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function parse(text: string): Parsed {
  const t = text.trim();
  const head = t.split(":")[0].trim().toLowerCase();
  const customer =
    FIN_CUSTOMERS.find((c) => c.name.toLowerCase() === head) ??
    FIN_CUSTOMERS.find((c) => head && c.name.toLowerCase().startsWith(head)) ??
    FIN_CUSTOMERS.find((c) => t.toLowerCase().includes(c.name.toLowerCase())) ??
    null;
  let line: Parsed["line"] = null;
  const units = t.match(/(\d+)\s+(extra\s+)?(seats?|hours?)(?:\s+of\s+([a-z ]+?))?\s+at\s+\$([\d,.]+)/i);
  const flat = t.match(/\$([\d,.]+)\s+for\s+([a-z &-]+)/i);
  if (units) {
    const what = units[4] ? cap(units[4].trim()) : units[3].toLowerCase().startsWith("seat") ? (units[2] ? "Extra seats" : "Seats") : "Hours";
    line = { desc: what, detail: "", qty: parseInt(units[1], 10), rate: parseNum(units[5]) };
  } else if (flat) {
    line = { desc: cap(flat[2].trim()), detail: "", qty: 1, rate: parseNum(flat[1]) };
  }
  const tax = parseFloat(t.match(/(\d+(?:\.\d+)?)%\s*tax/i)?.[1] ?? "0");
  const discount = parseFloat(t.match(/(\d+(?:\.\d+)?)%\s*discount/i)?.[1] ?? "0");
  const due = t.match(/due in (\d+) days?/i)?.[1] ?? t.match(/net\s*(\d+)/i)?.[1];
  return { customer, line, tax, discount, dueIn: due ? parseInt(due, 10) : 30 };
}

/* ── Building the draft ───────────────────────────────────────── */

function baseDoc(cust: FinCustomer, ct: ContractOpt): InvoiceDoc {
  return {
    key: `new-${Date.now()}`,
    status: "Draft",
    title: "",
    number: NEXT_INVOICE_NO,
    issued: TODAY,
    dueIn: 30,
    fromName: FROM.name,
    fromEmail: FROM.email,
    fromAddress: FROM.address,
    fromTax: "",
    toName: cust.name,
    toEmail: cust.email,
    toAddress: cust.address,
    toTax: "",
    lines: [],
    payment: paymentDetails(ct.id),
    notes: "",
    contract: ct.id,
    paid: null,
  };
}

const L = (desc: string, detail: string, qty: number, rate: number): DocLine => ({ id: newLineId(), desc, detail, qty: String(qty), rate: fmtRate(rate) });

function build(t: Template, cust: FinCustomer, ct: ContractOpt, rune: Parsed | null): WizardResult {
  const d = baseDoc(cust, ct);
  const contractLine = L(`${ct.plan} plan · ${ct.seats} seats`, `${ct.period} billing for ${ct.plan} plan subscription`, 1, ct.amount);
  switch (t) {
    case "rune": {
      const r = rune!;
      const line = r.line ? L(r.line.desc, r.line.detail, r.line.qty, r.line.rate) : contractLine;
      return {
        doc: { ...d, title: r.line ? r.line.desc : `${ct.period} invoice · ${ct.plan} plan`, lines: [line], dueIn: r.dueIn },
        look: { ...DEFAULT_LOOK, tax: r.tax > 0, discount: r.discount > 0 },
        rates: { tax: String(r.tax), discount: String(r.discount) },
      };
    }
    case "contract":
      return { doc: { ...d, title: `${ct.period} invoice · ${ct.plan} plan`, lines: [contractLine] }, look: DEFAULT_LOOK, rates: { discount: "0", tax: "0" } };
    case "services":
      return {
        doc: {
          ...d,
          title: "Professional services",
          lines: [L("Implementation", "Workspace setup and data import", 20, 120), L("Training", "Two sessions for the team", 6, 120)],
          notes: "Thank you for working with us.",
        },
        look: { ...DEFAULT_LOOK, layout: "split", tax: true },
        rates: { discount: "0", tax: "10" },
      };
    case "oneoff":
      return {
        doc: { ...d, title: "Onboarding", lines: [L("Onboarding & setup", "One-time fee", 1, 1500)], dueIn: 14 },
        look: { ...DEFAULT_LOOK, layout: "ledger" },
        rates: { discount: "0", tax: "0" },
      };
    case "blank":
      return { doc: { ...d, lines: [{ id: newLineId(), desc: "", detail: "", qty: "1", rate: "0" }] }, look: { ...DEFAULT_LOOK, tax: true }, rates: { discount: "0", tax: "0" } };
  }
}

function previewOf(t: Template, cust: FinCustomer | null, ct: ContractOpt | null, rune: Parsed | null) {
  if (!cust || !ct) return { sub: "For…", lines: [] as [string, string][], total: 0 };
  const r = build(t, cust, ct, rune);
  const lines = r.doc.lines.filter((l) => l.desc).map((l) => [l.desc, `${parseNum(l.qty)} × ${usd(parseNum(l.rate))}`] as [string, string]);
  const sub = parseNum(r.doc.lines.reduce((s, l) => s + parseNum(l.qty) * parseNum(l.rate), 0).toString());
  const disc = r.look.discount ? (sub * parseNum(r.rates.discount)) / 100 : 0;
  const tax = r.look.tax ? ((sub - disc) * parseNum(r.rates.tax)) / 100 : 0;
  const title = t === "blank" ? `${ct.id} · ${ct.plan} plan subscription` : r.doc.title;
  return { sub: title, lines, total: sub - disc + tax };
}

/* ── Pieces ───────────────────────────────────────────────────── */

function Bar({ className }: { className: string }) {
  return <span className={cn("rounded bg-panelBg", className)} />;
}

function Preview({ sub, cust, lines, total, stamp }: { sub: string; cust: FinCustomer | null; lines: [string, string][]; total: number; stamp: boolean }) {
  return (
    <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
      <div aria-hidden className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60" />
      <div aria-hidden className={cn("absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)", cust ? `mesh-g${cust.mesh}` : "mesh-g3")} />
      <div className="relative flex size-full items-center justify-center p-10">
        <div className="relative w-full max-w-[380px] animate-[nw-float_6s_ease-in-out_infinite]">
          <div className="flex flex-col gap-5 rounded-2xl border border-borderDark bg-appBg p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
            <div className="flex items-start justify-between gap-3">
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-title leading-6 font-medium text-textPrimary">Invoice</span>
                <span className="truncate text-caption text-textMuted">{sub}</span>
              </span>
              <span
                key={cust?.name ?? "none"}
                className={cn("size-9 shrink-0 animate-[nw-pop_400ms_var(--ease-smooth)_both] rounded-lg", cust ? `mesh-g${cust.mesh}` : "border border-dashed border-borderDark")}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-caption text-textMuted">Bill to</span>
              {cust ? (
                <span key={cust.name} className="animate-[nw-rise_520ms_var(--ease-smooth)_both] truncate text-label text-textPrimary">
                  {cust.name}
                </span>
              ) : (
                <span className="h-5 w-40 rounded-md bg-panelBg" />
              )}
            </div>
            <div className="flex flex-col gap-2 border-t border-borderDark pt-4">
              {cust ? (
                lines.map(([a, b], i) => (
                  <span key={`${a}-${i}`} className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-baseline justify-between gap-3 text-label" style={{ animationDelay: `${90 * (i + 1)}ms` }}>
                    <span className="min-w-0 truncate text-textPrimary">{a}</span>
                    <span className="shrink-0 text-textSecondary tabular-nums">{b}</span>
                  </span>
                ))
              ) : (
                <>
                  {[0, 1].map((i) => (
                    <span key={i} className="flex justify-between gap-3">
                      <Bar className="h-4 w-36" />
                      <Bar className="h-4 w-16" />
                    </span>
                  ))}
                </>
              )}
              <span className="mt-2 flex items-baseline justify-between border-t border-borderDark pt-3">
                <span className="text-caption text-textMuted">Total</span>
                <span key={total} className="animate-fade text-[22px] leading-7 font-medium text-textPrimary tabular-nums">
                  {usd(total)}
                </span>
              </span>
            </div>
          </div>
          {stamp && (
            <span
              className="absolute top-5 right-16 rotate-[-12deg] animate-[fin-stamp_500ms_var(--ease-smooth)_both] rounded-md border-2 border-textMuted px-2 py-0.5 text-caption font-medium tracking-widest text-textMuted"
              style={{ animationDelay: "270ms" }}
            >
              DRAFT
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function CustomerPicker({ value, onChange }: { value: FinCustomer | null; onChange: (c: FinCustomer) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const match = (c: FinCustomer) => !s || c.name.toLowerCase().includes(s) || c.location.toLowerCase().includes(s);
  const suggested = FIN_CUSTOMERS.slice(0, SUGGESTED_COUNT).filter(match);
  const rest = FIN_CUSTOMERS.slice(SUGGESTED_COUNT).filter(match);
  const row = (c: FinCustomer) => (
    <button
      key={c.name}
      type="button"
      role="option"
      aria-selected={value?.name === c.name}
      onClick={() => {
        onChange(c);
        setOpen(false);
      }}
      className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-panelBg"
    >
      <span className={cn("size-5 shrink-0 rounded-md", `mesh-g${c.mesh}`)} />
      <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.name}</span>
      <span className="max-w-[40%] shrink-0 truncate text-caption text-textMuted">{c.location}</span>
      <Check className={cn("size-3.5 shrink-0 text-textPrimary", value?.name !== c.name && "invisible")} />
    </button>
  );
  return (
    <div className="flex flex-col gap-2">
      <span className="text-caption text-textMuted">Customer</span>
      <Popover
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setQ("");
        }}
      >
        <PopoverTrigger className="flex items-center gap-2 text-left data-[state=open]:border-textMuted">
          {value && <span className={cn("size-4 shrink-0 rounded", `mesh-g${value.mesh}`)} />}
          <span className={cn("min-w-0 flex-1 truncate text-body", value ? "text-textPrimary" : "text-textMuted")}>{value?.name ?? "Choose a customer"}</span>
          <ChevronDown className="size-4 shrink-0 text-textMuted" />
        </PopoverTrigger>
        <PopoverContent align="start" flush className="z-[100] flex w-(--radix-popover-trigger-width) flex-col">
          <label className="flex h-10 shrink-0 items-center gap-2 border-b border-borderDark px-3">
            <Search className="size-4 shrink-0 text-textMuted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search customers"
              aria-label="Search customers"
              className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
            />
          </label>
          <div role="listbox" className="flex h-72 flex-col overflow-y-auto p-1">
            {suggested.length > 0 && <span className="px-2 pt-1.5 pb-1 text-micro tracking-wide text-textMuted uppercase">Suggested</span>}
            {suggested.map(row)}
            {rest.length > 0 && <span className="px-2 pt-3 pb-1 text-micro tracking-wide text-textMuted uppercase">All customers</span>}
            {rest.map(row)}
            {suggested.length + rest.length === 0 && <span className="px-2 py-6 text-center text-label text-textMuted">No customers found</span>}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function Choice({ on, onClick, icon, title, sub, delay, children }: { on: boolean; onClick: () => void; icon: React.ReactNode; title: string; sub?: string; delay: number; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "flex animate-[nw-rise_400ms_var(--ease-smooth)_both] items-start gap-3 rounded-lg border p-3.5 text-left transition-colors duration-(--motion-base)",
        on ? "border-textPrimary bg-panelBg" : "border-borderDark hover:bg-panelBg/60",
      )}
    >
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-label font-medium text-textPrimary">{title}</span>
        {sub && <span className="line-clamp-2 text-caption text-textMuted">{sub}</span>}
        {children}
      </span>
      <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors", on ? "border-textPrimary" : "border-borderDark")}>
        {on && <span className="size-2 rounded-full bg-textPrimary" />}
      </span>
    </button>
  );
}

/* ── Wizard ───────────────────────────────────────────────────── */

const TEMPLATES: { v: Exclude<Template, "rune">; title: string; sub: string; icon: "file" | "pen" }[] = [
  { v: "contract", title: "Contract billing", sub: "One line for this billing period of the contract, taken from its plan and seats.", icon: "file" },
  { v: "services", title: "Services & hours", sub: "Hourly work with rates, 10% tax and a short thank-you note.", icon: "file" },
  { v: "oneoff", title: "One-off charge", sub: "A single fee, like onboarding or an add-on, due in 14 days.", icon: "file" },
  { v: "blank", title: "Blank invoice", sub: "Just the customer and the contract filled in.", icon: "pen" },
];

export function NewInvoiceWizard({ open, onOpenChange, onWrite }: { open: boolean; onOpenChange: (o: boolean) => void; onWrite: (r: WizardResult) => void }) {
  const [step, setStep] = useState(1);
  const [cust, setCust] = useState<FinCustomer | null>(null);
  const [ctId, setCtId] = useState<string | null>(null);
  const [tpl, setTpl] = useState<Template>("contract");
  const [ask, setAsk] = useState("");
  const [ex, setEx] = useState(0);
  const [rune, setRune] = useState<{ text: string; parsed: Parsed; ticked: number } | null>(null);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => {
    if (open) return;
    clearTimers();
    const t = window.setTimeout(() => {
      setStep(1);
      setCust(null);
      setCtId(null);
      setTpl("contract");
      setAsk("");
      setRune(null);
    }, 300);
    return () => window.clearTimeout(t);
  }, [open]);
  // Rotate the example under the empty prompt.
  useEffect(() => {
    if (!open || ask || rune) return;
    const t = window.setInterval(() => setEx((e) => (e + 1) % EXAMPLES.length), 3200);
    return () => window.clearInterval(t);
  }, [open, ask, rune]);

  const contracts = useMemo(() => (cust ? contractsFor(cust.name) : []), [cust]);
  const ct = contracts.find((c) => c.id === ctId) ?? contracts.find((c) => c.active) ?? contracts[0] ?? null;
  const pickCustomer = (c: FinCustomer) => {
    setCust(c);
    setCtId(null);
  };

  const hasRune = !!rune && !!cust && rune.parsed.customer?.name === cust.name;
  const eff: Template = tpl === "rune" && !hasRune ? "contract" : tpl;
  const pv = previewOf(step === 3 ? eff : "contract", cust, ct, rune?.parsed ?? null);

  const fill = (text: string) => {
    const parsed = parse(text);
    clearTimers();
    setRune({ text, parsed, ticked: 0 });
    if (parsed.customer) pickCustomer(parsed.customer);
    [280, 420, 640, 780, 1260].forEach((ms, i) => timers.current.push(window.setTimeout(() => setRune((r) => (r ? { ...r, ticked: i + 1 } : r)), ms)));
    if (parsed.customer)
      timers.current.push(
        window.setTimeout(() => {
          setTpl("rune");
          setStep(3);
        }, 1700),
      );
  };

  const runeItems = (() => {
    if (!rune) return [];
    const p = rune.parsed;
    const cts = p.customer ? contractsFor(p.customer.name) : [];
    const c = cts.find((x) => x.active) ?? cts[0];
    const tax = [p.discount ? `${p.discount}% discount` : "", p.tax ? `${p.tax}% tax` : ""].filter(Boolean).join(" and ");
    return [
      p.customer ? `Customer: ${p.customer.name}` : "Customer: not found",
      c ? `Bills ${c.id} · ${c.plan} plan subscription` : "No contract",
      "Adds 1 line",
      tax ? cap(tax) : "No discount or tax",
      `Due in ${p.dueIn} days`,
    ];
  })();

  const write = () => {
    if (!cust || !ct) return;
    onWrite(build(eff, cust, ct, rune?.parsed ?? null));
  };

  const stepBody = () => {
    if (step === 1)
      return (
        <>
          <h2 className="text-heading leading-8 font-medium text-textPrimary">What&apos;s this invoice for?</h2>
          <p className="mt-1.5 text-label text-textMuted">Describe it and Rune fills in the rest, or pick the customer yourself.</p>
          <div className="mt-8 flex flex-col gap-6">
            {rune ? (
              <div role="status" className="flex flex-col gap-3 rounded-2xl border border-borderDark bg-appBg p-4 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <AgentMark className={cn("size-5 shrink-0", rune.ticked < 5 && "animate-[nw-spin_1.6s_linear_infinite]")} />
                  <span className="text-label font-medium text-textPrimary">{rune.ticked < 5 ? "Rune is reading your request" : "Rune filled it in"}</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearTimers();
                      setAsk(rune.text);
                      setRune(null);
                    }}
                    className="ml-auto h-7 rounded-md px-2 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
                  >
                    Edit request
                  </button>
                </div>
                <p className="line-clamp-2 text-label leading-5 text-textMuted">“{rune.text}”</p>
                <ul className="flex flex-col gap-2">
                  {runeItems.map((t, i) => {
                    const done = rune.ticked > i;
                    return (
                      <li key={t} className={cn("flex items-center gap-2.5 text-label leading-5 transition-colors duration-300", done ? "text-textPrimary" : "text-textMuted/60")}>
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
                            done ? "border-green-500 bg-green-500 text-white" : "border-borderDark bg-appBg",
                          )}
                        >
                          {done && <Check className="size-3 animate-[nw-pop_300ms_var(--ease-smooth)_both]" />}
                        </span>
                        {t}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (ask.trim()) fill(ask.trim());
                }}
                className="flex flex-col rounded-2xl border border-borderDark bg-appBg shadow-sm transition-[border-color,box-shadow] duration-300 focus-within:border-textMuted/60 focus-within:shadow-md"
              >
                <div className="relative">
                  <textarea
                    autoFocus
                    rows={3}
                    value={ask}
                    aria-label="Describe the invoice"
                    onChange={(e) => setAsk(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Tab" && !ask) {
                        e.preventDefault();
                        setAsk(EXAMPLES[ex]);
                      } else if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (ask.trim()) fill(ask.trim());
                      }
                    }}
                    className="field-sizing-content max-h-40 min-h-[84px] w-full resize-none bg-transparent px-4 pt-3.5 text-body leading-6 text-textPrimary outline-none"
                  />
                  {!ask && (
                    <span key={ex} aria-hidden className="pointer-events-none absolute top-3.5 right-4 left-4 animate-[nw-word_500ms_var(--ease-smooth)_both] text-body leading-6 text-textMuted">
                      {EXAMPLES[ex]}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 px-3 pt-1 pb-3">
                  <span className="flex items-center gap-1.5 text-caption text-textMuted">
                    <AgentMark className="size-3.5 shrink-0" />
                    Rune fills it in
                  </span>
                  {!ask && (
                    <span className="hidden items-center gap-1 text-caption text-textMuted sm:flex">
                      ·<kbd className="rounded border border-borderDark px-1 font-sans text-micro">Tab</kbd>to use this example
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={!ask.trim()}
                    aria-label="Fill it in"
                    className="ml-auto flex size-8 items-center justify-center rounded-full bg-brand text-brandFg transition-[opacity,transform] duration-200 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                </div>
              </form>
            )}
            <div className="flex items-center gap-3 text-caption text-textMuted">
              <span className="h-px flex-1 bg-borderDark" />
              or pick the customer yourself
              <span className="h-px flex-1 bg-borderDark" />
            </div>
            <CustomerPicker value={cust} onChange={pickCustomer} />
          </div>
        </>
      );
    if (step === 2)
      return (
        <>
          <h2 className="text-heading leading-8 font-medium text-textPrimary">Which contract?</h2>
          <p className="mt-1.5 text-label text-textMuted">Invoices bill a contract. The live one is picked for you.</p>
          <div className="mt-8 flex flex-col gap-6">
            <div role="radiogroup" aria-label="Contract" className="flex flex-col gap-2">
              {contracts.map((c, i) => (
                <Choice key={c.id} on={ct?.id === c.id} onClick={() => setCtId(c.id)} delay={i * 40} icon={<FilePenLine className="mt-0.5 size-4 shrink-0 text-textMuted" />} title={`${c.id} · ${c.plan} plan subscription`}>
                  <span className="flex flex-wrap items-center gap-x-2 text-caption text-textMuted">
                    <span className="flex items-center gap-1.5">
                      <span className={cn("size-1.5 rounded-full", c.active ? "bg-green-500" : "bg-neutral-400")} />
                      {c.active ? "Active" : "Ended"}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {usd0(c.amount)} per {PERIOD_WORD[c.period]}
                    </span>
                  </span>
                </Choice>
              ))}
            </div>
          </div>
        </>
      );
    const opts = [
      ...(hasRune ? [{ v: "rune" as Template, title: "Rune's draft", sub: `From “${rune!.text}”`, icon: "rune" as const }] : []),
      ...TEMPLATES,
    ];
    return (
      <>
        <h2 className="text-heading leading-8 font-medium text-textPrimary">How should it start?</h2>
        <p className="mt-1.5 text-label text-textMuted">It opens as a draft. Everything stays editable.</p>
        <div className="mt-8 flex flex-col gap-6">
          <div role="radiogroup" aria-label="Start from" className="flex flex-col gap-2">
            {opts.map((o, i) => (
              <Choice
                key={o.v}
                on={eff === o.v}
                onClick={() => setTpl(o.v)}
                delay={i * 40}
                title={o.title}
                sub={o.sub}
                icon={o.icon === "rune" ? <AgentMark className="mt-0.5 size-4 shrink-0" /> : o.icon === "pen" ? <PenLine className="mt-0.5 size-4 shrink-0 text-textMuted" /> : <FilePenLine className="mt-0.5 size-4 shrink-0 text-textMuted" />}
              />
            ))}
            <p className="pt-1 text-caption text-textMuted">
              For {cust?.name}, billing {ct?.id}. Total {usd(pv.total)}.
            </p>
          </div>
        </div>
      </>
    );
  };

  // Continue waits while Rune is still reading the request.
  const canGo = step === 1 ? !!cust && !(rune && rune.ticked < 5) : step === 2 ? !!ct : true;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="wizard" overlay="veil" aria-label="New invoice">
        <DialogTitle className="sr-only">New invoice</DialogTitle>
        <Preview sub={pv.sub} cust={cust} lines={pv.lines} total={pv.total} stamp={step === 3} />
        <div className="flex min-h-0 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 px-6">
            <button
              type="button"
              aria-label="Back"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className={cn(
                "flex size-8 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary",
                step === 1 && "pointer-events-none opacity-0",
              )}
            >
              <ChevronLeft className="size-4" />
            </button>
            <div aria-label={`Step ${step} of 3`} className="flex flex-1 items-center gap-1.5">
              {[1, 2, 3].map((i) => (
                <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
                  <span className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: step >= i ? "100%" : "0%" }} />
                </span>
              ))}
            </div>
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">
              {step}/{3}
            </span>
            <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
              <X className="size-4" />
            </button>
          </div>
          <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
            {stepBody()}
          </div>
          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={!canGo}
              onClick={() => (step < 3 ? setStep(step + 1) : write())}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {step < 3 ? "Continue" : "Write invoice"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
