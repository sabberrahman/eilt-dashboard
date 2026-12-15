"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown, ChartColumn, ChevronDown, ChevronUp, CircleHelp, CircleUser, File, FilePenLine, FileText, LifeBuoy, Mail,
  Presentation, Receipt, SlidersHorizontal, SquareCheck, Users, Workflow, X,
} from "lucide-react";
import { Hairline, People, QuickChat } from "@/components/shell/TopBar";
import { DetailTabs } from "@/components/ui";
import type { CustomerDetail } from "@/data/customers-detail-types";
import { CustomerAside } from "./Aside";
import { Overview } from "./Overview";
import { ContractsTab, QuotesTab, TicketsTab } from "./RecordTabs";
import { BillingTab } from "./Billing";
import { ActivitiesTab } from "./Activities";
import { EmailsTab, TasksTab, DocumentsTab, BoardsTab } from "./WorkTabs";
import { MembersTab } from "./Members";
import { CustomerSettings } from "./Settings";

type RightTab = "overview" | "contracts" | "quotes" | "billing" | "tickets" | "activities" | "emails" | "tasks" | "documents" | "boards" | "members" | "settings";

function RecordHeader({ c, prev, next }: { c: CustomerDetail; prev: number | null; next: number | null }) {
  const router = useRouter();
  const nav =
    "flex size-7 items-center justify-center rounded-md border border-borderDark text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary disabled:pointer-events-none disabled:opacity-40";
  return (
    <header className="relative box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between border-b border-borderDark bg-appBg px-2">
      <div className="flex min-w-0 items-center">
        <div className="mr-2 hidden shrink-0 items-center gap-1 md:flex" aria-label="Record navigation">
          <button
            type="button"
            aria-label="Close customer"
            onClick={() => router.push("/customers")}
            className="mr-1 flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </button>
          <button type="button" aria-label="Previous customer" disabled={!prev} onClick={() => prev && router.push(`/customers/${prev}`)} className={nav}>
            <ChevronUp className="size-4" />
          </button>
          <button type="button" aria-label="Next customer" disabled={!next} onClick={() => next && router.push(`/customers/${next}`)} className={nav}>
            <ChevronDown className="size-4" />
          </button>
        </div>
        <nav aria-label="Breadcrumb" className="flex min-w-0 animate-fade flex-row items-center gap-2 px-1.5">
          <Users className="hidden size-4 shrink-0 text-textMuted md:inline" />
          <Link href="/customers" className="hidden text-label leading-5 whitespace-nowrap text-textMuted transition-colors hover:text-textSecondary md:inline">
            Customers
          </Link>
          <span className="hidden text-label leading-5 text-textMuted md:inline">/</span>
          <span className="truncate text-label leading-5 font-medium whitespace-nowrap text-textPrimary">{c.name}</span>
        </nav>
      </div>
      <div className="flex grow flex-row items-center justify-end gap-1.5 overflow-x-auto">
        <button
          type="button"
          aria-label="Run a workflow"
          className="flex size-control shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
        >
          <Workflow className="size-4 text-textSecondary" />
        </button>
        <QuickChat />
        <Hairline />
        <People />
        <Hairline />
        <button type="button" aria-label="Help" className="hidden size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg md:flex">
          <CircleHelp className="size-4 shrink-0 text-textMuted" />
        </button>
      </div>
    </header>
  );
}

export function CustomerRecord({ c, prev, next }: { c: CustomerDetail; prev: number | null; next: number | null }) {
  const [tab, setTab] = useState<RightTab>("overview");
  const n = c.counts;
  const items: { value: RightTab; label: string; icon: typeof File; count?: number }[] = [
    { value: "overview", label: "Overview", icon: ChartColumn },
    { value: "contracts", label: "Contracts", icon: FilePenLine, count: n.Contracts },
    { value: "quotes", label: "Quotes", icon: FilePenLine, count: n.Quotes },
    { value: "billing", label: "Billing", icon: Receipt },
    { value: "tickets", label: "Tickets", icon: LifeBuoy, count: n.Tickets },
    { value: "activities", label: "Activities", icon: ArrowUpDown },
    { value: "emails", label: "Emails", icon: Mail, count: n.Emails },
    { value: "tasks", label: "Tasks", icon: SquareCheck, count: n.Tasks },
    { value: "documents", label: "Documents", icon: FileText },
    { value: "boards", label: "Boards", icon: Presentation, count: n.Boards },
    { value: "members", label: "Members", icon: CircleUser },
    { value: "settings", label: "Settings", icon: SlidersHorizontal },
  ];
  const goBilling = () => setTab("billing");
  return (
    <>
      <RecordHeader c={c} prev={prev} next={next} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <CustomerAside c={c} onTickets={() => setTab("tickets")} />
        <section className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
          <DetailTabs items={items} value={tab} onChange={setTab} scroll />
          {tab === "overview" && <Overview key={c.id} c={c} onBilling={goBilling} />}
          {tab === "contracts" && <ContractsTab c={c} />}
          {tab === "quotes" && <QuotesTab c={c} />}
          {tab === "billing" && <BillingTab c={c} />}
          {tab === "tickets" && <TicketsTab c={c} />}
          {tab === "activities" && <ActivitiesTab c={c} />}
          {tab === "emails" && <EmailsTab c={c} />}
          {tab === "tasks" && <TasksTab c={c} />}
          {tab === "documents" && <DocumentsTab c={c} />}
          {tab === "boards" && <BoardsTab c={c} />}
          {tab === "members" && <MembersTab c={c} />}
          {tab === "settings" && <CustomerSettings c={c} />}
        </section>
      </div>
    </>
  );
}

