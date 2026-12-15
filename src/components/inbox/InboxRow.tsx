"use client";

// One notification row: icon + title, detail, record chip, unread dot, time. The whole row is a link.
import Link from "next/link";
import { AlarmClock, ArrowDownLeft, Clock3, Eye, FilePenLine, Hourglass, LifeBuoy, PenLine, Receipt, RefreshCw, SquareCheck, Star, Target, Timer, type LucideIcon } from "lucide-react";
import { MessageSquareReply } from "./icons";
import { cn } from "@/components/ui";
import type { InboxIcon, InboxItem } from "@/data/inbox";

const MUTED = "text-textMuted";
const AMBER = "text-amber-700 dark:text-amber-400";
const RED = "text-red-600 dark:text-red-400";
const GREEN = "text-green-600 dark:text-green-400";

const ICONS: Record<InboxIcon, [LucideIcon, string]> = {
  "life-buoy": [LifeBuoy, MUTED],
  timer: [Timer, AMBER],
  "alarm-clock": [AlarmClock, RED],
  "refresh-cw": [RefreshCw, AMBER],
  "check-square-2": [SquareCheck, MUTED],
  hourglass: [Hourglass, AMBER],
  "message-square-reply": [MessageSquareReply, MUTED],
  "clock-3": [Clock3, MUTED],
  "edit-3": [PenLine, MUTED],
  "arrow-down-left": [ArrowDownLeft, GREEN],
  star: [Star, MUTED],
  target: [Target, MUTED],
  eye: [Eye, MUTED],
};

const CHIP_ICONS = { receipt: Receipt, target: Target, contract: FilePenLine };

export function InboxRow({
  item,
  unread,
  onOpen,
  onRead,
}: {
  item: InboxItem;
  unread: boolean;
  onOpen: () => void;
  onRead: () => void;
}) {
  const [Icon, tone] = ICONS[item.icon];
  const ChipIcon = item.chip.icon ? CHIP_ICONS[item.chip.icon] : null;
  return (
    // The reference keeps the bottom border on the last row too (its last:border-b-0 never wins), so the
    // card ends in a double hairline; we match it.
    <li className="group border-b border-borderDark">
      <div
        role="link"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target === e.currentTarget) onOpen();
        }}
        className="crm-focus flex cursor-pointer flex-col gap-1 px-5 py-3 transition-colors hover:bg-panelBg/60 md:min-h-13 md:flex-row md:items-center md:gap-6 md:py-2.5"
      >
        <div className="flex min-w-0 items-center gap-3 md:w-[34%] md:shrink-0">
          <Icon className={cn("size-4 shrink-0", tone)} />
          <span className={cn("truncate text-label leading-5 transition-colors", unread ? "font-medium text-textPrimary" : "text-textSecondary")}>
            {item.title}
          </span>
        </div>
        <p className="min-w-0 flex-1 truncate pl-7 text-label leading-5 text-textMuted md:pl-0">{item.detail}</p>
        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <span className="hidden lg:inline-flex">
            <Link
              href={item.chip.href}
              title={item.chip.title}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg"
            >
              {ChipIcon ? (
                <ChipIcon className="size-3.5 shrink-0 text-textMuted" />
              ) : (
                <span className={`size-3.5 shrink-0 rounded-chip mesh-g${item.chip.mesh}`} />
              )}
              <span className="truncate">{item.chip.label}</span>
            </Link>
          </span>
          <button
            type="button"
            aria-label={unread ? "Mark as read" : undefined}
            title={unread ? "Mark as read" : undefined}
            aria-hidden={unread ? undefined : true}
            tabIndex={unread ? 0 : -1}
            onClick={(e) => {
              e.stopPropagation();
              onRead();
            }}
            className={cn(
              "flex size-4 items-center justify-center transition-[opacity,transform] duration-(--motion-base) ease-smooth",
              unread ? "opacity-100" : "pointer-events-none scale-50 opacity-0",
            )}
          >
            <span className="size-2 rounded-full bg-highlight" />
          </button>
          <span className="w-16 text-right text-caption text-textMuted tabular-nums">{item.time}</span>
        </div>
      </div>
    </li>
  );
}
