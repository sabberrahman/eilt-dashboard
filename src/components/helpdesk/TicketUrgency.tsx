"use client";

// Last step of the New ticket wizard ("Sort it"): Rune's read, then queue, priority and who takes it,
// with the customer's plan targets underneath.
import { AgentMark } from "@/components/marks/AgentMark";
import { cn } from "@/components/ui/cn";
import { AGENTS } from "./HelpdeskFilter";
import { PRIORITY_DOT, avatarStyle } from "./TicketParts";
import { QUEUES } from "./QueueMenu";
import { PLAN_TARGETS, type Suggestion } from "./newTicket";

export type Urgency = { priority: string; queue: string; assignee: string };

const WHO: [string, number | null][] = [AGENTS[AGENTS.length - 1], ...AGENTS.slice(0, -1)];

const chip = (on: boolean) =>
  cn(
    "flex h-8 items-center gap-1.5 rounded-full border px-3 text-label transition-colors duration-(--motion-base)",
    on ? "border-textPrimary bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg",
  );

function Choice({ label, aria, children }: { label: string; aria: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-caption text-textMuted">{label}</span>
      <div role="radiogroup" aria-label={aria} className="flex flex-wrap gap-2">
        {children}
      </div>
    </div>
  );
}

export function TicketUrgency({
  value,
  onChange,
  suggestion,
  customer,
  plan,
}: {
  value: Urgency;
  onChange: (v: Urgency) => void;
  suggestion: Suggestion;
  customer: string;
  plan: string;
}) {
  const t = PLAN_TARGETS[plan] ?? PLAN_TARGETS.Scale;
  return (
    <>
      <h2 className="text-heading leading-8 font-medium text-textPrimary">Sort it</h2>
      <p className="mt-1.5 text-label text-textMuted">Where it goes and how fast it needs an answer.</p>
      <div className="mt-8 flex flex-col gap-6">
        <div className="flex animate-fade-in items-start gap-3 rounded-lg border border-borderDark bg-panelBg px-3.5 py-3">
          <AgentMark className="mt-0.5 size-4 shrink-0" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-label text-textPrimary">
              Rune suggests {suggestion.queue} · {suggestion.priority}
            </span>
            <span className="text-caption text-textMuted">{suggestion.why}</span>
          </span>
        </div>
        <Choice label="Queue" aria="Queue">
          {QUEUES.map((q) => (
            <button key={q} type="button" role="radio" aria-checked={value.queue === q} onClick={() => onChange({ ...value, queue: q })} className={chip(value.queue === q)}>
              {q}
            </button>
          ))}
        </Choice>
        <Choice label="Priority" aria="Priority">
          {Object.keys(PRIORITY_DOT).map((p) => (
            <button key={p} type="button" role="radio" aria-checked={value.priority === p} onClick={() => onChange({ ...value, priority: p })} className={chip(value.priority === p)}>
              <span className={cn("size-2 rounded-full", PRIORITY_DOT[p])} />
              {p}
            </button>
          ))}
        </Choice>
        <Choice label="Who takes it" aria="Assignee">
          {WHO.map(([n, a]) => (
            <button key={n} type="button" role="radio" aria-checked={value.assignee === n} onClick={() => onChange({ ...value, assignee: n })} className={chip(value.assignee === n)}>
              {a ? <span className="size-4 rounded-full" style={avatarStyle(a)} /> : <span className="size-4 rounded-full border border-dashed border-textMuted" />}
              {n}
            </button>
          ))}
        </Choice>
        <p className="text-caption leading-5 text-textMuted">
          {customer} is on the {plan} plan: a first reply within {t.reply} business {t.reply === 1 ? "hour" : "hours"} and a fix within {t.fix}.
        </p>
      </div>
    </>
  );
}

