"use client";

// Every dashboard card body: metrics, charts and lists. `renderCard(id)` returns the card for a catalog id.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Mail, Minus, Plus } from "lucide-react";
import { Button, Panel, PanelLink, Segmented, StagePill, StatTile, StatusPill, TaskCheckbox, TINT_TONES, avatarBg, cn } from "@/components/ui";
import {
  CONTRACT_STATUS, FIRST_REPLY, FUNNEL, KPIS, LEAD_SOURCES, MONTHLY, PLAN_MIX, PLAN_SERIES, QUOTE_STATUS, RECEIVABLES,
  REVENUE_BY_PLAN, TICKET_CHANNELS, UPCOMING_SUMMARY, WORKFLOW_STATS,
} from "@/data/dashboard";
import {
  ACTIVITY, BUSIEST_CUSTOMERS, CLOSING_SOON, DUE_NOW, GOING_COLD, KEY_RELATIONSHIPS, LATEST_MESSAGES, OVERDUE_INVOICES,
  QUOTES_ENDING, RENEWALS, TOP_CUSTOMERS, UPCOMING_INVOICES, WORKFLOW_RUNS,
} from "@/data/dashboard-lists";
import { Columns, Donut, Funnel, LineChart, Sparkline, StackedColumns, money, moneyShort, niceMax, type DonutSlice } from "./charts";

/* ── shared bits ──────────────────────────────────────────────── */

const ROW = "border-b border-borderDark last:border-0";
const ROW_LINK = "flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-panelBg/60";
const mesh = (n: number) => `mesh-g${n}`;

function ChartBody({ children }: { children: React.ReactNode }) {
  return <div className="min-h-0 flex-1 overflow-hidden px-4 pt-3 pb-2">{children}</div>;
}

function Company({ m, name }: { m: number; name: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className={cn("size-4 shrink-0 rounded-chip", mesh(m))} />
      <span className="truncate text-label text-textPrimary">{name}</span>
    </div>
  );
}

type Range = "3" | "6" | "12";
const RANGES = [
  { value: "3" as Range, label: "3M", ariaLabel: "Last 3 months" },
  { value: "6" as Range, label: "6M", ariaLabel: "Last 6 months" },
  { value: "12" as Range, label: "12M", ariaLabel: "Last 12 months" },
];

function RangeSwitch({ value, onChange }: { value: Range; onChange: (v: Range) => void }) {
  return <Segmented variant="range" label="Time range" items={RANGES} value={value} onChange={onChange} />;
}

/* ── Metrics ──────────────────────────────────────────────────── */

function Metric({ id }: { id: string }) {
  const k = KPIS[id];
  return (
    <StatTile
      href={k.href}
      label={k.label}
      value={k.value}
      spark={k.spark ? <Sparkline ys={k.spark} label={k.sparkLabel ?? k.label} /> : undefined}
      caption={
        k.subRed ? (
          <>
            <span className="text-red-600 dark:text-red-400">{k.subRed}</span>
            {k.sub}
          </>
        ) : (
          k.sub
        )
      }
    />
  );
}

/* ── Charts ───────────────────────────────────────────────────── */

function RevenueTrend() {
  const [range, setRange] = useState<Range>("12");
  const rows = MONTHLY.slice(-Number(range));
  const max = niceMax(Math.max(...rows.flatMap((m) => [m.collected, m.invoiced])));
  return (
    <Panel
      title="Collected vs invoiced"
      actions={
        <>
          <RangeSwitch value={range} onChange={setRange} />
          <PanelLink href="/transactions">Transactions</PanelLink>
        </>
      }
    >
      <ChartBody>
        <LineChart
          key={range}
          legend
          series={[
            { name: "Collected", color: "var(--series-1)", values: rows.map((m) => m.collected) },
            { name: "Invoiced", color: "var(--series-2)", values: rows.map((m) => m.invoiced) },
          ]}
          labels={rows.map((m) => m.month)}
          titles={rows.map((m) => m.long)}
          max={max}
          ticks={["$0", moneyShort(max / 2), moneyShort(max)]}
          fmt={money}
          label={`Collected and invoiced per month, last ${range} months.`}
          caption={`Collected and invoiced per month, last ${range} months`}
        />
      </ChartBody>
    </Panel>
  );
}

function FirstReply() {
  const max = niceMax(Math.max(...FIRST_REPLY.map((w) => w.hours)));
  const h = (v: number) => `${+v.toFixed(2)}h`;
  return (
    <Panel title="First reply time" actions={<PanelLink href="/helpdesk">Helpdesk</PanelLink>}>
      <ChartBody>
        <LineChart
          area
          series={[{ name: "Median first reply", color: "var(--series-1)", values: FIRST_REPLY.map((w) => w.hours) }]}
          labels={FIRST_REPLY.map((w) => w.week)}
          titles={FIRST_REPLY.map((w) => `Week of ${w.week}`)}
          max={max}
          ticks={["0h", h(max / 2), h(max)]}
          fmt={h}
          label="Median first reply in business hours, by week, last 12 weeks."
          caption="Median first reply in business hours, by week, last 12 weeks"
        />
      </ChartBody>
    </Panel>
  );
}

function PlanMix() {
  const [range, setRange] = useState<Range>("6");
  const n = Number(range);
  const months = MONTHLY.slice(-n);
  const rows = PLAN_MIX.slice(-n);
  const max = niceMax(Math.max(...rows.map((r) => r.reduce((a, b) => a + b, 0))));
  return (
    <Panel
      title="Collected by plan"
      actions={
        <>
          <RangeSwitch value={range} onChange={setRange} />
          <PanelLink href="/transactions">Transactions</PanelLink>
        </>
      }
    >
      <ChartBody>
        <StackedColumns
          key={range}
          labels={months.map((m) => m.month)}
          rows={rows}
          names={PLAN_SERIES}
          colors={["var(--series-1)", "var(--series-2)", "var(--series-3)", "var(--series-4)"]}
          max={max}
          ticks={["$0", moneyShort(max / 2), moneyShort(max)]}
          label={`Money collected per month by plan, last ${range} months.`}
          caption={`Money collected per month by plan, last ${range} months`}
        />
      </ChartBody>
    </Panel>
  );
}

function Collections() {
  const max = niceMax(Math.max(...MONTHLY.map((m) => m.collected)));
  const items = MONTHLY.map((m, i) => {
    const last = i === MONTHLY.length - 1;
    return {
      label: m.month,
      tip: last ? `${m.month} (to date)` : m.month,
      value: m.collected,
      sub: `${m.payments} payments`,
      dim: last,
    };
  });
  return (
    <Panel title="Collected per month" actions={<PanelLink href="/transactions">Transactions</PanelLink>}>
      <div className="min-h-0 flex-1 overflow-hidden px-4 pt-6 pb-3">
        <Columns items={items} max={max} ticks={["$0", moneyShort(max / 2), moneyShort(max)]} />
      </div>
    </Panel>
  );
}

function DonutCard({ title, link, href, slices, total, totalLabel, caption }: { title: string; link: string; href: string; slices: DonutSlice[]; total: string; totalLabel: string; caption: string }) {
  return (
    <Panel title={title} actions={<PanelLink href={href}>{link}</PanelLink>}>
      <div className="flex min-h-0 flex-1 items-center p-4">
        <Donut slices={slices} total={total} totalLabel={totalLabel} caption={caption} />
      </div>
    </Panel>
  );
}

function FunnelCard() {
  return (
    <Panel title="Pipeline funnel" actions={<PanelLink href="/leads">Leads</PanelLink>}>
      <div className="flex min-h-0 flex-1 flex-col justify-center px-2 py-3">
        <Funnel stages={FUNNEL} />
      </div>
    </Panel>
  );
}

function Receivables() {
  const [hover, setHover] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const total = RECEIVABLES.buckets.reduce((a, b) => a + b.value, 0);
  const widths = RECEIVABLES.buckets.map((b) => (b.value / total) * 100);
  const shown = hover ?? last;
  const center = widths.slice(0, shown).reduce((a, b) => a + b, 0) + widths[shown] / 2;
  const b = RECEIVABLES.buckets[shown];
  const enter = (i: number) => {
    setHover(i);
    setLast(i);
  };
  return (
    <section className="flex size-full min-w-0 flex-col justify-center gap-3 overflow-hidden rounded-lg border border-borderDark bg-card p-4">
      <div className="flex items-baseline justify-between gap-3">
        <Link href="/balances" className="truncate text-label leading-5 text-textMuted transition-colors hover:text-textSecondary">
          Receivables by age
        </Link>
        <span className="text-label text-textPrimary tabular-nums">{RECEIVABLES.total}</span>
      </div>
      <div className="flex flex-col gap-3">
        <div className="relative">
          <div
            role="img"
            aria-label={`Receivables by age: ${RECEIVABLES.buckets.map((x) => `${x.long} ${x.amount}`).join(", ")}`}
            className="flex h-3 w-full gap-0.5 overflow-hidden rounded-chip"
          >
            {RECEIVABLES.buckets.map((x, i) => (
              <span
                key={x.long}
                tabIndex={0}
                aria-label={`${x.long}: ${x.amount}`}
                onPointerEnter={() => enter(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => enter(i)}
                onBlur={() => setHover(null)}
                className={cn(
                  "h-full min-w-1 transition-opacity duration-(--motion-fast) outline-none first:rounded-l-chip last:rounded-r-chip",
                  hover != null && hover !== i && "opacity-40",
                )}
                style={{ width: `${widths[i]}%`, background: `var(--age-${i + 1})` }}
              />
            ))}
          </div>
          <div
            role="tooltip"
            aria-hidden={hover == null}
            className={cn(
              "pointer-events-none absolute bottom-full z-10 mb-2 flex w-40 -translate-x-1/2 flex-col gap-0.5 rounded-lg border border-borderDark bg-appBg px-2.5 py-2 shadow-xl transition-opacity duration-(--motion-fast) ease-smooth",
              hover != null ? "opacity-100" : "opacity-0",
            )}
            style={{ left: `clamp(80px, ${+center.toFixed(4)}%, 100% - 80px)` }}
          >
            <span className="flex items-center gap-1.5 text-caption text-textMuted">
              <span className="size-2 shrink-0 rounded-[2px]" style={{ background: `var(--age-${shown + 1})` }} />
              {b.long}
            </span>
            <span className="text-label font-medium text-textPrimary tabular-nums">
              {b.amount} <span className="font-normal text-textMuted">· {b.share}</span>
            </span>
            <span className="text-caption text-textMuted tabular-nums">{b.invoices} invoices</span>
          </div>
        </div>
        <ul aria-label="Age buckets" className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-5">
          {RECEIVABLES.buckets.map((x, i) => (
            <li key={x.short} className={cn("flex min-w-0 flex-col gap-0.5 transition-opacity duration-(--motion-fast)", hover != null && hover !== i && "opacity-50")}>
              <span className="flex items-center gap-1.5 text-caption text-textMuted">
                <span className="size-2 shrink-0 rounded-[2px]" style={{ background: `var(--age-${i + 1})` }} />
                <span className="truncate">{x.short}</span>
              </span>
              <span className="text-label text-textPrimary tabular-nums">{x.amount}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RevenueByPlan() {
  return (
    <Panel title="Revenue by plan" actions={<PanelLink href="/contracts">Contracts</PanelLink>}>
      <ul className="flex flex-col justify-center gap-3 p-4">
        {REVENUE_BY_PLAN.map((p) => (
          <li key={p.plan} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-caption">
              <span className="flex min-w-0 items-center gap-1.5 truncate text-textSecondary">{p.plan}</span>
              <span className="shrink-0 text-textPrimary tabular-nums">{p.amount}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-panelBg">
              <div
                className="h-full rounded-full transition-[width,opacity] duration-(--motion-panel) ease-smooth"
                style={{ width: `${p.width}%`, background: "var(--series-1)", opacity: 1 }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ── Lists ────────────────────────────────────────────────────── */

function Renewals() {
  return (
    <Panel title="Renewals coming up" actions={<PanelLink href="/contracts">Contracts</PanelLink>}>
      <ul>
        {RENEWALS.map((r) => {
          const tone = r.status === "Expiring" ? TINT_TONES.amber : TINT_TONES.green;
          return (
            <li key={r.id} className={ROW}>
              <Link href={r.href} className={ROW_LINK}>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Company m={r.mesh} name={r.name} />
                  <span className="text-caption text-textMuted tabular-nums">
                    {r.id} · {r.amount} / yr
                  </span>
                </div>
                <span className={cn("inline-flex h-4.25 shrink-0 items-center gap-1 rounded-chip border px-1.5 text-micro leading-none whitespace-nowrap", tone.body)}>
                  <span aria-hidden className={cn("size-1.5 rounded-full", tone.dot)} />
                  {r.status}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function OverdueInvoices() {
  const router = useRouter();
  return (
    <Panel title="Overdue invoices" actions={<PanelLink href="/invoices?tab=overdue">Invoices</PanelLink>}>
      <ul>
        {OVERDUE_INVOICES.map((r) => (
          <li key={r.id} className="flex items-center gap-4 border-b border-borderDark px-4 py-3.5 last:border-0">
            <Link href={r.href} className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Company m={r.mesh} name={r.name} />
              <span className="text-caption text-textMuted tabular-nums">
                {r.id} · {r.amount} · <span className="text-red-600 dark:text-red-400">{r.late}</span>
              </span>
            </Link>
            <button
              type="button"
              title="Draft a reminder with Rune"
              aria-label={`Draft a reminder for ${r.id}`}
              onClick={() => router.push("/")}
              className="flex size-control shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg shadow-xs transition-colors hover:bg-panelBg"
            >
              <Mail className="size-3.5 text-textMuted" />
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Activity() {
  return (
    <Panel title="Recent activity" actions={<PanelLink href="/inbox">Inbox</PanelLink>}>
      <ul>
        {ACTIVITY.map((a, i) => (
          <li key={i} className={ROW}>
            <Link href={a.href} className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-panelBg/60">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-highlight transition-opacity" />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="truncate text-label text-textPrimary">{a.title}</span>
                <span className="truncate text-caption text-textMuted">{a.sub}</span>
              </span>
              <span className="shrink-0 text-caption text-textMuted tabular-nums">{a.time}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Messages() {
  return (
    <Panel title="Latest messages" actions={<PanelLink href="/messages">Messages</PanelLink>}>
      <ul>
        {LATEST_MESSAGES.map((m, i) => (
          <li key={i} className={ROW}>
            <Link href="/messages" className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-panelBg/60">
              <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", m.unread ? "bg-highlight" : "bg-borderDark")} />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="truncate text-label text-textPrimary">
                  {m.name} <span className="text-textMuted">· {m.subject}</span>
                </span>
                <span className="truncate text-caption text-textMuted">{m.preview}</span>
              </span>
              <span className="shrink-0 text-caption text-textMuted tabular-nums">{m.time}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function TopCustomers() {
  return (
    <Panel title="Top customers" actions={<PanelLink href="/customers">Customers</PanelLink>}>
      <ul>
        {TOP_CUSTOMERS.map((c, i) => (
          <li key={c.name} className={ROW}>
            <Link href={c.href} className={ROW_LINK}>
              <span className="w-5 shrink-0 text-caption text-textMuted tabular-nums">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <Company m={c.mesh} name={c.name} />
              </div>
              <span className="shrink-0 text-label text-textPrimary tabular-nums">
                {c.amount} <span className="text-caption text-textMuted">/ yr</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function DueNow() {
  const [items, setItems] = useState(() => DUE_NOW.map((t, i) => ({ ...t, key: `TK-${String(i + 1).padStart(3, "0")}`, done: false })));
  const check = (key: string) => {
    setItems((l) => l.map((t) => (t.key === key ? { ...t, done: true } : t)));
    window.setTimeout(() => setItems((l) => l.filter((t) => t.key !== key)), 700);
  };
  return (
    <Panel
      title="Due now"
      actions={
        <>
          <Button variant="ghost" icon={Plus}>
            Task
          </Button>
          <PanelLink href="/tasks">All tasks</PanelLink>
        </>
      }
    >
      <div className="[&_li:last-child]:border-b-0">
        <div className="flex flex-col">
          <ul>
            {items.map((t) => (
              <li
                key={t.key}
                data-flip-id={t.key}
                className={cn(
                  "flex min-h-13 items-center gap-3 border-b border-borderDark px-4 py-3.5 transition-opacity duration-(--motion-base)",
                  t.done && "opacity-50",
                )}
              >
                <TaskCheckbox checked={t.done} onChange={() => check(t.key)} label={`Mark "${t.title}" done`} />
                <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                  <span className={cn("min-w-0 truncate text-label leading-5 transition-colors duration-(--motion-base)", t.done ? "text-textMuted line-through" : "text-textPrimary")}>
                    {t.title}
                  </span>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-caption whitespace-nowrap tabular-nums",
                    t.tone === "red" ? "text-red-600 dark:text-red-400" : "text-amber-700 dark:text-amber-400",
                  )}
                >
                  {t.due}
                </span>
                <span title={t.person} className="size-5 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(t.avatar)} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}

function Automations() {
  return (
    <Panel title="Automations" actions={<PanelLink href="/workflows">Workflows</PanelLink>}>
      <div className="grid grid-cols-3 gap-2 px-4 pt-1 pb-3">
        {WORKFLOW_STATS.map((s) => (
          <div key={s.label} className="flex flex-col gap-0.5 rounded-lg bg-sidebarBg px-3 py-2">
            <span className="truncate text-caption text-textMuted">{s.label}</span>
            <span className="text-title leading-6 font-medium text-textPrimary tabular-nums">{s.value}</span>
          </div>
        ))}
      </div>
      <ul>
        {WORKFLOW_RUNS.map((w, i) => (
          <li key={i} className={ROW}>
            <Link href={w.href} className={ROW_LINK}>
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-md border",
                  w.ok
                    ? "border-green-200 bg-green-50 text-green-600 dark:border-green-500/30 dark:bg-green-500/10"
                    : "border-borderDark bg-appBg text-textMuted",
                )}
              >
                {w.ok ? <Check className="size-3.5" /> : <Minus className="size-3.5" />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate text-label text-textPrimary">{w.title}</span>
                <span className="truncate text-caption text-textMuted">{w.sub}</span>
              </span>
              <span className="shrink-0 text-caption text-textMuted tabular-nums">{w.time}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function ClosingSoon() {
  return (
    <Panel title="Closing soon" actions={<PanelLink href="/leads">Leads</PanelLink>}>
      <ul>
        {CLOSING_SOON.map((l) => (
          <li key={l.href} className={ROW}>
            <Link href={l.href} className={ROW_LINK}>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="flex min-w-0 items-center gap-2">
                  <span aria-hidden className={cn("shrink-0 rounded-chip", mesh(l.mesh))} style={{ width: 16, height: 16 }} />
                  <span className="truncate text-label text-textPrimary">{l.name}</span>
                </span>
                <span className="text-caption text-textMuted tabular-nums">
                  {l.amount} / yr · <span className="text-label text-textPrimary tabular-nums">{l.date}</span>
                </span>
              </div>
              <StagePill tone={l.stage === "Negotiation" ? "amber" : "violet"}>{l.stage}</StagePill>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function QuotesEnding() {
  return (
    <Panel title="Quotes ending soon" actions={<PanelLink href="/quotes?tab=sent">Quotes</PanelLink>}>
      <ul>
        {QUOTES_ENDING.map((q) => (
          <li key={q.id} className={ROW}>
            <Link href={q.href} className={ROW_LINK}>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="truncate text-label text-textPrimary">{q.name}</span>
                <span className="text-caption text-textMuted tabular-nums">
                  {q.id} · {q.amount}
                </span>
              </div>
              <span className="text-label text-amber-600 tabular-nums dark:text-amber-400">{q.left}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Busiest() {
  return (
    <Panel title="Busiest customers" actions={<PanelLink href="/helpdesk">Helpdesk</PanelLink>}>
      <ul>
        {BUSIEST_CUSTOMERS.map((c) => (
          <li key={c.href} className={ROW}>
            <Link href={c.href} className={ROW_LINK}>
              <span aria-hidden className={cn("size-5 shrink-0 rounded-chip", mesh(c.mesh))} />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="truncate text-label text-textPrimary">{c.name}</span>
                <span className="h-1 overflow-hidden rounded-full bg-panelBg">
                  <span className="block h-full rounded-full bg-textMuted transition-[width] duration-(--motion-panel)" style={{ width: `${c.width}%` }} />
                </span>
              </div>
              <span className="shrink-0 text-right text-caption text-textMuted tabular-nums">
                <span className="text-label text-textPrimary">{c.count}</span> · {c.open}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const STRENGTH = { Strong: "emerald", Good: "sky", Weak: "amber" } as const;

type Person = { href: string; avatar: number; name: string; mesh: number; line: string; strength: string };

function People({ title, rows }: { title: string; rows: readonly Person[] }) {
  return (
    <Panel title={title} actions={<PanelLink href="/network">Network</PanelLink>}>
      <ul>
        {rows.map((p) => (
          <li key={p.href} className={ROW}>
            <Link href={p.href} className={ROW_LINK}>
              <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(p.avatar), width: 28, height: 28 }} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate text-label text-textPrimary">{p.name}</span>
                <span className="flex min-w-0 items-center gap-1.5 text-caption text-textMuted">
                  <span aria-hidden className={cn("shrink-0 rounded", mesh(p.mesh))} style={{ width: 12, height: 12 }} />
                  <span className="truncate">{p.line}</span>
                </span>
              </div>
              <StatusPill tone={STRENGTH[p.strength as keyof typeof STRENGTH] ?? "neutral"}>{p.strength}</StatusPill>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Upcoming() {
  return (
    <Panel title="Upcoming invoices" actions={<PanelLink href="/invoices?tab=upcoming">Invoices</PanelLink>}>
      <p className="border-b border-borderDark px-4 py-2.5 text-caption text-textMuted tabular-nums">
        {UPCOMING_SUMMARY.count} going out in the next 45 days · {UPCOMING_SUMMARY.total}
      </p>
      <ul>
        {UPCOMING_INVOICES.map((u, i) => (
          <li key={i} className={ROW}>
            <Link href={u.href} className={ROW_LINK}>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Company m={u.mesh} name={u.name} />
                <span className="text-caption text-textMuted tabular-nums">
                  {u.id} · goes out {u.date}
                </span>
              </div>
              <span className="text-label text-textPrimary tabular-nums">{u.amount}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ── registry ─────────────────────────────────────────────────── */

export function renderCard(id: string): React.ReactNode {
  if (KPIS[id]) return <Metric id={id} />;
  switch (id) {
    case "revenue-trend":
      return <RevenueTrend />;
    case "first-reply-time":
      return <FirstReply />;
    case "plan-mix":
      return <PlanMix />;
    case "collections":
      return <Collections />;
    case "status-mix":
      return <DonutCard title="Contracts by status" link="Contracts" href="/contracts" slices={CONTRACT_STATUS} total="65" totalLabel="Contracts" caption="Contracts by status" />;
    case "lead-sources":
      return <DonutCard title="Pipeline by source" link="Leads" href="/leads" slices={LEAD_SOURCES} total="$1.2M" totalLabel="Open pipeline" caption="Open pipeline value by source" />;
    case "tickets-by-channel":
      return <DonutCard title="Tickets by channel" link="Helpdesk" href="/helpdesk" slices={TICKET_CHANNELS} total="72" totalLabel="Tickets" caption="Tickets by channel, last 30 days" />;
    case "quotes-by-status":
      return <DonutCard title="Quotes by status" link="Quotes" href="/quotes" slices={QUOTE_STATUS} total="66" totalLabel="Quotes" caption="Quotes by status" />;
    case "pipeline-funnel":
      return <FunnelCard />;
    case "receivables":
      return <Receivables />;
    case "revenue-by-plan":
      return <RevenueByPlan />;
    case "renewals":
      return <Renewals />;
    case "overdue-invoices":
      return <OverdueInvoices />;
    case "activity":
      return <Activity />;
    case "messages":
      return <Messages />;
    case "top-customers":
      return <TopCustomers />;
    case "due-now":
      return <DueNow />;
    case "workflow-runs":
      return <Automations />;
    case "closing-soon":
      return <ClosingSoon />;
    case "quotes-expiring":
      return <QuotesEnding />;
    case "busiest-customers":
      return <Busiest />;
    case "key-relationships":
      return <People title="Key relationships" rows={KEY_RELATIONSHIPS} />;
    case "going-cold":
      return <People title="Relationships going cold" rows={GOING_COLD} />;
    case "upcoming-invoices":
      return <Upcoming />;
  }
  return null;
}
