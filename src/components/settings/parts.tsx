"use client";

// Settings page pieces shared by all 22 settings pages (both halves).
// The column, section and panel come from the design system; the row here adds the
// search anchor (id="setting-<key>") and the stacked layout used by picker rows.
import { useEffect } from "react";
import { cn } from "@/components/ui/cn";
import { SettingsPage } from "@/components/ui/settings";
import { flashSetting } from "./flash";

/**
 * One settings screen: the fading page wrapper, the scroll area and the 820px column.
 * `after` renders beside the scroll area (the floating "unsaved changes" bar).
 * A URL hash (#currency) scrolls to and flashes the row with id="setting-currency".
 */
export function SettingsScreen({ title, intro, children, after }: { title: React.ReactNode; intro?: React.ReactNode; children: React.ReactNode; after?: React.ReactNode }) {
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash) flashSetting(hash);
  }, []);
  return (
    <div className="relative flex min-h-0 w-full flex-1 animate-fade-in flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SettingsPage title={title} intro={intro}>
          {children}
        </SettingsPage>
      </div>
      {after}
    </div>
  );
}

export type RowLayout = "row" | "inline" | "stack";

/**
 * One setting: title and description, then the control.
 * row    side by side from sm up, stacked on phones (inputs, selects)
 * inline side by side always (switches)
 * stack  control under the text at full width (theme cards, font grid)
 * `id` makes it a quick-search target: id="setting-<id>".
 */
export function SettingRow({
  id,
  title,
  description,
  children,
  layout = "row",
  lead,
  className,
  controlClassName,
}: {
  id?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  layout?: RowLayout;
  lead?: React.ReactNode;
  className?: string;
  controlClassName?: string;
}) {
  return (
    <div
      id={id ? `setting-${id}` : undefined}
      data-setting={id}
      className={cn(
        "flex scroll-mt-24 gap-4 px-4 py-3.5 first:rounded-t-panel last:rounded-b-panel md:px-5",
        layout === "inline" ? "flex-row items-center" : layout === "stack" ? "flex-col" : "flex-col sm:flex-row sm:items-center",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {lead}
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 text-body leading-5 text-textPrimary">{title}</div>
          {description && <p className="text-label leading-5 text-textMuted">{description}</p>}
        </div>
      </div>
      {children != null && <div className={cn("flex shrink-0 items-center gap-2", layout === "stack" ? "w-full" : "sm:justify-end", controlClassName)}>{children}</div>}
    </div>
  );
}

/** Red-bordered "Danger zone" group (General, Security). */
export function DangerZone({ title = "Danger zone", children }: { title?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h2 className="text-body font-medium text-textPrimary">{title}</h2>
      <div className="divide-y divide-red-200 rounded-panel border border-red-200 bg-card shadow-xs dark:divide-red-500/20 dark:border-red-500/30">{children}</div>
    </section>
  );
}

/** Red outline action inside a danger zone (Delete workspace). */
export function DangerButton({ children, className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "h-control-lg rounded-md border border-red-200 bg-appBg px-3 text-label text-red-600 transition-colors hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
