"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock, CalendarDays, CircleArrowDown, CircleDollarSign, CircleDot, CircleUser, ClipboardCopy, FilePenLine, Repeat, Settings2, StickyNoteCheck,
  SquareKanban, Store, Table2, Trash2,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { Avatar } from "@/components/ui/entity";
import { SelectionAction, SelectionDivider } from "@/components/ui/table";
import { cn } from "@/components/ui/cn";
import { CONTRACTS, CONTRACT_STATS, CONTRACT_TABS, type ContractRow, type ContractTab } from "@/data/contracts";
import { RecordTable, moveColumn, type RecordColumn } from "@/components/quotes/RecordTable";
import { ListToolbar, NewButton, StatsStrip, StatusTabs, ToolButton, ToolDivider, TopSearch } from "@/components/quotes/ListParts";
import { StatusChip } from "@/components/quotes/Pills";
import { ManageView, type ColWidth, type RowHeight, type ViewSort } from "@/components/quotes/ManageView";
import { notify } from "@/components/quotes/Toast";
import { ContractsBoard } from "./ContractsBoard";
import { NewContractDialog } from "./NewContractDialog";
import { useCreatedAll } from "@/components/quotes/created";

const money = (n: number) => "$" + n.toLocaleString("en-US");

const COLUMNS: RecordColumn<ContractRow>[] = [
  {
    key: "contract", label: "Contract", icon: FilePenLine, width: 300, sticky: true,
    render: (r) => (
      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate text-label text-textPrimary">{r.title}</span>
        <span className="hidden shrink-0 text-caption text-textMuted tabular-nums sm:inline">{r.id}</span>
      </div>
    ),
  },
  {
    key: "customer", label: "Customer", icon: Store, width: 240, calc: (rs) => `Unique ${new Set(rs.map((r) => r.customer)).size}`,
    render: (r) => (
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={`size-4 shrink-0 rounded-chip mesh-g${r.mesh}`} />
        <span className="truncate text-label text-textPrimary">{r.customer}</span>
      </div>
    ),
  },
  { key: "status", label: "Status", icon: CircleDot, width: 170, calc: (rs) => `Live ${rs.filter((r) => r.status === "Active" || r.status === "Expiring").length}`, render: (r) => <StatusChip tone={r.tone} text={r.status} /> },
  { key: "value", label: "Annual Value", icon: CircleDollarSign, width: 160, calc: (rs) => `Total ${money(rs.reduce((t, r) => t + r.value, 0))}`, render: (r) => <span className="text-label text-textPrimary tabular-nums">{money(r.value)}</span> },
  {
    key: "start", label: "Start", icon: CalendarDays, width: 150,
    render: (r) => <span className={cn("text-label tabular-nums", r.start ? "text-textPrimary" : "text-textMuted")}>{r.start ?? "—"}</span>,
  },
  {
    key: "renewal", label: "Renewal", icon: CalendarClock, width: 230, calc: (rs) => `Within 60 days ${rs.filter((r) => r.dueSoon).length}`,
    render: (r) => (
      <div className="flex min-w-0 items-center justify-between gap-2">
        <span className={cn("text-label tabular-nums", r.renews ? "text-textPrimary" : "text-textMuted")}>{r.renews ?? "—"}</span>
        <span className={cn("text-caption whitespace-nowrap tabular-nums", r.dueSoon ? "text-amber-700 dark:text-amber-400" : "text-textMuted")}>{r.due}</span>
      </div>
    ),
  },
  { key: "billing", label: "Billing", icon: Repeat, width: 140, render: (r) => <span className="text-label text-textPrimary capitalize">{r.billing}</span> },
  {
    key: "owner", label: "Owner", icon: CircleUser, width: 200, calc: (rs) => `Unique ${new Set(rs.map((r) => r.owner)).size}`,
    render: (r) => (
      <span className="flex min-w-0 items-center gap-2">
        <Avatar n={r.ownerAv} className="bg-gradient-to-br" />
        <span className="truncate text-label text-textPrimary">{r.owner}</span>
      </span>
    ),
  },
];

const parse = (d?: string) => (d ? Date.parse(d) || 0 : 0);

const PRICE: Record<string, number> = { Starter: 240, Growth: 360, Scale: 480, Enterprise: 600 };
/** Seats on a plan subscription (value over the plan's seat price); add-ons have none. */
const seats = (r: ContractRow) => {
  const p = PRICE[r.title.split(" ")[0]];
  return p && r.title.includes("plan") ? r.value / p : 0;
};

/** Sort options in Manage View, and the column each one marks with an arrow. */
const SORTS: { key: string; label: string; col?: string; cmp?: (a: ContractRow, b: ContractRow) => number }[] = [
  { key: "default", label: "Default" },
  { key: "contract", label: "Contract", col: "contract", cmp: (a, b) => a.title.localeCompare(b.title) },
  { key: "value", label: "Annual value", col: "value", cmp: (a, b) => a.value - b.value },
  { key: "start", label: "Start date", col: "start", cmp: (a, b) => parse(a.start) - parse(b.start) },
  { key: "renewal", label: "Renewal date", col: "renewal", cmp: (a, b) => parse(a.renews) - parse(b.renews) },
  { key: "seats", label: "Seats", cmp: (a, b) => seats(a) - seats(b) },
  { key: "owner", label: "Owner", col: "owner", cmp: (a, b) => a.owner.localeCompare(b.owner) },
];

export function ContractsList() {
  const router = useRouter();
  const [tab, setTab] = useState<ContractTab["value"]>("all");
  const [layout, setLayout] = useState<"table" | "board">("table");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<ViewSort>({ key: "default", desc: false });
  const [colWidth, setColWidth] = useState<ColWidth>("default");
  const [hidden, setHidden] = useState<string[]>([]);
  const [order, setOrder] = useState<string[]>(() => COLUMNS.map((c) => c.key));
  const [cards, setCards] = useState(true);
  const [rowHeight, setRowHeight] = useState<RowHeight>("default");
  const [manage, setManage] = useState(false);
  const [creating, setCreating] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, ContractRow["status"]>>({});

  // Drafts made with the wizard in this tab join the list first, as theirs do.
  const created = useCreatedAll<{ row?: ContractRow }>("contracts");
  const extra = useMemo(() => created.flatMap((c) => (c.row ? [c.row] : [])).reverse(), [created]);
  const all = useMemo(() => [...extra, ...CONTRACTS].map((c) => (statuses[c.id] ? { ...c, status: statuses[c.id] } : c)), [extra, statuses]);
  const tabs = useMemo(() => CONTRACT_TABS.map((t) => ({ ...t, count: t.count + extra.filter((r) => t.value === "all" || r.status === t.value).length })), [extra]);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = all.filter((r) => (tab === "all" || r.status === tab) && (!needle || `${r.id} ${r.title} ${r.customer} ${r.owner}`.toLowerCase().includes(needle)));
    const by = SORTS.find((x) => x.key === sort.key)?.cmp;
    if (by) out = [...out].sort((a, b) => (sort.desc ? -by(a, b) : by(a, b)));
    return out;
  }, [all, tab, q, sort]);

  const columns = order.map((k) => COLUMNS.find((c) => c.key === k)!).filter((c) => !hidden.includes(c.key));
  const exportRows = (n: number) => notify(<CircleArrowDown />, `Exported ${n} contract${n === 1 ? "" : "s"}`);

  return (
    <>
      <TopBar icon={<StickyNoteCheck className="size-4 shrink-0 text-textMuted" />} title="Contracts" center={<TopSearch placeholder="Search contracts" value={q} onChange={setQ} />} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <ListToolbar>
          <StatusTabs label="Contracts" items={tabs} value={tab} onChange={setTab} />
          <div className="flex shrink-0 flex-row items-center gap-1">
            <div role="group" aria-label="Layout" className="flex h-control rounded-md border border-borderDark p-0.5">
              {(
                [
                  ["table", Table2, "Table view"],
                  ["board", SquareKanban, "Kanban view"],
                ] as const
              ).map(([v, I, l]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={layout === v}
                  aria-label={l}
                  title={l}
                  onClick={() => setLayout(v)}
                  className={cn("flex w-7 items-center justify-center rounded transition-colors", layout === v ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
                >
                  <I className="size-3.5" />
                </button>
              ))}
            </div>
            <ToolButton icon={Settings2} label="Edit View" title="Edit view" className="hidden md:flex" onClick={() => setManage(true)} />
            <ToolDivider className="mx-1 hidden h-4 w-hairline shrink-0 bg-borderDark md:block" />
            <div className="hidden shrink-0 flex-row items-center gap-1 md:flex">
              <ToolButton icon={CircleArrowDown} label="Export" onClick={() => exportRows(rows.length)} />
              <ToolDivider />
            </div>
            <NewButton label="New contract" onClick={() => setCreating(true)} />
          </div>
        </ListToolbar>
        <StatsStrip label="Contracts summary" stats={CONTRACT_STATS} open={cards} />
        {layout === "table" ? (
          <RecordTable
            label="Contracts"
            noun="contract"
            columns={columns}
            rows={rows}
            rowKey={(r) => r.id}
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
            onRowClick={(r) => router.push(`/contracts/${r.id}`)}
            onHide={(k) => setHidden((h) => [...h, k])}
            onMove={(k, m) => setOrder((o) => moveColumn(o, k, m))}
            bulkActions={(sel) => (
              <>
                <SelectionAction icon={CircleArrowDown} label="Export" title="Export" onClick={() => exportRows(sel.length)} />
                <SelectionAction icon={ClipboardCopy} ariaLabel="Copy" title="Copy" />
                <SelectionDivider />
                <SelectionAction icon={Trash2} ariaLabel="Delete" title="Delete" />
              </>
            )}
          />
        ) : (
          <ContractsBoard rows={rows} onMove={(id, s) => setStatuses((m) => ({ ...m, [id]: s }))} />
        )}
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
        filters={tabs.map((t) => ({ value: t.value, label: t.label, sub: `${t.count} contracts`, dot: t.dot ?? "bg-textMuted" }))}
        layout={{
          value: layout,
          onChange: (v) => setLayout(v as typeof layout),
          items: [
            { value: "table", label: "Table", icon: Table2 },
            { value: "board", label: "Kanban", icon: SquareKanban },
          ],
        }}
        onFilter={(v) => setTab(v as ContractTab["value"])}
        sorts={SORTS}
        sort={sort}
        onSort={setSort}
        onExport={() => exportRows(rows.length)}
      />
      <NewContractDialog open={creating} onClose={() => setCreating(false)} />
    </>
  );
}
