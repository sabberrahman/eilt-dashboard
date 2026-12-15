// Empty results for App Library and Memory: a small illustration with a count badge, a title,
// one line and one button. (Inbox has its own copy; a shared ui/ version would replace both.)
import { cn } from "@/components/ui";

function Bar({ w, h, strong }: { w: string | number; h: number; strong?: boolean }) {
  return <span className={cn("block shrink-0 rounded-full", strong ? "bg-kbdBg dark:bg-white/12" : "bg-panelBg dark:bg-white/6")} style={{ width: w, height: h }} />;
}

function MiniCard({ mesh, tilt }: { mesh: number; tilt?: boolean }) {
  return (
    <div className={cn("flex w-[96px] flex-col items-center gap-2 rounded-xl border border-borderDark bg-card p-3 shadow-lg", tilt && "rotate-[3deg]")}>
      <span className={`shrink-0 mesh-g${mesh} rounded-lg`} style={{ width: 30, height: 30 }} />
      <Bar w="70%" h={6} strong />
      <Bar w="45%" h={5} />
    </div>
  );
}

/** Two app cards joined by a dashed link (App Library). */
export function AppsArt() {
  return (
    <div className="flex w-[270px] items-center justify-center">
      <MiniCard mesh={3} />
      <span className="relative flex w-[56px] items-center">
        <span className="h-px w-full border-t border-dashed border-textMuted/60" />
        <span className="absolute left-1/2 size-3 -translate-x-1/2 rounded-full border border-borderDark bg-card shadow-sm" />
      </span>
      <MiniCard mesh={6} tilt />
    </div>
  );
}

/** A short chat: agent, reply, agent typing (Memory). */
export function ChatArt() {
  return (
    <div className="flex w-[270px] flex-col gap-2.5 rounded-xl border border-borderDark bg-card p-3 shadow-lg">
      <div className="flex items-end gap-2">
        <span className="shrink-0 mesh-g6 rounded-full" style={{ width: 18, height: 18 }} />
        <span className="flex flex-col gap-1.5 rounded-2xl rounded-bl-md bg-panelBg px-3 py-2.5 dark:bg-white/6">
          <Bar w={120} h={6} strong />
          <Bar w={80} h={6} strong />
        </span>
      </div>
      <div className="flex justify-end">
        <span className="flex flex-col items-end gap-1.5 rounded-2xl rounded-br-md bg-brand px-3 py-2.5">
          <span className="h-[6px] w-[100px] rounded-full bg-appBg/35" />
          <span className="h-[6px] w-[64px] rounded-full bg-appBg/35" />
        </span>
      </div>
      <div className="flex items-end gap-2">
        <span className="shrink-0 mesh-g6 rounded-full" style={{ width: 18, height: 18 }} />
        <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-panelBg px-3 py-2.5 dark:bg-white/6">
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/70" />
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/50" />
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/30" />
        </span>
      </div>
    </div>
  );
}

export function EmptyState({
  art,
  badge,
  title,
  body,
  action,
  actionIcon,
  onAction,
}: {
  art: React.ReactNode;
  badge: string;
  title: string;
  body: string;
  action: string;
  actionIcon?: React.ReactNode;
  onAction: () => void;
}) {
  return (
    <div className="flex min-h-full flex-1 animate-fade-in flex-col items-center justify-center px-6 py-16 text-center whitespace-normal">
      <div aria-hidden className="relative mb-8">
        {art}
        <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">
          {badge}
        </span>
      </div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">{title}</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">{body}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onAction}
          className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
        >
          {actionIcon}
          {action}
        </button>
      </div>
    </div>
  );
}
