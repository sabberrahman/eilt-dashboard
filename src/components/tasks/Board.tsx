"use client";

// Kanban view: columns by due bucket (plus Done) or by owner. Cards drag with the pointer; the
// column under the pointer lights up and the card lands there on release.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { avatarBg } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import type { Task } from "@/data/tasks";
import { TaskCard, type TaskActions } from "./TaskCard";
import { useFlip } from "./useFlip";

export type Column = { key: string; name: string; dot?: string; avatar?: number; tasks: Task[] };

type Drag = { id: string; from: string; dx: number; dy: number; x: number; y: number; active: boolean; sx: number; sy: number };

export function Board({
  columns,
  groupBy,
  onGroupBy,
  onDrop,
  actions,
  leaving,
}: {
  columns: Column[];
  groupBy: "due" | "owner";
  onGroupBy: (g: "due" | "owner") => void;
  onDrop: (id: string, column: string) => void;
  actions: TaskActions;
  leaving: Set<string>;
}) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const cols = useRef(new Map<string, HTMLElement>());
  const scroller = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  dragRef.current = drag;

  useFlip(scroller, columns.map((c) => c.key + ":" + c.tasks.map((t) => t.id).join(",")).join("|"), groupBy);

  useEffect(() => {
    if (!drag) return;
    const hit = (x: number, y: number) => {
      for (const [key, el] of cols.current) {
        const r = el.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= Math.max(r.bottom, r.top + 160)) return key;
      }
      return null;
    };
    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const active = d.active || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 5;
      setDrag({ ...d, x: e.clientX, y: e.clientY, active });
      if (active) setOver(hit(e.clientX, e.clientY));
    };
    const up = (e: PointerEvent) => {
      const d = dragRef.current;
      if (d?.active) {
        const key = hit(e.clientX, e.clientY);
        if (key && key !== d.from) onDrop(d.id, key);
      }
      setDrag(null);
      setOver(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrag(null);
        setOver(null);
      }
    };
    const root = document.documentElement;
    const prevSelect = root.style.userSelect;
    root.style.userSelect = "none";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("keydown", key);
    return () => {
      root.style.userSelect = prevSelect;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", key);
    };
  }, [drag !== null, onDrop]); // eslint-disable-line react-hooks/exhaustive-deps

  const dragged = drag?.active ? columns.flatMap((c) => c.tasks).find((t) => t.id === drag.id) : undefined;

  return (
    <div role="region" aria-label="Board" className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="flex h-12 shrink-0 items-center gap-3 px-6">
        <span className="shrink-0 text-caption whitespace-nowrap text-textMuted">Group by</span>
        <div role="group" aria-label="Group by" className="flex h-7 shrink-0 rounded-md border border-borderDark p-0.5">
          {(
            [
              ["due", "Due date"],
              ["owner", "Owner"],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              aria-pressed={groupBy === v}
              onClick={() => onGroupBy(v)}
              className={cn("rounded px-2.5 text-caption transition-colors", groupBy === v ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
            >
              {l}
            </button>
          ))}
        </div>
        <span className="hidden truncate text-caption text-textMuted md:inline">
          {groupBy === "due" ? "Drag a card to reschedule it, or into Done to finish it" : "Drag a card to hand it to someone else"}
        </span>
      </div>
      <div ref={scroller} className="flex min-h-0 flex-1 gap-5 overflow-auto px-6 pt-1 pb-6">
        {columns.map((c) => (
          <section
            key={c.key}
            ref={(el) => {
              if (el) cols.current.set(c.key, el);
              else cols.current.delete(c.key);
            }}
            aria-label={`${c.name}, ${c.tasks.length} tasks`}
            className={cn(
              "flex h-fit min-h-[160px] w-[320px] shrink-0 flex-col gap-2.5 rounded-xl p-2.5 transition-[box-shadow,background-color] duration-(--motion-base)",
              over === c.key && drag?.from !== c.key ? "bg-sidebarActive ring-1 ring-textMuted/30" : "bg-panelBg",
            )}
          >
            <header className="flex h-9 items-center gap-2 px-1.5">
              {c.avatar !== undefined ? (
                <span className="size-4 rounded-full bg-gradient-to-br" style={avatarBg(c.avatar)} />
              ) : (
                <span className={cn("size-1.5 rounded-full", c.dot)} />
              )}
              <span className="truncate text-label font-medium text-textPrimary">{c.name}</span>
              <span className="text-caption text-textMuted tabular-nums">{c.tasks.length}</span>
            </header>
            {c.tasks.length === 0 ? (
              <div className="flex min-h-16 flex-1 items-center justify-center rounded-lg border border-dashed border-borderDark text-caption text-textMuted">Drop here</div>
            ) : (
              c.tasks.map((t) => (
                <div
                  key={t.id}
                  role="button"
                  tabIndex={0}
                  aria-roledescription="draggable task"
                  aria-pressed={drag?.active && drag.id === t.id ? true : undefined}
                  className={cn("cursor-grab touch-none transition-opacity active:cursor-grabbing", drag?.active && drag.id === t.id && "opacity-40")}
                  onPointerDown={(e) => {
                    if (e.button !== 0 || (e.target as HTMLElement).closest("a,button")) return;
                    const r = e.currentTarget.getBoundingClientRect();
                    setDrag({ id: t.id, from: c.key, dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, active: false });
                  }}
                >
                  <ul>
                    <TaskCard task={t} actions={actions} leaving={leaving.has(t.id)} />
                  </ul>
                </div>
              ))
            )}
          </section>
        ))}
      </div>
      {dragged &&
        drag &&
        createPortal(
          <div className="pointer-events-none fixed z-[200]" style={{ left: drag.x - drag.dx, top: drag.y - drag.dy }}>
            <ul className="w-[296px] rotate-[-2deg] [&>li]:shadow-xl">
              <TaskCard task={dragged} actions={actions} />
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}
