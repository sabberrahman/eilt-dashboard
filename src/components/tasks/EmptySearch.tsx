// "No tasks match" state: a small stack of task rows with one lifted off, a "0 results" badge,
// a line of help and a Clear search button.
import { cn } from "@/components/ui/cn";

function Bar({ w, faded }: { w: string; faded?: boolean }) {
  return <span className={cn("block shrink-0 rounded-full bg-kbdBg dark:bg-white/12", faded && "opacity-50")} style={{ width: w, height: 6 }} />;
}

function Row({ done, w, pill, mesh, faded }: { done?: boolean; w: string; pill: "plain" | "amber"; mesh: number; faded?: boolean }) {
  return (
    <div className="flex h-[36px] items-center gap-2.5 px-3">
      <span
        className={cn(
          "flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border",
          done ? "border-brand bg-brand" : "border-borderDark bg-card",
        )}
      >
        {done && (
          <svg viewBox="0 0 10 10" className="size-2.5 text-brandFg" fill="none" aria-hidden>
            <path d="M2 5.2 4.2 7.4 8 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <Bar w={w} faded={faded} />
      <span className="ml-auto flex items-center gap-2">
        <span
          className={cn(
            "block h-[14px] shrink-0 rounded-full border",
            pill === "amber" ? "border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10" : "border-borderDark bg-panelBg dark:bg-white/6",
          )}
          style={{ width: 28 }}
        />
        <span className={`shrink-0 mesh-g${mesh} rounded-full`} style={{ width: 14, height: 14 }} />
      </span>
    </div>
  );
}

export function EmptySearch({ title, text, onClear }: { title: string; text: string; onClear: () => void }) {
  return (
    <div className="flex min-h-full flex-1 animate-fade-in flex-col items-center justify-center px-6 py-16 text-center whitespace-normal">
      <div aria-hidden className="relative mb-8">
        <div className="relative h-[140px] w-[270px]">
          <div className="absolute inset-x-0 top-0 flex flex-col divide-y divide-borderDark overflow-hidden rounded-xl border border-borderDark bg-card shadow-lg">
            <Row done w="46%" pill="plain" mesh={2} faded />
            <Row w="52%" pill="amber" mesh={6} />
            <Row w="38%" pill="amber" mesh={4} />
          </div>
          <div className="absolute top-[100px] left-[40px] w-[200px] rotate-[-3deg] rounded-xl border border-borderDark bg-card shadow-xl">
            <Row w="50%" pill="amber" mesh={3} />
          </div>
        </div>
        <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">
          0 results
        </span>
      </div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">{title}</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">{text}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onClear}
          className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
        >
          Clear search
        </button>
      </div>
    </div>
  );
}
