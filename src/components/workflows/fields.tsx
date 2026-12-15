"use client";

// Block configuration fields: text with data tokens, numbers, selects, times, people and conditions.
import { Braces, Check, ChevronDown, Plus, Trash2 } from "lucide-react";
import { Select as S } from "radix-ui";
import { SelectContent, SelectItem, SelectRoot } from "@/components/overlay";
import { cn } from "@/components/ui";
import type { RichPart, WfField } from "@/data/workflows";
import { WfSwitch } from "./parts";

const INPUT =
  "w-full rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary transition-colors outline-none placeholder:text-textMuted focus-within:border-textMuted focus:border-textMuted";

/** The select trigger as the reference draws it: 36px tall (its default size wins over h-control-lg). */
const SELECT_TRIGGER =
  "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-borderDark bg-appBg px-3 py-2 text-label whitespace-nowrap text-textPrimary shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-textMuted/30 data-[placeholder]:text-textMuted *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 *:data-[slot=select-value]:overflow-hidden";

/** Option lists of the configuration selects (read from the reference). */
export const SELECT_OPTIONS: Record<string, string[]> = {
  "For": ["The record's owner", "The teammate who knows them best", "Jane Moore", "Veronica Han", "John Harry", "Lily Sinh Katty", "James Karen Baker"],
  "On": ["The trigger's contract", "Its customer", "Its signer"],
  "Written by": ["You (the text below)", "Rune, from the brief below"],
  "Every": ["Day", "Weekday (Mon–Fri)", "Week", "Month (on the 1st)"],
  "Method": ["POST", "PUT"],
  "Record": ["Customer", "Contact", "Lead", "Contract", "Quote", "Invoice", "Ticket", "Task", "Meeting", "Note", "Email"],
  "How": ["Take turns", "Always the same person"],
  "Ticket": ["The trigger's ticket"],
  "Priority": ["Leave as it is", "Low", "Normal", "High", "Urgent"],
  "Queue": ["Leave as it is", "Support", "Billing", "Technical"],
  "Status": ["Leave as it is", "Open", "Pending", "Solved"],
  "Operator": ["is", "is not", "is empty", "is not empty"],
  "Value": ["Starter", "Growth", "Scale", "Enterprise", "Custom"],
  "Operator (number)": ["is more than", "is at least", "is less than", "is at most", "is", "is not"],
};

export function FieldSelect({
  label,
  value,
  options,
  onChange,
  ariaLabel,
}: {
  label?: string;
  value: string;
  options?: string[];
  onChange?: (v: string) => void;
  ariaLabel?: string;
}) {
  const opts = options ?? SELECT_OPTIONS[label ?? ""] ?? [value];
  const list = opts.includes(value) || value === "Choose…" ? opts : [value, ...opts];
  const empty = value === "Choose…";
  return (
    <SelectRoot value={empty ? undefined : value} onValueChange={onChange}>
      <S.Trigger aria-label={ariaLabel ?? label} className={SELECT_TRIGGER}>
        <S.Value data-slot="select-value" placeholder="Choose…">
          {empty ? undefined : value}
        </S.Value>
        <ChevronDown className="size-4 shrink-0 opacity-50" />
      </S.Trigger>
      <SelectContent className="max-h-72">
        {list.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  );
}

function Token({ label, token }: { label: string; token: string }) {
  return (
    <span
      contentEditable={false}
      data-token={token}
      className="mx-0.5 inline-flex items-center rounded-chip bg-panelBg px-1.5 py-px align-baseline text-caption leading-4 text-textPrimary ring-1 ring-borderDark select-none ring-inset"
    >
      {label}
    </span>
  );
}

export function RichText({ parts, label, placeholder, multiline, onInput }: { parts: RichPart[]; label: string; placeholder: string; multiline?: boolean; onInput?: () => void }) {
  return (
    <div className={cn(INPUT, "relative flex items-start gap-1 py-1.5 pr-1")}>
      <div
        role="textbox"
        aria-label={label}
        aria-multiline={multiline || undefined}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={onInput}
        className={cn(
          "min-w-0 flex-1 leading-5 break-words whitespace-pre-wrap outline-none empty:before:text-textMuted empty:before:content-[attr(data-placeholder)]",
          multiline ? "min-h-[72px]" : "min-h-5",
        )}
      >
        {parts.map((p, i) => (typeof p === "string" ? p : <Token key={i} label={p.l} token={p.t} />))}
      </div>
      <button
        type="button"
        aria-label="Insert data"
        title="Insert data (or type {{)"
        className="flex size-6 shrink-0 items-center justify-center rounded text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg"
      >
        <Braces className="size-3.5" />
      </button>
    </div>
  );
}

function FieldShell({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption text-textSecondary">{label}</span>
      </div>
      {children}
      {help && <span className="text-caption text-textMuted">{help}</span>}
    </div>
  );
}

export function Field({ field, onChange, dirty }: { field: WfField; onChange: (f: WfField) => void; dirty: () => void }) {
  switch (field.kind) {
    case "text":
      return (
        <FieldShell label={field.label} help={field.help}>
          <RichText parts={field.value} label={field.label} placeholder={field.placeholder} multiline={field.multiline} onInput={dirty} />
        </FieldShell>
      );
    case "number":
      return (
        <FieldShell label={field.label}>
          <label className={cn(INPUT, "flex h-control-lg items-center gap-2")}>
            <input
              type="number"
              aria-label={field.label}
              min={field.min}
              value={field.value}
              onChange={(e) => onChange({ ...field, value: Number(e.target.value) })}
              className="w-full min-w-0 bg-transparent tabular-nums outline-none"
            />
            {field.suffix && <span className="shrink-0 text-caption text-textMuted">{field.suffix}</span>}
          </label>
        </FieldShell>
      );
    case "select":
      return (
        <FieldShell label={field.label}>
          <FieldSelect label={field.label} value={field.value} onChange={(v) => onChange({ ...field, value: v })} />
        </FieldShell>
      );
    case "time":
      return (
        <FieldShell label={field.label}>
          <input
            type="time"
            aria-label={field.label}
            value={field.value}
            onChange={(e) => onChange({ ...field, value: e.target.value })}
            className={cn(INPUT, "h-control-lg tabular-nums dark:[color-scheme:dark]")}
          />
        </FieldShell>
      );
    case "people":
      return (
        <FieldShell label={field.label}>
          <div className="flex flex-col gap-1">
            {field.people.map(([name, on], i) => (
              <button
                key={name}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => onChange({ ...field, people: field.people.map((p, j) => (j === i ? [p[0], !p[1]] : p)) })}
                className="flex h-8 items-center gap-2 rounded-md px-1.5 text-left text-label text-textPrimary transition-colors hover:bg-panelBg"
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded border transition-colors",
                    on ? "border-textPrimary bg-textPrimary text-appBg" : "border-borderDark",
                  )}
                >
                  {on && <Check className="size-3" />}
                </span>
                {name}
              </button>
            ))}
          </div>
        </FieldShell>
      );
    case "condition":
      return (
        <FieldShell label={field.label}>
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-2 rounded-lg border border-borderDark bg-sidebarBg p-2.5">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className="min-w-0 flex-1">
                      <button type="button" aria-label="Field" className={cn(INPUT, "flex h-control-lg items-center gap-1.5 text-left hover:bg-sidebarBg")}>
                        <Braces className="size-3.5 shrink-0 text-textMuted" />
                        <span className="min-w-0 flex-1 truncate">{field.field}</span>
                        <ChevronDown className="size-3.5 shrink-0 text-textMuted" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove condition"
                      className="flex size-7 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                  <div className={cn("grid gap-1.5 pr-[34px]", field.value ? "grid-cols-2" : "grid-cols-1")}>
                    <FieldSelect
                      ariaLabel="Operator"
                      label={field.value?.type === "number" ? "Operator (number)" : "Operator"}
                      value={field.op}
                      onChange={(v) => onChange({ ...field, op: v })}
                    />
                    {field.value?.type === "number" && (
                      <label className={cn(INPUT, "flex h-control-lg items-center gap-2")}>
                        <input
                          type="number"
                          aria-label="Value"
                          placeholder={field.value.placeholder}
                          value={field.value.v}
                          onChange={(e) => onChange({ ...field, value: { type: "number", v: e.target.value, placeholder: field.value?.type === "number" ? field.value.placeholder : "" } })}
                          className="w-full min-w-0 bg-transparent tabular-nums outline-none placeholder:text-textMuted"
                        />
                      </label>
                    )}
                    {field.value?.type === "select" && (
                      <FieldSelect ariaLabel="Value" label={`Value: ${field.field}`} value={field.value.v} onChange={(v) => onChange({ ...field, value: { type: "select", v } })} />
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="flex h-7 w-fit items-center gap-1.5 rounded-md px-1.5 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
                >
                  <Plus className="size-3.5" />
                  Add condition
                </button>
              </div>
            </div>
            <button
              type="button"
              className="flex h-7 w-fit items-center gap-1.5 rounded-md px-1.5 text-caption text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <Plus className="size-3.5" />
              Add a group (and)
            </button>
          </div>
        </FieldShell>
      );
  }
}

export function ContinueOnError({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <section className="flex flex-col gap-3 border-t border-borderDark pt-4">
      <label className="flex items-center justify-between gap-3 text-label text-textPrimary">
        <span className="flex flex-col">
          Continue on error
          <span className="text-caption text-textMuted">If this step fails, carry on with the next one</span>
        </span>
        <WfSwitch on={on} label="Continue on error" onChange={onChange} />
      </label>
    </section>
  );
}
