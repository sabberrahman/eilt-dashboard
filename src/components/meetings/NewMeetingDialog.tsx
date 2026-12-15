"use client";

import { useState } from "react";
import { Check, ChevronLeft, Mic, Sparkles, X } from "lucide-react";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import { Dialog, DialogContent, DialogTitle, SelectBox, SelectContent, SelectItem, SelectRoot, SelectValue } from "@/components/overlay";
import { Switch, avatarBg, cn } from "@/components/ui";
import { MEETING_CUSTOMERS, MEETING_TEAM, customerContact, type Meeting } from "@/data/meetings";
import { AGENTS, SWITCHES, type MeetingState } from "./MeetingDrawer";
import { MiniCalendar, PLATFORMS, PLATFORM_COLOR, PlatformTile, firstName, type Platform } from "./parts";
import { clock, dayNum, longDate, mon3, monthStart, shortDate, toMin } from "./time";

const CHIPS = ["Contract extension meeting", "Quarterly business review", "Renewal check-in", "Product demo", "Onboarding kickoff"];
const LENGTHS = [15, 30, 45, 60];
const STARTS = Array.from({ length: 21 }, (_, i) => 8 * 60 + i * 30);
const INPUT = "h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted";
const CARD = "rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]";
const LABEL = "text-caption text-textMuted";
const STEPS = [
  { title: "Schedule a meeting", sub: "What it's about and which customer it's with." },
  { title: "Who's joining?", sub: "Pick people from the customer and from your team." },
  { title: "When?", sub: "Choose a day and a time. Busy times are greyed out." },
  { title: "Video and AI assistant", sub: "Where the call happens and who takes notes." },
];

export type NewMeeting = Omit<Meeting, "id" | "link">;

export function NewMeetingDialog({
  seed,
  meetings,
  onClose,
  onCreate,
}: {
  seed: { date: string; start: number };
  meetings: MeetingState[];
  onClose: () => void;
  onCreate: (m: NewMeeting, switches: [boolean, boolean, boolean]) => void;
}) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [customer, setCustomer] = useState<Meeting["customer"] | null>(null);
  const [withContact, setWithContact] = useState(true);
  const [team, setTeam] = useState<string[]>(["Jane Moore"]);
  const [date, setDate] = useState(seed.date);
  const [shownMonth, setShownMonth] = useState(monthStart(seed.date));
  const [length, setLength] = useState(30);
  const [start, setStart] = useState(seed.start);
  const [platform, setPlatform] = useState<Platform>("Google Meet");
  const [agent, setAgent] = useState<AgentName | null>("Rune");
  const [switches, setSwitches] = useState<[boolean, boolean, boolean]>([true, true, false]);

  const contact = customer ? customerContact(customer.name) : null;
  const dayMeetings = meetings.filter((m) => m.date === date).sort((a, b) => toMin(a.start) - toMin(b.start));
  const busy = (s: number) => dayMeetings.some((m) => s < toMin(m.end) && s + length > toMin(m.start));
  const people = [
    ...(contact && withContact ? [{ avatar: contact.avatar, name: contact.name, short: firstName(contact.name) }] : []),
    ...MEETING_TEAM.filter((t) => team.includes(t.name)).map((t) => ({ avatar: t.avatar, name: t.name, short: t.name === "Jane Moore" ? "You" : firstName(t.name) })),
  ];
  const blob = customer ? `mesh-g${customer.mesh}` : "bg-emerald-400";
  const s = STEPS[step - 1];

  const create = () => {
    if (!customer) return;
    const end = start + length;
    onCreate(
      {
        title: title.trim(),
        date,
        start: `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`,
        end: `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`,
        color: PLATFORM_COLOR[platform],
        platform,
        customer,
        people: [
          ...(contact && withContact ? [{ avatar: contact.avatar, name: contact.name, role: `${contact.role} · ${customer.name}` }] : []),
          ...MEETING_TEAM.filter((t) => team.includes(t.name)).map((t) => ({ avatar: t.avatar, name: t.name, role: "Your team" })),
        ],
        agent,
        agenda: "",
      },
      switches,
    );
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="wizard" overlay="veil">
        <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
          <div
            aria-hidden
            className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60"
          />
          <div aria-hidden className={cn("absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)", blob)} />
          <div className="relative flex size-full items-center justify-center p-10">
            {step === 1 && (
              <div className="flex w-full max-w-[380px] animate-[nw-float_6s_ease-in-out_infinite] flex-col gap-4">
                <div className={cn("flex gap-5 p-6", CARD)}>
                  <span className="flex w-16 shrink-0 flex-col overflow-hidden rounded-xl border border-borderDark text-center shadow-sm">
                    <span className="bg-red-500 py-1 text-micro font-medium tracking-wide text-white uppercase">{mon3(date)}</span>
                    <span className="py-2 text-[26px] leading-8 font-medium text-textPrimary tabular-nums">{dayNum(date)}</span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className={LABEL}>Invitation</span>
                    <span className="text-body leading-6 font-medium text-textPrimary">{title.trim() || "Untitled meeting"}</span>
                    <span className="text-caption text-textSecondary tabular-nums">
                      {shortDate(date)} · {clock(start)} – {clock(start + length)}
                    </span>
                  </span>
                </div>
                <div className={cn("flex animate-[nw-rise_520ms_var(--ease-smooth)_both] items-center gap-3 px-5 py-3.5", CARD)} style={{ animationDelay: "140ms" }}>
                  <span
                    key={customer?.name ?? "none"}
                    className={cn("size-8 shrink-0 animate-[nw-pop_400ms_var(--ease-smooth)_both] rounded-lg", customer ? `mesh-g${customer.mesh}` : "border border-dashed border-borderDark")}
                  />
                  <span className="flex flex-col">
                    <span className={LABEL}>With</span>
                    <span className="text-label text-textPrimary">{customer?.name ?? "Choose a customer"}</span>
                  </span>
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="relative" style={{ width: 380, height: 380 }}>
                <div className="absolute inset-10 animate-[nw-spin_45s_linear_infinite] rounded-full border border-dashed border-borderDark" />
                <span className={cn("absolute top-1/2 left-1/2 size-20 -translate-x-1/2 -translate-y-1/2 animate-[nw-pop_500ms_var(--ease-smooth)_both] rounded-[22px] shadow-xl", blob)} />
                {people.map((p, i) => {
                  const a = ((-90 + (i * 360) / Math.max(4, people.length)) * Math.PI) / 180;
                  return (
                    <span
                      key={p.name}
                      className="absolute flex flex-col items-center gap-1.5"
                      style={{ left: Math.round(190 + 140 * Math.cos(a)), top: Math.round(190 + 140 * Math.sin(a)), transform: "translate(-50%, -50%)" }}
                    >
                      <span
                        className="block size-12 animate-[nw-pop_450ms_var(--ease-smooth)_both,nw-float_5s_ease-in-out_infinite] rounded-full border-2 border-appBg shadow-md"
                        style={{ ...avatarBg(p.avatar), animationDelay: `${i * 70}ms, ${i * 300}ms` }}
                      />
                      <span className="max-w-24 truncate rounded-full bg-appBg/80 px-2 text-micro text-textSecondary">{p.short}</span>
                    </span>
                  );
                })}
              </div>
            )}
            {step === 3 && (
              <div className={cn("w-full max-w-[380px] overflow-hidden", CARD)}>
                <div className="flex items-center justify-between border-b border-borderDark px-5 py-3">
                  <span className="text-label font-medium text-textPrimary">{longDate(date)}</span>
                  <span className={LABEL}>{dayMeetings.length} booked</span>
                </div>
                <div className="relative mx-4 my-3" style={{ height: 340 }}>
                  {Array.from({ length: 11 }, (_, i) => (
                    <span key={i} className="absolute right-0 left-12 border-t border-borderDark/70" style={{ top: i * 34 }}>
                      <span className="absolute -top-2 -left-12 w-10 text-right text-micro text-textMuted tabular-nums">{`${(8 + i) % 12 || 12} ${8 + i < 12 ? "AM" : "PM"}`}</span>
                    </span>
                  ))}
                  {dayMeetings
                    .filter((m) => toMin(m.end) > 480 && toMin(m.start) < 1080)
                    .map((m) => (
                      <span
                        key={m.id}
                        className="absolute right-1 left-14 truncate rounded-md bg-panelBg px-2 py-1 text-micro text-textMuted"
                        style={{ top: ((toMin(m.start) - 480) * 34) / 60, height: ((toMin(m.end) - toMin(m.start)) * 34) / 60 - 2 }}
                      >
                        {m.title}
                      </span>
                    ))}
                  <span
                    key={`${date}-${start}-${length}`}
                    className="absolute right-1 left-14 flex animate-[nw-rise_450ms_var(--ease-smooth)_both] flex-col justify-center overflow-hidden rounded-md border-l-[3px] border-emerald-500 bg-emerald-50 px-2 text-micro text-emerald-950 shadow-md dark:bg-emerald-500/15 dark:text-emerald-100"
                    style={{ top: ((start - 480) * 34) / 60, height: Math.max(20, (length * 34) / 60 - 2) }}
                  >
                    <span className="truncate font-medium">{title.trim() || "Untitled meeting"}</span>
                  </span>
                </div>
              </div>
            )}
            {step === 4 && (
              <div className={cn("w-full max-w-[420px] overflow-hidden", CARD)}>
                <div className="flex items-center gap-2 border-b border-borderDark px-4 py-2.5">
                  <PlatformTile platform={platform} size="sm" />
                  <span key={platform} className="animate-[nw-rise_300ms_var(--ease-smooth)_both] text-label text-textPrimary">
                    {platform}
                  </span>
                  <span className="ml-auto flex items-center gap-1.5 text-caption text-red-500">
                    <span className="size-2 animate-pulse rounded-full bg-red-500" />
                    Live
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 p-3">
                  {people.map((p, i) => (
                    <span key={p.name} className="relative flex aspect-video animate-[nw-pop_450ms_var(--ease-smooth)_both] items-center justify-center rounded-xl bg-panelBg" style={{ animationDelay: `${i * 80}ms` }}>
                      <span className="size-12 rounded-full" style={avatarBg(p.avatar)} />
                      <span className="absolute bottom-1.5 left-2 flex items-center gap-1 text-micro text-textSecondary">
                        <Mic className="size-3" />
                        {firstName(p.name)}
                      </span>
                    </span>
                  ))}
                  {agent && (
                    <span key={agent} className="relative flex aspect-video animate-[nw-pop_450ms_var(--ease-smooth)_250ms_both] flex-col items-center justify-center gap-2 rounded-xl border border-borderDark bg-appBg">
                      <span className="relative flex size-12 items-center justify-center">
                        <span className="absolute inset-0 animate-[nw-pulse_2.4s_ease-out_infinite] rounded-full border-2 border-emerald-400/60" />
                        <AgentMark agent={agent} className="size-8 shrink-0 animate-[nw-spin_20s_linear_infinite]" />
                      </span>
                      <span className="flex items-center gap-1 text-micro text-textSecondary">
                        <Sparkles className="size-3" />
                        Taking notes
                        {[0, 150, 300].map((d) => (
                          <span key={d} className="size-0.5 animate-pulse rounded-full bg-textMuted" style={{ animationDelay: `${d}ms` }} />
                        ))}
                      </span>
                    </span>
                  )}
                </div>
                {agent && switches.some(Boolean) && (
                  <div className="flex items-center gap-1.5 border-t border-borderDark px-4 py-2.5">
                    {["Summarize", "Capture", "Assist"].map(
                      (c, i) =>
                        switches[i] && (
                          <span key={c} className="flex h-6 animate-[nw-pop_300ms_var(--ease-smooth)_both] items-center gap-1 rounded-full bg-emerald-50 px-2 text-micro text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <Check className="size-3" />
                            {c}
                          </span>
                        ),
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 px-6">
            <button
              type="button"
              aria-label="Back"
              onClick={() => setStep((n) => Math.max(1, n - 1))}
              className={cn(
                "flex size-8 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary",
                step === 1 && "pointer-events-none opacity-0",
              )}
            >
              <ChevronLeft className="size-4" />
            </button>
            <div aria-label={`Step ${step} of 4`} className="flex flex-1 items-center gap-1.5">
              {[1, 2, 3, 4].map((i) => (
                <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
                  <span className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: i <= step ? "100%" : "0%" }} />
                </span>
              ))}
            </div>
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">{step}/4</span>
            <button type="button" aria-label="Close" onClick={onClose} className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
              <X className="size-4" />
            </button>
          </div>

          <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
            <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">{s.title}</DialogTitle>
            <p className="mt-1.5 text-label text-textMuted">{s.sub}</p>
            <div className="mt-8 flex flex-col gap-6">
              {step === 1 && (
                <>
                  <label className="flex flex-col gap-2">
                    <span className={LABEL}>Title</span>
                    <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Contract extension meeting" className={INPUT} />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CHIPS.map((c, i) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setTitle(c)}
                        style={{ animationDelay: `${i * 30}ms` }}
                        className={cn(
                          "h-7 animate-[nw-rise_350ms_var(--ease-smooth)_both] rounded-full border px-3 text-caption transition-colors",
                          title === c ? "border-brand bg-brand text-brandFg" : "border-borderDark text-textSecondary hover:bg-panelBg",
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className={LABEL}>Customer</span>
                    <SelectRoot value={customer?.name} onValueChange={(v) => setCustomer(MEETING_CUSTOMERS.find((c) => c.name === v) ?? null)}>
                      <SelectBox aria-label="Customer" placeholder="Choose a customer" className="h-control-lg! text-label! shadow-none! sm:w-full!" />
                      <SelectContent style={{ zIndex: 100 }} className="max-h-[420px]">
                        {MEETING_CUSTOMERS.map((c) => (
                          <SelectItem key={c.name} value={c.name}>
                            <span className="inline-flex items-center gap-2.5">
                              <span className={`size-4 shrink-0 rounded mesh-g${c.mesh}`} />
                              {c.name}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </SelectRoot>
                  </div>
                </>
              )}
              {step === 2 && contact && customer && (
                <>
                  <div className="flex flex-col gap-2.5">
                    <span className={LABEL}>From {customer.name}</span>
                    <div className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={withContact}
                        onClick={() => setWithContact(!withContact)}
                        className="flex animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-3 border-b border-borderDark px-3.5 py-3 text-left transition-colors last:border-b-0 hover:bg-panelBg/60"
                      >
                        <span className="size-8 shrink-0 rounded-full" style={avatarBg(contact.avatar)} />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-label font-medium text-textPrimary">{contact.name}</span>
                          <span className="truncate text-caption text-textMuted">
                            {contact.role} · {contact.email}
                          </span>
                        </span>
                        <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors", withContact ? "border-brand bg-brand text-brandFg" : "border-borderDark")}>
                          {withContact && <Check className="size-3" />}
                        </span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <span className={LABEL}>From your team</span>
                    <div className="flex flex-wrap gap-2">
                      {MEETING_TEAM.map((t) => {
                        const on = team.includes(t.name);
                        return (
                          <button
                            key={t.name}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setTeam(on ? team.filter((x) => x !== t.name) : [...team, t.name])}
                            className={cn(
                              "flex h-9 items-center gap-2 rounded-full border pr-3.5 pl-1 text-label transition-colors",
                              on ? "border-brand bg-brand text-brandFg" : "border-borderDark text-textSecondary hover:bg-panelBg",
                            )}
                          >
                            <span className="size-7 rounded-full" style={avatarBg(t.avatar)} />
                            {t.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
              {step === 3 && (
                <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <MiniCalendar shown={shownMonth} onShown={setShownMonth} selected={date} onSelect={setDate} />
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-2">
                      <span className={LABEL}>Length</span>
                      <div className="grid h-control grid-cols-4 gap-0.5 rounded-md border border-borderDark p-0.5">
                        {LENGTHS.map((l) => (
                          <button
                            key={l}
                            type="button"
                            aria-pressed={length === l}
                            onClick={() => setLength(l)}
                            className={cn("rounded text-caption transition-colors", length === l ? "bg-panelBg text-textPrimary shadow-xs" : "text-textMuted hover:text-textSecondary")}
                          >
                            {l}m
                          </button>
                        ))}
                      </div>
                    </div>
                    <span className={LABEL}>Start time</span>
                    <div className="grid max-h-[248px] grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                      {STARTS.map((t) => {
                        const b = busy(t);
                        const on = start === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            disabled={b}
                            aria-pressed={on}
                            onClick={() => setStart(t)}
                            className={cn(
                              "h-8 rounded-md border text-caption tabular-nums transition-colors",
                              on ? "border-brand bg-brand text-brandFg" : b ? "border-transparent bg-panelBg text-textMuted/60 line-through" : "border-borderDark text-textSecondary hover:bg-panelBg",
                            )}
                          >
                            {clock(t)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
              {step === 4 && (
                <>
                  <div className="flex flex-col gap-2.5">
                    <span className={LABEL}>Video</span>
                    <div role="radiogroup" aria-label="Video" className="grid grid-cols-3 gap-2">
                      {PLATFORMS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          role="radio"
                          aria-checked={platform === p}
                          onClick={() => setPlatform(p)}
                          className={cn(
                            "flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition-[border-color,box-shadow] disabled:opacity-45",
                            platform === p ? "border-textPrimary bg-card shadow-sm" : "border-borderDark hover:border-textMuted/50",
                          )}
                        >
                          <PlatformTile platform={p} size="sm" />
                          <span className="text-caption text-textPrimary">{p}</span>
                          <span className="text-micro text-textMuted">Connected</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <span className={LABEL}>AI assistant</span>
                    <div className="flex flex-wrap gap-2">
                      {([null, ...AGENTS] as (AgentName | null)[]).map((a) => (
                        <button
                          key={a ?? "none"}
                          type="button"
                          aria-pressed={agent === a}
                          onClick={() => setAgent(a)}
                          className={cn(
                            "flex h-9 items-center gap-2 rounded-full border px-3 text-label transition-colors",
                            agent === a ? "border-brand bg-brand text-brandFg" : "border-borderDark text-textSecondary hover:bg-panelBg",
                          )}
                        >
                          {a && <AgentMark agent={a} className="size-4 shrink-0" />}
                          {a ?? "No assistant"}
                        </button>
                      ))}
                    </div>
                    {agent && (
                      <ul className="flex animate-[nw-rise_300ms_var(--ease-smooth)_both] flex-col overflow-hidden rounded-lg border border-borderDark">
                        {SWITCHES.map((sw, i) => (
                          <li key={sw.label} className="flex items-center gap-3 border-b border-borderDark px-3.5 py-2.5 last:border-b-0">
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="text-label text-textPrimary">{sw.label}</span>
                              <span className="text-caption text-textMuted">{sw.hint}</span>
                            </span>
                            <Switch label={sw.label} checked={switches[i]} onChange={(v) => setSwitches(switches.map((x, j) => (j === i ? v : x)) as [boolean, boolean, boolean])} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={step === 1 && (!title.trim() || !customer)}
              onClick={() => (step < 4 ? setStep(step + 1) : create())}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {step < 4 ? "Continue" : "Schedule meeting"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
