"use client";

// Pieces shared by the Quotes and Contracts list pages: the top-bar search, the status tabs,
// toolbar buttons and the four-number summary strip.
import { forwardRef } from "react";
import { Plus, Search, type LucideIcon } from "lucide-react";
import { cn } from "@/components/ui/cn";

/** Centered search in the top bar ("Search quotes  ⌘ F"). */
export function TopSearch({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="hidden min-w-40 flex-1 justify-center px-3 md:flex xl:pointer-events-none xl:absolute xl:inset-0 xl:items-center xl:px-0">
      <label className="flex h-control w-full max-w-[420px] min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-sidebarBg px-2 transition-colors focus-within:border-textMuted xl:pointer-events-auto xl:w-[min(420px,34%)]">
        <Search className="size-3.5 shrink-0 text-textMuted" />
        <input
          aria-label={placeholder}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
        />
        <span className="hidden shrink-0 items-center gap-0.5 sm:flex">
          <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">⌘</span>
          <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">F</span>
        </span>
      </label>
    </div>
  );
}

export type StatusTab<T extends string> = { value: T; label: string; count: number; title?: string; dot?: string };

/** Status tabs: bordered when active, optional coloured dot and tooltip title. */
export function StatusTabs<T extends string>({ label, items, value, onChange }: { label: string; items: StatusTab<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" aria-label={label} className="flex min-w-0 items-center gap-2 overflow-x-auto">
      {items.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            title={t.title}
            onClick={() => onChange(t.value)}
            className={cn(
              "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors",
              on ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
            )}
          >
            {t.dot && <span className={cn("size-1.5 shrink-0 rounded-full", t.dot)} />}
            <span className="text-label leading-5 whitespace-nowrap">{t.label}</span>
            <span className="text-caption text-textMuted tabular-nums">{t.count}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Ghost toolbar button: muted icon + secondary label. */
export const ToolButton = forwardRef<HTMLButtonElement, { icon: LucideIcon; label: string; className?: string; hideLabel?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function ToolButton({ icon: Icon, label, className, hideLabel, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        className={cn("flex h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg", className)}
        {...rest}
      >
        <Icon className="size-4 shrink-0 text-textMuted" />
        <span className={cn("text-label leading-5 whitespace-nowrap text-textSecondary", hideLabel && "hidden md:inline")}>{label}</span>
      </button>
    );
  },
);

/** The black "New …" button at the end of a list toolbar. */
export function NewButton({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40 md:flex"
    >
      <Plus className="size-4 shrink-0" />
      {label}
    </button>
  );
}

export function ToolDivider({ className = "mx-1 h-4 w-hairline shrink-0 bg-borderDark" }: { className?: string }) {
  return <div className={className} />;
}

/** Four-number summary under the toolbar. Collapses (grid rows) when hidden from Manage View. */
export function StatsStrip({ label, stats, open = true }: { label: string; stats: { label: string; value: string; note: string }[]; open?: boolean }) {
  return (
    <div
      aria-hidden={!open}
      className={cn(
        "grid shrink-0 transition-[grid-template-rows,opacity] duration-(--motion-panel) ease-smooth motion-reduce:transition-none",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section aria-label={label} className="flex shrink-0 flex-col border-b border-borderDark">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className="flex min-w-0 animate-fade-in flex-col gap-1 border-borderDark px-5 py-3.5 not-last:border-r max-md:[&:nth-child(-n+2)]:border-b max-md:[&:nth-child(2)]:border-r-0"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="truncate text-caption text-textMuted">{s.label}</span>
                <span className="flex min-w-0 items-end justify-between gap-3">
                  <span className="truncate text-heading-sm leading-6 tabular-nums text-textPrimary">{s.value}</span>
                </span>
                <span className="truncate text-caption text-textMuted">{s.note}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/** Toolbar row under the top bar. */
export function ListToolbar({ children }: { children: React.ReactNode }) {
  return <div className="box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">{children}</div>;
}
