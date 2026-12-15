// Chat-bubble card used by the empty list and the empty reading pane.
export function EmptyArt({ badge, className = "mb-6" }: { badge?: string; className?: string }) {
  const bar = (w: number) => <span className="block shrink-0 rounded-full bg-kbdBg dark:bg-white/12" style={{ width: w, height: 6 }} />;
  return (
    <div aria-hidden className={`relative ${className}`}>
      <div className="flex w-[270px] flex-col gap-2.5 rounded-xl border border-borderDark bg-card p-3 shadow-lg">
        <div className="flex items-end gap-2">
          <span className="shrink-0 rounded-full mesh-g6" style={{ width: 18, height: 18 }} />
          <span className="flex flex-col gap-1.5 rounded-2xl rounded-bl-md bg-panelBg px-3 py-2.5 dark:bg-white/6">
            {bar(120)}
            {bar(80)}
          </span>
        </div>
        <div className="flex justify-end">
          <span className="flex flex-col items-end gap-1.5 rounded-2xl rounded-br-md bg-brand px-3 py-2.5">
            <span className="h-[6px] w-[100px] rounded-full bg-appBg/35" />
            <span className="h-[6px] w-[64px] rounded-full bg-appBg/35" />
          </span>
        </div>
        <div className="flex items-end gap-2">
          <span className="shrink-0 rounded-full mesh-g6" style={{ width: 18, height: 18 }} />
          <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-panelBg px-3 py-2.5 dark:bg-white/6">
            <span className="size-1.5 shrink-0 rounded-full bg-textMuted/70" />
            <span className="size-1.5 shrink-0 rounded-full bg-textMuted/50" />
            <span className="size-1.5 shrink-0 rounded-full bg-textMuted/30" />
          </span>
        </div>
      </div>
      {badge && (
        <span className="absolute -top-2.5 -right-2.5 flex h-5.5 items-center rounded-full bg-brand px-2.5 text-tiny leading-none font-medium whitespace-nowrap text-brandFg shadow-md">
          {badge}
        </span>
      )}
    </div>
  );
}
