"use client";

// Top bar of a record page (person, ticket): close / previous / next, breadcrumb back to the list,
// then Run a workflow, Quick Chat, people viewing and help.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, CircleHelp, Plus, Workflow, X, type LucideIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";
import type { WorkflowMenu } from "@/data/helpdesk-menus";
import { iconFor } from "./icons";
import { Hairline, People, QuickChat } from "@/components/shell/TopBar";

const nav =
  "flex size-7 items-center justify-center rounded-md border border-borderDark text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary disabled:pointer-events-none disabled:opacity-40";

export function RecordHeader({
  noun,
  listHref,
  listLabel,
  icon: Icon,
  title,
  prevHref,
  nextHref,
  workflows,
}: {
  noun: string;
  listHref: string;
  listLabel: string;
  icon: LucideIcon;
  title: string;
  prevHref?: string;
  nextHref?: string;
  workflows: WorkflowMenu;
}) {
  const router = useRouter();
  return (
    <header className="relative box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between border-b border-borderDark bg-appBg px-2">
      <div className="flex min-w-0 items-center">
        <div className="mr-2 hidden shrink-0 items-center gap-1 md:flex" aria-label="Record navigation">
          <button
            type="button"
            aria-label={`Close ${noun}`}
            onClick={() => router.push(listHref)}
            className="mr-1 flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </button>
          <button type="button" aria-label={`Previous ${noun}`} disabled={!prevHref} onClick={() => prevHref && router.push(prevHref)} className={nav}>
            <ChevronUp className="size-4" />
          </button>
          <button type="button" aria-label={`Next ${noun}`} disabled={!nextHref} onClick={() => nextHref && router.push(nextHref)} className={nav}>
            <ChevronDown className="size-4" />
          </button>
        </div>
        <nav aria-label="Breadcrumb" className="flex min-w-0 animate-fade flex-row items-center gap-2 px-1.5">
          <Icon className="hidden size-4 shrink-0 text-textMuted md:inline" />
          <Link href={listHref} className="hidden text-label leading-5 whitespace-nowrap text-textMuted transition-colors hover:text-textSecondary md:inline">
            {listLabel}
          </Link>
          <span className="hidden text-label leading-5 text-textMuted md:inline">/</span>
          <span className="truncate text-label leading-5 font-medium whitespace-nowrap text-textPrimary">{title}</span>
        </nav>
      </div>
      <div className="flex grow flex-row items-center justify-end gap-1.5 overflow-x-auto">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Run a workflow"
              className="flex size-control shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
            >
              <Workflow className="size-4 text-textSecondary" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={6} className="w-72">
            <DropdownMenuLabel>{workflows.label}</DropdownMenuLabel>
            {workflows.items.map((w) => {
              const Icon = iconFor(w.icon);
              return (
                <DropdownMenuItem
                  key={w.title}
                  icon={
                    <span className="flex shrink-0 items-center justify-center rounded-md size-6 bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                      <Icon className="size-3.5" />
                    </span>
                  }
                  description={w.sub}
                >
                  {w.title}
                </DropdownMenuItem>
              );
            })}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/workflows">
                <Plus />
                New workflow
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <QuickChat />
        <Hairline />
        <People />
        <Hairline />
        <button type="button" title="Help" aria-label="Help" className="hidden size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg md:flex">
          <CircleHelp className="size-4 shrink-0 text-textMuted" />
        </button>
      </div>
    </header>
  );
}
