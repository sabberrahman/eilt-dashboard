// Empty states for the contract record tabs: a small drawn picture, a title, one line and one action.
import { Plus, type LucideIcon } from "lucide-react";
import { cn } from "@/components/ui/cn";

const BAR = "block shrink-0 rounded-full bg-kbdBg dark:bg-white/12";
const BAR_SOFT = "block shrink-0 rounded-full bg-panelBg dark:bg-white/6";
const CARD = "rounded-xl border border-borderDark bg-card";

function Dot({ m, size }: { m: number; size: number }) {
  return <span className={cn("shrink-0 rounded-full", `mesh-g${m}`)} style={{ width: size, height: size }} />;
}

export function EmptyState({
  art,
  tag,
  title,
  text,
  action,
  actionIcon: Icon = Plus,
  onAction,
}: {
  art?: React.ReactNode;
  /** Black pill on the picture's top-right corner ("Draft"). */
  tag?: string;
  title: string;
  text: React.ReactNode;
  action?: string;
  actionIcon?: LucideIcon | null;
  onAction?: () => void;
}) {
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
      {art && (
        <div aria-hidden className="relative mb-6">
          {art}
          {tag && (
            <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">
              {tag}
            </span>
          )}
        </div>
      )}
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">{title}</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">{text}</p>
      {action && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onAction}
            className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
          >
            {Icon && <Icon className="size-4" />}
            {action}
          </button>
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
        <TicketRow m={m[0]} w="56%" />
        <TicketRow m={m[1]} w="48%" />
        <TicketRow m={m[2]} w="60%" />
      </div>
      <div className={cn(CARD, "absolute top-0 left-[34px] w-[210px] rotate-[-3deg] shadow-xl")}>
        <TicketRow m={m[3]} w="62%" end={<span className="size-1.5 shrink-0 rounded-full bg-blue-500" />} />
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

export function BoardsArt({ m }: { m: number }) {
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
      <svg className="absolute inset-0 overflow-visible">
        <path d="M150 76 C 180 76, 182 52, 204 52" fill="none" stroke="var(--ac-text-muted)" strokeWidth="1.5" />
        <path d="M204 52 l-6 -3.5 v7 z" fill="var(--ac-text-muted)" />
      </svg>
      <div className="absolute top-[30px] left-[206px] flex h-[44px] w-[56px] items-center justify-center rounded-full border border-borderDark bg-card shadow-sm">
        <Dot m={m} size={16} />
      </div>
      <Sticky className="top-[86px] left-[184px] h-[48px] w-[64px] rotate-[-5deg] shadow-lg" color="pink" />
    </div>
  );
}

function Pair({ a, b }: { a: string; b: string }) {
  return (
    <span className="flex items-center justify-between">
      <span className={BAR_SOFT} style={{ width: a, height: 5 }} />
      <span className={BAR_SOFT} style={{ width: b, height: 5 }} />
    </span>
  );
}

/** An invoice card with a payment card tucked under it. `paid` tints the status chip green. */
export function InvoicesArt({ paid }: { paid?: boolean }) {
  return (
    <div className="relative h-[150px] w-[270px]">
      <div className={cn(CARD, "absolute top-0 left-[40px] flex w-[170px] flex-col gap-2.5 p-3 shadow-lg")}>
        <div className="flex items-center gap-2">
          <span className="shrink-0 rounded-md mesh-g2" style={{ width: 18, height: 18 }} />
          <span className={BAR} style={{ width: "40%", height: 6 }} />
          <span className="ml-auto">
            <span
              className={cn(
                "block h-[14px] shrink-0 rounded-full border",
                paid ? "border-green-200 bg-green-50 dark:border-green-500/30 dark:bg-green-500/10" : "border-borderDark bg-panelBg dark:bg-white/6",
              )}
              style={{ width: 30 }}
            />
          </span>
        </div>
        <span className={BAR} style={{ width: "45%", height: 10 }} />
        <div className="flex flex-col gap-1.5 border-t border-borderDark pt-2">
          <Pair a="55%" b="18%" />
          <Pair a="48%" b="14%" />
          <Pair a="38%" b="16%" />
        </div>
        <span className="flex items-center justify-between border-t border-borderDark pt-2">
          <span className={BAR} style={{ width: "25%", height: 6 }} />
          <span className={BAR} style={{ width: "22%", height: 6 }} />
        </span>
      </div>
      <span className="absolute top-[86px] left-[170px] h-[50px] w-[80px] rotate-[-8deg] rounded-lg border border-white/40 shadow-xl mesh-g4">
        <span className="absolute top-2 left-2 h-2.5 w-3.5 rounded-[3px] bg-white/60" />
        <span className="absolute bottom-2 left-2 h-[4px] w-10 rounded-full bg-white/70" />
      </span>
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

export function TasksArt() {
  return (
    <div className="relative h-[140px] w-[270px]">
      <div className={cn(CARD, "absolute inset-x-0 top-0 flex flex-col divide-y divide-borderDark overflow-hidden shadow-lg")}>
        <TaskRow m={2} w="46%" done amber={false} />
        <TaskRow m={6} w="52%" />
        <TaskRow m={4} w="38%" />
      </div>
      <div className={cn(CARD, "absolute top-[100px] left-[40px] w-[200px] rotate-[-3deg] shadow-xl")}>
        <TaskRow m={3} w="50%" />
      </div>
    </div>
  );
}
