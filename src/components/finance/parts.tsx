"use client";

// Small pieces shared by the Invoices, Balances and Transactions pages.
import { cn } from "@/components/ui/cn";
import { CompanyLogo, type Mesh } from "@/components/ui/entity";
import { StatusPill, TINT_TONES, type SoftTone, type TintTone } from "@/components/ui/badge";
import type { InvoiceStatus, PayLogo } from "@/data/finance-invoices";

/* ── TopBar search: the same box as Inbox and Messages (⌘F focuses it, a clear button once there is text) ── */

export { HeaderSearch } from "@/components/inbox/HeaderSearch";

/* ── Summary strip ────────────────────────────────────────────── */

export type Spark = { d: string; cx: number; cy: number; label: string };
export type SummaryTile = { label: string; value: string; caption: string; red?: boolean; spark?: Spark };

export function Sparkline({ d, cx, cy, label }: Spark) {
  return (
    <svg viewBox="0 0 72 22" width={72} height={22} role="img" aria-label={label} className="mb-0.5 hidden shrink-0 overflow-visible sm:block">
      <path d={d} fill="none" className="stroke-textMuted/70" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={2.5} fill="var(--series-1)" className="stroke-card" strokeWidth={1.5} />
    </svg>
  );
}

/** Four key numbers under the toolbar. Collapses (grid rows 1fr → 0fr) when hidden from Manage View. */
export function SummaryStrip({ label, tiles, shown = true, children }: { label: string; tiles: SummaryTile[]; shown?: boolean; children?: React.ReactNode }) {
  return (
    <div
      aria-hidden={!shown}
      className={cn(
        "grid shrink-0 transition-[grid-template-rows,opacity] duration-(--motion-panel) ease-smooth motion-reduce:transition-none",
        shown ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section aria-label={label} className="flex shrink-0 flex-col border-b border-borderDark">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {tiles.map((t, i) => (
              <div
                key={t.label}
                className="flex min-w-0 animate-fade-in flex-col gap-1 border-borderDark px-5 py-3.5 not-last:border-r max-md:[&:nth-child(-n+2)]:border-b max-md:[&:nth-child(2)]:border-r-0"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="truncate text-caption text-textMuted">{t.label}</span>
                <span className="flex min-w-0 items-end justify-between gap-3">
                  <span className={cn("truncate text-heading-sm leading-6 tabular-nums", t.red ? "text-red-600 dark:text-red-400" : "text-textPrimary")}>{t.value}</span>
                  {t.spark && <Sparkline {...t.spark} />}
                </span>
                <span className="truncate text-caption text-textMuted">{t.caption}</span>
              </div>
            ))}
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}

/* ── Cells ────────────────────────────────────────────────────── */

export function CustomerCell({ name, mesh }: { name: string; mesh: Mesh }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <CompanyLogo mesh={mesh} size={16} />
      <span className="truncate text-label text-textPrimary">{name}</span>
    </div>
  );
}

const STATUS_TONE: Record<InvoiceStatus | "Draft", SoftTone> = { Overdue: "red", Sent: "sky", Upcoming: "violet", Paid: "emerald", Draft: "neutral" };

export function InvoiceStatusCell({ status }: { status: InvoiceStatus | "Draft" }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <StatusPill tone={STATUS_TONE[status]}>{status}</StatusPill>
    </span>
  );
}

/** Square-cornered tint badge in the invoice drawer (Overdue, Open, Paid; Upcoming reads "Unsaved draft", a saved one "Draft"). */
export function InvoiceBadge({ status, className }: { status: InvoiceStatus | "Draft"; className?: string }) {
  const map: Record<InvoiceStatus | "Draft", [string, TintTone | null]> = {
    Overdue: ["Overdue", "red"],
    Sent: ["Open", "blue"],
    Paid: ["Paid", "green"],
    Upcoming: ["Unsaved draft", null],
    Draft: ["Draft", null],
  };
  const [text, tone] = map[status];
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-md border px-1.5 text-caption leading-none",
        tone ? TINT_TONES[tone].body : "border-borderDark bg-appBg text-textMuted",
        className,
      )}
    >
      {text}
    </span>
  );
}

/** Tiny rectangular status chip (Transactions: Succeeded, Pending). */
export function MicroStatus({ tone, children }: { tone: "green" | "neutral"; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex h-4.25 shrink-0 items-center rounded-chip border px-1.5 text-micro leading-none whitespace-nowrap", TINT_TONES[tone].body)}>
      {children}
    </span>
  );
}

/* ── Payment method marks (our own letter tiles, never their logos) ── */

const PAY: Record<PayLogo, { bg: string; fg: string; letter: string }> = {
  stripe: { bg: "#635bff", fg: "#fff", letter: "S" },
  visa: { bg: "#1434cb", fg: "#fff", letter: "V" },
  mastercard: { bg: "#252525", fg: "#f79e1b", letter: "M" },
  amex: { bg: "#2e77bc", fg: "#fff", letter: "A" },
  "apple-pay": { bg: "#000", fg: "#fff", letter: "A" },
  "amazon-pay": { bg: "#232f3e", fg: "#ff9900", letter: "a" },
  paypal: { bg: "#fff", fg: "#003087", letter: "P" },
  revolut: { bg: "#000", fg: "#fff", letter: "R" },
  wise: { bg: "#9fe870", fg: "#163300", letter: "W" },
};

export function PayMark({ logo, className }: { logo: PayLogo; className?: string }) {
  const p = PAY[logo];
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-[18px] w-6 shrink-0 items-center justify-center rounded-[4px] text-[10px] leading-none font-semibold shadow-[0_0_0_1px_rgb(0_0_0/0.06)] select-none dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
        className,
      )}
      style={{ background: p.bg, color: p.fg }}
    >
      {p.letter}
    </span>
  );
}

/** How a payment moved, as the hover title on a Transactions method cell. */
export const methodKind = (logo: PayLogo) => (logo === "stripe" ? "Bank transfer (ACH)" : logo === "revolut" || logo === "wise" ? "Wire" : "Card");

export function MethodCell({ method, logo, tone = "secondary", title }: { method: string | null; logo: PayLogo | null; tone?: "primary" | "secondary"; title?: string }) {
  if (!method || !logo) return <span className="text-label text-textMuted">—</span>;
  return (
    <span className="flex min-w-0 items-center gap-2" title={title}>
      <PayMark logo={logo} />
      <span className={cn("truncate text-label", tone === "primary" ? "text-textPrimary tabular-nums" : "text-textSecondary")}>{method}</span>
    </span>
  );
}

/* ── Age colours (Balances) ───────────────────────────────────── */

export const AGE_BUCKETS = [
  { key: "current", label: "Current", long: "Current (not yet due)", color: "var(--age-1)" },
  { key: "d30", label: "1–30 days", long: "1–30 days late", color: "var(--age-2)" },
  { key: "d60", label: "31–60 days", long: "31–60 days late", color: "var(--age-3)" },
  { key: "d90", label: "61–90 days", long: "61–90 days late", color: "var(--age-4)" },
  { key: "d90p", label: "90+ days", long: "Over 90 days late", color: "var(--age-5)" },
] as const;

/** 0 = current, 1 = 1–30, 2 = 31–60, 3 = 61–90, 4 = 90+. */
export function ageBucket(daysLate: number): number {
  if (daysLate <= 0) return 0;
  if (daysLate <= 30) return 1;
  if (daysLate <= 60) return 2;
  if (daysLate <= 90) return 3;
  return 4;
}

export function AgeSwatch({ bucket }: { bucket: number }) {
  return <span className="size-2 shrink-0 rounded-[2px]" style={{ background: AGE_BUCKETS[bucket].color }} />;
}

/* ── Empty table (Drafts) ─────────────────────────────────────── */

const Pill = ({ w, h, tone }: { w: string; h: number; tone: "kbd" | "panel" }) => (
  <span className={cn("block shrink-0 rounded-full", tone === "kbd" ? "bg-kbdBg dark:bg-white/12" : "bg-panelBg dark:bg-white/6")} style={{ width: w, height: h }} />
);

/** Illustrated empty state: a blank invoice card with a count tag, a title, a line and one action. */
export function EmptyInvoices({ badge, title, text, action }: { badge: string; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 animate-fade-in flex-col items-center justify-center px-6 py-16 text-center whitespace-normal">
      <div aria-hidden className="relative mb-8">
        <div className="relative h-[150px] w-[270px]">
          <div className="absolute top-0 left-[40px] flex w-[170px] flex-col gap-2.5 rounded-xl border border-borderDark bg-card p-3 shadow-lg">
            <div className="flex items-center gap-2">
              <span className="mesh-g2 shrink-0 rounded-md" style={{ width: 18, height: 18 }} />
              <Pill w="40%" h={6} tone="kbd" />
              <span className="ml-auto">
                <span className="block h-[14px] shrink-0 rounded-full border border-borderDark bg-panelBg dark:bg-white/6" style={{ width: 30 }} />
              </span>
            </div>
            <Pill w="45%" h={10} tone="kbd" />
            <div className="flex flex-col gap-1.5 border-t border-borderDark pt-2">
              {[
                ["55%", "18%"],
                ["48%", "14%"],
                ["38%", "16%"],
              ].map(([a, b]) => (
                <span key={a} className="flex items-center justify-between">
                  <Pill w={a} h={5} tone="panel" />
                  <Pill w={b} h={5} tone="panel" />
                </span>
              ))}
            </div>
            <span className="flex items-center justify-between border-t border-borderDark pt-2">
              <Pill w="25%" h={6} tone="kbd" />
              <Pill w="22%" h={6} tone="kbd" />
            </span>
          </div>
        </div>
        <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">{badge}</span>
      </div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">{title}</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">{text}</p>
      {action && <div className="mt-6 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}
