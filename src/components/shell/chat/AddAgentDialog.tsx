"use client";

// "Add Agent": a five-step wizard. Left pane previews the agent as it takes shape; right pane asks.
import { useState } from "react";
import { Brain, Check, ChevronLeft, FileText, MessageSquare, Scale, Sparkles, Users, Wallet, X, Zap } from "lucide-react";
import { AGENT_PALETTES, AgentMark, conicFor, type AgentName } from "@/components/marks/AgentMark";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/overlay/Dialog";
import { toast } from "@/components/overlay/Toast";
import { AGENT_CONTEXT, AGENT_MODELS, AGENT_SKILLS, AGENT_TONES, WIZARD_REPLY } from "@/data/agent-chat";

const MODEL_ICONS = { sparkles: Sparkles, zap: Zap, scale: Scale, brain: Brain };
const CONTEXT_ICONS = { users: Users, file: FileText, wallet: Wallet, message: MessageSquare };
const FIELD =
  "w-full min-w-0 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted";
const RISE = "animate-[nw-rise_520ms_var(--ease-smooth)_both]";
const CARD = `rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)] ${RISE}`;
const STEPS = [
  { title: "Create your agent", sub: "Give it a name, a job and a colour. You can change them later." },
  { title: "Pick a model", sub: "Faster models answer quickly; deeper ones think things through." },
  { title: "What can it do?", sub: "Turn on the skills it's allowed to use." },
  { title: "What can it read?", sub: "Choose the parts of the workspace it can see." },
  { title: "How should it write?", sub: "Set the tone and anything it should always follow." },
];

function Radio({ on }: { on: boolean }) {
  return (
    <span className={`flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors ${on ? "border-textPrimary" : "border-textMuted/60"}`}>
      <span className={`size-2 rounded-full bg-brand transition-transform duration-(--motion-base) ${on ? "scale-100" : "scale-0"}`} />
    </span>
  );
}

export function AddAgentDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreate?: (a: { name: string; role: string; colour: AgentName }) => void;
}) {
  const [step, setStep] = useState(0);
  const [colour, setColour] = useState<AgentName>("Amber");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [model, setModel] = useState("Auto");
  const [skills, setSkills] = useState<string[]>(AGENT_SKILLS.slice(0, 3));
  const [context, setContext] = useState<string[]>(AGENT_CONTEXT.slice(0, 2).map((c) => c.name));
  const [tone, setTone] = useState("Friendly");

  const reset = () => {
    setStep(0);
    setColour("Amber");
    setName("");
    setRole("");
    setModel("Auto");
    setSkills(AGENT_SKILLS.slice(0, 3));
    setContext(AGENT_CONTEXT.slice(0, 2).map((c) => c.name));
    setTone("Friendly");
  };
  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) window.setTimeout(reset, 300);
  };
  const toggle = (list: string[], set: (l: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const m = AGENT_MODELS.find((x) => x.name === model)!;
  const label = name.trim() || "Your agent";
  const last = step === STEPS.length - 1;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent size="wizard" overlay="veil">
        <div className="relative hidden overflow-hidden border-r border-borderDark bg-panelBg md:block">
          <div
            aria-hidden
            className="absolute inset-0 [background-image:radial-gradient(var(--ac-border)_1px,transparent_1.2px)] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] [background-size:20px_20px] opacity-60"
          />
          <div
            aria-hidden
            className="absolute -top-24 -left-24 size-80 rounded-full opacity-25 blur-3xl transition-[background] duration-(--motion-panel)"
            style={{ background: AGENT_PALETTES[colour][0] }}
          />
          <div className="relative flex size-full items-center justify-center p-10">
            <Preview step={step} colour={colour} name={label} role={role.trim() || "What it helps with"} model={m} skills={skills} context={context} tone={tone} />
          </div>
        </div>

        <div className="flex min-h-0 flex-col">
          <div className="flex h-14 shrink-0 items-center gap-3 px-6">
            <button
              type="button"
              aria-label="Back"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className={`flex size-8 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary ${
                step ? "" : "pointer-events-none opacity-0"
              }`}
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
            <span className="w-10 text-right text-caption text-textMuted tabular-nums">{step + 1} / 5</span>
            <DialogClose
              aria-label="Close"
              className="flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <X className="size-4" />
            </DialogClose>
          </div>

          <div key={step} className="flex min-h-0 flex-1 animate-fade-in flex-col overflow-y-auto px-8 pt-6 pb-4 md:px-12">
            <DialogTitle className="text-heading leading-8 font-medium text-textPrimary">{STEPS[step].title}</DialogTitle>
            <p className="mt-1.5 text-label text-textMuted">{STEPS[step].sub}</p>
            <div className="mt-8 flex flex-col gap-6">
              {step === 0 && (
                <>
                  <div className="flex items-center gap-4">
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-borderDark bg-panelBg/60">
                      <AgentMark agent={colour} className="size-11 shrink-0 overflow-visible" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-2">
                      <span className="text-label font-medium text-textPrimary">Colour</span>
                      <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-1.5">
                        {(Object.keys(AGENT_PALETTES) as AgentName[]).map((p) => (
                          <button
                            key={p}
                            type="button"
                            role="radio"
                            aria-checked={p === colour}
                            aria-label={p}
                            title={p}
                            onClick={() => setColour(p)}
                            className={`size-6 rounded-full ring-offset-2 ring-offset-appBg transition-shadow ${p === colour ? "ring-2 ring-textPrimary" : "hover:ring-2 hover:ring-borderDark"}`}
                            style={{ background: conicFor(p) }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Name</span>
                    <input autoFocus value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="e.g. Nova" className={`h-control-lg ${FIELD}`} />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Role</span>
                    <input value={role} maxLength={40} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Renewals & upsell" className={`h-control-lg ${FIELD}`} />
                  </label>
                </>
              )}
              {step === 1 && (
                <div role="radiogroup" aria-label="Model" className="flex flex-col gap-2.5">
                  {AGENT_MODELS.map((x, i) => {
                    const Icon = MODEL_ICONS[x.icon];
                    const on = model === x.name;
                    return (
                      <button
                        key={x.name}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setModel(x.name)}
                        style={{ animationDelay: `${i * 40}ms` }}
                        className={`flex animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-3 rounded-lg border p-4 text-left transition-[border-color,box-shadow,background-color] duration-(--motion-base) ${
                          on ? "border-textPrimary bg-card shadow-sm" : "border-borderDark bg-appBg hover:border-textMuted/40"
                        }`}
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg">
                          <Icon className="size-4 text-textSecondary" />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="flex items-center gap-2 text-label font-medium text-textPrimary">
                            {x.name}
                            {i === 0 && (
                              <span className="rounded-full bg-blue-50 px-1.5 text-micro leading-4 font-normal text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">Recommended</span>
                            )}
                          </span>
                          <span className="text-caption text-textMuted">{x.sub}</span>
                        </span>
                        <Radio on={on} />
                      </button>
                    );
                  })}
                </div>
              )}
              {step === 2 && (
                <>
                  <div className="flex flex-wrap gap-2">
                    {AGENT_SKILLS.map((s, i) => {
                      const on = skills.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(skills, setSkills, s)}
                          style={{ animationDelay: `${i * 30}ms` }}
                          className={`flex h-9 animate-[nw-rise_400ms_var(--ease-smooth)_both] items-center gap-1.5 rounded-full border px-3.5 text-label transition-[background-color,border-color,color] duration-(--motion-base) ${
                            on ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg text-textSecondary hover:border-textMuted/40 hover:text-textPrimary"
                          }`}
                        >
                          {on && <Check className="size-3.5" />}
                          {s}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-caption text-textMuted">{skills.length} of 8 on. It always asks before sending anything.</span>
                </>
              )}
              {step === 3 && (
                <>
                  <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                    {AGENT_CONTEXT.map((c, i) => {
                      const Icon = CONTEXT_ICONS[c.icon];
                      const on = context.includes(c.name);
                      return (
                        <li key={c.name} style={{ animationDelay: `${i * 40}ms` }} className="animate-[nw-rise_400ms_var(--ease-smooth)_both] border-b border-borderDark last:border-b-0">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={on}
                            onClick={() => toggle(context, setContext, c.name)}
                            className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-panelBg/60"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg">
                              <Icon className="size-4 text-textSecondary" />
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="truncate text-label font-medium text-textPrimary">{c.name}</span>
                              <span className="truncate text-caption text-textMuted">{c.sub}</span>
                            </span>
                            <span
                              className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${on ? "border-brand bg-brand text-brandFg" : "border-textMuted/60"}`}
                            >
                              {on && <Check className="size-3" />}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Anything it should always know</span>
                    <textarea rows={3} placeholder="e.g. our pricing rules, or who owns which region." className={`${FIELD} resize-none py-2 leading-5`} />
                  </label>
                </>
              )}
              {step === 4 && (
                <>
                  <div role="radiogroup" aria-label="Tone" className="grid grid-cols-3 gap-2">
                    {AGENT_TONES.map((t, i) => {
                      const on = tone === t.name;
                      return (
                        <button
                          key={t.name}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setTone(t.name)}
                          style={{ animationDelay: `${i * 40}ms` }}
                          className={`flex animate-[nw-rise_400ms_var(--ease-smooth)_both] flex-col gap-0.5 rounded-lg border p-3 text-left transition-[border-color,box-shadow,background-color] duration-(--motion-base) ${
                            on ? "border-textPrimary bg-card shadow-sm" : "border-borderDark bg-appBg hover:border-textMuted/40"
                          }`}
                        >
                          <span className="flex items-center justify-between text-label font-medium text-textPrimary">
                            {t.name}
                            <Radio on={on} />
                          </span>
                          <span className="text-caption text-textMuted">{t.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                  <label className="flex flex-col gap-2">
                    <span className="text-caption text-textMuted">Instructions</span>
                    <textarea rows={4} placeholder="e.g. “Lead with the number that changed. Never send without asking.”" className={`${FIELD} resize-none py-2 leading-5`} />
                  </label>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 px-8 pt-2 pb-8 md:px-12">
            <button
              type="button"
              disabled={step === 0 && !name.trim()}
              onClick={() => {
                if (!last) return setStep(step + 1);
                onCreate?.({ name: name.trim(), role: role.trim(), colour });
                toast({ icon: <Sparkles />, message: `${name.trim()} is ready` });
                close(false);
              }}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {last ? `Create ${name.trim() || "agent"}` : "Continue"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const ORBIT = { w: 460, h: 400, rx: 170, ry: 150 };
const LINES = ["92%", "100%", "74%", "86%", "48%"];

function Preview({
  step,
  colour,
  name,
  role,
  model,
  skills,
  context,
  tone,
}: {
  step: number;
  colour: AgentName;
  name: string;
  role: string;
  model: (typeof AGENT_MODELS)[number];
  skills: string[];
  context: string[];
  tone: string;
}) {
  const pal = AGENT_PALETTES[colour];
  const grad = `linear-gradient(90deg, ${pal[0]}, ${pal[2]})`;
  const ModelIcon = MODEL_ICONS[model.icon];

  if (step === 0)
    return (
      <div className="flex animate-[nw-float_6s_ease-in-out_infinite] flex-col items-center gap-8">
        <div className="relative flex size-56 items-center justify-center">
          <span className="absolute inset-0 animate-[nw-pulse_3.6s_ease-out_infinite] rounded-full border border-borderDark" />
          <span className="absolute inset-0 animate-[nw-pulse_3.6s_ease-out_infinite] rounded-full border border-borderDark [animation-delay:1.8s]" />
          <span className="relative flex size-36 items-center justify-center rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
            <AgentMark agent={colour} className="size-24 shrink-0 overflow-visible" />
          </span>
        </div>
        <div className={`flex min-w-56 flex-col items-center gap-1 px-6 py-4 ${CARD}`}>
          <span className="max-w-64 truncate text-body font-medium text-textPrimary">{name}</span>
          <span className="max-w-64 truncate text-caption text-textMuted">{role}</span>
        </div>
      </div>
    );

  if (step === 1)
    return (
      <div className="flex w-full max-w-[400px] flex-col gap-4">
        <div className={`flex flex-col gap-4 p-5 ${CARD}`}>
          <div className="flex items-center gap-2.5">
            <AgentMark agent={colour} className="size-6 shrink-0 overflow-visible" />
            <span className="truncate text-label font-medium text-textPrimary">{name}</span>
            <span key={model.name} className="ml-auto flex animate-[nw-pop_350ms_var(--ease-smooth)_both] items-center gap-1 rounded-full bg-panelBg px-2.5 py-0.5 text-caption text-textSecondary">
              <ModelIcon className="size-3" />
              {model.name}
            </span>
          </div>
          <div className={`ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-panelBg px-3.5 py-2 text-label text-textPrimary ${RISE}`} style={{ animationDelay: "70ms" }}>
            {WIZARD_REPLY.question}
          </div>
          <div className="flex flex-col gap-2">
            {LINES.map((w, i) => (
              <span key={i} className="h-2 origin-left rounded-full bg-kbdBg" style={{ width: w, animation: `nw-grow 200ms linear ${150 + i * 200}ms both` }} />
            ))}
          </div>
        </div>
        <div className={`grid grid-cols-2 gap-4 p-5 ${CARD}`} style={{ animationDelay: "140ms" }}>
          {(["Speed", "Depth"] as const).map((k) => {
            const v = k === "Speed" ? model.speed : model.depth;
            return (
              <div key={k} className="flex flex-col gap-2">
                <span className="flex justify-between text-caption text-textMuted">
                  {k}
                  <span className="text-textPrimary tabular-nums">{v}</span>
                </span>
                <span className="h-1.5 overflow-hidden rounded-full bg-panelBg">
                  <span className="block h-full rounded-full transition-[width] duration-(--motion-panel) ease-smooth" style={{ width: `${v}%`, background: grad }} />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );

  if (step === 2) {
    const cx = ORBIT.w / 2;
    const cy = ORBIT.h / 2;
    const at = (i: number) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      return { x: cx + ORBIT.rx * Math.cos(a), y: cy + ORBIT.ry * Math.sin(a) };
    };
    return (
      <div className="relative" style={{ width: ORBIT.w, height: ORBIT.h }}>
        <svg className="absolute inset-0" width={ORBIT.w} height={ORBIT.h} aria-hidden>
          {AGENT_SKILLS.map((s, i) => {
            const on = skills.includes(s);
            const p = at(i);
            return (
              <line
                key={s}
                x1={cx}
                y1={cy}
                x2={p.x}
                y2={p.y}
                strokeWidth={on ? 1.5 : 1}
                strokeDasharray="4 6"
                stroke={on ? pal[i % pal.length] : "var(--ac-border)"}
                className="animate-[nw-dash_1.2s_linear_infinite] transition-[stroke] duration-(--motion-panel)"
              />
            );
          })}
        </svg>
        <span className="absolute top-1/2 left-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 animate-[nw-pop_500ms_var(--ease-smooth)_both] items-center justify-center rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
          <AgentMark agent={colour} className="size-14 shrink-0 overflow-visible" />
        </span>
        {AGENT_SKILLS.map((s, i) => {
          const on = skills.includes(s);
          const p = at(i);
          return (
            <span key={s} className="absolute" style={{ left: p.x, top: p.y, transform: "translate(-50%, -50%)" }}>
              <span
                className="block animate-[nw-pop_500ms_var(--ease-smooth)_both,nw-float_5s_ease-in-out_infinite]"
                style={{ animationDelay: `${100 + i * 70}ms, ${(i % 4) * 400}ms` }}
              >
                <span
                  className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-caption whitespace-nowrap transition-all duration-(--motion-panel) ease-smooth ${
                    on ? "scale-105 border-transparent bg-brand text-brandFg shadow-lg" : "border-borderDark bg-appBg text-textSecondary shadow-sm"
                  }`}
                >
                  <span className="size-2 rounded-full transition-opacity" style={{ background: pal[i % pal.length], opacity: on ? 1 : 0.35 }} />
                  {s}
                </span>
              </span>
            </span>
          );
        })}
      </div>
    );
  }

  if (step === 3) {
    const spots = [
      { x: 80, y: 80 },
      { x: 320, y: 80 },
      { x: 80, y: 320 },
      { x: 320, y: 320 },
    ];
    return (
      <div className="relative" style={{ width: 400, height: 400 }}>
        <svg className="absolute inset-0" width={400} height={400} aria-hidden>
          {AGENT_CONTEXT.map((c, i) => {
            const on = context.includes(c.name);
            return (
              <line
                key={c.name}
                x1={200}
                y1={200}
                x2={spots[i].x}
                y2={spots[i].y}
                strokeWidth={on ? 2 : 1}
                strokeDasharray="4 6"
                className={`animate-[nw-dash_1.2s_linear_infinite] transition-[stroke] duration-(--motion-panel) ${on ? "stroke-green-500" : "stroke-[var(--ac-border)]"}`}
              />
            );
          })}
        </svg>
        <span className="absolute top-1/2 left-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 animate-[nw-pop_500ms_var(--ease-smooth)_both] items-center justify-center rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_60px_-20px_rgba(0,0,0,0.25)]">
          <AgentMark agent={colour} className="size-14 shrink-0 overflow-visible" />
        </span>
        {AGENT_CONTEXT.map((c, i) => {
          const on = context.includes(c.name);
          const Icon = CONTEXT_ICONS[c.icon];
          return (
            <span key={c.name} className="absolute" style={{ left: spots[i].x, top: spots[i].y, transform: "translate(-50%, -50%)" }}>
              <span
                className={`relative flex w-32 animate-[nw-pop_500ms_var(--ease-smooth)_both,nw-float_5s_ease-in-out_infinite] flex-col items-center gap-2 rounded-2xl border bg-appBg px-3 py-4 transition-[border-color,box-shadow,opacity] duration-(--motion-panel) ${
                  on ? "border-green-500/60 shadow-lg" : "border-borderDark opacity-70 shadow-md"
                }`}
                style={{ animationDelay: `${100 + i * 90}ms, ${i * 350}ms` }}
              >
                <Icon className="size-5 text-textSecondary" />
                <span className="text-center text-caption leading-4 text-textPrimary">{c.name}</span>
                {on && (
                  <span className="absolute -top-1.5 -right-1.5 flex size-5 animate-[nw-pop_300ms_var(--ease-smooth)_both] items-center justify-center rounded-full bg-green-500 text-white ring-2 ring-appBg">
                    <Check className="size-3" />
                  </span>
                )}
              </span>
            </span>
          );
        })}
      </div>
    );
  }

  const reply = WIZARD_REPLY.text[tone] ?? WIZARD_REPLY.text.Friendly;
  return (
    <div className="flex w-full max-w-[420px] flex-col gap-3">
      <div className={`flex flex-col gap-4 p-5 ${CARD}`}>
        <div className="flex items-center gap-2.5">
          <AgentMark agent={colour} className="size-6 shrink-0 overflow-visible" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-label font-medium text-textPrimary">{name} drafted a reply</span>
            <span className="text-caption text-textMuted">{WIZARD_REPLY.to}</span>
          </span>
          <span key={tone} className="ml-auto animate-[nw-pop_350ms_var(--ease-smooth)_both] rounded-full bg-panelBg px-2.5 py-0.5 text-caption text-textSecondary">
            {tone}
          </span>
        </div>
        <p key={tone} className="min-h-[96px] text-label leading-6 text-textPrimary">
          {reply.split(" ").map((w, i) => (
            <span key={i} className="inline-block animate-[nw-word_380ms_var(--ease-smooth)_both]" style={{ animationDelay: `${i * 35}ms` }}>
              {w}&nbsp;
            </span>
          ))}
        </p>
        <div className="flex items-center gap-2 border-t border-borderDark pt-3">
          <span className="h-7 rounded-md bg-brand px-3 text-caption leading-7 text-brandFg">Send</span>
          <span className="h-7 rounded-md border border-borderDark px-3 text-caption leading-7 text-textSecondary">Edit</span>
          <span className="ml-auto text-caption text-textMuted">Waiting for your OK</span>
        </div>
      </div>
    </div>
  );
}
