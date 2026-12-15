"use client";

import { DropdownMenu as M } from "radix-ui";
import { Check, ChevronRight } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "@/components/ui/cn";
import { RAISED, useRaised } from "./layer";
import { MENU_CONTENT, SUBMENU_CONTENT, MENU_LABEL, MENU_LABEL_PLAIN, MENU_SEPARATOR, MENU_SHORTCUT, menuItemClass } from "./classes";

/** Non-modal by default, like the reference: the page stays scrollable and clickable while a menu is open. */
export function DropdownMenu({ modal = false, ...rest }: React.ComponentProps<typeof M.Root>) {
  return <M.Root modal={modal} {...rest} />;
}
export const DropdownMenuTrigger = M.Trigger;
export const DropdownMenuGroup = M.Group;
export const DropdownMenuRadioGroup = M.RadioGroup;
export const DropdownMenuSub = M.Sub;

export type DropdownMenuContentProps = React.ComponentPropsWithoutRef<typeof M.Content> & {
  /** On phones, dock to the bottom edge as a sheet. */
  asSheet?: boolean;
};

/** Menu surface. Defaults: side bottom, 6px from the trigger, min width 192px. */
export const DropdownMenuContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(function DropdownMenuContent(
  { className, sideOffset = 6, align = "start", asSheet, ...rest },
  ref,
) {
  const raised = useRaised();
  return (
    <M.Portal>
      <M.Content
        ref={ref}
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        className={cn(MENU_CONTENT, raised && RAISED, asSheet && "as-sheet", className)}
        {...rest}
      />
    </M.Portal>
  );
});

type ItemExtras = {
  icon?: React.ReactNode;
  /** Right-hand hint ("⌘K", ".pdf", a count). */
  shortcut?: React.ReactNode;
  /** Second line; makes the row 40px+ with the title in the primary colour. */
  description?: React.ReactNode;
  /** Muted check at the right (label colour unchanged, as in the reference menus). */
  selected?: boolean;
  destructive?: boolean;
  inset?: boolean;
};

function ItemBody({ icon, shortcut, description, selected, children }: ItemExtras & { children?: React.ReactNode }) {
  return (
    <>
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
      {/* The label keeps its colour; the check is primary (reference: Switch layout, queue picker). */}
      {selected && <Check className="size-4 text-textPrimary" />}
    </>
  );
}

export type DropdownMenuItemProps = React.ComponentPropsWithoutRef<typeof M.Item> & ItemExtras;

/** One row: icon, label, optional description / shortcut / check. Use asChild for links. */
export const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(function DropdownMenuItem(
  { icon, shortcut, description, selected, destructive, inset, className, children, asChild, ...rest },
  ref,
) {
  return (
    <M.Item
      ref={ref}
      data-slot="dropdown-menu-item"
      data-variant={destructive ? "destructive" : "default"}
      asChild={asChild}
      // Two-line menu rows stay 40px (their h-8 + min-h-10), unlike 48px popover rows.
      className={cn(menuItemClass({ destructive, twoLine: !!description, inset }), description != null && "h-8 whitespace-nowrap", className)}
      {...rest}
    >
      {asChild ? children : <ItemBody {...{ icon, shortcut, description, selected }}>{children}</ItemBody>}
    </M.Item>
  );
});

export type DropdownMenuCheckboxItemProps = React.ComponentPropsWithoutRef<typeof M.CheckboxItem> & Omit<ItemExtras, "selected">;

/** Toggle row: the check appears at the right while checked. Stays open on select. */
export const DropdownMenuCheckboxItem = forwardRef<HTMLDivElement, DropdownMenuCheckboxItemProps>(function DropdownMenuCheckboxItem(
  { icon, shortcut, description, inset, className, children, checked, onSelect, ...rest },
  ref,
) {
  return (
    <M.CheckboxItem
      ref={ref}
      data-slot="dropdown-menu-checkbox-item"
      checked={checked}
      onSelect={onSelect ?? ((e) => e.preventDefault())}
      className={cn(menuItemClass({ selected: !!checked, twoLine: !!description, inset }), className)}
      {...rest}
    >
      <ItemBody {...{ icon, shortcut, description }}>{children}</ItemBody>
      <M.ItemIndicator className="ml-auto flex">
        <Check className="size-4 text-textPrimary" />
      </M.ItemIndicator>
    </M.CheckboxItem>
  );
});

export type DropdownMenuRadioItemProps = React.ComponentPropsWithoutRef<typeof M.RadioItem> & Omit<ItemExtras, "selected">;

export const DropdownMenuRadioItem = forwardRef<HTMLDivElement, DropdownMenuRadioItemProps>(function DropdownMenuRadioItem(
  { icon, shortcut, description, inset, className, children, ...rest },
  ref,
) {
  return (
    <M.RadioItem
      ref={ref}
      data-slot="dropdown-menu-radio-item"
      className={cn(menuItemClass({ twoLine: !!description, inset }), "data-[state=checked]:text-textPrimary", className)}
      {...rest}
    >
      <ItemBody {...{ icon, shortcut, description }}>{children}</ItemBody>
      <M.ItemIndicator className="ml-auto flex">
        <Check className="size-4 text-textPrimary" />
      </M.ItemIndicator>
    </M.RadioItem>
  );
});

export function DropdownMenuLabel({ children, plain, inset, className }: { children: React.ReactNode; plain?: boolean; inset?: boolean; className?: string }) {
  return (
    <M.Label data-slot="dropdown-menu-label" className={cn(plain ? MENU_LABEL_PLAIN : MENU_LABEL, inset && "pl-8", className)}>
      {children}
    </M.Label>
  );
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <M.Separator data-slot="dropdown-menu-separator" className={cn(MENU_SEPARATOR, className)} />;
}

export function DropdownMenuShortcut({ children }: { children: React.ReactNode }) {
  return <span className={MENU_SHORTCUT}>{children}</span>;
}

export const DropdownMenuSubTrigger = forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof M.SubTrigger> & { icon?: React.ReactNode; description?: React.ReactNode; inset?: boolean }
>(function DropdownMenuSubTrigger({ icon, description, inset, className, children, ...rest }, ref) {
  return (
    <M.SubTrigger
      ref={ref}
      data-slot="dropdown-menu-sub-trigger"
      className={cn(menuItemClass({ twoLine: !!description, inset }), className)}
      {...rest}
    >
      <ItemBody {...{ icon, description }}>{children}</ItemBody>
      <ChevronRight className="ml-auto size-3.5 text-textMuted" />
    </M.SubTrigger>
  );
});

export const DropdownMenuSubContent = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof M.SubContent>>(
  function DropdownMenuSubContent({ className, sideOffset = 6, alignOffset = -7, ...rest }, ref) {
    const raised = useRaised();
    return (
      <M.Portal>
        <M.SubContent
          ref={ref}
          data-slot="dropdown-menu-sub-content"
          sideOffset={sideOffset}
          alignOffset={alignOffset}
          className={cn(SUBMENU_CONTENT, raised && RAISED, className)}
          {...rest}
        />
      </M.Portal>
    );
  },
);
