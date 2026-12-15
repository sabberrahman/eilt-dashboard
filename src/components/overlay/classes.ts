// Class strings shared by every floating surface. Measured on the reference.
// Kept as whole literals so Tailwind sees each one.

/** Open: fade + zoom from 95% + 8px slide away from the trigger, 0.2s ease-smooth.
 *  Close: fade + zoom to 95%, 0.15s. */
export const POP_MOTION =
  "outline-hidden duration-(--motion-base) ease-smooth data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:duration-(--motion-fast) data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";

/** Surface: 10px radius, hairline border, white, 6px padding, shadow-xl. */
export const POP_SURFACE = "rounded-popover border border-borderDark bg-appBg p-1.5 text-textSecondary shadow-xl";

export const POPOVER_CONTENT = `z-50 origin-(--radix-popover-content-transform-origin) ${POP_MOTION} ${POP_SURFACE}`;

export const MENU_CONTENT = `z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-48 origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto ${POP_MOTION} ${POP_SURFACE}`;

export const SUBMENU_CONTENT = `z-50 min-w-48 origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden ${POP_MOTION} ${POP_SURFACE}`;

export const CONTEXT_CONTENT = `z-50 max-h-(--radix-context-menu-content-available-height) min-w-48 origin-(--radix-context-menu-content-transform-origin) overflow-x-hidden overflow-y-auto ${POP_MOTION} ${POP_SURFACE}`;

export const HOVER_CARD_CONTENT = `z-50 w-64 origin-(--radix-hover-card-content-transform-origin) ${POP_MOTION} rounded-popover border border-borderDark bg-appBg p-3 text-textSecondary shadow-xl`;

/** Menu row, without text colour (colour depends on selected / destructive; see menuItemClass). */
export const MENU_ITEM_BASE =
  "relative flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-left text-label leading-5 outline-hidden select-none transition-colors hover:bg-panelBg focus-visible:bg-panelBg data-[highlighted]:bg-panelBg data-[state=open]:bg-panelBg disabled:pointer-events-none disabled:opacity-40 data-[disabled]:pointer-events-none data-[disabled]:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-textMuted";

/** 32px single-line row. */
export const MENU_ITEM_ONE = "h-8 whitespace-nowrap";
/** 40px+ two-line row (title over description). */
export const MENU_ITEM_TWO = "min-h-10 py-1.5";

export function menuItemClass({
  selected = false,
  twoLine = false,
  destructive = false,
  inset = false,
}: { selected?: boolean; twoLine?: boolean; destructive?: boolean; inset?: boolean } = {}) {
  const colour = destructive
    ? "text-red-600 hover:text-red-600 data-[highlighted]:text-red-600 dark:text-red-400 dark:hover:text-red-400 dark:data-[highlighted]:text-red-400 [&_svg]:!text-red-600 dark:[&_svg]:!text-red-400"
    : selected
      ? "text-textPrimary hover:text-textPrimary data-[highlighted]:text-textPrimary"
      : "text-textSecondary hover:text-textPrimary data-[highlighted]:text-textPrimary";
  return `${MENU_ITEM_BASE} ${colour} ${twoLine ? MENU_ITEM_TWO : MENU_ITEM_ONE}${inset ? " pl-8" : ""}`;
}

/** Uppercase section label inside a menu. */
export const MENU_LABEL = "px-2 pt-1.5 pb-1 text-tiny leading-4 font-medium tracking-[0.04em] text-textMuted uppercase";
/** Sentence-case label ("Share as link:", "Export as:"). */
export const MENU_LABEL_PLAIN = "px-2 pt-1.5 pb-1 text-label leading-5 text-textMuted";
export const MENU_SEPARATOR = "-mx-1.5 my-1.5 h-hairline shrink-0 bg-borderDark";
/** Right-aligned hint in a menu row ("⌘K", ".pdf"). */
export const MENU_SHORTCUT = "ml-auto shrink-0 pl-3 text-caption text-textMuted";

/** Keyboard key chip used in the command palette and dialogs. */
export const KBD =
  "inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-md border border-borderDark bg-appBg px-1.5 font-sans text-micro leading-none font-medium tracking-[0.04em] text-textMuted uppercase";

export const TOOLTIP_CONTENT =
  "z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in bg-foreground text-balance text-background fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 rounded-md px-2 py-1.5 text-caption leading-4";

export const TOOLTIP_ARROW = "z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground";
