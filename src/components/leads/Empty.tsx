// Empty states for the lead record tabs: a small drawn illustration, a title, a line and one action.
import { Plus } from "lucide-react";
import { cn } from "@/components/ui";

const Bar = ({ w, h, strong, className }: { w: string | number; h: number; strong?: boolean; className?: string }) => (
  <span
    className={cn("block shrink-0 rounded-full", strong ? "bg-kbdBg dark:bg-white/12" : "bg-panelBg dark:bg-white/6", className)}
    style={{ width: w, height: h }}
  />
);
const Pill = ({ w, amber }: { w: number; amber?: boolean }) => (
  <span
    className={cn(
      "block h-[14px] shrink-0 rounded-full border",
      amber ? "border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10" : "border-borderDark bg-panelBg dark:bg-white/6",
    )}
    style={{ width: w }}
  />
);
const Blob = ({ g, size, round = "rounded-full" }: { g: number; size: number; round?: string }) => (
  <span className={cn("shrink-0", `mesh-g${g}`, round)} style={{ width: size, height: size }} />
);
const card = "rounded-xl border border-borderDark bg-card";

function QuotesArt() {
  return (
    <div className="relative h-[150px] w-[260px]">
      <div className={cn(card, "absolute top-2 left-[78px] h-[132px] w-[118px] rotate-[6deg] opacity-60")} />
      <div className={cn(card, "absolute top-0 left-[62px] flex h-[140px] w-[128px] flex-col gap-2 p-3 shadow-lg")}>
        <div className="flex items-center justify-between">
          <Blob g={3} size={18} round="rounded-md" />
          <Pill w={30} />
        </div>
        <Bar w="75%" h={7} strong />
        <Bar w="90%" h={5} />
        <Bar w="84%" h={5} />
        <Bar w="60%" h={5} />
        <div className="mt-auto flex flex-col gap-1">
          <svg viewBox="0 0 60 14" className="h-3.5 w-[60px] text-textSecondary" fill="none">
            <path d="M2 10c4-7 7-7 8-2s3 5 6-1 5-5 6 0 4 4 7-2 4-3 6 1 3 2 5-1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span className="h-px w-full border-t border-dashed border-borderDark" />
        </div>
      </div>
    </div>
  );
}

function MailRow({ g, w, tilt }: { g: number; w: string; tilt?: boolean }) {
  return (
    <div className="flex h-[40px] items-center gap-2.5 px-3">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-panelBg dark:bg-white/6">
        <Blob g={g} size={10} />
      </span>
      <span className="flex flex-1 flex-col gap-1.5">
        <Bar w={w} h={6} strong />
        <Bar w="40%" h={5} />
      </span>
      {tilt ? <span className="size-1.5 shrink-0 rounded-full bg-blue-500" /> : <Bar w={18} h={5} />}
    </div>
  );
}

function EmailsArt() {
  return (
    <div className="relative h-[150px] w-[270px]">
      <div className={cn(card, "absolute inset-x-0 top-[18px] flex flex-col divide-y divide-borderDark overflow-hidden shadow-lg")}>
        <MailRow g={6} w="56%" />
        <MailRow g={4} w="48%" />
        <MailRow g={5} w="60%" />
      </div>
      <div className={cn(card, "absolute top-0 left-[34px] w-[210px] rotate-[-3deg] shadow-xl")}>
        <MailRow g={2} w="62%" tilt />
      </div>
    </div>
  );
}

function TaskRow({ done, w, amber, g }: { done?: boolean; w: string; amber?: boolean; g: number }) {
  return (
    <div className="flex h-[36px] items-center gap-2.5 px-3">
      <span
        className={cn(
          "flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border",
          done ? "border-brand bg-brand" : "border-borderDark bg-card",
        )}
      >
        {done && (
          <svg viewBox="0 0 10 10" className="size-2.5 text-brandFg" fill="none">
            <path d="M2 5.2 4.2 7.4 8 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <Bar w={w} h={6} strong className={done ? "opacity-50" : undefined} />
      <span className="ml-auto flex items-center gap-2">
        <Pill w={28} amber={amber} />
        <Blob g={g} size={14} />
      </span>
    </div>
  );
}

function TasksArt() {
  return (
    <div className="relative h-[140px] w-[270px]">
      <div className={cn(card, "absolute inset-x-0 top-0 flex flex-col divide-y divide-borderDark overflow-hidden shadow-lg")}>
        <TaskRow done w="46%" g={2} />
        <TaskRow w="52%" amber g={6} />
        <TaskRow w="38%" amber g={4} />
      </div>
      <div className={cn(card, "absolute top-[100px] left-[40px] w-[200px] rotate-[-3deg] shadow-xl")}>
        <TaskRow w="50%" amber g={3} />
      </div>
    </div>
  );
}

function MeetingsArt() {
  const row = (dot: string, w: string) => (
    <div className="relative flex items-center gap-3">
      <span className="flex size-3.5 shrink-0 items-center justify-center rounded-full border border-borderDark bg-card">
        <span className={cn("size-1.5 shrink-0 rounded-full", dot)} />
      </span>
      <span className="flex flex-1 flex-col gap-1.5">
        <Bar w={w} h={6} strong />
        <Bar w="34%" h={5} />
      </span>
      <Bar w={26} h={5} />
    </div>
  );
  return (
    <div className={cn(card, "relative w-[260px] p-3.5 shadow-lg")}>
      <span className="absolute top-6 bottom-9 left-[21px] w-px bg-borderDark" />
      <div className="flex flex-col gap-3.5">
        {row("bg-green-500", "60%")}
        {row("bg-blue-500", "48%")}
        {row("bg-textMuted", "54%")}
        <div className="ml-[26px] h-[22px] rounded-md border border-dashed border-borderDark" />
      </div>
    </div>
  );
}

function NotesArt() {
  const note = (g: number, lines: [string, boolean][], cls: string) => (
    <div className={cn(card, "absolute flex w-[170px] flex-col gap-2 p-3", cls)}>
      <span className="flex items-center gap-2">
        <Blob g={g} size={16} />
        <Bar w="40%" h={5} strong />
        <span className="ml-auto">
          <Bar w={22} h={5} />
        </span>
      </span>
      {lines.map(([w, s], i) => (
        <Bar key={i} w={w} h={5} strong={s} />
      ))}
    </div>
  );
  return (
    <div className="relative h-[140px] w-[270px]">
      {note(2, [["86%", true], ["70%", false]], "top-0 left-[20px] opacity-70")}
      {note(1, [["90%", true], ["78%", false], ["52%", false]], "top-[22px] left-[60px] shadow-lg")}
      <div className={cn(card, "absolute top-[96px] left-[108px] flex w-[140px] rotate-[-3deg] items-center gap-2 px-3 py-2.5 shadow-xl")}>
        <Bar w="60%" h={5} strong />
        <span className="h-3 w-px bg-textMuted" />
      </div>
    </div>
  );
}

const ART = { quotes: QuotesArt, emails: EmailsArt, tasks: TasksArt, meetings: MeetingsArt, notes: NotesArt };

export function EmptyState({
  art,
  title,
  text,
  action,
  plus,
  onAction,
}: {
  art: keyof typeof ART;
  title: string;
  text: string;
  action: string;
  plus?: boolean;
  onAction?: () => void;
}) {
  const Art = ART[art];
  return (
    <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
      <div className="relative mb-6" aria-hidden>
        <Art />
      </div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">{title}</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">{text}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onAction}
          className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
        >
          {plus && <Plus className="size-4" />}
          {action}
        </button>
      </div>
    </div>
  );
}
