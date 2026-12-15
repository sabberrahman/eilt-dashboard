// Surfaces: cards, dashboard panels, metric tiles, list cards, section heads, bars and legends.
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "./cn";

/* ── Cards ─────────────────────────────────────────────────────── */

/**
 * Bordered white card, 12px padding, xs shadow (Previous chats, Suggested apps).
 * `interactive` adds the hover border and shadow lift.
 */
export function Card({
  children,
  interactive,
  padding = "p-3",
  radius = "rounded-lg",
  as = "div",
  className,
  ...rest
}: {
  children: React.ReactNode;
  interactive?: boolean;
  padding?: string;
  radius?: "rounded-lg" | "rounded-xl" | "rounded-panel";
  as?: "div" | "section" | "li" | "article";
  className?: string;
} & React.HTMLAttributes<HTMLElement>) {
  const Tag = as;
  return (
    <Tag
      className={cn(
        "box-border border border-borderDark bg-card shadow-xs",
        radius,
        padding,
        interactive && "cursor-pointer transition-[box-shadow,border-color] hover:border-textMuted/40 hover:shadow-sm",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ── Dashboard panel ───────────────────────────────────────────── */

/** Panel with a 44px header row. `divided` draws the hairline under the header (dashboard). */
export function Panel({
  title,
  actions,
  children,
  divided = true,
  headingLevel = 2,
  className,
  bodyClassName = "flex min-h-0 flex-1 flex-col overflow-y-auto",
}: {
  title: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  divided?: boolean;
  headingLevel?: 2 | 3;
  className?: string;
  bodyClassName?: string;
}) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <section className={cn("flex size-full min-w-0 flex-col overflow-hidden rounded-lg border border-borderDark bg-card", !divided && "@container", className)}>
      <header className={cn("flex h-11 shrink-0 items-center gap-2 pr-2 pl-4", divided && "border-b border-borderDark")}>
        <H className="min-w-0 grow truncate text-label font-medium text-textPrimary">{title}</H>
        {actions}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

/** "Transactions →" link at the end of a panel header. Without `href` it is a button (View all). */
export function PanelLink({ href, children }: { href?: string; children: React.ReactNode }) {
  const cls = "group flex h-control shrink-0 items-center gap-1 rounded-md px-2 text-caption text-textMuted transition-colors hover:bg-panelBg hover:text-textSecondary";
  const inner = (
    <>
      {children}
      <ArrowRight className="size-3.5 transition-transform duration-(--motion-base) ease-smooth group-hover:translate-x-0.5" />
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" className={cls}>
      {inner}
    </button>
  );
}

/* ── Metrics ───────────────────────────────────────────────────── */

/** Dashboard KPI tile: label, big number (24px when roomy), caption, optional sparkline. */
export function StatTile({ label, value, caption, spark, href }: { label: React.ReactNode; value: React.ReactNode; caption?: React.ReactNode; spark?: React.ReactNode; href?: string }) {
  const cls = "@container flex size-full min-w-0 flex-col justify-center gap-2 rounded-lg border border-borderDark bg-card px-4 py-3 transition-colors hover:border-textMuted/40";
  const inner = (
    <>
      <span className="truncate text-label leading-5 text-textMuted">{label}</span>
      <span className="flex min-w-0 items-end justify-between gap-3">
        <span className="truncate text-heading leading-8 text-textPrimary @[13rem]:text-metric">{value}</span>
        {spark}
      </span>
      {caption != null && <span className="truncate text-caption text-textMuted">{caption}</span>}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

/** Record-page metric card (Value $184,200). */
export function MetricCard({ label, value, caption, className }: { label: React.ReactNode; value: React.ReactNode; caption?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2 rounded-lg border border-borderDark bg-card p-3", className)}>
      <span className="truncate text-label leading-5 text-textMuted">{label}</span>
      <span className="text-metric leading-8 tabular-nums text-textPrimary">{value}</span>
      {caption != null && <span className="truncate text-caption text-textMuted">{caption}</span>}
    </div>
  );
}

/** Summary strip under a toolbar (Leads: Open pipeline · Weighted · Win rate · Days to close). */
export function StatStrip({ items, label, className }: { items: { label: React.ReactNode; value: React.ReactNode; caption?: React.ReactNode }[]; label?: string; className?: string }) {
  return (
    <section aria-label={label} className={cn("flex shrink-0 flex-col border-b border-borderDark", className)}>
      <div className="grid grid-cols-2 md:grid-cols-4">
        {items.map((it, i) => (
          <div
            key={i}
            className="flex min-w-0 animate-fade-in flex-col gap-1 border-borderDark px-5 py-3.5 not-last:border-r max-md:[&:nth-child(-n+2)]:border-b max-md:[&:nth-child(2)]:border-r-0"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <span className="truncate text-caption text-textMuted">{it.label}</span>
            <span className="flex min-w-0 items-end justify-between gap-3">
              <span className="truncate text-heading-sm leading-6 tabular-nums text-textPrimary">{it.value}</span>
            </span>
            {it.caption != null && <span className="truncate text-caption text-textMuted">{it.caption}</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Dashboard grid ────────────────────────────────────────────── */

export function DashGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("dash-grid", className)}>{children}</div>;
}

/** A grid cell. `w` columns of 12 (wide), `w6` of 6, `w2` of 2, `h` rows of 64px. */
export function DashCell({ w, w6, w2, h, children }: { w: number; w6: number; w2: number; h: number; children: React.ReactNode }) {
  return (
    <div className="dash-cell relative rounded-lg transition-opacity duration-(--motion-base)" style={{ "--w": w, "--w6": w6, "--w2": w2, "--h": h } as React.CSSProperties}>
      <div className="size-full">{children}</div>
    </div>
  );
}

/* ── Lists ─────────────────────────────────────────────────────── */

/** Bordered list container (Inbox day groups, invoice lists). Children are ListItem. */
export function ListCard({ children, shadow, className }: { children: React.ReactNode; shadow?: boolean; className?: string }) {
  return <ul className={cn("overflow-hidden rounded-lg border border-borderDark bg-card", shadow && "shadow-xs", className)}>{children}</ul>;
}

/** Row inside a ListCard: hairline between rows, faint hover. */
export function ListItem({ children, onClick, className }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <li className="group border-b border-borderDark last:border-b-0">
      <div
        role={onClick ? "link" : undefined}
        onClick={onClick}
        className={cn(
          "crm-focus flex cursor-pointer flex-col gap-1 px-5 py-3 transition-colors hover:bg-panelBg/60 md:min-h-13 md:flex-row md:items-center md:gap-6 md:py-2.5",
          className,
        )}
      >
        {children}
      </div>
    </li>
  );
}

/** Day heading above a ListCard (Today, Yesterday). */
export function GroupHeading({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h3 className={cn("px-5 text-label leading-5 text-textSecondary", className)}>{children}</h3>;
}

/** Section title with actions split by a hairline (Previous chats · Refresh | Expand). */
export function SectionHead({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex w-full flex-row flex-wrap items-center gap-1 sm:flex-nowrap">
      <h2 className="grow pl-0.5 text-label leading-5 font-normal text-textPrimary">{title}</h2>
      {children}
    </div>
  );
}

/** Muted caption heading inside panels and drawers (Metrics, Custom fields). */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h3 className={cn("text-caption text-textMuted", className)}>{children}</h3>;
}

/** Quiet empty line, caption size. */
export function EmptyNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-caption text-textMuted", className)}>{children}</p>;
}

/* ── Bars and legends ──────────────────────────────────────────── */

/**
 * Progress bar.
 * - `xs`: 4px × 48px on a kbd track (probability)
 * - `sm`: 8px, fills the row (usage by agent)
 * - `md`: 10px with an optional marker line (monthly allowance)
 */
export function ProgressBar({ value, color = "var(--series-1)", size = "xs", marker, className }: { value: number; color?: string; size?: "xs" | "sm" | "md"; marker?: number; className?: string }) {
  if (size === "xs")
    return (
      <span className={cn("h-1 w-12 shrink-0 overflow-hidden rounded-full bg-kbdBg", className)}>
        <span className="block h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </span>
    );
  const Tag = size === "sm" ? "span" : "div";
  return (
    <Tag className={cn(size === "sm" ? "relative h-2 flex-1 overflow-hidden rounded-full bg-panelBg" : "relative h-2.5 overflow-hidden rounded-full bg-panelBg", className)}>
      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
      {marker != null && <span className="absolute inset-y-0 w-0.5 bg-textMuted/60" style={{ left: `${marker}%` }} />}
    </Tag>
  );
}

/** Probability cell: tiny bar + "25%". */
export function Probability({ value }: { value: number }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <ProgressBar value={value} />
      <span className="text-label text-textPrimary tabular-nums">{value}%</span>
    </span>
  );
}

/** Segmented 8px bar (invoices by status). */
export function StackedBar({ segments, className }: { segments: { value: number; color: string }[]; className?: string }) {
  return (
    <div className={cn("flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-panelBg", className)}>
      {segments.map((s, i) => (
        <span key={i} className="h-full transition-[flex-grow] duration-(--motion-panel) ease-smooth" style={{ flexGrow: s.value, background: s.color }} />
      ))}
    </div>
  );
}

/** Legend with dots and values (below a StackedBar). */
export function Legend({ items, className }: { items: { label: React.ReactNode; color: string; value?: React.ReactNode }[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-x-4 gap-y-1", className)}>
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1.5 text-caption text-textMuted">
          <span className="size-2 shrink-0 rounded-full" style={{ background: it.color }} />
          {it.label}
          {it.value != null && <span className="text-textSecondary tabular-nums">{it.value}</span>}
        </span>
      ))}
    </div>
  );
}

/** Line-chart legend: short strokes (Collected, Invoiced). */
export function LineLegend({ items, className }: { items: { label: React.ReactNode; color: string }[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}>
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-1.5 text-caption text-textSecondary">
          <span className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: it.color }} />
          {it.label}
        </li>
      ))}
    </ul>
  );
}
