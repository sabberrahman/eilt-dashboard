"use client";

// One app card: logo, name, optional badge and the connect button, then what it does.
// Clicking anywhere but the button opens the app's details drawer.
import type { AppItem } from "@/data/apps";
import { AppLogo } from "./AppLogo";
import { ConnectButton } from "./ConnectButton";

export function AppBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="box-border flex h-4.5 shrink-0 items-center rounded-full border border-borderDark bg-appBg px-2 text-micro leading-none text-textSecondary">
      {children}
    </span>
  );
}

export function AppCard({
  app,
  connected,
  onOpen,
  onConnect,
  onDisconnect,
}: {
  app: AppItem;
  connected: boolean;
  onOpen: () => void;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className="crm-focus box-border flex animate-fade-in cursor-pointer flex-col gap-3 rounded-lg border border-borderDark bg-card p-3 text-left shadow-xs transition-[box-shadow,border-color] hover:border-textMuted/40 hover:shadow-sm"
    >
      <span className="flex w-full items-center gap-2.5">
        <AppLogo app={app} />
        <span className="truncate text-label leading-5 font-medium text-textPrimary">{app.name}</span>
        {app.badge && <AppBadge>{app.badge}</AppBadge>}
        <span className="ml-auto">
          <ConnectButton connected={connected} onConnect={onConnect} onDisconnect={onDisconnect} />
        </span>
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-label leading-5 text-textSecondary">{app.title}</span>
        <span className="line-clamp-2 text-caption leading-4 text-textMuted">{app.desc}</span>
      </span>
    </div>
  );
}
