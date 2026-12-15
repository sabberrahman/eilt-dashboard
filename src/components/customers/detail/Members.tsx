"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, AtSign, Briefcase, CircleUser, Gauge, LayoutGrid, ListFilter, Phone, Plus, Star, Table2, Waypoints } from "lucide-react";
import { DataTable, avatarBg, cn, type Column } from "@/components/ui";
import type { CustomerDetail, Person } from "@/data/customers-detail-types";
import { SOFT, dot } from "../tones";

function Rel({ p }: { p: Person }) {
  if (!p.rel) return <span className="text-label text-textMuted">—</span>;
  return (
    <span className="flex min-w-0 items-center gap-2" title={p.relText ?? undefined}>
      <span className={cn("inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border border-transparent px-2 text-caption whitespace-nowrap", (p.rel[1] && SOFT[p.rel[1]]) || "bg-panelBg text-textMuted")}>
        <span className={cn("size-1.5 shrink-0 rounded-full", dot(p.rel[1]))} />
        {p.rel[0]}
      </span>
      <span className="truncate text-label text-textMuted">{p.relText}</span>
    </span>
  );
}

const COLS: Column<Person>[] = [
  {
    key: "person",
    label: "Person",
    icon: CircleUser,
    width: 260,
    sticky: true,
    render: (p) => (
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex shrink-0 rounded-full" style={{ width: 20, height: 20, ...(p.av ? avatarBg(p.av) : {}) }} />
        <span className="truncate text-label text-textPrimary">{p.name}</span>
        {p.primary && (
          <span className="flex h-4.5 shrink-0 items-center gap-1 rounded-full border border-borderDark px-1.5 text-micro leading-none text-textMuted">
            <Star className="size-2.5" />
            Primary
          </span>
        )}
      </div>
    ),
  },
  {
    key: "email",
    label: "Email addresses",
    icon: AtSign,
    width: 260,
    render: (p) => (
      <a href={`mailto:${p.email}`} onClick={(e) => e.stopPropagation()} className="truncate text-label text-blue-600 hover:underline dark:text-blue-400">
        {p.email}
      </a>
    ),
  },
  { key: "title", label: "Job title", icon: Briefcase, width: 220, render: (p) => <span className="truncate text-label text-textPrimary">{p.title}</span> },
  { key: "rel", label: "Relationship", icon: Gauge, width: 260, render: (p) => <Rel p={p} /> },
  { key: "phone", label: "Phone", icon: Phone, width: 200, render: (p) => <span className="text-label text-textSecondary tabular-nums">{p.phone}</span> },
];

function PeopleCards({ people }: { people: Person[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
      {people.map((p) => (
        <div key={p.id} className="flex min-w-0 flex-col gap-3 rounded-lg border border-borderDark bg-card p-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="size-8 shrink-0 rounded-full" style={p.av ? avatarBg(p.av) : undefined} />
            <span className="flex min-w-0 flex-col">
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-label font-medium text-textPrimary">{p.name}</span>
                {p.primary && <Star className="size-3 shrink-0 text-textMuted" />}
              </span>
              <span className="truncate text-caption text-textMuted">{p.title}</span>
            </span>
          </div>
          <Rel p={p} />
          <div className="flex flex-col gap-1 border-t border-borderDark pt-2.5 text-caption">
            <a href={`mailto:${p.email}`} className="truncate text-blue-600 hover:underline dark:text-blue-400">
              {p.email}
            </a>
            <span className="text-textSecondary tabular-nums">{p.phone}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MembersTab({ c }: { c: CustomerDetail }) {
  const [layout, setLayout] = useState<"table" | "cards">("table");
  const m = c.members;
  return (
    <div className="flex min-h-0 animate-fade-in flex-col">
      <div className="flex items-center gap-2 px-5 pt-4 pb-3">
        <h3 className="grow text-body leading-6 font-medium text-textPrimary">People</h3>
        <div role="tablist" aria-label="Layout" className="flex h-control items-center rounded-md border border-borderDark p-0.5">
          {(
            [
              ["table", "Table", Table2],
              ["cards", "Cards", LayoutGrid],
            ] as const
          ).map(([v, label, Icon]) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-label={label}
              title={label}
              aria-selected={layout === v}
              onClick={() => setLayout(v)}
              className={cn("flex h-full items-center rounded px-1.5 transition-colors", layout === v ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
        <Link href={m.network ?? "/network"} className="flex h-control items-center gap-1.5 rounded-md pr-2.5 pl-2 text-label text-textSecondary transition-colors hover:bg-panelBg">
          <Waypoints className="size-4 text-textMuted" />
          <span className="hidden sm:inline">Network map</span>
        </Link>
        <button
          type="button"
          className="flex h-control items-center gap-1.5 rounded-md border border-borderDark bg-appBg pr-2.5 pl-2 text-label text-textPrimary shadow-xs transition-colors hover:bg-panelBg"
        >
          <Plus className="size-4 text-textMuted" />
          Add person
        </button>
      </div>
      <div className="flex items-center gap-2 border-y border-borderDark px-5 py-2.5">
        <button
          type="button"
          className="flex h-control items-center gap-1.5 rounded-md border border-dashed border-borderDark px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
        >
          <ArrowUpDown className="size-4 text-textMuted" />
          Sort
        </button>
        <div className="h-4 w-hairline bg-borderDark" />
        <button
          type="button"
          className="flex h-control items-center gap-1.5 rounded-md border border-dashed border-borderDark px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
        >
          <ListFilter className="size-4 text-textMuted" />
          Filter
        </button>
      </div>
      {layout === "table" ? (
        <div className="flex min-h-0 animate-fade flex-col">
          <DataTable label={`People at ${c.name}`} columns={COLS} rows={m.people} rowKey={(p) => p.id} numbered={false} footer={false} noun="person" />
        </div>
      ) : (
        <PeopleCards people={m.people} />
      )}
    </div>
  );
}
