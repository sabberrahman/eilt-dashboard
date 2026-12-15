"use client";

import { ContextMenu as C, HoverCard as H } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "@/components/ui/cn";
import { RAISED, useRaised } from "./layer";
import { CONTEXT_CONTENT, HOVER_CARD_CONTENT, MENU_LABEL, MENU_SEPARATOR, MENU_SHORTCUT, menuItemClass } from "./classes";

/* The reference app has no right-click menus or hover cards; these reuse the
   menu and popover surfaces exactly so anything we add looks native. */

export const ContextMenu = C.Root;
export const ContextMenuTrigger = C.Trigger;

export const ContextMenuContent = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof C.Content>>(
  function ContextMenuContent({ className, ...rest }, ref) {
    const raised = useRaised();
    return (
      <C.Portal>
        <C.Content ref={ref} data-slot="context-menu-content" className={cn(CONTEXT_CONTENT, raised && RAISED, className)} {...rest} />
      </C.Portal>
    );
  },
);

export const ContextMenuItem = forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof C.Item> & { icon?: React.ReactNode; shortcut?: React.ReactNode; destructive?: boolean }
>(function ContextMenuItem({ icon, shortcut, destructive, className, children, ...rest }, ref) {
  return (
    <C.Item ref={ref} data-slot="context-menu-item" className={cn(menuItemClass({ destructive }), className)} {...rest}>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut != null && <span className={MENU_SHORTCUT}>{shortcut}</span>}
    </C.Item>
  );
});

export function ContextMenuLabel({ children }: { children: React.ReactNode }) {
  return <C.Label className={MENU_LABEL}>{children}</C.Label>;
}

export function ContextMenuSeparator() {
  return <C.Separator className={MENU_SEPARATOR} />;
}

export const HoverCard = H.Root;
export const HoverCardTrigger = H.Trigger;

export const HoverCardContent = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof H.Content>>(
  function HoverCardContent({ className, sideOffset = 6, align = "center", ...rest }, ref) {
    const raised = useRaised();
    return (
      <H.Portal>
        <H.Content
          ref={ref}
          data-slot="hover-card-content"
          sideOffset={sideOffset}
          align={align}
          className={cn(HOVER_CARD_CONTENT, raised && RAISED, className)}
          {...rest}
        />
      </H.Portal>
    );
  },
);
