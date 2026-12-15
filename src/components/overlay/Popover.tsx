"use client";

import { Popover as P } from "radix-ui";
import { Check } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "@/components/ui/cn";
import { RAISED, useRaised } from "./layer";
import { POPOVER_CONTENT, MENU_LABEL, MENU_LABEL_PLAIN, MENU_SEPARATOR, MENU_SHORTCUT, menuItemClass } from "./classes";

export const Popover = P.Root;
export const PopoverTrigger = P.Trigger;
export const PopoverAnchor = P.Anchor;
export const PopoverClose = P.Close;

export type PopoverContentProps = React.ComponentPropsWithoutRef<typeof P.Content> & {
  /** On phones, dock to the bottom edge as a sheet (14px radius, 44px rows). */
  asSheet?: boolean;
  /** Drop the 6px padding and the default surface classes' padding. */
  flush?: boolean;
};

/**
 * Floating panel, Radix Popover underneath. Defaults match the reference's
 * header popovers: side bottom, 6px from the trigger. Sidebar menus use
 * sideOffset 4, composer menus 8. Width comes from className (w-64, w-72…).
 */
export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent(
  { className, side = "bottom", align = "center", sideOffset = 6, asSheet, flush, children, ...rest },
  ref,
) {
  const raised = useRaised();
  return (
    <P.Portal>
      <P.Content
        ref={ref}
        data-slot="popover-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        className={cn(POPOVER_CONTENT, raised && RAISED, flush && "!p-0", asSheet && "as-sheet", className)}
        {...rest}
      >
        {children}
      </P.Content>
    </P.Portal>
  );
});

/* ── Menu rows for popover-based menus (workspace, account, Help…) ── */

export type MenuButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: React.ReactNode;
  /** Right-hand hint, e.g. "⌘K" or ".pdf". */
  shortcut?: React.ReactNode;
  /** Second line under the label (makes the row 40px+). */
  description?: React.ReactNode;
  /** Shows a check at the right and keeps the label in the primary colour. */
  selected?: boolean;
  destructive?: boolean;
  /** Close the surrounding popover on click. Default true. */
  closeOnSelect?: boolean;
};

/** A button row styled like a menu item, for use inside PopoverContent. */
export const MenuButton = forwardRef<HTMLButtonElement, MenuButtonProps>(function MenuButton(
  { icon, shortcut, description, selected, destructive, closeOnSelect = true, className, children, ...rest },
  ref,
) {
  const row = (
    <button
      ref={ref}
      type="button"
      className={cn(menuItemClass({ selected, destructive, twoLine: !!description }), className)}
      {...rest}
    >
      {icon}
      {description ? (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-label text-textPrimary">{children}</span>
          <span className="truncate text-caption text-textMuted">{description}</span>
        </span>
      ) : (
        <span className="min-w-0 flex-1 truncate">{children}</span>
      )}
      {shortcut != null && <span className={MENU_SHORTCUT}>{shortcut}</span>}
      {selected && <Check className="size-4 text-textPrimary" />}
    </button>
  );
  return closeOnSelect ? <P.Close asChild>{row}</P.Close> : row;
});

export function MenuLabel({ children, plain, className }: { children: React.ReactNode; plain?: boolean; className?: string }) {
  return <div className={cn(plain ? MENU_LABEL_PLAIN : MENU_LABEL, className)}>{children}</div>;
}

export function MenuSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cn(MENU_SEPARATOR, className)} />;
}
