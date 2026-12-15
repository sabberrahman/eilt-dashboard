"use client";

import { useEffect, useRef, useState } from "react";
import type { Camera, Person, Rect } from "./model";

const COLORS = ["#8e4ec6", "#12a594", "#e54666", "#0090ff"];
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

type P = [number, number];

/** Teammates' cursors: each drifts to a new spot on the board every few seconds. */
export function Cursors({ people, cam, area, start }: { people: Person[]; cam: Camera; area: Rect; start?: P[] }) {
  const [pos, setPos] = useState<P[]>(() =>
    people.map((_, i) => start?.[i] ?? [area.x + area.w * (0.15 + 0.2 * i), area.y + area.h * (0.3 + 0.15 * i)]),
  );
  const cur = useRef(pos);
  const areaRef = useRef(area);
  useEffect(() => {
    areaRef.current = area;
  }, [area]);

  useEffect(() => {
    const timers: number[] = [];
    let raf = 0;
    const moves = new Map<number, { from: P; to: P; t0: number; dur: number }>();
    const tick = (now: number) => {
      const next = cur.current.map((p, i) => {
        const m = moves.get(i);
        if (!m) return p;
        const t = Math.min(1, (now - m.t0) / m.dur);
        if (t >= 1) moves.delete(i);
        const k = ease(t);
        return [m.from[0] + (m.to[0] - m.from[0]) * k, m.from[1] + (m.to[1] - m.from[1]) * k] as P;
      });
      cur.current = next;
      setPos(next);
      raf = moves.size ? requestAnimationFrame(tick) : 0;
    };
    const schedule = (i: number) => {
      timers[i] = window.setTimeout(() => {
        const a = areaRef.current;
        moves.set(i, { from: cur.current[i], to: [a.x + Math.random() * a.w, a.y + Math.random() * a.h], t0: performance.now(), dur: 1200 + Math.random() * 300 });
        if (!raf) raf = requestAnimationFrame(tick);
        schedule(i);
      }, 2500 + Math.random() * 3000);
    };
    people.forEach((_, i) => schedule(i));
    return () => {
      timers.forEach((t) => clearTimeout(t));
      cancelAnimationFrame(raf);
    };
  }, [people]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {people.map((p, i) => {
        const [x, y] = pos[i] ?? [0, 0];
        const c = COLORS[i % COLORS.length];
        return (
          <div key={p.name} className="absolute top-0 left-0 flex items-start will-change-transform" style={{ transform: `translate(${x * cam.s + cam.x}px, ${y * cam.s + cam.y}px)` }}>
            <svg width="18" height="20" viewBox="0 0 18 20" className="drop-shadow-sm" aria-hidden="true">
              <path d="M2 1.5 L15.5 10 L9 11.2 L5.6 17.5 Z" fill={c} stroke="white" strokeWidth="1.5" />
            </svg>
            <span className="mt-3.5 -ml-1 rounded-md px-1.5 py-0.5 text-caption whitespace-nowrap text-white shadow-sm" style={{ background: c }}>
              {p.name.split(" ")[0]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
