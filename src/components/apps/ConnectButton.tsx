"use client";

// Connect / Connected button. Hovering a connected app turns it red and reads "Disconnect";
// clicking it disconnects at once, like the reference (no confirm, no toast).
import { Check } from "lucide-react";
import { cn } from "@/components/ui";

export function ConnectButton({
  connected,
  size = "md",
  onConnect,
  onDisconnect,
}: {
  connected: boolean;
  size?: "md" | "lg";
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={connected}
      title={connected ? "Disconnect" : "Connect"}
      onClick={(e) => {
        e.stopPropagation();
        if (connected) onDisconnect();
        else onConnect();
      }}
      onKeyDown={(e) => e.stopPropagation()}
      className={cn(
        "group/connect flex shrink-0 items-center justify-center gap-1.5 rounded-md border transition-[background-color,border-color,color,opacity] duration-(--motion-base) ease-smooth",
        size === "lg" ? "h-control-lg px-3 text-body" : "h-control px-2.5 text-label",
        connected
          ? "border-transparent bg-panelBg text-textPrimary hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-400"
          : "border-borderDark bg-appBg text-textPrimary shadow-xs hover:bg-panelBg",
      )}
    >
      {connected ? (
        <>
          <Check className="size-3.5 group-hover/connect:hidden" />
          <span className="group-hover/connect:hidden">Connected</span>
          <span className="hidden group-hover/connect:inline">Disconnect</span>
        </>
      ) : (
        "Connect"
      )}
    </button>
  );
}
