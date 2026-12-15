"use client";

// Forecast layout: open leads grouped by the month they are expected to close, each month with
// a total-vs-weighted bar. Months fold open and shut.
import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/components/ui";
import type { Lead } from "@/data/leads";
import { LeadStagePill } from "./parts";

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export function Forecast({ rows }: { rows: Lead[] }) {
  const dated = rows.filter((r) => r.closeIso).sort((a, b) => a.closeIso!.localeCompare(b.closeIso!));
  const months: { key: string; label: string; rows: Lead[] }[] = [];
  for (const r of dated) {
    const key = r.closeIso!.slice(0, 7);
    let m = months.find((x) => x.key === key);
    if (!m) {
      const d = new Date(key + "-01T00:00:00");
      m = { key, label: d.toLocaleDateString("en-US", { month: "long", year: "numeric" }), rows: [] };
      months.push(m);
    }
    m.rows.push(r);
  }
  const sum = (rs: Lead[]) => rs.reduce((a, r) => a + r.value, 0);
  const wsum = (rs: Lead[]) => rs.reduce((a, r) => a + (r.value * r.prob) / 100, 0);
  const max = Math.max(1, ...months.map((m) => sum(m.rows)));
  const [shut, setShut] = useState<Set<string>>(new Set());
  const toggle = (k: string) =>
    setShut((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[960px] flex-col gap-4 px-4 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-caption text-textMuted">
              {dated.length} open lead{dated.length === 1 ? "" : "s"} · {money(wsum(dated))} weighted
            </p>
            <span className="flex items-center gap-4 text-caption text-textMuted">
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="h-2 w-3 rounded-sm bg-kbdBg" />
                Total value
              </span>
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="h-2 w-3 rounded-sm" style={{ background: "var(--series-1)" }} />
                Weighted
              </span>
            </span>
          </div>
          <ol className="flex flex-col gap-3">
            {months.map((m) => {
              const open = !shut.has(m.key);
              const t = sum(m.rows);
              const w = wsum(m.rows);
              return (
                <li key={m.key} className="animate-fade-in overflow-hidden rounded-lg border border-borderDark bg-card">
                  <button type="button" aria-expanded={open} onClick={() => toggle(m.key)} className="flex w-full flex-col gap-2.5 px-4 py-3 text-left transition-colors hover:bg-panelBg/50">
                    <span className="flex w-full items-center gap-2">
                      <ChevronRight className={cn("size-3.5 shrink-0 text-textMuted transition-transform duration-(--motion-base)", open && "rotate-90")} />
                      <span className="text-label font-medium text-textPrimary">{m.label}</span>
                      <span className="text-caption text-textMuted tabular-nums">{m.rows.length}</span>
                      <span className="ml-auto text-caption text-textMuted tabular-nums">
                        {money(t)} <span className="text-textPrimary">· {money(w)} weighted</span>
                      </span>
                    </span>
                    <span role="img" aria-label={`${money(t)} total, ${money(w)} weighted`} className="relative h-2 w-full overflow-hidden rounded-full bg-panelBg">
                      <span className="absolute inset-y-0 left-0 rounded-full bg-kbdBg" style={{ width: `${(t / max) * 100}%` }} />
                      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(w / max) * 100}%`, background: "var(--series-1)" }} />
                    </span>
                  </button>
                  <div className={cn("grid transition-[grid-template-rows] duration-(--motion-panel) ease-smooth motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <ul className="min-h-0 overflow-hidden">
                      {m.rows.map((r) => (
                        <li key={r.id} className="border-t border-borderDark">
                          <Link
                            href={`/leads/${r.id}`}
                            className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 transition-colors hover:bg-panelBg sm:grid-cols-[minmax(0,1fr)_120px_110px_90px_100px]"
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span aria-hidden className={cn("shrink-0 rounded-chip", `mesh-g${r.mesh}`)} style={{ width: 16, height: 16 }} />
                              <span className="truncate text-label text-textPrimary">{r.company}</span>
                            </span>
                            <span className="justify-self-end sm:justify-self-start">
                              <LeadStagePill stage={r.stage} />
                            </span>
                            <span className="text-caption text-textMuted tabular-nums sm:text-label sm:text-textPrimary">{money(r.value)}</span>
                            <span className="justify-self-end text-caption text-textMuted tabular-nums sm:justify-self-start sm:text-label">{r.prob}%</span>
                            <span className="hidden text-label tabular-nums sm:block text-textSecondary">{r.close}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
