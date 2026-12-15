"use client";

import { useRef } from "react";
import { BoardShapes } from "./BoardSvg";
import { bounds, pad, union, type Camera, type Rect, type WbConnector, type WbObject } from "./model";

const W = 200;
const H = 136;

/** The board and the visible area, fitted together into 200×136; click or drag to move there. */
export function Minimap({
  objects, connectors, cam, size, onCenter,
}: {
  objects: WbObject[];
  connectors: WbConnector[];
  cam: Camera;
  size: { w: number; h: number };
  onCenter: (x: number, y: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const content = pad(objects.length ? bounds(objects) : { x: 0, y: 0, w: 0, h: 0 }, 40);
  const view: Rect = { x: -cam.x / cam.s, y: -cam.y / cam.s, w: size.w / cam.s, h: size.h / cam.s };
  const u = union(content, view);
  const m = Math.min(W / u.w, H / u.h);
  const ox = (W - u.w * m) / 2 - u.x * m;
  const oy = (H - u.h * m) / 2 - u.y * m;

  const go = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    onCenter((e.clientX - r.left - ox) / m, (e.clientY - r.top - oy) / m);
  };

  return (
    <div className="absolute right-4 bottom-4 hidden @[66rem]/board:block">
      <div
        ref={ref}
        data-ui="true"
        role="img"
        aria-label="Mini-map of the board. Click to move there."
        className="relative cursor-pointer overflow-hidden rounded-xl border border-borderDark bg-appBg shadow-lg"
        style={{ width: W, height: H }}
        onPointerDown={(e) => {
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          go(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) go(e);
        }}
      >
        {objects.length > 0 && (
          <div
            className="pointer-events-none absolute [&>svg]:size-full"
            style={{ left: content.x * m + ox, top: content.y * m + oy, width: content.w * m, height: content.h * m }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${content.x} ${content.y} ${content.w} ${content.h}`} aria-hidden="true">
              <BoardShapes objects={objects} connectors={connectors} />
            </svg>
          </div>
        )}
        <div
          className="pointer-events-none absolute rounded-[3px] border-[1.5px] border-[var(--ac-highlight)] bg-[var(--ac-highlight)]/8"
          style={{ left: view.x * m + ox, top: view.y * m + oy, width: view.w * m, height: view.h * m }}
        />
      </div>
    </div>
  );
}
