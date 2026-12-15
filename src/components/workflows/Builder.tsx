"use client";

// One workflow: the Editor (canvas, block panel, block library, test run), Runs and Settings tabs.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  CircleQuestionMark,
  Clock3,
  Ellipsis,
  FastForward,
  FlaskConical,
  Hand,
  LayoutGrid,
  Minus,
  MousePointer2,
  Network,
  Plus,
  Redo2,
  RotateCcw,
  RotateCcwClock,
  Search,
  Settings2,
  SquarePen,
  Trash2,
  Undo2,
  Workflow as WorkflowIcon,
  X,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, Tooltip, toast } from "@/components/overlay";
import { Hairline, People, QuickChat } from "@/components/shell/TopBar";
import { cn } from "@/components/ui";
import type { WfStep, Workflow } from "@/data/workflows";
import "@/components/documents/documents.css";
import { AddHere, AddTail, BranchLabel, Block, Edges, NODE_H, NODE_W } from "./canvas";
import { flatSteps, getStep, insertStep, layout, needsSetup, sameRef, setStep, toCanvasNode, type StepRef } from "./model";
import { AddStepPanel, NodePanel, OverviewPanel, TestRunPanel, type TestResult } from "./panels";
import { WfSwitch, fastForward } from "./parts";
import { RunsTab, startHandRun } from "./RunsTab";
import { SettingsTab } from "./SettingsTab";
import { NOW_MINUTES, clockLabel, createDraft, extrasOf, moveClock, removeWorkflow, updateExtras, updateWorkflow, useClock, useExtras, useWorkflows } from "./store";

type Tab = "editor" | "runs" | "settings";
type Aside = { kind: "overview" } | { kind: "node"; ref: StepRef } | { kind: "add"; insert: StepRef } | { kind: "test" };
type View = { s: number; tx: number; ty: number };

const ASIDE_W = 340;

/* ── Header ── */

function NavButton({ label, icon: Icon, onClick, disabled, close }: { label: string; icon: typeof X; onClick?: () => void; disabled?: boolean; close?: boolean }) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        onClick={onClick}
        className={
          close
            ? "mr-1 flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            : "flex size-7 items-center justify-center rounded-md border border-borderDark text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary disabled:pointer-events-none disabled:opacity-40"
        }
      >
        <Icon className="size-4" />
      </button>
    </Tooltip>
  );
}

export function WorkflowHeader({ title, prev, next }: { title: string; prev?: string | null; next?: string | null }) {
  const router = useRouter();
  return (
    <header className="relative box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between border-b border-borderDark bg-appBg px-2">
      <div className="flex min-w-0 items-center">
        <div aria-label="Record navigation" className="mr-2 hidden shrink-0 items-center gap-1 md:flex">
          <NavButton close label="Close workflow" icon={X} onClick={() => router.push("/workflows")} />
          <NavButton label="Previous workflow" icon={ChevronUp} disabled={!prev} onClick={() => prev && router.push(`/workflows/${prev}`)} />
          <NavButton label="Next workflow" icon={ChevronDown} disabled={!next} onClick={() => next && router.push(`/workflows/${next}`)} />
        </div>
        <nav aria-label="Breadcrumb" className="flex min-w-0 animate-fade flex-row items-center gap-2 px-1.5">
          <Network className="hidden size-4 shrink-0 text-textMuted md:inline" />
          <Link href="/workflows" className="hidden text-label leading-5 whitespace-nowrap text-textMuted transition-colors hover:text-textSecondary md:inline">
            Workflows
          </Link>
          <span className="hidden text-label leading-5 text-textMuted md:inline">/</span>
          <span className="truncate text-label leading-5 font-medium whitespace-nowrap text-textPrimary">{title}</span>
        </nav>
      </div>
      <div className="flex grow flex-row items-center justify-end gap-1.5 overflow-x-auto">
        <QuickChat />
        <Hairline />
        <People />
        <Hairline />
        <button
          type="button"
          aria-label="Help"
          title="Help"
          className="hidden size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg md:flex"
        >
          <CircleQuestionMark className="size-4 shrink-0 text-textMuted" />
        </button>
      </div>
    </header>
  );
}

/* ── Bottom toolbar ── */

const TB_ICON = "flex size-control-lg shrink-0 items-center justify-center rounded-lg border transition-colors disabled:pointer-events-none disabled:opacity-40";
const TB_OFF = "border-transparent text-textSecondary hover:bg-panelBg";
const TB_ON = "border-brand bg-brand text-brandFg";
const TB_DIV = "mx-1 h-5 w-hairline bg-borderDark";

function Toolbar({
  zoom,
  onZoom,
  tool,
  setTool,
  onAdd,
  onTidy,
  testing,
  onTest,
  clock,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: {
  zoom: number;
  onZoom: (z: "in" | "out" | "fit" | number) => void;
  tool: "hand" | "select";
  setTool: (t: "hand" | "select") => void;
  onAdd: () => void;
  onTidy: () => void;
  testing: boolean;
  onTest: () => void;
  clock: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}) {
  const pct = `${Math.round(zoom * 100)}%`;
  const moved = clock !== NOW_MINUTES;
  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-borderDark bg-appBg p-1.5 shadow-lg">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Zoom, ${pct}`}
            className="flex h-control-lg shrink-0 items-center gap-1.5 rounded-lg border border-borderDark bg-appBg px-2.5 text-label text-textPrimary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
          >
            <Search className="size-4 text-textMuted" />
            <span className="w-10 text-left tabular-nums">{pct}</span>
            <ChevronDown className="size-4 text-textMuted" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" sideOffset={7} className="w-52">
          <DropdownMenuItem icon={<Plus />} shortcut="⌘+" onSelect={() => onZoom("in")}>
            Zoom in
          </DropdownMenuItem>
          <DropdownMenuItem icon={<Minus />} shortcut="⌘−" onSelect={() => onZoom("out")}>
            Zoom out
          </DropdownMenuItem>
          <DropdownMenuItem icon={<Search />} shortcut="⌘0" onSelect={() => onZoom("fit")}>
            Zoom to fit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {[0.5, 1, 1.5].map((z) => (
            <DropdownMenuItem key={z} icon={<span className="size-4" />} onSelect={() => onZoom(z)}>
              {z * 100}%
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" aria-pressed={tool === "hand"} aria-label="Hand" aria-keyshortcuts="H" title="Hand · H" onClick={() => setTool("hand")} className={cn(TB_ICON, tool === "hand" ? TB_ON : TB_OFF)}>
        <Hand className="size-4" />
      </button>
      <button type="button" aria-pressed={tool === "select"} aria-label="Select" aria-keyshortcuts="V" title="Select · V" onClick={() => setTool("select")} className={cn(TB_ICON, tool === "select" ? TB_ON : TB_OFF)}>
        <MousePointer2 className="size-4" />
      </button>
      <span className={TB_DIV} />
      <button type="button" onClick={onAdd} className="flex h-control-lg items-center gap-1.5 rounded-lg px-2.5 text-label whitespace-nowrap text-textPrimary transition-colors hover:bg-panelBg">
        <Plus className="size-4 text-textMuted" />
        Add block
        <kbd className="ml-0.5 rounded bg-kbdBg px-1 font-sans text-micro text-textMuted">B</kbd>
      </button>
      <button type="button" aria-label="Tidy up" title="Tidy up" onClick={onTidy} className={cn(TB_ICON, TB_OFF)}>
        <LayoutGrid className="size-4" />
      </button>
      <button
        type="button"
        aria-pressed={testing}
        onClick={onTest}
        className={cn(
          "flex h-control-lg items-center gap-1.5 rounded-lg px-2.5 text-label whitespace-nowrap transition-colors hover:bg-panelBg disabled:pointer-events-none disabled:opacity-40",
          testing ? "bg-panelBg text-textPrimary" : "text-textPrimary",
        )}
      >
        <FlaskConical className="size-4 text-textMuted" />
        Test run
      </button>
      <span className={TB_DIV} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Demo clock, ${clockLabel(clock, true)}`}
            title="Demo clock"
            className="flex h-control-lg shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-label whitespace-nowrap text-textSecondary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
          >
            <Clock3 className="size-4 text-textMuted" />
            <span className="tabular-nums">{clockLabel(clock)}</span>
            <ChevronDown className="size-3.5 text-textMuted" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="center" sideOffset={7} className="w-60">
          <DropdownMenuLabel>Demo clock</DropdownMenuLabel>
          <p className="px-2 pb-1.5 text-caption leading-4 text-textMuted">Move time forward to finish waits and fire schedules and date triggers.</p>
          <DropdownMenuItem icon={<FastForward />} onSelect={() => fastForward(60)}>
            Fast-forward 1 hour
          </DropdownMenuItem>
          <DropdownMenuItem icon={<FastForward />} onSelect={() => fastForward(1440)}>
            Fast-forward 1 day
          </DropdownMenuItem>
          <DropdownMenuItem icon={<FastForward />} onSelect={() => fastForward(10080)}>
            Fast-forward 1 week
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem icon={<RotateCcw />} disabled={!moved} onSelect={() => moveClock(null)}>
            Back to now
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span className={TB_DIV} />
      <button type="button" aria-label="Undo" aria-keyshortcuts="⌘Z" title="Undo · ⌘Z" disabled={!canUndo} onClick={onUndo} className={cn(TB_ICON, TB_OFF)}>
        <Undo2 className="size-4" />
      </button>
      <button type="button" aria-label="Redo" aria-keyshortcuts="⇧⌘Z" title="Redo · ⇧⌘Z" disabled={!canRedo} onClick={onRedo} className={cn(TB_ICON, TB_OFF)}>
        <Redo2 className="size-4" />
      </button>
    </div>
  );
}

/* ── Builder ── */

const TAB_CLS = "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors";

export function WorkflowBuilder({ id }: { id: string }) {
  const router = useRouter();
  const all = useWorkflows();
  const index = all.findIndex((w) => w.id === id);
  const wf = all[index];
  if (!wf) return <WorkflowHeader title="Workflow" />;
  return <BuilderInner key={wf.id} wf={wf} prev={all[index - 1]?.id ?? null} next={all[index + 1]?.id ?? null} onGone={() => router.push("/workflows")} />;
}

function BuilderInner({ wf, prev, next, onGone }: { wf: Workflow; prev: string | null; next: string | null; onGone: () => void }) {
  const router = useRouter();
  const extras = useExtras(wf.id) ?? extrasOf(wf.id);
  const clock = useClock();
  const published = extras.published ?? wf.steps;
  const [tab, setTab] = useState<Tab>("editor");
  const [steps, setSteps] = useState<WfStep[]>(published);
  const [history, setHistory] = useState<{ past: WfStep[][]; future: WfStep[][] }>({ past: [], future: [] });
  const [aside, setAside] = useState<Aside>({ kind: "overview" });
  const [asideW, setAsideW] = useState(ASIDE_W);
  const [name, setName] = useState(wf.name);
  const [desc, setDesc] = useState(wf.description);
  const [tool, setTool] = useState<"hand" | "select">("select");
  const [test, setTest] = useState<TestResult | null>(null);
  const dirty = wf.draft || steps !== published;

  const change = useCallback(
    (next: WfStep[]) => {
      setHistory((h) => ({ past: [...h.past, steps], future: [] }));
      setSteps(next);
      setTest(null);
    },
    [steps],
  );

  const problems = flatSteps(steps).filter((f) => needsSetup(f.step)).length;
  const runs = [...extras.runs, ...wf.runs];

  /* canvas view */
  const vpRef = useRef<HTMLDivElement>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const lay = useMemo(() => layout(steps, "x"), [steps]);
  const [view, setView] = useState<View | null>(null);

  const fit = useCallback((): View | null => {
    // Before the canvas is measured (server render, hydration), assume the 1920×931 layout's canvas.
    const { w, h } = vp.w ? vp : { w: 1366, h: wf.draft ? 749 : 789 };
    if (!w) return null;
    // Centre with the exact fit, then show the zoom rounded to 5% (never under 75% or over 100%).
    const X = lay.width - 160;
    const H = lay.height - 160;
    const s0 = Math.min(1, w / lay.width);
    if (s0 < 0.75) return { s: 0.75, tx: 36, ty: (h - H * 0.75) / 2 - 20 };
    return { s: Math.round(s0 * 20) / 20, tx: (w - X * s0) / 2, ty: (h - H * s0) / 2 - 20 };
  }, [vp, lay, wf.draft]);

  useEffect(() => {
    const el = vpRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVp({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [tab]);

  useEffect(() => {
    if (!view && vp.w) setView(fit());
  }, [vp, view, fit]);

  const v = view ?? fit() ?? { s: 1, tx: 0, ty: 0 };

  const zoomTo = (z: "in" | "out" | "fit" | number) => {
    if (z === "fit") return setView(fit());
    const cur = v.s;
    const s = typeof z === "number" ? z : Math.min(2, Math.max(0.25, Math.round((cur + (z === "in" ? 0.1 : -0.1)) * 100) / 100));
    const cx = vp.w / 2;
    const cy = vp.h / 2;
    setView({ s, tx: cx - ((cx - v.tx) / cur) * s, ty: cy - ((cy - v.ty) / cur) * s });
  };

  /** Centre the view on a block (after adding one, or selecting one that is out of view); `banner` when the 40px change banner is about to appear. */
  const pane = useRef<HTMLDivElement>(null);
  const centreOn = (x: number, y: number, banner = false) => {
    pane.current?.scrollTo(0, 0);
    setView({ s: v.s, tx: vp.w / 2 - (x + 132) * v.s, ty: (vp.h - (banner ? 40 : 0)) / 2 - (y + NODE_H / 2) * v.s - 40 });
  };

  /* panning */
  const drag = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button,[role=button]")) return;
    drag.current = { x: e.clientX, y: e.clientY, tx: v.tx, ty: v.ty };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    setView({ s: v.s, tx: d.tx + e.clientX - d.x, ty: d.ty + e.clientY - d.y });
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  const onWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      const s = Math.min(2, Math.max(0.25, v.s * (e.deltaY < 0 ? 1.1 : 0.9)));
      const r = vpRef.current!.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      setView({ s, tx: cx - ((cx - v.tx) / v.s) * s, ty: cy - ((cy - v.ty) / v.s) * s });
    } else setView({ s: v.s, tx: v.tx - e.deltaX, ty: v.ty - e.deltaY });
  };

  /* editing */
  const selected = aside.kind === "node" ? aside.ref : null;
  const openAdd = (insert: StepRef) => setAside({ kind: "add", insert });
  /** Select a block; one that is not fully in view is centred first. */
  const selectNode = (x: number, y: number, ref: StepRef) => {
    setAside({ kind: "node", ref });
    const left = v.tx + x * v.s;
    const top = v.ty + y * v.s;
    if (left < 0 || top < 0 || left + NODE_W * v.s > vp.w || top + NODE_H * v.s > vp.h) centreOn(x, y);
  };
  const addAfterSelected = () => openAdd(selected && selected.branch === undefined ? { main: selected.main + 1 } : { main: steps.length });

  const addBlock = (insert: StepRef, step: WfStep) => {
    change(insertStep(steps, insert, step));
    setAside({ kind: "node", ref: insert });
    if (insert.branch === undefined && insert.main === steps.length) {
      const l = layout(insertStep(steps, insert, step), "x");
      const n = l.nodes.find((f) => sameRef(f.ref, insert));
      if (n) centreOn(n.x, n.y, !dirty);
    }
  };

  const undo = () => {
    const last = history.past[history.past.length - 1];
    if (!last) return;
    setHistory({ past: history.past.slice(0, -1), future: [steps, ...history.future] });
    setSteps(last);
    setAside({ kind: "overview" });
  };
  const redo = () => {
    const [n, ...rest] = history.future;
    if (!n) return;
    setHistory({ past: [...history.past, steps], future: rest });
    setSteps(n);
  };

  const publish = () => {
    const versions = extras.versions.length ? extras.versions : wf.draft ? [] : [{ n: 1, meta: wf.version }];
    const v2 = { n: versions.length ? versions[0].n + 1 : 1, meta: `Jane Moore · ${clockLabel(clock).split(", ")[1]} · ${flatSteps(steps).length} steps` };
    updateExtras(wf.id, { published: steps, versions: [v2, ...versions] });
    if (wf.draft) updateWorkflow(wf.id, { draft: false, steps, on: true });
    setHistory({ past: [], future: [] });
    toast({ icon: <CircleCheck />, message: wf.draft ? "Workflow published" : "Changes published" });
  };

  const discard = () => {
    setSteps(published);
    setHistory({ past: [], future: [] });
    setAside({ kind: "overview" });
  };

  /* keyboard */
  useEffect(() => {
    if (tab !== "editor") return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,[contenteditable=true],[role=menu],[role=listbox]")) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && (e.key === "=" || e.key === "+")) {
        e.preventDefault();
        zoomTo("in");
      } else if (mod && e.key === "-") {
        e.preventDefault();
        zoomTo("out");
      } else if (mod && e.key === "0") {
        e.preventDefault();
        zoomTo("fit");
      } else if (!mod && e.key.toLowerCase() === "b") addAfterSelected();
      else if (!mod && e.key.toLowerCase() === "h") setTool("hand");
      else if (!mod && e.key.toLowerCase() === "v") setTool("select");
      else if (e.key === "Escape" && aside.kind !== "overview") setAside({ kind: "overview" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const toggleLive = (on: boolean) => {
    updateWorkflow(wf.id, { on });
    toast({ icon: <CircleCheck />, message: on ? "Workflow is live" : "Workflow paused" });
  };

  const duplicate = () => {
    const id = createDraft({ ...wf, name: `${wf.name} (copy)`, steps, runs: [], lastRun: "Never", on: false });
    toast({ icon: <CircleCheck />, message: "Workflow duplicated" });
    router.push(`/workflows/${id}`);
  };

  const remove = () => {
    removeWorkflow(wf.id);
    toast({ icon: <Trash2 />, message: `${wf.name} deleted` });
    onGone();
  };

  /* resize the side panel */
  const resize = (e: React.PointerEvent) => {
    const x0 = e.clientX;
    const w0 = asideW;
    const move = (ev: PointerEvent) => setAsideW(Math.min(560, Math.max(300, w0 + x0 - ev.clientX)));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const badges = test?.badges;

  return (
    <>
      <WorkflowHeader title={wf.draft ? name : wf.name} prev={prev} next={next} />
      <div data-dw="" className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-3 border-b border-borderDark bg-appBg px-2">
          <div role="tablist" aria-label="Workflow" className="flex min-w-0 items-center gap-2 overflow-x-auto">
            {(
              [
                ["editor", "Editor", WorkflowIcon],
                ["runs", "Runs", RotateCcwClock],
                ["settings", "Settings", Settings2],
              ] as const
            ).map(([k, label, Icon]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={cn(TAB_CLS, tab === k ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg")}
              >
                <Icon className="size-4 shrink-0 text-textMuted" />
                <span className="text-label leading-5">{label}</span>
                {k === "runs" && runs.length > 0 && <span className="text-caption text-textMuted tabular-nums">{runs.length}</span>}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!dirty}
              onClick={publish}
              className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              <Check className="size-4 shrink-0" />
              {wf.draft ? "Publish" : "Publish changes"}
            </button>
            <label
              title={wf.draft ? "Publish the workflow first" : undefined}
              className={cn("flex h-control items-center gap-2 px-1 text-label text-textSecondary", wf.draft && "opacity-50")}
            >
              Live
              <WfSwitch on={wf.on && !wf.draft} label="Live" onChange={wf.draft ? undefined : toggleLive} />
            </label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Workflow options"
                  className="flex size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg"
                >
                  <Ellipsis className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={6} className="w-56">
                <DropdownMenuItem icon={<SquarePen />} onSelect={duplicate}>
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem icon={<RotateCcw />} disabled={!dirty || !!wf.draft} onSelect={discard}>
                  Discard changes
                </DropdownMenuItem>
                <DropdownMenuItem icon={<RotateCcwClock />} onSelect={() => setTab("settings")}>
                  Versions
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem icon={<Trash2 />} destructive onSelect={remove}>
                  Close
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {(wf.draft || dirty) && (
          <div className="flex h-10 shrink-0 animate-fade-in items-center gap-2 border-b border-borderDark bg-sidebarBg px-4 text-caption text-textSecondary">
            <span className="size-1.5 rounded-full bg-brand" />
            {wf.draft ? "Draft. Publish it to save a version you can turn on." : "This workflow has changes that aren't live yet."}
            {problems > 0 && <span className="ml-1 text-red-500 dark:text-red-400">{problems} to fix</span>}
            <span className="ml-auto flex items-center gap-1">
              {!wf.draft && (
                <button type="button" onClick={discard} className="rounded-md px-2 py-1 transition-colors hover:bg-panelBg hover:text-textPrimary">
                  Discard
                </button>
              )}
            </span>
          </div>
        )}
        {tab === "editor" && (
          <div className="flex min-h-0 flex-1">
            <div ref={vpRef} className="relative min-w-0 flex-1">
              <div
                ref={pane}
                className={cn(
                  "absolute inset-0 overflow-hidden bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)]",
                  tool === "hand" ? "cursor-grab active:cursor-grabbing" : "cursor-default",
                )}
                style={{ backgroundSize: `${18 * v.s}px ${18 * v.s}px`, backgroundPosition: `${v.tx}px ${v.ty}px` }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onWheel={onWheel}
                onClick={(e) => {
                  if (e.target === e.currentTarget && aside.kind === "node") setAside({ kind: "overview" });
                }}
              >
                <div className="absolute top-0 left-0 origin-top-left" style={{ transform: `translate(${v.tx}px, ${v.ty}px) scale(${v.s})` }}>
                    <div className="relative" style={{ width: lay.width, height: lay.height }}>
                      <Edges edges={lay.edges} width={lay.width} height={lay.height} />
                      {lay.joins.map((j, i) => (
                        <AddHere key={i} x={j.x} y={j.y} onClick={() => openAdd(j.insert)} />
                      ))}
                      <div className="contents" />
                      {lay.labels.map((l, i) => (
                        <BranchLabel key={i} label={l} />
                      ))}
                      {lay.nodes.map((f, i) => {
                        const problem = !!needsSetup(f.step);
                        const node = toCanvasNode(f, i, problem);
                        const b = badges?.[flatSteps(steps).findIndex((x) => sameRef(x.ref, f.ref))];
                        return (
                          <Block
                            key={node.key}
                            node={{ ...node, badge: b ?? null, badgeDelay: i * 90 }}
                            problem={problem}
                            selected={sameRef(selected, f.ref)}
                            onClick={() => selectNode(f.x, f.y, f.ref)}
                          />
                        );
                      })}
                      {lay.tails.map((t, i) => (
                        <AddTail key={i} x={t.x} y={t.y} onClick={() => openAdd(t.insert)} />
                      ))}
                    </div>
                  </div>
              </div>
              <Toolbar
                zoom={v.s}
                onZoom={zoomTo}
                tool={tool}
                setTool={setTool}
                onAdd={addAfterSelected}
                onTidy={() => setView(fit())}
                testing={aside.kind === "test"}
                onTest={() => setAside(aside.kind === "test" ? { kind: "overview" } : { kind: "test" })}
                clock={clock}
                canUndo={history.past.length > 0}
                canRedo={history.future.length > 0}
                onUndo={undo}
                onRedo={redo}
              />
            </div>
            <aside className="relative flex shrink-0 flex-col border-l border-borderDark bg-appBg" style={{ width: asideW }}>
              <div
                aria-hidden
                title="Drag to resize · double-click to reset"
                onPointerDown={resize}
                onDoubleClick={() => setAsideW(ASIDE_W)}
                className="group/edge absolute top-0 -left-1 z-20 flex h-full w-2 cursor-ew-resize justify-center"
              >
                <span className="h-full w-px transition-colors group-hover/edge:bg-textMuted/50" />
              </div>
              <div key={aside.kind === "node" ? `node-${aside.ref.main}-${aside.ref.branch}-${aside.ref.at}` : aside.kind} className="flex min-h-0 flex-1 animate-fade flex-col">
                {aside.kind === "overview" && (
                  <OverviewPanel
                    name={name}
                    desc={desc}
                    onName={setName}
                    onNameCommit={() => updateWorkflow(wf.id, { name: name.trim() || wf.name })}
                    onDesc={setDesc}
                    onDescCommit={() => updateWorkflow(wf.id, { description: desc })}
                    steps={steps}
                    onPick={(ref) => setAside({ kind: "node", ref })}
                  />
                )}
                {aside.kind === "node" && getStep(steps, aside.ref) && (
                  <NodePanel
                    step={getStep(steps, aside.ref)!}
                    onBack={() => setAside({ kind: "overview" })}
                    onChange={(s) => change(setStep(steps, aside.ref, s))}
                    onDirty={() => setSteps((cur) => [...cur])}
                    onDuplicate={() => {
                      const s = getStep(steps, aside.ref)!;
                      const at = aside.ref.branch === undefined ? { main: aside.ref.main + 1 } : { ...aside.ref, at: (aside.ref.at ?? 0) + 1 };
                      change(insertStep(steps, at, { ...s }));
                      setAside({ kind: "node", ref: at });
                    }}
                    onDelete={() => {
                      change(setStep(steps, aside.ref, null));
                      setAside({ kind: "overview" });
                    }}
                  />
                )}
                {aside.kind === "add" && <AddStepPanel onClose={() => setAside({ kind: "overview" })} onPick={(s) => addBlock(aside.insert, s)} />}
                {aside.kind === "test" && (
                  <TestRunPanel
                    wf={wf}
                    steps={steps}
                    result={test}
                    onRun={setTest}
                    onClose={() => {
                      setAside({ kind: "overview" });
                      setTest(null);
                    }}
                    onShow={(ref) => setAside({ kind: "node", ref })}
                    onRunReal={() => startHandRun(wf, steps, clock)}
                  />
                )}
              </div>
            </aside>
          </div>
        )}
        {tab === "runs" && <RunsTab wf={wf} steps={published} runs={runs} />}
        {tab === "settings" && <SettingsTab wf={wf} desc={desc} setDesc={setDesc} versions={extras.versions} />}
      </div>
    </>
  );
}
