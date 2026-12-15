"use client";

// "New lead" wizard: three steps (who, contact, deal) with a live preview card on the left.
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Select as S } from "radix-ui";
import { Check, ChevronDown, ChevronLeft, Globe, Search, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, Popover, PopoverContent, PopoverTrigger, SelectContent, SelectItem } from "@/components/overlay";
import { StagePill, avatarBg, cn, type Mesh } from "@/components/ui";
import { CUSTOMERS } from "@/data/customers";
import type { Lead, LeadStage } from "@/data/leads";
import { OWNERS, STAGE_PROB, TODAY, addLead, nextLeadId } from "./store";

export const FIELD =
  "h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted";
const TRIGGER =
  "flex items-center justify-between gap-2 py-2 whitespace-nowrap focus-visible:border-textMuted disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-textMuted *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 *:data-[slot=select-value]:overflow-hidden " +
  FIELD +
  " shadow-none data-[state=open]:border-textMuted";

const PLANS = [
  { value: "Starter", price: 240 },
  { value: "Growth", price: 360 },
  { value: "Scale", price: 480 },
  { value: "Enterprise", price: 600 },
];
const SOURCES = ["Website form", "Referral", "Email", "Event", "Outbound", "Partner", "Import"];
const SIZES = ["1-10", "11-100", "100-199", "200-500", "500-1000"];
const SUGGESTED = ["Heritage Manufacturing", "Formosa Semiconductors", "Alpine Secure", "Bosphorus Systems"];
const PICKABLE = [
  { name: "Global Dynamics Corp", mesh: 3 as Mesh, location: "San Francisco, California, United States of America", website: "globaldynamics.com", founder: "Veronica Han", avatar: 8 },
  ...CUSTOMERS.map((c) => ({ name: c.name, mesh: c.mesh as Mesh, location: c.location, website: c.website, founder: c.founder[0], avatar: c.founder[1] })),
];

const hashMesh = (s: string) => ((Array.from(s).reduce((a, c) => a + c.charCodeAt(0), 0) % 6) + 1) as Mesh;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-caption text-textMuted">{children}</span>;
}

function Pick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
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

function CustomerPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const picked = PICKABLE.find((c) => c.name === value);
  const match = (n: string) => n.toLowerCase().includes(q.trim().toLowerCase());
  const sugg = PICKABLE.filter((c) => SUGGESTED.includes(c.name) && match(c.name)).sort((a, b) => SUGGESTED.indexOf(a.name) - SUGGESTED.indexOf(b.name));
  const rest = PICKABLE.filter((c) => !SUGGESTED.includes(c.name) && match(c.name));
  const row = (c: (typeof PICKABLE)[number]) => (
    <button
      key={c.name}
      type="button"
      role="option"
      aria-selected={c.name === value}
      onClick={() => {
        onChange(c.name);
        setOpen(false);
      }}
      className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-panelBg"
    >
      <span className={cn("size-5 shrink-0 rounded-md", `mesh-g${c.mesh}`)} />
      <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.name}</span>
      <span className="max-w-[40%] shrink-0 truncate text-caption text-textMuted">{c.location}</span>
      <Check className={cn("size-3.5 shrink-0 text-textPrimary", c.name !== value && "invisible")} />
    </button>
  );
  return (
    <div className="flex flex-col gap-2">
      <Label>Customer</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button type="button" className={cn("flex items-center gap-2 text-left data-[state=open]:border-textMuted", FIELD)}>
            {picked && <span className={cn("size-4 shrink-0 rounded", `mesh-g${picked.mesh}`)} />}
            <span className={cn("min-w-0 flex-1 truncate", picked ? "text-textPrimary" : "text-textMuted")}>{picked?.name ?? "Choose a customer"}</span>
            <ChevronDown className="size-4 shrink-0 text-textMuted" />
          </button>
        </PopoverTrigger>
        <PopoverContent flush align="start" className="w-(--radix-popover-trigger-width) overflow-hidden">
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
            {sugg.length > 0 && <span className="px-2 pt-1.5 pb-1 text-micro tracking-wide text-textMuted uppercase">Suggested</span>}
            {sugg.map(row)}
            {rest.length > 0 && <span className="px-2 pt-3 pb-1 text-micro tracking-wide text-textMuted uppercase">All customers</span>}
            {rest.map(row)}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

/** Left pane shared by the wizards: dotted paper, a soft mesh glow, and whatever preview sits in the middle. */
export function WizardArt({ glow, children }: { glow: string; children: React.ReactNode }) {
  return (
    <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
      <div
        aria-hidden
        className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60"
      />
      <div aria-hidden className={cn("absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)", glow)} />
      <div className="relative flex size-full items-center justify-center p-10">{children}</div>
    </div>
  );
}

/** Right pane header: back, progress segments, "1 / 3", close. */
export function WizardHead({ step, steps, onBack, onClose }: { step: number; steps: number; onBack: () => void; onClose: () => void }) {
  return (
    <div className="flex h-14 shrink-0 items-center gap-3 px-6">
      <button
        type="button"
        aria-label="Back"
        onClick={onBack}
        className={cn(
          "flex size-8 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary",
          step === 0 && "pointer-events-none opacity-0",
        )}
      >
        <ChevronLeft className="size-4" />
      </button>
      <div className="flex flex-1 items-center gap-1.5" aria-label={`Step ${step + 1} of ${steps}`}>
        {Array.from({ length: steps }, (_, i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
            <span className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: i <= step ? "100%" : "0%" }} />
          </span>
        ))}
      </div>
      <span className="w-10 text-right text-caption text-textMuted tabular-nums">
        {step + 1}/{steps}
      </span>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

export function WizardBody({ step, title, text, children }: { step: number; title: string; text: string; children: React.ReactNode }) {
  return (
    <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
      <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">{title}</DialogTitle>
      <p className="mt-1.5 text-label text-textMuted">{text}</p>
      <div className="mt-8 flex flex-col gap-6">{children}</div>
    </div>
  );
}

export function WizardFoot({ label, disabled, onClick }: { label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
      >
        {label}
      </button>
    </div>
  );
}

const STAGE_BARS: [LeadStage, number][] = [
  ["New", 40],
  ["Qualified", 34],
  ["Proposal", 28],
  ["Negotiation", 22],
  ["Won", 16],
];

export function NewLead({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<"new" | "existing">("new");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [location, setLocation] = useState("");
  const [employees, setEmployees] = useState("11-100");
  const [customer, setCustomer] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState("Growth");
  const [seats, setSeats] = useState("25");
  const [close, setClose] = useState(() => iso(new Date(Date.UTC(2026, 9, 27 + 45))));
  const [stage, setStage] = useState<LeadStage>("New");
  const [source, setSource] = useState("Website form");
  const [owner, setOwner] = useState("Jane Moore");

  const picked = PICKABLE.find((c) => c.name === customer);
  const title = kind === "existing" ? picked?.name ?? "" : company.trim();
  const mesh = kind === "existing" ? picked?.mesh ?? 3 : company.trim() ? hashMesh(company.trim()) : 3;
  const price = PLANS.find((p) => p.value === plan)!.price;
  const value = price * (parseInt(seats, 10) || 0);
  const contact = name.trim() || email.trim();
  const contactAvatar = kind === "existing" && picked && name === picked.founder ? picked.avatar : 25;

  const reset = () => {
    setStep(0);
    setKind("new");
    setCompany("");
    setWebsite("");
    setLocation("");
    setCustomer("");
    setName("");
    setRole("");
    setEmail("");
  };
  const close_ = (v: boolean) => {
    onOpenChange(v);
    if (!v) setTimeout(reset, 300);
  };
  const pickCustomer = (n: string) => {
    setCustomer(n);
    const c = PICKABLE.find((x) => x.name === n);
    if (c) {
      setName(c.founder);
      setRole("Founder & CEO");
      setEmail(`${c.founder.toLowerCase().replace(/\s+/g, ".")}@${c.website}`);
    }
  };

  const can = step === 0 ? (kind === "new" ? !!company.trim() : !!customer) : step === 1 ? !!name.trim() : value > 0;

  const create = () => {
    const id = nextLeadId();
    const o = OWNERS.find((x) => x.name === owner)!;
    const d = new Date(close + "T00:00:00");
    const closeText = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    const prob = STAGE_PROB[stage];
    const l: Lead = {
      id,
      company: title,
      mesh,
      upsell: kind === "existing" || undefined,
      stage,
      value,
      prob,
      close: closeText,
      closeIso: close,
      contact: name.trim(),
      role: role.trim(),
      next: "Qualify on a first call",
      source,
      owner: o.avatar,
      ownerName: o.name,
      last: "Today",
      plan,
      seats: parseInt(seats, 10) || 0,
      website: kind === "new" ? website.trim() || undefined : undefined,
      location: kind === "new" ? location.trim() || undefined : undefined,
      employees: kind === "new" ? employees : undefined,
      created: TODAY,
      customer: kind === "existing" && picked ? { name: picked.name, mesh: picked.mesh } : undefined,
      cards: [
        ["Value", money(value), `${plan} · ${parseInt(seats, 10) || 0} seats`],
        ["Weighted", money((value * prob) / 100), `${prob}% probability`],
        ["Days open", "0", `Since ${TODAY}`],
        ["Last activity", "Today", "Just now"],
      ],
      nextStep: "Qualify on a first call",
      nextDue: `Due ${closeText}`,
      history: [[`Created in ${stage}`, o.name, TODAY]],
      nQuotes: 0,
      nEmails: 0,
      contacts: name.trim() ? [[contactAvatar, name.trim(), role.trim(), email.trim(), 1]] : [],
      acts: [["", "circle-dot", o.name, ` created the lead in ${stage}`, "Just now"]],
    };
    addLead(l);
    close_(false);
    router.push(`/leads/${id}`);
  };

  const steps = useMemo(
    () => [
      {
        title: "Who's the lead?",
        text: "A new company, or more business from a customer you already have.",
        body: (
          <>
            <div role="radiogroup" aria-label="Kind of lead" className="grid grid-cols-2 gap-2">
              {(
                [
                  ["new", "New company", "Someone who isn't a customer yet"],
                  ["existing", "Existing customer", "More seats, a bigger plan, an add-on"],
                ] as const
              ).map(([k, t, d]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={kind === k}
                  onClick={() => setKind(k)}
                  className={cn(
                    "flex flex-col items-start gap-0.5 rounded-lg border p-3 text-left transition-colors",
                    kind === k ? "border-textMuted/50 bg-panelBg/60" : "border-borderDark hover:bg-panelBg/40",
                  )}
                >
                  <span className="text-label text-textPrimary">{t}</span>
                  <span className="text-caption text-textMuted">{d}</span>
                </button>
              ))}
            </div>
            {kind === "new" ? (
              <>
                <label className="flex flex-col gap-2">
                  <Label>Company name</Label>
                  <input autoFocus value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Northwind Trading" className={FIELD} />
                </label>
                <label className="flex flex-col gap-2">
                  <Label>Website</Label>
                  <span className={cn(FIELD, "flex items-center gap-2")}>
                    <Globe className="size-3.5 shrink-0 text-textMuted" />
                    <input
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="northwind.com"
                      inputMode="url"
                      className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-textMuted"
                    />
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-2">
                    <Label>Location</Label>
                    <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Amsterdam, Netherlands" className={FIELD} />
                  </label>
                  <Pick label="Employees" value={employees} onChange={setEmployees} options={SIZES.map((s) => ({ value: s, label: s }))} />
                </div>
              </>
            ) : (
              <CustomerPicker value={customer} onChange={pickCustomer} />
            )}
          </>
        ),
      },
      {
        title: "Who you're talking to",
        text: "The main contact. You can add more people on the lead page.",
        body: (
          <>
            <label className="flex flex-col gap-2">
              <Label>Full name</Label>
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Priya Raman" className={FIELD} />
            </label>
            <label className="flex flex-col gap-2">
              <Label>Role</Label>
              <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Head of Operations" className={FIELD} />
            </label>
            <label className="flex flex-col gap-2">
              <Label>Email</Label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" className={FIELD} />
            </label>
          </>
        ),
      },
      {
        title: "The deal",
        text: "What they might buy and when. Rough numbers are fine; you can change them as you learn more.",
        body: (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Pick label="Plan" value={plan} onChange={setPlan} options={PLANS.map((p) => ({ value: p.value, label: `${p.value} · $${p.price}/seat` }))} />
              <label className="flex flex-col gap-2">
                <Label>Seats</Label>
                <input inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value.replace(/\D/g, ""))} className={cn(FIELD, "tabular-nums")} />
              </label>
            </div>
            <p className="-mt-3 text-caption text-textMuted tabular-nums">About {money(value)} a year</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-2">
                <Label>Expected close</Label>
                <input type="date" value={close} onChange={(e) => setClose(e.target.value)} className={cn(FIELD, "tabular-nums dark:[color-scheme:dark]")} />
              </label>
              <Pick label="Stage" value={stage} onChange={(v) => setStage(v as LeadStage)} options={["New", "Qualified"].map((s) => ({ value: s, label: s }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Pick label="Source" value={source} onChange={setSource} options={SOURCES.map((s) => ({ value: s, label: s }))} />
              <Pick label="Owner" value={owner} onChange={setOwner} options={OWNERS.map((o) => ({ value: o.name, label: o.name }))} />
            </div>
          </>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, company, website, location, employees, customer, name, role, email, plan, seats, close, stage, source, owner, value],
  );
  const s = steps[step];

  return (
    <Dialog open={open} onOpenChange={close_}>
      <DialogContent size="wizard" overlay="veil">
        <WizardArt glow={`mesh-g${mesh}`}>
          <div className="flex w-full max-w-[380px] flex-col gap-3">
            <div className="w-full animate-[nw-float_6s_ease-in-out_infinite] overflow-hidden rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
              <div className="flex flex-col gap-4 p-6">
                <div className="flex items-center gap-3">
                  <span key={mesh} className={cn("size-12 animate-[nw-pop_450ms_var(--ease-smooth)_both] rounded-xl shadow-md", `mesh-g${mesh}`)} />
                  <span className="flex min-w-0 animate-[nw-rise_520ms_var(--ease-smooth)_both] flex-col gap-1">
                    <span className="truncate text-[20px] leading-6 font-medium text-textPrimary">{title || "New company"}</span>
                    <StagePill tone="neutral" className="w-fit">
                      {stage}
                    </StagePill>
                  </span>
                </div>
                <div className="flex flex-col gap-3 border-t border-borderDark pt-4">
                  <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-center gap-3" style={{ animationDelay: "120ms" }}>
                    {contact ? (
                      <>
                        <span className="size-7 shrink-0 rounded-full" style={avatarBg(contactAvatar)} />
                        <span className="truncate text-label text-textPrimary">{contact}</span>
                      </>
                    ) : (
                      <>
                        <span className="size-7 shrink-0 rounded-full bg-kbdBg" />
                        <span className="h-2 w-28 rounded-full bg-kbdBg" />
                      </>
                    )}
                  </div>
                  <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-center justify-between" style={{ animationDelay: "190ms" }}>
                    <span className="text-caption text-textMuted">Value</span>
                    {step === 2 && value > 0 ? (
                      <span key={value} className="animate-fade text-label text-textPrimary tabular-nums">
                        {money(value)} / yr
                      </span>
                    ) : (
                      <span className="h-2 w-16 rounded-full bg-kbdBg" />
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div aria-hidden className="flex items-end gap-1.5 px-2">
              {STAGE_BARS.map(([st, h]) => (
                <span key={st} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className={cn("w-full rounded-md transition-colors duration-(--motion-base)", st === stage ? "bg-brand" : "bg-kbdBg")} style={{ height: h }} />
                  <span className="text-micro text-textMuted">{st}</span>
                </span>
              ))}
            </div>
          </div>
        </WizardArt>
        <div className="flex min-h-0 flex-col">
          <WizardHead step={step} steps={3} onBack={() => setStep((x) => Math.max(0, x - 1))} onClose={() => close_(false)} />
          <WizardBody step={step} title={s.title} text={s.text}>
            {s.body}
          </WizardBody>
          <WizardFoot label={step === 2 ? "Add lead" : "Continue"} disabled={!can} onClick={() => (step === 2 ? create() : setStep(step + 1))} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
