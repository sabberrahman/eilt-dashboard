"use client";

// Drag-to-reorder list (Settings › Sidebar). Pointer: grab the handle, a lifted copy follows
// the pointer while the others slide out of the way; the row left behind fades to 30%.
// Keyboard: Space or Return on a handle picks the row up, arrows move it, Space drops, Escape cancels.
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";

export type Handle = {
  onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  "aria-roledescription": string;
  "aria-describedby": string;
  "aria-pressed"?: boolean;
};

type Drag = { id: string; from: number; over: number; dy: number; mode: "pointer" | "keyboard"; rect: DOMRect };

const SLIDE = "transform 200ms ease";

export function SortableList<T extends { id: string }>({
  items,
  label,
  onMove,
  onPreview,
  renderRow,
}: {
  items: T[];
  label: string;
  /** Called on drop with the new order. `via` tells pointer drops (which toast) from keyboard ones. */
  onMove: (next: T[], via: "pointer" | "keyboard") => void;
  /** The order as it would land right now, while a row is held (null when let go). */
  onPreview?: (next: T[] | null) => void;
  /** One row. `overlay` is the lifted copy that follows the pointer. */
  renderRow: (item: T, handle: Handle, overlay?: boolean) => React.ReactNode;
}) {
  const help = useId();
  const refs = useRef(new Map<string, HTMLLIElement>());
  const start = useRef({ y: 0, tops: [] as number[], heights: [] as number[] });
  const [drag, setDrag] = useState<Drag | null>(null);
  const [say, setSay] = useState("");
  const dragRef = useRef(drag);
  dragRef.current = drag;

  const measure = () => {
    const rects = items.map((it) => refs.current.get(it.id)!.getBoundingClientRect());
    start.current.tops = rects.map((r) => r.top);
    start.current.heights = rects.map((r) => r.height);
    return rects;
  };

  /** Where the dragged row lands when its centre is at `centre`. */
  const slotFor = (from: number, centre: number) => {
    const { tops, heights } = start.current;
    let over = from;
    for (let i = 0; i < tops.length; i++) {
      if (i === from) continue;
      const mid = tops[i] + heights[i] / 2;
      if (i > from && centre > mid) over = i;
      if (i < from && centre < mid && over === from) over = i;
    }
    return over;
  };

  const reorder = (d: Drag) => {
    const next = [...items];
    const [moved] = next.splice(d.from, 1);
    next.splice(d.over, 0, moved);
    return next;
  };

  // Pointer drag runs on window listeners so it keeps going outside the handle.
  useEffect(() => {
    if (!drag || drag.mode !== "pointer") return;
    const move = (e: PointerEvent) => {
      const d = dragRef.current!;
      const dy = e.clientY - start.current.y;
      const centre = start.current.tops[d.from] + start.current.heights[d.from] / 2 + dy;
      const over = slotFor(d.from, centre);
      if (over !== d.over) setSay(`Draggable item ${d.id} was moved over droppable area ${items[over].id}.`);
      setDrag({ ...d, dy, over });
    };
    const up = () => {
      const d = dragRef.current!;
      setDrag(null);
      setSay(`Draggable item ${d.id} was dropped over droppable area ${items[d.over].id}`);
      if (d.over !== d.from) onMove(reorder(d), "pointer");
    };
    const cancel = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setDrag(null);
      setSay(`Dragging was cancelled. Draggable item ${dragRef.current!.id} was dropped.`);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up, { once: true });
    window.addEventListener("keydown", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", cancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag?.mode, drag?.id]);

  const handleFor = (it: T, index: number): Handle => ({
    "aria-roledescription": "draggable",
    "aria-describedby": help,
    "aria-pressed": drag?.id === it.id ? true : undefined,
    onPointerDown: (e) => {
      if (e.button !== 0 || drag) return;
      e.preventDefault();
      const rects = measure();
      start.current.y = e.clientY;
      setDrag({ id: it.id, from: index, over: index, dy: 0, mode: "pointer", rect: rects[index] });
      setSay(`Picked up draggable item ${it.id}.`);
    },
    onKeyDown: (e) => {
      const d = drag;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!d) {
          const rects = measure();
          setDrag({ id: it.id, from: index, over: index, dy: 0, mode: "keyboard", rect: rects[index] });
          setSay(`Picked up draggable item ${it.id}.`);
        } else if (d.mode === "keyboard") {
          setDrag(null);
          setSay(`Draggable item ${d.id} was dropped over droppable area ${items[d.over].id}`);
          if (d.over !== d.from) onMove(reorder(d), "keyboard");
        }
      } else if (d?.mode === "keyboard" && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        const over = Math.min(items.length - 1, Math.max(0, d.over + (e.key === "ArrowDown" ? 1 : -1)));
        setDrag({ ...d, over });
        setSay(`Draggable item ${d.id} was moved over droppable area ${items[over].id}.`);
      } else if (d?.mode === "keyboard" && e.key === "Escape") {
        e.preventDefault();
        setDrag(null);
        setSay(`Dragging was cancelled. Draggable item ${d.id} was dropped.`);
      }
    },
  });

  /** How far a resting row slides while another is dragged over it. */
  const shift = (i: number) => {
    if (!drag) return 0;
    const h = start.current.heights[drag.from] ?? 0;
    if (i === drag.from) {
      // The row itself takes the target slot: past every row it jumped over.
      const hs = start.current.heights;
      const span = drag.over > drag.from ? hs.slice(drag.from + 1, drag.over + 1) : hs.slice(drag.over, drag.from);
      const d = span.reduce((a, b) => a + b, 0);
      return drag.over > drag.from ? d : -d;
    }
    if (drag.from < drag.over && i > drag.from && i <= drag.over) return -h;
    if (drag.from > drag.over && i >= drag.over && i < drag.from) return h;
    return 0;
  };

  // Tell the page where the held row would land, so the sidebar preview follows the drag.
  const overKey = drag ? `${drag.id}:${drag.over}` : "";
  useEffect(() => {
    const d = dragRef.current;
    onPreview?.(d ? reorder(d) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overKey]);

  const dragged = drag ? items.find((it) => it.id === drag.id) : undefined;

  return (
    <>
      <ul aria-label={label} className="divide-y divide-borderDark">
        {items.map((it, i) => (
          <li
            key={it.id}
            ref={(el) => {
              if (el) refs.current.set(it.id, el);
              else refs.current.delete(it.id);
            }}
            data-flip-id={it.id}
            className={cn("transition-opacity", drag?.id === it.id && drag.mode === "pointer" && "opacity-30")}
            style={drag ? { transform: `translate3d(0, ${shift(i)}px, 0)`, transition: `${SLIDE}, opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1)`, position: "relative", zIndex: drag.id === it.id ? 1 : undefined } : undefined}
          >
            {renderRow(it, handleFor(it, i))}
          </li>
        ))}
      </ul>
      {drag && dragged && drag.mode === "pointer" && (
        <div
          style={{
            position: "fixed",
            touchAction: "none",
            width: drag.rect.width,
            height: drag.rect.height,
            top: drag.rect.top,
            left: drag.rect.left,
            transform: `translate3d(0px, ${drag.dy}px, 0px)`,
            zIndex: 999,
          }}
        >
          <Fragment>{renderRow(dragged, handleFor(dragged, drag.from), true)}</Fragment>
        </div>
      )}
      <div id={help} hidden>
        To pick up a draggable item, press the space bar. While dragging, use the arrow keys to move the item. Press space again to drop the item in its new position, or press escape to
        cancel.
      </div>
      <div role="status" aria-live="assertive" aria-atomic className="sr-only">
        {say}
      </div>
    </>
  );
}
