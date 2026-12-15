"use client";

// "More actions" on a person (drawer header and record page): Edit person · Remove person.
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";

export function PersonMenu() {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="More actions" className="flex size-control-lg items-center justify-center rounded-md transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg">
          <Ellipsis className="size-4 text-textMuted" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6}>
        <DropdownMenuItem icon={<Pencil />}>Edit person</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<Trash2 />} destructive>
          Remove person
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
