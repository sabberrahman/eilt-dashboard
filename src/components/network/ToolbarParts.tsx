// Pieces of the record toolbar under the top bar (Network, Helpdesk).
import { cn } from "@/components/ui/cn";
import type { LucideIcon } from "lucide-react";
import { Tooltip } from "@/components/overlay";

/** `hint` is the tooltip shown on hover. */
export type ViewTab<T extends string> = { value: T; label: string; count?: React.ReactNode; countClassName?: string; hint?: string };

export function ViewTabs<T extends string>({ label, items, value, onChange }: { label: string; items: ViewTab<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" aria-label={label} className="flex min-w-0 [scrollbar-width:none] flex-row items-center gap-2 overflow-x-auto">
      {items.map((t) => {
        const on = t.value === value;
        const btn = (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.value)}
            className={cn(
              "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors",
              on ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
            )}
          >
            <span className="text-label leading-5 whitespace-nowrap">{t.label}</span>
            {t.count != null && <span className={cn("text-caption tabular-nums", t.countClassName ?? "text-textMuted")}>{t.count}</span>}
          </button>
        );
        return t.hint ? (
          <Tooltip key={t.value} content={t.hint}>
            {btn}
          </Tooltip>
        ) : (
          btn
        );
      })}
    </div>
  );
}

/** Ghost toolbar action: icon + label (Filter, Export, Edit View). */
export const toolbarBtn =
  "flex h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg";

export function ToolbarLabel({ icon: Icon, children, className = "text-label leading-5 whitespace-nowrap text-textSecondary" }: { icon: LucideIcon; children: React.ReactNode; className?: string }) {
  return (
    <>
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className={className}>{children}</span>
    </>
  );
}

export const primaryBtn =
  "shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40 pr-3 pl-2.5 hidden h-control md:flex";
