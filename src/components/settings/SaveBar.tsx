"use client";

// Floating "You have unsaved changes · Discard · Save changes" bar (Profile). Pass it as SettingsScreen `after`.
import { Button, cn } from "@/components/ui";

export function SaveBar({ open, onDiscard, onSave }: { open: boolean; onDiscard: () => void; onSave: () => void }) {
  return (
    <div
      aria-hidden={!open}
      className={cn(
        "absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-5 transition-[opacity,transform] duration-(--motion-panel) ease-smooth",
        open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <div className="flex w-full max-w-[560px] items-center justify-between gap-3 rounded-panel border border-borderDark bg-appBg py-2 pr-2 pl-4 shadow-xl">
        <span className="text-label text-textSecondary">You have unsaved changes</span>
        <div className="flex items-center gap-2">
          <button type="button" tabIndex={open ? 0 : -1} onClick={onDiscard} className="h-control rounded-md px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg">
            Discard
          </button>
          <Button variant="primary" size="control" tabIndex={open ? 0 : -1} onClick={onSave}>
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}
