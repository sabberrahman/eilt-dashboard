"use client";

import { Copy, EyeOff, Pencil } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";

/** The "…" menu on a record field row. */
export function FieldMenu({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem icon={<Pencil />}>Edit {label.toLowerCase()}</DropdownMenuItem>
        <DropdownMenuItem icon={<Copy />} onSelect={() => navigator.clipboard?.writeText(value)}>
          Copy
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<EyeOff />}>Hide field</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
