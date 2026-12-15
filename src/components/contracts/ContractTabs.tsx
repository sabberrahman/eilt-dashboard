"use client";

// The panels on the right of a contract record: Overview, Activities, Line items, Invoices,
// Signers, Tickets, Tasks, Documents and Boards.
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpDown, ArrowUpRight, CalendarClock, ChevronDown, CirclePlus, FilePenLine, FileSpreadsheet, FileText, LifeBuoy, ListFilter, Pencil, Plus,
  Presentation, RefreshCw, Star, Waypoints, type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { Avatar } from "@/components/ui/entity";
import { SOFT_TONES, TINT_TONES, type SoftTone, type TintTone } from "@/components/ui/badge";
import { TaskCheckbox } from "@/components/ui/form";
import type { ActivityItem, ContractDetail, OverviewCard, TextTone } from "@/data/contracts-types";
import { toTone } from "@/components/quotes/Pills";
import { ActivityFilterMenu, INVOICE_SORTS, InvoiceSortMenu, LogMenu, type InvoiceSort } from "./ContractMenus";
import { BoardsArt, EmptyState, InvoicesArt, TasksArt, TicketsArt } from "./Empty";

export const TEXT_TONE: Record<TextTone, string> = {
  red: "text-red-600 dark:text-red-400",
  amber: "text-amber-700 dark:text-amber-400",
  green: "text-green-600 dark:text-green-400",
  blue: "text-blue-600 dark:text-blue-400",
  secondary: "text-textSecondary",
  muted: "text-textMuted",
};

const GHOST_BTN = "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg";
const OUTLINE_BTN =
  "flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-appBg py-1 pr-2.5 pl-2 shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg";

function GhostButton({ icon: I, label, onClick }: { icon: LucideIcon; label: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className={GHOST_BTN}>
      <I className="size-4 shrink-0 text-textMuted" />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{label}</span>
    </button>
  );
}

function PanelHead({ children, actions }: { children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-row flex-wrap items-center gap-1">
      <h3 className="grow px-1 text-label leading-5 text-textPrimary">{children}</h3>
      {actions}
    </div>
  );
}

/* ── Overview ──────────────────────────────────────────────────── */

const METRIC_CHIP = "flex h-5 shrink-0 items-center rounded-full border px-2 text-micro leading-none whitespace-nowrap border-borderDark text-textMuted";

function Card({ c }: { c: OverviewCard }) {
  if (c.k === "metric")
    return (
      <div className="@container flex size-full min-w-0 flex-col gap-2.5 overflow-hidden rounded-lg border border-borderDark bg-card p-3">
        <span className="truncate text-label leading-5 text-textMuted">{c.label}</span>
        <div className="flex min-w-0 flex-row flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className={cn("truncate text-heading leading-8 tabular-nums @[12rem]:text-metric", c.tone ? TEXT_TONE[c.tone] : "text-textPrimary")}>{c.value}</span>
          <span className={METRIC_CHIP}>{c.chip}</span>
        </div>
        <p className="line-clamp-2 text-caption leading-5 text-textMuted opacity-80">{c.note}</p>
      </div>
    );
  if (c.k === "bar")
    return (
      <section className="flex size-full min-w-0 flex-col justify-center gap-3 overflow-hidden rounded-lg border border-borderDark bg-card p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="truncate text-label leading-5 text-textMuted">{c.label}</span>
          <span className="text-label text-textPrimary tabular-nums">{c.total}</span>
        </div>
        <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-panelBg">
          {c.segs.map((s, i) => (
            <span key={i} className="h-full transition-[flex-grow] duration-(--motion-panel) ease-smooth" style={{ flexGrow: s.grow, background: `var(${s.color})` }} />
          ))}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {c.legend.map((l) => (
            <span key={l.label} className="flex items-center gap-1.5 text-caption text-textMuted">
              <span className="size-2 shrink-0 rounded-full" style={{ background: `var(${l.color})` }} />
              {l.label}
              <span className="text-textSecondary tabular-nums">{l.value}</span>
            </span>
          ))}
        </div>
      </section>
    );
  return (
    <section className="@container flex size-full min-w-0 flex-col overflow-hidden rounded-lg border border-borderDark bg-card">
      <header className="flex h-11 shrink-0 items-center gap-2 pr-2 pl-4">
        <h3 className="min-w-0 grow truncate text-label font-medium text-textPrimary">{c.title}</h3>
        <button
          type="button"
          className="group flex h-control shrink-0 items-center gap-1 rounded-md px-2 text-caption text-textMuted transition-colors hover:bg-panelBg hover:text-textSecondary"
        >
          View all
          <ArrowRight className="size-3.5 transition-transform duration-(--motion-base) ease-smooth group-hover:translate-x-0.5" />
        </button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {c.empty !== undefined && <EmptyState art={<InvoicesArt paid />} title="No invoices yet" text={c.empty} />}
        {c.items.map((it, i) => {
          const inner = (
            <>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate text-label leading-5 text-textPrimary">{it.a}</span>
                <span className="truncate text-caption text-textMuted tabular-nums">{it.b}</span>
              </span>
              {it.tone ? (
                <span className={cn("flex h-5 shrink-0 items-center rounded-full border px-2 text-micro leading-none", TINT_TONES[it.tone].body)}>{it.right}</span>
              ) : (
                <span className="shrink-0 text-label text-textPrimary tabular-nums">{it.right}</span>
              )}
            </>
          );
          return it.btn ? (
            <button key={i} type="button" className="flex w-full items-center gap-4 px-4 py-2.5 text-left transition-colors hover:bg-panelBg/60">
              {inner}
            </button>
          ) : (
            <div key={i} className="flex w-full items-center gap-4 px-4 py-2.5 text-left transition-colors hover:bg-transparent">
              {inner}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function OverviewTab({ c, onAddCard }: { c: ContractDetail; onAddCard: () => void }) {
  const [spin, setSpin] = useState(0);
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <div className="flex flex-row items-center gap-1">
        <h2 className="grow px-1 text-label leading-5 text-textPrimary">Overview</h2>
        <button type="button" onClick={() => setSpin((n) => n + 1)} className={GHOST_BTN}>
          <RefreshCw key={spin} className={cn("size-4 shrink-0 text-textMuted", spin > 0 && "animate-[spin_0.6s_var(--ease-smooth)_1]")} />
          <span className="hidden text-label leading-5 text-textSecondary sm:inline">Refresh</span>
        </button>
        <GhostButton icon={Pencil} label="Edit Cards" />
        <GhostButton icon={Plus} label="Add Card" onClick={onAddCard} />
      </div>
      <div key={spin} className="animate-fade" style={{ containerType: "inline-size" }}>
        <div className="dash-grid dash-grid-panel">
          {c.overview.map((card, i) => (
            <div
              key={i}
              className="dash-cell relative rounded-lg transition-opacity duration-(--motion-base)"
              style={{ "--w": card.w, "--w2": card.w2, "--h": card.h } as React.CSSProperties}
            >
              <div className="size-full">
                <Card c={card} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Activities ────────────────────────────────────────────────── */

function ActivityRow({ it, last }: { it: ActivityItem; last: boolean }) {
  return (
    <li className="relative flex flex-col gap-2 pb-4 last:pb-0">
      {it.line && !last && <span aria-hidden className="absolute top-6 bottom-0 left-[9.5px] w-px bg-borderDark" />}
      <div className="flex min-h-6 items-center gap-2">
        <span className="relative z-[1] flex size-5 shrink-0 items-center justify-center bg-appBg">
          {it.mesh ? <span className={cn("size-4 rounded-chip", `mesh-g${it.mesh}`)} /> : <Avatar n={it.av ?? 1} size={20} className="flex" />}
        </span>
        <p className="min-w-0 flex-1 truncate text-label leading-5">
          {it.parts.map((p, i) => (
            <span key={i}>
              {i > 0 && " "}
              {p.t === "a" ? (
                <Link
                  href={p.href ?? "#"}
                  className="text-textPrimary underline decoration-borderDark underline-offset-4 transition-colors hover:decoration-textMuted"
                >
                  {p.text}
                </Link>
              ) : (
                <span className={p.t === "p" ? "text-textPrimary" : "text-textMuted"}>{p.text}</span>
              )}
            </span>
          ))}
        </p>
        <span className="shrink-0 text-caption text-textMuted tabular-nums">
          {it.whenAmber ? <span className="text-amber-700 dark:text-amber-400">{it.when}</span> : it.when}
        </span>
      </div>
      {it.task && <TaskCard t={it.task} />}
    </li>
  );
}

function TaskCard({ t }: { t: NonNullable<ActivityItem["task"]> }) {
  const [done, setDone] = useState(false);
  return (
    <div className="pl-7">
      <div className="flex items-center gap-3 rounded-lg border border-borderDark bg-card px-3 py-2.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-label={`Mark "${t.title}" as done`}
          onClick={() => setDone((d) => !d)}
          className={cn(
            "flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-colors",
            done ? "border-brand bg-brand" : "border-borderDark hover:border-textMuted",
          )}
        >
          {done && (
            <svg viewBox="0 0 10 10" className="size-2.5 text-brandFg" fill="none" aria-hidden>
              <path d="M2 5.2 4.2 7.4 8 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
        <span className={cn("min-w-0 flex-1 truncate text-label", done ? "text-textMuted line-through" : "text-textPrimary")}>{t.title}</span>
        <span className="hidden items-center gap-1.5 text-caption text-textSecondary sm:flex">
          <Avatar n={t.whoAv ?? 1} size={14} className="flex" />
          {t.who}
        </span>
        <span className={cn("flex shrink-0 items-center gap-1 text-caption", t.tone ? TEXT_TONE[t.tone] : "text-textMuted")}>
          <CalendarClock className="size-3.5" />
          {t.due}
        </span>
      </div>
    </div>
  );
}

export function ActivitiesTab({ c }: { c: ContractDetail }) {
  return (
    <div className="flex animate-fade-in flex-col gap-7 p-5">
      <div className="flex items-center gap-2">
        <h3 className="grow text-body leading-6 font-medium text-textPrimary">Activity</h3>
        <ActivityFilterMenu
          trigger={
            <button
              type="button"
              className="flex h-control items-center gap-1.5 rounded-md border border-borderDark bg-appBg pr-2.5 pl-2 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
            >
              <ListFilter className="size-4 text-textMuted" />
              Filters
            </button>
          }
        />
        <div className="flex h-control items-center rounded-md border border-borderDark bg-appBg shadow-xs">
          <button type="button" className="flex h-full items-center gap-1.5 rounded-l-md pr-2.5 pl-2 text-label text-textPrimary transition-colors hover:bg-panelBg">
            <Plus className="size-4 text-textMuted" />
            Log activity
          </button>
          <LogMenu
            trigger={
              <button
                type="button"
                aria-label="Choose what to log"
                className="flex h-full items-center rounded-r-md border-l border-borderDark px-1.5 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
              >
                <ChevronDown className="size-3.5 text-textMuted" />
              </button>
            }
          />
        </div>
      </div>
      {c.activities.length === 0 && <p className="py-10 text-center text-label text-textMuted">Nothing matches these filters.</p>}
      {c.activities.map((g) => (
        <section key={g.title} aria-label={g.title} className="flex flex-col gap-3">
          <h4 className={cn("text-label leading-5 font-medium", g.amber ? "text-amber-700 dark:text-amber-400" : "text-textPrimary")}>{g.title}</h4>
          <ol className="flex flex-col">
            {g.items.map((it, i) => (
              <ActivityRow key={i} it={it} last={i === g.items.length - 1} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/* ── Line items and invoices ───────────────────────────────────── */

const TH = "h-9 px-3 text-caption font-normal text-textMuted";
const TD = "h-10 px-3 text-label text-textPrimary";

export function LineItemsTab({ c }: { c: ContractDetail }) {
  const l = c.lines;
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <PanelHead>{l.head.text}</PanelHead>
      <div className="overflow-x-auto rounded-lg border border-borderDark bg-card">
        <table className="w-full min-w-[480px] border-collapse">
          <thead>
            <tr className="border-b border-borderDark">
              <th className={cn(TH, "text-left")}>Description</th>
              <th className={cn(TH, "text-right")}>Qty</th>
              <th className={cn(TH, "text-right")}>Unit price</th>
              <th className={cn(TH, "text-right")}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {l.rows.map((r, i) => (
              <tr key={i} className="border-b border-borderDark last:border-0">
                <td className={TD}>{r[0]}</td>
                {r.slice(1).map((v, j) => (
                  <td key={j} className={cn(TD, "text-right tabular-nums")}>
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {l.foot.length > 0 && (
            <tfoot>
              <tr className="border-t border-borderDark bg-panelBg/60">
                <td colSpan={3} className="h-10 px-3 text-label text-textMuted">
                  {l.foot[0]}
                </td>
                <td className="h-10 px-3 text-right text-label font-medium text-textPrimary tabular-nums">{l.foot[1]}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}

function InvoiceHeadActions({ customer, sort, onSort }: { customer: string; sort: InvoiceSort; onSort: (s: InvoiceSort) => void }) {
  return (
    <>
      <InvoiceSortMenu
        value={sort}
        onChange={onSort}
        trigger={
          <button type="button" className={OUTLINE_BTN}>
            <ArrowUpDown className="size-4 shrink-0 text-textMuted" />
            <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Sort</span>
          </button>
        }
      />
      <Link href={`/invoices?customer=${customer}`} className="flex h-button items-center gap-1.5 rounded-md px-2 text-label text-textSecondary transition-colors hover:bg-panelBg">
        Open in Invoices
        <ArrowUpRight className="size-3.5 text-textMuted" />
      </Link>
      <div className="mx-1 h-4 w-hairline bg-borderDark" />
      <button type="button" className={OUTLINE_BTN}>
        <CirclePlus className="size-4 shrink-0 text-textMuted" />
        <span className="text-label leading-5 whitespace-nowrap text-textSecondary">New Invoice</span>
      </button>
    </>
  );
}

const num = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;
const time = (s: string) => new Date(s).getTime() || 0;

export function InvoicesTab({ c, customer, stage }: { c: ContractDetail; customer: string; stage?: string }) {
  const [sort, setSort] = useState<InvoiceSort>(INVOICE_SORTS[0]);
  const inv = c.invoices;
  const rows = [...inv.rows];
  if (sort === "Oldest first") rows.reverse();
  else if (sort === "Largest amount") rows.sort((a, b) => num(b[3]) - num(a[3]));
  else if (sort === "Due soonest") rows.sort((a, b) => time(a[2]) - time(b[2]));
  if (inv.empty)
    return (
      <EmptyState art={<InvoicesArt />} tag={stage ?? inv.empty.badge} title="No invoices yet" text={inv.empty.text} action="New Invoice" actionIcon={CirclePlus} />
    );
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <PanelHead actions={<InvoiceHeadActions customer={customer} sort={sort} onSort={setSort} />}>{inv.head?.text}</PanelHead>
      <div className="overflow-x-auto rounded-lg border border-borderDark bg-card">
        <table className="w-full min-w-[520px] border-collapse">
          <thead>
            <tr className="border-b border-borderDark">
              <th className={cn(TH, "text-left")}>Invoice</th>
              <th className={cn(TH, "text-left")}>Issued</th>
              <th className={cn(TH, "text-left")}>Due</th>
              <th className={cn(TH, "text-right")}>Amount</th>
              <th className={cn(TH, "text-right")}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="animate-fade-in cursor-pointer border-b border-borderDark transition-colors hover:bg-panelBg/60">
                <td className={cn(TD, "tabular-nums")}>{r[0]}</td>
                <td className={cn(TD, "tabular-nums")}>{r[1]}</td>
                <td className={cn(TD, "tabular-nums")}>{r[2]}</td>
                <td className={cn(TD, "text-right tabular-nums")}>{r[3]}</td>
                <td className={cn(TD, "text-right")}>
                  <span className={cn("inline-flex h-4.25 items-center rounded-chip border px-1.5 text-micro leading-none", TINT_TONES[toTone(r[4].tone)].body)}>{r[4].text}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Signers ───────────────────────────────────────────────────── */

const ENTITY_CHIP =
  "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg";

export function SignersTab({ c, signed, sent }: { c: ContractDetail; signed?: string; sent?: boolean }) {
  const s = c.signers;
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <PanelHead>Signers</PanelHead>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {s.cards.map((card) => {
          const waiting = sent && card.badge.text === "Not sent yet";
          const text = signed ? `Signed ${signed}` : waiting ? "Awaiting signature" : card.badge.text;
          const tone: TintTone = signed ? "green" : waiting ? "blue" : toTone(card.badge.tone);
          return (
            <div key={card.label} className="flex flex-col gap-3 rounded-lg border border-borderDark bg-card p-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-caption text-textMuted">{card.label}</span>
                <span key={text} className={cn("inline-flex h-4.25 items-center rounded-chip border px-1.5 text-micro leading-none", TINT_TONES[tone].body)}>
                  {text}
                </span>
              </div>
              {card.who.a ? (
                <Link href={card.who.href ?? "#"} title={card.who.title} className={cn(ENTITY_CHIP, "self-start")}>
                  <Avatar n={card.who.av} size={14} />
                  <span className="truncate">{card.who.text}</span>
                </Link>
              ) : (
                <span className="flex min-w-0 items-center gap-2">
                  <Avatar n={card.who.av} size={16} />
                  <span className="truncate text-label text-textPrimary">{card.who.text}</span>
                </span>
              )}
              <div className="flex flex-col gap-1 text-caption text-textMuted">
                {card.lines.map((l, i) =>
                  l.href ? (
                    <a key={i} href={l.href} className="truncate transition-colors hover:text-textPrimary">
                      {l.text}
                    </a>
                  ) : (
                    <span key={i} className={i === 2 ? "tabular-nums" : undefined}>
                      {l.text}
                    </span>
                  ),
                )}
              </div>
            </div>
          );
        })}
      </div>
      <PanelHead
        actions={
          <Link href={s.net ?? "/network"} className="flex h-7 items-center gap-1.5 rounded-md px-2 text-caption text-textSecondary transition-colors hover:bg-panelBg">
            <Waypoints className="size-3.5 text-textMuted" />
            Network map
          </Link>
        }
      >
        People on this contract
      </PanelHead>
      <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark bg-card">
        {s.people.map((p) => {
          const st = p.strength ? SOFT_TONES[(p.strength.tone in SOFT_TONES ? p.strength.tone : "neutral") as SoftTone] : null;
          return (
            <li key={p.href} className="border-b border-borderDark last:border-0">
              <Link href={p.href} className="flex min-h-12 items-center gap-3 px-3 py-2 transition-colors hover:bg-panelBg">
                <Avatar n={p.av} size={28} className="flex" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-label text-textPrimary">{p.name}</span>
                    {p.tag && <span className="shrink-0 rounded-full border border-borderDark px-1.5 text-micro leading-4 text-textSecondary">{p.tag}</span>}
                  </span>
                  <span className="truncate text-caption text-textMuted">{p.sub}</span>
                </span>
                {p.strength && st && (
                  <span className={cn("hidden h-5 shrink-0 items-center gap-1.5 rounded-full border border-transparent px-2 text-caption whitespace-nowrap sm:inline-flex", st.body)}>
                    <span className={cn("size-1.5 shrink-0 rounded-full", st.dot)} />
                    {p.strength.text}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ── Tickets ───────────────────────────────────────────────────── */

export function TicketsTab({ c }: { c: ContractDetail }) {
  const t = c.tickets;
  if (t.empty !== undefined) return <EmptyState art={<TicketsArt m={[6, 4, 5, 2]} />} title="No tickets" text={t.empty} action="New ticket" />;
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <PanelHead actions={<GhostButton icon={Plus} label="New ticket" />}>
        {t.head?.text}
        {t.head?.muted && <span className="text-textMuted"> {t.head.muted}</span>}
      </PanelHead>
      <ul aria-label="Tickets" className="flex flex-col gap-2.5">
        {t.items.map((k) => (
          <li key={k.href}>
            <Link
              href={k.href}
              className={cn("crm-focus flex flex-col gap-2.5 rounded-lg border border-borderDark bg-card p-3.5 transition-colors hover:bg-panelBg", k.faded && "opacity-80")}
            >
              <div className="flex min-w-0 items-center gap-2">
                <LifeBuoy className="size-4 shrink-0 text-textMuted" />
                <span className="truncate text-label leading-5 font-medium text-textPrimary">{k.title}</span>
                <span
                  title={k.pill.title}
                  className={cn(
                    "ml-auto inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border px-2 text-caption whitespace-nowrap transition-colors duration-(--motion-base)",
                    TINT_TONES[k.pill.tone].body,
                  )}
                >
                  <span className={cn("size-1.5 shrink-0 rounded-full", TINT_TONES[k.pill.tone].dot)} />
                  {k.pill.text}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-textMuted tabular-nums">
                {k.meta.map((m, i) =>
                  m.dot ? (
                    <span key={i} title={m.title} className="inline-flex shrink-0 items-center gap-1.5 text-caption">
                      <span className={cn("size-2 shrink-0 rounded-full transition-colors duration-(--motion-base)", m.dot)} />
                      <span className="text-textSecondary">{m.text}</span>
                    </span>
                  ) : m.tone ? (
                    <span
                      key={i}
                      title={m.title}
                      className={cn("inline-flex shrink-0 items-center gap-1.5 text-caption whitespace-nowrap tabular-nums transition-colors duration-(--motion-base)", TEXT_TONE[m.tone])}
                    >
                      {m.text}
                    </span>
                  ) : (
                    <span key={i} className={m.right ? "ml-auto" : undefined}>
                      {m.text}
                    </span>
                  ),
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Tasks ─────────────────────────────────────────────────────── */

export function TasksTab({ c }: { c: ContractDetail }) {
  const [done, setDone] = useState<Record<number, boolean>>(() => Object.fromEntries(c.tasks.items.map((t, i) => [i, t.done])));
  const open = c.tasks.items.filter((_, i) => !done[i]).length;
  return (
    <div className="flex animate-fade-in flex-col gap-3 p-4">
      <PanelHead actions={<GhostButton icon={Plus} label="New task" />}>
        {open} open task{open === 1 ? "" : "s"}
      </PanelHead>
      {c.tasks.items.length === 0 && (
        <div>
          <EmptyState art={<TasksArt />} title="No tasks yet" text="Add a follow-up with an owner and a due date; it also shows on the Tasks page." action="New task" />
        </div>
      )}
      {c.tasks.items.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-borderDark bg-card [&_li:last-child]:border-b-0">
          <div className="flex flex-col">
            <ul>
              {c.tasks.items.map((t, i) => (
                <li
                  key={i}
                  className={cn("flex min-h-11 items-center gap-3 border-b border-borderDark px-4 py-2 transition-opacity duration-(--motion-base)", done[i] && "opacity-60")}
                >
                  <TaskCheckbox checked={!!done[i]} onChange={(v) => setDone((d) => ({ ...d, [i]: v }))} label={`Mark "${t.title}" as done`} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                    <span className={cn("min-w-0 truncate text-label leading-5 transition-colors duration-(--motion-base)", done[i] ? "text-textMuted line-through" : "text-textPrimary")}>
                      {t.title}
                    </span>
                    <span className="flex min-w-0 shrink-0">
                      <Link href={t.chip.href} title={t.chip.title} className={ENTITY_CHIP}>
                        <FilePenLine className="size-3.5 shrink-0 text-textMuted" />
                        <span className="truncate">{t.chip.text}</span>
                      </Link>
                    </span>
                  </div>
                  <span className={cn("shrink-0 text-caption whitespace-nowrap tabular-nums", TEXT_TONE[t.dueTone])}>{t.due}</span>
                  <span title={t.who} className="flex shrink-0">
                    <Avatar n={t.av} size={20} className="bg-gradient-to-br" />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Documents and boards ──────────────────────────────────────── */

const DOC_ICON: Record<string, [LucideIcon, string]> = {
  "file-text": [FileText, "text-red-500"],
  "file-spreadsheet": [FileSpreadsheet, "text-green-600 dark:text-green-500"],
  presentation: [Presentation, "text-orange-500"],
};

function DocCard({ d }: { d: ContractDetail["docs"][number] }) {
  const [fav, setFav] = useState(false);
  const [I, tone] = DOC_ICON[d.icon] ?? DOC_ICON["file-text"];
  return (
    <div className="group relative animate-fade">
      <button type="button" className="crm-focus flex w-full flex-col items-start gap-4 rounded-lg border border-borderDark bg-card px-4.5 py-3.5 text-left transition-colors hover:bg-panelBg">
        <I className={cn("size-5 shrink-0", tone)} />
        <span className="flex w-full min-w-0 flex-col gap-1.5">
          <span className="truncate text-label leading-5 text-textPrimary">{d.name}</span>
          <span className="truncate text-label leading-5 text-textMuted">{d.meta}</span>
        </span>
      </button>
      <button
        type="button"
        aria-pressed={fav}
        aria-label={fav ? "Remove from favorites" : "Add to favorites"}
        title={fav ? "Remove from favorites" : "Add to favorites"}
        onClick={() => setFav((f) => !f)}
        className={cn(
          "absolute top-2.5 right-2.5 flex size-7 shrink-0 items-center justify-center rounded-md transition-[opacity,background-color] hover:bg-panelBg focus-visible:opacity-100",
          fav ? "opacity-100" : "opacity-0 group-hover:opacity-100",
        )}
      >
        <Star className={cn("size-4 shrink-0 transition-[color,fill,transform] duration-(--motion-base) ease-smooth", fav ? "scale-110 fill-amber-400 text-amber-400" : "text-textMuted")} />
      </button>
    </div>
  );
}

export function DocumentsTab({ c }: { c: ContractDetail }) {
  return (
    <div className="flex animate-fade-in flex-col gap-5 p-4">
      <PanelHead>
        {c.docs.length} document{c.docs.length === 1 ? "" : "s"}
      </PanelHead>
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {c.docs.map((d) => (
          <DocCard key={d.name} d={d} />
        ))}
      </div>
    </div>
  );
}

export function BoardsTab() {
  return (
    <EmptyState
      art={<BoardsArt m={4} />}
      title="No boards yet"
      text="Plan the account, map stakeholders or run a review on a whiteboard linked to this contract."
      action="New board for this contract"
    />
  );
}
