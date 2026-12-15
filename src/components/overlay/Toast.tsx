"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/components/ui/cn";

export type ToastAction = { label: string; icon?: React.ReactNode; onClick: () => void };
export type ToastInput = {
  /** 16px icon at the left (Link2, Trash2, Check…). */
  icon?: React.ReactNode;
  message: React.ReactNode;
  /** Buttons after a divider, e.g. Undo. */
  action?: ToastAction;
  /** ms before it leaves. Default 3000, or 4500 with an action. Hover pauses it. */
  duration?: number;
};
type ToastItem = ToastInput & { id: number; leaving: boolean };

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Show a toast bottom-right. Returns its id. */
export function toast(input: ToastInput | string) {
  const t = typeof input === "string" ? { message: input } : input;
  const id = nextId++;
  items = [...items, { ...t, id, leaving: false }];
  emit();
  return id;
}

/** Start the 0.22s exit, then remove. */
export function dismissToast(id: number) {
  if (!items.some((t) => t.id === id && !t.leaving)) return;
  items = items.map((t) => (t.id === id ? { ...t, leaving: true } : t));
  emit();
  setTimeout(() => {
    items = items.filter((t) => t.id !== id);
    emit();
  }, 220);
}

function ToastRow({ t }: { t: ToastItem }) {
  const left = useRef(t.duration ?? (t.action ? 4500 : 3000));
  const started = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || t.leaving) return;
    started.current = Date.now();
    timer.current = setTimeout(() => dismissToast(t.id), left.current);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      left.current -= Date.now() - started.current;
    };
  }, [paused, t.leaving, t.id]);

  return (
    <li
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        "pointer-events-auto flex max-w-full items-center gap-3 rounded-xl border border-borderDark bg-appBg py-2 pl-4 shadow-lg",
        t.action ? "pr-2" : "pr-4",
        t.leaving ? "toast-out" : "toast-in",
      )}
    >
      {t.icon && <span className="flex shrink-0 text-textMuted [&_svg]:size-4">{t.icon}</span>}
      <span className="min-w-0 flex-1 truncate py-1.5 text-label leading-5 text-textPrimary">{t.message}</span>
      {t.action && (
        <>
          <span aria-hidden className="h-6 w-px shrink-0 bg-borderDark" />
          <span className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                t.action!.onClick();
                dismissToast(t.id);
              }}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-borderDark bg-appBg px-2.5 text-label whitespace-nowrap text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary [&_svg]:size-4 [&_svg]:text-textMuted"
            >
              {t.action.icon}
              {t.action.label}
            </button>
          </span>
        </>
      )}
    </li>
  );
}

/** Mount once (AppShell does). Stacks toasts bottom-right, newest last. */
export function Toaster() {
  const list = useSyncExternalStore(subscribe, () => items, () => items);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <ol
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-[90] flex w-[min(420px,calc(100vw-32px))] flex-col items-end gap-2"
    >
      {list.map((t) => (
        <ToastRow key={t.id} t={t} />
      ))}
    </ol>,
    document.body,
  );
}
