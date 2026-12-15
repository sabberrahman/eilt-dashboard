"use client";

// Helpdesk Filter menu: narrow the view by priority and by assignee (one of each).
import { ListFilter } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";
import { cn } from "@/components/ui/cn";
import { ToolbarLabel } from "@/components/network/ToolbarParts";
import { PRIORITY_DOT, avatarStyle } from "./TicketParts";

export const AGENTS: [string, number | null][] = [
  ["Jane Moore", 26],
  ["Veronica Han", 17],
  ["John Harry", 12],
  ["Lily Sinh Katty", 19],
  ["Unassigned", null],
];

export type TicketFilter = { priority: string | null; assignee: string | null };

export function AgentAvatar({ n, name, size = 16 }: { n: number | null; name: string; size?: number }) {
  return n ? (
    <span title={name} className="shrink-0 rounded-full" style={{ ...avatarStyle(n), width: size, height: size }} />
  ) : (
    <span title={name} className="shrink-0 rounded-full border border-dashed border-textMuted/60" style={{ width: size, height: size }} />
  );
}

export function HelpdeskFilter({ value, onChange }: { value: TicketFilter; onChange: (v: TicketFilter) => void }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" className="flex h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg">
          <ToolbarLabel icon={ListFilter} className="hidden text-label leading-5 whitespace-nowrap text-textSecondary md:inline">
            Filter
          </ToolbarLabel>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-60">
        <DropdownMenuLabel>Priority</DropdownMenuLabel>
        {Object.keys(PRIORITY_DOT).map((p) => (
          <DropdownMenuItem
            key={p}
            icon={<span className={cn("size-2 rounded-full", PRIORITY_DOT[p])} />}
            selected={value.priority === p}
            onSelect={() => onChange({ ...value, priority: value.priority === p ? null : p })}
          >
            {p}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Assignee</DropdownMenuLabel>
        {AGENTS.map(([n, a]) => (
          <DropdownMenuItem key={n} icon={<AgentAvatar n={a} name={n} />} selected={value.assignee === n} onSelect={() => onChange({ ...value, assignee: value.assignee === n ? null : n })}>
            {n}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
