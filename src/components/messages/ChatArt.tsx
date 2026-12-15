// Chat-bubble illustration for the Messages empty states (no match, all read, nothing picked).

function Bar({ w }: { w: number }) {
  return <span className="block shrink-0 rounded-full bg-kbdBg dark:bg-white/12" style={{ width: w, height: 6 }} />;
}

const Dot = () => <span className="shrink-0 mesh-g6 rounded-full" style={{ width: 18, height: 18 }} />;

export function ChatArt() {
  return (
    <div className="flex w-[270px] flex-col gap-2.5 rounded-xl border border-borderDark bg-card p-3 shadow-lg">
      <div className="flex items-end gap-2">
        <Dot />
        <span className="flex flex-col gap-1.5 rounded-2xl rounded-bl-md bg-panelBg px-3 py-2.5 dark:bg-white/6">
          <Bar w={120} />
          <Bar w={80} />
        </span>
      </div>
      <div className="flex justify-end">
        <span className="flex flex-col items-end gap-1.5 rounded-2xl rounded-br-md bg-brand px-3 py-2.5">
          <span className="h-[6px] w-[100px] rounded-full bg-appBg/35" />
          <span className="h-[6px] w-[64px] rounded-full bg-appBg/35" />
        </span>
      </div>
      <div className="flex items-end gap-2">
        <Dot />
        <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-panelBg px-3 py-2.5 dark:bg-white/6">
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/70" />
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/50" />
          <span className="size-1.5 shrink-0 rounded-full bg-textMuted/30" />
        </span>
      </div>
    </div>
  );
}
