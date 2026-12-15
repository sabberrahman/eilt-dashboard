// Page frame pieces: the body wrapper, the second bar under the TopBar, scroll areas and dividers.
import { cn } from "./cn";

/** Page body under the TopBar. Every page renders its content inside this. */
export function PageBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex min-h-0 w-full flex-1 animate-fade-in flex-col", className)}>{children}</div>;
}

/** The 44px second bar: tabs or filters on the left, actions on the right. */
export function Toolbar({ start, end, gap = "gap-4", className, children }: { start?: React.ReactNode; end?: React.ReactNode; gap?: "gap-3" | "gap-4"; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("box-border flex h-toolbar w-full shrink-0 items-center justify-between border-b border-borderDark bg-appBg px-2", gap, className)}>
      {children ?? (
        <>
          {start}
          {end}
        </>
      )}
    </div>
  );
}

/** Right-hand action group in a toolbar. */
export function ToolbarGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex shrink-0 flex-row items-center gap-1", className)}>{children}</div>;
}

/** Scrolling content area under the toolbar. */
export function ScrollBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("min-h-0 flex-1 animate-fade overflow-y-auto", className)}>{children}</div>;
}

/**
 * Vertical hairline between toolbar controls (0.5px × 16px).
 * `hideBelow` hides it on phones like the reference does (`hidden sm:block`, `hidden md:block`).
 */
export function VDivider({ hideBelow, height = "h-4", spacing = "mx-1", className }: { hideBelow?: "sm" | "md"; height?: "h-4" | "h-4.5" | "h-5"; spacing?: "mx-0.5" | "mx-1" | "mx-1.5"; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(spacing, hideBelow && "hidden", height, "w-hairline shrink-0 bg-borderDark", hideBelow === "sm" && "sm:block", hideBelow === "md" && "md:block", className)}
    />
  );
}

/** Horizontal hairline. */
export function HDivider({ className }: { className?: string }) {
  return <div aria-hidden className={cn("h-hairline w-full shrink-0 bg-borderDark", className)} />;
}
