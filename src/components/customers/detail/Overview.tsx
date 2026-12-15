"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Pencil, Plus, RefreshCw } from "lucide-react";
import { cn } from "@/components/ui";
import type { CustomerDetail, OverviewCard, RevRange } from "@/data/customers-detail-types";
import { tint, text } from "../tones";
import { AddCardDrawer } from "./AddCard";

function GhostButton({ icon: Icon, label, onClick, hideLabel, pressed }: { icon: typeof Plus; label: string; onClick?: () => void; hideLabel?: boolean; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={cn(
        "flex h-control shrink-0 items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg",
        hideLabel && "flex-row",
        pressed && "bg-panelBg",
      )}
    >
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className={cn("text-label leading-5 text-textSecondary", hideLabel ? "hidden sm:inline" : "whitespace-nowrap")}>{label}</span>
    </button>
  );
}

function Spark({ c }: { c: CustomerDetail }) {
  const r = c.rev?.["12M"];
  if (!r) return null;
  const vals = r.rows.map(([, v]) => num(v));
  const max = Math.max(...vals);
  const min = Math.min(...vals);
  const pts = vals.map((v, i) => [3 + (i * 66) / (vals.length - 1), max === min ? 12 : 21 - ((v - min) / (max - min)) * 18] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg viewBox="0 0 72 24" width={72} height={24} role="img" aria-label={`${c.name} revenue per month: from ${r.rows[0][1]} to ${r.rows[r.rows.length - 1][1]}`} className="ml-auto hidden shrink-0 overflow-visible @[14rem]:block">
      <path d={d} fill="none" className="stroke-textMuted/70" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r="2.5" fill="var(--series-1)" className="stroke-card" strokeWidth="1.5" />
    </svg>
  );
}

function MetricCard({ card, c }: { card: OverviewCard; c: CustomerDetail }) {
  return (
    <div className="@container flex size-full min-w-0 flex-col gap-2.5 overflow-hidden rounded-lg border border-borderDark bg-card p-3">
      <span className="truncate text-label leading-5 text-textMuted">{card.label}</span>
      <div className="flex min-w-0 flex-row flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className={cn("truncate text-heading leading-8 tabular-nums @[12rem]:text-metric", text(card.tone, "text-textPrimary"))}>{card.value}</span>
        {card.badge && (
          <span className={cn("flex h-5 shrink-0 items-center rounded-full border px-2 text-micro leading-none whitespace-nowrap", tint(card.badgeTone ?? null))}>{card.badge}</span>
        )}
        {card.spark && <Spark c={c} />}
      </div>
      <p className="line-clamp-2 text-caption leading-5 text-textMuted opacity-80">{card.desc}</p>
    </div>
  );
}

function PanelHead({ title, children, onBilling }: { title: string; children?: React.ReactNode; onBilling: () => void }) {
  return (
    <header className="flex h-11 shrink-0 items-center gap-2 pr-2 pl-4">
      <h3 className="min-w-0 grow truncate text-label font-medium text-textPrimary">{title}</h3>
      {children}
      <button
        type="button"
        onClick={onBilling}
        className="group flex h-control shrink-0 items-center gap-1 rounded-md px-2 text-caption text-textMuted transition-colors hover:bg-panelBg hover:text-textSecondary"
      >
        Billing
        <ArrowRight className="size-3.5 transition-transform duration-(--motion-base) ease-smooth group-hover:translate-x-0.5" />
      </button>
    </header>
  );
}

function PaymentsChart({ c }: { c: CustomerDetail }) {
  const bars = c.pay?.bars ?? [];
  const y = c.pay?.y ?? ["$0"];
  return (
    <div className="min-h-0 flex-1 overflow-hidden px-4 pt-4 pb-3">
      <div className="@container flex flex-col gap-2">
        <div className="relative flex gap-3" style={{ height: 190 }}>
          <div className="flex w-11 shrink-0 flex-col justify-between py-0 text-right text-micro text-textMuted tabular-nums">
            {y.map((l, i) => (
              <span key={i} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
                {l}
              </span>
            ))}
          </div>
          <div className="relative flex-1">
            <span className="absolute inset-x-0 h-px bg-borderDark" style={{ bottom: "0%" }} />
            <span className="absolute inset-x-0 h-px bg-borderDark/60" style={{ bottom: "50%" }} />
            <span className="absolute inset-x-0 h-px bg-borderDark/60" style={{ bottom: "100%" }} />
            <div className="absolute inset-0 flex items-end justify-around gap-2">
              {bars.map(([m, amt, h, n]) => (
                <button key={m} type="button" aria-label={`${m}: ${amt}`} className="group/bar relative flex h-full max-w-14 min-w-0 flex-1 items-end justify-center outline-none">
                  <span
                    className="w-full max-w-9 rounded-t-[4px] transition-[height,opacity] duration-(--motion-panel) ease-smooth"
                    style={{ height: `${h}%`, background: "var(--series-1)" }}
                  />
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 flex w-max -translate-x-1/2 flex-col gap-0.5 rounded-lg border border-borderDark bg-appBg px-2.5 py-2 text-left opacity-0 shadow-xl transition-opacity duration-(--motion-fast) group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100"
                    style={{ bottom: `${h}%` }}
                  >
                    <span className="text-caption text-textMuted">{m}</span>
                    <span className="text-label font-medium text-textPrimary tabular-nums">{amt}</span>
                    <span className="text-caption text-textMuted tabular-nums">{n}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <span className="w-11 shrink-0" />
          <div className="flex flex-1 justify-around gap-2 text-caption text-textMuted">
            {bars.map(([m]) => (
              <span key={m} className="max-w-14 min-w-0 flex-1 text-center whitespace-nowrap @max-[30rem]:odd:invisible">
                {m}
              </span>
            ))}
          </div>
        </div>
        <table className="sr-only">
          <caption>Collected per month</caption>
          <tbody>
            {bars.map(([m, amt]) => (
              <tr key={m}>
                <th>{m}</th>
                <td>{amt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type Range = "3M" | "6M" | "12M";
const RANGE_LABEL: Record<Range, string> = { "3M": "Last 3 months", "6M": "Last 6 months", "12M": "Last 12 months" };

const num = (v: string) => Number(v.replace(/[^0-9.-]/g, "")) || 0;

/** Line chart drawn in pixels at the measured width, as the reference does (plot from x 48 to width − 10, y 10 to 210). */
function RevenueChart({ r, range }: { r: RevRange; range: Range }) {
  const gid = useId();
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(1249);
  const [hover, setHover] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const n = r.rows.length;
  const x0 = 48;
  const x1 = W - 10;
  const xs = r.rows.map((_, i) => x0 + (n > 1 ? (i * (x1 - x0)) / (n - 1) : 0));
  const ys = r.rows.map(([, v]) => 210 - (num(v) / (r.max || 1)) * 200);
  const line = xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${ys[i].toFixed(1)}`).join(" ");
  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const left = e.currentTarget.getBoundingClientRect().left;
    const px = e.clientX - left + x0;
    let best = 0;
    xs.forEach((x, i) => {
      if (Math.abs(x - px) < Math.abs(xs[best] - px)) best = i;
    });
    setHover(best);
  };
  const flip = hover != null && xs[hover] + 12 + 160 > W;
  return (
    <div className="min-h-0 flex-1 overflow-hidden px-4 pt-2 pb-2">
      <div className="flex min-w-0 flex-col gap-2">
        <div
          ref={box}
          role="group"
          tabIndex={0}
          aria-label={`Revenue trend, ${RANGE_LABEL[range].toLowerCase()}. Use the left and right arrow keys to read each point.`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setHover((h) => Math.min(n - 1, (h ?? -1) + 1));
            if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? n) - 1));
          }}
          onBlur={() => setHover(null)}
          className="relative w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-textMuted/40"
          style={{ height: 234 }}
        >
          <svg width={W} height={234} className="block overflow-visible" aria-hidden>
            <defs>
              <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--series-1)" stopOpacity="0.16" />
                <stop offset="1" stopColor="var(--series-1)" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {r.ticks.map((label, i) => {
              const y = 210 - i * 100;
              return (
                <g key={i}>
                  <line x1={x0} x2={x1} y1={y} y2={y} className={i === 0 ? "stroke-borderDark" : "stroke-borderDark/60"} strokeWidth="1" />
                  <text x="40" y={y} dy="0.32em" textAnchor="end" className="fill-textMuted text-micro tabular-nums">
                    {label}
                  </text>
                </g>
              );
            })}
            {r.rows.map(([m], i) => (
              <text key={m + i} x={xs[i]} y="228" textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} className="fill-textMuted text-micro">
                {m}
              </text>
            ))}
            <path d={`${line} L${x1} 210 L${x0} 210 Z`} fill={`url(#${gid})`} className="chart-fade" />
            <path d={line} fill="none" stroke="var(--series-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="chart-draw" />
            {hover != null ? (
              <g>
                <line x1={xs[hover]} x2={xs[hover]} y1="10" y2="210" className="stroke-textMuted/50" strokeWidth="1" />
                <circle cx={xs[hover]} cy={ys[hover]} r="4" fill="var(--series-1)" className="stroke-card" strokeWidth="2" />
              </g>
            ) : (
              <circle cx={xs[n - 1]} cy={ys[n - 1]} r="4" fill="var(--series-1)" className="stroke-card chart-fade-late" strokeWidth="2" />
            )}
            <rect x={x0} y="0" width={Math.max(0, x1 - x0)} height="234" fill="transparent" style={{ touchAction: "pan-y" }} onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
          </svg>
          <div
            role="presentation"
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-0 z-10 flex w-max max-w-[220px] flex-col gap-1 rounded-lg border border-borderDark bg-appBg px-2.5 py-2 shadow-xl transition-opacity duration-(--motion-fast)",
              hover != null ? "opacity-100" : "opacity-0",
            )}
            style={hover != null && flip ? { right: W - xs[hover] + 12, top: 8 } : { left: hover != null ? xs[hover] + 12 : 60, top: 8 }}
          >
            <span className="text-caption text-textMuted">{r.rows[hover ?? 0][0]}</span>
            <span className="flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: "var(--series-1)" }} />
              <span className="text-label font-medium text-textPrimary tabular-nums">{r.rows[hover ?? 0][1]}</span>
              <span className="truncate text-caption text-textMuted">Revenue</span>
            </span>
          </div>
        </div>
        <table className="sr-only">
          <caption>Revenue trend, {RANGE_LABEL[range].toLowerCase()}</caption>
          <thead>
            <tr>
              <th />
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {r.rows.map(([m, v]) => (
              <tr key={m}>
                <th>{m}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RevenuePanel({ c, onBilling }: { c: CustomerDetail; onBilling: () => void }) {
  const [range, setRange] = useState<Range>("12M");
  const r = c.rev?.[range];
  return (
    <section className="@container flex size-full min-w-0 flex-col overflow-hidden rounded-lg border border-borderDark bg-card">
      <PanelHead title="Revenue trend" onBilling={onBilling}>
        <div role="group" aria-label="Time range" className="flex h-control shrink-0 rounded-md border border-borderDark p-0.5">
          {(["3M", "6M", "12M"] as Range[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-label={RANGE_LABEL[k]}
              aria-pressed={range === k}
              onClick={() => setRange(k)}
              className={cn(
                "flex min-w-8 items-center justify-center rounded-[5px] px-1.5 text-caption tabular-nums transition-colors duration-(--motion-fast)",
                range === k ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary",
              )}
            >
              {k}
            </button>
          ))}
        </div>
      </PanelHead>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{r && <RevenueChart key={range} r={r} range={range} />}</div>
    </section>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "Since May 2022" → "4 yrs", counted to today like theirs (the crawl caught some as "—"). */
function companyAge(badge: string | null | undefined) {
  const m = badge?.match(/^Since (\w+) (\d{4})$/);
  if (!m) return null;
  const now = new Date();
  const months = (now.getFullYear() - Number(m[2])) * 12 + now.getMonth() - MONTHS.indexOf(m[1]);
  const y = Math.floor(months / 12);
  return `${y} ${y === 1 ? "yr" : "yrs"}`;
}

export function Overview({ c, onBilling }: { c: CustomerDetail; onBilling: () => void }) {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const metrics = c.cards.filter((k) => k.label).map((k) => (k.key === "company-age" ? { ...k, value: companyAge(k.badge) ?? k.value } : k));
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <div className="flex flex-row items-center gap-1">
        <h2 className="grow px-1 text-label leading-5 text-textPrimary">Overview</h2>
        <GhostButton icon={RefreshCw} label="Refresh" hideLabel />
        <GhostButton icon={Pencil} label={editing ? "Done" : "Edit Cards"} pressed={editing} onClick={() => setEditing((e) => !e)} />
        <GhostButton icon={Plus} label="Add Card" onClick={() => setAdding(true)} />
      </div>
      <div className="animate-fade" style={{ containerType: "inline-size" }}>
        <div className="dash-grid dash-grid-panel">
          {metrics.map((k) => (
            <div key={k.key} className={cn("dash-cell relative rounded-lg transition-opacity duration-(--motion-base)", editing && "ring-1 ring-borderDark ring-offset-2 ring-offset-appBg")} style={{ "--w": 3, "--w2": 2, "--h": 2 } as React.CSSProperties}>
              <div className="size-full">
                <MetricCard card={k} c={c} />
              </div>
            </div>
          ))}
          <div className="dash-cell relative rounded-lg transition-opacity duration-(--motion-base)" style={{ "--w": 6, "--w2": 2, "--h": 4 } as React.CSSProperties}>
            <div className="size-full">
              <section className="@container flex size-full min-w-0 flex-col overflow-hidden rounded-lg border border-borderDark bg-card">
                <PanelHead title="Payments per month" onBilling={onBilling} />
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                  <PaymentsChart c={c} />
                </div>
              </section>
            </div>
          </div>
          <div className="dash-cell relative rounded-lg transition-opacity duration-(--motion-base)" style={{ "--w": 6, "--w2": 2, "--h": 4 } as React.CSSProperties}>
            <div className="size-full">
              <RevenuePanel c={c} onBilling={onBilling} />
            </div>
          </div>
        </div>
      </div>
      <AddCardDrawer open={adding} onClose={() => setAdding(false)} name={c.name} />
    </div>
  );
}
