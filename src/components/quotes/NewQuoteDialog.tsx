"use client";

// New quote wizard: who it's for, plan and seats, then a summary. A live preview card on the left
// fills in as each step is answered.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Minus, Plus, Store, Target, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, SelectBox, SelectContent, SelectItem, SelectRoot } from "@/components/overlay";
import { cn } from "@/components/ui/cn";
import { Avatar } from "@/components/ui/entity";
import { NEW_QUOTE_CUSTOMERS, NEW_QUOTE_LEADS, type NewQuoteTarget } from "@/data/quotes-new";
import { QUOTES, type QuoteRow } from "@/data/quotes";
import { nextCreatedId, saveCreated } from "./created";
import { OWNER, TODAY, day, draftQuote } from "./draft";

const PLANS = [
  { name: "Starter", price: 240 },
  { name: "Growth", price: 360 },
  { name: "Scale", price: 480 },
  { name: "Enterprise", price: 600 },
] as const;
const BILLING = ["yearly", "quarterly", "monthly"] as const;

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const RISE = "animate-[nw-rise_400ms_var(--ease-smooth)_both]";
const CARD_BTN = "flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors duration-(--motion-base)";
const ON = "border-textPrimary bg-panelBg";
const OFF = "border-borderDark hover:bg-panelBg/60";

type Kind = "lead" | "customer";

function Preview({ target, contact, plan, seats, billing, step }: { target?: NewQuoteTarget; contact?: number; plan: string; seats: number; billing: string; step: number }) {
  const who = target?.contacts[contact ?? 0];
  const price = PLANS.find((p) => p.name === plan)?.price ?? 0;
  return (
    <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
      <div
        aria-hidden
        className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60"
      />
      <div aria-hidden className={cn("absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)", `mesh-g${target?.mesh ?? 2}`)} />
      <div className="relative flex size-full items-center justify-center p-10">
        <div className="relative w-full max-w-[380px] animate-[nw-float_6s_ease-in-out_infinite]">
          <div className="flex flex-col gap-5 rounded-2xl border border-borderDark bg-appBg p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
            <div className="flex items-start justify-between gap-3">
              <span className="flex flex-col gap-1">
                <span className="text-title leading-6 font-medium text-textPrimary">Quote</span>
                <span className="text-caption text-textMuted">{target ? `${plan} plan for ${target.name}` : "For…"}</span>
              </span>
              <span
                key={target?.name ?? "none"}
                className={cn(
                  "size-9 shrink-0 animate-[nw-pop_400ms_var(--ease-smooth)_both] rounded-lg",
                  target ? `mesh-g${target.mesh}` : "border border-dashed border-borderDark",
                )}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-caption text-textMuted">Prepared for</span>
              {who ? (
                <span key={`${target?.name}-${who.name}`} className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-center gap-2">
                  <Avatar n={who.av} size={24} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-label text-textPrimary">{who.name}</span>
                    <span className="truncate text-caption text-textMuted">{who.role}</span>
                  </span>
                </span>
              ) : (
                <span className="h-6 w-40 rounded-md bg-panelBg" />
              )}
            </div>
            {step > 0 && target && (
              <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] flex-col gap-2 border-t border-borderDark pt-4">
                <span className="flex items-baseline justify-between gap-3 text-label">
                  <span className="text-textPrimary">{plan} plan</span>
                  <span className="text-textSecondary tabular-nums">
                    {money(price)} × {seats}
                  </span>
                </span>
                <span className="text-caption text-textMuted">
                  {seats} seats · 12 months · billed {billing}
                </span>
                <span className="mt-2 flex items-baseline justify-between border-t border-borderDark pt-3">
                  <span className="text-caption text-textMuted">Total a year</span>
                  <span key={price * seats} className="animate-fade text-[22px] leading-7 font-medium text-textPrimary tabular-nums">
                    {money(price * seats)}
                  </span>
                </span>
              </div>
            )}
          </div>
          {step === 2 && (
            <span
              className="absolute top-5 right-16 rotate-[-12deg] animate-[nw-stamp_500ms_var(--ease-smooth)_both] rounded-md border-2 border-textMuted px-2 py-0.5 text-caption font-medium tracking-widest text-textMuted"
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

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span className="text-caption text-textMuted">{label}</span>
      {children}
    </div>
  );
}

export function NewQuoteDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<Kind>("lead");
  const [pick, setPick] = useState<Record<Kind, string | undefined>>({ lead: undefined, customer: undefined });
  const [contact, setContact] = useState(0);
  const [plan, setPlan] = useState("Scale");
  const [seats, setSeats] = useState(10);
  const [billing, setBilling] = useState("yearly");

  const list = kind === "lead" ? NEW_QUOTE_LEADS : NEW_QUOTE_CUSTOMERS;
  const target = list.find((t) => t.name === pick[kind]);
  const who = target?.contacts[contact];

  const choose = (name: string) => {
    const t = list.find((x) => x.name === name);
    setPick((p) => ({ ...p, [kind]: name }));
    setContact(0);
    if (t) {
      setPlan(t.plan);
      setSeats(t.seats);
      setBilling(t.billing);
    }
  };
  const switchKind = (k: Kind) => {
    setKind(k);
    const t = (k === "lead" ? NEW_QUOTE_LEADS : NEW_QUOTE_CUSTOMERS).find((x) => x.name === pick[k]);
    setContact(0);
    if (t) {
      setPlan(t.plan);
      setSeats(t.seats);
      setBilling(t.billing);
    }
  };
  const reset = () => {
    setStep(0);
    setKind("lead");
    setPick({ lead: undefined, customer: undefined });
    setContact(0);
  };
  const close = () => {
    onClose();
    setTimeout(reset, 300);
  };
  const price = PLANS.find((p) => p.name === plan)?.price ?? 0;

  const titles = [
    ["Who is it for?", "An open lead or one of your customers, and who receives it."],
    ["Plan and seats", "You can add services, a discount and tax on the quote."],
    ["Ready to write", "It starts as a draft. Nothing is sent yet."],
  ] as const;

  const summary: [string, string, number][] = target
    ? [
        ["For", target.name, 0],
        ["Send to", who ? `${who.name} · ${who.email}` : "", 0],
        ["Plan", `${plan}, ${seats} seats`, 1],
        ["Billing", `Billed ${billing}`, 1],
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && close()}>
      <DialogContent size="wizard" overlay="veil">
        <Preview target={target} contact={contact} plan={plan} seats={seats} billing={billing} step={step} />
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
            <div aria-label={`Step ${step + 1} of 3`} className="flex flex-1 items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
                  <span
                    className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth"
                    style={{ width: i < step || (i === step && (step > 0 || target)) ? "100%" : "0%" }}
                  />
                </span>
              ))}
            </div>
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">{step + 1}/3</span>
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
            <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">{titles[step][0]}</DialogTitle>
            <p className="mt-1.5 text-label text-textMuted">{titles[step][1]}</p>
            <div className="mt-8 flex flex-col gap-6">
              {step === 0 && (
                <>
                  <div role="radiogroup" aria-label="For" className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        ["lead", Target, "An open lead", "A new deal"],
                        ["customer", Store, "A customer", "An upgrade or more seats"],
                      ] as const
                    ).map(([k, I, t, d], i) => (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={kind === k}
                        onClick={() => switchKind(k)}
                        style={{ animationDelay: `${i * 50}ms` }}
                        className={cn(CARD_BTN, RISE, "gap-2", kind === k ? ON : OFF)}
                      >
                        <I className="size-4 text-textMuted" />
                        <span className="flex flex-col">
                          <span className="text-label font-medium text-textPrimary">{t}</span>
                          <span className="text-caption text-textMuted">{d}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  <Field key={kind} label={kind === "lead" ? "Lead" : "Customer"} className="animate-fade-in">
                    <SelectRoot value={pick[kind] ?? ""} onValueChange={choose}>
                      <SelectBox
                        aria-label={kind === "lead" ? "Lead" : "Customer"}
                        placeholder={kind === "lead" ? "Choose an open lead" : "Choose a customer"}
                        className="h-control-lg min-w-0 px-3 text-label shadow-none focus:border-textMuted *:data-[slot=select-value]:overflow-hidden"
                      />
                      <SelectContent className="max-h-72">
                        {list.map((t) => (
                          <SelectItem key={t.name} value={t.name} className="gap-2.5 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2">
                            <span className={cn("size-4 shrink-0 rounded", `mesh-g${t.mesh}`)} />
                            {t.name}
                            {t.stage && <span className="ml-1.5 text-textMuted">· {t.stage}</span>}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </SelectRoot>
                  </Field>
                  {target && (
                    <Field key={target.name} label="Send to" className="animate-fade-in gap-2.5">
                      <div role="radiogroup" aria-label="Send to" className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                        {target.contacts.map((c, i) => (
                          <button
                            key={c.email}
                            type="button"
                            role="radio"
                            aria-checked={contact === i}
                            onClick={() => setContact(i)}
                            style={{ animationDelay: `${i * 40}ms` }}
                            className={cn(
                              "flex items-center gap-3 border-b border-borderDark px-3.5 py-3 text-left transition-colors last:border-b-0",
                              RISE,
                              contact === i ? "bg-panelBg" : "hover:bg-panelBg/60",
                            )}
                          >
                            <Avatar n={c.av} size={32} />
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="truncate text-label font-medium text-textPrimary">{c.name}</span>
                              <span className="truncate text-caption text-textMuted">
                                {c.role} · {c.email}
                              </span>
                            </span>
                            <span
                              className={cn(
                                "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                                contact === i ? "border-textPrimary" : "border-borderDark",
                              )}
                            >
                              {contact === i && <span className="size-2 rounded-full bg-textPrimary" />}
                            </span>
                          </button>
                        ))}
                      </div>
                    </Field>
                  )}
                </>
              )}
              {step === 1 && (
                <>
                  <div role="radiogroup" aria-label="Plan" className="grid grid-cols-2 gap-2.5">
                    {PLANS.map((p, i) => (
                      <button
                        key={p.name}
                        type="button"
                        role="radio"
                        aria-checked={plan === p.name}
                        onClick={() => setPlan(p.name)}
                        style={{ animationDelay: `${i * 40}ms` }}
                        className={cn(CARD_BTN, RISE, "gap-0.5", plan === p.name ? ON : OFF)}
                      >
                        <span className="text-label font-medium text-textPrimary">{p.name}</span>
                        <span className="text-caption text-textMuted tabular-nums">{money(p.price)} a seat a year</span>
                      </button>
                    ))}
                  </div>
                  <Field label="Seats">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Fewer seats"
                        onClick={() => setSeats((s) => Math.max(1, s - 1))}
                        className="flex size-control-lg shrink-0 items-center justify-center rounded-md border border-borderDark transition-colors hover:bg-panelBg"
                      >
                        <Minus className="size-4 text-textSecondary" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        aria-label="Seats"
                        value={seats}
                        onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))}
                        className="h-control-lg w-24 min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-center text-label text-textPrimary tabular-nums outline-none transition-colors placeholder:text-textMuted focus:border-textMuted"
                      />
                      <button
                        type="button"
                        aria-label="More seats"
                        onClick={() => setSeats((s) => s + 1)}
                        className="flex size-control-lg shrink-0 items-center justify-center rounded-md border border-borderDark transition-colors hover:bg-panelBg"
                      >
                        <Plus className="size-4 text-textSecondary" />
                      </button>
                    </div>
                  </Field>
                  <Field label="Billing">
                    <div role="radiogroup" aria-label="Billing" className="flex flex-wrap gap-2">
                      {BILLING.map((b) => (
                        <button
                          key={b}
                          type="button"
                          role="radio"
                          aria-checked={billing === b}
                          onClick={() => setBilling(b)}
                          className={cn(
                            "flex h-8 items-center gap-1.5 rounded-full border px-3 text-label transition-colors duration-(--motion-base)",
                            billing === b ? "border-textPrimary bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg",
                          )}
                        >
                          Billed {b}
                        </button>
                      ))}
                    </div>
                  </Field>
                </>
              )}
              {step === 2 && (
                <div className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                  {[...summary, ["Total a year", money(price * seats), -1] as [string, string, number]].map(([k, v, to], i) => (
                    <div
                      key={k}
                      style={{ animationDelay: `${i * 40}ms` }}
                      className={cn("flex items-center gap-3 border-b border-borderDark px-3.5 py-3 last:border-b-0", RISE)}
                    >
                      <span className="w-28 shrink-0 text-caption text-textMuted">{k}</span>
                      <span className="min-w-0 flex-1 truncate text-label text-textPrimary tabular-nums">{v}</span>
                      {to >= 0 && (
                        <button
                          type="button"
                          onClick={() => setStep(to)}
                          className="h-7 shrink-0 rounded-md px-2 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={!target}
              onClick={() => {
                if (step < 2) setStep(step + 1);
                else if (target && who) {
                  const id = nextCreatedId("quotes", "QT", QUOTES.map((r) => r.id));
                  const detail = draftQuote({ id, kind, target, to: who, plan, price, seats, billing });
                  // The list row it adds (Drafts, not sent, valid 30 days, written by the quote owner).
                  const row: QuoteRow = {
                    id, href: `/quotes/${id}`, title: detail.title, customer: target.name, mesh: target.mesh as QuoteRow["mesh"], status: "Draft", tone: "neutral",
                    total: price * seats, valid: day(TODAY, 30), owner: OWNER.name, ownerAv: OWNER.av,
                  };
                  saveCreated("quotes", id, { ...detail, row });
                  close();
                  router.push(`/quotes/${id}?edit`);
                }
              }}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {step < 2 ? "Continue" : "Write quote"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
