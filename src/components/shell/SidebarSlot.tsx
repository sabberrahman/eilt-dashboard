"use client";

// Settings pages swap the app sidebar for the 264px settings sidebar. The swap is instant on
// their site (no animation on either sidebar; only the page body runs its own fade-in).
import { usePathname } from "next/navigation";
import { SettingsSidebar } from "@/components/settings/SettingsSidebar";
import { Sidebar } from "./Sidebar";

export function SidebarSlot() {
  const path = usePathname();
  if (path?.startsWith("/settings"))
    return (
      <div className="hidden h-full md:flex">
        <SettingsSidebar />
      </div>
    );
  return <Sidebar />;
}
