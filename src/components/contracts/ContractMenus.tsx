"use client";

// Menus on a contract record: run a workflow, filter and log activities, sort invoices.
import { useState } from "react";
import { Check, FilePenLine, Hourglass, Mail, Phone, Plus, SquareText, TextSearch, TimerReset, Users, type LucideIcon } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/overlay";

type Workflow = [name: string, when: string, icon: LucideIcon];

const WORKFLOWS: Workflow[] = [
  ["Big renewals to finance", "Contract enters renewal window", TimerReset],
  ["Book renewal QBRs", "Contract enters renewal window", TimerReset],
  ["Celebrate new deals", "Contract is signed · paused", FilePenLine],
  ["Enterprise onboarding", "Contract is signed", FilePenLine],
  ["Enterprise renewal plan", "Contract enters renewal window", TimerReset],
  ["Flag manual renewals", "Contract enters renewal window", TimerReset],
  ["Intro the success manager", "Contract is signed · paused", FilePenLine],
  ["Last-month renewal alert", "Contract enters renewal window", TimerReset],
  ["Renewal reminders", "Contract enters renewal window", TimerReset],
  ["Starter upgrade nudge", "Contract enters renewal window · paused", TimerReset],
  ["Sync signed deals", "Contract is signed · paused", FilePenLine],
  ["Thank-you from the founder", "Contract is signed · paused", FilePenLine],
  ["Welcome new customers", "Contract is signed", FilePenLine],
];

/** Workflows a quote can run (record top bar on a quote). */
export const QUOTE_WORKFLOWS: Workflow[] = [
  ["Call when a quote is viewed twice", "Quote is viewed", TextSearch],
  ["Nudge quotes before they end", "Quote is about to end", Hourglass],
];

/** Workflow list behind the top bar's workflow button. */
export function WorkflowMenuItems({ label = "Run on this contract", items = WORKFLOWS }: { label?: string; items?: Workflow[] }) {
  return (
    <>
      <DropdownMenuLabel>{label}</DropdownMenuLabel>
      {items.map(([name, when, I]) => (
        <DropdownMenuItem
          key={name}
          description={when}
          className="h-8 whitespace-nowrap"
          icon={
            <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
              <I className="size-3.5" />
            </span>
          }
        >
          {name}
        </DropdownMenuItem>
      ))}
      <DropdownMenuSeparator />
      <DropdownMenuItem icon={<Plus />}>New workflow</DropdownMenuItem>
    </>
  );
}

const KINDS = ["Notes", "Messages", "Emails", "Tasks", "Contracts", "Payments", "Calls & meetings", "Workflows"];

/** "Filters" on the Activities tab: which kinds of activity to show. */
export function ActivityFilterMenu({ trigger }: { trigger: React.ReactElement }) {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(KINDS.map((k) => [k, true])));
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-56">
        <DropdownMenuLabel>Show</DropdownMenuLabel>
        {KINDS.map((k) => (
          <DropdownMenuItem
            key={k}
            role="menuitemcheckbox"
            aria-checked={on[k]}
            inset
            onSelect={(e) => {
              e.preventDefault();
              setOn((o) => ({ ...o, [k]: !o[k] }));
            }}
            icon={<span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">{on[k] && <Check className="size-4" />}</span>}
          >
            {k}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The chevron beside "Log activity". */
export function LogMenu({ trigger }: { trigger: React.ReactElement }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6}>
        <DropdownMenuLabel>Log a</DropdownMenuLabel>
        <DropdownMenuItem icon={<SquareText />}>Note</DropdownMenuItem>
        <DropdownMenuItem icon={<Phone />}>Call</DropdownMenuItem>
        <DropdownMenuItem icon={<Users />}>Meeting</DropdownMenuItem>
        <DropdownMenuItem icon={<Mail />}>Email</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const INVOICE_SORTS = ["Newest first", "Oldest first", "Largest amount", "Due soonest"] as const;
export type InvoiceSort = (typeof INVOICE_SORTS)[number];

/** Sort on the Invoices tab. */
export function InvoiceSortMenu({ value, onChange, trigger }: { value: InvoiceSort; onChange: (v: InvoiceSort) => void; trigger: React.ReactElement }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6}>
        {INVOICE_SORTS.map((s) => (
          <DropdownMenuItem key={s} onSelect={() => onChange(s)} shortcut={value === s ? <Check className="size-4 text-textPrimary" /> : undefined}>
            {s}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
