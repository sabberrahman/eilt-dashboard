"use client";

import { Check, Search } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { MENU_ITEM_BASE } from "./classes";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";

export type CheckListOption = {
  value: string;
  label: string;
  /** 16px leading visual (logo tile, avatar, dot). */
  icon?: React.ReactNode;
  /** Right-hand count or hint. */
  meta?: React.ReactNode;
};

/** The square tick box used in filter lists: brand-filled with a 12px check when on. */
export function CheckBox({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
        checked ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg",
      )}
    >
      {checked && <Check className="size-3 text-brandFg" />}
    </span>
  );
}

/**
 * Searchable multi-pick list in a popover ("Filter by Customer"): a 40px
 * search row, then tick rows. Arrow keys move, Enter or Space toggles.
 */
export function CheckList({
  trigger,
  options,
  value,
  onValueChange,
  placeholder = "Search",
  empty = "No matches",
  align = "end",
  className,
}: {
  trigger: React.ReactNode;
  options: CheckListOption[];
  value: string[];
  onValueChange: (v: string[]) => void;
  placeholder?: string;
  empty?: React.ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const [q, setQ] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? options.filter((o) => o.label.toLowerCase().includes(s)) : options;
  }, [q, options]);
  const toggle = (v: string) => onValueChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const move = (e: React.KeyboardEvent, from: number) => {
    const rows = [...(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    if (e.key === "ArrowDown") (rows[from + 1] ?? rows[0])?.focus();
    else if (e.key === "ArrowUp") (from <= 0 ? null : rows[from - 1])?.focus();
    else return;
    e.preventDefault();
  };

  return (
    <Popover onOpenChange={(o) => !o && setQ("")}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align={align} flush className={cn("flex w-72 flex-col", className)}>
        <label className="flex h-10 items-center gap-2 border-b border-borderDark px-3">
          <Search className="size-4 shrink-0 text-textMuted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => move(e, -1)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
          />
        </label>
        <div ref={list} className="flex max-h-72 flex-col overflow-y-auto p-1">
          {shown.length === 0 && <div className="px-2 py-6 text-center text-label text-textMuted">{empty}</div>}
          {shown.map((o, i) => {
            const on = value.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                role="menuitemcheckbox"
                aria-checked={on}
                onClick={() => toggle(o.value)}
                onKeyDown={(e) => move(e, i)}
                className={cn(MENU_ITEM_BASE, "h-8 gap-2.5 whitespace-nowrap text-textSecondary hover:text-textPrimary")}
              >
                <CheckBox checked={on} />
                {o.icon}
                <span className="min-w-0 flex-1 truncate text-textPrimary">{o.label}</span>
                {o.meta != null && <span className="shrink-0 text-caption text-textMuted tabular-nums">{o.meta}</span>}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
