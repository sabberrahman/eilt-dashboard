"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, CalendarDays, Check, CircleArrowDown, CircleDollarSign, CircleDot, Code, CreditCard, Ellipsis, FileText, Hash, LibraryBig, Link as LinkIcon,
  PanelRight, Presentation, Receipt, RefreshCw, Settings2, Sparkles, Star, Store, TrendingUp, Workflow, X,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { Button, FilterTabs, PageBody, Toolbar, ToolbarGroup } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { AgentMark } from "@/components/marks/AgentMark";
import { Drawer, toast } from "@/components/overlay";
import { TRANSACTIONS, type Transaction } from "@/data/finance-transactions";
import { INVOICES } from "@/data/finance-invoices";
import { customerHref, finCustomer } from "@/data/finance-customers";
import { FinanceTable, arrange, sortRows, useColumnLayout, type FinColumn, type RowHeight, type SortState } from "./FinanceTable";
import { ManageView, WIDTH_SCALE, type ColWidth } from "./ManageView";
import { CustomerCell, HeaderSearch, MethodCell, MicroStatus, PayMark, SummaryStrip, methodKind, type SummaryTile } from "./parts";
import { TODAY, dayNum, money, plural } from "./format";

/* ── Columns ──────────────────────────────────────────────────── */


/** Invoice number → its status in lower case, for the invoice chip's hover title ("Invoice INV-00128 · sent"). */
const INVOICE_STATUS = new Map(INVOICES.map((i) => [i.id, i.status.toLowerCase()]));
const prim = (s: string) => <span className="text-label text-textPrimary tabular-nums">{s}</span>;

const COLS: FinColumn<Transaction>[] = [
  {
    key: "tx",
    label: "Transaction",
    icon: Hash,
    width: 170,
    sticky: true,
    render: (t) => (
      <span className="flex min-w-0 items-center gap-2">
        {t.direction === "in" ? <ArrowDownLeft aria-label="Money in" className="size-4 shrink-0 text-textMuted" /> : <ArrowUpRight aria-label="Money out" className="size-4 shrink-0 text-textMuted" />}
        {prim(t.id)}
      </span>
    ),
    sortValue: (t) => t.id,
  },
  { key: "date", label: "Date", icon: CalendarDays, width: 140, render: (t) => prim(t.date), sortValue: (t) => dayNum(t.date) },
  {
    key: "customer",
    label: "Customer",
    icon: Store,
    width: 240,
    render: (t) => <CustomerCell name={t.customer} mesh={finCustomer(t.customer).mesh} />,
    sortValue: (t) => t.customer,
    calc: (rs) => `Unique ${new Set(rs.map((r) => r.customer)).size}`,
  },
  {
    key: "invoice",
    label: "Invoice",
    icon: Receipt,
    width: 150,
    render: (t) => (
      <Link
        href={`/invoices?open=${t.invoice}`}
        title={`Invoice ${t.invoice} · ${INVOICE_STATUS.get(t.invoice) ?? "paid"}`}
        onClick={(e) => e.stopPropagation()}
        className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg"
      >
        <Receipt className="size-3.5 shrink-0 text-textMuted" />
        <span className="truncate">{t.invoice}</span>
      </Link>
    ),
    sortValue: (t) => t.invoice,
  },
  { key: "type", label: "Type", icon: ArrowLeftRight, width: 130, render: (t) => <span className="text-label text-textPrimary">{t.type}</span>, sortValue: (t) => t.type },
  { key: "method", label: "Method", icon: CreditCard, width: 210, render: (t) => <MethodCell method={t.method} logo={t.logo} tone="primary" title={methodKind(t.logo)} />, sortValue: (t) => t.method },
  { key: "status", label: "Status", icon: CircleDot, width: 140, render: (t) => <MicroStatus tone={t.status === "Succeeded" ? "green" : "neutral"}>{t.status}</MicroStatus>, sortValue: (t) => t.status },
  {
    key: "amount",
    label: "Amount",
    icon: CircleDollarSign,
    width: 150,
    render: (t) => prim(money(t.amount)),
    sortValue: (t) => t.amount,
    calc: (rs) => `Net ${money(rs.reduce((s, r) => s + r.amount, 0))}`,
  },
];

/* ── Stripe app drawer ────────────────────────────────────────── */

const FEATURES: [React.ComponentType<{ className?: string; style?: React.CSSProperties }>, string, string, string][] = [
  [Presentation, "Read Stripe Data", "Explore your Stripe data thoroughly to uncover vital insights that can shape your business strategies.", "#F97316"],
  [TrendingUp, "Analyze Recent Events", "Regularly reviewing this information allows you to adapt swiftly and maintain your industry edge.", "#3B82F6"],
  [Sparkles, "Suggest Possible Actions", "Identify practical steps you can take based on your recent Stripe activities.", "#D946EF"],
  [Code, "Perform Actions On Your Behalf", "Take advantage of automated tasks that can optimize your Stripe operations.", "#22C55E"],
];

function StripeDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [fav, setFav] = useState(false);
  const [tab, setTab] = useState("Overview");
  const tabs: [string, React.ComponentType<{ className?: string }>][] = [
    ["Overview", FileText],
    ["Automation", Workflow],
    ["Configuration", Settings2],
    ["Resources", LibraryBig],
  ];
  const iconBtn = "flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg";
  return (
    <Drawer
      open={open}
      onOpenChange={(o) => !o && onClose()}
      label="Stripe MCP details"
      width={612}
      header={
        <div className="box-border flex h-tabbar w-full shrink-0 flex-row items-center border-b border-borderDark bg-appBg p-2">
          <div className="flex h-control-lg grow flex-row items-center gap-2 overflow-hidden rounded-md p-2">
            <span className="hidden text-body leading-5 whitespace-nowrap text-textMuted sm:inline">Applications</span>
            <span className="hidden text-body leading-5 text-textMuted sm:inline">/</span>
            <span className="truncate text-body leading-5 font-medium whitespace-nowrap text-textPrimary">Stripe MCP</span>
          </div>
          <div className="flex h-control-lg shrink-0 flex-row items-center gap-2">
            <button type="button" aria-pressed={fav} title={fav ? "Remove from favorites" : "Add to favorites"} onClick={() => setFav(!fav)} className="flex h-control-lg shrink-0 flex-row items-center gap-2 rounded-md py-2 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
              <Star className={cn("size-4 shrink-0 transition-[color,fill,transform] duration-(--motion-base) ease-smooth", fav ? "scale-110 fill-amber-400 text-amber-400" : "text-textMuted")} />
              <span className="hidden text-body leading-5 whitespace-nowrap text-textMuted sm:inline">Favorite</span>
            </button>
            <button type="button" title="Ask AI about Stripe MCP" className="flex h-control-lg flex-row items-center gap-2 rounded-md py-2 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
              <AgentMark className="size-4 shrink-0" />
              <span className="hidden text-body leading-5 text-textMuted sm:inline">Ask AI</span>
            </button>
          </div>
          <div className="mx-1 hidden h-4.5 w-hairline shrink-0 bg-borderDark sm:block" />
          <div className="ml-1 flex h-control-lg shrink-0 flex-row items-center gap-1">
            <button type="button" aria-label="Change layout" title="Change layout" className={cn(iconBtn, "hidden md:flex")}>
              <PanelRight className="size-4 text-textSecondary" />
            </button>
            <button type="button" aria-label="More options" className={iconBtn}>
              <Ellipsis className="size-4 stroke-2 text-textSecondary" />
            </button>
            <button type="button" aria-label="Close" onClick={onClose} className={iconBtn}>
              <X className="size-4 text-textMuted" />
            </button>
          </div>
        </div>
      }
    >
      <div className="box-border flex w-full shrink-0 flex-col items-start gap-2 border-b border-borderDark bg-appBg px-3 pt-4 pb-7">
        <div className="flex w-full flex-col items-start justify-center gap-7 rounded-md px-2 py-3.5 md:flex-row">
          <div className="flex w-full flex-row items-center gap-5">
            <PayMark logo="stripe" className="size-15 rounded-2xl text-[28px]" />
            <div className="flex min-w-0 grow flex-col items-start gap-0.5">
              <h2 className="line-clamp-2 w-full text-heading-sm leading-6.5 font-medium text-textPrimary sm:truncate sm:text-heading sm:leading-7">Stripe MCP on CRM</h2>
              <div className="flex flex-row items-center gap-2">
                <LinkIcon className="size-4 shrink-0 text-textSecondary" />
                <span className="truncate text-body leading-5 text-textMuted">stripe.com/apps/mcp</span>
              </div>
            </div>
            <button
              type="button"
              className="group/connect flex h-control-lg shrink-0 items-center justify-center gap-1.5 rounded-md border border-transparent bg-panelBg px-3 text-body text-textPrimary transition-[background-color,border-color,color,opacity] duration-(--motion-base) ease-smooth hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              <Check className="size-3.5 group-hover/connect:hidden" />
              <span className="group-hover/connect:hidden">Connected</span>
              <span className="hidden group-hover/connect:inline">Disconnect</span>
            </button>
          </div>
        </div>
        <div className="flex w-full flex-row flex-wrap items-start gap-2 px-2">
          {["Accounting", "Finance", "Payment", "Payout", "Customer", "Subscription"].map((t) => (
            <span key={t} className="box-border flex flex-row items-center gap-2 rounded-md border border-borderDark bg-appBg px-2 py-1.5 shadow-xs">
              <span className="text-caption leading-3.5 text-textMuted">{t}</span>
            </span>
          ))}
        </div>
      </div>
      <div role="tablist" className="flex h-tabbar w-full shrink-0 flex-row items-center gap-6 overflow-x-auto border-b border-borderDark px-2">
        {tabs.map(([t, Icon]) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn("group box-border flex h-full shrink-0 flex-row items-center gap-2 py-2 pr-0.5", tab === t && "border-b-[0.5px] border-textPrimary")}
          >
            <Icon className="size-4 text-textMuted transition-colors group-hover:text-textSecondary" />
            <span className={cn("text-body leading-5 transition-colors", tab === t ? "font-medium text-textPrimary" : "text-textMuted group-hover:text-textSecondary")}>{t}</span>
          </button>
        ))}
      </div>
      <div key={tab} className="flex animate-fade flex-col">
        <div className="box-border flex w-full shrink-0 flex-col items-start gap-4.5 border-b border-borderDark bg-appBg p-5">
          <span className="text-caption leading-5 font-medium text-textSecondary uppercase">Details</span>
          <p className="text-caption leading-5 text-textMuted">Enhance the efficiency of your Stripe integrations with AI-powered support integrated directly into our CRM through Stripe MCP (Model Context Protocol).</p>
          <p className="text-caption leading-5 text-textMuted">
            By connecting to the Stripe MCP (Model Context Protocol) server, you will elevate our CRM’s agent functionalities, enabling seamless access to your Stripe data and the ability to execute actions on your Stripe account from within our CRM.
          </p>
        </div>
        <div className="flex w-full shrink-0 flex-col items-start gap-4.5 bg-appBg p-5">
          <span className="text-caption leading-5 font-medium text-textSecondary uppercase">Features</span>
          <div className="flex w-full flex-col items-start gap-3.5">
            {FEATURES.map(([Icon, title, text, color]) => (
              <div key={title} className="box-border flex w-full cursor-pointer flex-row items-start gap-3 rounded-lg border border-borderDark bg-card p-3.5 shadow-xs transition-colors hover:bg-kbdBg">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center">
                  <Icon className="size-5 stroke-2" style={{ color }} />
                </span>
                <div className="flex grow flex-col items-start gap-1">
                  <span className="text-body leading-5 text-textPrimary">{title}</span>
                  <p className="text-caption leading-5 text-textMuted">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
}

/* ── Page ─────────────────────────────────────────────────────── */

type Tab = "all" | "payments" | "refunds" | "pending";
const inTab = (t: Transaction, tab: Tab) =>
  tab === "all" || (tab === "pending" ? t.status === "Pending" : t.status === "Succeeded" && (tab === "payments" ? t.type === "Payment" : t.type === "Refund"));

function syncedLabel(mins: number) {
  if (mins < 1) return "Synced just now";
  if (mins < 60) return `Synced ${mins} min ago`;
  return `Synced ${Math.floor(mins / 60)} h ago`;
}

export function TransactionsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortState>(null);
  const [cards, setCards] = useState(true);
  const [rowHeight, setRowHeight] = useState<RowHeight>("default");
  const [colWidth, setColWidth] = useState<ColWidth>("default");
  const [manage, setManage] = useState(false);
  const [stripe, setStripe] = useState(false);
  const [mins, setMins] = useState(12);
  const [syncing, setSyncing] = useState(false);
  const timer = useRef<number | null>(null);
  const layout = useColumnLayout(COLS.map((c) => c.key));
  useEffect(() => () => void (timer.current && window.clearTimeout(timer.current)), []);

  const sync = () => {
    if (syncing) return;
    setSyncing(true);
    timer.current = window.setTimeout(() => {
      setSyncing(false);
      setMins(0);
    }, 1200);
  };

  const counts = useMemo(() => {
    const c = { all: 0, payments: 0, refunds: 0, pending: 0 } as Record<Tab, number>;
    for (const t of TRANSACTIONS) for (const k of Object.keys(c) as Tab[]) if (inTab(t, k)) c[k]++;
    return c;
  }, []);
  const s = q.trim().toLowerCase();
  const rows = useMemo(
    () => sortRows(TRANSACTIONS.filter((t) => inTab(t, tab) && (!s || [t.id, t.customer, t.invoice, t.method, t.type].some((v) => v.toLowerCase().includes(s)))), COLS, sort),
    [tab, s, sort],
  );

  const last30 = TRANSACTIONS.filter((t) => t.status === "Succeeded" && TODAY - dayNum(t.date) < 30);
  const pay30 = last30.filter((t) => t.type === "Payment");
  const ref30 = last30.filter((t) => t.type === "Refund");
  const pending = TRANSACTIONS.filter((t) => t.status === "Pending");
  const ytd = TRANSACTIONS.filter((t) => t.status === "Succeeded" && t.date.endsWith("2026"));
  const sum = (ts: Transaction[]) => ts.reduce((a, t) => a + t.amount, 0);
  const tiles: SummaryTile[] = [
    { label: "Collected, last 30 days", value: money(sum(pay30)), caption: plural(pay30.length, "payment") },
    { label: "Refunded, last 30 days", value: money(-sum(ref30)), caption: plural(ref30.length, "refund") },
    { label: "Pending", value: money(sum(pending)), caption: "Bank transfers still clearing" },
    { label: "Net collected, 2026 to date", value: money(sum(ytd)), caption: `${plural(ytd.filter((t) => t.type === "Payment").length, "payment")}, net of refunds` },
  ];

  return (
    <>
      <TopBar icon={<ArrowLeftRight className="size-4 shrink-0 text-textMuted" />} title="Transactions" center={<HeaderSearch placeholder="Search transactions" value={q} onChange={setQ} page="transactions" />} />
      <PageBody>
        <Toolbar
          start={
            <FilterTabs
              label="Transaction type"
              value={tab}
              onChange={setTab}
              items={[
                { value: "all", label: "All transactions", count: counts.all },
                { value: "payments", label: "Payments", count: counts.payments },
                { value: "refunds", label: "Refunds", count: counts.refunds },
                { value: "pending", label: "Pending", count: counts.pending },
              ]}
            />
          }
          end={
            <ToolbarGroup>
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" title="Stripe settings" onClick={() => setStripe(true)} className="flex h-control items-center gap-1.5 rounded-md pr-2 pl-1 transition-colors hover:bg-panelBg">
                  <PayMark logo="stripe" className="size-6 rounded-md text-[12px]" />
                  <span className="flex items-center gap-1.5 text-label whitespace-nowrap text-textSecondary">
                    <span className="relative flex size-1.5">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                    </span>
                    <span key={syncing ? "s" : mins} className="hidden animate-fade sm:inline">
                      {syncing ? "Synced …" : syncedLabel(mins)}
                    </span>
                  </span>
                </button>
                <button type="button" aria-label="Sync now" title="Sync now" onClick={sync} className="flex size-control items-center justify-center rounded-md transition-colors hover:bg-panelBg">
                  <RefreshCw className={cn("size-4 text-textMuted", syncing && "animate-spin")} />
                </button>
              </div>
              <Button icon={Settings2} title="Edit view" className="hidden md:flex" onClick={() => setManage(true)}>
                Edit View
              </Button>
              <Button icon={CircleArrowDown} className="hidden md:flex" onClick={() => toast({ icon: <CircleArrowDown />, message: `Exported ${plural(rows.length, "transaction")}` })}>
                Export
              </Button>
            </ToolbarGroup>
          }
        />
        <SummaryStrip label="Transactions summary" tiles={tiles} shown={cards} />
        <FinanceTable<Transaction>
          label="Transactions"
          fade={false}
          columns={arrange(COLS, layout.order, layout.hidden).map((c) => ({ ...c, width: Math.round(c.width * WIDTH_SCALE[colWidth]) }))}
          rows={rows}
          rowKey={(t) => t.id}
          sort={sort}
          onSortChange={setSort}
          onMove={layout.move}
          onHide={layout.hide}
          rowHeight={rowHeight}
          onRowClick={(t) => {
            const href = customerHref(t.customer);
            if (href) router.push(href);
          }}
        />
      </PageBody>
      <ManageView
        open={manage}
        onClose={() => setManage(false)}
        cards={{ shown: cards, set: setCards }}
        rowHeight={rowHeight}
        setRowHeight={setRowHeight}
        colWidth={colWidth}
        setColWidth={setColWidth}
        exportLabel={`Exported ${plural(rows.length, "transaction")}`}
      />
      <StripeDrawer open={stripe} onClose={() => setStripe(false)} />
    </>
  );
}
