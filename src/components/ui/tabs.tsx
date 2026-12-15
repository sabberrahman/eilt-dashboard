"use client";

// Tab bars and segmented controls. Each works controlled (value + onChange) or on its own (defaultValue).
import { useState } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "./cn";

function useTab<T extends string>(items: { value: T }[], value?: T, defaultValue?: T, onChange?: (v: T) => void) {
  const [own, setOwn] = useState<T>(defaultValue ?? items[0]?.value);
  const current = value ?? own;
  const set = (v: T) => {
    if (value === undefined) setOwn(v);
    onChange?.(v);
  };
  return [current, set] as const;
}

type Ctl<T extends string> = { value?: T; defaultValue?: T; onChange?: (v: T) => void; label?: string; className?: string };

/* ── Filter tabs: bordered when active, with optional count (Inbox, Leads, Contracts) ── */

export type FilterTab<T extends string = string> = {
  value: T;
  label: React.ReactNode;
  count?: React.ReactNode;
  icon?: LucideIcon;
  /** Hover title ("Paid in full", "Past the due date"). */
  title?: string;
  /** Classes for the count, e.g. red for Overdue. Default muted. */
  countClassName?: string;
};

export function FilterTabs<T extends string>({ items, value, defaultValue, onChange, label, className }: Ctl<T> & { items: FilterTab<T>[] }) {
  const [cur, set] = useTab(items, value, defaultValue, onChange);
  return (
    <div role="tablist" aria-label={label} className={cn("flex min-w-0 items-center gap-2 overflow-x-auto", className)}>
      {items.map((t) => {
        const on = t.value === cur;
        const Icon = t.icon;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            title={t.title}
            onClick={() => set(t.value)}
            className={cn(
              "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors",
              on ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
              Icon && "max-w-48 animate-fade pr-2.5 pl-2",
            )}
          >
            {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
            <span className={cn("text-label leading-5 whitespace-nowrap", Icon && "truncate")}>{t.label}</span>
            {t.count != null && <span className={cn("text-caption tabular-nums", t.countClassName ?? "text-textMuted")}>{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ── Icon tabs: filled when active (Dashboards, the Agents row) ── */

export type IconTab<T extends string = string> = {
  value: T;
  label: React.ReactNode;
  /** A lucide icon (drawn size-4 muted) or any node, such as an AgentMark. */
  icon?: LucideIcon | React.ReactNode;
  /** Show the ▾ options button on the active tab. */
  menu?: boolean;
};

function isLucide(x: unknown): x is LucideIcon {
  return typeof x === "function" || (typeof x === "object" && x !== null && "render" in x);
}

export function IconTabs<T extends string>({ items, value, defaultValue, onChange, label, className }: Ctl<T> & { items: IconTab<T>[] }) {
  const [cur, set] = useTab(items, value, defaultValue, onChange);
  return (
    <div role="tablist" aria-label={label} className={cn("flex min-w-0 grow items-center gap-1 overflow-x-auto py-1", className)}>
      {items.map((t) => {
        const on = t.value === cur;
        const icon = isLucide(t.icon) ? <t.icon className="size-4 shrink-0 text-textMuted" /> : t.icon;
        const text = <span className={cn("text-label leading-5 whitespace-nowrap", on ? "font-medium text-textPrimary" : "text-textSecondary")}>{t.label}</span>;
        if (t.menu !== undefined)
          return (
            <div key={t.value} className={cn("flex h-control shrink-0 items-center rounded-md transition-colors", on ? "bg-panelBg" : "hover:bg-panelBg")}>
              <button type="button" role="tab" aria-selected={on} onClick={() => set(t.value)} className={cn("flex h-full items-center gap-2 pl-2", on && t.menu ? "pr-1" : "pr-2.5")}>
                {icon}
                {text}
              </button>
              {on && t.menu && (
                <button
                  type="button"
                  aria-label={`${typeof t.label === "string" ? t.label : "Tab"} options`}
                  className="mr-1 flex size-5 items-center justify-center rounded text-textMuted transition-colors hover:bg-sidebarActive hover:text-textPrimary"
                >
                  <ChevronDown className="size-3.5" />
                </button>
              )}
            </div>
          );
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => set(t.value)}
            className={cn(
              "flex h-control shrink-0 flex-row items-center gap-2 rounded-md py-1 pr-2.5 pl-2 transition-colors data-[state=open]:bg-panelBg",
              on ? "bg-panelBg" : "hover:bg-panelBg",
            )}
          >
            {icon}
            {text}
          </button>
        );
      })}
    </div>
  );
}

/* ── Detail tabs: underline that grows in (record pages, 48px bar) ── */

export type DetailTab<T extends string = string> = { value: T; label: React.ReactNode; icon?: LucideIcon; count?: React.ReactNode };

export function DetailTabs<T extends string>({
  items,
  value,
  defaultValue,
  onChange,
  label,
  scroll,
  className,
}: Ctl<T> & { items: DetailTab<T>[]; scroll?: boolean }) {
  const [cur, set] = useTab(items, value, defaultValue, onChange);
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn("flex h-tabbar shrink-0 flex-row items-center gap-5.5 border-b border-borderDark bg-appBg px-5", scroll && "overflow-x-auto", className)}
    >
      {items.map((t) => {
        const Icon = t.icon;
        return (
          <button key={t.value} type="button" role="tab" aria-selected={t.value === cur} onClick={() => set(t.value)} className="detail-tab shrink-0">
            {Icon && <Icon className="size-4 shrink-0" />}
            <span>{t.label}</span>
            {t.count != null && (
              <span data-count="" className="text-caption text-textMuted tabular-nums">
                {t.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ── Underline tabs: body-size labels with a hairline under the active one (drawers) ── */

export function UnderlineTabs<T extends string>({ items, value, defaultValue, onChange, label, className }: Ctl<T> & { items: DetailTab<T>[] }) {
  const [cur, set] = useTab(items, value, defaultValue, onChange);
  return (
    <div role="tablist" aria-label={label} className={cn("flex h-tabbar w-full flex-row items-center gap-6 overflow-x-auto px-2", className)}>
      {items.map((t) => {
        const on = t.value === cur;
        const Icon = t.icon;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => set(t.value)}
            className={cn("group box-border flex h-full shrink-0 flex-row items-center gap-2 py-2 pr-0.5", on && "border-b-[0.5px] border-textPrimary")}
          >
            {Icon && <Icon className="size-4 text-textMuted transition-colors group-hover:text-textSecondary" />}
            <span className={cn("text-body leading-5 transition-colors", on ? "font-medium text-textPrimary" : "text-textMuted group-hover:text-textSecondary")}>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Pill tabs: rounded-full category filters (Apps `lg`, drawer card types `sm`) ── */

export function PillTabs<T extends string>({
  items,
  value,
  defaultValue,
  onChange,
  label,
  size = "lg",
  className,
}: Ctl<T> & { items: { value: T; label: React.ReactNode }[]; size?: "sm" | "lg" }) {
  const [cur, set] = useTab(items, value, defaultValue, onChange);
  return (
    <div role="tablist" aria-label={label} className={cn(size === "lg" ? "flex gap-2" : "flex gap-1.5", className)}>
      {items.map((t) => {
        const on = t.value === cur;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => set(t.value)}
            className={cn(
              size === "lg" ? "h-9 shrink-0 rounded-full border px-4 text-body whitespace-nowrap transition-colors" : "h-7 rounded-full border px-3 text-caption transition-colors",
              on
                ? "border-transparent bg-panelBg text-textPrimary"
                : size === "lg"
                  ? "border-borderDark text-textSecondary hover:bg-panelBg hover:text-textPrimary"
                  : "border-borderDark text-textSecondary hover:bg-panelBg",
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── Segmented controls ────────────────────────────────────────── */

/*
 * range  3 M · 6 M · 12 M in a dashboard panel header
 * icon   table / kanban / forecast layout toggle (w-7, 14px icons)
 * tab    table / cards layout toggle (px-1.5, 16px icons, role=tab)
 * square table / board toggle (24px squares, role=radio)
 * text   week / month
 * soft   Reply / Internal note (grey track, white thumb)
 */
export type SegmentedVariant = "range" | "icon" | "tab" | "square" | "text" | "soft";
export type SegmentedItem<T extends string = string> = { value: T; label?: React.ReactNode; icon?: LucideIcon; ariaLabel?: string };

const SEG = {
  range: {
    wrap: "flex h-control shrink-0 rounded-md border border-borderDark p-0.5",
    item: "flex min-w-8 items-center justify-center rounded-[5px] px-1.5 text-caption tabular-nums transition-colors duration-(--motion-fast)",
    on: "bg-panelBg text-textPrimary",
    off: "text-textMuted hover:text-textSecondary",
    icon: "size-3.5",
    role: "group",
  },
  icon: {
    wrap: "flex h-control rounded-md border border-borderDark p-0.5",
    item: "flex w-7 items-center justify-center rounded transition-colors",
    on: "bg-panelBg text-textPrimary",
    off: "text-textMuted hover:text-textSecondary",
    icon: "size-3.5",
    role: "group",
  },
  tab: {
    wrap: "flex h-control items-center rounded-md border border-borderDark p-0.5",
    item: "flex h-full items-center rounded px-1.5 transition-colors",
    on: "bg-panelBg text-textPrimary",
    off: "text-textMuted hover:text-textSecondary",
    icon: "size-4",
    role: "tablist",
  },
  square: {
    wrap: "flex items-center gap-0.5 rounded-md border border-borderDark p-0.5",
    item: "flex size-6 items-center justify-center rounded-[5px] transition-colors duration-(--motion-base)",
    on: "bg-panelBg text-textPrimary",
    off: "text-textMuted hover:text-textPrimary",
    icon: "size-3.5",
    role: "radiogroup",
  },
  text: {
    wrap: "flex h-control rounded-md border border-borderDark p-0.5",
    item: "rounded px-2.5 text-label capitalize transition-colors",
    on: "bg-panelBg text-textPrimary",
    off: "text-textMuted hover:text-textSecondary",
    icon: "size-3.5",
    role: "tablist",
  },
  soft: {
    wrap: "flex shrink-0 items-center gap-0.5 rounded-md bg-panelBg p-0.5",
    item: "flex h-6 items-center gap-1.5 rounded px-2 text-label transition-colors duration-(--motion-base)",
    on: "bg-appBg text-textPrimary shadow-xs",
    off: "text-textMuted hover:text-textSecondary",
    icon: "size-3.5",
    role: "radiogroup",
  },
} as const;

export function Segmented<T extends string>({
  items,
  value,
  defaultValue,
  onChange,
  label,
  variant = "range",
  className,
}: Ctl<T> & { items: SegmentedItem<T>[]; variant?: SegmentedVariant }) {
  const [cur, set] = useTab(items, value, defaultValue, onChange);
  const s = SEG[variant];
  const childRole = s.role === "group" ? undefined : s.role === "tablist" ? "tab" : "radio";
  return (
    <div role={s.role} aria-label={label} className={cn(s.wrap, className)}>
      {items.map((t) => {
        const on = t.value === cur;
        const Icon = t.icon;
        return (
          <button
            key={t.value}
            type="button"
            role={childRole}
            aria-label={t.ariaLabel}
            aria-pressed={childRole ? undefined : on}
            aria-selected={childRole === "tab" ? on : undefined}
            aria-checked={childRole === "radio" ? on : undefined}
            onClick={() => set(t.value)}
            className={cn(s.item, on ? s.on : s.off)}
          >
            {Icon && <Icon className={s.icon} />}
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
