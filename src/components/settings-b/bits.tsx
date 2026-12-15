"use client";

// Small pieces shared by the second half of the settings pages (Sidebar … Email):
// colour picker, rename-in-place input, collapsible body, stage pill, small buttons.
import { forwardRef, useEffect, useState } from "react";
import { CircleCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, toast } from "@/components/overlay";
import { COLOURS, DOT, PILL, type Colour } from "./tones";

/** Every settings toast in the reference: a muted check and one line. */
export const done = (message: string) => toast({ icon: <CircleCheck />, message });

/** Select widths used in settings rows; the chevron is tinted muted as in the reference. */
export const selectW = (w: string) => cn("w-full [&_svg]:text-textMuted", w);

/* ── Colour picker ─────────────────────────────────────────────── */

/** 32px swatch button that opens a 4 × 2 grid of colours (Tags, Pipeline, Contract stages). */
export function ColourPicker({ name, value, onChange }: { name: string; value: Colour; onChange: (c: Colour) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${name} colour`}
          className="flex size-control-lg shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg hover:bg-panelBg"
        >
          <span className={cn("size-3 rounded-full", DOT[value])} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <div role="radiogroup" aria-label={`${name} colour`} className="grid grid-cols-4 gap-1.5">
          {COLOURS.map((c) => (
            <DropdownMenuItem
              key={c}
              asChild
              role="radio"
              aria-checked={c === value}
              aria-label={c}
              onSelect={() => c !== value && onChange(c)}
              className={cn("flex size-7 items-center justify-center rounded-md p-0", c === value && "bg-panelBg")}
            >
              <div>
                <span className={cn("size-3.5 rounded-full", DOT[c])} />
              </div>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Tinted stage pill with a dot (lead and contract stages). */
export function StageTone({ colour, children, className }: { colour: Colour; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("h-5 shrink-0 items-center gap-1 rounded-full border px-2 text-caption", className, PILL[colour])}>
      <span className={cn("size-1.5 rounded-full", DOT[colour])} />
      {children}
    </span>
  );
}

/* ── Rename in place ───────────────────────────────────────────── */

export const INLINE_INPUT =
  "h-control-lg min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 text-body text-textPrimary outline-none hover:border-borderDark focus:border-textMuted focus:bg-appBg";

/**
 * Text input that keeps a draft and commits on blur or Return.
 * An empty draft puts the saved value back; Escape does too.
 */
export const CommitInput = forwardRef<
  HTMLInputElement,
  { value: string; onCommit: (v: string) => void; allowEmpty?: boolean; transform?: (v: string) => string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">
>(function CommitInput({ value, onCommit, allowEmpty, transform, className, onBlur, onKeyDown, ...rest }, ref) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <input
      ref={ref}
      type="text"
      className={className ?? INLINE_INPUT}
      value={draft}
      onChange={(e) => setDraft(transform ? transform(e.target.value) : e.target.value)}
      onBlur={(e) => {
        const v = draft.trim();
        if (!v && !allowEmpty) setDraft(value);
        else {
          setDraft(v);
          if (v !== value) onCommit(v);
        }
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") {
          setDraft(value);
          requestAnimationFrame(() => (e.target as HTMLInputElement).blur());
        }
        onKeyDown?.(e);
      }}
      {...rest}
    />
  );
});

/* ── Collapsible body ──────────────────────────────────────────── */

/** Height-animated body: rows 0fr ↔ 1fr with a fade. Inert while closed. */
export function Collapse({ open, children, speed = "panel", className }: { open: boolean; children: React.ReactNode; speed?: "panel" | "base"; className?: string }) {
  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] ease-smooth motion-reduce:transition-none",
        speed === "panel" ? "duration-(--motion-panel)" : "duration-(--motion-base)",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        className,
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/* ── Buttons and tiles ─────────────────────────────────────────── */

/** Secondary settings button with the reference's 14px icon (Add, Reset, New reply, Copy). */
export function SmallButton({
  icon: Icon,
  mutedIcon,
  children,
  className,
  ...rest
}: { icon?: LucideIcon; mutedIcon?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-control-lg items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary transition-colors hover:bg-panelBg",
        className,
      )}
      {...rest}
    >
      {Icon && <Icon className={cn("size-3.5", mutedIcon && "text-textMuted")} />}
      {children}
    </button>
  );
}

/** Plain text "Cancel" beside a form's submit. */
export function CancelButton({ lg, className, ...rest }: { lg?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(lg ? "h-control-lg" : "h-control", "rounded-md px-2.5 text-label text-textSecondary hover:bg-panelBg", className)}
      {...rest}
    >
      Cancel
    </button>
  );
}

/** 36px bordered icon tile at the start of a row (fields, keys, webhooks, files). */
export function IconTile({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg text-textSecondary [&_svg]:size-4", className)}>
      <Icon />
    </span>
  );
}

/** Small outlined label beside a row title ("Read only", "Dropdown"). */
export function RowChip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textMuted">{children}</span>;
}
