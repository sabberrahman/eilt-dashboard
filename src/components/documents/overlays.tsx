"use client";

// Thin adapters over the shared overlays (components/overlay) with the shapes these pages use.
import { Select as S } from "radix-ui";
import { Check, ChevronDown, Undo2, type LucideIcon } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  SelectContent,
  SelectItem,
  SelectRoot,
  menuItemClass,
  toast,
} from "@/components/overlay";
import { cn } from "@/components/ui";
import "./documents.css";

/* ── Dropdown menu ─────────────────────────────────────────────── */

export function Menu({
  trigger,
  children,
  align = "start",
  side = "bottom",
  sideOffset,
  className,
  open,
  onOpenChange,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
  className?: string;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
}) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align={align} side={side} sideOffset={sideOffset} className={className}>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * A menu row. `checked` gives the sort-menu form (label in a flex-1 span, primary text and a primary
 * check when on); otherwise it is the shared row as-is.
 */
export function MenuItem({
  icon: Icon,
  children,
  checked,
  destructive,
  disabled,
  onSelect,
}: {
  icon?: LucideIcon;
  children: React.ReactNode;
  checked?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}) {
  if (checked === undefined)
    return (
      <DropdownMenuItem icon={Icon ? <Icon /> : undefined} destructive={destructive} disabled={disabled} onSelect={onSelect}>
        {children}
      </DropdownMenuItem>
    );
  return (
    <DropdownMenuItem asChild disabled={disabled} onSelect={onSelect} className={menuItemClass({ selected: checked })}>
      <div>
        {Icon && <Icon />}
        <span className="flex-1">{children}</span>
        {checked && <Check className="size-4 text-textPrimary" />}
      </div>
    </DropdownMenuItem>
  );
}

export function MenuSeparator() {
  return <DropdownMenuSeparator />;
}

/* ── Select with a page-specific trigger ───────────────────────── */

export type SelectOption = { value: string; label: string; lead?: React.ReactNode };

export function SelectBox({
  value,
  onChange,
  options,
  placeholder,
  label,
  triggerClassName,
}: {
  value: string | undefined;
  onChange: (v: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  triggerClassName: string;
}) {
  const picked = options.find((o) => o.value === value);
  return (
    <SelectRoot value={value} onValueChange={onChange}>
      <S.Trigger
        aria-label={label}
        className={cn(
          "flex items-center justify-between gap-2 whitespace-nowrap outline-none data-[placeholder]:text-textMuted *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2",
          triggerClassName,
        )}
      >
        <S.Value data-slot="select-value" placeholder={placeholder}>
          {picked && (
            <>
              {picked.lead}
              {picked.label}
            </>
          )}
        </S.Value>
        <S.Icon asChild>
          <ChevronDown className="size-4 shrink-0 opacity-50" />
        </S.Icon>
      </S.Trigger>
      <SelectContent className="max-h-72">
        {options.map((o) => (
          // the lead sits inside the item text, so the picked item lines up with the trigger's value
          <SelectItem key={o.value} value={o.value} className="*:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2">
            {o.lead}
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  );
}

/* ── Centred dialog ────────────────────────────────────────────── */

export function Modal({
  open,
  onOpenChange,
  children,
  width,
  title,
  description,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  children: React.ReactNode;
  width: number;
  title: string;
  description?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md" overlay="veil" style={{ width: `min(${width}px, calc(100vw - 32px))` }}>
        <DialogHeader title={title} description={description} />
        {children}
      </DialogContent>
    </Dialog>
  );
}

export const ModalClose = DialogClose;

/* ── Toasts ────────────────────────────────────────────────────── */

/** Push a toast through the shared Toaster. `undo` adds the Undo action. */
export function useToast() {
  return ({ icon: Icon, text, undo }: { icon: LucideIcon; text: string; undo?: () => void }) =>
    toast({ icon: <Icon />, message: text, action: undo ? { label: "Undo", icon: <Undo2 />, onClick: undo } : undefined });
}
