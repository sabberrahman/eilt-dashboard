"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { cn } from "@/components/ui";
import type { MeetingState } from "./MeetingDrawer";
import { EVENT } from "./parts";
import { DAY_END, DAY_START, HOUR_PX, TODAY, clock, dayNum, hourLabel, isWeekend, shortDate, toHHMM, toMin, wd3 } from "./time";

const COLS = { gridTemplateColumns: "56px repeat(7, minmax(0, 1fr))" };
const HOURS = Array.from({ length: (DAY_END - DAY_START) / 60 }, (_, i) => DAY_START / 60 + i);
const px = (min: number) => (min * HOUR_PX) / 60;

type Placed = { m: MeetingState; s: number; e: number; col: number; cols: number };

/** Overlapping meetings share the column side by side. */
function place(list: MeetingState[], isPast: (m: MeetingState) => boolean): Placed[] {
  const items = list.map((m) => ({ m, s: toMin(m.start), e: toMin(m.end), col: 0, cols: 1 })).sort((a, b) => a.s - b.s || b.e - a.e);
  let group: Placed[] = [];
  let end = -1;
  const flush = () => {
    const n = Math.max(1, ...group.map((g) => g.col + 1));
    group.forEach((g) => (g.cols = n));
    group = [];
  };
  for (const it of items) {
    if (it.s >= end) flush();
    const used = new Set(group.filter((g) => g.e > it.s).map((g) => g.col));
    let c = 0;
    while (used.has(c)) c++;
    it.col = c;
    group.push(it);
    end = Math.max(end, it.e);
  }
  flush();
  // Theirs walks its list as upcoming (soonest first) then past (latest first), so the
  // rise-in stagger runs top-down on coming days and bottom-up on past ones.
  const past = (p: Placed) => isPast(p.m);
  return [...items.filter((p) => !past(p))].concat(items.filter(past).reverse());
}

type Drag = { id: string; x: number; y: number; day: number; start: number; dur: number; moved: boolean };

export function WeekGrid({
  days,
  meetings,
  nowMin,
  isPast,
  onOpen,
  onMove,
  onSlot,
}: {
  days: string[];
  meetings: MeetingState[];
  nowMin: number | null;
  isPast: (m: MeetingState) => boolean;
  onOpen: (id: string) => void;
  onMove: (id: string, date: string, start: number) => void;
  onSlot: (date: string, min: number) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [preview, setPreview] = useState<{ id: string; date: string; start: number } | null>(null);

  // Every week or view change opens the grid at 8 AM (56px down from 7 AM).
  const firstDay = days[0];
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 56;
  }, [firstDay]);

  const shown = meetings.map((m) =>
    preview?.id === m.id ? { ...m, date: preview.date, start: toHHMM(preview.start), end: toHHMM(preview.start + toMin(m.end) - toMin(m.start)) } : m,
  );

  const previewRef = useRef(preview);
  const show = (p: typeof preview) => {
    previewRef.current = p;
    setPreview(p);
  };

  // Window listeners, because the chip re-mounts in another day column mid-drag.
  const down = (e: React.PointerEvent, m: MeetingState) => {
    if (e.button !== 0) return;
    const d: Drag = { id: m.id, x: e.clientX, y: e.clientY, day: days.indexOf(m.date), start: toMin(m.start), dur: toMin(m.end) - toMin(m.start), moved: false };
    drag.current = d;
    const move = (ev: PointerEvent) => {
      if (!grid.current) return;
      const dx = ev.clientX - d.x;
      const dy = ev.clientY - d.y;
      if (!d.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      d.moved = true;
      const colW = (grid.current.clientWidth - 56) / 7;
      const day = Math.min(6, Math.max(0, d.day + Math.round(dx / colW)));
      const start = Math.min(DAY_END - d.dur, Math.max(DAY_START, d.start + Math.round((dy * 60) / HOUR_PX / 30) * 30));
      show({ id: d.id, date: days[day], start });
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      drag.current = null;
      const p = previewRef.current;
      if (!d.moved) onOpen(d.id);
      else if (p && (p.date !== days[d.day] || p.start !== d.start)) onMove(d.id, p.date, p.start);
      show(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid shrink-0 border-b border-borderDark" style={COLS}>
        <span />
        {days.map((d) => (
          <span key={d} className="flex items-center justify-center gap-1.5 border-l border-borderDark py-2.5">
            <span className={cn("text-caption", d === TODAY ? "text-red-500" : "text-textMuted")}>{wd3(d)}</span>
            <span className={cn("flex size-7 items-center justify-center rounded-full text-label tabular-nums", d === TODAY ? "bg-red-500 font-medium text-white" : "text-textPrimary")}>
              {dayNum(d)}
            </span>
          </span>
        ))}
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div ref={grid} className="relative grid" style={{ ...COLS, height: px(DAY_END - DAY_START) }}>
          <div className="relative">
            {HOURS.map((h, i) => (
              <span key={h} className="absolute right-2 -translate-y-1/2 text-micro text-textMuted tabular-nums" style={{ top: i * HOUR_PX }}>
                {i ? hourLabel(h) : ""}
              </span>
            ))}
          </div>
          {days.map((d) => (
            <div key={d} className={cn("relative border-l border-borderDark", isWeekend(d) && "bg-panelBg/40")}>
              {HOURS.map((h, i) => (
                <button
                  key={h}
                  type="button"
                  aria-label={`New meeting ${shortDate(d)} ${clock(h * 60)}`}
                  onClick={() => onSlot(d, h * 60)}
                  className="group absolute inset-x-0 border-t border-borderDark/70 transition-colors hover:bg-panelBg/60"
                  style={{ top: i * HOUR_PX, height: HOUR_PX }}
                >
                  <Plus className="absolute top-1.5 right-1.5 size-3.5 text-textMuted opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              ))}
              {place(shown.filter((m) => m.date === d), isPast).map(({ m, s, e, col, cols }, i) => {
                const past = isPast(m);
                const dur = e - s;
                const dragging = preview?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    title={past ? undefined : "Drag to move"}
                    onClick={(ev) => (past || ev.detail === 0) && onOpen(m.id)}
                    onPointerDown={past ? undefined : (ev) => down(ev, m)}
                    className={cn(
                      "absolute flex animate-[nw-rise_400ms_var(--ease-smooth)_both] touch-none flex-col gap-0.5 overflow-hidden rounded-lg border-l-[3px] px-2 py-1 text-left transition-[box-shadow,transform,opacity] hover:z-20 hover:shadow-md",
                      EVENT[m.color],
                      dragging ? "z-30 cursor-grabbing shadow-lg ring-1 ring-highlight" : "z-10 shadow-xs",
                      past ? "opacity-60" : !dragging && "cursor-grab",
                    )}
                    style={{
                      top: px(s - DAY_START) + 1,
                      height: px(dur) - 3,
                      left: `calc(${(col * 100) / cols}% + 3px)`,
                      width: `calc(${100 / cols}% - 6px)`,
                      animationDelay: `${i * 40}ms`,
                    }}
                  >
                    <span className="flex items-center gap-1 truncate text-caption leading-4 font-medium">
                      <span className="truncate">{m.title}</span>
                      {m.agent && <AgentMark agent={m.agent} className="ml-auto size-3 shrink-0" />}
                    </span>
                    {dur > 30 && (
                      <span className="truncate text-micro tabular-nums opacity-75">
                        {clock(s)} – {clock(e)}
                      </span>
                    )}
                    {dur >= 60 && (
                      <span className="flex items-center gap-1 truncate text-micro opacity-75">
                        <span className={`size-3 shrink-0 rounded-[3px] mesh-g${m.customer.mesh}`} />
                        <span className="truncate">{m.customer.name}</span>
                      </span>
                    )}
                  </button>
                );
              })}
              {d === TODAY && nowMin !== null && nowMin >= DAY_START && nowMin <= DAY_END && (
                <span className="pointer-events-none absolute inset-x-0 z-30" style={{ top: px(nowMin - DAY_START) }}>
                  <span className="absolute -top-[5px] -left-[5px] size-2.5 rounded-full bg-red-500" />
                  <span className="block h-0.5 bg-red-500" />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
