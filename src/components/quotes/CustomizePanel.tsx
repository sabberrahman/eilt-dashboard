"use client";

// Right-hand "Customize quote" panel on a draft: layout, accent, type, spacing, what shows, and
// how long the quote stays valid.
import { Check } from "lucide-react";
import { cn } from "@/components/ui/cn";
import type { PaperOptions } from "./QuotePaper";

const Bar = ({ className }: { className: string }) => <span className={cn("block h-1 rounded-full", className)} />;

const LAYOUTS: { value: PaperOptions["layout"]; label: string; title: string; art: React.ReactNode }[] = [
  {
    value: "classic",
    label: "Classic",
    title: "Amount due up top, dividers between rows",
    art: (
      <>
        <span className="flex justify-between">
          <Bar className="w-6 bg-textPrimary/60" />
          <span className="size-2 rounded-sm bg-textMuted/30" />
        </span>
        <Bar className="w-10 bg-textMuted/25" />
        <Bar className="w-12 bg-textPrimary/40" />
        <span className="mt-auto flex flex-col gap-1 border-t-2 border-textPrimary/40 pt-1">
          <Bar className="w-full bg-textMuted/25" />
          <Bar className="w-full bg-textMuted/25" />
        </span>
      </>
    ),
  },
  {
    value: "split",
    label: "Split",
    title: "From and To on either side, quiet rows",
    art: (
      <>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-sm bg-textMuted/30" />
          <Bar className="w-6 bg-textPrimary/60" />
        </span>
        <span className="flex justify-between">
          <Bar className="w-6 bg-textMuted/25" />
          <Bar className="w-6 bg-textMuted/25" />
        </span>
        <span className="mt-auto flex flex-col gap-1">
          <Bar className="w-full bg-textMuted/25" />
          <Bar className="w-full bg-textMuted/25" />
          <span className="self-end">
            <Bar className="w-8 bg-textPrimary/40" />
          </span>
        </span>
      </>
    ),
  },
  {
    value: "ledger",
    label: "Ledger",
    title: "Big total, dates along the bottom",
    art: (
      <>
        <span className="flex justify-between">
          <Bar className="w-6 bg-textMuted/25" />
          <Bar className="w-6 bg-textMuted/25" />
        </span>
        <Bar className="w-full bg-textMuted/25" />
        <span className="self-end">
          <span className="block h-1.5 w-10 rounded-full bg-textPrimary/60" />
        </span>
        <span className="mt-auto flex justify-between border-t border-borderDark pt-1">
          <Bar className="w-3 bg-textMuted/25" />
          <Bar className="w-3 bg-textMuted/25" />
          <Bar className="w-3 bg-textMuted/25" />
        </span>
      </>
    ),
  },
];

const ACCENTS: { value: PaperOptions["accent"]; label: string; bg: string }[] = [
  { value: "ink", label: "Ink", bg: "bg-textPrimary" },
  { value: "blue", label: "Blue", bg: "bg-blue-500" },
  { value: "violet", label: "Violet", bg: "bg-violet-500" },
  { value: "green", label: "Green", bg: "bg-green-500" },
  { value: "orange", label: "Orange", bg: "bg-orange-500" },
];

function Section({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <span className="text-caption text-textMuted">{label}</span>
      {children}
    </div>
  );
}

function Seg<T extends string>({ label, value, items, onChange }: { label: string; value: T; items: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-lg border border-borderDark bg-panelBg p-0.5">
      {items.map(([v, l]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => onChange(v)}
          className={cn(
            "h-7 flex-1 rounded-md text-caption transition-[background-color,color,box-shadow] duration-200",
            v === value ? "bg-appBg text-textPrimary shadow-xs" : "text-textMuted hover:text-textSecondary",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 text-label text-textSecondary">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={cn("crm-focus relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base) ease-smooth", on ? "bg-brand" : "bg-borderDark")}
      >
        <span className={cn("absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth", on && "translate-x-3.5")} />
      </button>
    </label>
  );
}

export function CustomizePanel({ open, opts, onChange }: { open: boolean; opts: PaperOptions; onChange: (o: PaperOptions) => void }) {
  const set = <K extends keyof PaperOptions>(k: K, v: PaperOptions[K]) => onChange({ ...opts, [k]: v });
  return (
    <aside
      aria-label="Customize quote"
      aria-hidden={!open}
      className={cn("relative hidden min-h-0 shrink-0 overflow-hidden border-borderDark bg-appBg md:block", open && "border-l", "transition-[width] duration-(--motion-panel) ease-smooth motion-reduce:transition-none")}
      style={{ width: open ? 272 : 0 }}
    >
      <div aria-hidden title="Drag to resize · double-click to reset" className="absolute top-0 left-0 z-10 h-full w-1.5 cursor-ew-resize transition-colors hover:bg-textMuted/20" />
      <div className="h-full overflow-x-hidden overflow-y-auto">
        <div className={cn("flex flex-col gap-7 px-4 py-5 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")} style={{ width: 272 }}>
          <Section label="Layout">
            <div className="grid grid-cols-3 gap-2">
              {LAYOUTS.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  aria-pressed={opts.layout === l.value}
                  title={l.title}
                  onClick={() => set("layout", l.value)}
                  className="flex flex-col items-center gap-1.5 rounded-lg text-caption transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span className={cn("flex h-16 w-full flex-col gap-1.5 rounded-md border bg-card p-2 transition-colors", opts.layout === l.value ? "border-textPrimary/60" : "border-borderDark")}>{l.art}</span>
                  <span className={opts.layout === l.value ? "text-textPrimary" : "text-textMuted"}>{l.label}</span>
                </button>
              ))}
            </div>
          </Section>
          <Section label="Accent">
            <div role="radiogroup" aria-label="Accent" className="flex gap-2">
              {ACCENTS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  role="radio"
                  aria-checked={opts.accent === a.value}
                  aria-label={a.label}
                  title={a.label}
                  onClick={() => set("accent", a.value)}
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full ring-offset-2 ring-offset-appBg transition-[box-shadow,transform] duration-200 hover:scale-110",
                    a.bg,
                    opts.accent === a.value && "ring-2 ring-textMuted/60",
                  )}
                >
                  {opts.accent === a.value && <Check className="size-3.5 text-appBg" />}
                </button>
              ))}
            </div>
          </Section>
          <Section label="Typeface">
            <Seg label="Typeface" value={opts.font} items={[["sans", "Sans"], ["mono", "Mono"]]} onChange={(v) => set("font", v)} />
          </Section>
          <Section label="Spacing">
            <Seg label="Spacing" value={opts.spacing} items={[["roomy", "Roomy"], ["compact", "Compact"]]} onChange={(v) => set("spacing", v)} />
          </Section>
          <Section label="Show">
            <div className="flex flex-col gap-2.5">
              <Toggle label="Logo" on={opts.logo} onChange={(v) => set("logo", v)} />
              <Toggle label="Line details" on={opts.details} onChange={(v) => set("details", v)} />
              <Toggle label="Discount" on={opts.discount} onChange={(v) => set("discount", v)} />
              <Toggle label="Tax" on={opts.tax} onChange={(v) => set("tax", v)} />
              <Toggle label="Terms" on={opts.terms} onChange={(v) => set("terms", v)} />
            </div>
          </Section>
          <Section label="Valid for">
            <div className="flex flex-wrap gap-1.5">
              {[14, 30, 45, 60].map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={opts.validDays === d}
                  onClick={() => set("validDays", d)}
                  className={cn(
                    "h-7 rounded-md border px-2 text-caption transition-colors",
                    opts.validDays === d ? "border-textPrimary bg-textPrimary text-appBg" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg",
                  )}
                >
                  {d} days
                </button>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </aside>
  );
}
