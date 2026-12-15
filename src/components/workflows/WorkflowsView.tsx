"use client";

// The Workflows list: status tabs, table or cards, templates, view settings.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CircleArrowDown,
  CircleUser,
  Clock,
  LayoutGrid,
  LayoutTemplate,
  Link2,
  List,
  ListChecks,
  Network,
  Plus,
  Power,
  Settings2,
  TriangleAlert,
  Workflow as WorkflowIcon,
  Zap,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { FilterTabs, Segmented, avatarBg, cn } from "@/components/ui";
import type { Workflow } from "@/data/workflows";
import { HeaderSearch } from "@/components/documents/HeaderSearch";
import { ManageView, type ViewState } from "@/components/documents/ManageView";
import { useToast } from "@/components/documents/overlays";
import { RecordTable, type RecordColumn, type Sort } from "@/components/documents/RecordTable";
import "@/components/documents/documents.css";
import { WfIcon } from "./icons";
import { ConnectBadge, StepChips, WfSwitch } from "./parts";
import { updateWorkflow, useWorkflows } from "./store";
import { TemplatesDialog } from "./TemplatesDialog";

type StatusTab = "all" | "on" | "paused";

const STATUS: { value: StatusTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "on", label: "On" },
  { value: "paused", label: "Paused" },
];

function columns(toggle: (w: Workflow, on: boolean) => void): RecordColumn<Workflow>[] {
  return [
    {
      key: "workflow",
      label: "Workflow",
      icon: WorkflowIcon,
      width: 300,
      sticky: true,
      sortValue: (w) => w.name,
      render: (w) => <span className="truncate text-label text-textPrimary">{w.name}</span>,
    },
    {
      key: "status",
      label: "Status",
      icon: Power,
      width: 130,
      sortValue: (w) => (w.on ? 0 : 1),
      render: (w) => (
        <span className="flex items-center gap-2">
          <WfSwitch on={w.on} label={`${w.name} on`} onChange={(v) => toggle(w, v)} />
          <span className="text-caption text-textMuted">{w.on ? "On" : "Paused"}</span>
        </span>
      ),
    },
    {
      key: "trigger",
      label: "Trigger",
      icon: Zap,
      width: 260,
      sortValue: (w) => w.trigger,
      render: (w) => <span className="truncate text-label text-textPrimary">{w.trigger}</span>,
    },
    {
      key: "schedule",
      label: "Schedule",
      icon: CalendarClock,
      width: 190,
      sortValue: (w) => w.schedule,
      render: (w) => (
        <span className={cn("truncate text-label", w.schedule === "When it happens" ? "text-textMuted" : "text-textPrimary")}>{w.schedule}</span>
      ),
    },
    {
      key: "steps",
      label: "Steps",
      icon: ListChecks,
      width: 200,
      sortValue: (w) => w.chips.length,
      render: (w) => (
        <span className="flex min-w-0 items-center gap-2">
          <StepChips chips={w.chips} />
          {w.connect && <ConnectBadge />}
        </span>
      ),
    },
    {
      key: "last-run",
      label: "Last run",
      icon: Clock,
      width: 170,
      sortValue: (w) => w.lastRun,
      render: (w) => (
        <span className={cn("truncate text-label tabular-nums", w.lastRun === "Never" ? "text-textMuted" : "text-textPrimary")}>{w.lastRun}</span>
      ),
    },
    {
      key: "owner",
      label: "Owner",
      icon: CircleUser,
      width: 200,
      sortValue: (w) => w.owner,
      render: (w) => (
        <span className="flex min-w-0 items-center gap-2">
          <span className="size-4 shrink-0 rounded-full" style={avatarBg(w.avatar)} />
          <span className="truncate text-label text-textPrimary">{w.owner}</span>
        </span>
      ),
    },
  ];
}

/** Card icon tile tints (cyan and amber use the 700 text shade, as in the reference). */
const CARD_TONE: Record<string, string> = {
  violet: "bg-violet-50 text-violet-600 ring-violet-200/70 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/25",
  orange: "bg-orange-50 text-orange-600 ring-orange-200/70 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/25",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/25",
  blue: "bg-blue-50 text-blue-600 ring-blue-200/70 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/25",
  cyan: "bg-cyan-50 text-cyan-700 ring-cyan-200/70 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-500/25",
  amber: "bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/25",
  sky: "bg-sky-50 text-sky-600 ring-sky-200/70 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/25",
};
const CARD_DOT: Record<string, string> = {
  violet: "bg-violet-500",
  orange: "bg-orange-500",
  emerald: "bg-emerald-500",
  blue: "bg-blue-500",
  cyan: "bg-cyan-500",
  amber: "bg-amber-500",
  sky: "bg-sky-500",
};

function WorkflowCard({ w, toggle }: { w: Workflow; toggle: (w: Workflow, on: boolean) => void }) {
  const tone = w.on ? w.card.tone : null;
  return (
    <li className="flex">
      <Link
        href={`/workflows/${w.id}`}
        className="group flex w-full flex-col gap-3.5 rounded-panel border border-borderDark bg-card p-4 shadow-xs transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:border-textMuted/40 hover:shadow-md aria-[current=true]:border-textMuted/60"
      >
        <span className="flex items-start gap-3">
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-[10px] ring-1 transition-[filter,opacity] ring-inset",
              tone ? CARD_TONE[tone] : "bg-panelBg text-textMuted ring-borderDark",
            )}
          >
            <WfIcon name={w.card.icon} className="size-[18px]" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-body leading-5 font-medium text-textPrimary">{w.name}</span>
            <span className="line-clamp-2 text-label leading-5 text-textSecondary">{w.description}</span>
          </span>
          <span className="flex shrink-0 pt-0.5">
            <WfSwitch on={w.on} label={`${w.name} on`} onChange={(v) => toggle(w, v)} />
          </span>
        </span>
        <span className="mt-auto flex min-w-0 items-center gap-2 rounded-lg bg-panelBg/70 py-1.5 pr-2.5 pl-1.5">
          <span className="flex shrink-0 items-center gap-1.5 rounded-md bg-appBg px-2 py-0.5 text-caption leading-5 text-textSecondary shadow-xs">
            <span className={cn("size-1.5 shrink-0 rounded-full", tone ? CARD_DOT[tone] : "bg-textMuted/50")} />
            <span className="truncate" title={w.card.pillTitle}>
              {w.card.pill}
            </span>
          </span>
          <span className={cn("flex shrink-0", !w.on && "opacity-60 grayscale")}>
            <StepChips chips={w.chips} max={3} />
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-1.5 text-caption text-textMuted">
            {w.connect ? (
              <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400" title="Connect Webhooks">
                <TriangleAlert className="size-3.5" />
                Connect
              </span>
            ) : (
              <>
                <Clock className="size-3.5" />
                {w.lastRun}
              </>
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}

const SORT_FIELDS = [
  { value: "workflow", label: "Workflow" },
  { value: "status", label: "Status" },
  { value: "trigger", label: "Trigger" },
  { value: "schedule", label: "Schedule" },
  { value: "last-run", label: "Last run" },
  { value: "owner", label: "Owner" },
];

const VIEW_KEY = "poneglyph:workflows-view";

export function WorkflowsView() {
  const router = useRouter();
  const all = useWorkflows();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [templates, setTemplates] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [view, setView] = useState<ViewState>({
    layout: "table",
    rowHeight: "default",
    colWidth: "default",
    hidden: new Set(),
    filter: "all",
    sortKey: null,
    sortDesc: false,
  });

  // The layout (table or cards) is remembered per browser, like the reference.
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(VIEW_KEY) ?? "null");
      if (v?.layout === "cards" || v?.layout === "table") setView((cur) => ({ ...cur, layout: v.layout }));
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (restored) localStorage.setItem(VIEW_KEY, JSON.stringify({ layout: view.layout }));
  }, [restored, view.layout]);

  const toggle = (w: Workflow, on: boolean) => updateWorkflow(w.id, { on });
  const cols = columns(toggle);
  const tab = view.filter as StatusTab;
  const sort: Sort = view.sortKey ? { key: view.sortKey, dir: view.sortDesc ? "desc" : "asc" } : null;

  const scoped = all.filter((w) => !query || `${w.name} ${w.description} ${w.trigger}`.toLowerCase().includes(query.toLowerCase()));
  const count = (t: StatusTab) => (t === "all" ? scoped.length : scoped.filter((w) => (t === "on" ? w.on : !w.on)).length);
  const rows = tab === "all" ? scoped : scoped.filter((w) => (tab === "on" ? w.on : !w.on));

  return (
    <>
      <TopBar
        icon={<Network className="size-4 shrink-0 text-textMuted" />}
        title="Workflows"
        center={<HeaderSearch value={query} onChange={setQuery} placeholder="Search workflows" />}
      />
      <div data-dw="" className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">
          <FilterTabs
            label="Status"
            items={STATUS.map((s) => ({ ...s, count: count(s.value) }))}
            value={tab}
            onChange={(v) => setView({ ...view, filter: v })}
          />
          <div className="flex shrink-0 items-center gap-2">
            <Segmented
              variant="icon"
              label="Layout"
              value={view.layout}
              onChange={(v) => setView({ ...view, layout: v })}
              items={[
                { value: "cards", icon: LayoutGrid, ariaLabel: "Cards view" },
                { value: "table", icon: List, ariaLabel: "Table view" },
              ]}
            />
            <button
              type="button"
              title="Edit view"
              onClick={() => setDrawer(true)}
              className="hidden h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg md:flex"
            >
              <Settings2 className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Edit View</span>
            </button>
            <button
              type="button"
              onClick={() => setTemplates(true)}
              className="hidden h-control items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary shadow-xs transition-colors hover:bg-panelBg md:flex"
            >
              <LayoutTemplate className="size-4 text-textMuted" />
              Templates
            </button>
            <button
              type="button"
              onClick={() => router.push("/workflows/new")}
              className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40 sm:flex"
            >
              <Plus className="size-4 shrink-0" />
              New workflow
            </button>
          </div>
        </div>
        {view.layout === "table" ? (
          <div key="table" className="flex min-h-0 flex-1 animate-fade flex-col">
            <RecordTable
              label="Workflows"
              columns={cols.filter((c) => !view.hidden.has(c.key))}
              rows={rows}
              rowKey={(w) => w.id}
              onRowClick={(w) => router.push(`/workflows/${w.id}`)}
              sort={sort}
              onSort={(s) => setView({ ...view, sortKey: s?.key ?? null, sortDesc: s?.dir === "desc" })}
            />
          </div>
        ) : (
          <div key="cards" className="min-h-0 flex-1 animate-fade overflow-y-auto">
            <ul className="grid w-full grid-cols-1 gap-4 p-4 md:grid-cols-2 md:p-6 xl:grid-cols-3">
              {rows.map((w) => (
                <WorkflowCard key={w.id} w={w} toggle={toggle} />
              ))}
            </ul>
          </div>
        )}
        <ManageView
          open={drawer}
          onClose={() => setDrawer(false)}
          view={view}
          setView={setView}
          cardsHideTable
          columns={cols.map((c) => ({ key: c.key, label: c.label, icon: c.icon, locked: c.key === "workflow" }))}
          filters={STATUS.map((s) => ({ value: s.value, label: s.label, caption: `${count(s.value)} workflows` }))}
          sortFields={SORT_FIELDS}
          onCopyLink={() => toast({ icon: Link2, text: "Link to this view copied" })}
          onExport={() => toast({ icon: CircleArrowDown, text: "Exported Workflows.csv" })}
        />
      </div>
      <TemplatesDialog open={templates} onOpenChange={setTemplates} />
    </>
  );
}
