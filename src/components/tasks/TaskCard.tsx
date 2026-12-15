"use client";

// One task as a card (Cards view and Kanban) and as a row (Table view).
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Check, EllipsisVertical, FilePenLine, Receipt } from "lucide-react";
import { TaskCheckbox } from "@/components/ui/form";
import { PriorityPill } from "@/components/ui/badge";
import { EntityChip } from "@/components/ui/entity";
import { avatarBg } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { ownerName, type Task } from "@/data/tasks";
import { dueText, dueTone, priorityOf } from "./logic";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";

export type TaskActions = {
  toggle: (id: string) => void;
  move: (id: string, due: number) => void;
};

function checkLabel(t: Task) {
  return `Mark "${t.title}" ${t.done ? "not done" : "done"}`;
}

const TITLE = "transition-colors duration-(--motion-base)";
const TITLE_DONE = "text-textMuted line-through decoration-textMuted/60";

export function TaskCard({ task: t, actions, leaving }: { task: Task; actions: TaskActions; leaving?: boolean }) {
  return (
    <li
      data-flip-id={t.id}
      className={cn(
        "flex flex-col gap-3.5 rounded-xl border border-borderDark bg-card p-4 shadow-xs transition-[opacity,border-color,box-shadow] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-sm",
        leaving && "opacity-50",
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="pt-0.5" onPointerDown={(e) => e.stopPropagation()}>
          <TaskCheckbox checked={!!t.done} onChange={() => actions.toggle(t.id)} label={checkLabel(t)} />
        </span>
        <span className={cn("line-clamp-2 min-w-0 flex-1 text-body leading-5 font-medium", TITLE, t.done ? TITLE_DONE : "text-textPrimary")}>{t.title}</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Options for "${t.title}"`}
              onPointerDown={(e) => e.stopPropagation()}
              className="-mt-1 -mr-1.5 flex size-7 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg"
            >
              <EllipsisVertical className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={6} className="w-56">
            <DropdownMenuItem icon={<Check />} onSelect={() => actions.toggle(t.id)}>
              {t.done ? "Mark as not done" : "Mark as done"}
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={t.href}>
                <ArrowUpRight />
                Open {t.ref.label}
              </Link>
            </DropdownMenuItem>
            {!t.done && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem icon={<CalendarDays />} onSelect={() => actions.move(t.id, 1)}>
                  Move to tomorrow
                </DropdownMenuItem>
                <DropdownMenuItem icon={<CalendarDays />} onSelect={() => actions.move(t.id, 7)}>
                  Move to next week
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Link href={t.href} title={t.sub} className="line-clamp-2 w-fit text-label leading-5 text-textMuted transition-colors hover:text-textSecondary">
        {t.sub}
      </Link>
      <div className="flex items-center gap-2">
        <span className={cn("flex min-w-0 items-center gap-1.5 text-label tabular-nums", dueTone(t, "card"))}>
          <CalendarDays className="size-4 shrink-0 text-textMuted" />
          {dueText(t)}
        </span>
        {!t.done && <PriorityPill priority={priorityOf(t.due)} className="ml-auto" />}
      </div>
      <div className="flex items-center gap-2">
        <span className="size-4.5 shrink-0 rounded-full" style={avatarBg(t.owner)} />
        <span className="truncate text-label text-textSecondary">{ownerName(t.owner)}</span>
      </div>
    </li>
  );
}

export function TaskRow({ task: t, actions, leaving }: { task: Task; actions: TaskActions; leaving?: boolean }) {
  const ref = t.ref;
  return (
    <li
      data-flip-id={t.id}
      className={cn("flex min-h-11 items-center gap-3 border-b border-borderDark px-4 py-2 transition-opacity duration-(--motion-base)", leaving && "opacity-50")}
    >
      <TaskCheckbox checked={!!t.done} onChange={() => actions.toggle(t.id)} label={checkLabel(t)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
        <span className={cn("min-w-0 truncate text-label leading-5", TITLE, t.done ? TITLE_DONE : "text-textPrimary")}>{t.title}</span>
        <span className="flex min-w-0 shrink-0" title={t.sub}>
          {ref.kind === "customer" ? (
            <EntityChip href={t.href} mesh={ref.mesh}>
              {ref.label}
            </EntityChip>
          ) : (
            <EntityChip href={t.href} icon={ref.kind === "invoice" ? Receipt : FilePenLine}>
              {ref.label}
            </EntityChip>
          )}
        </span>
      </div>
      <span className={cn("shrink-0 text-caption whitespace-nowrap tabular-nums", dueTone(t, "row"))}>{dueText(t)}</span>
      <span title={ownerName(t.owner)} className="size-5 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(t.owner)} />
    </li>
  );
}
