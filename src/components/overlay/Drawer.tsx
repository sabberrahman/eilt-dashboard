"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/components/ui/cn";
import { RaisedLayer } from "./layer";

/** Where drawers mount: the app's <main> panel (AppShell gives it this id). */
export const DRAWER_HOST_ID = "app-main";

export type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** aria-label of the panel, e.g. "New agent". */
  label: string;
  /** Header title; defaults to label. Pass header={null} to drop the default header. */
  title?: React.ReactNode;
  /** 16px icon before the title. */
  icon?: React.ReactNode;
  /** Buttons placed before the close button. */
  actions?: React.ReactNode;
  /** Replace the default 48px header entirely. */
  header?: React.ReactNode | null;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  /** Starting and reset width in px. Reference sizes: Help 420, New task 440, New agent 500, app details 612. */
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  resizable?: boolean;
  /** Escape closes the drawer. Default true. */
  closeOnEscape?: boolean;
  className?: string;
  bodyClassName?: string;
};

/**
 * Right-hand panel that slides over the main panel (not the sidebar), 0.3s
 * ease-smooth, with a soft left shadow while open. It stays mounted when
 * closed (inert, off-screen) so it can slide back out. A 8px handle on its
 * left edge resizes it; double-click resets. On phones it becomes a bottom
 * sheet (see .bottom-sheet in theme.css).
 */
export function Drawer({
  open,
  onOpenChange,
  label,
  title,
  icon,
  actions,
  header,
  footer,
  children,
  width = 500,
  minWidth,
  maxWidth,
  resizable = true,
  closeOnEscape = true,
  className,
  bodyClassName,
}: DrawerProps) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [w, setW] = useState(width);
  const [dragging, setDragging] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const min = minWidth ?? Math.max(320, width - 80);

  useEffect(() => setHost(document.getElementById(DRAWER_HOST_ID) ?? document.body), []);

  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      // Leave Escape to any open menu, popover or dialog first.
      if (document.querySelector("[data-radix-popper-content-wrapper], [role=dialog][data-state=open]")) return;
      onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeOnEscape, onOpenChange]);

  const startResize = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = ref.current?.offsetWidth ?? w;
      const limit = maxWidth ?? (ref.current?.parentElement?.clientWidth ?? 1200) - 40;
      setDragging(true);
      const move = (ev: PointerEvent) => setW(Math.round(Math.min(limit, Math.max(min, startW + startX - ev.clientX))));
      const up = () => {
        setDragging(false);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [w, min, maxWidth],
  );

  if (!host) return null;

  return createPortal(
    <RaisedLayer>
    <aside
      ref={ref}
      aria-label={label}
      aria-hidden={!open}
      inert={!open}
      data-open={open}
      data-dragging={dragging}
      className={cn(
        "bottom-sheet absolute top-0 right-0 z-50 flex h-full flex-col border-l border-borderDark bg-appBg transition-transform duration-(--motion-panel) ease-smooth",
        open ? "translate-x-0 drawer-shadow" : "translate-x-full",
        dragging && "transition-none select-none",
        className,
      )}
      style={{ width: w, maxWidth: "100%" }}
    >
      {resizable && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize drawer"
          aria-valuenow={w}
          aria-valuemin={min}
          tabIndex={-1}
          title="Drag to resize · double-click to reset"
          onPointerDown={startResize}
          onDoubleClick={() => setW(width)}
          className="group/resize absolute top-0 -left-1 z-10 flex h-full w-2 cursor-col-resize justify-center outline-none max-md:hidden"
        >
          <span
            className={cn(
              "h-full w-px transition-colors duration-(--motion-fast) group-hover/resize:bg-textMuted/60 group-focus-visible/resize:bg-textMuted",
              dragging ? "bg-textMuted" : "bg-transparent",
            )}
          />
        </div>
      )}
      {header === undefined ? (
        <DrawerHeader icon={icon} title={title ?? label} actions={actions} onClose={() => onOpenChange(false)} />
      ) : (
        header
      )}
      <div className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto", bodyClassName)}>{children}</div>
      {footer}
    </aside>
    </RaisedLayer>,
    host,
  );
}

/** 48px header: icon, title, extra actions, close. */
export function DrawerHeader({
  icon,
  title,
  actions,
  onClose,
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  actions?: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="box-border flex h-tabbar w-full shrink-0 flex-row items-center gap-2 border-b border-borderDark bg-appBg py-2 pr-2 pl-4">
      {icon && <span className="flex shrink-0 text-textMuted [&_svg]:size-4">{icon}</span>}
      <h2 className="min-w-0 grow truncate text-body leading-5 font-medium text-textPrimary">{title}</h2>
      {actions}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="flex size-control-lg items-center justify-center rounded-md transition-colors hover:bg-panelBg"
      >
        <X className="size-4 text-textMuted" />
      </button>
    </div>
  );
}

/** Footer row: hint at the left, buttons at the right (px-4 py-3, hairline on top). */
export function DrawerFooter({ hint, children }: { hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-borderDark px-4 py-3">
      <span className="flex min-w-0 items-center gap-1.5 truncate text-caption text-textMuted">{hint}</span>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}
