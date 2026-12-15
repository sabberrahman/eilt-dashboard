// Settings layout pieces shared by all 22 settings pages: page column, section, panel and row.
import { cn } from "./cn";

/** The 820px settings column with its title and optional intro line. */
export function SettingsPage({ title, intro, children }: { title: React.ReactNode; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-10 px-4 pt-8 pb-24 md:px-8 md:pt-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-display-sm leading-8 font-medium tracking-[-0.01em] text-textPrimary">{title}</h1>
        {intro && <p className="max-w-[600px] text-body text-textSecondary">{intro}</p>}
      </header>
      {children}
    </div>
  );
}

/** A titled group: heading (with optional badge, description and action) over a bordered panel. */
export function SettingsSection({
  title,
  badge,
  description,
  action,
  children,
  disabled,
  bare,
  id,
}: {
  title: React.ReactNode;
  badge?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  /** Greys out the panel (plan-gated sections). */
  disabled?: boolean;
  /** Render children without the bordered panel. */
  bare?: boolean;
  id?: string;
}) {
  return (
    <section id={id} aria-label={typeof title === "string" ? title : undefined} className="flex scroll-mt-24 flex-col gap-3">
      <div className="flex min-h-7 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="flex items-center gap-2 text-body font-medium text-textPrimary">
            {title}
            {badge}
          </h2>
          {description && <p className="text-label text-textMuted">{description}</p>}
        </div>
        {action}
      </div>
      {bare ? children : <SettingsPanel disabled={disabled}>{children}</SettingsPanel>}
    </section>
  );
}

/** Bordered panel with hairlines between rows. */
export function SettingsPanel({ children, disabled, className }: { children: React.ReactNode; disabled?: boolean; className?: string }) {
  return (
    <div className={cn("divide-y divide-borderDark rounded-panel border border-borderDark bg-card shadow-xs", disabled && "pointer-events-none opacity-50 select-none", className)}>
      {children}
    </div>
  );
}

/**
 * One setting: title and description on the left, the control on the right.
 * `inline` keeps the control beside the text on phones too (switch rows).
 */
export function SettingsRow({ title, description, children, inline, lead }: { title: React.ReactNode; description?: React.ReactNode; children?: React.ReactNode; inline?: boolean; lead?: React.ReactNode }) {
  return (
    <div className={cn("flex scroll-mt-24 gap-4 px-4 py-3.5 first:rounded-t-panel last:rounded-b-panel md:px-5", inline ? "flex-row items-center" : "flex-col sm:flex-row sm:items-center")}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {lead}
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 text-body leading-5 text-textPrimary">{title}</div>
          {description && <p className="text-label leading-5 text-textMuted">{description}</p>}
        </div>
      </div>
      {children != null && <div className="flex shrink-0 items-center gap-2 sm:justify-end">{children}</div>}
    </div>
  );
}
