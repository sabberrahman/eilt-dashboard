"use client";

import { Select as S } from "radix-ui";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "@/components/ui/cn";
import { RAISED, useRaised } from "./layer";
import { MENU_ITEM_BASE, POP_MOTION } from "./classes";

export const SelectRoot = S.Root;
export const SelectValue = S.Value;
export const SelectGroup = S.Group;

export type SelectBoxSize = "default" | "sm";

/** Heights as the reference: 36px settings box, or 32px `sm` (toolbars, dialogs), like SelectTrigger in components/ui. */
const BOX_SIZE: Record<SelectBoxSize, string> = {
  default: "h-9 px-3 text-body shadow-xs",
  sm: "h-control-lg min-w-0 px-2.5 text-label shadow-none",
};

/** The settings select box. Full width by default; settings rows pass sm:w-[220px]. */
export const SelectBox = forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof S.Trigger> & { placeholder?: string; size?: SelectBoxSize }>(
  function SelectBox({ className, placeholder, size = "default", children, ...rest }, ref) {
    return (
      <S.Trigger
        ref={ref}
        data-slot="select-trigger"
        data-size={size}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-md border border-borderDark bg-appBg py-2 whitespace-nowrap text-textPrimary transition-[color,box-shadow] outline-none focus-visible:border-[var(--ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_oklab,var(--ring)_50%,transparent)] disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-textMuted *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2",
          BOX_SIZE[size],
          className,
        )}
        {...rest}
      >
        {children ?? <S.Value data-slot="select-value" placeholder={placeholder} />}
        <S.Icon asChild>
          {/* The reference's trigger mutes un-coloured icons, so the chevron is textMuted at 50%. */}
          <ChevronDown className="size-4 text-textMuted opacity-50" />
        </S.Icon>
      </S.Trigger>
    );
  },
);

/**
 * Option list. Like the reference it opens "item-aligned": the chosen option
 * sits right over the trigger. Pass position="popper" to drop below instead.
 */
export const SelectContent = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof S.Content>>(function SelectContent(
  { className, children, position = "item-aligned", sideOffset, ...rest },
  ref,
) {
  const raised = useRaised();
  return (
    <S.Portal>
      <S.Content
        ref={ref}
        data-slot="select-content"
        position={position}
        sideOffset={position === "popper" ? (sideOffset ?? 4) : undefined}
        className={cn(
          `relative z-50 max-h-(--radix-select-content-available-height) min-w-[8rem] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-popover border border-borderDark bg-appBg p-0 text-textSecondary shadow-xl ${POP_MOTION}`,
          position === "popper" && "w-full min-w-(--radix-select-trigger-width)",
          raised && RAISED,
          className,
        )}
        {...rest}
      >
        <S.ScrollUpButton data-slot="select-scroll-up-button" className="flex cursor-default items-center justify-center py-1">
          <ChevronUp className="size-4" />
        </S.ScrollUpButton>
        <S.Viewport className="p-1.5">{children}</S.Viewport>
        <S.ScrollDownButton data-slot="select-scroll-down-button" className="flex cursor-default items-center justify-center py-1">
          <ChevronDown className="size-4" />
        </S.ScrollDownButton>
      </S.Content>
    </S.Portal>
  );
});

export const SelectItem = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof S.Item> & { icon?: React.ReactNode }>(
  function SelectItem({ className, children, icon, ...rest }, ref) {
    return (
      <S.Item
        ref={ref}
        data-slot="select-item"
        className={cn(
          MENU_ITEM_BASE,
          "h-8 pr-8 whitespace-nowrap text-textSecondary hover:text-textPrimary focus:bg-panelBg focus:text-textPrimary data-[highlighted]:text-textPrimary data-[state=checked]:text-textPrimary",
          className,
        )}
        {...rest}
      >
        <span data-slot="select-item-indicator" className="absolute right-2 flex size-3.5 items-center justify-center">
          <S.ItemIndicator>
            <Check className="size-4" />
          </S.ItemIndicator>
        </span>
        {icon}
        <S.ItemText>{children}</S.ItemText>
      </S.Item>
    );
  },
);

export type SelectOption = { value: string; label: React.ReactNode; icon?: React.ReactNode; disabled?: boolean };

/** One-line select: <Select value={v} onValueChange={setV} options={[...]} /> */
export function Select({
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder,
  disabled,
  size,
  className,
  contentClassName,
  "aria-label": ariaLabel,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  size?: SelectBoxSize;
  className?: string;
  contentClassName?: string;
  "aria-label"?: string;
}) {
  return (
    <S.Root value={value} defaultValue={defaultValue} onValueChange={onValueChange} disabled={disabled}>
      <SelectBox size={size} className={className} placeholder={placeholder} aria-label={ariaLabel} />
      <SelectContent className={contentClassName}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} icon={o.icon} disabled={o.disabled}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </S.Root>
  );
}
