"use client";

import { cn } from "@/components/ui";
import type { MeetingState } from "./MeetingDrawer";
import { DOT } from "./parts";
import { TODAY, clockShort, dayNum, monthGrid, sameMonth, toMin } from "./time";

export function MonthGrid({ shown, meetings, onDay, onOpen }: { shown: string; meetings: MeetingState[]; onDay: (d: string) => void; onOpen: (id: string) => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid shrink-0 grid-cols-7 border-b border-borderDark">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d} className="border-l border-borderDark py-2 text-center text-caption text-textMuted first:border-l-0">
            {d}
          </span>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6">
        {monthGrid(shown).map((d, i) => {
          const inMonth = sameMonth(d, shown);
          return (
            <div key={d} className={cn("flex min-h-0 flex-col gap-1 overflow-hidden border-b border-borderDark p-1.5", i % 7 ? "border-l" : "border-l-0", !inMonth && "bg-panelBg/40")}>
              <button
                type="button"
                onClick={() => onDay(d)}
                className={cn(
                  "flex size-6 items-center justify-center self-start rounded-full text-caption tabular-nums transition-colors",
                  d === TODAY ? "bg-red-500 font-medium text-white" : inMonth ? "text-textPrimary hover:bg-panelBg" : "text-textMuted hover:bg-panelBg",
                )}
              >
                {dayNum(d)}
              </button>
              {meetings
                .filter((m) => m.date === d)
                .sort((a, b) => toMin(a.start) - toMin(b.start))
                .map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpen(m.id)}
                    className="flex min-w-0 animate-fade items-center gap-1.5 rounded-md px-1.5 py-0.5 text-left text-micro transition-colors hover:bg-panelBg"
                  >
                    <span className={cn("size-1.5 shrink-0 rounded-full", DOT[m.color])} />
                    <span className="shrink-0 text-textMuted tabular-nums">{clockShort(toMin(m.start))}</span>
                    <span className="truncate text-textPrimary">{m.title}</span>
                  </button>
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
