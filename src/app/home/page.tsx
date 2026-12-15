import { Monitor } from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { Dashboard } from "@/components/dashboard/Dashboard";

export default function HomePage() {
  return (
    <>
      <TopBar icon={<Monitor className="size-4 shrink-0 text-textMuted" />} title="Dashboard" />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <Dashboard />
      </div>
    </>
  );
}
