"use client";

// Actions in the selection bar when tickets are ticked: assign, status, priority, queue, merge, copy, delete.
import { ClipboardCopy, CircleDot, FolderInput, Gauge, Merge, Trash2, UserRound, type LucideIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/overlay";
import { SelectionAction, SelectionDivider } from "@/components/ui/table";
import { AGENTS } from "./HelpdeskFilter";
import { PRIORITY_DOT, STATUS_TONE } from "./TicketParts";
import { QUEUES } from "./QueueMenu";
import type { Ticket } from "@/data/helpdesk-types";

type Row = { value: string; icon?: React.ReactNode };

function BulkMenu({ icon, label, title, rows, current }: { icon: LucideIcon; label: string; title: string; rows: Row[]; current?: string }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <SelectionAction icon={icon} label={label} title={label} />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-56">
        <DropdownMenuLabel>{title}</DropdownMenuLabel>
        {rows.map((r) => (
          <DropdownMenuItem key={r.value} icon={r.icon} selected={r.value === current}>
            {r.value}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The value every selected ticket shares, if they share one (gets the check in the menu). */
const shared = (tickets: Ticket[], get: (t: Ticket) => string) => {
  const v = new Set(tickets.map(get));
  return v.size === 1 ? [...v][0] : undefined;
};

export function BulkActions({ tickets }: { tickets: Ticket[] }) {
  return (
    <>
      <BulkMenu icon={UserRound} label="Assign" title="Assign to" rows={AGENTS.map(([n]) => ({ value: n }))} current={shared(tickets, (t) => t.assignee ?? "Unassigned")} />
      <BulkMenu icon={CircleDot} label="Status" title="Set status" rows={Object.keys(STATUS_TONE).map((s) => ({ value: s }))} current={shared(tickets, (t) => t.status)} />
      <BulkMenu icon={Gauge} label="Priority" title="Set priority" rows={Object.keys(PRIORITY_DOT).map((p) => ({ value: p }))} current={shared(tickets, (t) => t.priority)} />
      <BulkMenu icon={FolderInput} label="Queue" title="Move to queue" rows={QUEUES.map((q) => ({ value: q }))} current={shared(tickets, (t) => t.queue)} />
      <SelectionAction icon={Merge} label="Merge" title="Pick two or more tickets from the same customer" disabled />
      <SelectionDivider />
      <SelectionAction icon={ClipboardCopy} ariaLabel="Copy" title="Copy" />
      <SelectionAction icon={Trash2} ariaLabel="Delete" title="Delete" danger />
    </>
  );
}
