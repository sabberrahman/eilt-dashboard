"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/components/ui";
import type { Meeting, MeetingColor } from "@/data/meetings";
import { TODAY, addMonths, dayNum, month, monthGrid, sameMonth, year } from "./time";

export const PLATFORMS = ["Google Meet", "Zoom", "Microsoft Teams"] as const;
export type Platform = (typeof PLATFORMS)[number];

/** Each video app has its own colour on the calendar. */
export const PLATFORM_COLOR: Record<Platform, MeetingColor> = { "Google Meet": "emerald", Zoom: "blue", "Microsoft Teams": "violet" };

export const DOT: Record<MeetingColor, string> = { emerald: "bg-emerald-500", blue: "bg-blue-500", violet: "bg-violet-500" };
export const EVENT: Record<MeetingColor, string> = {
  emerald: "border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-500/12 dark:text-emerald-100",
  blue: "border-blue-500 bg-blue-50 text-blue-950 dark:bg-blue-500/12 dark:text-blue-100",
  violet: "border-violet-500 bg-violet-50 text-violet-950 dark:bg-violet-500/12 dark:text-violet-100",
};

// Third-party app logos are letter tiles in their brand colour.
const TILE: Record<Platform, { letter: string; color: string }> = {
  "Google Meet": { letter: "M", color: "#00897B" },
  Zoom: { letter: "Z", color: "#2D8CFF" },
  "Microsoft Teams": { letter: "T", color: "#5B5FC7" },
};

export function PlatformTile({ platform, size = "md" }: { platform: Platform; size?: "sm" | "md" }) {
  const t = TILE[platform];
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center border border-borderDark bg-white dark:bg-card",
        size === "md" ? "size-9 rounded-md p-[5px]" : "size-6 rounded-chip p-[3px]",
      )}
    >
      <span
        className={cn("flex size-full items-center justify-center rounded-[3px] font-medium text-white", size === "md" ? "text-caption" : "text-[9px] leading-none")}
        style={{ background: t.color }}
      >
        {t.letter}
      </span>
    </span>
  );
}

export function meetingLink(platform: Platform, n: number) {
  if (platform === "Zoom") return `zoom.us/j/8000${String(900000 + n * 7919).slice(0, 6)}`;
  if (platform === "Microsoft Teams") return `teams.microsoft.com/l/meetup-join/mt-${n}`;
  return `meet.google.com/mt${n}-acc-ord`;
}

const DAY_BTN = "relative mx-auto flex size-8 items-center justify-center rounded-full text-caption tabular-nums transition-colors";

/** The small month calendar used in the aside and on the "When?" step. */
export function MiniCalendar({
  shown,
  onShown,
  selected,
  onSelect,
  hasMeetings,
}: {
  shown: string;
  onShown: (d: string) => void;
  selected: string;
  onSelect: (d: string) => void;
  hasMeetings?: (d: string) => boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-label font-medium text-textPrimary">
          {month(shown)} {year(shown)}
        </span>
        <span className="flex">
          <button type="button" aria-label="Previous month" onClick={() => onShown(addMonths(shown, -1))} className="flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" aria-label="Next month" onClick={() => onShown(addMonths(shown, 1))} className="flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
            <ChevronRight className="size-4" />
          </button>
        </span>
      </div>
      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="pb-1 text-micro text-textMuted">
            {d}
          </span>
        ))}
        {monthGrid(shown).map((d) => {
          const on = d === selected;
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              aria-label={d}
              onClick={() => onSelect(d)}
              className={cn(
                DAY_BTN,
                on
                  ? "bg-brand text-brandFg"
                  : !sameMonth(d, shown)
                    ? "text-textMuted/60 hover:bg-panelBg"
                    : d === TODAY
                      ? "font-medium text-red-500 hover:bg-panelBg"
                      : "text-textPrimary hover:bg-panelBg",
              )}
            >
              {dayNum(d)}
              {!on && hasMeetings?.(d) && <span className="absolute bottom-1 size-1 rounded-full bg-textMuted" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const firstName = (n: string) => n.split(" ")[0];
export const isTeam = (p: Meeting["people"][number]) => p.role === "Your team";
