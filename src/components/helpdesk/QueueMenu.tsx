"use client";

// "Every queue" picker in the Helpdesk toolbar: each queue with its count in the current view.
import Link from "next/link";
import { ChevronDown, FolderInput, Settings2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";

export const QUEUES = ["Support", "Billing", "Technical"];

export function QueueMenu({ value, onChange, counts }: { value: string | null; onChange: (v: string | null) => void; counts: Record<string, number> }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Queue"
          className="hidden h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg md:flex"
        >
          <FolderInput className="size-4 shrink-0 text-textMuted" />
          <span className="hidden text-label leading-5 whitespace-nowrap text-textSecondary xl:inline">{value ?? "Every queue"}</span>
          <ChevronDown className="size-3.5 text-textMuted" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-56">
        <DropdownMenuLabel>Queues</DropdownMenuLabel>
        <DropdownMenuItem icon={<FolderInput />} selected={value === null} onSelect={() => onChange(null)}>
          Every queue
        </DropdownMenuItem>
        {QUEUES.map((q) => (
          <DropdownMenuItem key={q} icon={<FolderInput />} shortcut={counts[q] ?? 0} selected={value === q} onSelect={() => onChange(q)}>
            {q}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings/helpdesk">
            <Settings2 />
            Edit queues
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
