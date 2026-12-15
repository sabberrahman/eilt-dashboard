"use client";

// Settings · Audit log: every change, filtered by type and searched, grouped by day.
import { useMemo, useState } from "react";
import { CircleArrowDown, CircleCheck } from "lucide-react";
import { SettingsScreen } from "@/components/settings";
import { Button, SearchField, cn } from "@/components/ui";
import { toast } from "@/components/overlay";
import { EmptyState } from "@/components/contracts/Empty";
import { AUDIT_CATEGORIES, AUDIT_EVENTS, type AuditCategory, type AuditEvent } from "@/data/settings-a-audit-log";

type Filter = "All" | AuditCategory;

const BAR = "block shrink-0 rounded-full bg-kbdBg dark:bg-white/12";
const BAR_SOFT = "block shrink-0 rounded-full bg-panelBg dark:bg-white/6";

/** A small timeline card with three entries and a dashed slot for the next one. */
function TimelineArt() {
  const rows = [
    { dot: "bg-green-500", w: "60%" },
    { dot: "bg-blue-500", w: "48%" },
    { dot: "bg-textMuted", w: "54%" },
  ];
  return (
    <div className="relative w-[260px] rounded-xl border border-borderDark bg-card p-3.5 shadow-lg">
      <span className="absolute top-6 bottom-9 left-[21px] w-px bg-borderDark" />
      <div className="flex flex-col gap-3.5">
        {rows.map((r) => (
          <div key={r.dot} className="relative flex items-center gap-3">
            <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-borderDark bg-card">
              <span className={cn("size-1.5 shrink-0 rounded-full", r.dot)} />
            </span>
            <span className="flex flex-1 flex-col gap-1.5">
              <span className={BAR} style={{ width: r.w, height: 6 }} />
              <span className={BAR_SOFT} style={{ width: "34%", height: 5 }} />
            </span>
            <span className={BAR_SOFT} style={{ width: 26, height: 5 }} />
          </div>
        ))}
        <div className="ml-[26px] h-[22px] rounded-md border border-dashed border-borderDark" />
      </div>
    </div>
  );
}

function EventRow({ e }: { e: AuditEvent }) {
  return (
    <li className="flex animate-fade items-center gap-3 px-4 py-3 md:px-5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-panelBg text-micro font-medium text-textSecondary">{e.initials}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-label text-textPrimary">
          <span className="font-medium">{e.actor}</span> {e.action} <span className="text-textSecondary">{e.target}</span>
        </span>
        <span className="text-caption text-textMuted">
          {e.category} · IP {e.ip}
        </span>
      </span>
      <span className="shrink-0 text-caption text-textMuted tabular-nums">{e.time}</span>
    </li>
  );
}

export function AuditLogSettings() {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: AUDIT_EVENTS.length };
    for (const e of AUDIT_EVENTS) c[e.category] = (c[e.category] ?? 0) + 1;
    return c;
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDIT_EVENTS.filter(
      (e) => (filter === "All" || e.category === filter) && (!q || `${e.actor} ${e.action} ${e.target} ${e.category}`.toLowerCase().includes(q)),
    );
  }, [filter, query]);

  const days = useMemo(() => {
    const out: { day: string; events: AuditEvent[] }[] = [];
    for (const e of shown) {
      const last = out[out.length - 1];
      if (last?.day === e.day) last.events.push(e);
      else out.push({ day: e.day, events: [e] });
    }
    return out;
  }, [shown]);

  return (
    <SettingsScreen title="Audit log" intro="Every change to people, settings, billing, security and records. Kept for 90 days on Pro.">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Event type" className="flex flex-wrap gap-1">
            {(["All", ...AUDIT_CATEGORIES] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "flex h-control items-center gap-1.5 rounded-md border px-2.5 text-label transition-colors",
                  filter === f ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
                )}
              >
                {f}
                <span className="text-caption text-textMuted tabular-nums">{counts[f] ?? 0}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <SearchField size="lg" placeholder="Search events" aria-label="Search events" value={query} onChange={(e) => setQuery(e.target.value)} />
            <Button
              variant="secondary"
              size="lg"
              icon={CircleArrowDown}
              onClick={() => toast({ icon: <CircleCheck />, message: `Exported ${shown.length} ${shown.length === 1 ? "event" : "events"}` })}
            >
              Export
            </Button>
          </div>
        </div>

        {days.length === 0 ? (
          <EmptyState art={<TimelineArt />} tag="0 events" title="Nothing matches" text="Try another type or search term." />
        ) : (
          <div id="setting-events" data-setting="events" className="flex flex-col gap-6">
            {days.map((d) => (
              <section key={d.day} aria-label={d.day} className="flex flex-col gap-2">
                <h2 className="flex items-center justify-between px-0.5 text-caption text-textMuted">
                  <span>{d.day}</span>
                  <span className="tabular-nums">{d.events.length}</span>
                </h2>
                <ul className="divide-y divide-borderDark rounded-panel border border-borderDark bg-card shadow-xs">
                  {d.events.map((e) => (
                    <EventRow key={e.id} e={e} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </SettingsScreen>
  );
}
