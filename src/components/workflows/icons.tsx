// Icon lookup and the small tiles that carry a workflow block's icon.
import {
  Bell,
  BellRing,
  Bot,
  CalendarClock,
  CalendarDays,
  CircleStop,
  Clock,
  FilePenLine,
  FilePlusCorner,
  Flame,
  Funnel,
  GitBranch,
  Hourglass,
  LifeBuoy,
  ListFilter,
  Mail,
  MessageSquare,
  NotebookPen,
  PencilLine,
  PenLine,
  ReceiptText,
  Search,
  Send,
  Snowflake,
  Sparkles,
  SquareCheck,
  SquarePen,
  SquareText,
  Star,
  Tags,
  Target,
  TextSearch,
  Timer,
  TimerReset,
  UserRoundCheck,
  WandSparkles,
  Webhook,
  ArrowRightLeft,
  Eye,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui";
import type { WfTone } from "@/data/workflows";

export const ICONS: Record<string, LucideIcon> = {
  bell: Bell,
  "bell-ring": BellRing,
  bot: Bot,
  "calendar-clock": CalendarClock,
  "calendar-days": CalendarDays,
  "circle-stop": CircleStop,
  clock: Clock,
  "file-pen-line": FilePenLine,
  "file-plus-corner": FilePlusCorner,
  flame: Flame,
  funnel: Funnel,
  "git-branch": GitBranch,
  hourglass: Hourglass,
  "life-buoy": LifeBuoy,
  "list-filter": ListFilter,
  mail: Mail,
  "message-square": MessageSquare,
  "notebook-pen": NotebookPen,
  "pencil-line": PencilLine,
  "pen-line": PenLine,
  "receipt-text": ReceiptText,
  search: Search,
  send: Send,
  snowflake: Snowflake,
  sparkles: Sparkles,
  "square-check": SquareCheck,
  "square-pen": SquarePen,
  "square-text": SquareText,
  star: Star,
  tags: Tags,
  target: Target,
  "text-search": TextSearch,
  timer: Timer,
  "timer-reset": TimerReset,
  "user-round-check": UserRoundCheck,
  "wand-sparkles": WandSparkles,
  webhook: Webhook,
  "arrow-right-left": ArrowRightLeft,
  eye: Eye,
};

export function WfIcon({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? Sparkles;
  return <I className={className} />;
}

/** Slack's mark, drawn as our own lettered tile (we never ship third-party logos). */
export function SlackMark({ className = "size-full" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("flex items-center justify-center rounded-[3px] text-[9px] leading-none font-medium text-white", className)}
      style={{ background: "#4a154b" }}
    >
      S
    </span>
  );
}

const TINT: Record<string, string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  sky: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
  emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
  violet: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
};

const WHITE_CHIP = "flex shrink-0 items-center justify-center size-6 rounded-chip border border-borderDark bg-white text-textPrimary dark:bg-card";
const APP_CHIP = "flex shrink-0 items-center justify-center size-6 rounded-chip border border-borderDark bg-white dark:bg-card p-[3px]";

/**
 * Tinted tile (checklist, templates, block library, panel header). `lg` is the 28px panel-header size;
 * white and app tiles stay 24px chips at every size, as in the reference.
 */
export function ToneTile({ tone, icon, lg }: { tone: WfTone; icon: string; lg?: boolean }) {
  if (tone === "slack")
    return (
      <span className={APP_CHIP}>
        <SlackMark />
      </span>
    );
  if (tone === "white")
    return (
      <span className={WHITE_CHIP}>
        <WfIcon name={icon} className="size-3.5" />
      </span>
    );
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-md", lg ? "size-7" : "size-6", TINT[tone])}>
      <WfIcon name={icon} className={lg ? "size-4" : "size-3.5"} />
    </span>
  );
}

/** Neutral chip: the icon inside a canvas block and in the list's Steps column. */
export function StepChip({ tone, icon, variant }: { tone: WfTone; icon: string; variant: "canvas" | "list" }) {
  if (tone === "slack")
    return (
      <span className={APP_CHIP}>
        <SlackMark />
      </span>
    );
  if (tone === "white")
    return (
      <span className={WHITE_CHIP}>
        <WfIcon name={icon} className="size-3.5" />
      </span>
    );
  return (
    <span
      className={cn(
        "flex size-6 items-center justify-center border border-borderDark bg-appBg",
        variant === "canvas" ? "shrink-0 rounded-md" : "rounded-chip",
      )}
    >
      <WfIcon name={icon} className="size-3.5 text-textSecondary" />
    </span>
  );
}

/** Tone of a list chip, from its icon (list rows only carry the icon). */
export function chipTone(icon: string): WfTone {
  if (icon === "slack") return "slack";
  if (icon === "mail" || icon === "webhook") return "white";
  return "sky";
}
