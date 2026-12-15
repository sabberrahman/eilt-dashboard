// Illustrations for the empty dashboard and the "No cards match" search state.
import { cn } from "@/components/ui";

function Bar({ w, h, kbd, className }: { w: string; h: number; kbd?: boolean; className?: string }) {
  return (
    <span
      className={cn("block rounded-full", kbd ? "bg-kbdBg dark:bg-white/12" : "shrink-0 bg-panelBg dark:bg-white/6", kbd && !className && "shrink-0", className)}
      style={{ width: w, height: h }}
    />
  );
}

function Badge() {
  return (
    <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">
      0 cards
    </span>
  );
}

const TILE = "rounded-lg border border-borderDark bg-card";

export function EmptyArt({ variant }: { variant: "dashboard" | "search" }) {
  if (variant === "search")
    return (
      <div aria-hidden className="relative mb-6">
        <div className="flex w-[270px] items-center justify-center">
          {[3, 6].map((m, i) => (
            <div key={m} className="contents">
              {i === 1 && (
                <span className="relative flex w-[56px] items-center">
                  <span className="h-px w-full border-t border-dashed border-textMuted/60" />
                  <span className="absolute left-1/2 size-3 -translate-x-1/2 rounded-full border border-borderDark bg-card shadow-sm" />
                </span>
              )}
              <div className={cn("flex w-[96px] flex-col items-center gap-2 rounded-xl border border-borderDark bg-card p-3 shadow-lg", i === 1 && "rotate-[3deg]")}>
                <span className={cn("shrink-0 rounded-lg", `mesh-g${m}`)} style={{ width: 30, height: 30 }} />
                <Bar kbd w="70%" h={6} />
                <Bar w="45%" h={5} />
              </div>
            </div>
          ))}
        </div>
        <Badge />
      </div>
    );
  return (
    <div aria-hidden className="relative mb-8">
      <div className="relative w-[284px]">
        <div className="grid grid-cols-6 gap-1.5 rounded-xl border border-borderDark bg-card p-2.5 shadow-lg">
          {["80%", "65%", "72%"].map((w) => (
            <div key={w} className={cn(TILE, "col-span-2 flex flex-col gap-1.5 p-2")}>
              <Bar w="60%" h={4} />
              <Bar kbd w={w} h={7} />
            </div>
          ))}
          <div className={cn(TILE, "col-span-4 flex h-[74px] items-end gap-1 px-2.5 pb-2 pt-2")}>
            {[40, 28, 62, 54, 70, 46, 82].map((h, i) => (
              <span key={i} className="flex-1 rounded-t-[3px]" style={{ height: `${h}%`, background: "var(--series-1)", opacity: 0.85 }} />
            ))}
          </div>
          <div className="col-span-2 h-[74px] rounded-lg border border-dashed border-borderDark" />
        </div>
        <div className="absolute top-[58px] right-[-6px] flex w-[92px] rotate-[4deg] flex-col gap-1.5 rounded-lg border border-borderDark bg-card p-2 shadow-xl">
          <Bar w="70%" h={4} />
          {[2, 5].map((m) => (
            <span key={m} className="flex items-center gap-1.5">
              <span className={cn("shrink-0 rounded", `mesh-g${m}`)} style={{ width: 12, height: 12 }} />
              <Bar kbd w="100%" h={4} className="flex-1" />
            </span>
          ))}
        </div>
      </div>
      <Badge />
    </div>
  );
}
