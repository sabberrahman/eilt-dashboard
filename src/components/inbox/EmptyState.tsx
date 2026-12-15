// Empty state: an illustration (stacked cards by default), an optional badge, a title, a line and one button.
// Used by Inbox and Messages. Not in the shared ui/ set yet, so it lives here.
import { cn } from "@/components/ui";

const ROWS: { mesh: number; w: string }[] = [
  { mesh: 6, w: "56%" },
  { mesh: 4, w: "48%" },
  { mesh: 5, w: "60%" },
];

function Line({ w, h, strong }: { w: string; h: number; strong?: boolean }) {
  return <span className={cn("block shrink-0 rounded-full", strong ? "bg-kbdBg dark:bg-white/12" : "bg-panelBg dark:bg-white/6")} style={{ width: w, height: h }} />;
}

function Row({ mesh, w, dot }: { mesh: number; w: string; dot?: boolean }) {
  return (
    <div className="flex h-[40px] items-center gap-2.5 px-3">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-panelBg dark:bg-white/6">
        <span className={`shrink-0 mesh-g${mesh} rounded-full`} style={{ width: 10, height: 10 }} />
      </span>
      <span className="flex flex-1 flex-col gap-1.5">
        <Line w={w} h={6} strong />
        <Line w="40%" h={5} />
      </span>
      {dot ? <span className="size-1.5 shrink-0 rounded-full bg-blue-500" /> : <Line w="18px" h={5} />}
    </div>
  );
}

export function CardsArt() {
  return (
    <div className="relative h-[150px] w-[270px]">
      <div className="absolute inset-x-0 top-[18px] flex flex-col divide-y divide-borderDark overflow-hidden rounded-xl border border-borderDark bg-card shadow-lg">
        {ROWS.map((r) => (
          <Row key={r.mesh} mesh={r.mesh} w={r.w} />
        ))}
      </div>
      <div className="absolute top-0 left-[34px] w-[210px] rotate-[-3deg] rounded-xl border border-borderDark bg-card shadow-xl">
        <Row mesh={2} w="62%" dot />
      </div>
    </div>
  );
}

export function EmptyState({
  badge,
  title,
  body,
  action,
  actionIcon,
  onAction,
  art = <CardsArt />,
  variant = "page",
}: {
  badge?: string;
  title: string;
  body: string;
  action: string;
  actionIcon?: React.ReactNode;
  onAction: () => void;
  art?: React.ReactNode;
  /** "page" fills its pane (py-16); "list" sits at the top of a list column (py-10). */
  variant?: "page" | "list";
}) {
  return (
    <div
      className={cn(
        "flex animate-fade-in flex-col items-center justify-center px-6 text-center whitespace-normal",
        variant === "page" ? "min-h-full flex-1 py-16" : "py-10",
      )}
    >
      <div aria-hidden className={cn("relative", variant === "page" ? "mb-8" : "mb-6")}>
        {art}
        {badge && (
          <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">
            {badge}
          </span>
        )}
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
