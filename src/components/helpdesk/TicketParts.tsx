// Small ticket pieces shared by the Helpdesk table, board and ticket page.
import { StagePill, type TintTone } from "@/components/ui/badge";
import { avatarBg } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import type { Ticket } from "@/data/helpdesk-types";

export const STATUS_TONE: Record<string, TintTone> = { New: "blue", Open: "violet", Pending: "amber", "On hold": "orange", Solved: "green", Closed: "neutral" };
export const PRIORITY_DOT: Record<string, string> = { Urgent: "bg-red-500", High: "bg-orange-500", Normal: "bg-blue-500", Low: "bg-textMuted" };

export const avatarStyle = (n: number | null | undefined) => (n ? avatarBg(n) : {});

/** Priority dot in its caption wrapper (Ticket column). */
export function PriorityDot({ priority }: { priority: string }) {
  return (
    <span title={`${priority} priority`} className="inline-flex shrink-0 items-center gap-1.5 text-caption">
      <span className={cn("size-2 shrink-0 rounded-full transition-colors duration-(--motion-base)", PRIORITY_DOT[priority])} />
    </span>
  );
}

/** Priority dot + word (Priority column, ticket cards). */
export function PriorityText({ priority }: { priority: string }) {
  return (
    <span title={`${priority} priority`} className="inline-flex shrink-0 items-center gap-1.5 text-caption">
      <span className={cn("size-2 shrink-0 rounded-full transition-colors duration-(--motion-base)", PRIORITY_DOT[priority])} />
      <span className="text-textSecondary">{priority}</span>
    </span>
  );
}

export function TicketStatus({ status, title, className }: { status: string; title?: string; className?: string }) {
  return (
    <span title={title} className={cn("inline-flex", className)}>
      <StagePill tone={STATUS_TONE[status] ?? "neutral"} animate>
        {status}
      </StagePill>
    </span>
  );
}

const TARGET_TONE = { red: "text-red-600 dark:text-red-400", amber: "text-amber-600 dark:text-amber-400", muted: "text-textMuted" };

export function TargetText({ target, className }: { target: Ticket["target"]; className?: string }) {
  if (target.tone === "none") return <span className={cn("text-caption text-textMuted", className)}>{target.text}</span>;
  return (
    <span
      title={target.title}
      className={cn("inline-flex shrink-0 items-center gap-1.5 text-caption whitespace-nowrap tabular-nums transition-colors duration-(--motion-base)", TARGET_TONE[target.tone], className)}
    >
      {target.text}
    </span>
  );
}
