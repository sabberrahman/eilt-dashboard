"use client";

// One contract: details and terms on the left, nine record tabs on the right.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown, ChartColumn, FileText, LifeBuoy, ListOrdered, PenLine, Presentation, Receipt, ScrollText, SquareCheck, StickyNoteCheck,
} from "lucide-react";
import { DetailTabs } from "@/components/ui/tabs";
import { cn } from "@/components/ui/cn";
import type { ContractDetail as C } from "@/data/contracts-types";
import type { DetailRow } from "@/data/quotes-types";
import { AsideButton, DetailRows } from "@/components/quotes/DetailRows";
import { RecordTopBar } from "@/components/quotes/RecordTopBar";
import {
  ActivitiesTab, BoardsTab, DocumentsTab, InvoicesTab, LineItemsTab, OverviewTab, SignersTab, TasksTab, TicketsTab,
} from "./ContractTabs";
import { AddCardDrawer } from "./AddCardDrawer";
import { WorkflowMenuItems } from "./ContractMenus";

type Tab = "overview" | "activities" | "lines" | "invoices" | "signers" | "tickets" | "tasks" | "documents" | "boards";

// The sample data's "today": signing a contract starts its term on this date.
const TODAY = "Oct 27, 2026";
const YEAR_ON = "Oct 27, 2027";

/** Rows after "Send for signature" or "Mark as signed". */
function withStage(rows: DetailRow[], sent: boolean, signed: boolean): DetailRow[] {
  return rows.map((r): DetailRow => {
    if (r.label === "Status" && signed) return { ...r, parts: [{ k: "badge", text: "Active", tone: "green" }] };
    if (r.label === "Status" && sent) return { ...r, parts: [{ k: "badge", text: "Awaiting signature", tone: "blue" }] };
    if (signed && r.label === "Start") return { ...r, parts: [{ k: "text", text: TODAY }] };
    if (signed && r.label === "Ends") return { ...r, parts: [{ k: "date", text: YEAR_ON, sub: "in 365 days" }] };
    return r;
  });
}

export function ContractDetail({ c, prev, next }: { c: C; prev?: string; next?: string }) {
  const [left, setLeft] = useState<"details" | "terms">("details");
  const [tab, setTab] = useState<Tab>("overview");
  const [fav, setFav] = useState(false);
  const [signed, setSigned] = useState<string | undefined>();
  const [sent, setSent] = useState(false);
  const [adding, setAdding] = useState(false);
  const customer = c.logo.href.split("/").pop() ?? "";
  const router = useRouter();

  const onAction = (label: string) => {
    if (label === "Favorite") setFav((f) => !f);
    else if (label === "Mark as signed") setSigned(TODAY);
    else if (label === "Send for signature") setSent(true);
    else if (label === "Summarise") router.push("/");
  };

  // A draft becomes "awaiting signature" when sent, and every contract drops its signing button once signed.
  const actions = c.actions
    .map((a) => (sent && a.label === "Send for signature" ? { ...a, icon: "badge-check", label: "Mark as signed" } : a))
    .filter((a) => !(signed && a.label === "Mark as signed"));
  const rows = withStage(c.rows, sent, !!signed);
  const stage = signed ? undefined : sent ? "Awaiting signature" : undefined;
  const count = (k: string) => c.counts[k];

  return (
    <>
      <RecordTopBar
        icon={StickyNoteCheck}
        list="Contracts"
        listHref="/contracts"
        noun="contract"
        title={c.id}
        sub={c.title}
        workflowTitle="Run a workflow on this contract"
        workflows={<WorkflowMenuItems />}
        prev={prev}
        next={next}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <aside className="flex w-full shrink-0 flex-col border-b border-borderDark lg:w-[var(--aside-w,391px)] lg:overflow-y-auto lg:border-r lg:border-b-0">
          <div className="flex flex-col gap-5 border-b border-borderDark p-5 pb-6">
            <Link
              href={c.logo.href}
              title={c.logo.label.replace(/^Open /, "")}
              aria-label={c.logo.label}
              className={cn("size-[29px] shrink-0 rounded-md border border-borderDark transition-opacity hover:opacity-85", `mesh-g${c.logo.mesh}`)}
            />
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <h1 className="text-title leading-6 font-medium text-textPrimary">{c.title}</h1>
                <span className="text-label leading-5 text-textMuted tabular-nums">{c.id}</span>
              </div>
              <div className="flex flex-row flex-wrap items-center gap-2">
                {actions.map((a) => (
                  <AsideButton
                    key={a.label}
                    iconName={a.icon}
                    label={a.label}
                    pressed={a.label === "Favorite" ? fav : undefined}
                    onClick={() => onAction(a.label)}
                  />
                ))}
              </div>
            </div>
          </div>
          <DetailTabs
            label="Contract"
            value={left}
            onChange={setLeft}
            items={[
              { value: "details", label: "Details", icon: FileText },
              { value: "terms", label: "Terms", icon: ScrollText },
            ]}
          />
          {left === "details" ? (
            <DetailRows rows={rows} />
          ) : (
            <dl className="flex animate-fade-in flex-col gap-4 px-5 py-6">
              {c.terms.map(([k, v]) => (
                <div key={k} className="flex flex-col gap-1">
                  <dt className="text-caption leading-4 text-textMuted">{k}</dt>
                  <dd className="text-label leading-5 text-textPrimary">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </aside>
        <div className="relative hidden w-0 shrink-0 lg:block">
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize profile panel"
            tabIndex={0}
            title="Drag to resize · double-click to reset"
            className="absolute inset-y-0 -left-1 z-20 w-2 cursor-ew-resize transition-colors outline-none hover:bg-textMuted/20 focus-visible:bg-textMuted/20"
          />
        </div>
        <section className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
          <DetailTabs
            label="Contract record"
            scroll
            value={tab}
            onChange={setTab}
            items={[
              { value: "overview", label: "Overview", icon: ChartColumn },
              { value: "activities", label: "Activities", icon: ArrowUpDown },
              { value: "lines", label: "Line items", icon: ListOrdered },
              { value: "invoices", label: "Invoices", icon: Receipt, count: count("Invoices") },
              { value: "signers", label: "Signers", icon: PenLine },
              { value: "tickets", label: "Tickets", icon: LifeBuoy, count: count("Tickets") },
              { value: "tasks", label: "Tasks", icon: SquareCheck, count: count("Tasks") },
              { value: "documents", label: "Documents", icon: FileText, count: count("Documents") },
              { value: "boards", label: "Boards", icon: Presentation, count: count("Boards") },
            ]}
          />
          {tab === "overview" && <OverviewTab c={c} onAddCard={() => setAdding(true)} />}
          {tab === "activities" && <ActivitiesTab c={c} />}
          {tab === "lines" && <LineItemsTab c={c} />}
          {tab === "invoices" && <InvoicesTab c={c} customer={customer} stage={stage} />}
          {tab === "signers" && <SignersTab c={c} signed={signed} sent={sent} />}
          {tab === "tickets" && <TicketsTab c={c} />}
          {tab === "tasks" && <TasksTab c={c} />}
          {tab === "documents" && <DocumentsTab c={c} />}
          {tab === "boards" && <BoardsTab />}
        </section>
      </div>
      <AddCardDrawer open={adding} onClose={() => setAdding(false)} id={c.id} />
    </>
  );
}
