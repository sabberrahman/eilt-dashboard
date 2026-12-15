"use client";

// "Add Company": a five-step wizard with a live preview card on the left.
import { useState } from "react";
import { Building2, Check, ChevronLeft, Globe, MapPin, X } from "lucide-react";
import { avatarBg, cn } from "@/components/ui";
import { Dialog, DialogContent, DialogDescription, DialogTitle, SelectBox, SelectContent, SelectItem, SelectRoot } from "@/components/overlay";
import { CUSTOMERS } from "@/data/customers";
import { MESH } from "./tones";
import { GROWTH_TONE, TAG_TONE } from "./cells";
import { OWNERS, RATINGS, country } from "./filters";

export type NewCompany = {
  name: string;
  website: string;
  mesh: number;
  city: string;
  country: string;
  founder: string;
  employees: string;
  tags: string[];
  rating: string;
  owner: string;
};

const EMPTY: NewCompany = { name: "", website: "", mesh: 1, city: "", country: "", founder: "", employees: "11-100", tags: [], rating: "Good", owner: "Jane Moore" };
const SIZES: [string, string, number][] = [
  ["1-10", "Just getting started", 3],
  ["11-100", "Small team", 10],
  ["100-199", "Growing company", 18],
  ["200-500", "Mid-sized", 27],
  ["500-1000", "Large organisation", 36],
];
const OWNER_ROLE: Record<string, string> = { "Jane Moore": "You", "Veronica Han": "Account executive", "John Harry": "Customer success", "Lily Sinh Katty": "Enterprise sales" };
const STEP_TAGS = ["B2B", "B2C", "Animation", "Education", "Enterprise", "Pre-seed", "Seed"];
// Signal bars per rating: how many are lit and in which colour (large preview, small option).
const BARS: Record<string, [number, string, string]> = {
  Excellent: [5, "bg-green-500", "bg-green-500"],
  Good: [4, "bg-green-400", "bg-green-400"],
  Normal: [3, "bg-blue-500", "bg-blue-500"],
  Bad: [2, "bg-red-400", "bg-red-400"],
  "Very Bad": [1, "bg-red-500", "bg-red-500"],
};
const HEIGHTS = [36, 52, 68, 84, 100];
const COUNTRIES = [...new Set(CUSTOMERS.map(country))].sort((a, b) => a.localeCompare(b));
const STEPS = [
  { title: "Add a company", sub: "Start with its name, website and a logo colour." },
  { title: "Where are they based?", sub: "Their home city and who founded them." },
  { title: "How big are they?", sub: "A rough headcount helps agents size deals and outreach." },
  { title: "Tag and rate them", sub: "Tags group companies in views; the rating shows account health." },
  { title: "Who owns the account?", sub: "The owner gets tasks, reminders and renewal alerts." },
];

const FIELD = "h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted";
const CARD = "rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]";
const RISE = "animate-[nw-rise_520ms_var(--ease-smooth)_both]";
const ownerAv = (n: string) => (OWNERS.find((o) => o[0] === n) ?? OWNERS[0])[1];

function Bars({ rating, big }: { rating: string; big?: boolean }) {
  const [lit, colour] = BARS[rating] ?? BARS.Good;
  return (
    <span aria-hidden className={cn("flex items-end", big ? "h-6 gap-1" : "h-3.5 gap-0.5")}>
      {HEIGHTS.map((h, i) => (
        <span key={h} className={cn("rounded-full transition-colors duration-(--motion-panel)", big ? "w-1.5" : "w-1", i < lit ? colour : "bg-kbdBg")} style={{ height: `${h}%` }} />
      ))}
    </span>
  );
}

function Radio({ on, onClick, delay, children }: { on: boolean; onClick: () => void; delay: number; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "flex animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-3 rounded-lg border px-4 py-3 text-left transition-[border-color,box-shadow,background-color] duration-(--motion-base)",
        on ? "border-textPrimary bg-card shadow-sm" : "border-borderDark hover:border-textMuted/50",
      )}
    >
      {children}
      <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors", on ? "border-textPrimary" : "border-textMuted/60")}>
        <span className={cn("size-2 rounded-full bg-brand transition-transform duration-(--motion-base)", on ? "scale-100" : "scale-0")} />
      </span>
    </button>
  );
}

// Our own dot ring for the "where" step: a staggered 37 x 19 grid, kept in a band around the pin.
const RING: [number, number][] = [];
for (let r = 0; r < 21; r++) {
  const y = 20 + r * 19;
  for (let x = (r * 7) % 37; x <= 400; x += 37) {
    const d = Math.hypot(x - 200, (y - 200) * 1.05);
    if (d > 118 && d < 205) RING.push([x, y]);
  }
}

function Preview({ c, step }: { c: NewCompany; step: number }) {
  const place = [c.city.trim(), c.country].filter(Boolean).join(", ");
  let art: React.ReactNode;
  if (step === 0) {
    const rows: [string, number][] = [
      ["Location", 46],
      ["Founder", 38],
      ["Employees", 28],
      ["Founded", 34],
    ];
    art = (
      <div className={cn("w-full max-w-[380px] animate-[nw-float_6s_ease-in-out_infinite] overflow-hidden", CARD)}>
        <div className="flex flex-col gap-5 p-6">
          <span key={c.mesh} className={cn("size-16 animate-[nw-pop_450ms_var(--ease-smooth)_both] rounded-2xl shadow-md", MESH[c.mesh])} />
          <div className={cn("flex flex-col gap-1.5", RISE)}>
            <span className="truncate text-[22px] leading-7 font-medium text-textPrimary">{c.name || "Your company"}</span>
            <span className="flex items-center gap-1.5 text-label text-textMuted">
              <Globe className="size-3.5" />
              <span className="truncate">{c.website || "website.com"}</span>
            </span>
          </div>
          <div className="flex flex-col gap-3 border-t border-borderDark pt-4">
            {rows.map(([label, w], i) => (
              <div key={label} className={cn("flex items-center gap-4", RISE)} style={{ animationDelay: `${120 + i * 70}ms` }}>
                <span className="w-20 text-caption text-textMuted">{label}</span>
                <span className="h-2 rounded-full bg-kbdBg" style={{ width: `${w}%` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  } else if (step === 1) {
    art = (
      <div className="relative flex size-[400px] items-center justify-center">
        <svg viewBox="0 0 400 400" className="absolute inset-0 text-textMuted/25" aria-hidden>
          {RING.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={2.2} fill="currentColor" />
          ))}
        </svg>
        <div className="relative flex flex-col items-center">
          <span className="relative flex size-36 items-center justify-center">
            {[0, 1, 2].map((i) => (
              <span key={i} className="absolute inset-0 animate-[nw-pulse_3s_ease-out_infinite] rounded-full border-2 border-red-400/60" style={{ animationDelay: `${i}s` }} />
            ))}
            <span className="flex animate-[nw-rise_500ms_var(--ease-smooth)_both] flex-col items-center">
              <span className={cn("relative flex size-14 rotate-45 items-center justify-center rounded-full rounded-br-none border-4 border-appBg shadow-xl", MESH[c.mesh])}>
                <span className="size-3 rounded-full bg-appBg" />
              </span>
            </span>
            <span className="absolute bottom-3 h-2 w-8 rounded-[50%] bg-black/15 blur-[2px]" />
          </span>
          <div className={cn("mt-4 flex items-center gap-3 px-4 py-3", CARD, RISE)} style={{ animationDelay: "70ms" }}>
            <MapPin className="size-5 text-textMuted" />
            <span className="flex min-w-0 flex-col">
              <span className="max-w-56 truncate text-label font-medium text-textPrimary">{c.name || "Your company"}</span>
              <span className="max-w-56 truncate text-caption text-textMuted">{place || "Somewhere in the world"}</span>
            </span>
          </div>
        </div>
      </div>
    );
  } else if (step === 2) {
    const size = SIZES.find((x) => x[0] === c.employees) ?? SIZES[1];
    art = (
      <div className="flex flex-col items-center gap-8">
        <div className="grid grid-cols-6 gap-3">
          {Array.from({ length: 36 }, (_, i) => (
            <span key={i} className="relative size-11">
              <span className="absolute inset-0 rounded-full border border-dashed border-borderDark" />
              {i < size[2] && (
                <span
                  className="absolute inset-0 animate-[nw-pop_420ms_var(--ease-smooth)_both] rounded-full border-2 border-appBg shadow-sm"
                  style={{ ...avatarBg(((4 + i * 7 - 1) % 28) + 1), animationDelay: `${i * 18}ms` }}
                />
              )}
            </span>
          ))}
        </div>
        <div key={size[0]} className={cn("flex flex-col items-center gap-1 px-6 py-3", CARD, RISE)}>
          <span className="text-[28px] leading-8 font-medium text-textPrimary tabular-nums">{size[0]}</span>
          <span className="text-caption text-textMuted">{size[1]}</span>
        </div>
      </div>
    );
  } else if (step === 3) {
    const tags = c.tags.length ? c.tags : ["B2B", "Enterprise"];
    art = (
      <div className="flex w-full max-w-[380px] flex-col gap-4">
        <div className={cn("flex flex-col gap-5 p-6", CARD, RISE)}>
          <div className="flex items-center gap-3">
            <span className={cn("size-11 shrink-0 rounded-xl", MESH[c.mesh])} />
            <span className="min-w-0 flex-1 truncate text-body font-medium text-textPrimary">{c.name || "Your company"}</span>
            <span key={c.rating} className={cn("animate-[nw-pop_350ms_var(--ease-smooth)_both] rounded-md border px-2 py-0.5 text-caption", GROWTH_TONE[c.rating])}>
              {c.rating}
            </span>
          </div>
          <div className="flex min-h-16 flex-wrap content-start gap-1.5">
            {tags.map((t, i) => (
              <span
                key={t}
                className={cn("h-7 animate-[nw-pop_400ms_var(--ease-smooth)_both] rounded-md border bg-appBg px-2.5 text-caption leading-[26px]", TAG_TONE[t], !c.tags.length && "opacity-40")}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className={cn("flex items-center gap-4 p-5", CARD, RISE)} style={{ animationDelay: "140ms" }}>
          <Bars rating={c.rating} big />
          <span className="flex flex-col">
            <span className="text-label font-medium text-textPrimary">Account health</span>
            <span className="text-caption text-textMuted">
              {(BARS[c.rating] ?? BARS.Good)[0]} of 5 · {c.rating}
            </span>
          </span>
        </div>
      </div>
    );
  } else {
    const ghosts: [number, number, number, number][] = [
      [3, 58, 40, 8],
      [5, 46, 28, 12],
      [2, 64, 46, 17],
      [6, 40, 22, 3],
    ];
    art = (
      <div className={cn("w-full max-w-[440px] overflow-hidden", CARD)}>
        <div className="flex items-center gap-2 border-b border-borderDark px-4 py-3 text-caption text-textMuted">
          <Building2 className="size-3.5" />
          Customers
          <span className="ml-auto tabular-nums">5</span>
        </div>
        <div className="relative flex animate-[nw-rise_600ms_var(--ease-smooth)_200ms_both] items-center gap-3 border-b border-borderDark bg-blue-50/70 px-4 py-3 dark:bg-blue-500/10">
          <span className={cn("size-7 shrink-0 rounded-lg", MESH[c.mesh])} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-label font-medium text-textPrimary">{c.name || "Your company"}</span>
            <span className="truncate text-caption text-textMuted">{c.employees} people</span>
          </span>
          <span key={c.owner} title={c.owner} className="size-7 shrink-0 animate-[nw-pop_400ms_var(--ease-smooth)_both] rounded-full border-2 border-appBg shadow-sm" style={avatarBg(ownerAv(c.owner))} />
        </div>
        {ghosts.map(([m, w1, w2, av], i) => (
          <div key={i} className={cn("flex items-center gap-3 border-b border-borderDark px-4 py-3 last:border-b-0", RISE)} style={{ animationDelay: `${350 + i * 70}ms` }}>
            <span className={cn("size-7 shrink-0 rounded-lg opacity-70", MESH[m])} />
            <span className="flex flex-1 flex-col gap-1.5">
              <span className="h-2 rounded-full bg-kbdBg" style={{ width: `${w1}%` }} />
              <span className="h-1.5 rounded-full bg-kbdBg/70" style={{ width: `${w2}%` }} />
            </span>
            <span className="size-7 shrink-0 rounded-full opacity-70" style={avatarBg(av)} />
          </div>
        ))}
        <div className="flex items-center gap-2 px-4 py-3">
          <span className="size-5 rounded-full" style={avatarBg(ownerAv(c.owner))} />
          <span key={c.owner} className="animate-[nw-rise_300ms_var(--ease-smooth)_both] text-caption text-textSecondary">
            {c.owner === "Jane Moore" ? "You own this account" : `${c.owner} owns this account`}
          </span>
        </div>
      </div>
    );
  }
  return (
    <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
      <div aria-hidden className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60" />
      <div aria-hidden className={cn("absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)", MESH[c.mesh])} />
      <div key={step} className="relative flex size-full animate-fade-in items-center justify-center p-10">
        {art}
      </div>
    </div>
  );
}

export function AddCompanyDialog({ open, onOpenChange, onAdd }: { open: boolean; onOpenChange: (o: boolean) => void; onAdd: (c: NewCompany) => void }) {
  const [step, setStep] = useState(0);
  const [c, setC] = useState<NewCompany>(EMPTY);
  const set = (p: Partial<NewCompany>) => setC((x) => ({ ...x, ...p }));
  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) {
      setStep(0);
      setC(EMPTY);
    }
  };
  const next = () => {
    if (step < 4) setStep(step + 1);
    else {
      onAdd(c);
      close(false);
    }
  };
  const s = STEPS[step];

  let body: React.ReactNode;
  if (step === 0)
    body = (
      <>
        <div className="flex items-center gap-4">
          <span className={cn("size-16 shrink-0 rounded-xl shadow-xs", MESH[c.mesh])} />
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-label font-medium text-textPrimary">Logo colour</span>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-label={`Logo colour g${m}`}
                  aria-pressed={c.mesh === m}
                  onClick={() => set({ mesh: m })}
                  className={cn("size-6 rounded-md ring-offset-2 ring-offset-appBg transition-shadow", MESH[m], c.mesh === m ? "ring-2 ring-textPrimary" : "hover:ring-2 hover:ring-borderDark")}
                />
              ))}
            </div>
          </div>
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-caption text-textMuted">Company name</span>
          <input autoFocus value={c.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Northwind Analytics" className={FIELD} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-caption text-textMuted">Website</span>
          <span className={cn(FIELD, "flex items-center gap-2 focus-within:border-textMuted")}>
            <Globe className="size-4 shrink-0 text-textMuted" />
            <input inputMode="url" value={c.website} onChange={(e) => set({ website: e.target.value })} placeholder="northwind.com" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-textMuted" />
          </span>
        </label>
      </>
    );
  else if (step === 1)
    body = (
      <>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-2">
            <span className="text-caption text-textMuted">City</span>
            <input autoFocus value={c.city} onChange={(e) => set({ city: e.target.value })} placeholder="Amsterdam" className={FIELD} />
          </label>
          <div className="flex flex-col gap-2">
            <span className="text-caption text-textMuted">Country</span>
            <SelectRoot value={c.country || undefined} onValueChange={(v) => set({ country: v })}>
              <SelectBox aria-label="Country" placeholder="Choose a country" className="h-control-lg min-w-0 px-3 text-label shadow-none focus:border-textMuted" />
              <SelectContent>
                {COUNTRIES.map((n) => (
                  <SelectItem key={n} value={n}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </SelectRoot>
          </div>
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-caption text-textMuted">Founder</span>
          <input value={c.founder} onChange={(e) => set({ founder: e.target.value })} placeholder="Full name" className={FIELD} />
        </label>
      </>
    );
  else if (step === 2)
    body = (
      <div role="radiogroup" aria-label="Employees" className="flex flex-col gap-2.5">
        {SIZES.map(([e, note], i) => (
          <Radio key={e} on={c.employees === e} onClick={() => set({ employees: e })} delay={i * 45}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-label font-medium text-textPrimary tabular-nums">{e} people</span>
              <span className="text-caption text-textMuted">{note}</span>
            </span>
          </Radio>
        ))}
      </div>
    );
  else if (step === 3)
    body = (
      <>
        <div className="flex flex-col gap-2.5">
          <span className="text-caption text-textMuted">Tags</span>
          <div className="flex flex-wrap gap-2">
            {STEP_TAGS.map((t, i) => {
              const on = c.tags.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set({ tags: on ? c.tags.filter((x) => x !== t) : [...c.tags, t] })}
                  style={{ animationDelay: `${i * 30}ms` }}
                  className={cn(
                    "flex h-9 animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-1.5 rounded-full border px-3.5 text-label transition-[background-color,border-color,color] duration-(--motion-base)",
                    on ? "border-textPrimary bg-card text-textPrimary shadow-sm" : "border-borderDark text-textSecondary hover:border-textMuted/60 hover:text-textPrimary",
                  )}
                >
                  {on && <Check className="size-3.5" />}
                  {t}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="text-caption text-textMuted">Rating</span>
          <div role="radiogroup" aria-label="Rating" className="grid grid-cols-5 gap-1.5">
            {RATINGS.map(({ label }) => {
              const on = c.rating === label;
              return (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set({ rating: label })}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1.5 rounded-lg border text-caption transition-[border-color,box-shadow,background-color] duration-(--motion-base)",
                    on ? "border-textPrimary bg-card text-textPrimary shadow-sm" : "border-borderDark text-textSecondary hover:border-textMuted/50",
                  )}
                >
                  <Bars rating={label} />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </>
    );
  else
    body = (
      <div role="radiogroup" aria-label="Account owner" className="flex flex-col gap-2.5">
        {OWNERS.map(([n, av], i) => (
          <Radio key={n} on={c.owner === n} onClick={() => set({ owner: n })} delay={i * 50}>
            <span className="size-9 shrink-0 rounded-full" style={avatarBg(av)} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-label font-medium text-textPrimary">{n}</span>
              <span className="text-caption text-textMuted">{OWNER_ROLE[n]}</span>
            </span>
          </Radio>
        ))}
      </div>
    );

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="wizard" overlay="veil">
        <Preview c={c} step={step} />
        <div className="flex min-h-0 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 px-6">
            <button
              type="button"
              aria-label="Back"
              onClick={() => setStep(Math.max(0, step - 1))}
              className={cn(
                "flex size-8 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary",
                step === 0 && "pointer-events-none opacity-0",
              )}
            >
              <ChevronLeft className="size-4" />
            </button>
            <div aria-label={`Step ${step + 1} of 5`} className="flex flex-1 items-center gap-1.5">
              {STEPS.map((_, i) => (
                <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
                  <span className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: i <= step ? "100%" : "0%" }} />
                </span>
              ))}
            </div>
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">{`${step + 1}/5`}</span>
            <button
              type="button"
              aria-label="Close"
              onClick={() => close(false)}
              className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <X className="size-4" />
            </button>
          </div>
          <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
            <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">{s.title}</DialogTitle>
            <DialogDescription className="mt-1.5 text-label text-textMuted">{s.sub}</DialogDescription>
            <div className="mt-8 flex flex-col gap-6">{body}</div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={step === 0 && !c.name.trim()}
              onClick={next}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {step === 4 ? `Add ${c.name.trim() || "company"}` : "Continue"}
            </button>
            {step > 0 && step < 4 && (
              <button type="button" onClick={() => setStep(step + 1)} className="h-8 rounded-lg text-label text-textMuted transition-colors hover:text-textPrimary">
                Skip for now
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
