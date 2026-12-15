"use client";

import { useState } from "react";
import { ChevronLeft, LifeBuoy, Mail, MessageSquareMore, Phone, SquarePen, Timer, X } from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { avatarBg, cn } from "@/components/ui";
import { Dialog, DialogContent, DialogTitle, SelectContent, SelectItem, SelectRoot, SelectValue, SelectBox, toast } from "@/components/overlay";
import type { Email } from "@/data/emails";
import { REPLY_TO } from "@/data/emails-ai";

const CHIPS = ["Can't sign in", "Question about an invoice", "Integration stopped working", "Import failed", "How do I…?"];
const CHANNELS = [
  { id: "Phone", icon: Phone },
  { id: "Email", icon: Mail },
  { id: "Message", icon: MessageSquareMore },
  { id: "Form", icon: SquarePen },
] as const;
const QUEUES = ["Support", "Billing", "Technical"] as const;
const PRIORITIES = [
  { id: "Urgent", dot: "bg-red-500", reply: "Reply in 1 h" },
  { id: "High", dot: "bg-orange-500", reply: "Reply in 4 h" },
  { id: "Normal", dot: "bg-blue-500", reply: "Reply in 24 h" },
  { id: "Low", dot: "bg-textMuted", reply: "Reply in 48 h" },
] as const;
const ASSIGNEES = [
  { id: "Unassigned", n: 0 },
  { id: "Jane Moore", n: 26 },
  { id: "Veronica Han", n: 17 },
  { id: "John Harry", n: 12 },
  { id: "Lily Sinh Katty", n: 19 },
];
const ROLES: Record<string, string> = { "John Harry": "Founder & CEO", "Veronica Han": "Founder & CEO", "Lily Sinh Katty": "Founder & CEO", "Oliver Whitfield": "IT Lead", "Oliver Tanaka": "IT Lead", "Mei Lindqvist": "Head of Operations" };

const PILL = "flex h-8 items-center gap-1.5 rounded-full border px-3 text-label transition-colors duration-(--motion-base)";
const pill = (on: boolean) => cn(PILL, on ? "border-textPrimary bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg");
const INPUT = "h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted";

let nextTicket = 1161;

function Radios<T extends string>({ label, items, value, onChange, render }: { label: string; items: readonly T[]; value: T; onChange: (v: T) => void; render?: (v: T) => React.ReactNode }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((v) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className={pill(value === v)}>
          {render?.(v)}
          {v}
        </button>
      ))}
    </div>
  );
}

export function TicketDialog({ email, onClose, onCreated }: { email: Email; onClose: () => void; onCreated: (id: string) => void }) {
  const company = email.company!;
  const asker = REPLY_TO[email.id];
  const last = email.messages?.[email.messages.length - 1];
  const theirs = [...(email.messages ?? [])].reverse().find((m) => m.from !== "You") ?? last;
  const role = ROLES[asker?.name ?? ""] ?? "Contact";
  const [step, setStep] = useState(1);
  const [customer, setCustomer] = useState(company.name);
  const [subject, setSubject] = useState(email.subject);
  const [need, setNeed] = useState(theirs?.body ?? "");
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]["id"]>("Email");
  const [queue, setQueue] = useState<(typeof QUEUES)[number]>("Support");
  const [priority, setPriority] = useState<(typeof PRIORITIES)[number]["id"]>("Normal");
  const [assignee, setAssignee] = useState("Unassigned");
  const Ch = CHANNELS.find((c) => c.id === channel)!.icon;
  const pr = PRIORITIES.find((p) => p.id === priority)!;

  const create = () => {
    const id = `TK-${nextTicket++}`;
    toast({ icon: <LifeBuoy />, message: `${id} created for ${customer}` });
    onCreated(id);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="wizard" overlay="veil">
        <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
          <div
            aria-hidden
            className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60"
          />
          <div aria-hidden className={`absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel) mesh-g${company.mesh}`} />
          <div className="relative flex size-full items-center justify-center p-10">
            <div className="flex w-full max-w-[380px] animate-[nw-float_6s_ease-in-out_infinite] flex-col gap-4">
              <div className="flex flex-col gap-4 rounded-2xl border border-borderDark bg-appBg p-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
                <div className="flex items-center gap-3">
                  <span className={`size-9 shrink-0 animate-[nw-pop_400ms_var(--ease-smooth)_both] rounded-lg mesh-g${company.mesh}`} />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-caption text-textMuted">New ticket</span>
                    <span className="truncate text-label font-medium text-textPrimary">{customer}</span>
                  </span>
                  <span className="ml-auto flex items-center gap-1 text-caption text-textMuted">
                    <Ch className="size-3.5" />
                    {channel}
                  </span>
                </div>
                {step > 1 && subject && <span className="animate-[nw-rise_520ms_var(--ease-smooth)_both] text-body leading-6 font-medium text-textPrimary">{subject}</span>}
                {asker && (
                  <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] gap-2.5" style={{ animationDelay: "70ms" }}>
                    <span className="size-7 shrink-0 rounded-full" style={avatarBg(asker.avatar)} />
                    <span className="flex min-w-0 flex-col gap-1 rounded-xl rounded-tl-sm bg-panelBg px-3 py-2">
                      <span className="text-caption text-textMuted">
                        {asker.name} · {role}
                      </span>
                      <span className="line-clamp-3 text-label leading-5 text-textSecondary">{need.replace(/\s*\n+\s*/g, " ")}</span>
                    </span>
                  </div>
                )}
              </div>
              {step > 2 && (
                <div
                  className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-center gap-3 rounded-2xl border border-borderDark bg-appBg px-5 py-3.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]"
                  style={{ animationDelay: "140ms" }}
                >
                  <span title={`${priority} priority`} className="inline-flex shrink-0 items-center gap-1.5 text-caption">
                    <span className={cn("size-2 shrink-0 rounded-full transition-colors duration-(--motion-base)", pr.dot)} />
                    <span className="text-textSecondary">{priority}</span>
                  </span>
                  <span className="text-caption text-textMuted">·</span>
                  <span className="text-label text-textSecondary">{queue}</span>
                  <span className="ml-auto flex items-center gap-1.5 text-caption text-textMuted tabular-nums">
                    <Timer className="size-3.5" />
                    {pr.reply}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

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
                  <span className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: i <= step ? "100%" : "0%" }} />
                </span>
              ))}
            </div>
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">{step}/3</span>
            <button type="button" aria-label="Close" onClick={onClose} className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
              <X className="size-4" />
            </button>
          </div>

          <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
            {step === 1 && (
              <>
                <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">Who needs help?</DialogTitle>
                <p className="mt-1.5 text-label text-textMuted">The customer and the person asking.</p>
                <div className="mt-8 flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Customer</span>
                    <SelectRoot value={customer} onValueChange={setCustomer}>
                      <SelectBox aria-label="Customer" className="h-control-lg! px-3 text-label! shadow-none! sm:w-full!">
                        <SelectValue data-slot="select-value" />
                      </SelectBox>
                      <SelectContent style={{ zIndex: 100 }}>
                        <SelectItem value={company.name}>
                          <span className="inline-flex items-center gap-2.5">
                            <span className={`size-4 shrink-0 rounded mesh-g${company.mesh}`} />
                            {company.name}
                          </span>
                        </SelectItem>
                      </SelectContent>
                    </SelectRoot>
                  </div>
                  {asker && (
                    <div className="flex animate-fade-in flex-col gap-2.5">
                      <span className="text-caption text-textMuted">Who&apos;s asking</span>
                      <div role="radiogroup" aria-label="Who's asking" className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                        <button
                          type="button"
                          role="radio"
                          aria-checked
                          className="flex animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-3 border-b border-borderDark bg-panelBg px-3.5 py-3 text-left transition-colors last:border-b-0"
                        >
                          <span className="size-8 shrink-0 rounded-full" style={avatarBg(asker.avatar)} />
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-label font-medium text-textPrimary">{asker.name}</span>
                            <span className="truncate text-caption text-textMuted">
                              {role} · {asker.email}
                            </span>
                          </span>
                          <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-textPrimary transition-colors">
                            <span className="size-2 rounded-full bg-textPrimary" />
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">What do they need?</DialogTitle>
                <p className="mt-1.5 text-label text-textMuted">In their words, or a summary of the call.</p>
                <div className="mt-8 flex flex-col gap-6">
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Subject</span>
                    <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Can't sign in after the password reset" className={INPUT} />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CHIPS.map((c, i) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSubject(c)}
                        style={{ animationDelay: `${i * 30}ms` }}
                        className={cn(
                          "h-7 animate-[nw-rise_350ms_var(--ease-smooth)_both] rounded-full border px-3 text-caption transition-colors",
                          subject === c ? "border-brand bg-brand text-brandFg" : "border-borderDark text-textSecondary hover:bg-panelBg",
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">What they need</span>
                    <textarea rows={5} value={need} onChange={(e) => setNeed(e.target.value)} placeholder="In their words, or a summary of the call" className={cn(INPUT, "h-auto resize-none py-2.5 leading-6")} />
                  </label>
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">How it came in</span>
                    <div role="radiogroup" aria-label="Channel" className="flex flex-wrap gap-2">
                      {CHANNELS.map((c) => (
                        <button key={c.id} type="button" role="radio" aria-checked={channel === c.id} onClick={() => setChannel(c.id)} className={pill(channel === c.id)}>
                          <c.icon className="size-3.5" />
                          {c.id}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">Sort it</DialogTitle>
                <p className="mt-1.5 text-label text-textMuted">Where it goes and how fast it needs an answer.</p>
                <div className="mt-8 flex flex-col gap-6">
                  <div className="flex animate-fade-in items-start gap-3 rounded-lg border border-borderDark bg-panelBg px-3.5 py-3">
                    <AgentMark className="mt-0.5 size-4 shrink-0" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-label text-textPrimary">Rune suggests Support · Normal</span>
                      <span className="text-caption text-textMuted">Reads like a support question</span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Queue</span>
                    <Radios label="Queue" items={QUEUES} value={queue} onChange={setQueue} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Priority</span>
                    <Radios
                      label="Priority"
                      items={PRIORITIES.map((p) => p.id)}
                      value={priority}
                      onChange={setPriority}
                      render={(v) => <span className={cn("size-2 rounded-full", PRIORITIES.find((p) => p.id === v)!.dot)} />}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Who takes it</span>
                    <Radios
                      label="Assignee"
                      items={ASSIGNEES.map((a) => a.id)}
                      value={assignee}
                      onChange={setAssignee}
                      render={(v) => {
                        const a = ASSIGNEES.find((x) => x.id === v)!;
                        return a.n ? <span className="size-4 rounded-full" style={avatarBg(a.n)} /> : <span className="size-4 rounded-full border border-dashed border-textMuted" />;
                      }}
                    />
                  </div>
                  <p className="text-caption leading-5 text-textMuted">
                    {customer} is on the Starter plan: a first reply within 24 business hours and a fix within 72.
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={step === 2 && !subject.trim()}
              onClick={() => (step < 3 ? setStep(step + 1) : create())}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {step < 3 ? "Continue" : "Create ticket"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
