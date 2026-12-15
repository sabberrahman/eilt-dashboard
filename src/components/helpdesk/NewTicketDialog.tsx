"use client";

// "New ticket" wizard: a live preview card on the left, three short steps on the right
// (who needs help, what they need, how urgent), built on the shared wizard dialog.
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Select as S } from "radix-ui";
import { ChevronDown, ChevronLeft, LifeBuoy, Mail, MessageSquareMore, Phone, SquarePen, Timer, X, type LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, SelectContent, SelectItem, toast } from "@/components/overlay";
import { cn } from "@/components/ui/cn";
import { PEOPLE } from "@/data/network";
import { CONTRACTS } from "@/data/contracts";
import { avatarStyle, PriorityText } from "./TicketParts";
import { TicketUrgency, type Urgency } from "./TicketUrgency";
import { NEW_TICKET_ID, NEW_TICKET_KEY, PLAN_TARGETS, createdNow, suggest, type NewTicket } from "./newTicket";

type Customer = { id: string; name: string; mesh: number | null; people: { id: string; name: string; title: string; email: string; avatar: number }[] };

// Customers in their record order, each with the people there who can raise a ticket.
const CUSTOMERS: Customer[] = (() => {
  const m = new Map<string, Customer>();
  for (const p of PEOPLE) {
    if (!p.id.startsWith("ct-")) continue;
    const c = m.get(p.mapId) ?? { id: p.mapId, name: p.company, mesh: p.mesh, people: [] };
    c.people.push({ id: p.id, name: p.name, title: p.title, email: p.email, avatar: p.avatar });
    m.set(p.mapId, c);
  }
  return [...m.values()].sort((a, b) => Number(a.id) - Number(b.id));
})();

/** Each customer's plan, from its subscription contract. */
const PLAN = new Map(CONTRACTS.filter((c) => c.title.endsWith("plan subscription")).map((c) => [c.customer, c.title.split(" ")[0]]));

const TOPICS = ["Can't sign in", "Question about an invoice", "Integration stopped working", "Import failed", "How do I…?"];
const CHANNELS: { value: string; icon: LucideIcon }[] = [
  { value: "Phone", icon: Phone },
  { value: "Email", icon: Mail },
  { value: "Message", icon: MessageSquareMore },
  { value: "Form", icon: SquarePen },
];

const INPUT =
  "w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted";

/** Fields to start the wizard with, by name (Messages "Create ticket" passes the thread's). */
export type NewTicketPrefill = { customer: string; asker?: string; channel?: string; subject?: string; need?: string };

export function NewTicketDialog({ open, onOpenChange, prefill }: { open: boolean; onOpenChange: (o: boolean) => void; prefill?: NewTicketPrefill }) {
  const [step, setStep] = useState(1);
  const [customerId, setCustomerId] = useState<string>("");
  const [askerId, setAskerId] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [need, setNeed] = useState("");
  const [channel, setChannel] = useState("Phone");
  const [urgency, setUrgency] = useState<Urgency>({ priority: "Normal", queue: "Support", assignee: "Unassigned" });
  const router = useRouter();

  const customer = useMemo(() => CUSTOMERS.find((c) => c.id === customerId) ?? null, [customerId]);
  const asker = customer?.people.find((p) => p.id === askerId) ?? null;
  const Channel = CHANNELS.find((c) => c.value === channel)!.icon;
  const suggestion = useMemo(() => suggest(subject, need), [subject, need]);
  const plan = (customer && PLAN.get(customer.name)) || "Scale";
  const canContinue = step === 1 ? !!asker : step === 2 ? !!subject.trim() && !!need.trim() : true;

  // Read the prefill each time the wizard opens.
  const [seen, setSeen] = useState(false);
  if (open !== seen) {
    setSeen(open);
    if (open && prefill) {
      const c = CUSTOMERS.find((x) => x.name === prefill.customer);
      if (c) {
        setCustomerId(c.id);
        setAskerId((c.people.find((p) => p.name === prefill.asker) ?? c.people[0])?.id ?? "");
      }
      if (prefill.subject != null) setSubject(prefill.subject);
      if (prefill.need != null) setNeed(prefill.need);
      if (prefill.channel && CHANNELS.some((x) => x.value === prefill.channel)) setChannel(prefill.channel);
    }
  }

  const reset = () => {
    setStep(1);
    setCustomerId("");
    setAskerId("");
    setSubject("");
    setNeed("");
    setChannel("Phone");
    setUrgency({ priority: "Normal", queue: "Support", assignee: "Unassigned" });
  };
  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) setTimeout(reset, 300);
  };
  const next = () => {
    if (step === 2) setUrgency({ queue: suggestion.queue, priority: suggestion.priority, assignee: "Unassigned" });
    if (step < 3) return setStep(step + 1);
    if (!customer || !asker) return;
    const made: NewTicket = {
      customer: customer.name,
      customerId: customer.id,
      mesh: customer.mesh,
      askerId: asker.id,
      subject: subject.trim(),
      need: need.trim(),
      channel,
      ...urgency,
      tag: suggestion.tag,
      created: createdNow(),
    };
    sessionStorage.setItem(NEW_TICKET_KEY, JSON.stringify(made));
    close(false);
    router.push(`/helpdesk/${NEW_TICKET_ID}`);
    toast({ icon: <LifeBuoy />, message: `${NEW_TICKET_ID} created for ${customer.name}` });
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="wizard" overlay="veil">
        <DialogTitle className="sr-only">New ticket</DialogTitle>
        {/* Preview */}
        <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
          <div className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60" />
          <div className={cn("absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)", `mesh-g${customer?.mesh ?? 3}`)} />
          <div className="relative flex size-full items-center justify-center p-10">
            <div className="flex w-full max-w-[380px] animate-[nw-float_6s_ease-in-out_infinite] flex-col gap-4">
              <div className="flex flex-col gap-4 rounded-2xl border border-borderDark bg-appBg p-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
                <div className="flex items-center gap-3">
                  <span
                    key={customer?.id ?? "none"}
                    className={cn("size-9 shrink-0 animate-[nw-pop_400ms_var(--ease-smooth)_both] rounded-lg", customer ? `mesh-g${customer.mesh}` : "border border-dashed border-borderDark")}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-caption text-textMuted">New ticket</span>
                    <span className="truncate text-label font-medium text-textPrimary">{customer?.name ?? "Choose a customer"}</span>
                  </span>
                  <span className="ml-auto flex items-center gap-1 text-caption text-textMuted">
                    <Channel className="size-3.5" />
                    {channel}
                  </span>
                </div>
                {step > 1 && asker && (
                  <>
                    <span className="animate-[nw-rise_520ms_var(--ease-smooth)_both] text-body leading-6 font-medium text-textPrimary">{subject.trim() || "What's it about?"}</span>
                    <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] gap-2.5" style={{ animationDelay: "70ms" }}>
                      <span className="size-7 shrink-0 rounded-full" style={avatarStyle(asker.avatar)} />
                      <span className="flex min-w-0 flex-col gap-1 rounded-xl rounded-tl-sm bg-panelBg px-3 py-2">
                        <span className="text-caption text-textMuted">
                          {asker.name} · {asker.title}
                        </span>
                        <span className="line-clamp-3 text-label leading-5 text-textSecondary">{need.trim() || "…"}</span>
                      </span>
                    </div>
                  </>
                )}
              </div>
              {step === 3 && (
                <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-center gap-3 rounded-2xl border border-borderDark bg-appBg px-5 py-3.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]" style={{ animationDelay: "140ms" }}>
                  <PriorityText priority={urgency.priority} />
                  <span className="text-caption text-textMuted">·</span>
                  <span className="text-label text-textSecondary">{urgency.queue}</span>
                  <span className="ml-auto flex items-center gap-1.5 text-caption text-textMuted tabular-nums">
                    <Timer className="size-3.5" />
                    Reply in {(PLAN_TARGETS[plan] ?? PLAN_TARGETS.Scale).reply}h
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Steps */}
        <div className="flex min-h-0 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 px-6">
            <button
              type="button"
              aria-label="Back"
              onClick={() => setStep(Math.max(1, step - 1))}
              className={cn(
                "flex size-8 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary",
                step === 1 && "pointer-events-none opacity-0",
              )}
            >
              <ChevronLeft className="size-4" />
            </button>
            <div aria-label={`Step ${step} of 3`} className="flex flex-1 items-center gap-1.5">
              {[1, 2, 3].map((n) => (
                <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
                  <span className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: n <= step ? "100%" : "0%" }} />
                </span>
              ))}
            </div>
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">{`${step}/3`}</span>
            <button type="button" aria-label="Close" onClick={() => close(false)} className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
              <X className="size-4" />
            </button>
          </div>
          <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
            {step === 1 && (
              <>
                <h2 className="text-heading leading-8 font-medium text-textPrimary">Who needs help?</h2>
                <p className="mt-1.5 text-label text-textMuted">The customer and the person asking.</p>
                <div className="mt-8 flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Customer</span>
                    <S.Root
                      value={customerId}
                      onValueChange={(v) => {
                        setCustomerId(v);
                        setAskerId(CUSTOMERS.find((c) => c.id === v)?.people[0]?.id ?? "");
                      }}
                    >
                      <S.Trigger
                        aria-label="Customer"
                        data-slot="select-trigger"
                        className="flex h-control-lg w-full items-center justify-between gap-2 rounded-md border border-borderDark bg-appBg px-3 py-2 text-label whitespace-nowrap text-textPrimary outline-none data-[placeholder]:text-textMuted *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 *:data-[slot=select-value]:overflow-hidden"
                      >
                        <S.Value data-slot="select-value" placeholder="Choose a customer" />
                        <S.Icon asChild>
                          <ChevronDown className="size-4 opacity-50" />
                        </S.Icon>
                      </S.Trigger>
                      <SelectContent>
                        {CUSTOMERS.map((c) => (
                          <SelectItem key={c.id} value={c.id} className="[&>span:last-child]:flex [&>span:last-child]:items-center [&>span:last-child]:gap-2">
                            <span className={cn("size-4 shrink-0 rounded", c.mesh ? `mesh-g${c.mesh}` : "bg-panelBg")} />
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </S.Root>
                  </div>
                  {customer && (
                    <div key={customer.id} className="flex animate-fade-in flex-col gap-2.5">
                      <span className="text-caption text-textMuted">Who&apos;s asking</span>
                      <div role="radiogroup" aria-label="Who's asking" className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                        {customer.people.map((p, i) => {
                          const on = p.id === askerId;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              onClick={() => setAskerId(p.id)}
                              style={{ animationDelay: `${i * 40}ms` }}
                              className={cn(
                                "flex animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-3 border-b border-borderDark px-3.5 py-3 text-left transition-colors last:border-b-0",
                                on ? "bg-panelBg" : "hover:bg-panelBg",
                              )}
                            >
                              <span className="size-8 shrink-0 rounded-full" style={avatarStyle(p.avatar)} />
                              <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate text-label font-medium text-textPrimary">{p.name}</span>
                                <span className="truncate text-caption text-textMuted">
                                  {p.title} · {p.email}
                                </span>
                              </span>
                              <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors", on ? "border-textPrimary" : "border-borderDark")}>
                                {on && <span className="size-2 rounded-full bg-textPrimary" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <h2 className="text-heading leading-8 font-medium text-textPrimary">What do they need?</h2>
                <p className="mt-1.5 text-label text-textMuted">In their words, or a summary of the call.</p>
                <div className="mt-8 flex flex-col gap-6">
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Subject</span>
                    <input autoFocus value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Can't sign in after the password reset" className={cn(INPUT, "h-control-lg")} />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {TOPICS.map((t, i) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSubject(t)}
                        style={{ animationDelay: `${i * 30}ms` }}
                        className={cn(
                          "h-7 animate-[nw-rise_350ms_var(--ease-smooth)_both] rounded-full border px-3 text-caption transition-colors",
                          subject === t ? "border-brand bg-brand text-brandFg" : "border-borderDark text-textSecondary hover:bg-panelBg",
                        )}
                      >
                        {t}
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
                      {CHANNELS.map((c) => {
                        const on = c.value === channel;
                        return (
                          <button
                            key={c.value}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => setChannel(c.value)}
                            className={cn(
                              "flex h-8 items-center gap-1.5 rounded-full border px-3 text-label transition-colors duration-(--motion-base)",
                              on ? "border-textPrimary bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg",
                            )}
                          >
                            <c.icon className="size-3.5" />
                            {c.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}
            {step === 3 && customer && <TicketUrgency value={urgency} onChange={setUrgency} suggestion={suggestion} customer={customer.name} plan={plan} />}
          </div>
          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={!canContinue}
              onClick={next}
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
