"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BellRing, CalendarClock, CalendarDays, CircleArrowDown, CircleDollarSign, CircleDot, CircleUser, ClipboardCopy, Clock, FilePenLine, Hash,
  ListFilter, Settings2, Store, Trash2, Type,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { Avatar } from "@/components/ui/entity";
import { SelectionAction, SelectionDivider } from "@/components/ui/table";
import { QUOTES, QUOTE_STATS, QUOTE_TABS, type QuoteRow, type QuoteTab } from "@/data/quotes";
import { RecordTable, moveColumn, type RecordColumn } from "./RecordTable";
import { ListToolbar, NewButton, StatsStrip, StatusTabs, ToolButton, ToolDivider, TopSearch } from "./ListParts";
import { StatusPill } from "./Pills";
import { OwnerFilter } from "./ListMenus";
import { ManageView, type ColWidth, type RowHeight, type ViewSort } from "./ManageView";
import { NewQuoteDialog } from "./NewQuoteDialog";
import { useCreatedAll } from "./created";
import { notify } from "./Toast";

const money = (n: number) => "$" + n.toLocaleString("en-US");

const COLUMNS: RecordColumn<QuoteRow>[] = [
  {
    key: "quote", label: "Quote", icon: Hash, width: 150, sticky: true, calc: (rs) => `${rs.length} quote${rs.length === 1 ? "" : "s"}`,
    render: (r) => <span className="truncate text-label text-textPrimary tabular-nums">{r.version ? `${r.id} · v${r.version}` : r.id}</span>,
  },
  { key: "title", label: "Title", icon: Type, width: 260, render: (r) => <span className="truncate text-label text-textSecondary">{r.title}</span> },
  {
    key: "for", label: "Lead or customer", icon: Store, width: 210, calc: (rs) => `Unique ${new Set(rs.map((r) => r.customer)).size}`,
    render: (r) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className={`shrink-0 rounded-chip mesh-g${r.mesh}`} style={{ width: 16, height: 16 }} />
        <span className="truncate text-label text-textPrimary">{r.customer}</span>
      </span>
    ),
  },
  { key: "status", label: "Status", icon: CircleDot, width: 140, calc: (rs) => `Open ${rs.filter((r) => r.status === "Sent" || r.status === "Viewed").length}`, render: (r) => <StatusPill tone={r.tone} text={r.status} extra={r.views ? `×${r.views}` : undefined} /> },
  { key: "total", label: "Total", icon: CircleDollarSign, width: 130, calc: (rs) => `Total ${money(rs.reduce((t, r) => t + r.total, 0))}`, render: (r) => <span className="text-label text-textPrimary tabular-nums">{money(r.total)}</span> },
  {
    key: "issued", label: "Sent", icon: CalendarDays, width: 130,
    render: (r) => (r.sent ? <span className="text-label text-textSecondary tabular-nums">{r.sent}</span> : <span className="text-label text-textMuted">Not sent</span>),
  },
  {
    key: "valid", label: "Valid until", icon: CalendarClock, width: 140,
    render: (r) => (
      <span className={r.validSoon ? "text-label tabular-nums text-amber-600 dark:text-amber-400" : "text-label text-textSecondary tabular-nums"}>{r.valid}</span>
    ),
  },
  {
    key: "owner", label: "Owner", icon: CircleUser, width: 170,
    render: (r) => (
      <span className="flex min-w-0 items-center gap-2">
        <Avatar n={r.ownerAv} className="size-4 bg-gradient-to-br" />
        <span className="truncate text-label text-textPrimary">{r.owner}</span>
      </span>
    ),
  },
];

const parse = (d?: string) => (d ? Date.parse(d) || 0 : 0);
const ATTENTION: Record<string, number> = { Viewed: 0, Sent: 1, Draft: 2, Accepted: 3, Declined: 4, Expired: 5 };

/** Sort options in Manage View, and the column each one marks with an arrow. */
const SORTS: { key: string; label: string; col?: string; cmp?: (a: QuoteRow, b: QuoteRow) => number }[] = [
  { key: "default", label: "Default" },
  { key: "attention", label: "Needs attention", col: "status", cmp: (a, b) => ATTENTION[a.status] - ATTENTION[b.status] },
  { key: "sent", label: "Sent date", col: "issued", cmp: (a, b) => parse(a.sent) - parse(b.sent) },
  { key: "valid", label: "Valid until", col: "valid", cmp: (a, b) => parse(a.valid) - parse(b.valid) },
  { key: "total", label: "Total", col: "total", cmp: (a, b) => a.total - b.total },
  { key: "for", label: "Lead or customer", col: "for", cmp: (a, b) => a.customer.localeCompare(b.customer) },
];

export function QuotesList() {
  const router = useRouter();
  const [tab, setTab] = useState<QuoteTab["value"]>("all");
  const [q, setQ] = useState("");
  const [owner, setOwner] = useState<string | null>(null);
  const [sort, setSort] = useState<ViewSort>({ key: "attention", desc: false });
  const [colWidth, setColWidth] = useState<ColWidth>("default");
  const [hidden, setHidden] = useState<string[]>([]);
  const [order, setOrder] = useState<string[]>(() => COLUMNS.map((c) => c.key));
  const [cards, setCards] = useState(true);
  const [rowHeight, setRowHeight] = useState<RowHeight>("default");
  const [manage, setManage] = useState(false);
  const [creating, setCreating] = useState(false);

  // Quotes written with the wizard in this tab join the list, newest first, as theirs do.
  const created = useCreatedAll<{ row?: QuoteRow }>("quotes");
  const extra = useMemo(() => created.flatMap((c) => (c.row ? [c.row] : [])).reverse(), [created]);
  const all = useMemo(() => [...extra, ...QUOTES], [extra]);
  const tabs = useMemo(() => QUOTE_TABS.map((t) => ({ ...t, count: t.count + extra.filter((r) => !t.match.length || t.match.includes(r.status)).length })), [extra]);

  const rows = useMemo(() => {
    const t = QUOTE_TABS.find((x) => x.value === tab)!;
    const needle = q.trim().toLowerCase();
    let out = all.filter(
      (r) =>
        (!t.match.length || t.match.includes(r.status)) &&
        (!owner || r.owner === owner) &&
        (!needle || `${r.id} ${r.title} ${r.customer} ${r.owner}`.toLowerCase().includes(needle)),
    );
    const by = SORTS.find((x) => x.key === sort.key)?.cmp;
    // Ties fall back to the newest sent first (the default view groups by attention instead).
    const base = sort.key === "attention" ? out : [...out].sort((a, b) => parse(b.sent) - parse(a.sent) || b.id.localeCompare(a.id));
    if (by) out = [...base].sort((a, b) => (sort.desc ? -by(a, b) : by(a, b)));
    return out;
  }, [all, tab, q, owner, sort]);

  const columns = order.map((k) => COLUMNS.find((c) => c.key === k)!).filter((c) => !hidden.includes(c.key));
  const exportRows = (n: number) => notify(<CircleArrowDown />, `Exported ${n} quote${n === 1 ? "" : "s"}`);

  return (
    <>
      <TopBar icon={<FilePenLine className="size-4 shrink-0 text-textMuted" />} title="Quotes" center={<TopSearch placeholder="Search quotes" value={q} onChange={setQ} />} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <ListToolbar>
          <StatusTabs label="Quotes" items={tabs} value={tab} onChange={setTab} />
          <div className="flex shrink-0 flex-row items-center gap-1">
            <OwnerFilter value={owner} onChange={setOwner} />
            <ToolButton icon={Settings2} label="Edit View" className="hidden md:flex" onClick={() => setManage(true)} />
            <ToolDivider className="mx-1 hidden h-4 w-hairline shrink-0 bg-borderDark md:block" />
            <div className="hidden shrink-0 flex-row items-center gap-1 md:flex">
              <ToolButton icon={CircleArrowDown} label="Export" onClick={() => exportRows(rows.length)} />
              <ToolDivider />
            </div>
            <NewButton label="New quote" onClick={() => setCreating(true)} />
          </div>
        </ListToolbar>
        <StatsStrip label="Quotes summary" stats={QUOTE_STATS} open={cards} />
        <RecordTable
          label="Quotes"
          noun="quote"
          columns={columns}
          rows={rows}
          rowKey={(r) => r.href}
          onSort={{
            sortable: SORTS.flatMap((x) => (x.col ? [x.col] : [])),
            change: (col, d) => {
              const k = SORTS.find((x) => x.col === col)?.key;
              setSort(d && k ? { key: k, desc: d === "desc" } : { key: "default", desc: false });
            },
          }}
          sort={(() => {
            const col = SORTS.find((x) => x.key === sort.key)?.col;
            return col ? { key: col, dir: sort.desc ? "desc" : "asc" } : null;
          })()}
          widthScale={colWidth === "compact" ? 0.8 : colWidth === "wide" ? 1.25 : 1}
          rowHeight={rowHeight === "default" ? undefined : rowHeight}
          onRowClick={(r) => router.push(r.href)}
          onHide={(k) => setHidden((h) => [...h, k])}
          onMove={(k, m) => setOrder((o) => moveColumn(o, k, m))}
          bulkActions={(sel) => {
            const open = all.filter((r) => sel.includes(r.href) && (r.status === "Sent" || r.status === "Viewed")).length > 0;
            return (
              <>
                <SelectionAction icon={BellRing} label="Send reminder" disabled={!open} title="Only sent and viewed quotes get reminders" onClick={() => notify(<BellRing />, `Reminder sent for ${sel.length} quote${sel.length === 1 ? "" : "s"}`)} />
                <SelectionAction icon={Clock} label="Mark expired" disabled={!open} title="Only sent and viewed quotes can expire" />
                <SelectionDivider />
                <SelectionAction icon={CircleArrowDown} label="Export" title="Export" onClick={() => exportRows(sel.length)} />
                <SelectionAction icon={ClipboardCopy} ariaLabel="Copy" title="Copy" />
                <SelectionAction icon={Trash2} ariaLabel="Delete" title="Delete" />
              </>
            );
          }}
        />
      </div>
      <ManageView
        open={manage}
        onClose={() => setManage(false)}
        cards={cards}
        onCards={setCards}
        rowHeight={rowHeight}
        onRowHeight={setRowHeight}
        colWidth={colWidth}
        onColWidth={setColWidth}
        columns={COLUMNS.map((c) => ({ key: c.key, label: c.label, icon: c.icon }))}
        hidden={hidden}
        onHidden={setHidden}
        filter={tab}
        filters={tabs.map((t) => ({ value: t.value, label: t.label, sub: `${t.count} · ${t.title}` }))}
        onFilter={(v) => setTab(v as QuoteTab["value"])}
        sorts={SORTS}
        sort={sort}
        onSort={setSort}
        onExport={() => exportRows(rows.length)}
      />
      <NewQuoteDialog open={creating} onClose={() => setCreating(false)} />
    </>
  );
}
