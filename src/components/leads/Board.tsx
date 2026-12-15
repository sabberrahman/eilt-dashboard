"use client";

// Kanban layout: one lane per stage, cards keep the list order, drag a card to move its stage.
// The drag is pointer-driven, as theirs: past 5px the card dims in place, a tilted copy follows the
// pointer and the lane under it lights up. Keyboard: Space picks a card up, arrows pick the lane,
// Space drops, Escape cancels.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { avatarBg, cn } from "@/components/ui";
import type { Lead, LeadStage } from "@/data/leads";
import { QuietChip, SmallChip, STAGE_DOT } from "./parts";
import { moveStage } from "./store";

const HINT_ID = "lead-board-drag-hint";

function CardBody({ l, lifted }: { l: Lead; lifted?: boolean }) {
  return (
    <div
      className={cn(
        "flex cursor-grab flex-col gap-3 rounded-lg border border-borderDark bg-card p-4 shadow-xs transition-[border-color,box-shadow] hover:border-textMuted/40 hover:shadow-sm active:cursor-grabbing",
        lifted && "-rotate-2 cursor-grabbing shadow-lg",
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span aria-hidden className={cn("shrink-0 rounded-chip", `mesh-g${l.mesh}`)} style={{ width: 16, height: 16 }} />
        <span className="min-w-0 flex-1 truncate text-label font-medium text-textPrimary">{l.company}</span>
        {l.quiet != null && <QuietChip days={l.quiet} />}
      </div>
      <span className="line-clamp-2 text-caption text-textSecondary">{l.next}</span>
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption text-textPrimary tabular-nums">
          ${l.value.toLocaleString("en-US")} <span className="text-textMuted">· {l.prob}%</span>
        </span>
        <span className="text-caption text-textMuted tabular-nums">{l.close}</span>
      </div>
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="size-4 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(l.owner)} />
        <span className="truncate text-caption text-textSecondary">{l.ownerName}</span>
        {l.upsell && <SmallChip className="ml-auto">Upsell</SmallChip>}
      </span>
    </div>
  );
}

type Drag = { id: string; from: LeadStage; dx: number; dy: number; x: number; y: number; w: number; keyboard?: boolean };

export function Board({ rows, stages }: { rows: Lead[]; stages: LeadStage[] }) {
  const router = useRouter();
  const [drag, setDrag] = useState<Drag | null>(null);
  const [over, setOver] = useState<LeadStage | null>(null);
  const lanes = useRef(new Map<LeadStage, HTMLElement>());
  const press = useRef<{ id: string; from: LeadStage; x: number; y: number; el: HTMLElement } | null>(null);
  const moved = useRef(false);

  const laneAt = (x: number, y: number) => {
    for (const [s, el] of lanes.current) {
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return s;
    }
    return null;
  };

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const p = press.current;
      if (!p) return;
      if (!moved.current) {
        if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 5) return;
        moved.current = true;
        const r = p.el.getBoundingClientRect();
        setDrag({ id: p.id, from: p.from, dx: p.x - r.left, dy: p.y - r.top, x: e.clientX, y: e.clientY, w: r.width });
      }
      setDrag((d) => (d ? { ...d, x: e.clientX, y: e.clientY } : d));
      setOver(laneAt(e.clientX, e.clientY));
    };
    const up = (e: PointerEvent) => {
      const p = press.current;
      press.current = null;
      if (!p || !moved.current) return;
      const to = laneAt(e.clientX, e.clientY);
      if (to && to !== p.from) moveStage([p.id], to);
      setDrag(null);
      setOver(null);
      // The click that follows a drag does not open the card.
      window.setTimeout(() => (moved.current = false), 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const keyDown = (e: React.KeyboardEvent, l: Lead) => {
    if (e.key === "Enter" && !drag) return router.push(`/leads/${l.id}`);
    if (e.key === " ") {
      e.preventDefault();
      if (!drag) {
        setDrag({ id: l.id, from: l.stage, dx: 0, dy: 0, x: 0, y: 0, w: 0, keyboard: true });
        setOver(l.stage);
      } else {
        if (over && over !== drag.from) moveStage([drag.id], over);
        setDrag(null);
        setOver(null);
      }
      return;
    }
    if (!drag?.keyboard) return;
    if (e.key === "Escape") {
      setDrag(null);
      setOver(null);
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const i = stages.indexOf(over ?? drag.from) + (e.key === "ArrowRight" ? 1 : -1);
      if (i >= 0 && i < stages.length) setOver(stages[i]);
    }
  };

  const lifted = drag && !drag.keyboard ? rows.find((r) => r.id === drag.id) : undefined;

  return (
    <div className={cn("flex min-h-0 flex-1 animate-fade flex-col", drag && "select-none")}>
      <div id={HINT_ID} hidden>
        To pick up a lead card, press the space bar. While dragging, use the arrow keys to move it to another stage. Press space again to drop it there, or press escape to
        cancel.
      </div>
      <div role="region" aria-label="Leads board" className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 gap-5 overflow-auto px-6 pt-5 pb-6">
          {stages.map((s) => {
            const items = rows.filter((r) => r.stage === s);
            const total = items.reduce((a, r) => a + r.value, 0);
            return (
              <section
                key={s}
                ref={(el) => {
                  if (el) lanes.current.set(s, el);
                  else lanes.current.delete(s);
                }}
                aria-label={`${s}, ${items.length} lead${items.length === 1 ? "" : "s"}`}
                className={cn(
                  "flex h-fit min-h-[160px] w-[300px] shrink-0 flex-col gap-2.5 rounded-xl p-2.5 transition-[box-shadow,background-color] duration-(--motion-base)",
                  drag && over === s ? "bg-sidebarActive ring-1 ring-textMuted/30" : "bg-panelBg",
                )}
              >
                <header className="flex flex-col px-1.5 py-1">
                  <span className="flex items-center gap-2">
                    <span className={cn("size-1.5 shrink-0 rounded-full", STAGE_DOT[s])} />
                    <span className="truncate text-label font-medium text-textPrimary">{s}</span>
                    <span className="text-caption text-textMuted tabular-nums">{items.length}</span>
                    <span className="ml-auto text-caption text-textPrimary tabular-nums">${total.toLocaleString("en-US")}</span>
                  </span>
                </header>
                {items.map((l) => (
                  <div
                    key={l.id}
                    role="button"
                    tabIndex={0}
                    data-flip-id={l.id}
                    aria-roledescription="draggable lead card"
                    aria-describedby={HINT_ID}
                    aria-disabled={false}
                    aria-pressed={drag?.id === l.id || undefined}
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      press.current = { id: l.id, from: s, x: e.clientX, y: e.clientY, el: e.currentTarget };
                    }}
                    onClick={() => !moved.current && router.push(`/leads/${l.id}`)}
                    onKeyDown={(e) => keyDown(e, l)}
                    className={cn("crm-focus rounded-lg transition-opacity outline-none", drag?.id === l.id && "opacity-40")}
                  >
                    <CardBody l={l} />
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      </div>
      {lifted &&
        createPortal(
          <div className="pointer-events-none fixed top-0 left-0 z-[60]" style={{ width: drag!.w, transform: `translate3d(${drag!.x - drag!.dx}px, ${drag!.y - drag!.dy}px, 0)` }}>
            <CardBody l={lifted} lifted />
          </div>,
          document.body,
        )}
    </div>
  );
}
