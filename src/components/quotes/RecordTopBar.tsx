"use client";

// Top bar of a quote or contract page: close / previous / next, a breadcrumb that links back to
// the list, and a workflow button ahead of Quick Chat. Built from the shell's exported parts
// because the shared TopBar has no slot before the breadcrumb or before Quick Chat.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, CircleQuestionMark, Workflow, X, type LucideIcon } from "lucide-react";
import { Hairline, People, QuickChat } from "@/components/shell/TopBar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/overlay";

const NAV_BTN =
  "flex size-7 items-center justify-center rounded-md border border-borderDark text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary disabled:pointer-events-none disabled:opacity-40";

export function RecordTopBar({
  icon: Icon,
  list,
  listHref,
  noun,
  title,
  sub,
  workflowTitle = "Run a workflow",
  workflows,
  prev,
  next,
}: {
  icon: LucideIcon;
  list: string;
  listHref: string;
  noun: string;
  title: string;
  /** Muted "· Scale plan subscription" after the title, from sm up. */
  sub?: string;
  workflowTitle?: string;
  /** Items of the workflow menu. */
  workflows?: React.ReactNode;
  prev?: string;
  next?: string;
}) {
  const router = useRouter();
  return (
    <header className="relative box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between border-b border-borderDark bg-appBg px-2">
      <div className="flex min-w-0 items-center">
        <div aria-label="Record navigation" className="mr-2 hidden shrink-0 items-center gap-1 md:flex">
          <button
            type="button"
            aria-label={`Close ${noun}`}
            title={`Close ${noun}`}
            onClick={() => router.push(listHref)}
            className="mr-1 flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </button>
          <button type="button" aria-label={`Previous ${noun}`} title={`Previous ${noun}`} disabled={!prev} onClick={() => prev && router.push(prev)} className={NAV_BTN}>
            <ChevronUp className="size-4" />
          </button>
          <button type="button" aria-label={`Next ${noun}`} title={`Next ${noun}`} disabled={!next} onClick={() => next && router.push(next)} className={NAV_BTN}>
            <ChevronDown className="size-4" />
          </button>
        </div>
        <nav aria-label="Breadcrumb" className="flex min-w-0 animate-fade flex-row items-center gap-2 px-1.5">
          <Icon className="hidden size-4 shrink-0 text-textMuted md:inline" />
          <Link href={listHref} className="hidden text-label leading-5 whitespace-nowrap text-textMuted transition-colors hover:text-textSecondary md:inline">
            {list}
          </Link>
          <span className="hidden text-label leading-5 text-textMuted md:inline">/</span>
          <span className="truncate text-label leading-5 font-medium whitespace-nowrap text-textPrimary">
            {title}
            {sub && <span className="hidden font-normal text-textMuted sm:inline"> · {sub}</span>}
          </span>
        </nav>
      </div>
      <div className="flex grow flex-row items-center justify-end gap-1.5 overflow-x-auto">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Run a workflow"
              title={workflowTitle}
              className="flex size-control shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
            >
              <Workflow className="size-4 text-textSecondary" />
            </button>
          </DropdownMenuTrigger>
          {workflows && (
            <DropdownMenuContent align="end" sideOffset={6} className="w-72">
              {workflows}
            </DropdownMenuContent>
          )}
        </DropdownMenu>
        <QuickChat />
        <Hairline />
        <People />
        <Hairline />
        <button type="button" aria-label="Help" title="Help" className="hidden size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg md:flex">
          <CircleQuestionMark className="size-4 shrink-0 text-textMuted" />
        </button>
      </div>
    </header>
  );
}
