"use client";

// The Network map. Companies sit on a golden-angle spiral (busiest first), their people in a small
// ring around each, and the four teammates in the middle with a curved thread to everyone they are
// in touch with. Clicking a company focuses it: the company in the middle, its people on a ring,
// and only the teammates who know them on an outer ring. Plain DOM nodes inside one transformed
// layer, threads in an overflow-visible SVG. Drag to pan, wheel or +/− to zoom, 0 to fit.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Maximize, Minus, Plus, Search, X } from "lucide-react";
import { avatarBg } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { TEAM_AVATAR } from "@/data/network";
import type { NetPerson, Strength } from "@/data/network-types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";

const GA = Math.PI * (3 - Math.sqrt(5));
const RING: Record<Strength, string> = { Strong: "ring-emerald-500", Good: "ring-sky-500", Weak: "ring-amber-500", Cold: "ring-borderDark" };
const TEAM_ORDER = ["Jane Moore", "John Harry", "Lily Sinh Katty", "Veronica Han"];
// Fit: the node box grows by 60 world units above (and at the sides) and 70 below, then fills the
// screen between 52px from the top and 72px from the bottom (the zoom bar), never past 140%.
const FIT = { top: 52, bottom: 72, side: 52, mTop: 60, mBottom: 70, mSide: 60, max: 1.4 };
const MIN_Z = 0.1;
const MAX_Z = 4;

type Pt = { x: number; y: number };
type Company = { name: string; mesh: number | null; people: NetPerson[]; at: Pt };
type Team = { name: string; first: string; avatar: number; count: number; at: Pt };
type Thread = { who: string; id: string; count: number; d: string };
type Layout = { companies: Company[]; nodes: Map<string, { p: NetPerson; at: Pt }>; team: Team[]; threads: Thread[] };

const knows = (p: NetPerson, who: string) => p.known.some((k) => k.name === who && k.count != null);

function curve(s: Pt, e: Pt) {
  const dx = e.x - s.x;
  const dy = e.y - s.y;
  return `M${s.x},${s.y} Q${(s.x + e.x) / 2 - dy * 0.12},${(s.y + e.y) / 2 + dx * 0.12} ${e.x},${e.y}`;
}

function threadsFor(people: NetPerson[], team: Team[], nodes: Layout["nodes"]): Thread[] {
  return people.flatMap((p) =>
    p.known
      .filter((k) => k.count != null)
      .flatMap((k) => {
        const t = team.find((m) => m.name === k.name);
        return t ? [{ who: k.name, id: p.id, count: k.count!, d: curve(t.at, nodes.get(p.id)!.at) }] : [];
      }),
  );
}

function groups(people: NetPerson[]) {
  const g = new Map<string, NetPerson[]>();
  for (const p of people) g.set(p.company, [...(g.get(p.company) ?? []), p]);
  return [...g.entries()].sort((a, b) => b[1].length - a[1].length || a[0].toLowerCase().localeCompare(b[0].toLowerCase()));
}

function fullLayout(people: NetPerson[]): Layout {
  const nodes: Layout["nodes"] = new Map();
  const companies = groups(people).map(([name, ps], i) => {
    const r = 260 + 64 * Math.sqrt(i);
    const th = i * GA;
    const at = { x: r * Math.cos(th), y: r * Math.sin(th) };
    const pr = ps.length === 1 ? 40 : 30;
    ps.forEach((p, j) => {
      const a = th + Math.PI + (j * 2 * Math.PI) / ps.length;
      nodes.set(p.id, { p, at: { x: at.x + pr * Math.cos(a), y: at.y + pr * Math.sin(a) } });
    });
    return { name, mesh: ps[0].mesh, people: ps, at };
  });
  const team = TEAM_ORDER.map((name, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    return { name, first: name.split(" ")[0], avatar: TEAM_AVATAR[name], count: people.filter((p) => knows(p, name)).length, at: { x: 90 * Math.cos(a), y: 90 * Math.sin(a) } };
  });
  return { companies, nodes, team, threads: threadsFor(people, team, nodes) };
}

function focusLayout(c: Company): Layout {
  const nodes: Layout["nodes"] = new Map();
  const n = c.people.length;
  c.people.forEach((p, j) => {
    const a = -Math.PI / 2 + (j * 2 * Math.PI) / n;
    nodes.set(p.id, { p, at: { x: 150 * Math.cos(a), y: 150 * Math.sin(a) } });
  });
  const who = TEAM_ORDER.filter((name) => c.people.some((p) => knows(p, name)));
  const team = who.map((name, k) => {
    const a = -Math.PI / 2 + 0.3 + (k * 2 * Math.PI) / who.length;
    return { name, first: name.split(" ")[0], avatar: TEAM_AVATAR[name], count: c.people.filter((p) => knows(p, name)).length, at: { x: 320 * Math.cos(a), y: 320 * Math.sin(a) } };
  });
  return { companies: [{ ...c, at: { x: 0, y: 0 } }], nodes, team, threads: threadsFor(c.people, team, nodes) };
}

type View = { x: number; y: number; s: number };

function fitView(l: Layout, w: number, h: number): View {
  const pts = [...l.companies.map((c) => c.at), ...[...l.nodes.values()].map((n) => n.at), ...l.team.filter((t) => t.count > 0).map((t) => t.at)];
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs) - FIT.mSide;
  const x1 = Math.max(...xs) + FIT.mSide;
  const y0 = Math.min(...ys) - FIT.mTop;
  const y1 = Math.max(...ys) + FIT.mBottom;
  const availH = h - FIT.top - FIT.bottom;
  const s = Math.min(FIT.max, availH / (y1 - y0), (w - 2 * FIT.side) / (x1 - x0));
  return { s, x: w / 2 - ((x0 + x1) / 2) * s, y: FIT.top + (availH - (y1 - y0) * s) / 2 - y0 * s };
}

type Hot = { kind: "person" | "company" | "team"; key: string } | null;

export function NetworkMap({ people, focus, onOpenPerson }: { people: NetPerson[]; focus?: string; onOpenPerson: (p: NetPerson) => void }) {
  const full = useMemo(() => fullLayout(people), [people]);
  const [focusCo, setFocusCo] = useState<string | null>(() => {
    const p = focus ? people.find((x) => x.mapId === focus) : undefined;
    return p?.company ?? null;
  });
  const focused = focusCo ? full.companies.find((c) => c.name === focusCo) : undefined;
  const lay = useMemo(() => (focused ? focusLayout(focused) : full), [focused, full]);

  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [hover, setHover] = useState<Hot>(null);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  const fit = useCallback(() => {
    const el = box.current;
    if (el) setView(fitView(lay, el.clientWidth, el.clientHeight));
  }, [lay]);

  useLayoutEffect(() => {
    fit();
    setPick(null);
    setHover(null);
  }, [fit]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) first = false;
      else fit();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  const zoomAt = useCallback((s: number, at?: Pt) => {
    const el = box.current;
    if (!el) return;
    setView((v) => {
      if (!v) return v;
      const ns = Math.min(MAX_Z, Math.max(MIN_Z, s));
      const px = at?.x ?? el.clientWidth / 2;
      const py = at?.y ?? el.clientHeight / 2;
      return { s: ns, x: px - ((px - v.x) / v.s) * ns, y: py - ((py - v.y) / v.s) * ns };
    });
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      setView((v) => {
        if (!v) return v;
        const ns = Math.min(MAX_Z, Math.max(MIN_Z, v.s * Math.exp(-e.deltaY * 0.0015)));
        const px = e.clientX - r.left;
        const py = e.clientY - r.top;
        return { s: ns, x: px - ((px - v.x) / v.s) * ns, y: py - ((py - v.y) / v.s) * ns };
      });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const showEveryone = () => setFocusCo(null);

  // What is lit: a hovered node wins over the picked teammate.
  const hot: Hot = hover ?? (pick ? { kind: "team", key: pick } : null);
  const lit = useMemo(() => {
    if (!hot) return null;
    const ppl = new Set<string>();
    const cos = new Set<string>();
    const team = new Set<string>();
    if (hot.kind === "team") {
      team.add(hot.key);
      for (const { p } of lay.nodes.values()) if (knows(p, hot.key)) ppl.add(p.id);
    } else {
      const list = hot.kind === "person" ? [lay.nodes.get(hot.key)?.p].filter((x): x is NetPerson => !!x) : (lay.companies.find((c) => c.name === hot.key)?.people ?? []);
      for (const p of list) {
        ppl.add(p.id);
        cos.add(p.company);
        for (const k of p.known) if (k.count != null) team.add(k.name);
      }
    }
    return { ppl, cos, team, kind: hot.kind, key: hot.key };
  }, [hot, lay]);

  const v = view ?? { x: 0, y: 0, s: 1 };
  const labelScale = Math.max(1, 0.8 / v.s);
  const pct = Math.round(v.s * 100);
  const threadWidth = (c: number) => (0.8 + 0.6 * Math.sqrt(c)) / Math.sqrt(v.s);
  const isFocus = !!focused;

  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div
        ref={box}
        tabIndex={0}
        role="application"
        aria-label="Network map. Drag or use the arrow keys to move, plus and minus to zoom, 0 to fit."
        className={cn(
          "relative min-h-0 flex-1 touch-none overflow-hidden outline-none select-none bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)]",
          grabbing ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{ visibility: view ? undefined : "hidden", backgroundSize: `${20 * v.s}px ${20 * v.s}px`, backgroundPosition: `${v.x}px ${v.y}px` }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("[data-ui], [data-node]")) return;
          drag.current = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 3) return;
          if (!d.moved) {
            d.moved = true;
            setGrabbing(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          setView((cur) => cur && { ...cur, x: d.vx + e.clientX - d.x, y: d.vy + e.clientY - d.y });
        }}
        onPointerUp={() => {
          drag.current = null;
          setGrabbing(false);
        }}
        onKeyDown={(e) => {
          const step = 60;
          if (e.key === "ArrowLeft") setView((c) => c && { ...c, x: c.x + step });
          else if (e.key === "ArrowRight") setView((c) => c && { ...c, x: c.x - step });
          else if (e.key === "ArrowUp") setView((c) => c && { ...c, y: c.y + step });
          else if (e.key === "ArrowDown") setView((c) => c && { ...c, y: c.y - step });
          else if (e.key === "+" || e.key === "=") zoomAt(v.s * 1.25);
          else if (e.key === "-" || e.key === "−") zoomAt(v.s / 1.25);
          else if (e.key === "0") fit();
          else if (e.key === "Escape") {
            if (pick) setPick(null);
            else showEveryone();
          } else return;
          e.preventDefault();
        }}
      >
        <div className="absolute top-0 left-0 origin-top-left will-change-transform" style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.s})` }}>
          <svg className="absolute overflow-visible" width="1" height="1" aria-hidden>
            {lay.companies.flatMap((c) =>
              c.people.map((p) => {
                const n = lay.nodes.get(p.id)!.at;
                return (
                  <line
                    key={p.id}
                    x1={c.at.x}
                    y1={c.at.y}
                    x2={n.x}
                    y2={n.y}
                    className={cn("stroke-borderDark transition-opacity duration-(--motion-base)", lit && !lit.ppl.has(p.id) && "opacity-30")}
                    strokeWidth={1}
                  />
                );
              }),
            )}
            {lay.threads.map((t) => {
              const on = !!lit && lit.ppl.has(t.id) && (lit.kind !== "team" || t.who === lit.key);
              return (
                <path
                  key={`${t.who}-${t.id}`}
                  d={t.d}
                  fill="none"
                  className={cn("transition-[opacity,stroke] duration-(--motion-base)", on ? "stroke-textPrimary" : "stroke-textMuted")}
                  strokeWidth={threadWidth(t.count)}
                  opacity={!lit ? 0.22 : on ? 0.8 : 0.04}
                />
              );
            })}
          </svg>
          {lay.companies.map((c) => {
            const labelled = isFocus || (hover?.kind === "company" && hover.key === c.name);
            return (
              <button
                key={c.name}
                type="button"
                data-node="true"
                aria-label={`${c.name}, ${c.people.length} ${c.people.length === 1 ? "person" : "people"}. ${isFocus ? "Show everyone" : "Focus on this company"}`}
                onClick={() => (isFocus ? showEveryone() : setFocusCo(c.name))}
                onPointerEnter={() => setHover({ kind: "company", key: c.name })}
                onPointerLeave={() => setHover(null)}
                className={cn(
                  "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-textMuted/50 transition-opacity duration-(--motion-base)",
                  lit && !lit.cos.has(c.name) && "opacity-25",
                )}
                style={{ left: c.at.x, top: c.at.y }}
              >
                <span className={cn("flex items-center justify-center rounded-lg border border-borderDark bg-card", isFocus ? "p-1.5 shadow-lg" : "p-1 shadow-sm")}>
                  <span className={cn("rounded-md", c.mesh ? `mesh-g${c.mesh}` : "bg-panelBg", isFocus ? "size-10" : "size-6")} />
                </span>
                {labelled && (
                  <span className="absolute top-full mt-1 max-w-36 truncate rounded-full border border-borderDark bg-appBg px-2 text-caption leading-5 whitespace-nowrap text-textSecondary shadow-xs">
                    {c.name}
                  </span>
                )}
              </button>
            );
          })}
          {[...lay.nodes.values()].map(({ p, at }) => {
            const isHover = hover?.kind === "person" && hover.key === p.id;
            const labelled = isFocus || isHover || (hover?.kind === "company" && hover.key === p.company);
            return (
              <button
                key={p.id}
                type="button"
                data-node="true"
                aria-label={`${p.name}, ${p.title ? `${p.title} at ` : ""}${p.company}. ${p.strength}: ${p.why}`}
                onClick={() => onOpenPerson(p)}
                onPointerEnter={() => setHover({ kind: "person", key: p.id })}
                onPointerLeave={() => setHover(null)}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 rounded-full outline-none focus-visible:ring-offset-4 transition-opacity duration-(--motion-base)",
                  lit && !lit.ppl.has(p.id) && "opacity-20",
                )}
                style={{ left: at.x, top: at.y }}
              >
                <span
                  className={cn("block size-6 rounded-full ring-2 ring-offset-2 ring-offset-appBg transition-transform duration-(--motion-base)", RING[p.strength], isHover && "scale-125")}
                  style={avatarBg(p.avatar)}
                />
                {labelled && (
                  <span className="pointer-events-none absolute top-full left-1/2 mt-1.5 -translate-x-1/2 text-tiny leading-4 whitespace-nowrap text-textSecondary [text-shadow:0_0_3px_var(--ac-app-bg),0_0_3px_var(--ac-app-bg)]">
                    {p.name}
                  </span>
                )}
              </button>
            );
          })}
          {lay.team
            .filter((t) => t.count > 0)
            .map((t) => (
              <button
                key={t.name}
                type="button"
                data-node="true"
                aria-pressed={pick === t.name}
                aria-label={`${t.name}, in touch with ${t.count} ${t.count === 1 ? "person" : "people"}. Show their connections`}
                onClick={() => setPick((cur) => (cur === t.name ? null : t.name))}
                onPointerEnter={() => setHover({ kind: "team", key: t.name })}
                onPointerLeave={() => setHover(null)}
                className={cn(
                  "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-textMuted/50 transition-opacity duration-(--motion-base)",
                  lit && !lit.team.has(t.name) && "opacity-30",
                )}
                style={{ left: t.at.x, top: t.at.y }}
              >
                <span
                  className={cn("block size-9 rounded-full border-2 border-appBg shadow-md", pick === t.name && "ring-2 ring-textPrimary ring-offset-2 ring-offset-appBg")}
                  style={avatarBg(t.avatar)}
                />
                <span
                  className="absolute top-full mt-1 origin-top rounded-full bg-brand px-2 text-caption leading-5 whitespace-nowrap text-brandFg shadow-sm"
                  style={{ transform: `scale(${labelScale})` }}
                >
                  {t.first}
                  <span className="ml-1 tabular-nums opacity-70">{t.count}</span>
                </span>
              </button>
            ))}
        </div>
        {focused && (
          <div data-ui="true" className="absolute top-3 left-1/2 -translate-x-1/2">
            <button
              type="button"
              onClick={showEveryone}
              className="flex h-control items-center gap-1.5 rounded-full border border-borderDark bg-appBg py-1 pr-2 pl-3 text-label text-textPrimary shadow-md transition-colors hover:bg-panelBg"
            >
              {focused.name}
              <span className="text-textMuted">· Show everyone</span>
              <X className="size-3.5 text-textMuted" />
            </button>
          </div>
        )}
        <div data-ui="true" className="absolute top-3 right-3 hidden flex-col gap-1.5 rounded-lg border border-borderDark bg-appBg/90 px-3 py-2.5 shadow-sm backdrop-blur md:flex">
          {(
            [
              ["Strong", "bg-emerald-500"],
              ["Good", "bg-sky-500"],
              ["Weak", "bg-amber-500"],
              ["Cold", "bg-textMuted"],
            ] as const
          ).map(([l, c]) => (
            <span key={l} className="flex items-center gap-2 text-caption text-textSecondary">
              <span className={cn("size-2.5 rounded-full", c)} />
              {l}
            </span>
          ))}
          <span className="mt-1 flex items-center gap-2 border-t border-borderDark pt-1.5 text-caption text-textMuted">
            <span className="size-2.5 rounded-full bg-brand" />
            Your team
          </span>
        </div>
        <div data-ui="true" className="absolute bottom-3 left-1/2 -translate-x-1/2">
          <div className="flex items-center gap-1 rounded-xl border border-borderDark bg-appBg p-1.5 shadow-lg">
            <button
              type="button"
              aria-label="Zoom out"
              aria-keyshortcuts="−"
              title="Zoom out · −"
              disabled={v.s <= MIN_Z}
              onClick={() => zoomAt(v.s / 1.25)}
              className="flex size-control-lg shrink-0 items-center justify-center rounded-lg border border-transparent text-textSecondary transition-colors hover:bg-panelBg disabled:pointer-events-none disabled:opacity-40"
            >
              <Minus className="size-4" />
            </button>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Zoom, ${pct}%`}
                  className="flex h-control-lg shrink-0 items-center gap-1.5 rounded-lg border border-borderDark bg-appBg px-2.5 text-label text-textPrimary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
                >
                  <span className="w-10 text-left tabular-nums">{pct}%</span>
                  <ChevronDown className="size-4 text-textMuted" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" sideOffset={7} className="w-52">
                <DropdownMenuItem icon={<Plus />} shortcut="⌘+" onSelect={() => zoomAt(v.s * 1.25)}>
                  Zoom in
                </DropdownMenuItem>
                <DropdownMenuItem icon={<Minus />} shortcut="⌘−" onSelect={() => zoomAt(v.s / 1.25)}>
                  Zoom out
                </DropdownMenuItem>
                <DropdownMenuItem icon={<Search />} shortcut="⌘0" onSelect={() => fit()}>
                  Zoom to fit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {[0.5, 1, 1.5].map((z) => (
                  <DropdownMenuItem key={z} icon={<span className="size-4" />} onSelect={() => zoomAt(z)}>
                    {z * 100}%
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <button
              type="button"
              aria-label="Zoom in"
              aria-keyshortcuts="+"
              title="Zoom in · +"
              disabled={v.s >= MAX_Z}
              onClick={() => zoomAt(v.s * 1.25)}
              className="flex size-control-lg shrink-0 items-center justify-center rounded-lg border border-transparent text-textSecondary transition-colors hover:bg-panelBg disabled:pointer-events-none disabled:opacity-40"
            >
              <Plus className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Fit everyone"
              aria-keyshortcuts="0"
              title="Fit everyone · 0"
              onClick={() => (focused ? showEveryone() : fit())}
              className="flex size-control-lg shrink-0 items-center justify-center rounded-lg border border-transparent text-textSecondary transition-colors hover:bg-panelBg disabled:pointer-events-none disabled:opacity-40"
            >
              <Maximize className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
