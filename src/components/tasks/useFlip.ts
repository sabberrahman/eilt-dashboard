"use client";

// FLIP: when the list changes, every [data-flip-id] element that moved slides from its old spot
// to the new one (300ms, ease-smooth), measured relative to the scroll container.
import { useLayoutEffect, useRef } from "react";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

export function useFlip(root: React.RefObject<HTMLElement | null>, signature: string, resetKey: string) {
  const prev = useRef(new Map<string, { x: number; y: number }>());
  const lastReset = useRef(resetKey);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const base = el.getBoundingClientRect();
    const sx = el.scrollLeft;
    const sy = el.scrollTop;
    const next = new Map<string, { x: number; y: number }>();
    const animate = lastReset.current === resetKey;
    lastReset.current = resetKey;
    el.querySelectorAll<HTMLElement>("[data-flip-id]").forEach((node) => {
      for (const a of node.getAnimations()) if (a.id === "flip") a.cancel();
      const r = node.getBoundingClientRect();
      const pos = { x: r.left - base.left + sx, y: r.top - base.top + sy };
      const id = node.dataset.flipId!;
      next.set(id, pos);
      const old = prev.current.get(id);
      if (!animate || !old) return;
      const dx = old.x - pos.x;
      const dy = old.y - pos.y;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      const anim = node.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 300, easing: EASE });
      anim.id = "flip";
    });
    prev.current = next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, resetKey]);
}
