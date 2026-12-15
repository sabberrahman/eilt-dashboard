// Empty states for the customer record tabs: a small drawn illustration, a title, a line and one action.
import { Plus, type LucideIcon } from "lucide-react";
import { cn } from "@/components/ui";
import { MESH } from "../tones";

const BAR = "block shrink-0 rounded-full bg-kbdBg dark:bg-white/12";
const BAR_SOFT = "block shrink-0 rounded-full bg-panelBg dark:bg-white/6";
const CARD = "rounded-xl border border-borderDark bg-card";

function Dot({ m, size }: { m: number; size: number }) {
  return <span className={cn("shrink-0 rounded-full", MESH[m])} style={{ width: size, height: size }} />;
}

export function EmptyState({
  art,
  title,
  text,
  action,
  actionIcon: Icon = Plus,
  onAction,
  extra,
}: {
  art: React.ReactNode;
  title: string;
  text: React.ReactNode;
  action?: string;
  actionIcon?: LucideIcon | null;
  onAction?: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
      <div className="relative mb-6">{art}</div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">{title}</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">{text}</p>
      {(action || extra) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {action && (
            <button
              type="button"
              onClick={onAction}
              className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
            >
              {Icon && <Icon className="size-4" />}
              {action}
            </button>
          )}
          {extra}
        </div>
      )}
    </div>
  );
}

function TicketRow({ m, w, end }: { m: number; w: string; end?: React.ReactNode }) {
  return (
    <div className="flex h-[40px] items-center gap-2.5 px-3">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-panelBg dark:bg-white/6">
        <Dot m={m} size={10} />
      </span>
      <span className="flex flex-1 flex-col gap-1.5">
        <span className={BAR} style={{ width: w, height: 6 }} />
        <span className={BAR_SOFT} style={{ width: "40%", height: 5 }} />
      </span>
      {end ?? <span className={BAR_SOFT} style={{ width: 18, height: 5 }} />}
    </div>
  );
}

export function TicketsArt({ m }: { m: number[] }) {
  return (
    <div className="relative h-[150px] w-[270px]">
      <div className={cn(CARD, "absolute inset-x-0 top-[18px] flex flex-col divide-y divide-borderDark overflow-hidden shadow-lg")}>
        <TicketRow m={m[0] ?? 6} w="56%" />
        <TicketRow m={m[1] ?? 4} w="48%" />
        <TicketRow m={m[2] ?? 5} w="60%" />
      </div>
      <div className={cn(CARD, "absolute top-0 left-[34px] w-[210px] rotate-[-3deg] shadow-xl")}>
        <TicketRow m={m[3] ?? 2} w="62%" end={<span className="size-1.5 shrink-0 rounded-full bg-blue-500" />} />
      </div>
    </div>
  );
}

const CHECK_PATH = "M2 5.2 4.2 7.4 8 3";

function TaskRow({ m, w, done, amber = true }: { m: number; w: string; done?: boolean; amber?: boolean }) {
  return (
    <div className="flex h-[36px] items-center gap-2.5 px-3">
      {done ? (
        <span className="flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border border-brand bg-brand">
          <svg viewBox="0 0 10 10" fill="none" className="size-2.5 text-brandFg">
            <path d={CHECK_PATH} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : (
        <span className="flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border border-borderDark bg-card" />
      )}
      <span className={cn(BAR, done && "opacity-50")} style={{ width: w, height: 6 }} />
      <span className="ml-auto flex items-center gap-2">
        <span
          className={cn(
            "block h-[14px] shrink-0 rounded-full border",
            amber ? "border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10" : "border-borderDark bg-panelBg dark:bg-white/6",
          )}
          style={{ width: 28 }}
        />
        <Dot m={m} size={14} />
      </span>
    </div>
  );
}

export function TasksArt({ m }: { m: number[] }) {
  return (
    <div className="relative h-[140px] w-[270px]">
      <div className={cn(CARD, "absolute inset-x-0 top-0 flex flex-col divide-y divide-borderDark overflow-hidden shadow-lg")}>
        <TaskRow m={m[0] ?? 2} w="46%" done amber={false} />
        <TaskRow m={m[1] ?? 6} w="52%" />
        <TaskRow m={m[2] ?? 4} w="38%" />
      </div>
      <div className={cn(CARD, "absolute top-[100px] left-[40px] w-[200px] rotate-[-3deg] shadow-xl")}>
        <TaskRow m={m[3] ?? 3} w="50%" />
      </div>
    </div>
  );
}

function Sticky({ className, color }: { className: string; color: string }) {
  return (
    <div className={cn("absolute flex flex-col gap-1.5 rounded-[3px] p-2", className)} style={{ background: `var(--sticky-${color})` }}>
      <span className="block h-[4px] w-[70%] rounded-full bg-black/15" />
      <span className="block h-[4px] w-[50%] rounded-full bg-black/10" />
    </div>
  );
}

export function BoardsArt({ m }: { m: number[] }) {
  return (
    <div className="relative h-[150px] w-[280px]">
      <div className={cn(CARD, "absolute inset-0 bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)] [background-size:12px_12px]")} />
      <div className={cn(CARD, "absolute top-[30px] left-[22px] h-[92px] w-[128px] shadow-xs")}>
        <span className="absolute -top-[14px] left-1">
          <span className={BAR} style={{ width: 44, height: 5 }} />
        </span>
      </div>
      <Sticky className="top-[44px] left-[34px] h-[52px] w-[56px] shadow-sm" color="yellow" />
      <Sticky className="top-[56px] left-[86px] h-[52px] w-[56px] rotate-[4deg] shadow-sm" color="blue" />
      <svg className="absolute inset-0 overflow-visible" aria-hidden>
        <path d="M150 76 C 180 76, 182 52, 204 52" fill="none" stroke="var(--ac-text-muted)" strokeWidth="1.5" />
        <path d="M204 52 l-6 -3.5 v7 z" fill="var(--ac-text-muted)" />
      </svg>
      <div className="absolute top-[30px] left-[206px] flex h-[44px] w-[56px] items-center justify-center rounded-full border border-borderDark bg-card shadow-sm">
        <Dot m={m[0] ?? 4} size={16} />
      </div>
      <Sticky className="top-[86px] left-[184px] h-[48px] w-[64px] rotate-[-5deg] shadow-lg" color="pink" />
    </div>
  );
}

export function EmailsArt({ m }: { m: number[] }) {
  return (
    <div className={cn(CARD, "flex w-[270px] flex-col gap-2.5 p-3 shadow-lg")}>
      <div className="flex items-end gap-2">
        <Dot m={m[0] ?? 6} size={18} />
        <span className="flex flex-col gap-1.5 rounded-2xl rounded-bl-md bg-panelBg px-3 py-2.5 dark:bg-white/6">
          <span className={BAR} style={{ width: 120, height: 6 }} />
          <span className={BAR} style={{ width: 80, height: 6 }} />
        </span>
      </div>
      <div className="flex justify-end">
        <span className="flex flex-col items-end gap-1.5 rounded-2xl rounded-br-md bg-brand px-3 py-2.5">
          <span className="h-[6px] w-[100px] rounded-full bg-appBg/35" />
          <span className="h-[6px] w-[64px] rounded-full bg-appBg/35" />
        </span>
      </div>
      <div className="flex items-end gap-2">
        <Dot m={m[1] ?? m[0] ?? 6} size={18} />
        <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-panelBg px-3 py-2.5 dark:bg-white/6">
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/70" />
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/50" />
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/30" />
        </span>
      </div>
    </div>
  );
}

export const SIGNATURE = "M2 10c4-7 7-7 8-2s3 5 6-1 5-5 6 0 4 4 7-2 4-3 6 1 3 2 5-1";

export function QuotesArt({ m }: { m: number[] }) {
  return (
    <div className="relative h-[150px] w-[260px]">
      <div className={cn(CARD, "absolute top-2 left-[78px] h-[132px] w-[118px] rotate-[6deg] opacity-60")} />
      <div className={cn(CARD, "absolute top-0 left-[62px] flex h-[140px] w-[128px] flex-col gap-2 p-3 shadow-lg")}>
        <div className="flex items-center justify-between">
          <span className={cn("shrink-0 rounded-md", MESH[m[0] ?? 3])} style={{ width: 18, height: 18 }} />
          <span className="block h-[14px] shrink-0 rounded-full border border-borderDark bg-panelBg dark:bg-white/6" style={{ width: 30 }} />
        </div>
        <span className={BAR} style={{ width: "75%", height: 7 }} />
        <span className={BAR_SOFT} style={{ width: "90%", height: 5 }} />
        <span className={BAR_SOFT} style={{ width: "84%", height: 5 }} />
        <span className={BAR_SOFT} style={{ width: "60%", height: 5 }} />
        <div className="mt-auto flex flex-col gap-1">
          <svg viewBox="0 0 60 14" fill="none" className="h-3.5 w-[60px] text-textSecondary" aria-hidden>
            <path d={SIGNATURE} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span className="h-px w-full border-t border-dashed border-borderDark" />
        </div>
      </div>
    </div>
  );
}

export { BAR, BAR_SOFT, CARD, Dot };
