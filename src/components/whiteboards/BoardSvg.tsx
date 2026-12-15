// A board drawn as plain SVG: the list thumbnails and the mini-map use it.
import { Fragment } from "react";
import {
  bounds, connectorPath, pad, wrapLines, DEFAULT_SIZE, STICKY_PAD,
  type Board, type WbConnector, type WbObject,
} from "./model";

const FONT = { fontFamily: "var(--font-sans-family), ui-sans-serif, system-ui, sans-serif" };

export function stickyFill(c: string) {
  return `var(--sticky-${c})`;
}

/** Colours stored as a sticky name ("violet") or a CSS colour. */
export function paint(c: string) {
  if (c === "none" || c === "transparent") return "transparent";
  return /^[a-z]+$/.test(c) ? stickyFill(c) : c;
}

function Lines({ x, top, lines, size, anchor = "start", weight = 400, fill }: {
  x: number; top: number; lines: string[]; size: number; anchor?: "start" | "middle" | "end"; weight?: number; fill: string;
}) {
  const lh = size * 1.35;
  return (
    <text x={x} style={FONT} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor}>
      {lines.map((l, i) => (
        <tspan key={i} x={x} y={top + lh * 0.78 + i * lh}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

function Obj({ o }: { o: WbObject }) {
  switch (o.type) {
    case "frame":
      return (
        <g>
          <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={12} fill="var(--ac-card-bg)" stroke="var(--ac-border)" strokeWidth={1.5} />
          {o.fill && <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={12} fill={paint(o.fill)} fillOpacity={0.35} />}
          <text x={o.x + 4} y={o.y - 10} style={FONT} fontSize={15} fill="var(--ac-text-secondary)">
            {o.title}
          </text>
        </g>
      );
    case "text": {
      const size = o.size ?? DEFAULT_SIZE.text;
      const anchor = o.align === "center" ? "middle" : o.align === "right" ? "end" : "start";
      const x = o.align === "center" ? o.x + o.w / 2 : o.align === "right" ? o.x + o.w : o.x;
      return (
        <g>
          <Lines x={x} top={o.y} lines={wrapLines(o.text, o.w, size)} size={size} anchor={anchor} weight={o.bold ? 600 : 400} fill={o.color ?? "var(--ac-text-primary)"} />
        </g>
      );
    }
    case "sticky": {
      const size = o.size ?? DEFAULT_SIZE.sticky;
      const inner = o.w - STICKY_PAD * 2;
      const anchor = o.align === "center" ? "middle" : o.align === "right" ? "end" : "start";
      const x = o.align === "center" ? o.x + o.w / 2 : o.align === "right" ? o.x + o.w - STICKY_PAD : o.x + STICKY_PAD;
      return (
        <g>
          <rect x={o.x} y={o.y + 3} width={o.w} height={o.h} rx={4} fill="#000" fillOpacity={0.06} />
          <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={4} fill={stickyFill(o.color)} />
          <Lines x={x} top={o.y + STICKY_PAD} lines={wrapLines(o.text, inner, size)} size={size} anchor={anchor} weight={o.bold ? 600 : 400} fill="var(--sticky-ink)" />
        </g>
      );
    }
    case "shape": {
      const size = o.size ?? DEFAULT_SIZE.shape;
      const lines = o.text ? wrapLines(o.text, o.w - 24, size) : [];
      const lh = size * 1.35;
      const fill = paint(o.fill);
      const stroke = paint(o.stroke);
      const sw = stroke === "transparent" ? 0 : 2;
      return (
        <g>
          <ShapeOutline o={o} fill={fill} stroke={stroke} sw={sw} />
          {lines.length > 0 && <Lines x={o.x + o.w / 2} top={o.y + o.h / 2 - (lines.length * lh) / 2} lines={lines} size={size} anchor="middle" fill="var(--sticky-ink)" />}
        </g>
      );
    }
    case "record": {
      const label = { customer: "Customer", contact: "Contact", contract: "Contract", task: "Task" }[o.kind];
      const sub = o.kind === "customer" ? null : o.sub.split(" · ")[0];
      return (
        <g>
          <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={12} fill="var(--ac-card-bg)" stroke="var(--ac-border)" strokeWidth={1} />
          <text x={o.x + 14} y={o.y + 26} style={FONT} fontSize={12} fill="var(--ac-text-muted)">
            {label}
          </text>
          <Lines x={o.x + 14} top={o.y + 48} lines={wrapLines(o.title, o.w - 28, 15).slice(0, 2)} size={15} weight={440} fill="var(--ac-text-primary)" />
          {sub && <Lines x={o.x + 14} top={o.y + 100} lines={[sub]} size={12} fill="var(--ac-text-muted)" />}
        </g>
      );
    }
    case "draw":
      return (
        <path
          d={drawPath(o.points)}
          fill="none"
          stroke={o.color}
          strokeWidth={o.width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case "image":
      return <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={4} fill="var(--ac-panel-bg)" />;
  }
}

export function ShapeOutline({ o, fill, stroke, sw }: { o: { x: number; y: number; w: number; h: number; shape: string }; fill: string; stroke: string; sw: number }) {
  const common = { fill, stroke, strokeWidth: sw };
  if (o.shape === "ellipse") return <ellipse cx={o.x + o.w / 2} cy={o.y + o.h / 2} rx={o.w / 2} ry={o.h / 2} {...common} />;
  if (o.shape === "diamond")
    return <polygon points={`${o.x + o.w / 2},${o.y} ${o.x + o.w},${o.y + o.h / 2} ${o.x + o.w / 2},${o.y + o.h} ${o.x},${o.y + o.h / 2}`} {...common} />;
  return <rect x={o.x} y={o.y} width={o.w} height={o.h} rx={o.shape === "rounded" ? 16 : 2} {...common} />;
}

/** Smoothed pen stroke: each point is a control point, curves meet halfway between points. */
export function drawPath(pts: [number, number][]) {
  if (!pts.length) return "";
  if (pts.length < 3) return pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L${lx} ${ly}`;
}

export function Conn({ c, objs }: { c: WbConnector; objs: Map<string, WbObject> }) {
  const a = objs.get(c.from);
  const b = objs.get(c.to);
  if (!a || !b) return null;
  const { d, head } = connectorPath(c, a, b);
  return (
    <>
      <path d={d} fill="none" stroke="var(--ac-text-muted)" strokeWidth={2} strokeDasharray={c.dashed ? "8 6" : undefined} strokeLinecap="round" strokeLinejoin="round" />
      <path d={head} fill="var(--ac-text-muted)" />
    </>
  );
}

/** Objects in paint order; connectors sit between sections (z < 99999) and everything else. */
export function BoardShapes({ objects, connectors }: Pick<Board, "objects" | "connectors">) {
  const sorted = [...objects].sort((a, b) => a.z - b.z);
  const map = new Map(objects.map((o) => [o.id, o]));
  const below = sorted.filter((o) => o.z < 99999);
  const above = sorted.filter((o) => o.z >= 99999);
  return (
    <>
      {below.map((o) => (
        <Obj key={o.id} o={o} />
      ))}
      {connectors.map((c) => (
        <Fragment key={c.id}>
          <Conn c={c} objs={map} />
        </Fragment>
      ))}
      {above.map((o) => (
        <Obj key={o.id} o={o} />
      ))}
    </>
  );
}

export function viewBoxFor(objects: WbObject[], p: number) {
  const b = pad(bounds(objects), p);
  return b;
}

/** Thumbnail: the board fitted (60px margin) inside a 12px dot grid. */
export function BoardThumb({ board, className = "aspect-[16/9] border-b border-borderDark" }: { board: Pick<Board, "objects" | "connectors">; className?: string }) {
  const vb = viewBoxFor(board.objects, 60);
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)] [background-size:12px_12px] [&_svg]:size-full ${className}`}
    >
      <div className="absolute inset-3">
        {board.objects.length > 0 && (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} width="100%" height="100%">
            <BoardShapes objects={board.objects} connectors={board.connectors} />
          </svg>
        )}
      </div>
    </div>
  );
}
