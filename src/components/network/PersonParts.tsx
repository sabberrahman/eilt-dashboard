// Building blocks of a person record, shared by the drawer and the full page.
import Link from "next/link";
import { ArrowUpRight, CalendarPlus, LifeBuoy, Mail, NotebookPen, Plus, Receipt } from "lucide-react";
import { avatarBg } from "@/components/ui/avatar";
import { OutlinePill, StagePill, StatusPill, type SoftTone } from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";
import type { Field, Invoice, LinkedRow, NetPerson, PersonDetail, Strength, TimelineGroup, WhoKnows } from "@/data/network-types";
import { iconFor } from "./icons";

export const STRENGTH_TONE: Record<Strength, SoftTone> = { Strong: "emerald", Good: "sky", Weak: "amber", Cold: "neutral" };

export function StrengthPill({ strength, className }: { strength: Strength; className?: string }) {
  return (
    <StatusPill tone={STRENGTH_TONE[strength]} className={className}>
      {strength}
    </StatusPill>
  );
}

export function Av({ n, size, className }: { n: number; size: number; className?: string }) {
  return <span className={cn("flex shrink-0 rounded-full", className)} style={{ ...avatarBg(n), width: size, height: size }} />;
}

/** Avatar, name, role · company and the strength + tag pills. */
export function PersonHead({ p, size }: { p: NetPerson; size: 40 | 48 }) {
  return (
    <div className="flex flex-col gap-4">
      <Av n={p.avatar} size={size} />
      <div className="flex flex-col gap-1.5">
        <h1 className="text-title leading-6 font-medium text-textPrimary">{p.name}</h1>
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-label text-textMuted">
          <span>{p.title}</span>
          <span>·</span>
          <span className="flex min-w-0 items-center gap-1.5">
            <span className={`shrink-0 rounded mesh-g${p.mesh}`} style={{ width: 14, height: 14 }} />
            <span className="truncate">{p.company}</span>
          </span>
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5">
          <StrengthPill strength={p.strength} />
          {p.tags.map((t) => (
            <OutlinePill key={t}>{t}</OutlinePill>
          ))}
        </span>
      </div>
    </div>
  );
}

const ACTIONS = [
  { icon: Mail, label: "Email" },
  { icon: CalendarPlus, label: "Meeting" },
  { icon: NotebookPen, label: "Note" },
  { icon: Plus, label: "Task" },
];

export function PersonActions() {
  return (
    <div className="flex flex-row flex-wrap items-center gap-2">
      {ACTIONS.map(({ icon: Icon, label }) => (
        <button
          key={label}
          type="button"
          className="flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-appBg py-1 pr-2.5 pl-2 shadow-xs transition-colors hover:bg-panelBg"
        >
          <Icon className="size-4 shrink-0 text-textMuted" />
          <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{label}</span>
        </button>
      ))}
    </div>
  );
}

export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex flex-row flex-wrap items-center gap-1">
      <h3 className="grow px-1 text-label leading-5 text-textPrimary">{title}</h3>
      {action && (
        <button type="button" onClick={onAction} className="h-7 rounded-md px-2 text-caption text-textSecondary transition-colors hover:bg-panelBg">
          {action}
        </button>
      )}
    </div>
  );
}

/** Label column + value, the row used by Details, Linked records and ticket fields. */
export function FieldRow({ icon, label, children, className }: { icon: string; label: string; children: React.ReactNode; className?: string }) {
  const Icon = iconFor(icon);
  return (
    <div className={cn("flex min-h-9 flex-row items-center gap-2 rounded-md p-2 transition-colors hover:bg-panelBg", className)}>
      <div className="flex w-[120px] shrink-0 flex-row items-center gap-2">
        <Icon className="size-4 shrink-0 text-textMuted" />
        <span className="text-label leading-5 text-textMuted">{label}</span>
      </div>
      <div className="flex min-w-0 flex-1 items-center text-label leading-5 break-words text-textPrimary">{children}</div>
    </div>
  );
}

function FieldValue({ f }: { f: Field }) {
  if (f.href?.startsWith("mailto:"))
    return (
      <a href={f.href} className="truncate text-blue-600 hover:underline dark:text-blue-400">
        {f.text}
      </a>
    );
  if (f.href)
    return (
      <Link href={f.href} className="truncate hover:underline">
        {f.text}
      </Link>
    );
  if (f.avatar)
    return (
      <span className="flex min-w-0 items-center gap-2">
        <span className="size-4 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(f.avatar)} />
        <span className="truncate text-label text-textPrimary">{f.text}</span>
      </span>
    );
  if (f.muted) return <span className="text-textMuted">{f.text}</span>;
  if (f.icon === "phone") return <span className="tabular-nums">{f.text}</span>;
  return <>{f.text}</>;
}

export function FieldList({ fields }: { fields: Field[] }) {
  return (
    <div className="flex flex-col gap-0.5">
      {fields.map((f) => (
        <FieldRow key={f.label} icon={f.icon} label={f.label}>
          <FieldValue f={f} />
        </FieldRow>
      ))}
    </div>
  );
}

export const SCORE_NOTE =
  "Meetings count 3, emails and messages 1, notes and tasks ½. The last 7 days count double, 31–90 days half. Strong is 8 or more.";

export function ScoreCard({ strength, score }: { strength: Strength; score: PersonDetail["score"] }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-borderDark bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <StrengthPill strength={strength} />
        <span className="text-caption text-textMuted tabular-nums">{score.score}</span>
      </div>
      <p className="text-label text-textPrimary">{score.head}</p>
      {score.sub && <p className="-mt-2 text-caption text-textMuted">{score.sub}</p>}
      {score.items.length > 0 && (
        <ul className="flex flex-col gap-1 border-t border-borderDark pt-3">
          {score.items.map((it) => {
            const Icon = iconFor(it.icon);
            return (
              <li key={it.text} className="flex items-center gap-2 text-caption">
                <Icon className="size-3.5 shrink-0 text-textMuted" />
                <span className="flex-1 text-textSecondary">{it.text}</span>
                <span className="text-textMuted tabular-nums">{it.delta}</span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-caption text-textMuted">{SCORE_NOTE}</p>
    </section>
  );
}

export function WhoKnowsList({ who }: { who: WhoKnows[] }) {
  return (
    <section className="flex flex-col gap-2">
      <SectionHead title="Who knows them" />
      <ul className="flex flex-col gap-0.5">
        {who.map((w) => (
          <li key={w.name} className="flex min-h-9 items-center gap-2.5 rounded-md px-1">
            <span className="size-6 shrink-0 rounded-full" style={avatarBg(w.avatar)} />
            <span className="flex-1 truncate text-label text-textPrimary">{w.name}</span>
            <span className="text-caption text-textMuted tabular-nums">{w.count}</span>
            {w.closest && <span className="rounded-full border border-borderDark px-1.5 text-micro leading-4 text-textSecondary">Closest</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LinkedRecords({ rows }: { rows: LinkedRow[] }) {
  return (
    <section className="flex flex-col gap-2">
      <SectionHead title="Linked records" />
      <div className="flex flex-col gap-0.5">
        {rows.map((r) => {
          const chips = r.chips.map((c) => {
            const Icon = c.icon ? iconFor(c.icon) : null;
            return (
              <Link
                key={c.href + c.text}
                href={c.href}
                title={c.title}
                className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg"
              >
                {c.mesh ? <span className={`size-3.5 shrink-0 rounded-chip mesh-g${c.mesh}`} /> : Icon ? <Icon className="size-3.5 shrink-0 text-textMuted" /> : null}
                <span className="truncate">{c.text}</span>
              </Link>
            );
          });
          return (
            <FieldRow key={r.label} icon={r.icon} label={r.label}>
              {r.role ? (
                <span className="flex min-w-0 items-center gap-2">
                  {chips}
                  <span className="shrink-0 rounded-full border border-borderDark px-1.5 text-micro leading-4 text-textSecondary">{r.role}</span>
                </span>
              ) : (
                chips
              )}
            </FieldRow>
          );
        })}
      </div>
    </section>
  );
}

const INV_TONE: Record<Invoice["tone"], string> = {
  emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  red: "bg-red-500/10 text-red-700 dark:text-red-300",
  sky: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  violet: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  neutral: "bg-panelBg text-textMuted",
};
const INV_DOT: Record<Invoice["tone"], string> = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  sky: "bg-sky-500",
  violet: "bg-violet-500",
  neutral: "bg-textMuted",
};

export function InvoiceList({ invoices, note, all }: { invoices: Invoice[]; note?: string; all?: { text: string; href: string } }) {
  return (
    <section className="flex flex-col gap-2">
      <SectionHead title="Invoices on their contracts" />
      {invoices.length === 0 ? (
        <p className="px-1 text-label text-textMuted">{note}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {note && <p className="px-1 text-caption text-textMuted">{note}</p>}
          <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark bg-card">
            {invoices.map((v) => (
              <li key={v.href} className="border-b border-borderDark last:border-0">
                <Link href={v.href} className="flex min-h-10 items-center gap-3 px-3 py-2 transition-colors hover:bg-panelBg">
                  <Receipt className="size-4 shrink-0 text-textMuted" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-label text-textPrimary tabular-nums">{v.title}</span>
                    <span className="truncate text-caption text-textMuted tabular-nums">{v.due}</span>
                  </span>
                  <span className="text-label text-textPrimary tabular-nums">{v.amount}</span>
                  <span className={cn("inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-caption", INV_TONE[v.tone])}>
                    <span className={cn("size-1.5 rounded-full", INV_DOT[v.tone])} />
                    {v.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {all && (
            <Link href={all.href} className="flex items-center gap-1 self-start px-1 text-caption text-textSecondary hover:text-textPrimary">
              {all.text}
              <ArrowUpRight className="size-3.5" />
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

/** "No contact yet": the empty timeline with its three-row picture. */
export function NoContact() {
  const rows = [
    { dot: "bg-green-500", w: "60%" },
    { dot: "bg-blue-500", w: "48%" },
    { dot: "bg-textMuted", w: "54%" },
  ];
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
      <div className="relative mb-6" aria-hidden>
        <div className="relative w-[260px] rounded-xl border border-borderDark bg-card p-3.5 shadow-lg">
          <span className="absolute top-6 bottom-9 left-[21px] w-px bg-borderDark" />
          <div className="flex flex-col gap-3.5">
            {rows.map((r) => (
              <div key={r.dot} className="relative flex items-center gap-3">
                <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-borderDark bg-card">
                  <span className={cn("size-1.5 shrink-0 rounded-full", r.dot)} />
                </span>
                <span className="flex flex-1 flex-col gap-1.5">
                  <span className="block shrink-0 rounded-full bg-kbdBg dark:bg-white/12" style={{ width: r.w, height: 6 }} />
                  <span className="block shrink-0 rounded-full bg-panelBg dark:bg-white/6" style={{ width: "34%", height: 5 }} />
                </span>
                <span className="block shrink-0 rounded-full bg-panelBg dark:bg-white/6" style={{ width: 26, height: 5 }} />
              </div>
            ))}
            <div className="ml-[26px] h-[22px] rounded-md border border-dashed border-borderDark" />
          </div>
        </div>
      </div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">No contact yet</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Meetings, emails, messages, notes and tasks with this person show up here.</p>
    </div>
  );
}

/** Timeline groups; `limit` keeps only the first N items and adds the "N more" line. */
export function TimelineGroups({ groups, limit }: { groups: TimelineGroup[]; limit?: number }) {
  if (groups.length === 0) return <NoContact />;
  const total = groups.reduce((a, g) => a + g.items.length, 0);
  let left = limit ?? total;
  const shown = groups
    .map((g) => {
      const items = g.items.slice(0, Math.max(0, left));
      left -= items.length;
      return { ...g, items };
    })
    .filter((g) => g.items.length);
  const more = total - (limit ?? total);
  return (
    <div className="flex flex-col gap-4">
      {shown.map((g) => (
        <section key={g.h} className="flex flex-col gap-1">
          <h4 className="px-1 text-caption text-textMuted">{g.h}</h4>
          <ol className="flex flex-col">
            {g.items.map((it, i) => {
              const Icon = iconFor(it.icon);
              return (
                <li key={i}>
                  <Link href={it.href} className="flex min-h-10 items-center gap-3 rounded-md px-1 py-1.5 transition-colors hover:bg-panelBg">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg">
                      <Icon className="size-3.5 text-textMuted" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-label text-textPrimary">{it.title}</span>
                      <span className="truncate text-caption text-textMuted">{it.sub}</span>
                    </span>
                    <span className="shrink-0 text-caption text-textMuted tabular-nums">{it.when}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      {more > 0 && <p className="px-1 text-caption text-textMuted">{more} more in the full timeline</p>}
    </div>
  );
}

const TICKET_TONE = {
  blue: "blue",
  violet: "violet",
  amber: "amber",
  orange: "orange",
  green: "green",
  red: "red",
  neutral: "neutral",
} as const;
const TARGET_CLS = {
  red: "text-red-600 dark:text-red-400",
  amber: "text-amber-600 dark:text-amber-400",
  muted: "text-textMuted",
  primary: "text-textPrimary",
};

export function PersonTickets({ tickets, firstName }: { tickets: PersonDetail["tickets"]; firstName: string }) {
  if (!tickets) return <EmptyTickets firstName={firstName} />;
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <div className="flex flex-row flex-wrap items-center gap-1">
        <h3 className="grow px-1 text-label leading-5 text-textPrimary">
          {tickets.head} open <span className="text-textMuted">{tickets.headMuted}</span>
        </h3>
        <button type="button" className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
          <Plus className="size-4 shrink-0 text-textMuted" />
          <span className="text-label leading-5 whitespace-nowrap text-textSecondary">New ticket</span>
        </button>
      </div>
      <ul aria-label="Tickets" className="flex flex-col gap-2.5">
        {tickets.items.map((t) => (
          <li key={t.id}>
            <Link
              href={`/helpdesk/${t.id}`}
              className={cn("crm-focus flex flex-col gap-2.5 rounded-lg border border-borderDark bg-card p-3.5 transition-colors hover:bg-panelBg", t.faded && "opacity-80")}
            >
              <div className="flex min-w-0 items-center gap-2">
                <LifeBuoy className="size-4 shrink-0 text-textMuted" />
                <span className="truncate text-label leading-5 font-medium text-textPrimary">{t.title}</span>
                <span title={t.statusTitle} className="ml-auto">
                  <StagePill tone={TICKET_TONE[t.statusTone]} animate>
                    {t.status}
                  </StagePill>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-textMuted tabular-nums">
                <span>{t.id}</span>
                <span>{t.requester}</span>
                <span title={`${t.priority} priority`} className="inline-flex shrink-0 items-center gap-1.5 text-caption">
                  <span className={cn("size-2 shrink-0 rounded-full transition-colors duration-(--motion-base)", t.priorityDot)} />
                  <span className="text-textSecondary">{t.priority}</span>
                </span>
                {t.target && (
                  <span
                    title={t.target.title}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 text-caption whitespace-nowrap tabular-nums transition-colors duration-(--motion-base)",
                      TARGET_CLS[t.target.tone],
                    )}
                  >
                    {t.target.text}
                  </span>
                )}
                <span className="ml-auto">{t.when}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The "No tickets" empty state with its stacked-cards picture. */
export function EmptyTickets({ firstName }: { firstName: string }) {
  const rows = [
    { mesh: 6, w: "56%" },
    { mesh: 4, w: "48%" },
    { mesh: 5, w: "60%" },
  ];
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
      <div className="relative mb-6">
        <div className="relative h-[150px] w-[270px]">
          <div className="absolute inset-x-0 top-[18px] flex flex-col divide-y divide-borderDark overflow-hidden rounded-xl border border-borderDark bg-card shadow-lg">
            {rows.map((r) => (
              <div key={r.mesh} className="flex h-[40px] items-center gap-2.5 px-3">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-panelBg dark:bg-white/6">
                  <span className={`shrink-0 mesh-g${r.mesh} rounded-full`} style={{ width: 10, height: 10 }} />
                </span>
                <span className="flex flex-1 flex-col gap-1.5">
                  <span className="block shrink-0 rounded-full bg-kbdBg dark:bg-white/12" style={{ width: r.w, height: 6 }} />
                  <span className="block shrink-0 rounded-full bg-panelBg dark:bg-white/6" style={{ width: "40%", height: 5 }} />
                </span>
                <span className="block shrink-0 rounded-full bg-panelBg dark:bg-white/6" style={{ width: 18, height: 5 }} />
              </div>
            ))}
          </div>
          <div className="absolute top-0 left-[34px] w-[210px] rotate-[-3deg] rounded-xl border border-borderDark bg-card shadow-xl">
            <div className="flex h-[40px] items-center gap-2.5 px-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-panelBg dark:bg-white/6">
                <span className="shrink-0 mesh-g2 rounded-full" style={{ width: 10, height: 10 }} />
              </span>
              <span className="flex flex-1 flex-col gap-1.5">
                <span className="block shrink-0 rounded-full bg-kbdBg dark:bg-white/12" style={{ width: "62%", height: 6 }} />
                <span className="block shrink-0 rounded-full bg-panelBg dark:bg-white/6" style={{ width: "40%", height: 5 }} />
              </span>
              <span className="size-1.5 shrink-0 rounded-full bg-blue-500" />
            </div>
          </div>
        </div>
      </div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">No tickets</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Tickets {firstName} opens with your team show up here.</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button type="button" className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90">
          <Plus className="size-4" />
          New ticket
        </button>
      </div>
    </div>
  );
}
