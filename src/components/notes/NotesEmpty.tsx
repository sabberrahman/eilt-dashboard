// Empty notes list: three sketched note cards with a "0 notes" badge, then New note / Clear filters.
import { SquareText } from "lucide-react";
import { cn } from "@/components/ui/cn";

const Bar = ({ w, h = 5, tone = "dark" }: { w: string | number; h?: number; tone?: "dark" | "light" }) => (
  <span className={cn("block shrink-0 rounded-full", tone === "dark" ? "bg-kbdBg dark:bg-white/12" : "bg-panelBg dark:bg-white/6")} style={{ width: w, height: h }} />
);

function Sketch({ mesh, lines, className }: { mesh: string; lines: [string, "dark" | "light"][]; className: string }) {
  return (
    <div className={cn("absolute flex w-[170px] flex-col gap-2 rounded-xl border border-borderDark bg-card p-3", className)}>
      <span className="flex items-center gap-2">
        <span className={cn("size-4 shrink-0 rounded-full", mesh)} />
        <Bar w="40%" />
        <span className="ml-auto">
          <Bar w={22} tone="light" />
        </span>
      </span>
      {lines.map(([w, t], i) => (
        <Bar key={i} w={w} tone={t} />
      ))}
    </div>
  );
}

export function NotesEmpty({ onNew, onClear }: { onNew: () => void; onClear: () => void }) {
  return (
    <div className="flex min-h-full flex-1 animate-fade-in flex-col items-center justify-center px-6 py-16 text-center whitespace-normal">
      <div aria-hidden className="relative mb-8">
        <div className="relative h-[140px] w-[270px]">
          <Sketch mesh="mesh-g2" className="top-0 left-[20px] opacity-70" lines={[["86%", "dark"], ["70%", "light"]]} />
          <Sketch mesh="mesh-g1" className="top-[22px] left-[60px] shadow-lg" lines={[["90%", "dark"], ["78%", "light"], ["52%", "light"]]} />
          <div className="absolute top-[96px] left-[108px] flex w-[140px] rotate-[-3deg] items-center gap-2 rounded-xl border border-borderDark bg-card px-3 py-2.5 shadow-xl">
            <Bar w="60%" />
            <span className="h-3 w-px bg-textMuted" />
          </div>
        </div>
        <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">
          0 notes
        </span>
      </div>
      <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">No matching notes</h2>
      <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Notes you write on customers, meetings, messages and contracts all collect here.</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onNew}
          className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
        >
          <SquareText className="size-4" />
          New note
        </button>
        <button type="button" onClick={onClear} className="crm-focus flex h-control-lg items-center rounded-md px-3 text-label text-textSecondary transition-colors hover:bg-panelBg">
          Clear filters
        </button>
      </div>
    </div>
  );
}
