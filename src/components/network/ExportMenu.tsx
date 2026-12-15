// Export button in the record toolbar. The reference exports straight away (no menu).
import { CircleArrowDown } from "lucide-react";
import { ToolbarLabel } from "./ToolbarParts";

export function ExportMenu() {
  return (
    <button type="button" className="flex h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
      <ToolbarLabel icon={CircleArrowDown}>Export</ToolbarLabel>
    </button>
  );
}
