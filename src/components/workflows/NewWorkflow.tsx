"use client";

// New workflow: describe it in a sentence and Rune builds a draft, or start from one of six templates.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUp, Check } from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { cn } from "@/components/ui";
import { TEMPLATES } from "@/data/workflows-library";
import { WorkflowHeader } from "./Builder";
import { BUILD_PLAN, draftFromPrompt } from "./drafts";
import { ToneTile } from "./icons";
import { createDraft } from "./store";
import { openTemplate } from "./TemplatesDialog";

const EXAMPLE = "When an invoice is 14 days overdue, email the signer and ping me";
const PICKS = [
  "Overdue invoice reminders",
  "Renewal playbook",
  "Route and qualify new leads",
  "Triage new tickets with Rune",
  "Welcome new customers",
  "Call when a quote is opened twice",
];
const rise = "animate-[nw-rise_520ms_var(--ease-smooth)_both]";

function Building({ prompt, done }: { prompt: string; done: number }) {
  return (
    <div role="status" className="flex w-full flex-col gap-3 rounded-2xl border border-borderDark bg-appBg p-5 shadow-lg">
      <div className="flex items-center gap-2.5">
        <AgentMark className="size-5 shrink-0 animate-[nw-spin_1.6s_linear_infinite]" />
        <span className="text-label font-medium text-textPrimary">Rune is building your workflow</span>
        <span aria-hidden className="flex gap-0.5">
          {[0, 160, 320].map((d) => (
            <span key={d} className="size-1 animate-[nw-blink_1.2s_ease-in-out_infinite] rounded-full bg-textMuted" style={{ animationDelay: `${d}ms` }} />
          ))}
        </span>
      </div>
      <p className="line-clamp-2 text-label leading-5 text-textMuted">“{prompt}”</p>
      <ul className="flex flex-col gap-2 pt-1">
        {BUILD_PLAN.map((line, i) => {
          const ok = i < done;
          return (
            <li
              key={line}
              className={cn("flex items-center gap-2.5 text-label leading-5 transition-colors duration-300", ok ? "text-textPrimary" : "text-textSecondary", rise)}
              style={{ animationDelay: `${120 + i * 70}ms` }}
            >
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
                  ok ? "border-green-500 bg-green-500 text-white" : "border-borderDark bg-appBg",
                )}
              >
                {ok ? (
                  <Check className="size-3 animate-[nw-pop_300ms_var(--ease-smooth)_both]" />
                ) : (
                  <span className="size-1.5 animate-[nw-blink_1s_ease-in-out_infinite] rounded-full bg-textMuted" />
                )}
              </span>
              {line}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function NewWorkflow() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [building, setBuilding] = useState<string | null>(null);
  const [done, setDone] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (building === null) return;
    const timers = [150, 400, 1700].map((t, i) => window.setTimeout(() => setDone(i + 1), t));
    timers.push(window.setTimeout(() => router.push(`/workflows/${createDraft(draftFromPrompt(building))}`), 2600));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [building, router]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) return;
    setBuilding(text.trim());
  };

  const picks = PICKS.map((p) => TEMPLATES.find((t) => t.title === p)!).filter(Boolean);

  return (
    <>
      <WorkflowHeader title="New workflow" />
      <div className="relative flex min-h-0 w-full flex-1 animate-fade-in flex-col overflow-y-auto bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)] [background-size:18px_18px]">
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[720px] max-w-full -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(139,92,246,0.10),transparent)] dark:bg-[radial-gradient(closest-side,rgba(139,92,246,0.16),transparent)]"
        />
        <div className="relative mx-auto my-auto flex w-full max-w-[680px] flex-col items-center gap-10 px-4 py-14">
          <div className={cn("flex flex-col items-center gap-3 text-center", rise)} style={{ animationDelay: "0ms" }}>
            <span className="relative flex size-12 items-center justify-center rounded-2xl border border-borderDark bg-appBg shadow-sm">
              <span aria-hidden className="absolute inset-0 animate-[nw-pulse_2.4s_ease-out_infinite] rounded-2xl border border-violet-400/40" />
              <AgentMark className="size-6 shrink-0 animate-[nw-spin_14s_linear_infinite]" />
            </span>
            <h1 className="text-heading leading-8 font-medium text-textPrimary">What should this workflow do?</h1>
            <p className="max-w-[460px] text-body text-textMuted">Describe it in your own words and Rune builds it on the canvas. You can change anything after.</p>
          </div>
          <div className={cn("w-full", rise)} style={{ animationDelay: "70ms" }}>
            {building !== null ? (
              <Building prompt={building} done={done} />
            ) : (
              <form
                onSubmit={submit}
                className="flex w-full flex-col rounded-2xl border border-borderDark bg-appBg shadow-lg transition-[border-color,box-shadow] duration-300 focus-within:border-textMuted/60 focus-within:shadow-xl"
              >
                <div className="relative">
                  <textarea
                    ref={area}
                    rows={3}
                    autoFocus
                    aria-label="What should this workflow do?"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Tab" && !text) {
                        e.preventDefault();
                        setText(EXAMPLE);
                      } else if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        submit();
                      }
                    }}
                    className="field-sizing-content max-h-48 min-h-[88px] w-full resize-none bg-transparent px-4 pt-4 text-body leading-6 text-textPrimary outline-none"
                  />
                  {!text && (
                    <span aria-hidden className="pointer-events-none absolute top-4 right-4 left-4 animate-[nw-word_500ms_var(--ease-smooth)_both] text-body leading-6 text-textMuted">
                      {EXAMPLE}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 px-3 pt-1 pb-3">
                  <span className="flex items-center gap-1.5 text-caption text-textMuted">
                    <AgentMark className="size-3.5 shrink-0" />
                    Rune builds it for you
                  </span>
                  {!text && (
                    <span className="hidden items-center gap-1 text-caption text-textMuted sm:flex">
                      · <kbd className="rounded border border-borderDark px-1 font-sans text-micro">Tab</kbd> to use this example
                    </span>
                  )}
                  <button
                    type="submit"
                    aria-label="Build it"
                    disabled={!text.trim()}
                    className="ml-auto flex size-8 items-center justify-center rounded-full bg-brand text-brandFg transition-[opacity,transform] duration-200 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
          <div className={cn("flex w-full flex-col gap-3 transition-opacity duration-300", building !== null && "pointer-events-none opacity-40")}>
            <span className={cn("text-center text-caption text-textMuted", rise)} style={{ animationDelay: "140ms" }}>
              Or start from a template
            </span>
            <div className="grid w-full gap-3 sm:grid-cols-3">
              {picks.map((t, i) => (
                <button
                  key={t.title}
                  type="button"
                  onClick={() => router.push(openTemplate(t))}
                  className={cn(
                    "group/card flex flex-col gap-3 rounded-xl border border-borderDark bg-appBg p-4 text-left shadow-xs transition-[transform,box-shadow,border-color] duration-300 ease-smooth hover:-translate-y-1 hover:border-textMuted/40 hover:shadow-lg",
                    rise,
                  )}
                  style={{ animationDelay: `${210 + i * 70}ms` }}
                >
                  <span className="flex items-center gap-1">
                    <ToneTile tone="blue" icon={t.trigger} />
                    <span className="mx-0.5 h-px w-3 bg-borderDark" />
                    {t.steps.slice(0, 4).map(([title, icon, tone], j) => (
                      <span key={j} className="flex" title={title}>
                        <ToneTile tone={tone} icon={icon} />
                      </span>
                    ))}
                    {t.steps.length > 4 && <span className="text-caption text-textMuted tabular-nums">+{t.steps.length - 4}</span>}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-label font-medium text-textPrimary">{t.title}</span>
                    <span className="line-clamp-3 text-caption leading-4.5 text-textMuted">{t.desc}</span>
                  </span>
                  <span className="mt-auto flex items-center gap-1 text-caption text-textMuted transition-colors group-hover/card:text-textPrimary">
                    Use template
                    <ArrowRight className="size-3 transition-transform duration-300 group-hover/card:translate-x-0.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
