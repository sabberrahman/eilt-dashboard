"use client";

// Small pieces shared by the Workflows list and the builder.
import { CircleCheck, TriangleAlert } from "lucide-react";
import { toast } from "@/components/overlay";
import { cn } from "@/components/ui";
import { StepChip, chipTone } from "./icons";
import { moveClock } from "./store";

/** Runs the demo clock starts when it moves (1 day is the reference's count; the others follow the schedules). */
const FF: Record<number, [string, number]> = { 60: ["1 hour", 1], 1440: ["1 day", 6], 10080: ["1 week", 45] };

/** Moves the demo clock forward and says how many runs that started. */
export function fastForward(minutes: number) {
  moveClock(minutes);
  const [label, runs] = FF[minutes] ?? [`${minutes} minutes`, 0];
  toast({ icon: <CircleCheck />, message: `Moved ${label} ahead · ${runs} run${runs === 1 ? "" : "s"} started` });
}

/** The reference's 32×18 switch (brand when on). Stops the click so it can sit inside a link or row. */
export function WfSwitch({ on, label, onChange, className }: { on: boolean; label: string; onChange?: (v: boolean) => void; className?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onChange?.(!on);
      }}
      className={cn(
        "crm-focus relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base) ease-smooth",
        on ? "bg-brand" : "bg-kbdBg",
        className,
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth",
          on && "translate-x-3.5",
        )}
      />
    </button>
  );
}

/** Step chips as in the list's Steps column and the cards' footer. `max` collapses the tail into "+N". */
export function StepChips({ chips, max }: { chips: [string, string][]; max?: number }) {
  const cut = max && chips.length > max ? max - 1 : chips.length;
  const shown = chips.slice(0, cut);
  const rest = chips.slice(cut);
  return (
    <div className="flex items-center gap-1">
      {shown.map(([title, icon], i) => (
        <span key={i} className="flex rounded-chip" title={title}>
          <StepChip tone={chipTone(icon)} icon={icon} variant="list" />
        </span>
      ))}
      {rest.length > 0 && (
        <span
          className="flex h-6 items-center rounded-chip border border-borderDark bg-appBg px-1.5 text-caption text-textSecondary tabular-nums"
          title={rest.map((c) => c[0]).join(", ")}
        >
          +{rest.length}
        </span>
      )}
    </div>
  );
}

export function ConnectBadge() {
  return (
    <span
      title="Connect Webhooks"
      className="inline-flex h-5 shrink-0 items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-1.5 text-caption text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
    >
      <TriangleAlert className="size-3" />
      Connect
    </span>
  );
}
