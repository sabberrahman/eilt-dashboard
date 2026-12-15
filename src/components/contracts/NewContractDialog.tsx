"use client";

// New contract wizard: customer and title, plan and seats, billing and term, who signs, review.
// The left pane draws what each step decides.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, Minus, Plus, Repeat, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, SelectBox, SelectContent, SelectItem, SelectRoot } from "@/components/overlay";
import { cn } from "@/components/ui/cn";
import { Avatar } from "@/components/ui/entity";
import { NEW_QUOTE_CUSTOMERS } from "@/data/quotes-new";
import { nextCreatedId, saveCreated, toastOnArrival } from "@/components/quotes/created";
import { day, draftContract } from "@/components/quotes/draft";
import { CONTRACTS, type ContractRow } from "@/data/contracts";
import { NEW_CONTRACT_CUSTOMERS, SUPPORT_TARGETS } from "@/data/contracts-new";

const PLANS = [
  { name: "Starter", note: "Small teams getting started", price: 240 },
  { name: "Growth", note: "Most customers pick this", price: 360 },
  { name: "Scale", note: "Larger teams, priority support", price: 480 },
  { name: "Enterprise", note: "Custom terms, SSO and a DPA", price: 600 },
  { name: "Custom", note: "Name it and set your own price", price: 0 },
] as const;
const TERMS = [12, 24, 36] as const;
const BILLING = ["Monthly", "Quarterly", "Annual"] as const;
const PER_YEAR: Record<(typeof BILLING)[number], number> = { Monthly: 12, Quarterly: 4, Annual: 1 };
const OWNERS = [
  { name: "Jane Moore", av: 3 },
  { name: "Veronica Han", av: 8 },
  { name: "John Harry", av: 12 },
  { name: "Lily Sinh Katty", av: 17 },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const short = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(/\.0$/, "")}K` : money(n));
const fmt = (iso: string, addMonths = 0) => {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "—";
  const dt = new Date(Date.UTC(y, m - 1 + addMonths, d));
  return `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
};

const RISE = "animate-[nw-rise_400ms_var(--ease-smooth)_both]";
const CARD = "rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]";
const SEG_ON = "bg-panelBg text-textPrimary shadow-xs";
const SEG_OFF = "text-textMuted hover:text-textSecondary";

/** One loose hand-drawn signature: a loop, a run of waves and a long tail. */
const PEN =
  "M14 50 C 22 24, 40 16, 42 32 C 44 50, 24 62, 22 50 C 20 38, 48 34, 62 44 C 74 52, 80 30, 92 36 C 104 42, 98 56, 112 52 C 126 48, 132 28, 146 34 C 158 40, 150 58, 166 54 C 184 50, 196 36, 214 42 C 232 48, 250 52, 272 46 C 288 42, 300 44, 308 46 M 76 68 C 140 64, 230 63, 300 66";

/** Avatar for seat i: steps through the 29 portraits seven at a time. */
const seatAvatar = (i: number) => ((2 + 7 * i) % 29) + 1;

function Radio({ on }: { on: boolean }) {
  return (
    <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors", on ? "border-textPrimary" : "border-textMuted/60")}>
      <span className={cn("size-2 rounded-full bg-brand transition-transform duration-(--motion-base)", on ? "scale-100" : "scale-0")} />
    </span>
  );
}

function Segmented<T extends string | number>({ label, options, value, onChange, render }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; render: (v: T) => string }) {
  return (
    <div role="group" aria-label={label} className="grid h-control-lg grid-flow-col gap-0.5 rounded-md border border-borderDark p-0.5">
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)} className={cn("rounded text-label transition-colors", value === o ? SEG_ON : SEG_OFF)}>
          {render(o)}
        </button>
      ))}
    </div>
  );
}

export function NewContractDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState<string | undefined>();
  const [title, setTitle] = useState("");
  const [plan, setPlan] = useState<(typeof PLANS)[number]["name"]>("Growth");
  const [seats, setSeats] = useState(25);
  const [start, setStart] = useState("2026-11-01");
  const [term, setTerm] = useState<(typeof TERMS)[number]>(12);
  const [billing, setBilling] = useState<(typeof BILLING)[number]>("Quarterly");
  const [renew, setRenew] = useState(true);
  const [signer, setSigner] = useState(0);
  const [owner, setOwner] = useState(0);

  const c = NEW_QUOTE_CUSTOMERS.find((x) => x.name === customer);
  const name = title.trim() || `${plan} plan subscription`;
  const price = PLANS.find((p) => p.name === plan)?.price ?? 0;
  const yearly = price * seats;
  const total = (yearly * term) / 12;
  const invoices = (PER_YEAR[billing] * term) / 12;
  const ends = fmt(start, term);
  const who = c?.contacts[signer];
  const me = OWNERS[owner];

  const reset = () => {
    setStep(0);
    setCustomer(undefined);
    setTitle("");
    setPlan("Growth");
    setSeats(25);
    setTerm(12);
    setBilling("Quarterly");
    setRenew(true);
    setSigner(0);
    setOwner(0);
  };
  const close = () => {
    onClose();
    setTimeout(reset, 300);
  };

  const steps = [
    ["New contract", "Who it's for and what to call it."],
    ["Plan and seats", "Pick a plan and how many people will use it."],
    ["Billing and term", "When it starts, how long it runs and how often you invoice."],
    ["Who signs?", "The customer's signer and the owner on your side."],
    ["Review the draft", "Check the details. You can still edit everything after."],
  ] as const;

  const review: [string, string, number][] = [
    ["Customer", c?.name ?? "", 0],
    ["Title", name, 0],
    ["Plan", `${plan} · ${seats} seats`, 1],
    ["Value", `${money(yearly)} / yr`, 1],
    ["Term", `${fmt(start)} – ${ends}`, 2],
    ["Billing", `${billing}${renew ? " · auto-renews" : ""}`, 2],
    ["Signer", who ? `${who.name}, ${who.role}` : "", 3],
    ["Owner", me.name, 3],
  ];

  const left = (() => {
    if (step === 1)
      return (
        <div className="flex w-full max-w-[380px] flex-col items-center gap-6">
          <div className="grid grid-cols-8 gap-2">
            {Array.from({ length: 48 }, (_, i) => (
              <span key={i} className="relative size-9">
                <span className="absolute inset-0 rounded-full border border-dashed border-borderDark" />
                {i < seats && (
                  <span
                    className="absolute inset-0 animate-[nw-pop_380ms_var(--ease-smooth)_both] overflow-hidden rounded-full border-2 border-appBg shadow-sm"
                    style={{ animationDelay: `${i * 12}ms` }}
                  >
                    <Avatar n={seatAvatar(i)} size={32} className="block size-full" />
                  </span>
                )}
              </span>
            ))}
          </div>
          <div className={cn("flex w-full animate-[nw-rise_520ms_var(--ease-smooth)_both] flex-col gap-3 p-5", CARD)}>
            <div className="flex items-center justify-between text-label text-textSecondary tabular-nums">
              <span>
                {seats} seats × {money(price)}
              </span>
              <span key={plan} className="animate-[nw-pop_300ms_var(--ease-smooth)_both] rounded-full bg-panelBg px-2.5 py-0.5 text-caption text-textPrimary">
                {plan}
              </span>
            </div>
            <span className="text-[34px] leading-10 font-medium text-textPrimary tabular-nums">
              {money(yearly)}
              <span className="ml-1.5 text-label font-normal text-textMuted">/ year</span>
            </span>
          </div>
        </div>
      );
    if (step === 2)
      return (
        <div className="flex w-full max-w-[440px] flex-col gap-5">
          <div className={cn("flex animate-[nw-rise_520ms_var(--ease-smooth)_both] flex-col gap-6 p-6", CARD)}>
            <div className="flex items-center justify-between text-caption text-textMuted">
              <span>Starts {fmt(start)}</span>
              <span>{term} months</span>
            </div>
            <div key={`${term}-${billing}`} className="relative h-16">
              <span className="absolute top-10 right-0 left-0 h-1 rounded-full bg-panelBg" />
              <span className="absolute top-10 left-0 h-1 w-full origin-left rounded-full bg-brand" style={{ animation: "nw-grow 900ms var(--ease-smooth) both" }} />
              {Array.from({ length: Math.min(invoices, 36) }, (_, i) => i).map((i, _, a) => (
                <span
                  key={i}
                  className="absolute top-[36px] size-3 -translate-x-1/2 animate-[nw-pop_300ms_var(--ease-smooth)_both] rounded-full border-2 border-appBg bg-brand"
                  style={{ left: `${a.length > 1 ? (i / (a.length - 1)) * 100 : 0}%`, animationDelay: `${250 + i * 150}ms` }}
                />
              ))}
              <span className="absolute top-0 left-0 flex h-7 animate-[nw-rise_400ms_var(--ease-smooth)_500ms_both] items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2 text-caption text-textSecondary shadow-sm">
                First invoice <span className="text-textPrimary tabular-nums">{short(total / invoices)}</span>
              </span>
              <span className="absolute top-0 right-0 flex h-7 animate-[nw-rise_400ms_var(--ease-smooth)_700ms_both] items-center rounded-md border border-borderDark bg-appBg px-2 text-caption text-textSecondary shadow-sm">
                {short(total)} total
              </span>
            </div>
            <div className="flex items-center justify-between text-caption">
              <span className="text-textMuted">
                {invoices} invoice{invoices === 1 ? "" : "s"} · {billing.toLowerCase()}
              </span>
              <span className="text-textPrimary">Ends {ends}</span>
            </div>
          </div>
          <div
            key={String(renew)}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-4 py-3 shadow-sm",
              RISE,
              renew ? "border-green-500/40 bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400" : "border-borderDark bg-appBg text-textSecondary",
            )}
          >
            <Repeat className={cn("size-4", renew && "animate-[nw-spin_3s_linear_infinite]")} />
            <span className="text-label">{renew ? "Renews automatically for another term" : `Ends on ${ends}`}</span>
          </div>
        </div>
      );
    if (step === 3)
      return (
        <div className="flex w-full max-w-[400px] flex-col gap-4">
          <div className={cn("flex animate-[nw-rise_520ms_var(--ease-smooth)_both] flex-col gap-5 p-6", CARD)}>
            <div className="flex items-center gap-3">
              {who && <Avatar key={who.name} n={who.av} size={40} className="animate-[nw-pop_400ms_var(--ease-smooth)_both]" />}
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-label font-medium text-textPrimary">{who?.name}</span>
                <span className="truncate text-caption text-textMuted">{who?.role}</span>
              </span>
              <span className="ml-auto rounded-full bg-amber-50 px-2.5 py-0.5 text-caption text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">Signs</span>
            </div>
            <div className="relative h-20">
              <svg key={who?.name} viewBox="0 0 320 80" fill="none" aria-hidden className="absolute inset-0 size-full text-textPrimary">
                <path
                  d={PEN}
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1}
                  style={{ animation: "nw-sign 1.4s var(--ease-smooth) 0.25s forwards" }}
                />
              </svg>
              <span className="absolute right-0 bottom-0 left-0 h-px bg-borderDark" />
            </div>
            <span className="text-caption text-textMuted">Signature · sent for e-signing</span>
          </div>
          <div className={cn("flex items-center gap-3 rounded-xl border border-borderDark bg-appBg px-4 py-3 shadow-sm animate-[nw-rise_520ms_var(--ease-smooth)_both]")} style={{ animationDelay: "140ms" }}>
            <Avatar key={me.name} n={me.av} size={28} className="animate-[nw-pop_350ms_var(--ease-smooth)_both]" />
            <span className="flex flex-col">
              <span className="text-caption text-textMuted">Prepared by</span>
              <span className="text-label text-textPrimary">{me.name}</span>
            </span>
          </div>
        </div>
      );
    // Steps 1 and 5: the order form, with a stack of sheets behind it.
    return (
      <div className={cn("relative w-full max-w-[360px]", step === 0 && "animate-[nw-float_6s_ease-in-out_infinite]")}>
        <div className="absolute inset-x-6 -bottom-3 h-full rounded-2xl border border-borderDark bg-appBg/60" />
        <div className="absolute inset-x-3 -bottom-1.5 h-full rounded-2xl border border-borderDark bg-appBg/80" />
        <div className={cn("relative flex flex-col gap-5 p-7", CARD, step === 4 && "animate-[nw-rise_500ms_var(--ease-smooth)_both]")}>
          <div className="flex items-center gap-3">
            <span
              key={c?.name ?? "none"}
              className={cn(
                "size-10 shrink-0 rounded-xl",
                step === 0 && "animate-[nw-pop_400ms_var(--ease-smooth)_both]",
                c ? `mesh-g${c.mesh}` : "border border-dashed border-borderDark",
              )}
            />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-label font-medium text-textPrimary">{c?.name ?? "Choose a customer"}</span>
              <span className="text-caption text-textMuted">{step === 4 ? "Order form" : "Order form · Draft"}</span>
            </span>
          </div>
          <span className={cn("leading-7 font-medium text-textPrimary", step === 4 ? "text-[20px]" : "text-[22px]")}>{name}</span>
          {step === 0 ? (
            <>
              <div className="flex flex-col gap-2.5">
                {[92, 100, 86, 96, 70].map((w, i) => (
                  <span key={i} className="h-2 animate-[nw-rise_520ms_var(--ease-smooth)_both] rounded-full bg-kbdBg" style={{ animationDelay: `${150 + i * 70}ms`, width: `${w}%` }} />
                ))}
              </div>
              <div className="flex items-end justify-between gap-6 pt-3">
                {[0, 1].map((i) => (
                  <span key={i} className="flex flex-1 flex-col gap-1.5">
                    <span className="h-px bg-borderDark" />
                    <span className="h-1.5 w-1/2 rounded-full bg-kbdBg" />
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-3 border-t border-borderDark pt-4">
              {(
                [
                  ["Plan", `${plan} · ${seats} seats`],
                  ["Value", `${money(yearly)} / yr`],
                  ["Term", `${fmt(start)} – ${ends}`],
                ] as const
              ).map(([k, v], i) => (
                <div key={k} className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] justify-between gap-4 text-label" style={{ animationDelay: `${200 + i * 70}ms` }}>
                  <span className="text-textMuted">{k}</span>
                  <span className="text-textPrimary tabular-nums">{v}</span>
                </div>
              ))}
            </div>
          )}
          {step === 4 && (
            <span className="absolute top-6 right-6 flex rotate-[8deg] animate-[nw-stamp_500ms_var(--ease-smooth)_600ms_both] items-center gap-1 rounded-md border-2 border-blue-500/70 px-2 py-0.5 text-caption font-medium tracking-wide text-blue-600 uppercase dark:text-blue-400">
              <Check className="size-3.5" />
              Draft
            </span>
          )}
        </div>
      </div>
    );
  })();

  return (
    <Dialog open={open} onOpenChange={(v) => !v && close()}>
      <DialogContent size="wizard" overlay="veil">
        <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
          <div
            aria-hidden
            className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60"
          />
          <div aria-hidden className={cn("absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)", c ? `mesh-g${c.mesh}` : "bg-blue-400")} />
          <div key={step} className="relative flex size-full items-center justify-center p-10">
            {left}
          </div>
        </div>
        <div className="flex min-h-0 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 px-6">
            <button
              type="button"
              aria-label="Back"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className={cn(
                "flex size-8 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary",
                step === 0 && "pointer-events-none opacity-0",
              )}
            >
              <ChevronLeft className="size-4" />
            </button>
            <div aria-label={`Step ${step + 1} of 5`} className="flex flex-1 items-center gap-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
                  <span
                    className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth"
                    style={{ width: i < step || (i === step && (step > 0 || c)) ? "100%" : "0%" }}
                  />
                </span>
              ))}
            </div>
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">{step + 1}/5</span>
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <X className="size-4" />
            </button>
          </div>
          <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
            <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">{steps[step][0]}</DialogTitle>
            <p className="mt-1.5 text-label text-textMuted">{steps[step][1]}</p>
            <div className="mt-8 flex flex-col gap-6">
              {step === 0 && (
                <>
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Customer</span>
                    <SelectRoot
                      value={customer ?? ""}
                      onValueChange={(v) => {
                        setCustomer(v);
                        setSigner(0);
                      }}
                    >
                      <SelectBox
                        aria-label="Customer"
                        placeholder="Choose a customer"
                        className="h-control-lg min-w-0 px-3 text-label shadow-none focus:border-textMuted *:data-[slot=select-value]:overflow-hidden"
                      />
                      <SelectContent className="max-h-72">
                        {NEW_QUOTE_CUSTOMERS.map((t) => (
                          <SelectItem key={t.name} value={t.name} className="gap-2.5 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2">
                            <span className={cn("size-4 shrink-0 rounded", `mesh-g${t.mesh}`)} />
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </SelectRoot>
                  </div>
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Title</span>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={`${plan} plan subscription`}
                      className="h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted"
                    />
                  </label>
                </>
              )}
              {step === 1 && (
                <>
                  <div role="radiogroup" aria-label="Plan" className="flex flex-col gap-2.5">
                    {PLANS.map((p, i) => (
                      <button
                        key={p.name}
                        type="button"
                        role="radio"
                        aria-checked={plan === p.name}
                        onClick={() => setPlan(p.name)}
                        style={{ animationDelay: `${i * 45}ms` }}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-[border-color,box-shadow,background-color] duration-(--motion-base)",
                          RISE,
                          plan === p.name ? "border-textPrimary bg-card shadow-sm" : "border-borderDark hover:border-textMuted/50",
                        )}
                      >
                        <Radio on={plan === p.name} />
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="text-label font-medium text-textPrimary">{p.name}</span>
                          <span className="text-caption text-textMuted">{p.note}</span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-label font-medium text-textPrimary tabular-nums">{p.price ? money(p.price) : "Your price"}</span>
                          <span className="text-micro text-textMuted">{p.price ? "per seat / yr" : "set below"}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-lg border border-borderDark px-4 py-3">
                    <span className="flex flex-col gap-0.5">
                      <span className="text-label font-medium text-textPrimary">Seats</span>
                      <span className="text-caption text-textMuted tabular-nums">{money(yearly)} per year</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Fewer seats"
                        onClick={() => setSeats((s) => Math.max(1, s - 1))}
                        className="flex size-8 items-center justify-center rounded-md border border-borderDark text-textSecondary transition-colors hover:bg-panelBg"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        aria-label="Seats"
                        value={seats}
                        onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))}
                        className="h-8 w-16 rounded-md border border-borderDark bg-appBg text-center text-label text-textPrimary tabular-nums outline-none focus:border-textMuted"
                      />
                      <button
                        type="button"
                        aria-label="More seats"
                        onClick={() => setSeats((s) => s + 1)}
                        className="flex size-8 items-center justify-center rounded-md border border-borderDark text-textSecondary transition-colors hover:bg-panelBg"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </span>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Start date</span>
                    <input
                      type="date"
                      value={start}
                      onChange={(e) => setStart(e.target.value)}
                      className="h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary tabular-nums outline-none transition-colors placeholder:text-textMuted focus:border-textMuted dark:[color-scheme:dark]"
                    />
                  </label>
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Term</span>
                    <Segmented label="Term" options={TERMS} value={term} onChange={setTerm} render={(t) => `${t} months`} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Billing</span>
                    <Segmented label="Billing" options={BILLING} value={billing} onChange={setBilling} render={(b) => b} />
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-lg border border-borderDark px-4 py-3">
                    <span className="flex flex-col gap-0.5">
                      <span className="text-label font-medium text-textPrimary">Auto-renew</span>
                      <span className="text-caption text-textMuted">{renew ? `Renews on ${ends} unless cancelled` : `Ends on ${ends}`}</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={renew}
                      aria-label="Auto-renew"
                      onClick={() => setRenew((r) => !r)}
                      className={cn("crm-focus relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base) ease-smooth", renew ? "bg-brand" : "bg-kbdBg")}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth",
                          renew && "translate-x-3.5",
                        )}
                      />
                    </button>
                  </div>
                </>
              )}
              {step === 3 && c && (
                <>
                  <div className="flex flex-col gap-2.5">
                    <span className="text-caption text-textMuted">Signer at {c.name}</span>
                    <div role="radiogroup" className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                      {c.contacts.map((p, i) => (
                        <button
                          key={p.email}
                          type="button"
                          role="radio"
                          aria-checked={signer === i}
                          onClick={() => setSigner(i)}
                          style={{ animationDelay: `${i * 40}ms` }}
                          className={cn("flex items-center gap-3 border-b border-borderDark px-3.5 py-3 text-left transition-colors last:border-b-0 hover:bg-panelBg/60", RISE)}
                        >
                          <Avatar n={p.av} size={32} />
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-label font-medium text-textPrimary">{p.name}</span>
                            <span className="truncate text-caption text-textMuted">
                              {p.role} · {p.email}
                            </span>
                          </span>
                          <Radio on={signer === i} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <span className="text-caption text-textMuted">Owner on your team</span>
                    <div className="flex flex-wrap gap-2">
                      {OWNERS.map((o, i) => (
                        <button
                          key={o.name}
                          type="button"
                          aria-pressed={owner === i}
                          onClick={() => setOwner(i)}
                          className={cn(
                            "flex h-9 items-center gap-2 rounded-full border pr-3.5 pl-1 text-label transition-colors",
                            owner === i ? "border-brand bg-brand text-brandFg" : "border-borderDark text-textSecondary hover:bg-panelBg",
                          )}
                        >
                          <Avatar n={o.av} size={28} />
                          {o.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {step === 4 && (
                <dl className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                  {review.map(([k, v, to], i) => (
                    <div
                      key={k}
                      style={{ animationDelay: `${i * 35}ms` }}
                      className={cn("group flex items-center gap-4 border-b border-borderDark px-4 py-2.5 last:border-b-0", RISE)}
                    >
                      <dt className="w-20 shrink-0 text-caption text-textMuted">{k}</dt>
                      <dd className="min-w-0 flex-1 truncate text-label text-textPrimary tabular-nums">{v}</dd>
                      <button
                        type="button"
                        onClick={() => setStep(to)}
                        className="text-caption text-textMuted opacity-0 transition-opacity group-hover:opacity-100 hover:text-textPrimary focus-visible:opacity-100"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={!c}
              onClick={() => {
                if (step < 4) return setStep(step + 1);
                if (!c || !who) return;
                const id = nextCreatedId("contracts", "CT", CONTRACTS.map((r) => r.id));
                // The list row it adds: a draft, not started, owned by whoever the wizard named.
                const row: ContractRow = {
                  id, title: name, customer: c.name, mesh: c.mesh as ContractRow["mesh"], status: "Draft", tone: "neutral", value: price * seats,
                  start: day(start), renews: day(start, 0, term), due: "Not started", billing: billing.toLowerCase(), owner: me.name, ownerAv: me.av,
                };
                saveCreated("contracts", id, {
                  ...draftContract({
                    id,
                    customer: c,
                    info: NEW_CONTRACT_CUSTOMERS[c.name],
                    support: SUPPORT_TARGETS[plan],
                    title: name,
                    plan: plan === "Custom" ? "Growth" : plan,
                    price,
                    seats,
                    start,
                    term,
                    billing,
                    renew,
                    signer: who,
                    owner: me.name,
                  }),
                  row,
                });
                toastOnArrival(`Draft ${id} created for ${c.name}`);
                close();
                router.push(`/contracts/${id}`);
              }}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {step < 4 ? "Continue" : "Create draft"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
