"use client";

// Floating document window over the library: drag it by the header, resize it from any edge.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Download, Link2, Trash2, X } from "lucide-react";
import { cn } from "@/components/ui";
import { EXT_OF, type DocumentRow } from "@/data/documents";
import { DocIcon } from "./DocIcon";
import { PreviewBody } from "./PreviewBody";

type Box = { left: number; top: number; width: number; height: number };
type Edge = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";

const HANDLES: { edge: Edge; cls: string }[] = [
  { edge: "n", cls: "inset-x-3 top-0 h-1.5 cursor-ns-resize" },
  { edge: "s", cls: "inset-x-3 bottom-0 h-1.5 cursor-ns-resize" },
  { edge: "w", cls: "inset-y-3 left-0 w-1.5 cursor-ew-resize" },
  { edge: "e", cls: "inset-y-3 right-0 w-1.5 cursor-ew-resize" },
  { edge: "nw", cls: "top-0 left-0 size-3 cursor-nwse-resize" },
  { edge: "ne", cls: "top-0 right-0 size-3 cursor-nesw-resize" },
  { edge: "sw", cls: "bottom-0 left-0 size-3 cursor-nesw-resize" },
  { edge: "se", cls: "right-0 bottom-0 size-3 cursor-nwse-resize" },
];

export function PreviewWindow({
  doc,
  onClose,
  onCopy,
  onDownload,
  onDelete,
}: {
  doc: DocumentRow;
  onClose: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onDelete: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [shown, setShown] = useState(false);
  const file = `${doc.title}.${EXT_OF[doc.type]}`;

  // Centre in the page area on open.
  useLayoutEffect(() => {
    const host = ref.current?.offsetParent as HTMLElement | null;
    if (!host) return;
    const w = Math.min(1040, host.clientWidth - 32);
    const h = Math.min(820, host.clientHeight - 32);
    setBox({ left: (host.clientWidth - w) / 2, top: (host.clientHeight - h) / 2, width: w, height: h });
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const drag = (e: React.PointerEvent, edge?: Edge) => {
    if (!box || (e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY, ...box };
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - start.x;
      const dy = ev.clientY - start.y;
      if (!edge) return setBox({ ...box, left: start.left + dx, top: start.top + dy });
      let { left, top, width, height } = start;
      if (edge.includes("e")) width = Math.max(420, start.width + dx);
      if (edge.includes("s")) height = Math.max(320, start.height + dy);
      if (edge.includes("w")) {
        width = Math.max(420, start.width - dx);
        left = start.left + start.width - width;
      }
      if (edge.includes("n")) {
        height = Math.max(320, start.height - dy);
        top = start.top + start.height - height;
      }
      setBox({ left, top, width, height });
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const btn = "flex size-control-lg shrink-0 items-center justify-center rounded-md text-textSecondary transition-colors hover:bg-panelBg";

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal={false}
      aria-label={file}
      data-open={shown}
      className={cn(
        "absolute z-[60] flex flex-col overflow-hidden rounded-popover border border-borderDark bg-appBg shadow-2xl transition-[opacity,scale] duration-(--motion-base) ease-smooth",
        shown ? "scale-100 opacity-100" : "scale-[0.98] opacity-0",
      )}
      style={box ?? { left: 0, top: 0, width: 1040, height: 820, visibility: "hidden" }}
    >
      {HANDLES.map((h) => (
        <div key={h.edge} aria-hidden className={cn("absolute z-10 touch-none", h.cls)} onPointerDown={(e) => drag(e, h.edge)} />
      ))}
      <div
        className="flex h-tabbar shrink-0 cursor-grab items-center gap-2 border-b border-borderDark pr-2 pl-4 select-none active:cursor-grabbing"
        onPointerDown={(e) => drag(e)}
      >
        <DocIcon type={doc.type} />
        <span className="min-w-0 truncate text-body leading-5 font-medium text-textPrimary">{file}</span>
        <span className="hidden min-w-0 shrink truncate text-caption text-textMuted sm:inline">
          {doc.company} · {doc.size} • {doc.uploaded}
        </span>
        <span className="flex-1" />
        <button type="button" title="Copy link" aria-label="Copy link" onClick={onCopy} className={cn(btn, "hover:text-textPrimary")}>
          <Link2 className="size-4" />
        </button>
        <button type="button" title="Download" aria-label="Download" onClick={onDownload} className={cn(btn, "hover:text-textPrimary")}>
          <Download className="size-4" />
        </button>
        <button type="button" title="Delete" aria-label="Delete" onClick={onDelete} className={cn(btn, "hover:text-red-600 dark:hover:text-red-400")}>
          <Trash2 className="size-4" />
        </button>
        <span className="mx-1 h-4 w-px shrink-0 bg-borderDark" />
        <button type="button" title="Close (Esc)" aria-label="Close" onClick={onClose} className={cn(btn, "hover:text-textPrimary")}>
          <X className="size-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 animate-fade overflow-auto bg-panelBg">
        <PreviewBody key={doc.id} doc={doc} />
      </div>
    </div>
  );
}
