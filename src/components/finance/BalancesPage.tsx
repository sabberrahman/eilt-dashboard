"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, CircleAlert, CircleArrowDown, CircleDollarSign, CircleUser, FilePenLine, Hourglass, Mail, Receipt, Settings2, Store } from "lucide-react";
import { CalendarClock } from "./icons";
import { TopBar } from "@/components/shell/TopBar";
import { Button, EntityChip, FilterTabs, PageBody, Toolbar, ToolbarGroup, avatarBg } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { toast } from "@/components/overlay";
import { CONTRACTS, INVOICES, type Invoice } from "@/data/finance-invoices";
import { OWNERS, customerHref, finCustomer } from "@/data/finance-customers";
import { FinanceTable, arrange, sortRows, useColumnLayout, type FinColumn, type RowHeight, type SortState } from "./FinanceTable";
import { ManageView, WIDTH_SCALE, type ColWidth } from "./ManageView";
import { AGE_BUCKETS, AgeSwatch, CustomerCell, HeaderSearch, SummaryStrip, ageBucket, type SummaryTile } from "./parts";
import { daysLate, dueDay, fmtDay, money, plural } from "./format";

/* ── Data ─────────────────────────────────────────────────────── */

const OPEN = INVOICES.filter((i) => i.status === "Sent" || i.status === "Overdue");
const bucketOf = (i: Invoice) => (i.status === "Sent" ? 0 : ageBucket(daysLate(i)));

type CustRow = { customer: string; outstanding: number; overdue: number; buckets: number[]; mostLate: number; owner: [string, number] };

const CUSTOMERS: CustRow[] = (() => {
  const by = new Map<string, Invoice[]>();
  for (const i of OPEN) by.set(i.customer, [...(by.get(i.customer) ?? []), i]);
  const rows = [...by.entries()].map(([customer, list]) => {
    const buckets = [0, 0, 0, 0, 0];
    for (const i of list) buckets[bucketOf(i)] += i.amount;
    const over = list.filter((i) => i.status === "Overdue");
    return {
      customer,
      outstanding: list.reduce((s, i) => s + i.amount, 0),
      overdue: over.reduce((s, i) => s + i.amount, 0),
      buckets,
      mostLate: over.reduce((m, i) => Math.max(m, daysLate(i)), 0),
      owner: OWNERS[customer] ?? ["—", 1],
    };
  });
  return rows.map((r, i) => ({ r, i })).sort((a, b) => b.r.outstanding - a.r.outstanding || a.i - b.i).map((x) => x.r);
})();

type OverRow = Invoice & { late: number; owner: [string, number] };
const OVERDUE: OverRow[] = INVOICES.filter((i) => i.status === "Overdue")
  .map((i, n) => ({ ...i, late: daysLate(i), owner: OWNERS[i.customer] ?? (["—", 1] as [string, number]), n }))
  .sort((a, b) => dueDay(a) - dueDay(b) || a.n - b.n);

const TOTALS = AGE_BUCKETS.map((_, b) => OPEN.filter((i) => bucketOf(i) === b));

/* ── Age bar ──────────────────────────────────────────────────── */

function AgeBar() {
  const [hot, setHot] = useState<number | null>(null);
  const sums = TOTALS.map((l) => l.reduce((s, i) => s + i.amount, 0));
  const total = sums.reduce((a, b) => a + b, 0);
  const pct = sums.map((s) => (s / total) * 100);
  const centre = (b: number) => pct.slice(0, b).reduce((a, x) => a + x, 0) + pct[b] / 2;
  const desc = AGE_BUCKETS.map((a, b) => `${a.long} ${money(sums[b])}`).join(", ");
  return (
    <div className="border-t border-borderDark px-5 py-3.5">
      <div className="flex flex-col gap-3">
        <span className="text-caption text-textMuted">Receivables by age</span>
        <div className="flex flex-col gap-3">
          <div className="relative">
            <div role="img" aria-label={`Receivables by age: ${desc}`} className="flex h-3 w-full gap-0.5 overflow-hidden rounded-chip" onMouseLeave={() => setHot(null)}>
              {AGE_BUCKETS.map((a, b) => (
                <span
                  key={a.key}
                  tabIndex={0}
                  aria-label={`${a.long}: ${money(sums[b])}`}
                  onMouseEnter={() => setHot(b)}
                  onFocus={() => setHot(b)}
                  onBlur={() => setHot(null)}
                  className={cn(
                    "h-full min-w-1 outline-none transition-opacity duration-(--motion-fast) first:rounded-l-chip last:rounded-r-chip",
                    hot !== null && hot !== b && "opacity-40",
                  )}
                  style={{ width: `${pct[b]}%`, background: a.color }}
                />
              ))}
            </div>
            <div
              role="tooltip"
              aria-hidden={hot === null}
              className={cn(
                "pointer-events-none absolute bottom-full z-10 mb-2 flex w-40 -translate-x-1/2 flex-col gap-0.5 rounded-lg border border-borderDark bg-appBg px-2.5 py-2 shadow-xl transition-opacity duration-(--motion-fast) ease-smooth",
                hot === null ? "opacity-0" : "opacity-100",
              )}
              style={{ left: `clamp(80px, ${hot === null ? 0 : centre(hot)}%, calc(100% - 80px))` }}
            >
              {hot !== null && (
                <>
                  <span className="flex items-center gap-1.5 text-caption text-textMuted">
                    <AgeSwatch bucket={hot} />
                    {AGE_BUCKETS[hot].long}
                  </span>
                  <span className="text-label font-medium text-textPrimary tabular-nums">
                    {money(sums[hot])} <span className="font-normal text-textMuted">· {Math.round(pct[hot])}%</span>
                  </span>
                  <span className="text-caption text-textMuted tabular-nums">{plural(TOTALS[hot].length, "invoice")}</span>
                </>
              )}
            </div>
          </div>
          <ul aria-label="Age buckets" className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-5">
            {AGE_BUCKETS.map((a, b) => (
              <li
                key={a.key}
                onMouseEnter={() => setHot(b)}
                onMouseLeave={() => setHot(null)}
                className={cn("flex min-w-0 flex-col gap-0.5 transition-opacity duration-(--motion-fast)", hot !== null && hot !== b && "opacity-50")}
              >
                <span className="flex items-center gap-1.5 text-caption text-textMuted">
                  <AgeSwatch bucket={b} />
                  <span className="truncate">{a.label}</span>
                </span>
                <span className="text-label text-textPrimary tabular-nums">{money(sums[b])}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ── Cells and columns ────────────────────────────────────────── */

const Dash = () => <span className="text-label text-textMuted">—</span>;
const Num = ({ v }: { v: string }) => <span className="text-label text-textPrimary tabular-nums">{v}</span>;
const Owner = ({ o }: { o: [string, number] }) => (
  <span className="flex min-w-0 items-center gap-2">
    <span className="size-4 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(o[1])} />
    <span className="truncate text-label text-textPrimary">{o[0]}</span>
  </span>
);
const Swatched = ({ b, v }: { b: number; v: string }) => (
  <span className="flex items-center gap-2">
    <AgeSwatch bucket={b} />
    <span className="text-label text-textPrimary tabular-nums">{v}</span>
  </span>
);
const sumOf = (rs: CustRow[], f: (r: CustRow) => number) => `Sum ${money(rs.reduce((s, r) => s + f(r), 0))}`;

const CUST_COLS: FinColumn<CustRow>[] = [
  { key: "customer", label: "Customer", icon: Store, width: 250, sticky: true, render: (r) => <CustomerCell name={r.customer} mesh={finCustomer(r.customer).mesh} />, sortValue: (r) => r.customer },
  { key: "outstanding", label: "Outstanding", icon: CircleDollarSign, width: 160, render: (r) => <Num v={money(r.outstanding)} />, sortValue: (r) => r.outstanding, calc: (rs) => sumOf(rs, (r) => r.outstanding) },
  { key: "overdue", label: "Overdue", icon: CircleAlert, width: 150, render: (r) => (r.overdue ? <Num v={money(r.overdue)} /> : <Dash />), sortValue: (r) => r.overdue, calc: (rs) => sumOf(rs, (r) => r.overdue) },
  ...AGE_BUCKETS.map(
    (a, b): FinColumn<CustRow> => ({
      key: a.key,
      label: a.label,
      width: 140,
      render: (r) => (r.buckets[b] ? <Swatched b={b} v={money(r.buckets[b])} /> : <Dash />),
      sortValue: (r) => r.buckets[b],
      calc: (rs) => sumOf(rs, (r) => r.buckets[b]),
    }),
  ),
  {
    key: "late",
    label: "Most Late",
    icon: Hourglass,
    width: 140,
    render: (r) => (r.mostLate ? <span className="text-label text-textPrimary tabular-nums">{r.mostLate} days</span> : <span className="text-label text-textMuted">Not due</span>),
    sortValue: (r) => r.mostLate,
  },
  { key: "owner", label: "Owner", icon: CircleUser, width: 190, render: (r) => <Owner o={r.owner} />, sortValue: (r) => r.owner[0] },
];

function overCols(onRemind: (r: OverRow) => void): FinColumn<OverRow>[] {
  return [
    { key: "invoice", label: "Invoice", icon: Receipt, width: 150, sticky: true, render: (r) => <span className="text-label text-textPrimary tabular-nums">{r.id}</span>, sortValue: (r) => r.id ?? "" },
    {
      key: "customer",
      label: "Customer",
      icon: Store,
      width: 240,
      render: (r) => <CustomerCell name={r.customer} mesh={finCustomer(r.customer).mesh} />,
      sortValue: (r) => r.customer,
      calc: (rs) => `Unique ${new Set(rs.map((r) => r.customer)).size}`,
    },
    {
      key: "contract",
      label: "Contract",
      icon: FilePenLine,
      width: 150,
      render: (r) => (
        <span onClick={(e) => e.stopPropagation()} title={`${CONTRACTS[r.contract].plan} plan subscription · active`} className="inline-flex max-w-full">
          <EntityChip href={`/contracts/${r.contract}`} icon={FilePenLine} className="tabular-nums">
            {r.contract}
          </EntityChip>
        </span>
      ),
      sortValue: (r) => r.contract,
    },
    { key: "due", label: "Due", icon: CalendarClock, width: 140, render: (r) => <Num v={fmtDay(dueDay(r))} />, sortValue: (r) => dueDay(r) },
    {
      key: "late",
      label: "Days Late",
      icon: Hourglass,
      width: 140,
      render: (r) => <Swatched b={ageBucket(r.late)} v={`${r.late} days`} />,
      sortValue: (r) => r.late,
      calc: (rs) => `Average ${Math.round(rs.reduce((s, r) => s + r.late, 0) / Math.max(1, rs.length))}`,
    },
    { key: "amount", label: "Amount", icon: CircleDollarSign, width: 140, render: (r) => <Num v={money(r.amount)} />, sortValue: (r) => r.amount, calc: (rs) => `Sum ${money(rs.reduce((s, r) => s + r.amount, 0))}` },
    { key: "owner", label: "Owner", icon: CircleUser, width: 180, render: (r) => <Owner o={r.owner} />, sortValue: (r) => r.owner[0] },
    {
      key: "action",
      label: "Follow Up",
      icon: Mail,
      width: 160,
      render: (r) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemind(r);
          }}
          className="flex h-control items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2 text-caption text-textSecondary shadow-xs transition-colors hover:bg-panelBg"
        >
          <Mail className="size-3.5 text-textMuted" />
          Draft reminder
        </button>
      ),
    },
  ];
}

/* ── Page ─────────────────────────────────────────────────────── */

type Tab = "customers" | "overdue";

export function BalancesPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("customers");
  const [q, setQ] = useState("");
  const [sortC, setSortC] = useState<SortState>(null);
  const [sortO, setSortO] = useState<SortState>(null);
  const [cards, setCards] = useState(true);
  const [rowHeight, setRowHeight] = useState<RowHeight>("default");
  const [colWidth, setColWidth] = useState<ColWidth>("default");
  const [manage, setManage] = useState(false);
  const OVER_COLS = useMemo(() => overCols((r) => router.push(`/?prompt=${encodeURIComponent(`Draft a payment reminder for ${r.id} to ${r.customer}`)}`)), [router]);
  const layoutC = useColumnLayout(CUST_COLS.map((c) => c.key));
  const layoutO = useColumnLayout(OVER_COLS.map((c) => c.key));
  const scale = <C extends { width: number }>(cs: C[]) => cs.map((c) => ({ ...c, width: Math.round(c.width * WIDTH_SCALE[colWidth]) }));

  const s = q.trim().toLowerCase();
  const custRows = useMemo(() => sortRows(CUSTOMERS.filter((r) => !s || r.customer.toLowerCase().includes(s) || r.owner[0].toLowerCase().includes(s)), CUST_COLS, sortC), [s, sortC]);
  const overRows = useMemo(
    () => sortRows(OVERDUE.filter((r) => !s || [r.id ?? "", r.customer, r.contract, r.owner[0]].some((v) => v.toLowerCase().includes(s))), OVER_COLS, sortO),
    [s, sortO, OVER_COLS],
  );

  const outstanding = OPEN.reduce((t, i) => t + i.amount, 0);
  const overdue = OVERDUE.reduce((t, i) => t + i.amount, 0);
  const tiles: SummaryTile[] = [
    { label: "Outstanding", value: money(outstanding), caption: `${plural(CUSTOMERS.length, "customer")} owe you` },
    { label: "Overdue", value: money(overdue), red: true, caption: `${plural(OVERDUE.length, "invoice")} past due` },
    { label: "Overdue share", value: `${Math.round((overdue / outstanding) * 100)}%`, caption: "of everything owed is late" },
    { label: "Over 90 days", value: money(TOTALS[4].reduce((t, i) => t + i.amount, 0)), caption: plural(TOTALS[4].length, "invoice") },
  ];

  return (
    <>
      <TopBar icon={<Archive className="size-4 shrink-0 text-textMuted" />} title="Balances" center={<HeaderSearch placeholder="Search balances" value={q} onChange={setQ} page="balances" />} />
      <PageBody>
        <Toolbar
          start={
            <FilterTabs
              label="Balances view"
              value={tab}
              onChange={setTab}
              items={[
                { value: "customers", label: "By customer", count: CUSTOMERS.length },
                { value: "overdue", label: "Overdue invoices", count: OVERDUE.length },
              ]}
            />
          }
          end={
            <ToolbarGroup>
              <Button icon={Settings2} title="Edit view" className="hidden md:flex" onClick={() => setManage(true)}>
                Edit View
              </Button>
              <Button
                icon={CircleArrowDown}
                className="hidden md:flex"
                onClick={() => toast({ icon: <CircleArrowDown />, message: tab === "customers" ? `Exported ${plural(custRows.length, "customer")}` : `Exported ${plural(overRows.length, "invoice")}` })}
              >
                Export
              </Button>
            </ToolbarGroup>
          }
        />
        <SummaryStrip label="Balances summary" tiles={tiles} shown={cards}>
          <AgeBar />
        </SummaryStrip>
        {tab === "customers" ? (
          <FinanceTable<CustRow>
            key="customers"
            label="Balances by customer"
            menu="move"
            columns={scale(arrange(CUST_COLS, layoutC.order, layoutC.hidden))}
            rows={custRows}
            rowKey={(r) => r.customer}
            sort={sortC}
            onSortChange={setSortC}
            onMove={layoutC.move}
            onHide={layoutC.hide}
            rowHeight={rowHeight}
            onRowClick={(r) => {
              const href = customerHref(r.customer);
              if (href) router.push(href);
            }}
          />
        ) : (
          <FinanceTable<OverRow>
            key="overdue"
            label="Overdue invoices"
            menu="move"
            columns={scale(arrange(OVER_COLS, layoutO.order, layoutO.hidden))}
            rows={overRows}
            rowKey={(r) => r.id ?? r.key}
            sort={sortO}
            onSortChange={setSortO}
            onMove={layoutO.move}
            onHide={layoutO.hide}
            rowHeight={rowHeight}
            onRowClick={(r) => router.push(`/invoices?open=${r.id}`)}
          />
        )}
      </PageBody>
      <ManageView
        open={manage}
        onClose={() => setManage(false)}
        cards={{ shown: cards, set: setCards }}
        rowHeight={rowHeight}
        setRowHeight={setRowHeight}
        colWidth={colWidth}
        setColWidth={setColWidth}
        exportLabel={tab === "customers" ? `Exported ${plural(custRows.length, "customer")}` : `Exported ${plural(overRows.length, "invoice")}`}
      />
    </>
  );
}
