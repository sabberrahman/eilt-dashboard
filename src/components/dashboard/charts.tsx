"use client";

// Dashboard charts, hand-written SVG. Geometry measured from the reference:
// plot area x 48 → W-10 (lines) or W-6 (columns), y 10 → 180, labels at y 198, 204px tall.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/components/ui";

export const CHART_H = 204;
const TOP = 10;
const BASE = 180;
const SPAN = BASE - TOP;
const LEFT = 48;

/* ── helpers ──────────────────────────────────────────────────── */

export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Smallest 1, 2, 2.5 or 5 × 10^k at or above `v`. */
export function niceMax(v: number) {
  if (v <= 0) return 1;
  const k = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * k >= v) return m * k;
  return 10 * k;
}

export const money = (v: number) => "$" + Math.round(v).toLocaleString("en-US");

/** Axis money: $0, $250K, $1.2M. */
export function moneyShort(v: number) {
  if (v === 0) return "$0";
  if (v >= 1e6) return `$${+(v / 1e6).toFixed(2)}M`;
  if (v >= 1e3) return `$${+(v / 1e3).toFixed(2)}K`;
  return `$${v}`;
}

const yOf = (v: number, max: number) => BASE - (v / max) * SPAN;

function Grid({ x2, ticks }: { x2: number; ticks: [string, string, string] }) {
  const rows: [number, string, string][] = [
    [BASE, "stroke-borderDark", ticks[0]],
    [(BASE + TOP) / 2, "stroke-borderDark/60", ticks[1]],
    [TOP, "stroke-borderDark/60", ticks[2]],
  ];
  return (
    <>
      {rows.map(([y, cls, t]) => (
        <g key={y}>
          <line x1={LEFT} x2={x2} y1={y} y2={y} className={cls} strokeWidth={1} />
          <text x={40} y={y} dy="0.32em" textAnchor="end" className="fill-textMuted text-micro tabular-nums">
            {t}
          </text>
        </g>
      ))}
    </>
  );
}

const TIP =
  "pointer-events-none absolute top-0 z-10 flex w-max max-w-[220px] flex-col gap-1 rounded-lg border border-borderDark bg-appBg px-2.5 py-2 shadow-xl transition-opacity duration-(--motion-fast)";

function tipPos(x: number, w: number): React.CSSProperties {
  return x > w / 2 ? { top: 8, right: w - x + 12 } : { left: x + 12, top: 8 };
}

function TipRow({ color, value, name }: { color: string; value: string; name: string }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: color }} />
      <span className="text-label font-medium text-textPrimary tabular-nums">{value}</span>
      <span className="truncate text-caption text-textMuted">{name}</span>
    </span>
  );
}

function SrTable({ caption, cols, rows }: { caption: string; cols: string[]; rows: (string | number)[][] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col" />
          {cols.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            <th scope="row">{r[0]}</th>
            {r.slice(1).map((c, j) => (
              <td key={j}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Arrow keys move the hovered index (keyboard reading of a chart). */
function useArrowIndex(n: number, set: (f: (i: number | null) => number | null) => void) {
  return (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      set((i) => (i == null ? 0 : Math.min(n - 1, i + 1)));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      set((i) => (i == null ? n - 1 : Math.max(0, i - 1)));
    } else if (e.key === "Escape") set(() => null);
  };
}

/* ── Legends ──────────────────────────────────────────────────── */

export function StrokeLegend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {items.map((s) => (
        <li key={s.name} className="flex items-center gap-1.5 text-caption text-textSecondary">
          <span aria-hidden className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: s.color }} />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

function SquareLegend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {items.map((s) => (
        <li key={s.name} className="flex items-center gap-1.5 text-caption text-textSecondary">
          <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

/* ── Line / area chart ────────────────────────────────────────── */

export type LineSeries = { name: string; color: string; values: number[] };

export function LineChart({
  series,
  labels,
  titles,
  max,
  ticks,
  fmt,
  area,
  legend,
  label,
  caption,
}: {
  series: LineSeries[];
  labels: string[];
  titles: string[];
  max: number;
  ticks: [string, string, string];
  fmt: (v: number) => string;
  area?: boolean;
  legend?: boolean;
  label: string;
  caption: string;
}) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const gid = useId();
  const n = labels.length;
  const right = w - 10;
  const step = n > 1 ? (right - LEFT) / (n - 1) : 0;
  const xs = labels.map((_, i) => LEFT + i * step);
  const shown = hover ?? last;
  const onKey = useArrowIndex(n, (f) =>
    setHover((i) => {
      const v = f(i);
      if (v != null) setLast(v);
      return v;
    }),
  );

  const pick = (e: React.PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
    const i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - box.left - LEFT) / (step || 1))));
    setHover(i);
    setLast(i);
  };

  const d = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${xs[i].toFixed(1)} ${yOf(v, max).toFixed(1)}`).join(" ");

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {legend && <StrokeLegend items={series} />}
      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label={`${label} Use the left and right arrow keys to read each point.`}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
        className="relative w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-textMuted/40"
        style={{ height: CHART_H }}
      >
        {w > 0 && (
          <svg width={w} height={CHART_H} className="block overflow-visible">
            {area && (
              <defs>
                <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor={series[0].color} stopOpacity="0.16" />
                  <stop offset="1" stopColor={series[0].color} stopOpacity="0.02" />
                </linearGradient>
              </defs>
            )}
            <Grid x2={right} ticks={ticks} />
            {labels.map((l, i) => (
              <text
                key={l + i}
                x={xs[i]}
                y={198}
                textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
                className="fill-textMuted text-micro"
              >
                {l}
              </text>
            ))}
            {area && <path d={`${d(series[0].values)} L${right} ${BASE} L${LEFT} ${BASE} Z`} fill={`url(#${gid})`} className="chart-fade" />}
            {series.map((s) => (
              <path
                key={s.name}
                d={d(s.values)}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                pathLength={1}
                className="chart-draw"
              />
            ))}
            {area && (
              <circle
                cx={xs[n - 1]}
                cy={yOf(series[0].values[n - 1], max)}
                r={4}
                fill={series[0].color}
                className="stroke-card chart-fade-late"
                strokeWidth={2}
              />
            )}
            {hover != null && (
              <g>
                <line x1={xs[hover]} x2={xs[hover]} y1={TOP} y2={BASE} className="stroke-textMuted/50" strokeWidth={1} />
                {series.map((s) => (
                  <circle key={s.name} cx={xs[hover]} cy={yOf(s.values[hover], max)} r={4} fill={s.color} className="stroke-card" strokeWidth={2} />
                ))}
              </g>
            )}
            <rect
              x={LEFT}
              y={0}
              width={Math.max(0, right - LEFT)}
              height={CHART_H}
              fill="transparent"
              style={{ touchAction: "pan-y" }}
              onPointerMove={pick}
              onPointerLeave={() => setHover(null)}
            />
          </svg>
        )}
        <div role="presentation" aria-hidden className={cn(TIP, hover != null ? "opacity-100" : "opacity-0")} style={tipPos(xs[shown] ?? LEFT, w)}>
          <span className="text-caption text-textMuted">{hover != null ? titles[hover] : ""}</span>
          {series.map((s) => (
            <TipRow key={s.name} color={s.color} value={fmt(s.values[shown] ?? 0)} name={s.name} />
          ))}
        </div>
        <SrTable caption={caption} cols={series.map((s) => s.name)} rows={labels.map((l, i) => [l, ...series.map((s) => fmt(s.values[i]))])} />
      </div>
    </div>
  );
}

/* ── Stacked columns ──────────────────────────────────────────── */

function barPath(x: number, w: number, yb: number, top: number, r: number) {
  return `M${x} ${yb} L${x} ${top + r} Q${x} ${top} ${x + r} ${top} L${x + w - r} ${top} Q${x + w} ${top} ${x + w} ${top + r} L${x + w} ${yb} Z`;
}

export function StackedColumns({
  labels,
  rows,
  names,
  colors,
  max,
  ticks,
  label,
  caption,
}: {
  labels: string[];
  rows: number[][];
  names: string[];
  colors: string[];
  max: number;
  ticks: [string, string, string];
  label: string;
  caption: string;
}) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const n = labels.length;
  const right = w - 6;
  const band = (right - LEFT) / n;
  const BW = 24;
  const shown = hover ?? last;
  const cx = LEFT + (shown + 0.5) * band;
  const onKey = useArrowIndex(n, (f) =>
    setHover((i) => {
      const v = f(i);
      if (v != null) setLast(v);
      return v;
    }),
  );
  const total = (r: number[]) => r.reduce((a, b) => a + b, 0);

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <SquareLegend items={names.map((nm, i) => ({ name: nm, color: colors[i] }))} />
      <div
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label={`${label} Use the left and right arrow keys to read each column.`}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
        className="relative w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-textMuted/40"
        style={{ height: CHART_H }}
      >
        {w > 0 && (
          <svg width={w} height={CHART_H} className="block">
            <Grid x2={right} ticks={ticks} />
            {rows.map((r, i) => {
              const x = LEFT + i * band + band / 2 - BW / 2;
              const topIdx = r.reduce((t, v, k) => (v > 0 ? k : t), -1);
              let yb = BASE;
              const paths: React.ReactNode[] = [];
              r.forEach((v, k) => {
                const h = (v / max) * SPAN;
                const yt = yb - h;
                if (v > 0) {
                  if (k === topIdx) {
                    const rad = Math.min(4, h);
                    paths.push(<path key={k} d={barPath(x, BW, yb, yt, rad)} fill={colors[k]} />);
                  } else paths.push(<path key={k} d={barPath(x, BW, yb, yt + 2, 0)} fill={colors[k]} />);
                }
                yb = yt;
              });
              return (
                <g key={labels[i] + i} className="transition-opacity duration-(--motion-fast)" style={{ opacity: hover == null || hover === i ? 1 : 0.45 }}>
                  <rect
                    x={LEFT + i * band}
                    y={0}
                    width={band}
                    height={CHART_H}
                    fill="transparent"
                    onPointerEnter={() => {
                      setHover(i);
                      setLast(i);
                    }}
                    onPointerLeave={() => setHover(null)}
                  />
                  <g
                    style={{
                      transform: `scaleY(${grown ? 1 : 0})`,
                      transformOrigin: `0px ${BASE}px`,
                      transition: `transform var(--motion-panel) var(--ease-smooth) ${i * 30}ms`,
                      pointerEvents: "none",
                    }}
                  >
                    {paths}
                  </g>
                  <text x={LEFT + (i + 0.5) * band} y={198} textAnchor="middle" className="pointer-events-none fill-textMuted text-micro">
                    {labels[i]}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
        <div role="presentation" aria-hidden className={cn(TIP, hover != null ? "opacity-100" : "opacity-0")} style={tipPos(cx, w)}>
          <span className="text-caption text-textMuted">{labels[shown]}</span>
          {names
            .map((nm, k) => ({ nm, k }))
            .reverse()
            .map(({ nm, k }) => (
              <TipRow key={nm} color={colors[k]} value={money(rows[shown]?.[k] ?? 0)} name={nm} />
            ))}
          <span className="text-caption text-textMuted tabular-nums">{money(total(rows[shown] ?? []))} in total</span>
        </div>
        <SrTable caption={caption} cols={names} rows={labels.map((l, i) => [l, ...rows[i].map(money)])} />
      </div>
    </div>
  );
}

/* ── Donut ────────────────────────────────────────────────────── */

export type DonutSlice = { label: string; value: number; display: string; share: string; color: string };

const R = 62;
const r = 44;
const C = 64;
const PAD = 1 / 62;

function pt(rad: number, a: number) {
  return `${(C + rad * Math.sin(a)).toFixed(2)} ${(C - rad * Math.cos(a)).toFixed(2)}`;
}

function arc(a0: number, a1: number) {
  const s = a0 + PAD;
  const e = a1 - PAD;
  const large = e - s > Math.PI ? 1 : 0;
  return `M${pt(R, s)} A${R} ${R} 0 ${large} 1 ${pt(R, e)} L${pt(r, e)} A${r} ${r} 0 ${large} 0 ${pt(r, s)} Z`;
}

export function Donut({
  slices,
  total,
  totalLabel,
  caption,
}: {
  slices: DonutSlice[];
  total: string;
  totalLabel: string;
  caption: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const sum = slices.reduce((a, s) => a + s.value, 0);
  let a = 0;
  const arcs = slices.map((s, i) => {
    const a0 = a;
    a += (s.value / sum) * Math.PI * 2;
    return { i, d: s.value > 0 ? arc(a0, a) : null };
  });
  const cur = hover != null ? slices[hover] : null;
  return (
    <div className="@container flex w-full min-w-0 flex-col">
      <div className="flex min-w-0 flex-col items-center gap-5 @[19rem]:flex-row @[19rem]:items-center">
        <div className="relative shrink-0" style={{ width: 128, height: 128 }}>
          <svg width={128} height={128} className="chart-spin-in" onPointerLeave={() => setHover(null)}>
            {arcs.map(
              ({ i, d }) =>
                d && (
                  <path
                    key={i}
                    d={d}
                    fill={slices[i].color}
                    fillRule="evenodd"
                    className="transition-opacity duration-(--motion-fast)"
                    style={{ opacity: hover == null || hover === i ? 1 : 0.35 }}
                    onPointerEnter={() => setHover(i)}
                  />
                ),
            )}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-heading leading-7 text-textPrimary">{cur ? cur.display : total}</span>
            <span className="max-w-[70%] truncate text-caption text-textMuted">{cur ? `${cur.label} · ${cur.share}` : totalLabel}</span>
          </div>
        </div>
        <ul className="flex w-full min-w-0 flex-1 flex-col gap-0.5">
          {slices.map((s, i) => (
            <li key={s.label}>
              <button
                type="button"
                aria-label={`${s.label}: ${s.display}, ${s.share}`}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-(--motion-fast) outline-none focus-visible:bg-panelBg",
                  hover === i ? "bg-panelBg" : "hover:bg-panelBg/60",
                )}
              >
                <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} />
                <span className="min-w-0 flex-1 truncate text-label text-textSecondary">{s.label}</span>
                <span className="text-label text-textPrimary tabular-nums">{s.display}</span>
                <span className="w-9 text-right text-caption text-textMuted tabular-nums">{s.share}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <SrTable caption={caption} cols={["Value", "Share"]} rows={slices.map((s) => [s.label, s.display, s.share])} />
    </div>
  );
}

/* ── Funnel ───────────────────────────────────────────────────── */

export function Funnel({ stages }: { stages: { stage: string; count: number; fromPrev: string; ofNew: string }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const first = stages[0]?.count || 1;
  return (
    <div className="flex min-w-0 flex-col">
      <ol className="flex flex-col gap-1">
        {stages.map((s, i) => {
          const prev = stages[i - 1];
          const aria =
            i === 0
              ? `${s.stage}: ${s.count} leads, ${s.ofNew} of ${stages[0].stage}`
              : `${s.stage}: ${s.count} leads, ${s.ofNew} of ${stages[0].stage}, ${s.fromPrev} from ${prev.stage}`;
          const side = hover === i ? `${s.ofNew} of new` : i === 0 ? "" : `${s.fromPrev} carried on`;
          return (
            <li key={s.stage}>
              <div
                tabIndex={0}
                aria-label={aria}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className={cn(
                  "grid grid-cols-[minmax(4.5rem,7rem)_1fr_auto] items-center gap-3 rounded-md px-2 py-1.5 transition-colors duration-(--motion-fast) outline-none focus-visible:bg-panelBg",
                  hover === i && "bg-panelBg/60",
                )}
              >
                <span className="truncate text-label text-textSecondary">{s.stage}</span>
                <span className="relative flex h-5 min-w-0 items-center">
                  <span
                    className="h-5 rounded-r-[4px] transition-[width,opacity] duration-(--motion-panel) ease-smooth"
                    style={{
                      width: `${+((s.count / first) * 100).toFixed(4)}%`,
                      background: "var(--series-1)",
                      opacity: hover == null || hover === i ? 1 : 0.45,
                      transitionDelay: `${i * 50}ms`,
                    }}
                  />
                  <span className="ml-2 text-label text-textPrimary tabular-nums">{s.count}</span>
                </span>
                <span className="w-24 text-right text-caption text-textMuted tabular-nums">{side}</span>
              </div>
            </li>
          );
        })}
      </ol>
      <SrTable caption="Leads that reached each stage" cols={["Leads", "Carried on"]} rows={stages.map((s) => [s.stage, s.count, s.fromPrev])} />
    </div>
  );
}

/* ── Columns (Collected per month) ────────────────────────────── */

export function Columns({
  items,
  max,
  ticks,
}: {
  items: { label: string; tip: string; value: number; sub: string; dim?: boolean }[];
  max: number;
  ticks: [string, string, string];
}) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="@container flex flex-col gap-2">
      <div className="relative flex gap-3" style={{ height: 182 }}>
        <div className="flex w-11 shrink-0 flex-col justify-between py-0 text-right text-micro text-textMuted tabular-nums">
          {[ticks[2], ticks[1], ticks[0]].map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {t}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <span className="absolute inset-x-0 h-px bg-borderDark" style={{ bottom: "0%" }} />
          <span className="absolute inset-x-0 h-px bg-borderDark/60" style={{ bottom: "50%" }} />
          <span className="absolute inset-x-0 h-px bg-borderDark/60" style={{ bottom: "100%" }} />
          <div className="absolute inset-0 flex items-end justify-around gap-2">
            {items.map((it, i) => {
              const h = `${+((it.value / max) * 100).toFixed(4)}%`;
              return (
                <button
                  key={it.label}
                  type="button"
                  aria-label={`${it.label}: ${money(it.value)}`}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="relative flex h-full max-w-14 min-w-0 flex-1 items-end justify-center outline-none"
                >
                  <span
                    className={cn(
                      "w-full max-w-9 rounded-t-[4px] transition-[height,opacity] duration-(--motion-panel) ease-smooth",
                      hover != null && hover !== i && "opacity-50",
                    )}
                    style={{ height: h, background: "var(--series-1)", ...(it.dim ? { opacity: 0.7 } : null) }}
                  />
                  <span
                    role="tooltip"
                    className={cn(
                      "pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 flex w-max -translate-x-1/2 flex-col gap-0.5 rounded-lg border border-borderDark bg-appBg px-2.5 py-2 text-left shadow-xl transition-opacity duration-(--motion-fast)",
                      hover === i ? "opacity-100" : "opacity-0",
                    )}
                    style={{ bottom: h }}
                  >
                    <span className="text-caption text-textMuted">{it.tip}</span>
                    <span className="text-label font-medium text-textPrimary tabular-nums">{money(it.value)}</span>
                    <span className="text-caption text-textMuted tabular-nums">{it.sub}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex gap-3">
        <span className="w-11 shrink-0" />
        <div className="flex min-w-0 flex-1 justify-around gap-2 text-caption text-textMuted">
          {items.map((it) => (
            <span key={it.label} className="max-w-14 min-w-0 flex-1 text-center whitespace-nowrap @max-[30rem]:odd:invisible">
              {it.label}
            </span>
          ))}
        </div>
      </div>
      <SrTable caption="Collected per month" cols={["Collected"]} rows={items.map((it) => [it.label, money(it.value)])} />
    </div>
  );
}

/* ── Sparkline (stat cards) ───────────────────────────────────── */

export function Sparkline({ ys, label }: { ys: number[]; label: string }) {
  const d = ys.map((y, i) => `${i ? "L" : "M"}${(3 + 6 * i).toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const lx = 3 + 6 * (ys.length - 1);
  return (
    <svg width={72} height={24} viewBox="0 0 72 24" role="img" aria-label={label} className="mb-1 hidden shrink-0 overflow-visible @[13rem]:block">
      <path d={d} fill="none" className="stroke-textMuted/70" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ys[ys.length - 1]} r={2.5} fill="var(--series-1)" className="stroke-card" strokeWidth={1.5} />
    </svg>
  );
}
