"use client";

// "Add card" drawer on a contract overview: a searchable catalog of metric, chart and list cards.
import { useState } from "react";
import {
  CalendarClock, ChartColumn, ChartNoAxesGantt, CircleDollarSign, Files, LayoutGrid, ListOrdered, Plus, Receipt, Repeat, ScrollText, Search, SquareCheck, Tag,
  Users, Wallet, type LucideIcon,
} from "lucide-react";
import { Drawer } from "@/components/overlay";
import { cn } from "@/components/ui/cn";

type Kind = "metric" | "bars" | "status" | "list";
const CATALOG: [section: "Metrics" | "Charts" | "Lists", title: string, desc: string, size: string, icon: LucideIcon, kind: Kind, onPage: boolean][] = [
  ["Metrics", "Annual value", "Yearly value, plan and billing", "3×2", CircleDollarSign, "metric", true],
  ["Metrics", "Renewal", "Days until the term ends", "3×2", CalendarClock, "metric", true],
  ["Metrics", "Invoiced to date", "Everything invoiced so far", "3×2", Receipt, "metric", true],
  ["Metrics", "Outstanding", "Open and overdue amounts", "3×2", Wallet, "metric", true],
  ["Metrics", "Seats", "Seats on the plan", "3×2", Users, "metric", false],
  ["Metrics", "Price per seat", "Yearly list price per seat", "3×2", Tag, "metric", false],
  ["Metrics", "Term", "Length of the contract and billing cycle", "3×2", Repeat, "metric", false],
  ["Charts", "Payments per month", "Money received over the last 12 months", "6×4", ChartColumn, "bars", false],
  ["Charts", "Invoices by status", "Paid, open and overdue amounts", "6×2", ChartNoAxesGantt, "status", true],
  ["Lists", "Invoices", "Every invoice and whether it's paid", "3×4", Receipt, "list", true],
  ["Lists", "Line items", "What the contract includes", "3×4", ListOrdered, "list", true],
  ["Lists", "Key terms", "Billing, renewal and notice terms", "3×5", ScrollText, "list", false],
  ["Lists", "Open tasks", "Tick tasks off right from the overview", "6×4", SquareCheck, "list", false],
  ["Lists", "Documents", "Files attached to this contract", "3×4", Files, "list", false],
];
const TABS = ["All", "Metrics", "Charts", "Lists"] as const;

function Thumb({ kind, icon: I }: { kind: Kind; icon: LucideIcon }) {
  return (
    <span className="relative flex h-11 w-16 shrink-0 flex-col justify-center gap-1 overflow-hidden rounded-md border border-borderDark bg-panelBg/60 px-2 dark:bg-white/4">
      {kind === "metric" && (
        <>
          <span className="h-1 w-6 rounded-full bg-kbdBg" />
          <span className="h-2 w-10 rounded-full bg-textMuted/50" />
        </>
      )}
      {kind === "bars" && (
        <span className="flex h-6 items-end gap-0.5">
          {[40, 70, 55, 85, 60, 95].map((h, i) => (
            <span key={i} className="flex-1 rounded-t-[2px]" style={{ height: `${h}%`, background: "var(--series-1)" }} />
          ))}
        </span>
      )}
      {kind === "status" && (
        <span className="flex h-2 w-full gap-px overflow-hidden rounded-full">
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className="flex-1" style={{ background: `var(--age-${n})` }} />
          ))}
        </span>
      )}
      {kind === "list" &&
        [80, 65, 72].map((w) => (
          <span key={w} className="flex items-center gap-1">
            <span className="size-1.5 shrink-0 rounded-full bg-kbdBg" />
            <span className="h-1 rounded-full bg-kbdBg" style={{ width: `${w}%` }} />
          </span>
        ))}
      <I className="absolute right-1 bottom-1 size-3 text-textMuted/70" />
    </span>
  );
}

export function AddCardDrawer({ open, onClose, id }: { open: boolean; onClose: () => void; id: string }) {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const shown = CATALOG.filter(([s, t, d]) => (tab === "All" || s === tab) && (t + d).toLowerCase().includes(q.trim().toLowerCase()));
  const sections = (["Metrics", "Charts", "Lists"] as const).map((s) => [s, shown.filter((c) => c[0] === s)] as const).filter(([, cs]) => cs.length);

  return (
    <Drawer open={open} onOpenChange={(v) => !v && onClose()} label="Add card" title="Add card" icon={<LayoutGrid />} width={480} bodyClassName="overflow-y-hidden">
      <div className="flex shrink-0 flex-col gap-3 border-b border-borderDark px-4 py-3">
        <span className="text-caption text-textMuted">
          Adding to <span className="text-textSecondary">{id} overview</span>
        </span>
        <label className="flex h-control-lg items-center gap-2 rounded-md border border-borderDark bg-appBg px-2.5 transition-colors focus-within:border-textMuted">
          <Search className="size-4 shrink-0 text-textMuted" />
          <input
            type="search"
            aria-label="Search cards"
            placeholder="Search cards"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
          />
        </label>
        <div role="tablist" aria-label="Card types" className="flex gap-1.5">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "h-7 rounded-full border px-3 text-caption transition-colors",
                tab === t ? "border-transparent bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-6">
          {sections.map(([s, cards]) => (
            <section key={s} className="flex flex-col gap-2">
              <h3 className="text-caption text-textMuted">{s}</h3>
              {cards.map(([, title, desc, size, I, kind, onPage]) => (
                <button
                  key={title}
                  type="button"
                  aria-label={`Add ${title}`}
                  className="group flex w-full items-center gap-3 rounded-lg border border-borderDark bg-card p-2.5 text-left transition-[border-color,box-shadow] hover:border-textMuted/40 hover:shadow-sm"
                >
                  <Thumb kind={kind} icon={I} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-label font-medium text-textPrimary">{title}</span>
                      {onPage && <span className="shrink-0 rounded-full bg-panelBg px-1.5 text-micro leading-4 text-textMuted">On page</span>}
                    </span>
                    <span className="truncate text-caption text-textMuted">{desc}</span>
                  </span>
                  <span className="hidden shrink-0 text-caption text-textMuted tabular-nums sm:inline">{size}</span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg text-textMuted transition-colors group-hover:text-textPrimary">
                    <Plus className="size-4" />
                  </span>
                </button>
              ))}
            </section>
          ))}
        </div>
      </div>
    </Drawer>
  );
}
