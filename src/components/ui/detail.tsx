// Record pages (lead, customer, contract, ticket): the property list and small aside sections.
import type { LucideIcon } from "lucide-react";
import { cn } from "./cn";

/** Column of key/value rows under the record header. */
export function PropertyList({ children, label, className }: { children: React.ReactNode; label?: string; className?: string }) {
  return (
    <div aria-label={label} className={cn("flex animate-fade-in flex-col gap-0.75 px-3 py-5", className)}>
      {children}
    </div>
  );
}

/** One property: icon and muted label in a 120px column, value on the right. */
export function PropertyRow({ icon: Icon, label, children, className }: { icon?: LucideIcon; label: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-h-9 flex-row items-center gap-2 rounded-md p-2 transition-colors hover:bg-panelBg", className)}>
      <div className="flex w-[120px] shrink-0 flex-row items-center gap-2">
        {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
        <span className="text-label leading-5 text-textMuted">{label}</span>
      </div>
      <div className="flex min-w-0 flex-1 items-center text-label leading-5 break-words text-textPrimary">{children}</div>
    </div>
  );
}

/** Aside block with an icon heading and an optional action (Pipeline · + Upsell lead). */
export function AsideSection({ icon: Icon, title, action, children, className }: { icon?: LucideIcon; title: React.ReactNode; action?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 border-b border-borderDark px-5 py-5", className)}>
      <div className="flex flex-row items-center gap-2">
        {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
        <span className="text-label leading-5 text-textMuted">{title}</span>
        {action && <span className="ml-auto">{action}</span>}
      </div>
      {children}
    </div>
  );
}
