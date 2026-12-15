"use client";

import { useState } from "react";
import { Calendar, DollarSign, Ellipsis, Hash, Link2, ListFilter, Pencil, Plus, SquareCheck, Trash2, Type, X, type LucideIcon } from "lucide-react";
import { SettingsScreen, SettingsSection } from "@/components/settings";
import { Button, Input } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Select } from "@/components/overlay";
import { CancelButton, IconTile, RowChip, done, selectW } from "@/components/settings-b/bits";
import { CONTRACT_FIELDS, CUSTOMER_FIELDS, FIELD_TYPES, type CustomField, type FieldType } from "@/data/settings-b-fields";

const TYPE_ICON: Record<FieldType, LucideIcon> = { text: Type, number: Hash, currency: DollarSign, date: Calendar, select: ListFilter, checkbox: SquareCheck, url: Link2 };
const typeLabel = (t: FieldType) => FIELD_TYPES.find((x) => x.value === t)!.label;

let seq = 5;

/** "SaaS · Manufacturing · filled on 3 customers": options for dropdowns, else the description; customer fields add how many are filled. */
function summary(f: CustomField, customers: boolean) {
  const parts = [f.type === "select" && f.options.length ? f.options.join(" · ") : f.description].filter(Boolean);
  if (customers) parts.push(`filled on ${f.filled ?? 0} customers`);
  return parts.join(" · ");
}

function FieldForm({ field, onSave, onCancel }: { field?: CustomField; onSave: (f: Omit<CustomField, "id" | "filled">) => void; onCancel: () => void }) {
  const [name, setName] = useState(field?.name ?? "");
  const [type, setType] = useState<FieldType>(field?.type ?? "text");
  const [description, setDescription] = useState(field?.description ?? "");
  const [options, setOptions] = useState<string[]>(field?.options ?? []);
  const [option, setOption] = useState("");

  return (
    <form
      className="flex animate-fade flex-col gap-3 bg-panelBg/40 px-4 py-4 md:px-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onSave({ name: name.trim(), type, description: description.trim(), options: type === "select" ? options : [] });
      }}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
    >
      <div className="flex flex-wrap gap-2">
        <Input variant="settings" autoFocus placeholder="Field name, e.g. Industry" aria-label="Field name" value={name} onChange={(e) => setName(e.target.value)} className="sm:w-[260px]" />
        <Select aria-label="Field type" value={type} onValueChange={(v) => setType(v as FieldType)} options={FIELD_TYPES} className={selectW("sm:w-[160px]")} />
      </div>
      <Input variant="settings" placeholder="Description (optional)" aria-label="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="sm:w-full" />
      {type === "select" && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-borderDark bg-appBg p-1.5">
          {options.map((o) => (
            <span key={o} className="inline-flex h-6 items-center gap-1 rounded bg-panelBg pr-1 pl-2 text-label text-textPrimary">
              {o}
              <button type="button" aria-label={`Remove ${o}`} onClick={() => setOptions((all) => all.filter((x) => x !== o))} className="flex size-4 items-center justify-center rounded hover:bg-appBg">
                <X className="size-3 text-textMuted" />
              </button>
            </span>
          ))}
          <input
            aria-label="Add option"
            placeholder={options.length ? "Add option" : "Add the first option and press Return"}
            value={option}
            onChange={(e) => setOption(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const o = option.trim();
                if (o && !options.includes(o)) setOptions((all) => [...all, o]);
                setOption("");
              }
              if (e.key === "Backspace" && !option && options.length) setOptions((all) => all.slice(0, -1));
            }}
            className="h-6 min-w-[160px] flex-1 bg-transparent px-1 text-label text-textPrimary outline-none placeholder:text-textMuted"
          />
        </div>
      )}
      <div className="flex gap-2">
        <Button variant="primary" size="control" type="submit" disabled={!name.trim()}>
          {field ? "Save field" : "Add field"}
        </Button>
        <CancelButton onClick={onCancel} />
      </div>
    </form>
  );
}

function FieldSection({ title, description, initial, customers }: { title: string; description: string; initial: CustomField[]; customers: boolean }) {
  const [fields, setFields] = useState(initial);
  // "new" while adding, a field id while editing that field.
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <SettingsSection
      title={title}
      description={description}
      action={
        editing ? undefined : (
          <Button variant="primary" size="control" icon={Plus} onClick={() => setEditing("new")}>
            New field
          </Button>
        )
      }
    >
      {editing === "new" && (
        <FieldForm
          onCancel={() => setEditing(null)}
          onSave={(f) => {
            setFields((all) => [...all, { ...f, id: `f${seq++}`, filled: customers ? 0 : undefined }]);
            setEditing(null);
            done(`${f.name} added`);
          }}
        />
      )}
      {fields.map((f) =>
        editing === f.id ? (
          <FieldForm
            key={f.id}
            field={f}
            onCancel={() => setEditing(null)}
            onSave={(next) => {
              setFields((all) => all.map((x) => (x.id === f.id ? { ...x, ...next } : x)));
              setEditing(null);
              done(`${next.name} saved`);
            }}
          />
        ) : (
          <FieldRow
            key={f.id}
            field={f}
            customers={customers}
            onEdit={() => setEditing(f.id)}
            onDelete={() => {
              setFields((all) => all.filter((x) => x.id !== f.id));
              done(`${f.name} deleted`);
            }}
          />
        ),
      )}
    </SettingsSection>
  );
}

function FieldRow({ field: f, customers, onEdit, onDelete }: { field: CustomField; customers: boolean; onEdit: () => void; onDelete: () => void }) {
  return (
    <div id={`setting-field-${f.id}`} data-setting={`field-${f.id}`} className="flex items-center gap-3 px-4 py-3.5 md:px-5">
      <IconTile icon={TYPE_ICON[f.type]} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2 text-body text-textPrimary">
          {f.name}
          <RowChip>{typeLabel(f.type)}</RowChip>
        </span>
        <span className="truncate text-label text-textMuted">{summary(f, customers)}</span>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label={`More for ${f.name}`} className="flex size-control-lg items-center justify-center rounded-md hover:bg-panelBg">
            <Ellipsis className="size-4 text-textMuted" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem icon={<Pencil />} onSelect={onEdit}>
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem icon={<Trash2 />} destructive onSelect={onDelete}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default function CustomFieldsSettings() {
  return (
    <SettingsScreen
      title="Custom fields"
      intro="Add your own fields to customers and contracts. Customer fields appear on each profile's Details tab, where anyone can fill them in."
    >
      <FieldSection title="Customer fields" description="Shown on the customer profile." initial={CUSTOMER_FIELDS} customers />
      <FieldSection title="Contract fields" description="Shown on the contract page." initial={CONTRACT_FIELDS} customers={false} />
    </SettingsScreen>
  );
}
