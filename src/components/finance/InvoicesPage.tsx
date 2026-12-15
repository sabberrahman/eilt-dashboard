"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BellRing, Building2, CalendarDays, CircleArrowDown, CircleCheck, CircleDollarSign, CircleDot, CreditCard, FilePenLine, Hash, ListFilter, Plus, Receipt, Settings2, Undo2 } from "lucide-react";
import { CalendarClock, ClipboardCopy } from "./icons";
import { TopBar } from "@/components/shell/TopBar";
import { Button, PageBody, SelectionAction, SelectionBar, SelectionDivider, Toolbar, ToolbarGroup, VDivider, FilterTabs } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { CheckBox, CheckList, MENU_ITEM_BASE, MenuLabel, MenuSeparator, Popover, PopoverContent, PopoverTrigger, toast } from "@/components/overlay";
import { INVOICES, NEXT_INVOICE_NO, FIN_TODAY, type Invoice, type InvoiceStatus, type PayLogo } from "@/data/finance-invoices";
import { FIN_CUSTOMERS, finCustomer } from "@/data/finance-customers";
import { FinanceTable, arrange, sortRows, useColumnLayout, type FinColumn, type RowHeight, type SortState } from "./FinanceTable";
import { ManageView, WIDTH_SCALE, type ColWidth } from "./ManageView";
import { InvoiceWindow } from "./InvoiceWindow";
import { NewInvoiceWizard, type WizardResult } from "./NewInvoiceWizard";
import { docFor, type InvoiceDoc } from "./invoice-doc";
import type { Look, Rates } from "./InvoicePaper";
import { CustomerCell, EmptyInvoices, HeaderSearch, InvoiceStatusCell, MethodCell, SummaryStrip, ageBucket, type SummaryTile } from "./parts";
import { TODAY, dayNum, daysLate, dueCell, dueDay, fmtDay, money, plural } from "./format";

type Status = InvoiceStatus | "Draft";
type Row = {
  key: string;
  id: string | null;
  customer: string;
  status: Status;
  amount: number;
  issued: string;
  contract: string;
  paid: string | null;
  method: string | null;
  logo: PayLogo | null;
  rank: number;
  /** Written here (saved draft or sent from the editor). */
  doc?: InvoiceDoc;
  look?: Look;
  rates?: Rates;
};

const BASE: Row[] = INVOICES.map((i, rank) => ({ ...i, rank }));
/** Where a newly paid invoice sorts in "Needs attention": the top of the paid ones. */
const PAID_RANK = BASE.findIndex((r) => r.status === "Paid") - 0.5;

type Tab = "all" | "drafts" | "sent" | "overdue" | "paid" | "upcoming";
const TAB_STATUS: Record<Exclude<Tab, "all">, Status> = { drafts: "Draft", sent: "Sent", overdue: "Overdue", paid: "Paid", upcoming: "Upcoming" };
const TAB_CAPTION: Record<Tab, string> = {
  all: "Every invoice",
  drafts: "Written, not sent yet",
  sent: "Waiting for payment, not due yet",
  overdue: "Past the due date",
  paid: "Paid in full",
  upcoming: "The next bill of each live contract",
};
const TAB_DOT: Record<Tab, string> = { all: "bg-textMuted", drafts: "bg-textMuted", sent: "bg-sky-500", overdue: "bg-red-500", paid: "bg-emerald-500", upcoming: "bg-violet-500" };
const TAB_LABEL: Record<Tab, string> = { all: "All", drafts: "Drafts", sent: "Sent", overdue: "Overdue", paid: "Paid", upcoming: "Upcoming" };

const SORTS = [
  { value: "default", label: "Default" },
  { value: "issued", label: "Issue date" },
  { value: "due", label: "Due date" },
  { value: "amount", label: "Amount" },
  { value: "customer", label: "Customer" },
  { value: "status", label: "Needs attention" },
];

const SPARKS = {
  outstanding: { d: "M3.0 19.0 L9.0 19.0 L15.0 19.0 L21.0 18.6 L27.0 19.0 L33.0 19.0 L39.0 19.0 L45.0 17.9 L51.0 17.4 L57.0 13.1 L63.0 12.0 L69.0 3.0", cx: 69, cy: 3 },
  overdue: { d: "M3.0 19.0 L9.0 19.0 L15.0 19.0 L21.0 19.0 L27.0 19.0 L33.0 19.0 L39.0 19.0 L45.0 19.0 L51.0 16.5 L57.0 15.4 L63.0 5.5 L69.0 3.0", cx: 69, cy: 3 },
  collected: { d: "M3.0 15.9 L9.0 18.1 L15.0 3.0 L21.0 5.0 L27.0 5.7 L33.0 4.7 L39.0 6.8 L45.0 16.2 L51.0 15.1 L57.0 4.8 L63.0 3.1 L69.0 19.0", cx: 69, cy: 19 },
  next: { d: "M3.0 16.8 L9.0 19.0 L15.0 3.7 L21.0 5.5 L27.0 6.7 L33.0 5.4 L39.0 7.5 L45.0 16.5 L51.0 15.7 L57.0 3.0 L63.0 3.2 L69.0 14.7", cx: 69, cy: 14.68 },
};
const k = (n: number) => `$${Math.round(n / 1000)}k`;

function summary(rows: Row[]): SummaryTile[] {
  const open = rows.filter((r) => r.status === "Sent" || r.status === "Overdue");
  const over = rows.filter((r) => r.status === "Overdue");
  const sum = (rs: Row[]) => rs.reduce((s, r) => s + r.amount, 0);
  const month = FIN_TODAY.split(" ")[0];
  const year = FIN_TODAY.split(", ")[1];
  const paid = rows.filter((r) => r.status === "Paid" && r.paid);
  const thisMonth = paid.filter((r) => r.paid!.startsWith(month) && r.paid!.endsWith(year));
  const avg = thisMonth.length ? Math.floor(thisMonth.reduce((s, r) => s + (dayNum(r.paid!) - dayNum(r.issued)), 0) / thisMonth.length) : 0;
  const next = rows.filter((r) => r.status === "Upcoming" && dayNum(r.issued) - TODAY <= 30);
  const oldest = over.reduce((m, r) => Math.max(m, daysLate(r)), 0);
  return [
    { label: "Outstanding", value: money(sum(open)), caption: `${plural(open.length, "invoice")} waiting for payment`, spark: { ...SPARKS.outstanding, label: `Outstanding, last 12 months: from $0 to ${k(sum(open))}` } },
    { label: "Overdue", value: money(sum(over)), red: true, caption: `${plural(over.length, "invoice")} · oldest ${oldest} days late`, spark: { ...SPARKS.overdue, label: `Overdue, last 12 months: from $0 to ${k(sum(over))}` } },
    { label: "Collected this month", value: money(sum(thisMonth)), caption: `Paid in ${avg} days on average`, spark: { ...SPARKS.collected, label: `Collected this month, last 12 months: from $77k to ${k(sum(thisMonth))}` } },
    { label: "Next 30 days", value: money(sum(next)), caption: `${plural(next.length, "invoice")} to go out`, spark: { ...SPARKS.next, label: "Next 30 days, last 12 months: from $77k to $120k" } },
  ];
}

/* ── Columns ──────────────────────────────────────────────────── */

const txt = (s: string, tone: "primary" | "secondary" | "muted" = "secondary") => (
  <span className={cn("text-label tabular-nums", tone === "primary" ? "text-textPrimary" : tone === "muted" ? "text-textMuted" : "text-textSecondary")}>{s}</span>
);

function columns(): FinColumn<Row>[] {
  return [
    {
      key: "invoice",
      label: "Invoice",
      icon: Hash,
      width: 170,
      sticky: true,
      render: (r) =>
        r.status === "Upcoming" ? (
          <span className="truncate text-label text-textMuted">Next invoice</span>
        ) : (
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-label text-textPrimary tabular-nums">{r.id}</span>
          </span>
        ),
      sortValue: (r) => r.id ?? "",
      calc: (rs) => plural(rs.length, "invoice"),
    },
    {
      key: "customer",
      label: "Customer",
      icon: Building2,
      width: 220,
      render: (r) => <CustomerCell name={r.customer} mesh={finCustomer(r.customer).mesh} />,
      sortValue: (r) => r.customer,
      calc: (rs) => `Unique ${new Set(rs.map((r) => r.customer)).size}`,
    },
    {
      key: "status",
      label: "Status",
      icon: CircleDot,
      width: 150,
      render: (r) => <InvoiceStatusCell status={r.status} />,
      sortValue: (r) => r.rank,
      calc: (rs) => (rs.length ? `${rs[0].status} ${rs.filter((r) => r.status === rs[0].status).length}` : "Count 0"),
    },
    {
      key: "amount",
      label: "Amount",
      icon: CircleDollarSign,
      width: 140,
      render: (r) => txt(money(r.amount), "primary"),
      sortValue: (r) => r.amount,
      calc: (rs) => `Total ${money(rs.reduce((s, r) => s + r.amount, 0))}`,
    },
    {
      key: "issued",
      label: "Issued",
      icon: CalendarDays,
      width: 140,
      render: (r) => txt(r.issued, r.status === "Upcoming" ? "muted" : "secondary"),
      sortValue: (r) => dayNum(r.issued),
    },
    {
      key: "due",
      label: "Due",
      icon: CalendarClock,
      width: 140,
      render: (r) => {
        if (r.status === "Draft") return txt(fmtDay(dueDay(r)));
        const d = dueCell(r as Invoice);
        return (
          <span className={cn("text-label tabular-nums", d.tone === "late" ? "text-red-600 dark:text-red-400" : d.tone === "soon" ? "text-amber-600 dark:text-amber-400" : "text-textSecondary")}>
            {d.text}
          </span>
        );
      },
      sortValue: (r) => dueDay(r),
    },
    { key: "contract", label: "Contract", icon: FilePenLine, width: 120, render: (r) => txt(r.contract), sortValue: (r) => r.contract },
    {
      key: "paid",
      label: "Paid",
      icon: CircleCheck,
      width: 130,
      render: (r) => txt(r.paid ?? "—"),
      sortValue: (r) => (r.paid ? dayNum(r.paid) : -1e9),
      calc: (rs) => `Paid ${rs.filter((r) => r.status === "Paid").length}`,
    },
    { key: "method", label: "Method", icon: CreditCard, width: 220, render: (r) => <MethodCell method={r.method} logo={r.logo} />, sortValue: (r) => r.method ?? "" },
  ];
}
const COLS = columns();
const KEYS = COLS.map((c) => c.key);

/* ── Filter popover ───────────────────────────────────────────── */

type Src = "contract" | "written" | "upcoming";

function FilterMenu({ src, setSrc, late, setLate }: { src: Set<Src>; setSrc: (s: Set<Src>) => void; late: Set<number>; setLate: (s: Set<number>) => void }) {
  const flip = <T,>(s: Set<T>, v: T) => {
    const n = new Set(s);
    if (n.has(v)) n.delete(v);
    else n.add(v);
    return n;
  };
  const row = (on: boolean, label: string, onClick: () => void) => (
    <button key={label} type="button" role="menuitemcheckbox" aria-checked={on} onClick={onClick} className={cn(MENU_ITEM_BASE, "h-8 gap-2.5 whitespace-nowrap text-textPrimary")}>
      <CheckBox checked={on} />
      {label}
    </button>
  );
  const active = src.size + late.size;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button icon={ListFilter} aria-label="Filter" className={active ? "bg-panelBg" : undefined}>
          Filter
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex max-h-[70vh] w-64 flex-col overflow-y-auto">
        <MenuLabel>Where it came from</MenuLabel>
        {row(src.has("contract"), "Billed from a contract", () => setSrc(flip(src, "contract")))}
        {row(src.has("written"), "Written in Poneglyph", () => setSrc(flip(src, "written")))}
        {row(src.has("upcoming"), "Upcoming", () => setSrc(flip(src, "upcoming")))}
        <MenuSeparator />
        <MenuLabel>How late</MenuLabel>
        {["1–30 days late", "31–60 days late", "61–90 days late", "Over 90 days late"].map((l, i) => row(late.has(i + 1), l, () => setLate(flip(late, i + 1))))}
      </PopoverContent>
    </Popover>
  );
}

/* ── Page ─────────────────────────────────────────────────────── */

type Win = { doc: InvoiceDoc; invoice: Invoice | null; look?: Look; rates?: Rates };

export function InvoicesPage() {
  const params = useSearchParams();
  const [rows, setRows] = useState<Row[]>(BASE);
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [custs, setCusts] = useState<string[]>([]);
  const [src, setSrc] = useState<Set<Src>>(new Set());
  const [late, setLate] = useState<Set<number>>(new Set());
  const [sort, setSort] = useState<SortState>({ key: "status", dir: "asc" });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [cards, setCards] = useState(true);
  const [rowHeight, setRowHeight] = useState<RowHeight>("default");
  const [colWidth, setColWidth] = useState<ColWidth>("default");
  const [manage, setManage] = useState(false);
  const [wizard, setWizard] = useState(false);
  const [win, setWin] = useState<Win | null>(null);
  const [winOpen, setWinOpen] = useState(false);
  const [nextNo, setNextNo] = useState(parseInt(NEXT_INVOICE_NO.slice(4), 10));
  const layout = useColumnLayout(KEYS);

  const number = (n: number) => `INV-${String(n).padStart(5, "0")}`;
  const openWin = (w: Win) => {
    setWin(w);
    setWinOpen(true);
  };
  const openRow = (r: Row) => {
    if (r.doc) return openWin({ doc: r.doc, invoice: null, look: r.look, rates: r.rates });
    const inv = r as Invoice;
    const doc = docFor(inv);
    if (doc.status === "Draft") doc.number = number(nextNo);
    openWin({ doc, invoice: doc.status === "Draft" ? null : inv });
  };

  // ?open=INV-00007 from other pages.
  useEffect(() => {
    const id = params.get("open");
    if (!id) return;
    const r = BASE.find((x) => x.id === id);
    if (r) openRow(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // Search, the customer filter and the Filter menu narrow every tab, so the tab counts follow them (the reference does).
  const matching = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (custs.length && !custs.includes(r.customer)) return false;
      if (src.size) {
        const from: Src = r.status === "Upcoming" ? "upcoming" : r.doc ? "written" : "contract";
        if (!src.has(from)) return false;
      }
      if (late.size && !(r.status === "Overdue" && late.has(ageBucket(daysLate(r))))) return false;
      if (s && ![r.id ?? "next invoice", r.customer, r.contract, r.status, money(r.amount)].some((v) => v.toLowerCase().includes(s))) return false;
      return true;
    });
  }, [rows, custs, src, late, q]);

  const counts = useMemo(() => {
    const c: Record<Tab, number> = { all: matching.length, drafts: 0, sent: 0, overdue: 0, paid: 0, upcoming: 0 };
    for (const r of matching) for (const [t, s] of Object.entries(TAB_STATUS)) if (r.status === s) c[t as Tab]++;
    return c;
  }, [matching]);

  const shown = useMemo(
    () => sortRows(tab === "all" ? matching : matching.filter((r) => r.status === TAB_STATUS[tab]), COLS, sort),
    [matching, tab, sort],
  );

  const cols = arrange(COLS, layout.order, layout.hidden).map((c) => ({ ...c, width: Math.round(c.width * WIDTH_SCALE[colWidth]) }));

  const sel = rows.filter((r) => selected.has(r.key));
  const canRemind = sel.length > 0 && sel.every((r) => r.status === "Sent" || r.status === "Overdue");

  const markPaid = () => {
    const before = rows;
    const total = sel.reduce((s, r) => s + r.amount, 0);
    setRows((rs) => rs.map((r) => (selected.has(r.key) ? { ...r, status: "Paid", paid: FIN_TODAY, rank: PAID_RANK } : r)));
    toast({
      icon: <CircleCheck />,
      message: `${plural(sel.length, "invoice")} marked paid · ${money(total)}`,
      action: { label: "Undo", icon: <Undo2 />, onClick: () => setRows(before) },
    });
    setSelected(new Set());
  };

  const toRow = (doc: InvoiceDoc, total: number, status: Status, key: string, look?: Look, rates?: Rates): Row => ({
    key,
    id: doc.number,
    customer: doc.toName,
    status,
    amount: total,
    issued: fmtDay(doc.issued),
    contract: doc.contract,
    paid: null,
    method: null,
    logo: null,
    rank: status === "Draft" ? -1 : 16.5,
    doc: { ...doc, status: status === "Draft" ? "Draft" : (status as InvoiceStatus) },
    look,
    rates,
  });

  const saveDraft = (doc: InvoiceDoc, total: number, look: Look, rates: Rates) => {
    const key = doc.key.startsWith("draft-") ? doc.key : `draft-${doc.key}`;
    setRows((rs) => {
      const r = toRow({ ...doc, key }, total, "Draft", key, look, rates);
      return rs.some((x) => x.key === key) ? rs.map((x) => (x.key === key ? r : x)) : [r, ...rs];
    });
  };
  const send = (doc: InvoiceDoc, total: number) => {
    const draftKey = doc.key.startsWith("draft-") ? doc.key : `draft-${doc.key}`;
    const key = `sent-${doc.key}`;
    setRows((rs) => {
      const firstPaid = rs.findIndex((x) => x.status === "Paid");
      const r = toRow({ ...doc, key }, total, "Sent", key);
      const n = rs.filter((x) => x.key !== draftKey);
      const at = firstPaid < 0 ? n.length : n.findIndex((x) => x.status === "Paid");
      return [...n.slice(0, at), r, ...n.slice(at)];
    });
    setNextNo((n) => n + 1);
  };
  const writeFromWizard = (r: WizardResult) => {
    setWizard(false);
    openWin({ doc: { ...r.doc, number: number(nextNo) }, invoice: null, look: r.look, rates: r.rates });
  };

  const customerOptions = useMemo(
    () =>
      [...FIN_CUSTOMERS]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => ({ value: c.name, label: c.name, icon: <span className={cn("size-4 shrink-0 rounded", `mesh-g${c.mesh}`)} />, meta: rows.filter((r) => r.customer === c.name).length }))
        .filter((o) => o.meta > 0),
    [rows],
  );

  const sortValue = sort ? (SORTS.some((s) => s.value === sort.key) ? sort.key : "default") : "default";

  return (
    <>
      <TopBar icon={<Receipt className="size-4 shrink-0 text-textMuted" />} title="Invoices" center={<HeaderSearch placeholder="Search invoices" value={q} onChange={setQ} page="invoices" />} />
      <PageBody>
        <Toolbar
          start={
            <FilterTabs
              label="Invoices"
              value={tab}
              onChange={(t) => {
                setTab(t);
                setSelected(new Set());
              }}
              items={(Object.keys(TAB_LABEL) as Tab[]).map((t) => ({
                value: t,
                label: TAB_LABEL[t],
                title: TAB_CAPTION[t],
                count: counts[t],
                countClassName: t === "overdue" && counts[t] > 0 ? "text-red-600 dark:text-red-400" : undefined,
              }))}
            />
          }
          end={
            <ToolbarGroup>
              <div className="flex items-center gap-1">
                <CheckList
                  trigger={
                    <button
                      type="button"
                      className="hidden h-control max-w-56 shrink-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg 2xl:flex"
                    >
                      <Building2 className="size-4 shrink-0 text-textMuted" />
                      <span className="truncate whitespace-nowrap">{custs.length === 0 ? "Filter by Customer" : custs.length === 1 ? custs[0] : `${custs.length} customers`}</span>
                    </button>
                  }
                  placeholder="Search customers"
                  options={customerOptions}
                  value={custs}
                  onValueChange={setCusts}
                />
                <FilterMenu src={src} setSrc={setSrc} late={late} setLate={setLate} />
              </div>
              <Button icon={Settings2} title="Edit view" className="hidden md:flex" onClick={() => setManage(true)}>
                Edit View
              </Button>
              <VDivider hideBelow="md" />
              <div className="hidden shrink-0 flex-row items-center gap-1 md:flex">
                <Button icon={CircleArrowDown} onClick={() => toast({ icon: <CircleArrowDown />, message: `Exported ${plural(shown.length, "invoice")}` })}>
                  Export
                </Button>
                <VDivider />
              </div>
              <Button variant="primary" icon={Plus} className="hidden md:flex" onClick={() => setWizard(true)}>
                New invoice
              </Button>
            </ToolbarGroup>
          }
        />
        <SummaryStrip label="Invoices summary" tiles={summary(rows)} shown={cards} />
        <FinanceTable<Row>
          label="Invoices"
          columns={cols}
          rows={shown}
          rowKey={(r) => r.key}
          selectable
          selected={selected}
          onSelectedChange={setSelected}
          sort={sort}
          onSortChange={setSort}
          onMove={layout.move}
          onHide={layout.hide}
          rowHeight={rowHeight}
          onRowClick={openRow}
          empty={
            tab === "drafts" ? (
              <EmptyInvoices
                badge={plural(0, "invoice")}
                title="No drafts"
                text="Invoices you start and save without sending wait here."
                action={
                  <button
                    type="button"
                    onClick={() => setWizard(true)}
                    className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
                  >
                    <Plus className="size-4" />
                    New invoice
                  </button>
                }
              />
            ) : (
              <EmptyInvoices badge={plural(0, "invoice")} title="No invoices match" text="Try another search or clear the filters." />
            )
          }
        >
          <SelectionBar count={selected.size} noun="invoice" onClear={() => setSelected(new Set())}>
            <SelectionAction
              icon={BellRing}
              label="Send reminder"
              disabled={!canRemind}
              title={canRemind ? undefined : "Only sent and overdue invoices get reminders"}
              onClick={() => {
                toast({ icon: <BellRing />, message: `Reminder sent for ${plural(sel.length, "invoice")}` });
              }}
            />
            <SelectionAction icon={CircleCheck} label="Mark as paid" disabled={!canRemind} title={canRemind ? undefined : "Only sent and overdue invoices in USD can be marked paid"} onClick={markPaid} />
            <SelectionDivider />
            <SelectionAction icon={CircleArrowDown} label="Export" onClick={() => toast({ icon: <CircleArrowDown />, message: `Exported ${plural(sel.length, "invoice")}` })} />
            <SelectionAction icon={ClipboardCopy} ariaLabel="Copy" title="Copy" onClick={() => toast({ icon: <ClipboardCopy />, message: `Copied ${plural(sel.length, "invoice")}` })} />
          </SelectionBar>
        </FinanceTable>
      </PageBody>
      <ManageView
        open={manage}
        onClose={() => setManage(false)}
        copyLink
        cards={{ shown: cards, set: setCards }}
        rowHeight={rowHeight}
        setRowHeight={setRowHeight}
        colWidth={colWidth}
        setColWidth={setColWidth}
        columns={{
          list: COLS.map((c) => ({ key: c.key, label: c.label, icon: c.icon, locked: c.sticky })),
          hidden: layout.hidden,
          setShown: layout.setShown,
          setHidden: layout.setHidden,
        }}
        filter={{ options: (Object.keys(TAB_LABEL) as Tab[]).map((t) => ({ value: t, label: TAB_LABEL[t], caption: `${counts[t]} · ${TAB_CAPTION[t]}`, dot: TAB_DOT[t] })), value: tab, onChange: (v) => setTab(v as Tab) }}
        sort={{
          options: SORTS,
          value: sortValue,
          onChange: (v) => setSort(v === "default" ? null : { key: v, dir: sort?.dir ?? "asc" }),
          desc: sort?.dir === "desc",
          setDesc: (d) => setSort((s) => (s ? { ...s, dir: d ? "desc" : "asc" } : s)),
        }}
        exportLabel={`Exported ${plural(shown.length, "invoice")}`}
      />
      <NewInvoiceWizard open={wizard} onOpenChange={setWizard} onWrite={writeFromWizard} />
      <InvoiceWindow
        open={winOpen}
        invoice={win?.invoice ?? null}
        doc={win?.doc ?? null}
        look={win?.look}
        rates={win?.rates}
        onClose={() => setWinOpen(false)}
        onSaveDraft={saveDraft}
        onSend={send}
      />
    </>
  );
}
