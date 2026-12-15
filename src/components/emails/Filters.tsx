"use client";

import { useState } from "react";
import { Check, ChevronDown, ListFilter, Search } from "lucide-react";
import { cn } from "@/components/ui";
import { Popover, PopoverContent, PopoverTrigger, PopoverClose } from "@/components/overlay/Popover";
import type { Mesh } from "@/components/ui/entity";

export type MailFilters = { from: string; to: string; domain: string; date: "any" | "7" | "30" | "90"; customer: string | null; attachments: boolean };
export const NO_FILTERS: MailFilters = { from: "", to: "", domain: "", date: "any", customer: null, attachments: false };

export function activeFilters(f: MailFilters) {
  return (f.from ? 1 : 0) + (f.to ? 1 : 0) + (f.domain ? 1 : 0) + (f.date !== "any" ? 1 : 0) + (f.customer ? 1 : 0) + (f.attachments ? 1 : 0);
}

const INPUT =
  "h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted";

const DATES: { v: MailFilters["date"]; label: string }[] = [
  { v: "any", label: "Any time" },
  { v: "7", label: "Last 7 days" },
  { v: "30", label: "Last 30 days" },
  { v: "90", label: "Last 3 months" },
];

function CustomerPicker({ value, customers, onChange }: { value: string | null; customers: { name: string; mesh: Mesh }[]; onChange: (v: string | null) => void }) {
  const [q, setQ] = useState("");
  const shown = customers.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Popover>
      <div className="flex items-center gap-1.5">
        <PopoverTrigger className="flex flex-1 items-center gap-2 text-left data-[state=open]:border-textMuted">
          <span className={cn("min-w-0 flex-1 truncate", value ? "text-textPrimary" : "text-textMuted")}>{value ?? "Any customer"}</span>
          <ChevronDown className="size-4 shrink-0 text-textMuted" />
        </PopoverTrigger>
      </div>
      <PopoverContent align="start" sideOffset={4} className="w-72 p-0" flush>
        <div className="flex items-center gap-2 border-b border-borderDark px-3 py-2">
          <Search className="size-3.5 shrink-0 text-textMuted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers" className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted" />
        </div>
        <div className="flex max-h-64 flex-col overflow-y-auto p-1.5">
          <PopoverClose asChild>
            <button type="button" onClick={() => onChange(null)} className="flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-label text-textSecondary hover:bg-panelBg hover:text-textPrimary">
              <span className="min-w-0 flex-1 truncate">Any customer</span>
              {!value && <Check className="size-4 text-textPrimary" />}
            </button>
          </PopoverClose>
          {shown.map((c) => (
            <PopoverClose asChild key={c.name}>
              <button type="button" onClick={() => onChange(c.name)} className="flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-label text-textSecondary hover:bg-panelBg hover:text-textPrimary">
                <span className={`size-4 shrink-0 rounded-chip mesh-g${c.mesh}`} />
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                {value === c.name && <Check className="size-4 text-textPrimary" />}
              </button>
            </PopoverClose>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function FiltersButton({ value, onChange, customers }: { value: MailFilters; onChange: (f: MailFilters) => void; customers: { name: string; mesh: Mesh }[] }) {
  const set = <K extends keyof MailFilters>(k: K, v: MailFilters[K]) => onChange({ ...value, [k]: v });
  const n = activeFilters(value);
  return (
    <Popover>
      <PopoverTrigger className="flex h-control shrink-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg">
        <ListFilter className="size-4 text-textMuted" />
        Filters
        {n > 0 && <span className="text-caption text-textMuted tabular-nums">{n}</span>}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={4} className="flex w-80 flex-col gap-3 p-3">
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-caption text-textMuted">From</span>
            <input value={value.from} onChange={(e) => set("from", e.target.value)} placeholder="Name or email" className={INPUT} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-caption text-textMuted">To</span>
            <input value={value.to} onChange={(e) => set("to", e.target.value)} placeholder="Name or email" className={INPUT} />
          </label>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-caption text-textMuted">Domain</span>
          <input value={value.domain} onChange={(e) => set("domain", e.target.value)} placeholder="summit.com" className={INPUT} />
        </label>
        <div className="flex flex-col gap-1.5">
          <span className="text-caption text-textMuted">Date</span>
          <div className="grid grid-cols-2 gap-1.5">
            {DATES.map((d) => (
              <button
                key={d.v}
                type="button"
                aria-pressed={value.date === d.v}
                onClick={() => set("date", d.v)}
                className={cn(
                  "h-control rounded-md border text-caption transition-colors",
                  value.date === d.v ? "border-textMuted/50 bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg",
                )}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-caption text-textMuted">Linked customer</span>
          <CustomerPicker value={value.customer} customers={customers} onChange={(v) => set("customer", v)} />
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 text-label text-textPrimary">
          <input type="checkbox" className="crm-check" checked={value.attachments} onChange={(e) => set("attachments", e.target.checked)} />
          Has attachments
        </label>
      </PopoverContent>
    </Popover>
  );
}
