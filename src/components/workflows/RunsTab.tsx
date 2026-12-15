"use client";

// Runs tab: the run history with the demo clock on the left, the published flow in the middle and the picked
// run's log on the right. Run now starts a run by hand and shows what each block did.
import { useMemo, useState } from "react";
import { CircleCheck, Clock3, FastForward, Play, RotateCcw } from "lucide-react";
import { toast } from "@/components/overlay";
import { cn } from "@/components/ui";
import type { WfRun, WfStep, Workflow } from "@/data/workflows";
import { Block, VerticalFlow } from "./canvas";
import { flatSteps, layout, sameRef, toCanvasNode } from "./model";
import { ResultList, dotCls, runTest, type TestResult } from "./panels";
import { fastForward } from "./parts";
import { NOW_MINUTES, clockLabel, extrasOf, moveClock, updateExtras, useClock } from "./store";

const DOT = { green: "bg-green-500", amber: "bg-amber-500", muted: "bg-textMuted/60", red: "bg-red-500" } as const;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Oct 26, 2:00 PM" → "Started Mon, Oct 26, 2:00 PM" (all sample runs are in Oct 2026). */
function startedLabel(at: string) {
  const d = Number(/Oct (\d+)/.exec(at)?.[1] ?? 27);
  return `Started ${DAYS[(2 + d - 27 + 70) % 7]}, ${at}`;
}

export type HandRun = WfRun & { result?: TestResult };

function FastButton({ label, minutes }: { label: string; minutes: number }) {
  return (
    <button
      type="button"
      onClick={() => fastForward(minutes)}
      className="flex h-control items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary transition-colors duration-(--motion-fast) hover:bg-panelBg"
    >
      <FastForward className="size-3.5 text-textMuted" />
      {label}
    </button>
  );
}

function MiniCard({ mesh, className }: { mesh: string; className?: string }) {
  return (
    <div className={cn("flex w-[96px] flex-col items-center gap-2 rounded-xl border border-borderDark bg-card p-3 shadow-lg", className)}>
      <span className={cn("shrink-0 rounded-lg", mesh)} style={{ width: 30, height: 30 }} />
      <span className="block shrink-0 rounded-full bg-kbdBg dark:bg-white/12" style={{ width: "70%", height: 6 }} />
      <span className="block shrink-0 rounded-full bg-panelBg dark:bg-white/6" style={{ width: "45%", height: 5 }} />
    </div>
  );
}

function EmptyRuns() {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
      <div aria-hidden className="relative mb-6">
        <div className="flex w-[270px] items-center justify-center">
          <MiniCard mesh="mesh-g3" />
          <span className="relative flex w-[56px] items-center">
            <span className="h-px w-full border-t border-dashed border-textMuted/60" />
            <span className="absolute left-1/2 size-3 -translate-x-1/2 rounded-full border border-borderDark bg-card shadow-sm" />
          </span>
          <MiniCard mesh="mesh-g6" className="rotate-[3deg]" />
        </div>
        <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">
          0 runs
        </span>
      </div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">No runs yet</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">
        Runs show up here once the workflow is live and its trigger happens, when you move the demo clock, or when you press Run now.
      </p>
    </div>
  );
}

/** Runs the workflow once by hand (Run now, Run for real): the run lands at the top of the Runs tab. */
export function startHandRun(wf: Workflow, steps: WfStep[], clock: number) {
  const result = runTest(wf, steps, false);
  const state = result.head.split(" · ")[0];
  const r: HandRun = {
    matches: wf.schedule === "When it happens" ? "1 match" : "Scheduled run",
    status: `${state} · Run by hand · v1`,
    at: clockLabel(clock),
    tone: "green",
    started: `Started ${clockLabel(clock, true)}`,
    result,
  };
  updateExtras(wf.id, { runs: [r, ...extrasOf(wf.id).runs] });
  toast({ icon: <CircleCheck />, message: "Started 1 run" });
}

export function RunsTab({ wf, steps, runs }: { wf: Workflow; steps: WfStep[]; runs: HandRun[] }) {
  const clock = useClock();
  const [picked, setPicked] = useState(0);
  const run = runs[picked] as HandRun | undefined;
  const lay = useMemo(() => layout(steps, "y"), [steps]);
  const flat = useMemo(() => flatSteps(steps), [steps]);

  const runNow = () => {
    startHandRun(wf, steps, clock);
    setPicked(0);
  };

  const runDot = (r: HandRun) => (r.result ? dotCls(r.result.headDot) : DOT[r.tone]);
  const badges = run?.result?.badges;

  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex w-[340px] shrink-0 flex-col overflow-y-auto border-r border-borderDark px-5 py-5">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col">
              <h2 className="text-title font-medium text-textPrimary">Runs</h2>
              <span className="truncate text-caption text-textMuted">Newest first</span>
            </div>
            <button
              type="button"
              onClick={runNow}
              className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              <Play className="size-4 shrink-0" />
              Run now
            </button>
          </div>
          {!wf.on && <p className="text-caption leading-5 text-textMuted">It&apos;s paused: switch it Live to run on events and the clock. Run now still works.</p>}
          <section className="flex flex-col gap-3 rounded-lg border border-borderDark bg-sidebarBg p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-label font-medium text-textPrimary">
                  <Clock3 className="size-4 text-textMuted" />
                  Demo clock
                </span>
                <span className="text-caption leading-5 text-textMuted">
                  Time in the demo only moves when you move it. Waits finish, schedules fire and date triggers match as it passes.
                </span>
              </div>
              <span className="shrink-0 rounded-md bg-appBg px-2 py-1 text-label text-textPrimary tabular-nums shadow-xs">{clockLabel(clock, true)}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <FastButton label="1 hour" minutes={60} />
              <FastButton label="1 day" minutes={1440} />
              <FastButton label="1 week" minutes={10080} />
              {clock !== NOW_MINUTES && (
                <button
                  type="button"
                  onClick={() => moveClock(null)}
                  className="flex h-control items-center gap-1.5 rounded-md px-2 text-label text-textSecondary transition-colors duration-(--motion-fast) hover:bg-panelBg hover:text-textPrimary"
                >
                  <RotateCcw className="size-3.5" />
                  Back to now
                </button>
              )}
            </div>
          </section>
          {runs.length ? (
            <ol className="-mx-2 flex flex-col gap-1">
              {runs.map((r, i) => (
                <li key={i}>
                  <button
                    type="button"
                    aria-pressed={i === picked}
                    onClick={() => setPicked(i)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-(--motion-fast)",
                      i === picked ? "bg-panelBg" : "hover:bg-panelBg/60",
                    )}
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-label text-textPrimary">{r.matches}</span>
                      <span className="flex min-w-0 items-center gap-1.5 text-caption text-textMuted">
                        <span className={cn("size-1.5 shrink-0 rounded-full", runDot(r))} />
                        <span className="truncate">{r.status}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-caption text-textMuted tabular-nums">{r.at}</span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyRuns />
          )}
        </div>
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)]" style={{ backgroundSize: "18px 18px" }}>
        {run ? (
          <div className="min-h-0 flex-1 overflow-auto">
            <VerticalFlow
              nodes={lay.nodes.map((f, i) => toCanvasNode(f, i))}
              edges={lay.edges}
              labels={lay.labels}
              width={lay.width}
              height={lay.height}
              tails={lay.tails}
              onTail={() => {}}
              render={(node, i) => {
                const f = lay.nodes[i];
                const b = badges?.[flat.findIndex((x) => sameRef(x.ref, f.ref))];
                return <Block key={node.key} node={{ ...node, badge: b ?? null, badgeDelay: i * 90 }} />;
              }}
            />
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center text-caption text-textMuted">Pick a run to see it on the blocks</div>
        )}
      </div>
      {run && (
        <aside className="flex w-[380px] shrink-0 flex-col overflow-y-auto border-l border-borderDark bg-appBg">
          <div className="flex flex-col gap-1.5 border-b border-borderDark px-5 py-5">
            <span className="text-label font-medium text-textPrimary">{run.matches}</span>
            <span className="flex min-w-0 items-center gap-1.5 text-caption text-textMuted">
              <span className={cn("size-1.5 shrink-0 rounded-full", runDot(run))} />
              <span className="truncate">{run.status}</span>
            </span>
            <span className="text-caption text-textMuted tabular-nums">{run.started ?? startedLabel(run.at)}</span>
          </div>
          <div className="px-3 py-4">
            {run.result ? (
              <ResultList result={run.result} />
            ) : (
              <ul className="flex flex-col gap-1">
                {(run.log ?? flat.slice(1).map((): [string, "green"] => [`Did this for ${run.matches}`, "green"])).map(([text, tone], i) => (
                  <li key={i} className="flex items-center gap-2 text-caption text-textSecondary">
                    <span className={cn("size-1.5 shrink-0 rounded-full", DOT[tone])} />
                    {text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
