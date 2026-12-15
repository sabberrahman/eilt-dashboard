"use client";

import { useState } from "react";
import { avatarBg, cn } from "@/components/ui";
import type { CustomerRow } from "@/data/customers";
import { MESH } from "./tones";
import { growthTextCls } from "./cells";

const RATINGS: { label: string; dot: string }[] = [
  { label: "Excellent", dot: "bg-green-500" },
  { label: "Good", dot: "bg-green-500" },
  { label: "Normal", dot: "bg-blue-500" },
  { label: "Bad", dot: "bg-red-500" },
  { label: "Very Bad", dot: "bg-red-500" },
];

const GROWTH_TITLE = (c: CustomerRow) => (c.growth.tone === "new" ? "No payments in the 6 months before, so nothing to compare" : "Last 6 months vs the 6 before");

function Card({ c, onOpen, dragging, onDrag }: { c: CustomerRow; onOpen: () => void; dragging: boolean; onDrag: (on: boolean) => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-roledescription="draggable customer card"
      data-flip-id={c.id}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(c.id));
        e.dataTransfer.effectAllowed = "move";
        onDrag(true);
      }}
      onDragEnd={() => onDrag(false)}
      onClick={onOpen}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}
      className={cn("crm-focus rounded-lg transition-opacity outline-none", dragging && "opacity-40")}
    >
      <div className="flex cursor-grab flex-col gap-3 rounded-lg border border-borderDark bg-card p-4 shadow-xs transition-[border-color,box-shadow] hover:border-textMuted/40 hover:shadow-sm active:cursor-grabbing">
        <div className="flex min-w-0 items-center gap-2">
          <span className={cn("size-5 shrink-0 rounded-chip", MESH[c.mesh])} />
          <span className="truncate text-label font-medium text-textPrimary">{c.name}</span>
        </div>
        <span className="truncate text-caption text-textMuted">
          {c.location} · {c.employees} employees
        </span>
        <div className="flex items-center justify-between gap-2">
          <span title={GROWTH_TITLE(c)} className={cn("tabular-nums", growthTextCls(c), "text-caption")}>
            {c.growth.text}
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="size-4 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(c.owner[1])} />
            <span className="truncate text-caption text-textSecondary">{c.owner[0]}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/** Kanban: columns by rating (drag a card to change it) or by owner. */
export function CustomersKanban({ rows, onOpen }: { rows: CustomerRow[]; onOpen: (c: CustomerRow) => void }) {
  const [by, setBy] = useState<"rating" | "owner">("rating");
  const [rating, setRating] = useState<Record<number, string>>({});
  const [owner, setOwner] = useState<Record<number, [string, number]>>({});
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const list = rows.map((c) => ({ ...c, growth: { ...c.growth, label: rating[c.id] ?? c.growth.label }, owner: owner[c.id] ?? c.owner }));
  const owners: { label: string; av: number }[] = [];
  for (const c of rows) if (!owners.some((o) => o.label === c.owner[0])) owners.push({ label: c.owner[0], av: c.owner[1] });
  const cols =
    by === "rating"
      ? RATINGS.map((r) => ({ key: r.label, head: <span className={cn("size-1.5 rounded-full", r.dot)} />, items: list.filter((c) => c.growth.label === r.label) }))
      : owners.map((o) => ({
          key: o.label,
          head: <span className="size-4 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(o.av)} />,
          items: list.filter((c) => c.owner[0] === o.label),
        }));

  const drop = (key: string, id: number) => {
    if (by === "rating") setRating((r) => ({ ...r, [id]: key }));
    else {
      const o = owners.find((x) => x.label === key);
      if (o) setOwner((m) => ({ ...m, [id]: [o.label, o.av] }));
    }
  };

  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div role="region" aria-label="Kanban" className="flex min-h-0 flex-1 animate-fade flex-col">
        <div className="flex h-12 shrink-0 items-center gap-3 px-6">
          <span className="shrink-0 text-caption whitespace-nowrap text-textMuted">Group by</span>
          <div role="group" aria-label="Group by" className="flex h-7 shrink-0 rounded-md border border-borderDark p-0.5">
            {(["rating", "owner"] as const).map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={by === g}
                onClick={() => setBy(g)}
                className={cn("rounded px-2.5 text-caption capitalize transition-colors", by === g ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
              >
                {g}
              </button>
            ))}
          </div>
          <span className="hidden truncate text-caption text-textMuted md:inline">Drag a card to change its {by}</span>
        </div>
        <div className="flex min-h-0 flex-1 gap-5 overflow-auto px-6 pt-1 pb-6">
          {cols.map((col) => (
            <section
              key={col.key}
              aria-label={`${col.key}, ${col.items.length} customers`}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(col.key);
              }}
              onDragLeave={() => setOver((o) => (o === col.key ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                drop(col.key, Number(e.dataTransfer.getData("text/plain")));
                setOver(null);
              }}
              className={cn(
                "flex h-fit min-h-[160px] w-[300px] shrink-0 flex-col gap-2.5 rounded-xl bg-panelBg p-2.5 transition-[box-shadow,background-color] duration-(--motion-base)",
                over === col.key && "ring-2 ring-textMuted/30",
              )}
            >
              <header className="flex h-9 items-center gap-2 px-1.5">
                {col.head}
                <span className="truncate text-label font-medium text-textPrimary">{col.key}</span>
                <span className="text-caption text-textMuted tabular-nums">{col.items.length}</span>
              </header>
              {col.items.map((c) => (
                <Card key={c.id} c={c} onOpen={() => onOpen(c)} dragging={drag === c.id} onDrag={(on) => setDrag(on ? c.id : null)} />
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
