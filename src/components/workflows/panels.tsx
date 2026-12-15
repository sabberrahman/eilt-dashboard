"use client";

// The builder's side panel: workflow overview with checklist, a block's configuration, the block library
// and the test run.
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, CircleAlert, Copy, Ellipsis, FlaskConical, Info, Play, Search, Trash2, TriangleAlert, X } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";
import { cn } from "@/components/ui";
import type { WfStep, Workflow } from "@/data/workflows";
import { STEP_LIBRARY } from "@/data/workflows-library";
import { WORKFLOW_TESTS, type WfTestItem } from "@/data/workflows-tests";
import { ContinueOnError, Field, FieldSelect } from "./fields";
import { ToneTile } from "./icons";
import { flatSteps, needsSetup, newBlock, type StepRef } from "./model";

const BACK =
  "-ml-1.5 flex size-7 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary";

/* ── Overview ── */

export function OverviewPanel({
  name,
  desc,
  onName,
  onNameCommit,
  onDesc,
  onDescCommit,
  steps,
  onPick,
}: {
  name: string;
  desc: string;
  onName: (v: string) => void;
  onNameCommit: () => void;
  onDesc: (v: string) => void;
  onDescCommit: () => void;
  steps: WfStep[];
  onPick: (r: StepRef) => void;
}) {
  const flat = flatSteps(steps);
  const problems = flat.filter((f) => needsSetup(f.step)).length;
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-4 pb-6">
      <input
        aria-label="Workflow name"
        value={name}
        onChange={(e) => onName(e.target.value)}
        onBlur={onNameCommit}
        className="w-full bg-transparent text-title font-medium text-textPrimary outline-none"
      />
      <textarea
        aria-label="Description"
        rows={2}
        placeholder="Add a description…"
        value={desc}
        onChange={(e) => onDesc(e.target.value)}
        onBlur={onDescCommit}
        className="mt-2.5 w-full resize-none bg-transparent text-label leading-5 text-textSecondary outline-none placeholder:text-textMuted"
      />
      <section className="mt-4 flex flex-col gap-2 border-t border-borderDark pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-label font-medium text-textPrimary">Checklist</h3>
          {problems ? (
            <span className="text-caption text-red-500 dark:text-red-400">{problems} to fix</span>
          ) : (
            <span className="text-caption text-textMuted">Ready to publish</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          {flat.map((f, i) => {
            const problem = needsSetup(f.step);
            return (
              <button
                key={i}
                type="button"
                onClick={() => onPick(f.ref)}
                className="flex items-center gap-2.5 rounded-lg border border-borderDark bg-appBg px-2.5 py-2 text-left transition-colors hover:bg-sidebarBg"
              >
                <ToneTile tone={f.step.tone} icon={f.step.icon} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label text-textPrimary">{f.step.title}</span>
                  {problem && <span className="truncate text-caption text-red-500 dark:text-red-400">{problem}</span>}
                </span>
                {problem ? (
                  <CircleAlert className="size-4 shrink-0 text-red-500 dark:text-red-400" />
                ) : (
                  <Check className="size-4 shrink-0 text-textMuted" />
                )}
              </button>
            );
          })}
        </div>
      </section>
      <section className="mt-6 flex flex-col gap-3">
        <p className="text-label leading-6 text-textSecondary">
          Click a block to set it up, or a <span className="text-textPrimary">+</span> to add a step there. Press{" "}
          <kbd className="rounded bg-kbdBg px-1 text-caption">B</kbd> to add a block after the selected one.
        </p>
        <div role="note" className="flex gap-2.5 rounded-lg border border-borderDark bg-sidebarBg px-3 py-3">
          <Info className="mt-0.5 size-4 shrink-0 text-textMuted" />
          <p className="text-label leading-5 text-textSecondary">Changes stay in a draft until you publish them. The Live switch turns the published version on or off.</p>
        </div>
      </section>
    </div>
  );
}

/* ── One block ── */

export function NodePanel({
  step,
  onBack,
  onChange,
  onDirty,
  onDuplicate,
  onDelete,
}: {
  step: WfStep;
  onBack: () => void;
  onChange: (s: WfStep) => void;
  onDirty: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const [desc, setDesc] = useState(step.description ?? "");
  const [cont, setCont] = useState(false);
  const trigger = step.label === "When";
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-start gap-2 px-4 pt-3.5 pb-3">
        <button type="button" aria-label="Back to the workflow" onClick={onBack} className={BACK}>
          <ArrowLeft className="size-4" />
        </button>
        <ToneTile tone={step.tone} icon={step.icon} lg />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-label leading-5 font-medium text-textPrimary">{step.title}</span>
          <span className="truncate text-caption text-textMuted">{step.category}</span>
        </div>
        {!trigger && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Block options"
                className="flex size-7 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg"
              >
                <Ellipsis className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem icon={<Copy />} onSelect={onDuplicate}>
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem icon={<TriangleAlert />}>Add error path</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<Trash2 />} destructive onSelect={onDelete}>
                Delete block
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-6">
        <input
          aria-label="Description"
          placeholder="Add a description…"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="-mt-1 w-full bg-transparent text-label text-textSecondary outline-none placeholder:text-textMuted"
        />
        {step.note && (
          <p className="flex gap-2 rounded-lg bg-sidebarBg px-3 py-2.5 text-caption leading-5 text-textSecondary">
            <Info className="mt-0.5 size-3.5 shrink-0 text-textMuted" />
            {step.note}
          </p>
        )}
        {step.fields.length > 0 && (
          <section className="flex flex-col gap-4">
            <h3 className="text-label font-medium text-textPrimary">Configuration</h3>
            {step.fields.map((f, i) => (
              <Field
                key={`${f.label}-${i}`}
                field={f}
                dirty={onDirty}
                onChange={(nf) => onChange({ ...step, fields: step.fields.map((x, j) => (j === i ? nf : x)) })}
              />
            ))}
          </section>
        )}
        {step.errors && <ContinueOnError on={cont} onChange={setCont} />}
      </div>
    </div>
  );
}

/* ── Block library ── */

export function AddStepPanel({ onClose, onPick }: { onClose: () => void; onPick: (s: WfStep) => void }) {
  const [q, setQ] = useState("");
  const groups = STEP_LIBRARY.map((g) => ({
    ...g,
    items: g.items.filter((b) => !q || `${b.title} ${b.desc}`.toLowerCase().includes(q.toLowerCase())),
  })).filter((g) => g.items.length);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 px-4 pt-3.5 pb-2">
        <button type="button" aria-label="Close the block library" onClick={onClose} className={BACK}>
          <ArrowLeft className="size-4" />
        </button>
        <span className="text-label font-medium text-textPrimary">Add a step</span>
      </div>
      <label className="mx-4 mb-2 flex h-control-lg shrink-0 items-center gap-2 rounded-md border border-borderDark bg-sidebarBg px-2.5 focus-within:border-textMuted">
        <Search className="size-3.5 shrink-0 text-textMuted" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search steps"
          aria-label="Search blocks"
          className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
        />
      </label>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
        {groups.map((g) => (
          <section key={g.group} className="flex flex-col pt-2">
            <h4 className="px-2 pb-1 text-caption text-textMuted">{g.group}</h4>
            {g.items.map((b) => (
              <button
                key={b.title}
                type="button"
                onClick={() => onPick(newBlock(b))}
                className="group flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-panelBg focus-visible:bg-panelBg focus-visible:outline-none"
              >
                <ToneTile tone={b.tone} icon={b.icon} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label leading-6 text-textPrimary">{b.title}</span>
                  <span className="grid grid-rows-[0fr] text-caption leading-4 text-textMuted opacity-0 transition-[grid-template-rows,opacity] duration-(--motion-base) ease-smooth group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100">
                    <span className="overflow-hidden">{b.desc}</span>
                  </span>
                </span>
              </button>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

/* ── Test run ── */

/** Status dot colours (spelled out so the class names are generated). */
const DOT: Record<string, string> = {
  "green-500": "bg-green-500",
  "sky-500": "bg-sky-500",
  "red-500": "bg-red-500",
  "amber-500": "bg-amber-500",
  "textMuted/60": "bg-textMuted/60",
};
export const dotCls = (d?: string | null) => (d ? DOT[d] ?? "bg-textMuted/60" : undefined);

export type TestResult = {
  head: string;
  headDot: string | null;
  items: (WfTestItem & { step: WfStep; ref: StepRef })[];
  badges: ({ text: string; dot?: string } | null)[];
};

/** Result for a block that no sample covers: it would simply do its job. */
function genericResult(wf: Workflow, steps: WfStep[]): TestResult {
  const flat = flatSteps(steps);
  return {
    head: "Done · Test run",
    headDot: "green-500",
    items: flat.slice(1).map((f) => ({
      label: f.step.label,
      status: f.step.tone === "amber" ? "Done" : "Would do",
      dot: f.step.tone === "amber" ? "green-500" : "sky-500",
      text: f.step.tone === "amber" ? "Condition met, carried on" : `Would ${f.step.title.toLowerCase()}${f.step.detail ? `: “${f.step.detail}”` : ""}`,
      links: [],
      step: f.step,
      ref: f.ref,
    })),
    badges: flat.map((f, i) => (i === 0 || f.step.tone === "amber" ? { text: "Done", dot: dotCls("green-500") } : { text: "Would do", dot: dotCls("sky-500") })),
  };
  void wf;
}

export function runTest(wf: Workflow, steps: WfStep[], edited: boolean): TestResult {
  const t = WORKFLOW_TESTS[wf.id];
  if (!t || edited) return genericResult(wf, steps);
  const flat = flatSteps(steps);
  let k = 1;
  const items = t.items.map((it) => {
    while (k < flat.length && flat[k].step.label !== it.label) k++;
    const f = flat[Math.min(k, flat.length - 1)];
    k++;
    return { ...it, step: f.step, ref: f.ref };
  });
  return {
    head: t.head,
    headDot: t.headDot,
    items,
    badges: t.badges.map((b) => (b ? { text: b[0], dot: dotCls(b[1]) } : null)),
  };
}

function ResultItem({ it, i, open, onToggle, onShow }: { it: TestResult["items"][number]; i: number; open: boolean; onToggle: () => void; onShow: () => void }) {
  return (
    <li className="relative flex animate-[nw-rise_320ms_var(--ease-smooth)_both] items-start gap-2.5 rounded-lg px-2 py-2 transition-colors" style={{ animationDelay: `${i * 60}ms` }}>
      <button type="button" aria-label={`Show ${it.label} on the canvas`} onClick={onShow} className="shrink-0">
        <ToneTile tone={it.step.tone} icon={it.step.icon} />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start gap-2">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex items-center gap-1.5 text-caption text-textMuted">
              {it.dot && <span className={cn("size-1.5 rounded-full", dotCls(it.dot))} />}
              {it.label} · {it.status}
            </span>
            <span className="text-label leading-5 text-textPrimary">{it.text}</span>
          </span>
          {it.details && (
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? "Hide details" : "Show details"}
              onClick={onToggle}
              className="flex size-6 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <ChevronDown className={cn("size-3.5 transition-transform duration-(--motion-base)", open && "rotate-180")} />
            </button>
          )}
        </div>
        {it.links.length > 0 && (
          <span className="flex flex-wrap gap-x-3 gap-y-1">
            {it.links.map(([text, href]) => (
              <Link key={text} href={href} className="text-caption text-textSecondary underline decoration-textMuted/40 underline-offset-2 hover:text-textPrimary">
                {text}
              </Link>
            ))}
          </span>
        )}
        {open && it.details && (
          <div className="flex animate-fade-in flex-col gap-3 rounded-lg border border-borderDark bg-sidebarBg p-3">
            {it.details.map((d) => (
              <div key={d.title} className="flex flex-col gap-1">
                <span className="text-tiny font-medium tracking-[0.04em] text-textMuted uppercase">{d.title}</span>
                {d.pre !== undefined ? (
                  <pre className="max-h-48 overflow-auto rounded-md border border-borderDark bg-appBg px-2.5 py-2 font-mono text-tiny leading-4 whitespace-pre-wrap text-textSecondary">{d.pre}</pre>
                ) : (
                  <dl className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-x-3 gap-y-1 text-caption leading-4">
                    {d.rows.map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="truncate text-textMuted">{k}</dt>
                        <dd className="break-words whitespace-pre-line text-textSecondary">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}

/** "What would happen" list, shared with runs started by hand. */
export function ResultList({
  result,
  title,
  onShow,
  footer,
}: {
  result: TestResult;
  title?: string;
  onShow?: (r: StepRef) => void;
  footer?: React.ReactNode;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const list = (
    <ol className="flex flex-col">
      {result.items.map((it, i) => (
        <ResultItem key={i} it={it} i={i} open={open === i} onToggle={() => setOpen(open === i ? null : i)} onShow={() => onShow?.(it.ref)} />
      ))}
    </ol>
  );
  if (!title) return list;
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-label font-medium text-textPrimary">{title}</h3>
        <span className="flex min-w-0 items-center gap-1.5 text-caption text-textMuted">
          {result.headDot && <span className={cn("size-1.5 shrink-0 rounded-full", dotCls(result.headDot))} />}
          <span className="truncate">{result.head}</span>
        </span>
      </div>
      {list}
      {footer}
    </section>
  );
}

export function TestRunPanel({
  wf,
  steps,
  result,
  onRun,
  onClose,
  onShow,
  onRunReal,
}: {
  wf: Workflow;
  steps: WfStep[];
  result: TestResult | null;
  onRun: (r: TestResult) => void;
  onClose: () => void;
  onShow: (r: StepRef) => void;
  onRunReal: () => void;
}) {
  const t = WORKFLOW_TESTS[wf.id];
  const [record, setRecord] = useState(t?.record ?? "");
  const edited = steps !== (wf.steps as WfStep[]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 px-4 pt-3.5 pb-2">
        <FlaskConical className="size-4 text-textMuted" />
        <span className="flex-1 text-label font-medium text-textPrimary">Test run</span>
        <button
          type="button"
          aria-label="Close the test run"
          onClick={onClose}
          className="-mr-1.5 flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-6">
        <p className="text-caption leading-5 text-textMuted">Runs this draft on a record you choose. Nothing changes and waits are skipped: each step says what it would do.</p>
        {!t?.label && <p className="text-caption text-textMuted">This trigger has no record: the test runs once, as the schedule would.</p>}
        {t?.label && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-caption text-textSecondary">{t.label}</span>
            </div>
            <FieldSelect ariaLabel={t.label} value={record} options={[record]} onChange={setRecord} />
          </div>
        )}
        <button
          type="button"
          onClick={() => onRun(runTest(wf, steps, edited))}
          className="flex h-control-lg w-full shrink-0 flex-row items-center justify-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
        >
          <Play className="size-4 shrink-0" />
          {result ? "Test again" : "Run test"}
        </button>
        {result && (
          <ResultList
            key={JSON.stringify(result.badges)}
            result={result}
            title="What would happen"
            onShow={onShow}
            footer={
              <div className="mt-2 flex flex-col gap-1.5 border-t border-borderDark pt-4">
                <button
                  type="button"
                  onClick={onRunReal}
                  className="flex h-control-lg items-center justify-center gap-1.5 rounded-md border border-borderDark bg-appBg text-label text-textPrimary shadow-xs transition-colors hover:bg-panelBg disabled:pointer-events-none disabled:opacity-50"
                >
                  <Play className="size-3.5 text-textMuted" />
                  Run for real
                </button>
              </div>
            }
          />
        )}
      </div>
    </div>
  );
}
