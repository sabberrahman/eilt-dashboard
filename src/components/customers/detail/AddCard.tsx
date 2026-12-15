"use client";

import { useState } from "react";
import {
  Activity, Building2, CalendarDays, ChartColumn, ChartNoAxesGantt, ChartSpline, CircleDollarSign, Files, LayoutGrid, Mail, MessageSquareReply, Plus,
  Receipt, ScrollText, Search, SquareCheck, TrendingUp, UsersRound, Wallet, type LucideIcon,
} from "lucide-react";
import { Drawer } from "@/components/overlay";
import { cn } from "@/components/ui";

type Kind = "metric" | "hbars" | "bars" | "status" | "list";
type CardDef = [section: string, title: string, desc: string, size: string, icon: LucideIcon, kind: Kind, onPage: boolean];

const CATALOG: CardDef[] = [
  ["Metrics", "Response rate", "Share of emails and surveys they answer", "3×2", MessageSquareReply, "metric", true],
  ["Metrics", "Email exchange", "Emails sent back and forth", "3×2", Mail, "metric", true],
  ["Metrics", "Invoice amount sent", "Everything invoiced so far", "3×2", Receipt, "metric", true],
  ["Metrics", "Growth rate", "Revenue in the last 6 months vs the 6 before", "3×2", TrendingUp, "metric", true],
  ["Metrics", "Team size", "Employees and segment", "3×2", UsersRound, "metric", true],
  ["Metrics", "Company age", "Years since they were founded", "3×2", CalendarDays, "metric", true],
  ["Metrics", "Annual value", "Yearly value of live contracts", "3×2", CircleDollarSign, "metric", false],
  ["Metrics", "Outstanding", "What they still owe, and how much is late", "3×2", Wallet, "metric", false],
  ["Metrics", "Open tasks", "Tasks still to do for this customer", "3×2", SquareCheck, "metric", false],
  ["Metrics", "Contracts", "Live contracts and drafts", "3×2", ScrollText, "metric", false],
  ["Charts", "Revenue trend", "Revenue per month over 3, 6 or 12 months", "6×4", ChartSpline, "hbars", true],
  ["Charts", "Payments per month", "Money received over the last 12 months", "6×4", ChartColumn, "bars", true],
  ["Charts", "Invoices by status", "Paid, open and overdue amounts", "6×2", ChartNoAxesGantt, "status", false],
  ["Charts", "Value by contract", "Annual value of each contract", "3×4", Activity, "hbars", false],
  ["Lists", "Contracts", "Every contract with its status", "3×4", ScrollText, "list", false],
  ["Lists", "Recent invoices", "Latest invoices and whether they're paid", "3×4", Receipt, "list", false],
  ["Lists", "Open tasks", "Tick tasks off right from the overview", "6×4", SquareCheck, "list", false],
  ["Lists", "Documents", "Files shared with this customer", "3×4", Files, "list", false],
  ["Lists", "People", "Contacts at this company", "3×4", Building2, "list", false],
];

function Preview({ kind, icon: Icon }: { kind: Kind; icon: LucideIcon }) {
  return (
    <span className="relative flex h-11 w-16 shrink-0 flex-col justify-center gap-1 overflow-hidden rounded-md border border-borderDark bg-panelBg/60 px-2 dark:bg-white/4">
      {kind === "metric" && (
        <>
          <span className="h-1 w-6 rounded-full bg-kbdBg" />
          <span className="h-2 w-10 rounded-full bg-textMuted/50" />
        </>
      )}
      {kind === "hbars" &&
        [90, 60, 35].map((w) => <span key={w} className="h-1.5 rounded-full" style={{ width: `${w}%`, background: "var(--series-1)" }} />)}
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
      <Icon className="absolute right-1 bottom-1 size-3 text-textMuted/70" />
    </span>
  );
}

const TYPES = ["All", "Metrics", "Charts", "Lists"] as const;

export function AddCardDrawer({ open, onClose, name }: { open: boolean; onClose: () => void; name: string }) {
  const [type, setType] = useState<(typeof TYPES)[number]>("All");
  const [q, setQ] = useState("");
  const list = CATALOG.filter((c) => (type === "All" || c[0] === type) && (!q || `${c[1]} ${c[2]}`.toLowerCase().includes(q.toLowerCase())));
  const sections = [...new Set(list.map((c) => c[0]))];
  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()} label="Add card" title="Add card" icon={<LayoutGrid />} width={480} minWidth={400}>
      <div className="flex shrink-0 flex-col gap-3 border-b border-borderDark px-4 py-3">
        <span className="text-caption text-textMuted">
          Adding to <span className="text-textSecondary">{name} overview</span>
        </span>
        <label className="flex h-control-lg items-center gap-2 rounded-md border border-borderDark bg-appBg px-2.5 transition-colors focus-within:border-textMuted">
          <Search className="size-4 shrink-0 text-textMuted" />
          <input
            aria-label="Search cards"
            placeholder="Search cards"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
          />
        </label>
        <div role="tablist" aria-label="Card types" className="flex gap-1.5">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={type === t}
              onClick={() => setType(t)}
              className={cn(
                "h-7 rounded-full border px-3 text-caption transition-colors",
                type === t ? "border-transparent bg-panelBg text-textPrimary" : "border-borderDark text-textSecondary hover:bg-panelBg",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-6">
          {sections.map((s) => (
            <section key={s} className="flex flex-col gap-2">
              <h3 className="text-caption text-textMuted">{s}</h3>
              {list
                .filter((c) => c[0] === s)
                .map(([, title, desc, size, Icon, kind, onPage]) => (
                  <button
                    key={title}
                    type="button"
                    aria-label={`Add ${title}`}
                    className="group flex w-full items-center gap-3 rounded-lg border border-borderDark bg-card p-2.5 text-left transition-[border-color,box-shadow] hover:border-textMuted/40 hover:shadow-sm"
                  >
                    <Preview kind={kind} icon={Icon} />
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
