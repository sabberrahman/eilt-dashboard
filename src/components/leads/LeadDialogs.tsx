"use client";

// Closing a lead: the three-step "Mark won" wizard (customer, people, contract) and the
// small "Why was it lost?" dialog.
import { useState } from "react";
import { Select as S } from "radix-ui";
import { Building2, Check, ChevronDown, CircleCheck, FilePenLine, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, SelectContent, SelectItem } from "@/components/overlay";
import { avatarBg, cn } from "@/components/ui";
import type { Lead } from "@/data/leads";
import { FIELD, WizardArt, WizardBody, WizardFoot, WizardHead } from "./NewLead";
import { TODAY, moveStage } from "./store";

const PLANS = [
  { value: "Starter", price: 240 },
  { value: "Growth", price: 360 },
  { value: "Scale", price: 480 },
  { value: "Enterprise", price: 600 },
];
const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const TRIGGER =
  "flex items-center justify-between gap-2 py-2 whitespace-nowrap focus-visible:border-textMuted *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center " +
  FIELD +
  " shadow-none data-[state=open]:border-textMuted";

function Pick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-caption text-textMuted">{label}</span>
      <S.Root value={value} onValueChange={onChange}>
        <S.Trigger data-slot="select-trigger" aria-label={label} className={TRIGGER}>
          <S.Value data-slot="select-value" />
          <S.Icon asChild>
            <ChevronDown className="size-4 opacity-50" />
          </S.Icon>
        </S.Trigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </S.Root>
    </div>
  );
}

let contractSeq = 1076;

export function WonWizard({ lead, open, onOpenChange }: { lead: Lead; open: boolean; onOpenChange: (v: boolean) => void }) {
  const [step, setStep] = useState(0);
  const people = lead.contacts ?? [];
  const [keep, setKeep] = useState<Set<string>>(() => new Set(people.map((p) => p[3])));
  const [plan, setPlan] = useState(lead.plan);
  const [seats, setSeats] = useState(String(lead.seats));
  const [billing, setBilling] = useState("annual");
  const [term, setTerm] = useState("12 months");
  const [start, setStart] = useState("2026-11-01");
  const price = PLANS.find((p) => p.value === plan)?.price ?? 0;
  const value = price * (parseInt(seats, 10) || 0);
  const existing = !!lead.upsell;

  const finish = () => {
    const contract = `CT-${++contractSeq}`;
    moveStage([lead.id], "Won", {
      closed: TODAY,
      close: TODAY,
      next: "Customer",
      customer: lead.customer ?? { name: lead.company, mesh: lead.mesh },
      contract,
      wonOn: `Won on ${TODAY}`,
      wonNote: `Now a customer, with a ${plan} contract for ${parseInt(seats, 10) || 0} seats.`,
      nextStep: undefined,
    });
    onOpenChange(false);
    setTimeout(() => setStep(0), 300);
  };

  const track: [typeof Building2, string, string][] = [
    [Building2, existing ? "Customer" : "New customer", lead.company],
    [Check, "Contacts", `${keep.size} ${keep.size === 1 ? "person" : "people"}`],
    [FilePenLine, "Draft contract", `${money(value)} / yr`],
  ];
  const meta = [lead.website, lead.location, lead.employees && `${lead.employees} employees`].filter(Boolean).join(" · ");

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setTimeout(() => setStep(0), 300);
      }}
    >
      <DialogContent size="wizard" overlay="veil">
        <WizardArt glow="bg-green-400">
          <div className="w-full max-w-[380px] overflow-hidden rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
            <div className="flex flex-col gap-4 p-6">
              <div className="flex items-center gap-3">
                <span className={cn("size-11 shrink-0 rounded-xl shadow-md", `mesh-g${lead.mesh}`)} />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[18px] leading-6 font-medium text-textPrimary">{lead.company}</span>
                  <span className="flex items-center gap-1 text-caption text-green-600 dark:text-green-400">
                    <CircleCheck className="size-3.5" />
                    Won
                  </span>
                </span>
              </div>
              <ol className="flex flex-col gap-2.5 border-t border-borderDark pt-4">
                {track.map(([Icon, t, sub], i) => (
                  <li key={t} className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-center gap-3" style={{ animationDelay: `${80 + i * 70}ms` }}>
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-(--motion-base)",
                        i <= step ? "border-textPrimary text-textPrimary" : "border-borderDark text-textMuted",
                      )}
                    >
                      <Icon className="size-3.5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className={cn("text-label", i <= step ? "text-textPrimary" : "text-textMuted")}>{t}</span>
                      <span className="truncate text-caption text-textMuted tabular-nums">{sub}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </WizardArt>
        <div className="flex min-h-0 flex-col">
          <WizardHead step={step} steps={3} onBack={() => setStep((s) => Math.max(0, s - 1))} onClose={() => onOpenChange(false)} />
          {step === 0 && (
            <WizardBody
              step={0}
              title={existing ? "Add to the customer" : "Create the customer"}
              text={`${lead.company} ${existing ? "keeps its record and gets" : "becomes a customer, with"} everything from the lead: emails, tasks, notes and meetings.`}
            >
              <div className="flex items-center gap-3 rounded-lg border border-borderDark bg-panelBg/40 p-3.5">
                <span className={cn("size-10 shrink-0 rounded-lg", `mesh-g${lead.mesh}`)} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label font-medium text-textPrimary">{lead.company}</span>
                  <span className="truncate text-caption text-textMuted">{meta || `${lead.plan} · ${lead.seats} seats`}</span>
                </span>
                <span className="shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-caption text-green-700 dark:bg-green-500/10 dark:text-green-400">
                  {existing ? "Customer" : "New customer"}
                </span>
              </div>
            </WizardBody>
          )}
          {step === 1 && (
            <WizardBody step={1} title="Bring people across" text="These contacts join the customer. The first one signs the contract.">
              <ul className="flex flex-col gap-2">
                {people.map(([av, name, title, email], i) => (
                  <li key={email}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-borderDark p-3 transition-colors hover:bg-panelBg/40">
                      <input
                        type="checkbox"
                        className="crm-check"
                        checked={keep.has(email)}
                        onChange={(e) =>
                          setKeep((k) => {
                            const n = new Set(k);
                            if (e.target.checked) n.add(email);
                            else n.delete(email);
                            return n;
                          })
                        }
                      />
                      <span className="size-7 shrink-0 rounded-full" style={avatarBg(av)} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-label text-textPrimary">{name}</span>
                        <span className="truncate text-caption text-textMuted">
                          {title} · {email}
                        </span>
                      </span>
                      {i === 0 && <span className="shrink-0 text-caption text-textMuted">Signs</span>}
                    </label>
                  </li>
                ))}
              </ul>
            </WizardBody>
          )}
          {step === 2 && (
            <WizardBody step={2} title="Draft the contract" text="Prefilled from the lead. It's created as a draft, ready to send for signature.">
              <div className="grid grid-cols-2 gap-3">
                <Pick label="Plan" value={plan} onChange={setPlan} options={PLANS.map((p) => ({ value: p.value, label: `${p.value} · $${p.price}/seat` }))} />
                <label className="flex flex-col gap-2">
                  <span className="text-caption text-textMuted">Seats</span>
                  <input inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value.replace(/\D/g, ""))} className={cn(FIELD, "tabular-nums")} />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Pick label="Billing" value={billing} onChange={setBilling} options={["annual", "monthly"].map((v) => ({ value: v, label: v }))} />
                <Pick label="Term" value={term} onChange={setTerm} options={["12 months", "24 months", "36 months"].map((v) => ({ value: v, label: v }))} />
              </div>
              <label className="flex flex-col gap-2">
                <span className="text-caption text-textMuted">Start</span>
                <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={cn(FIELD, "tabular-nums dark:[color-scheme:dark]")} />
              </label>
              <p className="flex items-center justify-between rounded-lg bg-panelBg/60 px-3 py-2.5 text-label">
                <span className="text-textMuted">Annual value</span>
                <span className="text-textPrimary tabular-nums">{money(value)}</span>
              </p>
            </WizardBody>
          )}
          <WizardFoot label={step === 2 ? "Mark won" : "Continue"} disabled={step === 2 && value <= 0} onClick={() => (step === 2 ? finish() : setStep(step + 1))} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

const REASONS = ["Price", "Timing", "Chose a competitor", "No budget", "No response", "Other"];

export function LostDialog({ lead, open, onOpenChange }: { lead: Lead; open: boolean; onOpenChange: (v: boolean) => void }) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const done = () => {
    moveStage([lead.id], "Lost", { lostReason: reason, closed: TODAY, close: TODAY, next: reason, lostOn: `Lost on ${TODAY} · ${reason}`, nextStep: undefined });
    onOpenChange(false);
    setReason("");
    setNote("");
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm" className="gap-5 p-6" style={{ width: "min(420px, calc(100vw - 32px))" }}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-title leading-7 font-medium text-textPrimary">Why was {lead.company} lost?</DialogTitle>
            <p className="text-label text-textMuted">The lead keeps its history and can be reopened.</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </button>
        </div>
        <div role="radiogroup" aria-label="Reason" className="flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={reason === r}
              onClick={() => setReason(r)}
              className={cn(
                "h-control-lg rounded-full border px-3 text-label transition-colors",
                reason === r ? "border-textPrimary bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg",
              )}
            >
              {r}
            </button>
          ))}
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-caption text-textMuted">Note (optional)</span>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What would have changed their mind?"
            className="w-full resize-none rounded-md border border-borderDark bg-appBg px-3 py-2 text-label text-textPrimary outline-none placeholder:text-textMuted focus:border-textMuted"
          />
        </label>
        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={() => onOpenChange(false)} className="h-button rounded-md px-3 text-label text-textSecondary transition-colors hover:bg-panelBg">
            Cancel
          </button>
          <button
            type="button"
            disabled={!reason}
            onClick={done}
            className="flex h-button items-center rounded-md bg-brand px-3 text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
          >
            Mark lost
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
