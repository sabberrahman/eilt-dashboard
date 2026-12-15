"use client";

import { Tooltip as T } from "radix-ui";
import { cn } from "@/components/ui/cn";
import { RAISED, useRaised } from "./layer";
import { TOOLTIP_CONTENT, TOOLTIP_ARROW } from "./classes";

/** Wrap the app once. Tooltips open about 150ms after hover, instantly when moving between triggers. */
export function TooltipProvider({ children, delayDuration = 150 }: { children: React.ReactNode; delayDuration?: number }) {
  return (
    <T.Provider delayDuration={delayDuration} skipDelayDuration={300}>
      {children}
    </T.Provider>
  );
}

/** Keyboard chips inside a tooltip: ["G","I"] renders "G then I"; chords like ["⌘","K"] have no "then". */
export function TooltipKeys({ keys }: { keys: string[] }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`Shortcut ${keys.join(" ")}`}>
      {keys.map((k, i) => (
        <span key={i} className="flex items-center gap-0.5">
          {i > 0 && !/^[⌘⌥⇧⌃]$/.test(keys[0]) && <span className="px-0.5 text-micro opacity-50">then</span>}
          <span className="flex h-4 min-w-4 items-center justify-center rounded bg-background/15 px-1 text-micro leading-none font-medium text-background/85">
            {k}
          </span>
        </span>
      ))}
    </span>
  );
}

export type TooltipProps = {
  children: React.ReactNode;
  /** Main line. */
  content: React.ReactNode;
  /** Second, dimmed line ("Admin · Sales lead"). */
  sub?: React.ReactNode;
  /** Sequence shortcut chips shown after the label (["G","I"]). */
  keys?: string[];
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  /** Gap to the trigger, not counting the 10px arrow. Avatars 8, sidebar rows 10. */
  sideOffset?: number;
  arrow?: boolean;
  disabled?: boolean;
  className?: string;
  delayDuration?: number;
};

/** Dark pill with a rotated-square arrow. The trigger child must accept a ref. */
export function Tooltip({
  children,
  content,
  sub,
  keys,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  arrow = true,
  disabled,
  className,
  delayDuration,
}: TooltipProps) {
  const raised = useRaised();
  if (disabled) return <>{children}</>;
  const layout = sub ? "flex flex-col gap-0.5" : keys ? "flex items-center gap-2" : "";
  return (
    <T.Root delayDuration={delayDuration}>
      <T.Trigger asChild data-slot="tooltip-trigger">
        {children}
      </T.Trigger>
      <T.Portal>
        <T.Content
          data-slot="tooltip-content"
          side={side}
          align={align}
          sideOffset={sideOffset}
          className={cn(TOOLTIP_CONTENT, raised && RAISED, layout, className)}
        >
          {sub ? (
            <>
              <span className="font-medium whitespace-nowrap">{content}</span>
              <span className="whitespace-nowrap opacity-60">{sub}</span>
            </>
          ) : keys ? (
            <>
              <span className="whitespace-nowrap">{content}</span>
              <TooltipKeys keys={keys} />
            </>
          ) : (
            content
          )}
          {arrow && <T.Arrow className={TOOLTIP_ARROW} width={10} height={10} />}
        </T.Content>
      </T.Portal>
    </T.Root>
  );
}
