// Small pieces shared by the Leads list, board, forecast and record page.
import { Moon, Search, type LucideIcon } from "lucide-react";
import { StagePill, cn, type TintTone } from "@/components/ui";
import type { LeadStage } from "@/data/leads";

export const STAGE_TONE: Record<LeadStage, TintTone> = {
  New: "neutral",
  Qualified: "blue",
  Proposal: "violet",
  Negotiation: "amber",
  Won: "green",
  Lost: "red",
};

export function LeadStagePill({ stage, className }: { stage: LeadStage; className?: string }) {
  return (
    <StagePill tone={STAGE_TONE[stage]} className={className}>
      {stage}
    </StagePill>
  );
}

/** Amber "Quiet 15d" chip for leads with no activity for a while. */
export function QuietChip({ days }: { days: number }) {
  return (
    <span
      title={`No activity for ${days} days`}
      className="inline-flex h-4.25 shrink-0 items-center gap-1 rounded-chip border border-amber-200 bg-amber-50 px-1.5 text-micro leading-none text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
    >
      <Moon className="size-2.5" />
      Quiet {days}d
    </span>
  );
}

/** Grey "Upsell" / "Main" chip. */
export function SmallChip({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("shrink-0 rounded-chip border border-borderDark px-1.5 text-micro leading-4 text-textMuted", className)}>{children}</span>;
}

export const STAGE_DOT: Record<LeadStage, string> = {
  New: "bg-textMuted",
  Qualified: "bg-blue-500",
  Proposal: "bg-violet-500",
  Negotiation: "bg-amber-500",
  Won: "bg-green-500",
  Lost: "bg-red-500",
};

/** The search box centred in the top bar (Search leads ⌘ F). */
export function HeaderSearch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="hidden min-w-40 flex-1 justify-center px-3 md:flex xl:pointer-events-none xl:absolute xl:inset-0 xl:items-center xl:px-0">
      <label className="flex h-control w-full max-w-[420px] min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-sidebarBg px-2 transition-colors focus-within:border-textMuted xl:pointer-events-auto xl:w-[min(420px,34%)]">
        <Search className="size-3.5 shrink-0 text-textMuted" />
        <input
          aria-label={label}
          placeholder={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
        />
        <span className="hidden shrink-0 items-center gap-0.5 sm:flex">
          <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">⌘</span>
          <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">F</span>
        </span>
      </label>
    </div>
  );
}

/** Ghost toolbar action (Edit View, Export). */
export function ToolButton({
  icon: Icon,
  children,
  className,
  ...rest
}: { icon: LucideIcon; children: React.ReactNode; className?: string } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button
      type="button"
      className={cn(
        "h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg",
        className ?? "flex",
      )}
      {...rest}
    >
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{children}</span>
    </button>
  );
}

/** Probability: 4px bar and "25%". */
export function ProbabilityCell({ value }: { value: number }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className="h-1 w-12 shrink-0 overflow-hidden rounded-full bg-kbdBg">
        <span className="block h-full rounded-full" style={{ width: `${value}%`, background: "var(--series-1)" }} />
      </span>
      <span className="text-label text-textPrimary tabular-nums">{value}%</span>
    </span>
  );
}

export const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
