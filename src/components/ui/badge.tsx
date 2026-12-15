// Pills, chips, counts and keys. Class strings are transcribed from the reference trees.
import { Lock, X, type LucideIcon } from "lucide-react";
import { cn } from "./cn";

/* ── Tone palettes ─────────────────────────────────────────────── */

// Soft tint, no visible border (Network strength, Invoices status).
export const SOFT_TONES = {
  emerald: { body: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500" },
  sky: { body: "bg-sky-500/10 text-sky-700 dark:text-sky-300", dot: "bg-sky-500" },
  amber: { body: "bg-amber-500/10 text-amber-700 dark:text-amber-300", dot: "bg-amber-500" },
  violet: { body: "bg-violet-500/10 text-violet-700 dark:text-violet-300", dot: "bg-violet-500" },
  red: { body: "bg-red-500/10 text-red-700 dark:text-red-300", dot: "bg-red-500" },
  neutral: { body: "bg-panelBg text-textMuted", dot: "bg-textMuted" },
} as const;
export type SoftTone = keyof typeof SOFT_TONES;

// Tinted fill with a matching border (lead stages, quote and ticket status, chips).
export const TINT_TONES = {
  green: {
    body: "bg-green-50 border-green-200 text-green-600 dark:bg-green-500/10 dark:border-green-500/30 dark:text-green-400",
    dot: "bg-green-500",
  },
  blue: {
    body: "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  violet: {
    body: "bg-violet-50 border-violet-200 text-violet-600 dark:bg-violet-500/10 dark:border-violet-500/30 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  amber: {
    body: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  orange: {
    body: "bg-orange-50 border-orange-200 text-orange-600 dark:bg-orange-500/10 dark:border-orange-500/30 dark:text-orange-400",
    dot: "bg-orange-500",
  },
  red: {
    body: "bg-red-50 border-red-200 text-red-600 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-400",
    dot: "bg-red-500",
  },
  neutral: { body: "bg-panelBg border-borderDark text-textMuted", dot: "bg-textMuted" },
} as const;
export type TintTone = keyof typeof TINT_TONES;

// Customer tags: panel fill with a coloured border (Customers table, Tags settings).
export const TAG_TONES = {
  blue: { body: "border-blue-300 text-blue-600 dark:border-blue-500/40 dark:text-blue-400", dot: "bg-blue-500" },
  green: { body: "border-green-300 text-green-600 dark:border-green-500/40 dark:text-green-400", dot: "bg-green-500" },
  red: { body: "border-red-300 text-red-500 dark:border-red-500/40 dark:text-red-400", dot: "bg-red-500" },
  orange: { body: "border-orange-300 text-orange-500 dark:border-orange-500/40 dark:text-orange-400", dot: "bg-orange-500" },
  pink: { body: "border-pink-300 text-pink-500 dark:border-pink-500/40 dark:text-pink-400", dot: "bg-pink-500" },
} as const;
export type TagTone = keyof typeof TAG_TONES;

/* ── Pills (h-5, rounded-full) ─────────────────────────────────── */

type PillBase = { children: React.ReactNode; className?: string; dot?: boolean; dense?: boolean };

/** Soft status pill with a dot: Strong, Good, Weak, Cold, Upcoming, Overdue, Paid. */
export function StatusPill({ tone, children, className, dot = true, dense }: PillBase & { tone: SoftTone }) {
  const t = SOFT_TONES[tone];
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full border border-transparent px-2 text-caption whitespace-nowrap",
        dense ? "gap-1" : "gap-1.5",
        t.body,
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 shrink-0 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}

/** Bordered tint pill with a dot: lead stages, quote, ticket and invoice status. */
export function StagePill({
  tone,
  children,
  className,
  dot = true,
  dense,
  animate,
}: PillBase & { tone: TintTone; animate?: boolean }) {
  const t = TINT_TONES[tone];
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full border px-2 text-caption whitespace-nowrap",
        dense ? "gap-1" : "gap-1.5",
        animate && "transition-colors duration-(--motion-base)",
        t.body,
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 shrink-0 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}

/** Micro pill, no dot: Paid, Open, Scale, "$24,480 overdue". `tone="plain"` is the grey outline. */
export function MicroPill({ tone, children, className }: { tone: TintTone | "plain"; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "flex h-5 shrink-0 items-center rounded-full border px-2 text-micro leading-none whitespace-nowrap",
        tone === "plain" ? "border-borderDark text-textMuted" : TINT_TONES[tone].body,
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Grey outline pill: relationship roles (Champion, Decision maker). */
export function OutlinePill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full border border-borderDark px-2 text-caption whitespace-nowrap text-textSecondary",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Small outline tag on app cards (Essential, Workspace). */
export function TagPill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "box-border flex h-4.5 shrink-0 items-center rounded-full border border-borderDark bg-appBg px-2 text-micro leading-none text-textSecondary",
        className,
      )}
    >
      {children}
    </span>
  );
}

export const PRIORITY_TONES = {
  high: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
  medium: "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300",
  low: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
} as const;
export type Priority = keyof typeof PRIORITY_TONES;

/** Task priority (High, Medium, Low). Task cards add `ml-auto`. */
export function PriorityPill({ priority, children, className }: { priority: Priority; children?: React.ReactNode; className?: string }) {
  return (
    <span className={cn("flex h-6 shrink-0 items-center rounded-full px-2.5 text-caption", PRIORITY_TONES[priority], className)}>
      {children ?? priority[0].toUpperCase() + priority.slice(1)}
    </span>
  );
}

/** Removable token: ticket tags (`size="sm"`) and settings reasons (`size="md"`). */
export function RemovableTag({
  children,
  onRemove,
  size = "sm",
  className,
}: {
  children: React.ReactNode;
  onRemove?: () => void;
  size?: "sm" | "md";
  className?: string;
}) {
  const label = typeof children === "string" ? `Remove ${children}` : "Remove";
  if (size === "md")
    return (
      <span className={cn("flex h-7 items-center gap-1 rounded-full border border-borderDark bg-appBg pr-1 pl-3 text-label text-textPrimary", className)}>
        {children}
        <button
          type="button"
          aria-label={label}
          onClick={onRemove}
          className="flex size-5 items-center justify-center rounded-full text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary disabled:opacity-40"
        >
          <X className="size-3" />
        </button>
      </span>
    );
  return (
    <span className={cn("group flex h-6 animate-fade-in items-center gap-1 rounded-full border border-borderDark pr-1 pl-2 text-caption text-textSecondary", className)}>
      {children}
      <button
        type="button"
        aria-label={label}
        onClick={onRemove}
        className="flex size-4 items-center justify-center rounded-full text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
      >
        <X className="size-3" />
      </button>
    </span>
  );
}

/* ── Chips (h-4.25, rounded-chip) ──────────────────────────────── */

/** Tiny status chip: Succeeded, Active, Expiring, Awaiting signature, Quiet 9 d. */
export function Chip({
  tone,
  children,
  dot,
  icon: Icon,
  className,
}: {
  tone: TintTone;
  children: React.ReactNode;
  dot?: boolean;
  icon?: LucideIcon;
  className?: string;
}) {
  const t = TINT_TONES[tone];
  return (
    <span
      className={cn(
        "inline-flex h-4.25 shrink-0 items-center rounded-chip border px-1.5 text-micro leading-none whitespace-nowrap",
        (dot || Icon) && "gap-1",
        t.body,
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 rounded-full", t.dot)} />}
      {Icon && <Icon className="size-2.5" />}
      {children}
    </span>
  );
}

/** Customer tag chip (B2B, Enterprise, Pre-seed). `size="md"` is the 20px row in Tags settings. */
export function TagChip({ tone, children, size = "sm", className }: { tone: TagTone; children: React.ReactNode; size?: "sm" | "md"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-chip border bg-panelBg px-1.5 text-micro",
        size === "sm" ? "h-4.25 leading-none" : "h-5",
        TAG_TONES[tone].body,
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Tag colour dot (Tags settings). */
export function TagDot({ tone, className }: { tone: TagTone; className?: string }) {
  return <span className={cn("size-3 rounded-full", TAG_TONES[tone].dot, className)} />;
}

/** Grey label chip beside a company name (Upsell). */
export function LabelChip({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("shrink-0 rounded-chip border border-borderDark px-1.5 text-micro leading-4 text-textMuted", className)}>{children}</span>;
}

/** Plan gate badge beside a settings section title (Enterprise + lock). */
export function PlanBadge({ children = "Enterprise", className }: { children?: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-md bg-violet-50 px-1.5 text-caption font-normal text-violet-600 dark:bg-violet-500/10 dark:text-violet-300",
        className,
      )}
    >
      <Lock className="size-3" />
      {children}
    </span>
  );
}

/* ── Counts, dots, keys ────────────────────────────────────────── */

/** Round count bubble (sidebar inbox counts). */
export function CountBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "flex h-4 min-w-4 items-center justify-center rounded-full bg-kbdBg px-1 text-micro leading-none font-medium text-textSecondary tabular-nums",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Plain muted count after a tab label. Carries data-count so detail tabs keep it at 12px. */
export function Count({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span data-count="" className={cn("text-caption text-textMuted tabular-nums", className)}>
      {children}
    </span>
  );
}

/** Unread marker. */
export function UnreadDot({ className }: { className?: string }) {
  return <span className={cn("size-2 rounded-full bg-highlight", className)} />;
}

/** Status dot on its own (size-1.5 by default). */
export function Dot({ className = "size-1.5 shrink-0 rounded-full bg-green-500" }: { className?: string }) {
  return <span className={className} />;
}

/**
 * Keyboard key.
 * - `filled`: 16px grey square (sidebar ⌘ K)
 * - `outline`: 16px bordered square (the / key)
 * - `inline`: 20px tall bordered key inside text (Tab)
 */
export function Kbd({ children, variant = "filled", className }: { children: React.ReactNode; variant?: "filled" | "outline" | "inline"; className?: string }) {
  const cls =
    variant === "filled"
      ? "box-border flex size-4 items-center justify-center rounded font-sans text-micro leading-none font-medium text-textMuted bg-kbdBg"
      : variant === "outline"
        ? "flex size-4 items-center justify-center rounded border border-borderDark font-sans text-micro text-textMuted"
        : "inline-flex h-5 items-center rounded border border-borderDark px-1 align-middle font-sans text-micro text-textMuted";
  return <kbd className={cn(cls, className)}>{children}</kbd>;
}

export function KbdGroup({ keys, className }: { keys: string[]; className?: string }) {
  return (
    <span className={cn("flex shrink-0 flex-row items-center gap-0.5", className)}>
      {keys.map((k) => (
        <Kbd key={k}>{k}</Kbd>
      ))}
    </span>
  );
}
