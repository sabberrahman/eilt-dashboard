"use client";

// The Add card drawer: search, type chips and the card catalog. Adding appends to the open dashboard.
import { useMemo, useState } from "react";
import {
  BadgeDollarSign, ChartColumn, ChartColumnStacked, ChartLine, ChartNoAxesGantt, ChartPie, ChartSpline, CircleAlert, FileCheck2, FileSignature, Funnel, Gauge, HandCoins, Hourglass, Inbox, LayoutGrid, LifeBuoy, ListChecks, MessagesSquare, Percent, Plus, Receipt, Repeat, Scale, Search, Snowflake, Star, Target, Timer, Trophy, UserPlus, Users, Waypoints, Workflow, type LucideIcon,
} from "lucide-react";
import { CalendarClock } from "./icons";
import { cn } from "@/components/ui";
import { CARD_CATALOG, type CardDef, type CardKind } from "@/data/dashboard";
import { Drawer } from "@/components/overlay";
import { EmptyArt } from "./EmptyArt";

const ICONS: Record<string, LucideIcon> = {
  repeat: Repeat, "hand-coins": HandCoins, "badge-dollar-sign": BadgeDollarSign, "calendar-clock": CalendarClock,
  "circle-alert": CircleAlert, "list-checks": ListChecks, users: Users, gauge: Gauge, target: Target, scale: Scale,
  percent: Percent, "user-plus": UserPlus, "file-signature": FileSignature, "file-check-2": FileCheck2, "life-buoy": LifeBuoy,
  timer: Timer, star: Star, "chart-line": ChartLine, "chart-pie": ChartPie, "chart-column": ChartColumn,
  "chart-no-axes-gantt": ChartNoAxesGantt, "chart-spline": ChartSpline, "chart-column-stacked": ChartColumnStacked,
  funnel: Funnel, hourglass: Hourglass, inbox: Inbox, trophy: Trophy, "messages-square": MessagesSquare, receipt: Receipt,
  waypoints: Waypoints, snowflake: Snowflake, workflow: Workflow,
};

const AGE_PREVIEW = new Set(["quotes-by-status", "receivables"]);
const COLUMN_PREVIEW = new Set(["collections"]);

function Preview({ card }: { card: CardDef }) {
  const Icon = ICONS[card.icon];
  let body: React.ReactNode;
  if (card.kind === "metric")
    body = (
      <>
        <span className="h-1 w-6 rounded-full bg-kbdBg" />
        <span className="h-2 w-10 rounded-full bg-textMuted/50" />
      </>
    );
  else if (card.kind === "list")
    body = [80, 65, 72].map((w) => (
      <span key={w} className="flex items-center gap-1">
        <span className="size-1.5 shrink-0 rounded-full bg-kbdBg" />
        <span className="h-1 rounded-full bg-kbdBg" style={{ width: `${w}%` }} />
      </span>
    ));
  else if (AGE_PREVIEW.has(card.id))
    body = (
      <span className="flex h-2 w-full gap-px overflow-hidden rounded-full">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="flex-1" style={{ background: `var(--age-${i})` }} />
        ))}
      </span>
    );
  else if (COLUMN_PREVIEW.has(card.id))
    body = (
      <span className="flex h-6 items-end gap-0.5">
        {[40, 70, 55, 85, 60, 95].map((h, i) => (
          <span key={i} className="flex-1 rounded-t-[2px]" style={{ height: `${h}%`, background: "var(--series-1)" }} />
        ))}
      </span>
    );
  else
    body = [90, 60, 35].map((w) => <span key={w} className="h-1.5 rounded-full" style={{ width: `${w}%`, background: "var(--series-1)" }} />);
  return (
    <span className="relative flex h-11 w-16 shrink-0 flex-col justify-center gap-1 overflow-hidden rounded-md border border-borderDark bg-panelBg/60 px-2 dark:bg-white/4">
      {body}
      {Icon && <Icon className="absolute right-1 bottom-1 size-3 text-textMuted/70" />}
    </span>
  );
}

const CHIPS: { value: "all" | CardKind; label: string }[] = [
  { value: "all", label: "All" },
  { value: "metric", label: "Metrics" },
  { value: "chart", label: "Charts" },
  { value: "list", label: "Lists" },
];

const SECTIONS: { kind: CardKind; title: string }[] = [
  { kind: "metric", title: "Metrics" },
  { kind: "chart", title: "Charts" },
  { kind: "list", title: "Lists" },
];

export function AddCardDrawer({
  open,
  onClose,
  target,
  onPage,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  target: string;
  onPage: Set<string>;
  onAdd: (card: CardDef) => void;
}) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | CardKind>("all");
  const term = q.trim().toLowerCase();
  const list = useMemo(
    () => CARD_CATALOG.filter((c) => (kind === "all" || c.kind === kind) && (!term || `${c.title} ${c.desc}`.toLowerCase().includes(term))),
    [kind, term],
  );

  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()} label="Add card" icon={<LayoutGrid />} width={480} minWidth={400} bodyClassName="overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 border-b border-borderDark px-4 py-3">
        <span className="text-caption text-textMuted">
          Adding to <span className="text-textSecondary">{target}</span>
        </span>
        <label className="flex h-control-lg items-center gap-2 rounded-md border border-borderDark bg-appBg px-2.5 transition-colors focus-within:border-textMuted">
          <Search className="size-4 shrink-0 text-textMuted" />
          <input
            type="search"
            placeholder="Search cards"
            aria-label="Search cards"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
          />
        </label>
        <div role="tablist" aria-label="Card types" className="flex gap-1.5">
          {CHIPS.map((c) => (
            <button
              key={c.value}
              type="button"
              role="tab"
              aria-selected={kind === c.value}
              onClick={() => setKind(c.value)}
              className={cn(
                "h-7 rounded-full border px-3 text-caption transition-colors",
                kind === c.value ? "border-transparent bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {list.length === 0 ? (
          <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
            <EmptyArt variant="search" />
            <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">No cards match</h2>
            <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Try a different word, like “revenue” or “tasks”.</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setQ("")}
                className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
              >
                Clear search
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {SECTIONS.map((s) => {
              const cards = list.filter((c) => c.kind === s.kind);
              if (!cards.length) return null;
              return (
                <section key={s.kind} className="flex flex-col gap-2">
                  <h3 className="text-caption text-textMuted">{s.title}</h3>
                  {cards.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={`Add ${c.title}`}
                      onClick={() => onAdd(c)}
                      className="group flex w-full items-center gap-3 rounded-lg border border-borderDark bg-card p-2.5 text-left transition-[border-color,box-shadow] hover:border-textMuted/40 hover:shadow-sm"
                    >
                      <Preview card={c} />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-label font-medium text-textPrimary">{c.title}</span>
                          {onPage.has(c.id) && <span className="shrink-0 rounded-full bg-panelBg px-1.5 text-micro leading-4 text-textMuted">On page</span>}
                        </span>
                        <span className="truncate text-caption text-textMuted">{c.desc}</span>
                      </span>
                      <span className="hidden shrink-0 text-caption text-textMuted tabular-nums sm:inline">
                        {c.w}×{c.h}
                      </span>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg text-textMuted transition-colors group-hover:text-textPrimary">
                        <Plus className="size-4" />
                      </span>
                    </button>
                  ))}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </Drawer>
  );
}
