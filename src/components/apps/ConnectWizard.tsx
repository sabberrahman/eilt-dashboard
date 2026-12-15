"use client";

// Connect wizard: 1 sign in (a fake OAuth wait), 2 review what agents can touch, 3 choose agents.
// The left pane illustrates each step; finishing connects the app and toasts.
import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, Loader2, Lock, ShieldCheck, X, Zap } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, toast } from "@/components/overlay";
import { cn } from "@/components/ui";
import { AgentMark, AGENT_PALETTES, type AgentName } from "@/components/marks/AgentMark";
import type { AppItem } from "@/data/apps";
import { AppLogo } from "./AppLogo";
import { finishConnect, type AccessLevel } from "./store";

const AGENTS: { name: AgentName; role: string }[] = [
  { name: "Rune", role: "CRM assistant" },
  { name: "Aether", role: "Research & market intel" },
  { name: "Syntax", role: "Data & reporting" },
  { name: "Theo", role: "Finance & billing" },
  { name: "Clara", role: "Customer success" },
];

const STAGE = 420;
const C = STAGE / 2;
const BIG_TILE = "rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]";

/** rgba() of a #RRGGBB colour. */
function tint(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export type WizardStart = 1 | 2 | 3;

export function ConnectWizard({
  app,
  open,
  start = 1,
  runId = 0,
  initialAgents,
  onOpenChange,
}: {
  app: AppItem | null;
  open: boolean;
  start?: WizardStart;
  /** Changes on every open so each run starts fresh. */
  runId?: number;
  initialAgents?: AgentName[];
  onOpenChange: (o: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="wizard" overlay="veil" aria-describedby={undefined}>
        {app && <Wizard key={`${app.id}-${start}-${runId}`} app={app} start={start} initialAgents={initialAgents} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function Wizard({ app, start, initialAgents, onClose }: { app: AppItem; start: WizardStart; initialAgents?: AgentName[]; onClose: () => void }) {
  const [step, setStep] = useState<WizardStart>(start);
  const [email, setEmail] = useState("jane@locally.inc");
  const [history, setHistory] = useState(true);
  // Sign-in runs idle → waiting (about 1.1s) → authorized (about 0.46s, or until Continue) → step 2.
  const [phase, setPhase] = useState<"idle" | "waiting" | "authorized">("idle");
  const waiting = phase === "waiting";
  const [access, setAccess] = useState<AccessLevel>("act");
  const [caps, setCaps] = useState<boolean[]>(() => app.features.map(() => true));
  const [agents, setAgents] = useState<Set<AgentName>>(() => new Set(initialAgents ?? ["Rune"]));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const host = app.url.split("/")[0].trim();

  const toAccess = () => {
    clearTimeout(timer.current);
    setPhase("idle");
    setStep(2);
  };
  const authorize = () => {
    setPhase("waiting");
    timer.current = setTimeout(() => {
      setPhase("authorized");
      timer.current = setTimeout(toAccess, 460);
    }, 1100);
  };

  const finish = () => {
    const list = AGENTS.map((a) => a.name).filter((n) => agents.has(n));
    finishConnect(app.id, list, access);
    onClose();
    toast({ icon: <Zap />, message: `${app.name} connected · ${list.length} ${list.length === 1 ? "agent" : "agents"} can use it` });
  };

  const back = () => {
    if (step > 1) setStep((s) => (s - 1) as WizardStart);
  };

  return (
    <>
      {/* Illustration */}
      <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
        <div className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60" />
        <div
          aria-hidden
          className="absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)"
          style={{ background: "radial-gradient(circle, rgb(249, 115, 22), transparent 70%)" }}
        />
        <div className="relative flex size-full items-center justify-center p-10">
          {step === 1 && <SignInArt app={app} host={host} phase={phase} />}
          {step === 2 && <AccessArt app={app} caps={caps} access={access} />}
          {step === 3 && <AgentsArt app={app} agents={agents} />}
        </div>
      </div>

      {/* Steps */}
      <div className="flex min-h-0 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-3 px-6">
          <button
            type="button"
            aria-label="Back"
            onClick={back}
            className={cn(
              "flex size-8 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary",
              (step === 1 || waiting) && "pointer-events-none opacity-0",
            )}
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="flex flex-1 items-center gap-1.5" aria-label={`Step ${step} of 3`}>
            {[1, 2, 3].map((i) => (
              <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-panelBg">
                <span className="block h-full rounded-full bg-brand transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: i <= step ? "100%" : "0%" }} />
              </span>
            ))}
          </div>
          <span className="w-10 text-right text-caption text-textMuted tabular-nums">{step}/3</span>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </button>
        </div>

        <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
          {step === 1 && (
            <>
              <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">Connect {app.name}</DialogTitle>
              <p className="mt-1.5 text-label text-textMuted">Sign in at {host} and approve access. You can disconnect at any time.</p>
              <div className="mt-8 flex flex-col gap-6">
                <div className="flex items-center gap-3 rounded-lg border border-borderDark bg-panelBg/40 p-3.5">
                  <AppLogo app={app} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-label font-medium text-textPrimary">{app.name}</span>
                    <span className="truncate text-caption text-textMuted">{app.title}</span>
                  </span>
                  {phase === "authorized" && (
                    <span className="flex animate-[nw-pop_300ms_var(--ease-smooth)_both] items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-caption text-green-700 dark:bg-green-500/10 dark:text-green-400">
                      <Check className="size-3" />
                      Authorized
                    </span>
                  )}
                </div>
                <label className="flex flex-col gap-2">
                  <span className="text-caption text-textMuted">{app.name} account</span>
                  <input
                    type="email"
                    autoFocus
                    value={email}
                    disabled={phase !== "idle"}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted disabled:opacity-60"
                  />
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-borderDark p-3.5">
                  <input type="checkbox" checked={history} disabled={waiting} onChange={(e) => setHistory(e.target.checked)} className="mt-0.5 size-4 accent-textPrimary" />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-label text-textPrimary">Import the last 12 months</span>
                    <span className="text-caption text-textMuted">Existing records show up right away; new ones sync every few minutes.</span>
                  </span>
                </label>
                <p className="flex items-center gap-1.5 text-caption text-textMuted">
                  <Lock className="size-3.5" />
                  We never see your {app.name} password. Access is stored encrypted.
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">Review what it can access</DialogTitle>
              <p className="mt-1.5 text-label text-textMuted">Turn off anything agents shouldn&apos;t touch.</p>
              <div className="mt-8 flex flex-col gap-6">
                <div role="group" aria-label="Access level" className="flex h-control w-fit rounded-md border border-borderDark p-0.5">
                  {(
                    [
                      ["read", "Read only"],
                      ["act", "Read & act"],
                    ] as const
                  ).map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={access === v}
                      onClick={() => setAccess(v)}
                      className={cn("rounded px-3 text-caption transition-colors", access === v ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                  {app.features.map((f, i) => {
                    const on = caps[i];
                    return (
                      <li
                        key={f.title}
                        className="flex animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-3 border-b border-borderDark px-3.5 py-3 last:border-b-0"
                        style={{ animationDelay: `${i * 45}ms` }}
                      >
                        <span
                          className="flex size-9 shrink-0 items-center justify-center rounded-lg transition-opacity"
                          style={{ background: tint(f.color, 0.1), color: f.color, opacity: on ? 1 : 0.45 }}
                        >
                          <f.icon className="size-4" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-label font-medium text-textPrimary">{f.title}</span>
                          <span className="line-clamp-1 text-caption text-textMuted">{f.desc}</span>
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={on}
                          aria-label={f.title}
                          onClick={() => setCaps((c) => c.map((v, j) => (j === i ? !v : v)))}
                          className={cn(
                            "crm-focus relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base) ease-smooth",
                            on ? "bg-brand" : "bg-kbdBg",
                          )}
                        >
                          <span
                            className={cn(
                              "absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth",
                              on && "translate-x-3.5",
                            )}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <span className="text-caption text-textMuted">
                  {access === "act" ? `Agents ask before they change anything in ${app.name}.` : "Agents can look things up but never change anything."}
                </span>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">Choose which agents can use it</DialogTitle>
              <p className="mt-1.5 text-label text-textMuted">Only the agents you pick can read from or act in {app.name}.</p>
              <div className="mt-8 flex flex-col gap-6">
                <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                  {AGENTS.map((a, i) => {
                    const on = agents.has(a.name);
                    return (
                      <li key={a.name} className="animate-[nw-rise_400ms_var(--ease-smooth)_both] border-b border-borderDark last:border-b-0" style={{ animationDelay: `${i * 45}ms` }}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          onClick={() =>
                            setAgents((s) => {
                              const n = new Set(s);
                              if (on) n.delete(a.name);
                              else n.add(a.name);
                              return n;
                            })
                          }
                          className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-panelBg/60"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg">
                            <AgentMark agent={a.name} className="size-5 shrink-0" />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="flex items-center gap-2 truncate text-label font-medium text-textPrimary">
                              {a.name}
                              {a.name === "Rune" && <span className="rounded-full bg-panelBg px-1.5 text-micro leading-4 font-normal text-textMuted">Default</span>}
                            </span>
                            <span className="truncate text-caption text-textMuted">{a.role}</span>
                          </span>
                          <span
                            className={cn(
                              "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                              on ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg",
                            )}
                          >
                            {on && <Check className="size-3" />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
          <button
            type="button"
            aria-busy={waiting || undefined}
            disabled={waiting || (step === 1 && !email.trim())}
            onClick={step === 1 ? (phase === "authorized" ? toAccess : authorize) : step === 2 ? () => setStep(3) : finish}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
          >
            {waiting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Waiting for approval…
              </>
            ) : step === 1 && phase === "idle" ? (
              `Authorize ${app.name}`
            ) : step <= 2 ? (
              "Continue"
            ) : (
              `Connect ${app.name}`
            )}
          </button>
        </div>
      </div>
    </>
  );
}

/* ── Left-pane art ─────────────────────────────────────────────── */

function BigAppTile({ app, ok }: { app: AppItem; ok?: boolean }) {
  return (
    <span
      className={cn(
        "relative flex size-24 items-center justify-center transition-[box-shadow] duration-(--motion-panel)",
        BIG_TILE,
        ok && "shadow-[0_0_0_4px_rgba(34,197,94,0.15),0_24px_60px_-20px_rgba(0,0,0,0.25)]",
      )}
    >
      <AppLogo app={app} size="lg" />
    </span>
  );
}

function SignInArt({ app, host, phase }: { app: AppItem; host: string; phase: "idle" | "waiting" | "authorized" }) {
  const waiting = phase === "waiting";
  const ok = phase === "authorized";
  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-10">
      <div className="relative flex w-full items-center justify-between">
        <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] flex-col items-center gap-3">
          <span className={cn("flex size-24 items-center justify-center", BIG_TILE)}>
            <AgentMark className="size-9 shrink-0" />
          </span>
          <span className="text-label text-textSecondary">Poneglyph</span>
        </div>
        <div className="relative mx-4 -mt-8 h-10 flex-1">
          <svg className="absolute inset-0 size-full overflow-visible" aria-hidden>
            <line
              x1="0"
              y1="50%"
              x2="100%"
              y2="50%"
              strokeWidth={ok ? 2 : 1.5}
              strokeDasharray="4 6"
              className={cn("transition-[stroke] duration-(--motion-panel)", waiting ? "ap-dash-fast" : "ap-dash", ok ? "stroke-green-500" : "stroke-[var(--ac-border)]")}
            />
          </svg>
          {(waiting || ok) &&
            [0, 1, 2].map((i) => (
              <span
                key={`${phase}-${i}`}
                className={cn("ap-travel absolute top-1/2 left-0 size-2 -translate-y-1/2 rounded-full", ok ? "bg-green-500" : "bg-textMuted")}
                style={ok ? { animationDuration: "1.8s", animationDelay: `${i * 0.6}s` } : { animationDelay: `${i * 0.3}s` }}
              />
            ))}
          <span
            className={cn(
              "absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-appBg shadow-md transition-colors duration-(--motion-panel)",
              ok ? "border-green-500/60 text-green-600" : "border-borderDark text-textMuted",
            )}
          >
            {ok ? <Check className="size-4 animate-[nw-pop_350ms_var(--ease-smooth)_both]" /> : <Lock className={cn("size-4", waiting && "ap-blink")} />}
          </span>
        </div>
        <div className="flex animate-[nw-rise_520ms_var(--ease-smooth)_both] flex-col items-center gap-3" style={{ animationDelay: "70ms" }}>
          <BigAppTile app={app} ok={ok} />
          <span className="max-w-32 truncate text-label text-textSecondary">{app.name}</span>
        </div>
      </div>
      <div
        key={phase}
        className={cn(
          "flex animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-2 rounded-full border px-4 py-2 text-label shadow-sm",
          ok ? "border-green-500/40 bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400" : "border-borderDark bg-appBg text-textSecondary",
        )}
      >
        {ok ? <ShieldCheck className="size-4" /> : <Lock className="size-4" />}
        {ok ? "Connected securely" : waiting ? `Waiting for ${host}…` : "Secure OAuth sign-in"}
      </div>
    </div>
  );
}

function ring(i: number, n: number, rx: number, ry: number) {
  const a = (-90 + (i * 360) / n) * (Math.PI / 180);
  return { x: C + rx * Math.cos(a), y: C + ry * Math.sin(a) };
}

function AccessArt({ app, caps, access }: { app: AppItem; caps: boolean[]; access: AccessLevel }) {
  const n = app.features.length;
  return (
    <div className="relative" style={{ width: STAGE, height: STAGE }}>
      <svg className="absolute inset-0" width={STAGE} height={STAGE} aria-hidden>
        {app.features.map((f, i) => {
          const p = ring(i, n, 150, 127.5);
          const on = caps[i];
          return (
            <line
              key={f.title}
              x1={C}
              y1={C}
              x2={p.x}
              y2={p.y}
              strokeWidth={on ? 1.5 : 1}
              strokeDasharray="4 6"
              stroke={on ? f.color : "var(--ac-border)"}
              className="ap-dash-cap transition-[stroke] duration-(--motion-panel)"
            />
          );
        })}
      </svg>
      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-[nw-pop_500ms_var(--ease-smooth)_both]">
        <span className={cn("flex size-24 items-center justify-center", BIG_TILE)}>
          <AppLogo app={app} size="lg" />
        </span>
        <span
          key={access}
          className="absolute -bottom-3 left-1/2 -translate-x-1/2 animate-[nw-pop_300ms_var(--ease-smooth)_both] rounded-full bg-brand px-2.5 py-0.5 text-caption whitespace-nowrap text-brandFg shadow-md"
        >
          {access === "act" ? "Read & act" : "Read only"}
        </span>
      </span>
      {app.features.map((f, i) => {
        const p = ring(i, n, 150, 127.5);
        const on = caps[i];
        return (
          <span key={f.title} className="absolute" style={{ left: p.x, top: p.y, transform: "translate(-50%, -50%)" }}>
            <span className="ap-float-card block" style={{ animationDelay: `${120 + i * 80}ms, ${i * 400}ms` }}>
              <span
                className={cn(
                  "flex w-36 flex-col items-center gap-2 rounded-2xl border bg-appBg px-3 py-3.5 text-center shadow-md transition-[opacity,filter,border-color] duration-(--motion-panel) border-borderDark",
                  !on && "border-dashed opacity-45 grayscale",
                )}
              >
                <span className="flex size-8 items-center justify-center rounded-lg" style={{ background: tint(f.color, 0.12), color: f.color }}>
                  <f.icon className="size-4" />
                </span>
                <span className="text-caption leading-4 text-textPrimary">{f.title}</span>
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
}

function AgentsArt({ app, agents }: { app: AppItem; agents: Set<AgentName> }) {
  const count = agents.size;
  return (
    <div className="relative" style={{ width: STAGE, height: STAGE }}>
      <div className="ap-spin absolute inset-[50px] rounded-full border border-dashed border-borderDark" />
      <svg className="absolute inset-0" width={STAGE} height={STAGE} aria-hidden>
        {AGENTS.map((a, i) => {
          const p = ring(i, AGENTS.length, 155, 155);
          return (
            <line
              key={a.name}
              x1={C}
              y1={C}
              x2={p.x}
              y2={p.y}
              strokeWidth={2}
              strokeDasharray="4 6"
              stroke={AGENT_PALETTES[a.name][0]}
              className="ap-dash-cap transition-opacity duration-(--motion-panel)"
              style={{ opacity: agents.has(a.name) ? 1 : 0 }}
            />
          );
        })}
      </svg>
      <span className={cn("absolute top-1/2 left-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 animate-[nw-pop_500ms_var(--ease-smooth)_both] items-center justify-center", BIG_TILE)}>
        <AppLogo app={app} size="lg" />
      </span>
      {AGENTS.map((a, i) => {
        const p = ring(i, AGENTS.length, 155, 155);
        const on = agents.has(a.name);
        return (
          <span key={a.name} className="absolute" style={{ left: p.x, top: p.y, transform: "translate(-50%, -50%)" }}>
            <span className="ap-float-card flex flex-col items-center gap-1.5" style={{ animationDelay: `${120 + i * 80}ms, ${i * 350}ms` }}>
              <span
                className={cn(
                  "relative flex size-14 items-center justify-center rounded-2xl border bg-appBg shadow-md transition-[opacity,transform,border-color] duration-(--motion-panel) ease-smooth",
                  on ? "scale-105 border-borderDark" : "scale-95 border-dashed border-borderDark opacity-50",
                )}
              >
                <AgentMark agent={a.name} className="size-7 shrink-0" />
                {on && (
                  <span className="absolute -right-1.5 -bottom-1.5 flex size-5 animate-[nw-pop_300ms_var(--ease-smooth)_both] items-center justify-center rounded-full bg-green-500 text-white ring-2 ring-appBg">
                    <Check className="size-3" />
                  </span>
                )}
              </span>
              <span className={cn("text-caption transition-colors", on ? "text-textPrimary" : "text-textMuted")}>{a.name}</span>
            </span>
          </span>
        );
      })}
      <span
        key={count}
        className="absolute right-4 bottom-2 animate-[nw-pop_350ms_var(--ease-smooth)_both] rounded-full bg-brand px-3 py-1 text-caption text-brandFg shadow-lg"
      >
        {count} of 5 agents
      </span>
    </div>
  );
}
