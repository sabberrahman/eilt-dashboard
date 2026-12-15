// Whiteboard object model, geometry and the shared SVG text wrapper (thumbnails, mini-map).

export type StickyColor =
  | "yellow" | "orange" | "red" | "pink" | "violet" | "blue" | "cyan" | "teal" | "green" | "lime" | "gray" | "white";

export const STICKY_COLORS: StickyColor[] = [
  "yellow", "orange", "red", "pink", "violet", "blue", "cyan", "teal", "green", "lime", "gray", "white",
];

export type Align = "left" | "center" | "right";

/** Formatting shared by every object that holds text. */
export type TextFormat = {
  size?: number;
  align?: Align;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  list?: "bullet" | "number";
  hand?: boolean;
  color?: string;
};

type Base = { id: string; x: number; y: number; w: number; h: number; z: number; rot?: number; locked?: boolean; group?: string };

export type WbFrame = Base & { type: "frame"; title: string; fill?: string };
export type WbText = Base & TextFormat & { type: "text"; text: string };
export type WbSticky = Base & TextFormat & { type: "sticky"; color: StickyColor; text: string };
export type ShapeKind = "rect" | "rounded" | "ellipse" | "diamond";
export type WbShape = Base & TextFormat & { type: "shape"; shape: ShapeKind; fill: string; stroke: string; text: string };
export type RecordKind = "customer" | "contact" | "contract" | "task";
export type WbRecord = Base & {
  type: "record";
  kind: RecordKind;
  title: string;
  sub: string;
  href: string;
  mesh?: number;
  avatar?: number;
  status?: string;
};
export type WbDraw = Base & { type: "draw"; points: [number, number][]; color: string; width: number };
export type WbImage = Base & { type: "image"; src: string };

export type WbObject = WbFrame | WbText | WbSticky | WbShape | WbRecord | WbDraw | WbImage;

export type Side = "top" | "right" | "bottom" | "left";
export type WbConnector = { id: string; from: string; to: string; fromSide?: Side; toSide?: Side; curve?: boolean; dashed?: boolean };

export type Person = { name: string; n: number };

export type Board = {
  id: string;
  name: string;
  customer: { name: string; mesh: number } | null;
  updated: string;
  owner: Person;
  people: Person[];
  objects: WbObject[];
  connectors: WbConnector[];
};

/* ── Geometry ─────────────────────────────────────────────────── */

export type Rect = { x: number; y: number; w: number; h: number };
export type Camera = { x: number; y: number; s: number };

export function bounds(objs: Rect[]): Rect {
  if (!objs.length) return { x: 0, y: 0, w: 0, h: 0 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const o of objs) {
    x0 = Math.min(x0, o.x);
    y0 = Math.min(y0, o.y);
    x1 = Math.max(x1, o.x + o.w);
    y1 = Math.max(y1, o.y + o.h);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Fit content into the canvas: 80px padding, 80px kept free for the bottom toolbar, never above 100%. */
export function fitCamera(content: Rect, vw: number, vh: number, max = 1): Camera {
  const ah = vh - 80;
  if (!content.w || !content.h) return { x: vw / 2, y: ah / 2, s: 1 };
  const s = Math.max(0.1, Math.min(max, (vw - 160) / content.w, (ah - 160) / content.h));
  return { x: vw / 2 - (content.x + content.w / 2) * s, y: ah / 2 - (content.y + content.h / 2) * s, s };
}

export function pad(r: Rect, p: number): Rect {
  return { x: r.x - p, y: r.y - p, w: r.w + p * 2, h: r.h + p * 2 };
}

export function union(a: Rect, b: Rect): Rect {
  return bounds([a, b]);
}

export function intersects(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

const NORMAL: Record<Side, [number, number]> = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };

export function anchorPoint(o: Rect, side: Side): [number, number] {
  if (side === "top") return [o.x + o.w / 2, o.y];
  if (side === "bottom") return [o.x + o.w / 2, o.y + o.h];
  if (side === "left") return [o.x, o.y + o.h / 2];
  return [o.x + o.w, o.y + o.h / 2];
}

/** Facing sides for a new connector: along whichever axis the centres are further apart. */
export function autoSides(a: Rect, b: Rect): [Side, Side] {
  const dx = b.x + b.w / 2 - (a.x + a.w / 2);
  const dy = b.y + b.h / 2 - (a.y + a.h / 2);
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? ["right", "left"] : ["left", "right"];
  return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
}

/** Curves leave and enter along the side's normal, pulled by 40% of the span (at least 40). */
export function connectorPath(c: WbConnector, from: Rect, to: Rect) {
  const fs = c.fromSide ?? "right";
  const ts = c.toSide ?? "left";
  const [sx, sy] = anchorPoint(from, fs);
  const [ex, ey] = anchorPoint(to, ts);
  let d: string;
  let dx: number, dy: number;
  if (c.curve) {
    const k = Math.max(40, Math.hypot(ex - sx, ey - sy) * 0.4);
    const [n1x, n1y] = NORMAL[fs];
    const [n2x, n2y] = NORMAL[ts];
    d = `M${sx} ${sy} C${sx + n1x * k} ${sy + n1y * k} ${ex + n2x * k} ${ey + n2y * k} ${ex} ${ey}`;
    [dx, dy] = [-n2x, -n2y];
  } else {
    d = `M${sx} ${sy} L${ex} ${ey}`;
    [dx, dy] = [ex - sx, ey - sy];
  }
  // Arrow head: 12 long, 12 wide, pointing along the last segment.
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const bx = ex - ux * 12, by = ey - uy * 12;
  const head = `M${ex} ${ey} L${r(bx - uy * 6)} ${r(by + ux * 6)} L${r(bx + uy * 6)} ${r(by - ux * 6)} Z`;
  return { d, head, start: [sx, sy] as [number, number], end: [ex, ey] as [number, number] };
}

const r = (n: number) => Math.round(n * 1e6) / 1e6;

/* ── SVG text wrap (thumbnails and mini-map): average glyph = 0.54em ── */

export function wrapLines(text: string, width: number, size: number): string[] {
  const max = width / (size * 0.54);
  const out: string[] = [];
  for (const para of text.split("\n")) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push("");
      continue;
    }
    let line = "";
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (next.length <= max || !line) line = next;
      else {
        out.push(line);
        line = w;
      }
    }
    out.push(line);
  }
  return out;
}

export const STICKY_PAD = 14;
/** Font size when an object has none stored (the sample boards). */
export const DEFAULT_SIZE: Record<"sticky" | "text" | "shape", number> = { sticky: 16, text: 32, shape: 18 };
/** Font size of a freshly placed object. */
export const NEW_SIZE: Record<"sticky" | "text" | "shape", number> = { sticky: 18, text: 24, shape: 18 };
export const SIZE_STEPS = { S: 14, M: 18, L: 24, XL: 36 } as const;
export type SizeStep = keyof typeof SIZE_STEPS;

/** The handwritten face runs 30% larger to read at the same size. */
export const handSize = (size: number) => Math.round(size * 1.3);

export function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
