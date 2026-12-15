"use client";

// Form controls: labels, inputs, select trigger, checkboxes, switch, radio cards, choice chips, swatches.
import { forwardRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "./cn";

/* ── Labels ────────────────────────────────────────────────────── */

/** Small caps field label: 11px, 0.04em, uppercase, muted. */
export function FieldLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("text-tiny font-medium tracking-[0.04em] text-textMuted uppercase", className)}>{children}</span>;
}

/** Label above a control (agent editor, new-record forms). Renders a <label> unless `as="div"`. */
export function Field({ label, children, as = "label", className }: { label: React.ReactNode; children: React.ReactNode; as?: "label" | "div"; className?: string }) {
  const Tag = as;
  return (
    <Tag className={cn("flex flex-col gap-1.5", className)}>
      <FieldLabel>{label}</FieldLabel>
      {children}
    </Tag>
  );
}

/* ── Text inputs ───────────────────────────────────────────────── */

/*
 * field    32px, 13px text, full width (forms in drawers and dialogs)
 * settings 32px, 14px text, 300px on wide screens (settings rows)
 * inline   32px, transparent until hover (rename in place)
 * sm       28px, 56px wide, right-aligned number (pipeline %)
 */
export type InputVariant = "field" | "settings" | "inline" | "sm";

const INPUT: Record<InputVariant, string> = {
  field:
    "h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted dark:[color-scheme:dark] disabled:opacity-60",
  settings:
    "h-control-lg w-full rounded-md border border-borderDark bg-appBg px-2.5 text-body text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted sm:w-[300px]",
  inline:
    "h-control-lg min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 text-body text-textPrimary outline-none hover:border-borderDark focus:border-textMuted focus:bg-appBg",
  sm: "h-control w-14 rounded-md border border-borderDark bg-appBg px-2 text-right text-label text-textPrimary tabular-nums outline-none focus:border-textMuted disabled:opacity-50",
};

export const Input = forwardRef<HTMLInputElement, { variant?: InputVariant } & React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { variant = "field", className, ...rest },
  ref,
) {
  return <input ref={ref} className={cn(INPUT[variant], className)} {...rest} />;
});

/** Input with a muted suffix inside the same border (Workspace URL · .poneglyph.app). */
export function InputSuffix({ suffix, className, ...rest }: { suffix: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={cn("flex w-full items-center rounded-md border border-borderDark bg-appBg pr-2.5 transition-colors focus-within:border-textMuted sm:w-[300px]", className)}>
      <input className="h-control-lg min-w-0 flex-1 bg-transparent px-2.5 text-body text-textPrimary outline-none" {...rest} />
      <span className="text-body text-textMuted">{suffix}</span>
    </div>
  );
}

/** Search box with a leading icon. `size="sm"` is 28px (People), `lg` 32px (Audit log). */
export function SearchField({ size = "sm", className, ...rest }: { size?: "sm" | "lg" } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">) {
  return (
    <label
      className={cn(
        "flex w-full items-center gap-2 rounded-md border border-borderDark bg-appBg px-2 focus-within:border-textMuted",
        size === "sm" ? "h-control sm:w-[220px]" : "h-control-lg sm:w-[200px]",
        className,
      )}
    >
      <Search className="size-3.5 text-textMuted" />
      <input className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted" {...rest} />
    </label>
  );
}

export function Textarea({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn("w-full resize-none rounded-md border border-borderDark bg-appBg p-2.5 text-body text-textPrimary outline-none placeholder:text-textMuted focus:border-textMuted", className)}
      {...rest}
    />
  );
}

/* ── Select trigger (the menu itself lives in components/overlay) ── */

/*
 * default 36px, 14px text, 220px wide on wide screens (settings rows)
 * sm      32px, 13px text, full width, no shadow (forms in drawers: New task "Company", "Linked to")
 */
export type SelectTriggerSize = "default" | "sm";

const SELECT_SIZE: Record<SelectTriggerSize, string> = {
  default: "h-9 px-3 text-body shadow-xs sm:w-[220px]",
  sm: "h-control-lg min-w-0 px-2.5 text-label shadow-none",
};

/**
 * The closed select box. Render it as the trigger of an overlay menu; on its own it is a static button.
 */
export const SelectTrigger = forwardRef<
  HTMLButtonElement,
  { value: React.ReactNode; placeholder?: boolean; size?: SelectTriggerSize } & React.ButtonHTMLAttributes<HTMLButtonElement>
>(
  function SelectTrigger({ value, placeholder, size = "default", className, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        role="combobox"
        aria-expanded={false}
        data-slot="select-trigger"
        data-size={size}
        data-placeholder={placeholder ? "" : undefined}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-md border border-borderDark bg-appBg py-2 whitespace-nowrap transition-[color,box-shadow] outline-none focus-visible:border-[#a1a1aa] focus-visible:ring-[3px] focus-visible:ring-[#a1a1aa]/50 disabled:cursor-not-allowed disabled:opacity-50",
          SELECT_SIZE[size],
          placeholder ? "text-textMuted" : "text-textPrimary",
          className,
        )}
        {...rest}
      >
        <span className="pointer-events-none flex items-center gap-2 overflow-hidden">{value}</span>
        <ChevronDown className="size-4 shrink-0 text-textMuted opacity-50" />
      </button>
    );
  },
);

/* ── Checkboxes ────────────────────────────────────────────────── */

/** Square 16px checkbox with a 0.5px border (tables, lists). Native input. */
export function Checkbox({ className, ...rest }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  return <input type="checkbox" className={cn("crm-check", className)} {...rest} />;
}

/** Task "done" box: rounded 5px, fills black and draws the tick. */
export function TaskCheckbox({ checked, onChange, label }: { checked: boolean; onChange?: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "crm-focus flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-[background-color,border-color] duration-(--motion-base) ease-smooth",
        checked ? "border-brand bg-brand" : "border-textMuted/60 bg-card hover:border-textSecondary",
      )}
    >
      <svg viewBox="0 0 10 10" className="size-2.5 text-brandFg" fill="none" aria-hidden>
        <path
          d="M2 5.2 4.2 7.4 8 3"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          className="transition-[stroke-dashoffset] duration-(--motion-enter) ease-smooth"
          style={{ strokeDasharray: 1, strokeDashoffset: checked ? 0 : 1 }}
        />
      </svg>
    </button>
  );
}

/** Browser checkbox tinted near-black (permissions matrix). */
export function NativeCheckbox({ className, ...rest }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  return <input type="checkbox" className={cn("size-4 cursor-pointer accent-neutral-900 disabled:cursor-default disabled:opacity-50 dark:accent-neutral-100", className)} {...rest} />;
}

/* ── Switch ────────────────────────────────────────────────────── */

/** 32 × 18 switch. Controlled with `checked`, or on its own with `defaultChecked`. */
export function Switch({ checked, defaultChecked = false, onChange, label, disabled }: { checked?: boolean; defaultChecked?: boolean; onChange?: (v: boolean) => void; label: string; disabled?: boolean }) {
  const [own, setOwn] = useState(defaultChecked);
  const on = checked ?? own;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        if (checked === undefined) setOwn(!on);
        onChange?.(!on);
      }}
      className={cn("crm-focus relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base) ease-smooth", on ? "bg-brand" : "bg-kbdBg")}
    >
      <span className={cn("absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth", on && "translate-x-3.5")} />
    </button>
  );
}

/* ── Radio cards, choice chips, swatches ───────────────────────── */

/** Option card with a title, a tick when chosen and a muted line (model picker). */
export function RadioCard({ selected, title, description, onClick, className }: { selected: boolean; title: React.ReactNode; description?: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex flex-col gap-0.5 rounded-lg border p-2.5 text-left transition-colors",
        selected ? "border-textPrimary bg-panelBg" : "border-borderDark bg-appBg hover:bg-panelBg",
        className,
      )}
    >
      <span className="flex items-center justify-between gap-2 text-label text-textPrimary">
        {title}
        {selected && <Check className="size-3.5 shrink-0" />}
      </span>
      {description && <span className="text-caption leading-4 text-textMuted">{description}</span>}
    </button>
  );
}

/** Big preview card with a 2px border (font picker). */
export function PreviewCard({ selected, preview, title, description, onClick, previewStyle }: { selected: boolean; preview: React.ReactNode; title: React.ReactNode; description?: React.ReactNode; onClick?: () => void; previewStyle?: React.CSSProperties }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex min-w-0 flex-col items-start gap-2 rounded-lg border-2 bg-appBg px-3 pt-2.5 pb-2 text-left transition-[border-color,box-shadow] duration-(--motion-base)",
        selected ? "border-brand shadow-sm" : "border-borderDark hover:border-textMuted/50",
      )}
    >
      <span className="text-display-sm leading-none text-textPrimary" style={previewStyle}>
        {preview}
      </span>
      <span className="flex w-full min-w-0 flex-col">
        <span className={cn("truncate text-label leading-5", selected ? "font-medium text-textPrimary" : "text-textSecondary")}>{title}</span>
        {description && <span className="truncate text-caption text-textMuted">{description}</span>}
      </span>
    </button>
  );
}

/** 26px choice chip that turns black when picked (Tomorrow, Friendly, skills). */
export function ChoiceChip({ selected, children, onClick, role = "radio", className }: { selected: boolean; children: React.ReactNode; onClick?: () => void; role?: "radio" | "checkbox" | "button"; className?: string }) {
  return (
    <button
      type="button"
      role={role === "button" ? undefined : role}
      aria-checked={role === "button" ? undefined : selected}
      onClick={onClick}
      className={cn(
        "inline-flex h-6.5 items-center rounded-md border px-2.5 text-caption transition-colors",
        selected ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** 20px colour swatch with an offset ring when chosen. `shape="square"` for logo colours. */
export function Swatch({ selected, color, style, shape = "round", label, onClick }: { selected: boolean; color?: string; style?: React.CSSProperties; shape?: "round" | "square"; label: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      onClick={onClick}
      className={cn(
        "size-5 ring-offset-2 ring-offset-card transition-shadow",
        shape === "round" ? "rounded-full" : "rounded-md",
        selected ? "ring-2 ring-textPrimary" : "hover:ring-2 hover:ring-borderDark",
      )}
      style={{ ...(color ? { backgroundColor: color } : null), ...style }}
    />
  );
}
