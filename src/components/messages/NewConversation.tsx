"use client";

// "Start a conversation" wizard: 1 customer + people + teammates, 2 topic + record + subject, 3 first message.
// The left pane draws what you have picked so far.
import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronLeft, FilePenLine, ReceiptText, Search, Sparkles, Users, X } from "lucide-react";
import { avatarBg, cn } from "@/components/ui";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/overlay/Dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/overlay/Popover";
import { CUSTOMERS } from "@/data/customers";
import { CONTRACTS } from "@/data/contracts";
import { INVOICES } from "@/data/finance-invoices";
import { ME, TEAMMATES, THREADS } from "@/data/messages";

export type NewThreadInput = {
  company: string;
  mesh: number;
  customerHref: string;
  people: Person[];
  teammates: string[];
  topic: string | null;
  record: Rec | null;
  subject: string;
  body: string;
};

type Customer = { name: string; mesh: number; location: string; href: string };
type Person = { name: string; av: number; role: string; email: string };
type Rec = { kind: "contract" | "invoice"; id: string; title: string; meta: string; href: string; chipTitle: string };

const TOPICS = ["Check-in", "Renewal", "Billing", "Onboarding", "Support", "Contract change", "Feedback", "Other"];

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

// Suggested: the companies you talk to most recently; then everyone else.
function useCustomers() {
  return useMemo(() => {
    const all: Customer[] = [
      { name: "Global Dynamics Corp", mesh: 3, location: "San Francisco, California, United States of America", href: "/customers" },
      ...CUSTOMERS.map((c) => ({ name: c.name, mesh: c.mesh, location: c.location, href: `/customers/${c.id}` })),
    ];
    const suggested: Customer[] = [];
    for (const t of THREADS) {
      if (suggested.length === 4) break;
      if (suggested.some((c) => c.name === t.company)) continue;
      const c = all.find((x) => x.name === t.company);
      if (c) suggested.push({ ...c, href: t.customerHref });
    }
    return { suggested, rest: all.filter((c) => !suggested.some((s) => s.name === c.name)) };
  }, []);
}

function peopleAt(company: string): Person[] {
  const out: Person[] = [];
  for (const t of THREADS) {
    if (t.company === company && !out.some((p) => p.name === t.name)) out.push({ name: t.name, av: t.av, role: t.role, email: t.email });
  }
  if (out.length) return out;
  const c = CUSTOMERS.find((x) => x.name === company);
  return c ? [{ name: c.founder[0], av: c.founder[1], role: "Founder", email: c.email }] : [];
}

function recordsOf(company: string): Rec[] {
  const contracts: Rec[] = CONTRACTS.filter((c) => c.customer === company).map((c) => ({
    kind: "contract",
    id: c.id,
    title: c.title,
    meta: `${c.id} · ${money(c.value)} / yr`,
    href: `/contracts/${c.id}`,
    chipTitle: `${c.title} · ${c.status.toLowerCase()}`,
  }));
  const inv = INVOICES.find((i) => i.customer === company && i.id);
  const invoices: Rec[] = inv?.id
    ? [{ kind: "invoice", id: inv.id, title: inv.id, meta: `${money(inv.amount)} · ${inv.status}`, href: `/invoices?open=${inv.id}`, chipTitle: `Invoice ${inv.id} · ${inv.status.toLowerCase()}` }]
    : [];
  return [...contracts, ...invoices];
}

const FIELD_BASE = "w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted";
const FIELD = `h-control-lg ${FIELD_BASE}`;
const PILL = "flex h-8 items-center gap-1.5 rounded-full border text-label transition-[background-color,border-color,color]";
const PILL_OFF = "border-borderDark text-textSecondary hover:border-textMuted/60 hover:text-textPrimary";
const PILL_ON = "border-brand bg-brand text-brandFg";

const rise = (i: number) => ({ className: "flex flex-col gap-2 animate-[nw-rise_520ms_var(--ease-smooth)_both]", style: { animationDelay: `${i * 70}ms` } });

function Tile({ mesh, name, size }: { mesh?: number; name?: string; size: number }) {
  return (
    <span
      className={cn("flex items-center justify-center rounded-2xl text-title font-medium text-white/90 shadow-xl", mesh ? `mesh-g${mesh}` : "bg-borderDark")}
      style={{ width: size, height: size }}
    >
      {name?.[0]}
    </span>
  );
}

function CustomerPicker({ value, onPick }: { value: Customer | null; onPick: (c: Customer) => void }) {
  const { suggested, rest } = useCustomers();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const match = (c: Customer) => !s || c.name.toLowerCase().includes(s) || c.location.toLowerCase().includes(s);
  const option = (c: Customer) => (
    <button
      key={c.name}
      type="button"
      role="option"
      aria-selected={value?.name === c.name}
      onClick={() => {
        onPick(c);
        setOpen(false);
        setQ("");
      }}
      className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-panelBg"
    >
      <span className={`size-5 shrink-0 rounded-md mesh-g${c.mesh}`} />
      <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.name}</span>
      <span className="max-w-[40%] shrink-0 truncate text-caption text-textMuted">{c.location}</span>
      <Check className={cn("size-3.5 shrink-0 text-textPrimary", value?.name !== c.name && "invisible")} />
    </button>
  );
  const sug = suggested.filter(match);
  const all = rest.filter(match);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn("flex items-center gap-2 text-left data-[state=open]:border-textMuted", FIELD)}>
        {value && <span className={`size-4 shrink-0 rounded mesh-g${value.mesh}`} />}
        <span className={cn("min-w-0 flex-1 truncate", value ? "text-textPrimary" : "text-textMuted")}>{value?.name ?? "Choose a customer"}</span>
        <ChevronDown className="size-4 shrink-0 text-textMuted" />
      </PopoverTrigger>
      <PopoverContent align="start" flush className="z-[100]! w-(--radix-popover-trigger-width)">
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
          {sug.length > 0 && <span className="px-2 pt-1.5 pb-1 text-micro tracking-wide text-textMuted uppercase">Suggested</span>}
          {sug.map(option)}
          {all.length > 0 && <span className="px-2 pt-3 pb-1 text-micro tracking-wide text-textMuted uppercase">All customers</span>}
          {all.map(option)}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function NewConversation({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (o: boolean) => void; onCreate: (t: NewThreadInput) => void }) {
  const [step, setStep] = useState(1);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [people, setPeople] = useState<string[]>([]);
  const [mates, setMates] = useState<string[]>([]);
  const [topic, setTopic] = useState<string | null>(null);
  const [record, setRecord] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const contacts = customer ? peopleAt(customer.name) : [];
  const picked = contacts.filter((p) => people.includes(p.name));
  const records = customer ? recordsOf(customer.name) : [];
  const rec = records.find((r) => r.id === record) ?? null;
  const first = picked[0]?.name.split(" ")[0] ?? "there";

  const reset = () => {
    setStep(1);
    setCustomer(null);
    setPeople([]);
    setMates([]);
    setTopic(null);
    setRecord(null);
    setSubject("");
    setBody("");
  };
  const change = (o: boolean) => {
    onOpenChange(o);
    if (!o) setTimeout(reset, 300);
  };

  const pickCustomer = (c: Customer) => {
    setCustomer(c);
    const ps = peopleAt(c.name);
    setPeople(ps.length ? [ps[0].name] : []);
    setRecord(null);
  };
  const pickTopic = (t: string) => {
    const was = topic;
    setTopic(t);
    if (!subject || subject === was || (rec && subject === `${was} · ${rec.title}`)) setSubject(rec ? `${t} · ${rec.title}` : t);
  };
  const pickRecord = (r: Rec) => {
    const on = record === r.id ? null : r.id;
    setRecord(on);
    if (topic && (!subject || subject.startsWith(topic))) setSubject(on ? `${topic} · ${r.title}` : topic);
  };

  const send = () => {
    if (!customer) return;
    onCreate({
      company: customer.name,
      mesh: customer.mesh,
      customerHref: customer.href,
      people: picked,
      teammates: mates,
      topic,
      record: rec,
      subject: subject.trim() || topic || "New conversation",
      body: body.trim(),
    });
    change(false);
  };

  const canNext = step === 1 ? !!customer && picked.length > 0 : step === 2 ? true : body.trim().length > 0;
  const titles = [
    ["Start a conversation", "Pick the customer, then who should be in it."],
    ["What's it about?", "A topic and a record keep it easy to find later."],
    ["Write the first message", "Everyone you picked gets it by email."],
  ][step - 1];

  const draft = () =>
    setBody(
      `Hi ${first},\n\nI wanted to check in${rec ? ` on ${rec.title}` : ""}. Do you have 20 minutes this week to go over how things are going?\n\nBest,\n${ME.name.split(" ")[0]}`,
    );

  // Left pane art
  const orbit = [...picked.map((p) => ({ name: p.name, av: p.av })), ...TEAMMATES.filter((t) => mates.includes(t.name))];
  let art: React.ReactNode;
  if (step === 1) {
    art = (
      <div className="relative size-[360px]">
        <div className="absolute inset-10 animate-[nw-spin_40s_linear_infinite] rounded-full border border-dashed border-borderDark" />
        <div className="absolute inset-24 rounded-full border border-borderDark" />
        <div key={customer?.name ?? "none"} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-[nw-pop_500ms_var(--ease-smooth)_both]">
          <Tile mesh={customer?.mesh} name={customer?.name} size={72} />
        </div>
        {orbit.map((p, i) => {
          // Five seats round the dashed ring, starting at the top.
          const a = -Math.PI / 2 + (i * Math.PI * 2) / Math.max(5, orbit.length);
          const x = Math.cos(a) * 140;
          const y = Math.sin(a) * 140 - 22;
          return (
            <span key={p.name} className="absolute top-1/2 left-1/2 flex flex-col items-center gap-1.5" style={{ transform: `translate(calc(-50% + ${x}px), ${y}px)` }}>
              <span
                className="block animate-[nw-pop_420ms_var(--ease-smooth)_both,nw-float_5s_ease-in-out_infinite] rounded-full border-2 border-appBg shadow-md"
                style={{ animationDelay: `0ms, ${i * 300}ms` }}
              >
                <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(p.av), width: 44, height: 44 }} />
              </span>
              <span className="animate-fade rounded-full bg-card px-2 py-0.5 text-micro whitespace-nowrap text-textSecondary shadow-xs">{p.name.split(" ")[0]}</span>
            </span>
          );
        })}
        {orbit.length > 1 && (
          <span className="absolute right-4 bottom-4 flex animate-[nw-pop_400ms_var(--ease-smooth)_both] items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-caption text-brandFg shadow-lg">
            <Users className="size-3.5" />
            Group of {orbit.length + 1}
          </span>
        )}
      </div>
    );
  } else if (step === 2) {
    const RecIcon = rec?.kind === "invoice" ? ReceiptText : FilePenLine;
    art = (
      <div className="flex flex-col items-center">
        <div className="flex w-[280px] animate-[nw-rise_500ms_var(--ease-smooth)_both] items-center gap-3 rounded-2xl border border-borderDark bg-card px-3.5 py-3 shadow-[0_10px_30px_-16px_rgba(0,0,0,0.3)]">
          <Tile mesh={customer?.mesh} name={customer?.name} size={36} />
          <span className="flex min-w-0 flex-col">
            <span className="text-micro tracking-wide text-textMuted uppercase">Customer</span>
            <span className="truncate text-label font-medium text-textPrimary">{customer?.name}</span>
          </span>
        </div>
        <span className="h-8 w-px bg-borderDark" />
        <div
          className={cn(
            "flex w-[280px] animate-[nw-rise_450ms_var(--ease-smooth)_both] items-center gap-3 rounded-2xl border border-borderDark px-3.5 py-3",
            rec ? "bg-card shadow-[0_10px_30px_-16px_rgba(0,0,0,0.3)]" : "border-dashed bg-transparent shadow-none",
          )}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-panelBg text-textSecondary">
            <RecIcon className="size-[18px]" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-micro tracking-wide text-textMuted uppercase">{rec ? rec.kind : "Record"}</span>
            <span className={cn("truncate text-label", rec ? "font-medium text-textPrimary" : "text-textMuted")}>{rec ? rec.title : "None picked"}</span>
          </span>
        </div>
        <span className="h-8 w-px bg-borderDark" />
        <span
          key={topic ?? "none"}
          className={cn(
            "flex h-9 animate-[nw-pop_400ms_var(--ease-smooth)_both] items-center gap-1.5 rounded-full px-4 text-label",
            topic ? "bg-brand text-brandFg shadow-sm" : "border border-dashed border-borderDark text-textMuted shadow-none",
          )}
        >
          {topic ?? "Pick a topic"}
        </span>
      </div>
    );
  } else {
    art = (
      <div className="flex w-[380px] animate-[nw-rise_500ms_var(--ease-smooth)_both] flex-col overflow-hidden rounded-2xl border border-borderDark bg-card shadow-[0_24px_60px_-24px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-2.5 border-b border-borderDark px-4 py-3">
          <span className="flex -space-x-2">
            {picked.map((p) => (
              <span key={p.name} className="rounded-full ring-2 ring-card">
                <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(p.av), width: 24, height: 24 }} />
              </span>
            ))}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-label font-medium text-textPrimary">{picked.map((p) => p.name).join(", ")}</span>
            <span className="truncate text-caption text-textMuted">{subject.trim() || topic || customer?.name}</span>
          </span>
        </div>
        <div className="flex min-h-[220px] flex-col gap-2 p-4">
          <span className="flex items-center gap-2">
            <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(ME.av), width: 24, height: 24 }} />
            <span className="text-caption font-medium text-textPrimary">{ME.name}</span>
            <span className="text-caption text-textMuted">now</span>
          </span>
          <p className="max-h-[240px] overflow-hidden pl-8 text-caption leading-5 whitespace-pre-line text-textPrimary">
            {body}
            <span className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 animate-[nw-blink_1s_steps(2)_infinite] bg-textPrimary" />
          </p>
        </div>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent size="wizard" overlay="veil">
        <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
          <div
            aria-hidden
            className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60"
          />
          <div
            aria-hidden
            className={cn(
              "absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)",
              customer ? `mesh-g${customer.mesh}` : "bg-violet-400",
            )}
          />
          <div className="relative flex size-full items-center justify-center p-10">{art}</div>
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
              {[1, 2, 3].map((n) => (
                <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
                  <span className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: n <= step ? "100%" : "0%" }} />
                </span>
              ))}
            </div>
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">{step}/3</span>
            <DialogClose
              aria-label="Close"
              className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <X className="size-4" />
            </DialogClose>
          </div>
          <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
            <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">{titles[0]}</DialogTitle>
            <p className="mt-1.5 text-label text-textMuted">{titles[1]}</p>
            <div className="mt-8 flex flex-col gap-6">
              {step === 1 && (
                <>
                  <div {...rise(0)}>
                    <span className="text-caption text-textMuted">Customer</span>
                    <CustomerPicker value={customer} onPick={pickCustomer} />
                  </div>
                  {customer && (
                    <div {...rise(1)}>
                      <span className="text-caption text-textMuted">People at {customer.name} · pick one, or several for a group</span>
                      <div className="flex flex-col overflow-hidden rounded-xl border border-borderDark">
                        {contacts.map((p, i) => {
                          const on = people.includes(p.name);
                          return (
                            <button
                              key={p.name}
                              type="button"
                              role="checkbox"
                              aria-checked={on}
                              onClick={() => setPeople((cur) => (on ? cur.filter((n) => n !== p.name) : [...cur, p.name]))}
                              style={{ animationDelay: `${i * 40}ms` }}
                              className={cn(
                                "flex animate-[nw-rise_320ms_var(--ease-smooth)_both] items-center gap-3 border-b border-borderDark px-3 py-2.5 text-left transition-colors last:border-b-0",
                                on ? "bg-brandSoft" : "hover:bg-panelBg/60",
                              )}
                            >
                              <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(p.av), width: 28, height: 28 }} />
                              <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate text-label text-textPrimary">{p.name}</span>
                                <span className="truncate text-caption text-textMuted">
                                  {p.role} · {p.email}
                                </span>
                              </span>
                              <span
                                className={cn(
                                  "flex size-4.5 shrink-0 items-center justify-center rounded border transition-colors",
                                  on ? "border-brand bg-brand text-brandFg" : "border-borderDark",
                                )}
                              >
                                {on && <Check className="size-3" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <div {...rise(2)}>
                    <span className="text-caption text-textMuted">Add teammates (optional)</span>
                    <div className="flex flex-wrap gap-1.5">
                      {TEAMMATES.map((t) => {
                        const on = mates.includes(t.name);
                        return (
                          <button
                            key={t.name}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setMates((cur) => (on ? cur.filter((n) => n !== t.name) : [...cur, t.name]))}
                            className={cn(PILL, "pr-3 pl-1", on ? "border-brand bg-brandSoft text-textPrimary" : PILL_OFF)}
                          >
                            <span className="size-6 rounded-full" style={avatarBg(t.av)} />
                            {t.name}
                            {on && <Check className="size-3.5 text-brandText" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <div {...rise(0)}>
                    <span className="text-caption text-textMuted">Topic</span>
                    <div className="flex flex-wrap gap-2">
                      {TOPICS.map((t, i) => (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={topic === t}
                          onClick={() => pickTopic(t)}
                          style={{ animationDelay: `${i * 25}ms` }}
                          className={cn(PILL, "animate-[nw-rise_400ms_var(--ease-smooth)_both] px-3", topic === t ? PILL_ON : PILL_OFF)}
                        >
                          {topic === t && <Check className="size-3.5" />}
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  {records.length > 0 && (
                    <div {...rise(1)}>
                      <span className="text-caption text-textMuted">Related record (optional)</span>
                      <div className="flex flex-col gap-2">
                        {records.map((r) => {
                          const on = record === r.id;
                          const Icon = r.kind === "invoice" ? ReceiptText : FilePenLine;
                          return (
                            <button
                              key={r.id}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              onClick={() => pickRecord(r)}
                              className={cn(
                                "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                                on ? "border-brand/40 bg-brandSoft" : "border-borderDark hover:bg-panelBg",
                              )}
                            >
                              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-panelBg text-textMuted">
                                <Icon className="size-4" />
                              </span>
                              <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate text-label text-textPrimary">{r.title}</span>
                                <span className="truncate text-caption text-textMuted">{r.meta}</span>
                              </span>
                              <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors", on ? "border-brand" : "border-borderDark")}>
                                {on && <span className="size-2 rounded-full bg-brand" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  <label {...rise(2)}>
                    <span className="text-caption text-textMuted">Subject</span>
                    <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What is this about?" className={FIELD} />
                  </label>
                </>
              )}
              {step === 3 && (
                <>
                  <div {...rise(0)}>
                    <span className="flex items-center justify-between">
                      <span className="text-caption text-textMuted">Message</span>
                      <button
                        type="button"
                        onClick={draft}
                        className="flex h-7 items-center gap-1.5 rounded-md border border-borderDark px-2 text-caption text-textSecondary shadow-xs transition-colors hover:bg-panelBg hover:text-textPrimary"
                      >
                        <Sparkles className="size-3.5 text-violet-500" />
                        Draft with Rune
                      </button>
                    </span>
                    <textarea
                      rows={9}
                      autoFocus
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder={`Hi ${first}, …`}
                      className={cn(FIELD_BASE, "h-auto resize-none py-2.5 leading-6")}
                    />
                  </div>
                  <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-center gap-2 rounded-xl bg-panelBg px-3.5 py-3" style={{ animationDelay: "70ms" }}>
                    <Users className="size-4 shrink-0 text-textMuted" />
                    <span className="min-w-0 flex-1 truncate text-caption text-textSecondary">
                      To {[...picked.map((p) => p.name), ...mates].join(", ")}
                      {rec ? ` · about ${rec.title}` : ""}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={!canNext}
              onClick={() => (step < 3 ? setStep(step + 1) : send())}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {step < 3 ? "Continue" : "Send message"}
            </button>
            {step === 2 && (
              <button type="button" onClick={() => setStep(3)} className="h-8 text-label text-textMuted transition-colors hover:text-textPrimary">
                Skip for now
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
