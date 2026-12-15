"use client";

// The workflow canvas: 264×88 blocks joined by arrows, laid out left to right (editor) or top to bottom
// (runs, template previews), with "+" buttons on the joins and a dotted background that pans and zooms.
import { useId, useLayoutEffect, useRef, useState } from "react";
import { Plus, TriangleAlert, Zap } from "lucide-react";
import { cn } from "@/components/ui";
import type { WfTone } from "@/data/workflows";
import { StepChip } from "./icons";

export const NODE_W = 264;
export const NODE_H = 88;
/** Distance between block origins: 360 across, 160 down. */
export const STEP_X = 360;
export const STEP_Y = 160;

export type CanvasNode = {
  key: string;
  x: number;
  y: number;
  label: string;
  aria: string;
  trigger?: boolean;
  icon: string;
  tone: WfTone;
  detail: string;
  /** Detail shown muted (an empty block: "Add a description…"). */
  muted?: boolean;
  /** Run / test status pill at the top right. */
  badge?: { text: string; dot?: string } | null;
  badgeDelay?: number;
};

export type CanvasEdge = { d: string; arrow: boolean; error?: boolean; dashed?: boolean };
export type CanvasLabel = { text: string; x: number; y: number };

/** Straight layout for a list of blocks plus the dashed "Add a step" button after them. */
export function lineLayout(count: number, dir: "x" | "y") {
  const pos = (i: number) => (dir === "x" ? { x: i * STEP_X, y: 0 } : { x: 0, y: i * STEP_Y });
  const edges: CanvasEdge[] = [];
  for (let i = 0; i < count; i++) {
    const last = i === count - 1;
    if (dir === "x") edges.push({ d: `M${NODE_W + i * STEP_X},44 L${(i + 1) * STEP_X},44`, arrow: !last });
    else edges.push({ d: `M132,${NODE_H + i * STEP_Y} L132,${(i + 1) * STEP_Y}`, arrow: !last });
  }
  const add = dir === "x" ? { x: count * STEP_X, y: 30 } : { x: 118, y: count * STEP_Y };
  /** Midpoints of the joins between blocks, where "Add a step here" sits. */
  const joins = Array.from({ length: Math.max(0, count - 1) }, (_, i) =>
    dir === "x" ? { x: NODE_W + i * STEP_X + 56, y: 44 } : { x: 132, y: NODE_H + i * STEP_Y + 36 },
  );
  const width = dir === "x" ? count * STEP_X + 28 + 160 : 424;
  const height = dir === "x" ? 248 : count * STEP_Y + 28 + 160;
  return { pos, edges, add, joins, width, height };
}

export function Block({
  node,
  selected,
  onClick,
  dim,
  problem,
}: {
  node: CanvasNode;
  selected?: boolean;
  onClick?: () => void;
  dim?: boolean;
  /** Needs setting up: red outline and a warning in the header. */
  problem?: boolean;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={!!selected}
      aria-label={node.trigger ? `Trigger: ${node.aria}` : node.aria}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={cn(
        "absolute flex cursor-pointer touch-none flex-col rounded-xl border bg-panelBg p-1 transition-[box-shadow,border-color,opacity] duration-(--motion-fast) select-none hover:shadow-md focus-visible:outline-none dark:bg-white/4 animate-[nw-rise_320ms_var(--ease-smooth)_both]",
        selected
          ? "border-brand ring-2 ring-brand/20"
          : problem
            ? "border-red-400/70 dark:border-red-400/50"
            : "border-transparent focus-visible:border-textMuted",
        dim && "opacity-50",
      )}
      style={{ left: node.x, top: node.y, width: NODE_W, height: NODE_H }}
    >
      {node.badge && (
        <span
          className="absolute -top-2.5 right-2.5 z-[1] flex h-5 animate-[nw-rise_320ms_var(--ease-smooth)_both] items-center gap-1 rounded-full border border-borderDark bg-appBg px-2 text-micro leading-none text-textSecondary shadow-xs"
          style={{ animationDelay: `${node.badgeDelay ?? 0}ms` }}
        >
          {node.badge.dot && <span className={cn("size-1.5 rounded-full", node.badge.dot)} />}
          {node.badge.text}
        </span>
      )}
      <span className="flex h-8 shrink-0 items-center gap-2 px-2.5">
        <span className="min-w-0 flex-1 truncate text-label font-medium text-textPrimary">{node.label}</span>
        {problem && <TriangleAlert className="size-3.5 shrink-0 text-red-500 dark:text-red-400" />}
        {node.trigger && (
          <span className="inline-flex h-5 items-center gap-1 rounded-md border border-borderDark bg-appBg px-1.5 text-caption leading-none text-textMuted">
            <Zap className="size-3" />
            Trigger
          </span>
        )}
      </span>
      <span className="flex min-h-0 flex-1 items-center gap-2.5 rounded-lg border border-borderDark bg-card px-3 shadow-xs">
        <StepChip tone={node.tone} icon={node.icon} variant="canvas" />
        <span className={cn("min-w-0 flex-1 truncate text-label leading-5", node.muted ? "text-textMuted" : "text-textPrimary")}>{node.detail}</span>
      </span>
    </div>
  );
}

export function Edges({ edges, width, height }: { edges: CanvasEdge[]; width: number; height: number }) {
  const id = useId();
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 overflow-visible" width={width} height={height}>
      <defs>
        <marker id={`${id}-default`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M1,1 L9,5 L1,9 Z" className="fill-textMuted" />
        </marker>
        <marker id={`${id}-error`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M1,1 L9,5 L1,9 Z" className="fill-current text-red-500 dark:text-red-400" />
        </marker>
      </defs>
      {edges.map((e, i) => (
        <path
          key={i}
          d={e.d}
          fill="none"
          strokeWidth={1.5}
          strokeDasharray={e.dashed ? "4 4" : undefined}
          markerEnd={e.arrow ? `url(#${id}-${e.error ? "error" : "default"})` : undefined}
          className={cn(
            "chart-draw transition-opacity duration-(--motion-enter)",
            e.error ? "stroke-red-500/70 dark:stroke-red-400/70" : "stroke-textMuted/70",
          )}
        />
      ))}
    </svg>
  );
}

export function BranchLabel({ label }: { label: CanvasLabel }) {
  return (
    <span
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-borderDark bg-appBg px-1.5 text-micro leading-4 whitespace-nowrap text-textSecondary"
      style={{ left: label.x, top: label.y }}
    >
      {label.text}
    </span>
  );
}

export function AddHere({ x, y, onClick }: { x: number; y: number; onClick: () => void }) {
  return (
    <div className="contents">
      <button
        type="button"
        aria-label="Add a step here"
        title="Add a step here"
        onClick={onClick}
        className="absolute flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-borderDark bg-appBg text-textMuted opacity-0 shadow-xs transition-[opacity,background-color,color] duration-(--motion-fast) hover:bg-brand hover:text-brandFg focus-visible:opacity-100 [div:hover>&]:opacity-100"
        style={{ left: x, top: y }}
      >
        <Plus className="size-3" />
      </button>
    </div>
  );
}

export function AddTail({ x, y, onClick, inert }: { x: number; y: number; onClick?: () => void; inert?: boolean }) {
  const cls =
    "absolute flex items-center justify-center rounded-full border border-dashed border-textMuted/50 bg-appBg text-textMuted";
  if (inert)
    return (
      <span aria-hidden className={cls} style={{ left: x, top: y, width: 28, height: 28 }}>
        <Plus className="size-3.5" />
      </span>
    );
  return (
    <button
      type="button"
      aria-label="Add a step"
      title="Add a step"
      onClick={onClick}
      className={cn(cls, "transition-colors duration-(--motion-fast) hover:border-brand hover:bg-brand hover:text-brandFg")}
      style={{ left: x, top: y, width: 28, height: 28 }}
    >
      <Plus className="size-3.5" />
    </button>
  );
}

/** Dotted page that scrolls a top-to-bottom flow (Runs tab, template preview). */
export function VerticalFlow({
  nodes,
  edges,
  labels = [],
  width,
  height,
  tails = [],
  onPick,
  selected,
  render,
  onTail,
}: {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  labels?: CanvasLabel[];
  width: number;
  height: number;
  tails?: { x: number; y: number }[];
  onPick?: (i: number) => void;
  selected?: number | null;
  /** Custom block (Runs tab: status badges). */
  render?: (n: CanvasNode, i: number) => React.ReactNode;
  /** Makes the tails real "Add a step" buttons. */
  onTail?: () => void;
}) {
  // Shrinks to fit the scroll box's width (wide branching flows), never grows past 100%.
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  useLayoutEffect(() => {
    const box = ref.current?.parentElement;
    if (!box) return;
    const fit = () => setS(Math.min(1, (box.clientWidth - 48) / width));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} className="relative mx-auto" style={{ width: width * s + 48, height: height * s + 48 }}>
      <div className="absolute top-8 left-6 origin-top-left" style={{ transform: `scale(${s})` }}>
        <div className="relative" style={{ width, height }}>
          <Edges edges={edges} width={width} height={height} />
          {labels.map((l, i) => (
            <BranchLabel key={i} label={l} />
          ))}
          {nodes.map((n, i) =>
            render ? render(n, i) : <Block key={n.key} node={n} selected={selected === i} onClick={() => onPick?.(i)} />,
          )}
          {tails.map((t, i) => (
            <AddTail key={i} inert={!onTail} onClick={onTail} x={t.x} y={t.y} />
          ))}
        </div>
      </div>
    </div>
  );
}
