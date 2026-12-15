import { PromoBanner } from "./PromoBanner";
import { ShellProvider } from "./ShellContext";
import { ShellOverlays } from "./ShellOverlays";
import { SidebarSlot } from "./SidebarSlot";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ShellProvider>
      <div className="flex h-full w-full flex-col bg-appBg">
        <PromoBanner />
        <div className="app-frame relative flex min-h-0 w-full flex-1 flex-row bg-appBg">
          <SidebarSlot />
          <main id="app-main" className="app-main relative flex h-full min-w-0 flex-1 flex-col overflow-clip bg-appBg">
            {children}
            <ShellOverlays />
          </main>
        </div>
      </div>
    </ShellProvider>
  );
}
