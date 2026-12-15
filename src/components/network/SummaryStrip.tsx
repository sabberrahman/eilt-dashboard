// The four metric cells under a record toolbar (Network, Helpdesk). Collapses with a grid-rows
// transition when the page switches to a view without it (the Network map).
import { cn } from "@/components/ui/cn";

export type Metric = { label: string; value: string; sub: string; valueClassName?: string };

export function SummaryStrip({ label, metrics, open = true }: { label: string; metrics: Metric[]; open?: boolean }) {
  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-(--motion-panel) ease-smooth motion-reduce:transition-none shrink-0",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <section aria-label={label} className="flex shrink-0 flex-col border-b border-borderDark">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {metrics.map((m, i) => (
              <div
                key={m.label}
                className="flex min-w-0 animate-fade-in flex-col gap-1 border-borderDark px-5 py-3.5 not-last:border-r max-md:[&:nth-child(-n+2)]:border-b max-md:[&:nth-child(2)]:border-r-0"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="truncate text-caption text-textMuted">{m.label}</span>
                <span className="flex min-w-0 items-end justify-between gap-3">
                  <span className={cn("truncate text-heading-sm leading-6 tabular-nums", m.valueClassName ?? "text-textPrimary")}>{m.value}</span>
                </span>
                <span className="truncate text-caption text-textMuted">{m.sub}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
