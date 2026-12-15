// Layout and block helpers for the builder: where each block sits, the arrows between them, the "+" joins,
// and new blocks made from the block library.
import { WORKFLOWS, type WfField, type WfStep, type WfTone } from "@/data/workflows";
import type { WfBlock } from "@/data/workflows-library";
import { NODE_H, NODE_W, STEP_X, STEP_Y, type CanvasEdge, type CanvasLabel, type CanvasNode } from "./canvas";

/** A block somewhere on the canvas: index path into the main line ([i]) or a branch ([i, b, j]). */
export type StepRef = { main: number; branch?: number; at?: number };

export type FlatStep = { ref: StepRef; step: WfStep; x: number; y: number };

export type Layout = {
  nodes: FlatStep[];
  edges: CanvasEdge[];
  labels: CanvasLabel[];
  /** "Add a step here" joins: the position and where a new block goes. */
  joins: { x: number; y: number; insert: StepRef }[];
  /** Dashed "Add a step" buttons (end of the line, ends of branches). */
  tails: { x: number; y: number; insert: StepRef }[];
  width: number;
  height: number;
};

const ROW = 128;
const COL = 296;

/** Left-to-right (editor) or top-to-bottom (runs) layout of a workflow's blocks. */
export function layout(steps: WfStep[], dir: "x" | "y"): Layout {
  const H = dir === "x";
  // main axis (a) runs along the line; cross axis (c) separates branches
  const P = (a: number, c: number) => (H ? { x: a, y: c } : { x: c, y: a });
  const pt = (a: number, c: number) => (H ? `${a},${c}` : `${c},${a}`);
  const SA = H ? STEP_X : STEP_Y;
  const LEN = H ? NODE_W : NODE_H;
  const MID = H ? NODE_H / 2 : NODE_W / 2;
  /** Where a branch line turns: 24px past the block across, 20px down (10px rounded corners). */
  const K = H ? 24 : 20;
  const GAP = SA - LEN;
  const nodes: FlatStep[] = [];
  const edges: CanvasEdge[] = [];
  const labels: CanvasLabel[] = [];
  const joins: Layout["joins"] = [];
  const tails: Layout["tails"] = [];

  steps.forEach((s, i) => {
    const p = P(i * SA, 0);
    nodes.push({ ref: { main: i }, step: s, x: p.x, y: p.y });
    const last = i === steps.length - 1;
    if (!last) {
      edges.push({ d: `M${pt(LEN + i * SA, MID)} L${pt((i + 1) * SA, MID)}`, arrow: true });
      // the "+" sits 40px before the next block
      const j = P((i + 1) * SA - 40, MID);
      joins.push({ x: j.x, y: j.y, insert: { main: i + 1 } });
    }
  });

  const n = steps.length;
  const last = steps[n - 1];
  let endA = n * SA;
  let rows = 1;
  if (last?.branches?.length) {
    const bx = (n - 1) * SA;
    const start = n * SA;
    const ends: number[] = [];
    last.branches.forEach((br, b) => {
      const c = b * (H ? ROW : COL);
      const cm = c + MID;
      // the turn out of the branching block, with 10px rounded corners
      if (b === 0) edges.push({ d: `M${pt(bx + LEN, MID)} L${pt(start, MID)}`, arrow: true });
      else
        edges.push({
          d: `M${pt(bx + LEN, MID)} L${pt(bx + LEN + K - 10, MID)} Q${pt(bx + LEN + K, MID)} ${pt(bx + LEN + K, MID + 10)} L${pt(bx + LEN + K, cm - 10)} Q${pt(bx + LEN + K, cm)} ${pt(bx + LEN + K + 10, cm)} L${pt(start, cm)}`,
          arrow: true,
        });
      const lp = b === 0 ? P(bx + LEN + (H ? 30 : 24), MID) : P(bx + LEN + (H ? 50 : 38), cm);
      labels.push({ text: br.label, x: lp.x, y: lp.y });
      // "+" on the way into the branch: 40px before its first block, or 60% along after the turn
      const jp = b === 0 ? P(start - 40, MID) : P(bx + LEN + K + 0.6 * (start - (bx + LEN + K)), cm);
      joins.push({ x: jp.x, y: jp.y, insert: { main: n - 1, branch: b, at: 0 } });
      br.steps.forEach((s, j) => {
        const p = P(start + j * SA, c);
        nodes.push({ ref: { main: n - 1, branch: b, at: j }, step: s, x: p.x, y: p.y });
        if (j < br.steps.length - 1) {
          edges.push({ d: `M${pt(start + LEN + j * SA, cm)} L${pt(start + (j + 1) * SA, cm)}`, arrow: true });
          const jj = P(start + (j + 1) * SA - 40, cm);
          joins.push({ x: jj.x, y: jj.y, insert: { main: n - 1, branch: b, at: j + 1 } });
        }
      });
      const e = start + br.steps.length * SA;
      if (br.steps.length) edges.push({ d: `M${pt(e - SA + LEN, cm)} L${pt(e, cm)}`, arrow: false });
      const tp = P(e, c + MID - 14);
      tails.push({ x: tp.x, y: tp.y, insert: { main: n - 1, branch: b, at: br.steps.length } });
      ends.push(e);
    });
    const m = Math.max(...ends);
    last.branches.forEach((_, b) => {
      const cm = b * (H ? ROW : COL) + MID;
      const s0 = ends[b] + 28;
      const to = m + 28 + GAP;
      if (b === 0) edges.push({ d: `M${pt(s0, MID)} L${pt(to, MID)}`, arrow: false });
      else
        edges.push({
          d: `M${pt(s0, cm)} L${pt(s0 + K - 10, cm)} Q${pt(s0 + K, cm)} ${pt(s0 + K, cm - 10)} L${pt(s0 + K, MID + 10)} Q${pt(s0 + K, MID)} ${pt(s0 + K + 10, MID)} L${pt(to, MID)}`,
          arrow: false,
        });
    });
    endA = m + 28 + GAP;
    rows = last.branches.length;
  } else if (n) {
    edges.push({ d: `M${pt(LEN + (n - 1) * SA, MID)} L${pt(n * SA, MID)}`, arrow: false });
  }
  const tp = P(endA, MID - 14);
  tails.push({ x: tp.x, y: tp.y, insert: { main: n } });
  const cross = (rows - 1) * (H ? ROW : COL) + (H ? NODE_H : NODE_W) + 160;
  const along = endA + 28 + 160;
  return { nodes, edges, labels, joins, tails, width: H ? along : cross, height: H ? cross : along };
}

export function toCanvasNode(f: FlatStep, i: number, problem?: boolean): CanvasNode {
  const s = f.step;
  return {
    key: `${f.ref.main}-${f.ref.branch ?? ""}-${f.ref.at ?? ""}-${i}`,
    x: f.x,
    y: f.y,
    label: s.label,
    aria: problem ? `${s.label === "When" ? s.title : s.label}, needs attention` : s.label === "When" ? s.title : s.label,
    trigger: s.label === "When",
    icon: s.icon,
    tone: s.tone,
    detail: s.detail || "Add a description…",
    muted: !s.detail,
  };
}

/** Flat list of every block, in reading order (checklist, test results). */
export function flatSteps(steps: WfStep[]): { ref: StepRef; step: WfStep }[] {
  const out: { ref: StepRef; step: WfStep }[] = [];
  steps.forEach((s, i) => {
    out.push({ ref: { main: i }, step: s });
    s.branches?.forEach((b, bi) => b.steps.forEach((t, j) => out.push({ ref: { main: i, branch: bi, at: j }, step: t })));
  });
  return out;
}

export function sameRef(a: StepRef | null, b: StepRef | null) {
  return !!a && !!b && a.main === b.main && a.branch === b.branch && a.at === b.at;
}

export function getStep(steps: WfStep[], r: StepRef): WfStep | undefined {
  const m = steps[r.main];
  if (r.branch === undefined) return m;
  return m?.branches?.[r.branch]?.steps[r.at ?? 0];
}

export function setStep(steps: WfStep[], r: StepRef, next: WfStep | null): WfStep[] {
  if (r.branch === undefined) {
    if (next) return steps.map((s, i) => (i === r.main ? next : s));
    return steps.filter((_, i) => i !== r.main);
  }
  return steps.map((s, i) =>
    i !== r.main
      ? s
      : {
          ...s,
          branches: s.branches?.map((b, bi) =>
            bi !== r.branch
              ? b
              : { ...b, steps: next ? b.steps.map((t, j) => (j === r.at ? next : t)) : b.steps.filter((_, j) => j !== r.at) },
          ),
        },
  );
}

export function insertStep(steps: WfStep[], r: StepRef, step: WfStep): WfStep[] {
  if (r.branch === undefined) return [...steps.slice(0, r.main), step, ...steps.slice(r.main)];
  return steps.map((s, i) =>
    i !== r.main
      ? s
      : { ...s, branches: s.branches?.map((b, bi) => (bi !== r.branch ? b : { ...b, steps: [...b.steps.slice(0, r.at), step, ...b.steps.slice(r.at)] })) },
  );
}

/** Group label shown under a block's title in its panel. */
const GROUP: Record<WfTone, string> = {
  blue: "Trigger",
  amber: "Logic",
  sky: "Records",
  emerald: "Messages",
  violet: "AI",
  rose: "Sales, billing and support",
  white: "Messages",
  slack: "Messages",
};

function blankField(f: WfField): WfField {
  if (f.kind === "text") return { ...f, value: [] };
  return f;
}

/** A new block from the library. Its fields follow the first sample workflow that uses the same block. */
export function newBlock(b: WfBlock): WfStep {
  for (const w of WORKFLOWS)
    for (const s of w.steps)
      if (s.label === b.title)
        return { label: b.title, title: b.title, category: s.category, icon: b.icon, tone: b.tone, detail: b.title === "Wait" ? "3 days" : "", errors: s.errors, fields: s.fields.map(blankField) };
  const wait = b.title === "Wait";
  return {
    label: b.title,
    title: b.title,
    category: GROUP[b.tone],
    icon: b.icon,
    tone: b.tone,
    detail: wait ? "3 days" : "",
    errors: b.tone !== "amber",
    fields: wait
      ? [
          { kind: "number", label: "Wait for", value: 3, min: 1 },
          { kind: "select", label: "Unit", value: "Days" },
        ]
      : [],
  };
}

/** A block needs attention when a text field it relies on is still empty. */
export function needsSetup(s: WfStep) {
  if (s.problem) return s.problem;
  const empty = s.fields.find((f) => f.kind === "text" && !f.value.join("").trim() && !f.placeholder.startsWith("Optional"));
  return empty ? `${empty.label} is required` : undefined;
}
