"use client";

// An editable ticket field in the side panel (Status, Priority, Queue, Assignee): the value as a
// quiet button that shows a chevron on hover and opens a picker.
import { Fragment } from "react";
import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";

export type FieldOption = { value: string; label: string; icon?: React.ReactNode; description?: string; separatorBefore?: boolean };

export function FieldMenu({
  label,
  value,
  display,
  options,
  onChange,
  width = "w-56",
}: {
  label: string;
  value: string;
  display: React.ReactNode;
  options: FieldOption[];
  onChange: (v: string) => void;
  width?: string;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${label}: ${value}`}
          className="group/field -my-1 -ml-1 flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-md px-1 text-label leading-5 text-textPrimary transition-colors outline-none hover:bg-appBg focus-visible:bg-appBg data-[state=open]:bg-appBg"
        >
          {display}
          <ChevronDown className="size-3.5 shrink-0 text-textMuted opacity-0 transition-opacity group-hover/field:opacity-100 group-focus-visible/field:opacity-100 group-data-[state=open]/field:opacity-100" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className={width}>
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        {options.map((o) => (
          <Fragment key={o.value}>
            {o.separatorBefore && <DropdownMenuSeparator />}
            <DropdownMenuItem icon={o.icon} description={o.description} selected={o.value === value} onSelect={() => onChange(o.value)}>
              {o.label}
            </DropdownMenuItem>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
