"use client";

// Views added from "+ View": Gallery, Folders, Map and Timeline.
import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, FolderOpen, Minus, Plus, RotateCcw, Users, X } from "lucide-react";
import { cn } from "@/components/ui";
import type { CustomerRow } from "@/data/customers";
import { CITY_XY, LAND_ROWS } from "@/data/customers-map";
import { Flag } from "./Flag";
import { MESH } from "./tones";
import { GROWTH_TONE, TAG_TONE, growthTextCls } from "./cells";
import { country, monthNum } from "./filters";

const growthTitle = (c: CustomerRow) => (c.growth.tone === "new" ? "No payments in the 6 months before, so nothing to compare" : "Last 6 months vs the 6 before");

function Growth({ c, wide }: { c: CustomerRow; wide?: boolean }) {
  return (
    <span title={growthTitle(c)} className={cn("tabular-nums", growthTextCls(c), wide && "w-16 shrink-0 text-right", "text-caption")}>
      {c.growth.text}
    </span>
  );
}

function Rating({ c }: { c: CustomerRow }) {
  return (
    <span className={cn("inline-flex h-4.25 shrink-0 items-center rounded-chip border px-1.5 text-micro leading-none whitespace-nowrap", GROWTH_TONE[c.growth.label])}>
      {c.growth.label}
    </span>
  );
}

function Tags({ tags, max = 3 }: { tags: string[]; max?: number }) {
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-1">
      {tags.slice(0, max).map((t) => (
        <span key={t} className={cn("inline-flex h-4.25 items-center rounded-chip border bg-panelBg px-1.5 text-micro leading-none", TAG_TONE[t])}>
          {t}
        </span>
      ))}
      {tags.length > max && <span className="text-micro text-textMuted">+{tags.length - max}</span>}
    </span>
  );
}

/* ── Gallery ─────────────────────────────────────────── */

export function GalleryView({ rows }: { rows: CustomerRow[] }) {
  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div role="region" aria-label="Gallery" className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-4 md:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {rows.map((c) => (
            <Link
              key={c.id}
              href={`/customers/${c.id}`}
              data-flip-id={c.id}
              className="crm-focus flex flex-col rounded-xl border border-borderDark bg-appBg transition-[box-shadow,transform,border-color] duration-(--motion-base) ease-smooth hover:-translate-y-0.5 hover:border-textMuted/40 hover:shadow-md"
            >
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={cn("size-9 shrink-0 rounded-lg", MESH[c.mesh])} />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-body leading-5 font-medium text-textPrimary">{c.name}</span>
                    <span className="truncate text-caption text-textMuted">
                      <Flag country={c.flag} className="mr-1.5 inline-block size-3.5 shrink-0 rounded-full align-[-3px] ring-[0.5px] ring-black/10 dark:ring-white/15" />
                      {c.location}
                    </span>
                  </span>
                </div>
                <Tags tags={c.tags} />
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-borderDark pt-3">
                  <span className="flex items-center gap-1.5 text-caption text-textMuted">
                    <Users className="size-3.5" />
                    {c.employees}
                  </span>
                  <span className="flex items-center gap-2">
                    <Growth c={c} />
                    <Rating c={c} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Folders ─────────────────────────────────────────── */

export function FoldersView({ rows }: { rows: CustomerRow[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const folders = useMemo(() => {
    const m = new Map<string, CustomerRow[]>();
    for (const c of rows) m.set(country(c), [...(m.get(country(c)) ?? []), c]);
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [rows]);
  const inside = open ? (folders.find((f) => f[0] === open)?.[1] ?? []) : [];
  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="flex min-h-0 flex-1 flex-col">
        <nav aria-label="Folder path" className="flex h-10 shrink-0 items-center gap-1 border-b border-borderDark px-4 text-label">
          <button type="button" onClick={() => setOpen(null)} className={cn("rounded px-1 transition-colors hover:text-textPrimary", open ? "text-textMuted" : "text-textPrimary")}>
            All folders
          </button>
          <span className="text-caption text-textMuted">· by country</span>
          {open && (
            <>
              <ChevronRight className="size-3.5 text-textMuted" />
              <span key={open} className="flex animate-fade items-center gap-1.5 text-textPrimary">
                <FolderOpen className="size-4 text-textMuted" />
                {open}
              </span>
            </>
          )}
        </nav>
        {open ? (
          <ul key={open} className="min-h-0 flex-1 animate-fade overflow-y-auto">
            {inside.map((c) => (
              <li key={c.id}>
                <Link href={`/customers/${c.id}`} className="crm-focus flex h-14 items-center gap-3 border-b border-borderDark px-4 transition-colors hover:bg-panelBg">
                  <span className={cn("size-8 shrink-0 rounded-lg border border-borderDark", MESH[c.mesh])} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-label text-textPrimary">{c.name}</span>
                    <span className="truncate text-caption text-textMuted">
                      {c.location} · {c.employees} employees
                    </span>
                  </span>
                  <span className="hidden md:flex">
                    <Tags tags={c.tags} max={2} />
                  </span>
                  <Growth c={c} wide />
                  <Rating c={c} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="min-h-0 flex-1 animate-fade overflow-y-auto p-4 md:p-6">
            <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {folders.map(([name, list]) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => setOpen(name)}
                    className="group flex w-full flex-col gap-3 rounded-xl border border-borderDark bg-appBg p-4 text-left transition-[box-shadow,transform,border-color] duration-(--motion-base) ease-smooth hover:-translate-y-0.5 hover:border-textMuted/40 hover:shadow-md"
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-label text-textPrimary">
                        <Flag country={list[0].flag} className="mr-1.5 inline-block size-4 shrink-0 rounded-full align-[-3px] ring-[0.5px] ring-black/10 dark:ring-white/15" />
                        {name}
                      </span>
                      <span className="text-caption text-textMuted tabular-nums">
                        {list.length} {list.length === 1 ? "customer" : "customers"}
                      </span>
                    </span>
                    <span className="flex -space-x-1.5">
                      {list.slice(0, 6).map((c) => (
                        <span key={c.id} title={c.name} className={cn("size-5 rounded-md border-2 border-appBg", MESH[c.mesh])} />
                      ))}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Timeline ────────────────────────────────────────── */

export function TimelineView({ rows }: { rows: CustomerRow[] }) {
  const years = useMemo(() => {
    const sorted = [...rows].sort((a, b) => monthNum(a.founded) - monthNum(b.founded));
    const m = new Map<string, CustomerRow[]>();
    for (const c of sorted) {
      const y = String(Math.floor(monthNum(c.founded) / 100));
      m.set(y, [...(m.get(y) ?? []), c]);
    }
    return [...m.entries()];
  }, [rows]);
  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div role="region" aria-label="Timeline" className="min-h-0 flex-1 overflow-y-auto">
        <ol className="flex w-full flex-col px-4 py-8 md:px-8 lg:px-10">
          {years.map(([y, list], i) => (
            <li key={y} className="grid grid-cols-[64px_32px_1fr] md:grid-cols-[88px_48px_1fr]">
              <div className="flex flex-col items-end gap-0.5 pt-0.5 whitespace-nowrap">
                <span className="text-heading leading-6 font-medium text-textPrimary tabular-nums">{y}</span>
                <span className="text-caption text-textMuted tabular-nums">{list.length} founded</span>
              </div>
              <div aria-hidden className="relative flex justify-center">
                <span className={cn("absolute w-px bg-borderDark", i === 0 ? "top-2.5" : "top-0", i === years.length - 1 ? "h-2.5" : "bottom-0")} />
                <span className="relative mt-1.5 size-2.5 rounded-full border-2 border-textMuted bg-appBg" />
              </div>
              <ul className="grid grid-cols-1 gap-3 pb-10 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {list.map((c) => (
                  <li key={c.id} className="min-w-0">
                    <Link href={`/customers/${c.id}`} className="crm-focus flex h-14 items-center gap-3 rounded-lg border border-borderDark bg-appBg px-3.5 transition-colors hover:bg-panelBg">
                      <span className={cn("size-7 shrink-0 rounded-lg", MESH[c.mesh])} />
                      <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.name}</span>
                      <Growth c={c} />
                      <Rating c={c} />
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ── Map ─────────────────────────────────────────────── */

/** Land dots as one path of zero-length round-capped segments (one per 5-unit grid cell). */
const LAND_PATH = LAND_ROWS.split(";")
  .map((row, j) =>
    row
      ? row
          .split(",")
          .map((run) => {
            const [s, n] = run.split("+").map(Number);
            let d = "";
            for (let i = s; i < s + n; i++) d += `M${2.5 + 5 * i} ${2.5 + 5 * j}h0`;
            return d;
          })
          .join("")
      : "",
  )
  .join("");

type Place = { city: string; land: string; flag: string; x: number; y: number; rows: CustomerRow[] };

export function MapView({ rows }: { rows: CustomerRow[] }) {
  const [zoom, setZoom] = useState(1);
  const [hover, setHover] = useState<string | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const places = useMemo(() => {
    const m = new Map<string, Place>();
    for (const c of rows) {
      const parts = c.location.split(", ");
      const city = parts[0];
      const xy = CITY_XY[city];
      if (!xy) continue;
      const p = m.get(city) ?? { city, land: parts[1] ?? "", flag: c.flag, x: xy[0], y: xy[1], rows: [] };
      p.rows.push(c);
      m.set(city, p);
    }
    return [...m.values()].sort((a, b) => (a.land || a.city).localeCompare(b.land || b.city));
  }, [rows]);
  // The list reads by country; the pins are drawn newest customer first, as theirs are.
  const pins = useMemo(() => [...places].sort((a, b) => Math.max(...b.rows.map((c) => c.id)) - Math.max(...a.rows.map((c) => c.id))), [places]);
  const countries = new Set(places.map((p) => p.land || p.city)).size;
  const hp = places.find((p) => p.city === hover);
  const picked = places.find((p) => p.city === pick);
  const r = 8.2 / Math.sqrt(zoom);
  // keep the zoom centred on the middle of the map
  const tx = 500 - 500 * zoom;
  const ty = 250 - 250 * zoom;
  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative min-h-[320px] flex-1 overflow-hidden bg-panelBg/40">
          <svg viewBox="0 0 1000 500" role="img" aria-label={`Map of ${rows.length} customers in ${places.length} cities`} className="absolute inset-0 size-full touch-none select-none">
            <g transform={`translate(${tx} ${ty}) scale(${zoom})`} className="transition-transform duration-(--motion-panel) ease-smooth">
              <path d={LAND_PATH} className="stroke-textMuted" strokeWidth={2.1} strokeLinecap="round" opacity={0.55} />
              {pins.map((p) => (
                <g
                  key={p.city}
                  data-place="true"
                  role="button"
                  tabIndex={0}
                  aria-label={`${p.city}: ${p.rows.length} customers`}
                  aria-pressed={pick === p.city}
                  transform={`translate(${p.x} ${p.y})`}
                  onMouseEnter={() => setHover(p.city)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p.city)}
                  onBlur={() => setHover(null)}
                  onClick={() => setPick(p.city)}
                  onKeyDown={(e) => e.key === "Enter" && setPick(p.city)}
                  className="cursor-pointer outline-none [&:focus-visible>circle:last-of-type]:stroke-textPrimary"
                >
                  {pick === p.city && <circle r={r} className="map-ping fill-(--series-1)" />}
                  <circle
                    r={hover === p.city || pick === p.city ? r * 1.25 : r}
                    fill="var(--series-1)"
                    fillOpacity={0.9}
                    stroke="var(--ac-app-bg)"
                    strokeWidth={1.5 / zoom}
                    className="transition-[r] duration-(--motion-base)"
                  />
                </g>
              ))}
            </g>
          </svg>
          {hp && (
            <div
              className="pointer-events-none absolute z-10 w-max max-w-60 -translate-x-1/2 -translate-y-full animate-fade rounded-lg border border-borderDark bg-appBg px-3 py-2 shadow-lg"
              style={{ left: `${((tx + hp.x * zoom) / 1000) * 100}%`, top: `calc(${((ty + hp.y * zoom) / 500) * 100}% - 14px)` }}
            >
              <span className="flex items-center gap-1.5 text-label text-textPrimary">
                <Flag country={hp.flag} />
                {hp.city}
                <span className="text-caption text-textMuted tabular-nums">{hp.rows.length}</span>
              </span>
              <span className="block truncate text-caption text-textMuted">{hp.rows.map((c) => c.name).join(", ")}</span>
            </div>
          )}
          <div className="absolute bottom-3 left-3 flex flex-col overflow-hidden rounded-lg border border-borderDark bg-appBg shadow-xs">
            {[
              { label: "Zoom in", icon: Plus, on: () => setZoom((z) => Math.min(4, z * 1.5)), off: zoom >= 4 },
              { label: "Zoom out", icon: Minus, on: () => setZoom((z) => Math.max(1, z / 1.5)), off: zoom <= 1 },
              { label: "Reset map", icon: RotateCcw, on: () => (setZoom(1), setPick(null)), off: zoom === 1 && !pick },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                aria-label={b.label}
                title={b.label}
                disabled={b.off}
                onClick={b.on}
                className="flex size-8 items-center justify-center border-b border-borderDark text-textSecondary transition-colors last:border-b-0 hover:bg-panelBg disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <b.icon className="size-3.5" />
              </button>
            ))}
          </div>
        </div>
        <aside aria-label="Places" className="flex max-h-[45%] min-h-0 w-full shrink-0 flex-col border-t border-borderDark bg-appBg lg:max-h-none lg:w-80 lg:border-t-0 lg:border-l">
          {picked ? (
            <>
              <div className="flex h-11 shrink-0 items-center gap-2 border-b border-borderDark px-4">
                <Flag country={picked.flag} />
                <span className="min-w-0 flex-1 truncate text-label text-textPrimary">
                  {picked.city}
                  {picked.land && <span className="text-textMuted">, {picked.land}</span>}
                </span>
                <button
                  type="button"
                  aria-label="Show all places"
                  onClick={() => setPick(null)}
                  className="flex size-6 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <div key={picked.city} className="min-h-0 flex-1 animate-fade overflow-y-auto">
                <ul>
                  {picked.rows.map((c) => (
                    <li key={c.id}>
                      <Link href={`/customers/${c.id}`} className="crm-focus flex h-12 items-center gap-3 border-b border-borderDark px-4 transition-colors hover:bg-panelBg">
                        <span className={cn("size-6 shrink-0 rounded-lg border border-borderDark", MESH[c.mesh])} />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-label text-textPrimary">{c.name}</span>
                          <span className="truncate text-caption text-textMuted">{c.location}</span>
                        </span>
                        <Growth c={c} wide />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <>
              <div className="flex h-11 shrink-0 items-center gap-2 border-b border-borderDark px-4">
                <span className="text-label text-textPrimary">
                  {places.length} cities <span className="text-caption text-textMuted">· {countries} countries</span>
                </span>
              </div>
              <div className="min-h-0 flex-1 animate-fade overflow-y-auto">
                <ul className="py-1">
                  {places.map((p) => (
                    <li key={p.city}>
                      <button
                        type="button"
                        onClick={() => setPick(p.city)}
                        onMouseEnter={() => setHover(p.city)}
                        onMouseLeave={() => setHover(null)}
                        className="flex h-9 w-full items-center gap-2.5 px-4 text-left transition-colors hover:bg-panelBg"
                      >
                        <Flag country={p.flag} />
                        <span className="min-w-0 flex-1 truncate text-label text-textPrimary">
                          {p.city}
                          {p.land && <span className="text-textMuted">, {p.land}</span>}
                        </span>
                        <span className="text-caption text-textMuted tabular-nums">{p.rows.length}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
