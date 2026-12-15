"use client";

// Helpdesk list: saved views, queue picker, table or board, summary strip; a row opens the ticket.
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock, CircleDot, CircleUser, Columns3, FolderInput, Gauge, Hash, LifeBuoy, Plus, Settings2, Store, Table2, Timer, Type, UserRound,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { cn } from "@/components/ui/cn";
import { HELPDESK_SUMMARY, TICKETS, VIEW_IDS, VIEW_TABS } from "@/data/helpdesk";
import type { Ticket } from "@/data/helpdesk-types";
import { HeaderSearch } from "@/components/network/HeaderSearch";
import { RecordTable, sortRows, type RecordColumn, type Sort } from "@/components/network/RecordTable";
import { SummaryStrip } from "@/components/network/SummaryStrip";
import { ViewTabs, ToolbarLabel, primaryBtn } from "@/components/network/ToolbarParts";
import { ManageViewDrawer } from "@/components/network/ListOverlays";
import { HelpdeskFilter, type TicketFilter } from "./HelpdeskFilter";
import { BulkActions } from "./BulkActions";
import { NewTicketDialog } from "./NewTicketDialog";
import { avatarStyle, PriorityDot, PriorityText, TicketStatus, TargetText } from "./TicketParts";
import { HelpdeskBoard } from "./HelpdeskBoard";
import { QUEUES, QueueMenu } from "./QueueMenu";
import { NEW_TICKET_KEY, newTicketRow, type NewTicket } from "./newTicket";

const BY_ID = new Map(TICKETS.map((t) => [t.id, t]));

/** Views a new ticket joins: every open one, Unassigned or My tickets, and Due soon when it is urgent. */
const viewsFor = (t: Ticket) =>
  ["All open", t.assignee ? (t.assignee === "Jane Moore" ? "My tickets" : "") : "Unassigned", t.priority === "Urgent" ? "Due soon" : ""].filter(Boolean);
const isLate = (t: Ticket) => t.target.tone === "red" || /^(Reply|Solve) in \d+m$/.test(t.target.text);

/** Where a new ticket sits in a saved view: after the late and nearly-due ones and anything more urgent, newest first among equals. */
function insertNew(ids: Ticket[], made: Ticket) {
  const rank = PRIORITY_RANK[made.priority] ?? 9;
  const at = ids.findIndex((t) => !isLate(t) && (PRIORITY_RANK[t.priority] ?? 9) >= rank);
  return at < 0 ? [...ids, made] : [...ids.slice(0, at), made, ...ids.slice(at)];
}
const STATUS_RANK: Record<string, number> = { New: 0, Open: 1, Pending: 2, "On hold": 3, Solved: 4, Closed: 5 };
const PRIORITY_RANK: Record<string, number> = { Urgent: 0, High: 1, Normal: 2, Low: 3 };

const COLUMNS: RecordColumn<Ticket>[] = [
  {
    key: "id",
    label: "Ticket",
    icon: Hash,
    width: 116,
    sticky: true,
    render: (t) => (
      <span className="flex items-center gap-2 text-label text-textPrimary tabular-nums">
        <PriorityDot priority={t.priority} />
        {t.id}
      </span>
    ),
  },
  { key: "subject", label: "Subject", icon: Type, width: 300, render: (t) => <span className="truncate text-label text-textPrimary">{t.subject}</span> },
  {
    key: "customer",
    label: "Customer",
    icon: Store,
    width: 200,
    render: (t) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className={cn("size-4 shrink-0 rounded-chip", t.mesh ? `mesh-g${t.mesh}` : "bg-panelBg")} />
        <span className="truncate text-label text-textPrimary">{t.customer}</span>
      </span>
    ),
  },
  {
    key: "requester",
    label: "Requester",
    icon: CircleUser,
    width: 180,
    render: (t) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className="size-4 shrink-0 rounded-full" style={avatarStyle(t.reqAvatar)} />
        <span className="truncate text-label text-textSecondary">{t.requester}</span>
      </span>
    ),
  },
  { key: "status", label: "Status", icon: CircleDot, width: 128, render: (t) => <TicketStatus status={t.status} title={t.statusTitle} /> },
  { key: "priority", label: "Priority", icon: Gauge, width: 112, render: (t) => <PriorityText priority={t.priority} /> },
  { key: "target", label: "Target", icon: Timer, width: 124, render: (t) => <TargetText target={t.target} /> },
  {
    key: "assignee",
    label: "Assignee",
    icon: UserRound,
    width: 170,
    render: (t) => (
      <span title={t.assignee ?? "Unassigned"} className="flex min-w-0 items-center gap-2">
        {t.assignee ? (
          <>
            <span className="shrink-0 rounded-full" style={{ ...avatarStyle(t.assigneeAvatar), width: 16, height: 16 }} />
            <span className="truncate text-label text-textSecondary">{t.assignee}</span>
          </>
        ) : (
          <>
            <span className="shrink-0 rounded-full border border-dashed border-textMuted/60" style={{ width: 16, height: 16 }} />
            <span className="truncate text-label text-textMuted">Unassigned</span>
          </>
        )}
      </span>
    ),
  },
  { key: "queue", label: "Queue", icon: FolderInput, width: 120, render: (t) => <span className="text-label text-textSecondary">{t.queue}</span> },
  { key: "updated", label: "Updated", icon: CalendarClock, width: 110, render: (t) => <span className="text-label text-textMuted tabular-nums">{t.updated}</span> },
];

const sortValue = (t: Ticket, key: string): string | number => {
  if (key === "status") return STATUS_RANK[t.status] ?? 9;
  if (key === "priority") return PRIORITY_RANK[t.priority] ?? 9;
  if (key === "target") return t.target.text;
  if (key === "assignee") return t.assignee ?? "";
  return String((t as unknown as Record<string, unknown>)[key] ?? "");
};

type Layout = "table" | "board";

export function HelpdeskView() {
  const router = useRouter();
  const [view, setView] = useState("All open");
  const [layout, setLayout] = useState<Layout>("table");
  const [queue, setQueue] = useState<string | null>(null);
  const [q, setQ] = useState("");
  // The saved order of each view is already "by status"; a header click re-sorts.
  const [sort, setSort] = useState<Sort>({ key: "status", dir: "asc" });
  const [custom, setCustom] = useState(false);
  const [filter, setFilter] = useState<TicketFilter>({ priority: null, assignee: null });
  const [manage, setManage] = useState(false);
  const [creating, setCreating] = useState(false);
  const [group, setGroup] = useState<"status" | "assignee">("status");

  // A ticket made with the wizard in this tab (kept in sessionStorage, like its page).
  const [made, setMade] = useState<Ticket | null>(null);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(NEW_TICKET_KEY);
      if (raw) setMade(newTicketRow(JSON.parse(raw) as NewTicket));
    } catch {}
  }, []);
  const inView = useMemo(() => {
    const ids = VIEW_IDS[view].map((id) => BY_ID.get(id)!);
    return made && viewsFor(made).includes(view) ? insertNew(ids, made) : ids;
  }, [view, made]);
  const tabs = useMemo(
    () => VIEW_TABS.map((t) => (made && t.count != null && viewsFor(made).includes(t.label) ? { ...t, count: String(Number(t.count) + 1) } : t)),
    [made],
  );
  const summary = useMemo(() => {
    if (!made) return HELPDESK_SUMMARY;
    return HELPDESK_SUMMARY.map((m) =>
      m.label === "Open tickets"
        ? { ...m, value: String(Number(m.value) + 1), sub: made.assignee ? m.sub : m.sub.replace(/(\d+) unassigned/, (_, n) => `${Number(n) + 1} unassigned`) }
        : m.label === "Targets met"
          ? { ...m, value: "62%" }
          : m,
    );
  }, [made]);
  const queueCounts = useMemo(() => Object.fromEntries(QUEUES.map((qu) => [qu, inView.filter((t) => t.queue === qu).length])), [inView]);
  const base = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return inView.filter(
      (t) =>
        (!queue || t.queue === queue) &&
        (!filter.priority || t.priority === filter.priority) &&
        (!filter.assignee || (t.assignee ?? "Unassigned") === filter.assignee) &&
        (!needle || `${t.id} ${t.subject} ${t.customer} ${t.requester}`.toLowerCase().includes(needle)),
    );
  }, [inView, queue, filter, q]);
  const rows = useMemo(() => (custom ? sortRows(base, sort, sortValue) : base), [base, sort, custom]);

  const onSort = (key: string) => {
    setCustom(true);
    setSort((s) => (s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  };

  const layoutBtn = (v: Layout, label: string, Icon: typeof Table2) => (
    <button
      type="button"
      role="radio"
      aria-checked={layout === v}
      aria-label={label}
      title={label}
      onClick={() => setLayout(v)}
      className={cn(
        "flex size-6 items-center justify-center rounded-[5px] transition-colors duration-(--motion-base)",
        layout === v ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textPrimary",
      )}
    >
      <Icon className="size-3.5" />
    </button>
  );

  return (
    <>
      <TopBar icon={<LifeBuoy className="size-4 shrink-0 text-textMuted" />} title="Helpdesk" center={<HeaderSearch placeholder="Search tickets" value={q} onChange={setQ} />} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 flex-row items-center gap-2 border-b border-borderDark bg-appBg px-2">
          <ViewTabs
            label="Ticket views"
            value={view}
            onChange={(v) => {
              setView(v);
              setCustom(false);
              setSort({ key: "status", dir: "asc" });
            }}
            items={tabs.map((t) => ({ value: t.label, label: t.label, count: t.count ?? undefined, countClassName: t.red ? "text-red-600 dark:text-red-400" : undefined }))}
          />
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <QueueMenu value={queue} onChange={setQueue} counts={queueCounts} />
            <HelpdeskFilter value={filter} onChange={setFilter} />
            <div role="radiogroup" aria-label="Layout" className="hidden items-center gap-0.5 rounded-md border border-borderDark p-0.5 md:flex">
              {layoutBtn("table", "Table", Table2)}
              {layoutBtn("board", "Board", Columns3)}
            </div>
            {layout === "board" && (
              <div className="hidden animate-fade items-center gap-0.5 md:flex">
                {(["status", "assignee"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={group === g}
                    onClick={() => setGroup(g)}
                    className={cn(
                      "flex h-7 shrink-0 flex-row items-center gap-1.5 rounded-md border px-2 py-1 transition-colors",
                      group === g ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
                    )}
                  >
                    <span className="text-label">{g === "status" ? "By status" : "By assignee"}</span>
                  </button>
                ))}
              </div>
            )}
            {layout === "table" && (
              <button type="button" onClick={() => setManage(true)} className="hidden h-control shrink-0 animate-fade cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg md:flex">
                <ToolbarLabel icon={Settings2}>Edit View</ToolbarLabel>
              </button>
            )}
            <div className="mx-1 hidden h-4 w-hairline shrink-0 bg-borderDark md:block" />
            <button type="button" onClick={() => setCreating(true)} className={primaryBtn}>
              <Plus className="size-4 shrink-0" />
              New ticket
            </button>
          </div>
        </div>
        <SummaryStrip label="Helpdesk summary" metrics={summary} />
        <div className="flex min-h-0 w-full flex-1 flex-row">
          <div className="flex min-h-0 min-w-0 flex-1 animate-fade flex-row">
            {layout === "table" ? (
              <div key="table" className="flex min-h-0 min-w-0 flex-1 animate-fade flex-col">
                <RecordTable
                  label="Tickets"
                  totalsLabel="Tickets totals"
                  columns={COLUMNS}
                  rows={rows}
                  rowKey={(t) => t.id}
                  sort={sort}
                  onSort={onSort}
                  onRowClick={(t) => router.push(`/helpdesk/${t.id}`)}
                  noun="ticket"
                  bulkActions={(keys) => <BulkActions tickets={keys.map((k) => (made && k === made.id ? made : BY_ID.get(k)!))} />}
                />
              </div>
            ) : (
              <HelpdeskBoard key={`board-${group}`} tickets={rows} by={group} />
            )}
          </div>
        </div>
        <ManageViewDrawer open={manage} onOpenChange={setManage} filter={view} sort={custom && sort ? `${COLUMNS.find((c) => c.key === sort.key)?.label} ${sort.dir === "asc" ? "↑" : "↓"}` : "Needs attention ↑"} />
        <NewTicketDialog open={creating} onOpenChange={setCreating} />
      </div>
    </>
  );
}

