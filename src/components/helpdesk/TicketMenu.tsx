"use client";

// The "More actions" menu on a ticket.
import { CirclePause, ListTodo, Merge, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";

export function TicketMenu({
  triggerClassName,
  icon,
  canHold,
  onHold,
  onDelete,
}: {
  triggerClassName: string;
  icon: React.ReactNode;
  canHold: boolean;
  onHold: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="More actions" className={triggerClassName}>
          {icon}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-56">
        {canHold && (
          <DropdownMenuItem icon={<CirclePause />} onSelect={onHold}>
            On hold
          </DropdownMenuItem>
        )}
        <DropdownMenuItem icon={<Merge />}>Merge with another ticket</DropdownMenuItem>
        <DropdownMenuItem icon={<ListTodo />}>Create task</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<Trash2 />} destructive onSelect={onDelete}>
          Delete ticket
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
