"use client";

// Cards layout of the Network list: one card per person, strongest first.
import { useState } from "react";
import { Building2, CalendarClock, Check, RotateCcwClock } from "lucide-react";
import { OutlinePill } from "@/components/ui/badge";
import { avatarBg } from "@/components/ui/avatar";
import { Tooltip } from "@/components/overlay";
import { cn } from "@/components/ui/cn";
import { TEAM_AVATAR } from "@/data/network";
import type { NetPerson } from "@/data/network-types";
import { StrengthPill } from "./PersonParts";

export function CompanyMark({ mesh, size }: { mesh: number | null; size: number }) {
  if (mesh) return <span className={`shrink-0 rounded mesh-g${mesh}`} style={{ width: size, height: size }} />;
  return (
    <span className="flex shrink-0 items-center justify-center rounded border border-borderDark text-textMuted" style={{ width: size, height: size }}>
      <Building2 className="size-2.5" />
    </span>
  );
}

export function KnownAvatars({ p, size }: { p: NetPerson; size: number }) {
  const label = "Known by " + p.known.map((k) => `${k.name} (${k.count ?? "owner"})`).join(", ");
  const shown = p.known.slice(0, 3);
  const more = p.known.length - shown.length;
  return (
    <Tooltip content={label} side="top">
      <span aria-label={label} className="flex items-center">
      {shown.map((k, i) => (
        <span key={k.name} className={cn("shrink-0 rounded-full ring-2 ring-appBg", i > 0 && "-ml-1.5")} style={{ ...avatarBg(TEAM_AVATAR[k.name] ?? 21), width: size, height: size }} />
      ))}
      {more > 0 && <span className="ml-1.5 text-caption text-textMuted tabular-nums">+{more}</span>}
      </span>
    </Tooltip>
  );
}

export function NetworkCards({ rows, onOpen }: { rows: NetPerson[]; onOpen: (p: NetPerson) => void }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <ul aria-label="People" className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {rows.map((p, i) => {
            const on = sel.has(p.id);
            const hasNext = p.next !== "—";
            return (
              <li key={p.id} className="animate-fade-in" style={{ animationDelay: `${Math.min(i, 12) * 20}ms` }}>
                <div
                  className={cn(
                    "group relative flex h-full flex-col gap-3 rounded-lg border bg-card p-4 transition-colors",
                    on ? "border-textMuted" : "border-borderDark hover:border-textMuted/40",
                  )}
                >
                  <button type="button" aria-label={`Open ${p.name}`} onClick={() => onOpen(p)} className="absolute inset-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-textMuted/40" />
                  <div className="pointer-events-none flex items-start gap-3">
                    <span className="flex shrink-0 rounded-full" style={{ ...avatarBg(p.avatar), width: 36, height: 36 }} />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-label font-medium text-textPrimary">{p.name}</span>
                      <span className="truncate text-caption text-textMuted">{p.title || "—"}</span>
                    </div>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      aria-label={`Select ${p.name}`}
                      onClick={() => toggle(p.id)}
                      className={cn(
                        "pointer-events-auto relative flex size-4 shrink-0 items-center justify-center rounded border transition-[opacity,background-color] focus-visible:opacity-100 max-md:opacity-100",
                        on ? "border-brand bg-brand text-brandFg opacity-100" : "border-borderDark bg-appBg opacity-0 group-hover:opacity-100",
                      )}
                    >
                      {on && <Check className="size-3" strokeWidth={3} />}
                    </button>
                  </div>
                  <div className="pointer-events-none flex items-center gap-2">
                    <CompanyMark mesh={p.mesh} size={16} />
                    <span className="truncate text-label text-textSecondary">{p.company}</span>
                  </div>
                  <div className="pointer-events-none flex flex-col gap-1.5 rounded-md bg-panelBg px-3 py-2.5">
                    <StrengthPill strength={p.strength} className="self-start" />
                    <span className="line-clamp-2 text-caption text-textSecondary">{p.why}</span>
                  </div>
                  <div className="pointer-events-none mt-auto flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-1.5 text-caption text-textMuted">
                      {hasNext ? <CalendarClock className="size-3.5 shrink-0" /> : <RotateCcwClock className="size-3.5 shrink-0" />}
                      <span className="truncate tabular-nums">{hasNext ? p.next : p.last}</span>
                    </span>
                    <span className="pointer-events-auto relative">
                      <KnownAvatars p={p} size={18} />
                    </span>
                  </div>
                  {p.tags.length > 0 && (
                    <div className="pointer-events-none flex flex-wrap gap-1">
                      {p.tags.map((t) => (
                        <OutlinePill key={t}>{t}</OutlinePill>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
