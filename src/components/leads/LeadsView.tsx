"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Target, Table2, SquareKanban, CalendarRange, Settings2, CircleArrowDown, Plus, CircleDot, UserRound, Tag, ClipboardCopy, Trash2, Check, ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { FilterTabs, Segmented, StatStrip, SelectionBar, SelectionDivider, cn } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, toast } from "@/components/overlay";
import type { Lead, LeadStage } from "@/data/leads";
import { HeaderSearch, ToolButton, money, STAGE_DOT } from "./parts";
import { LeadsTable, LEAD_COLUMNS, sortLeads } from "./LeadsTable";
import { ManageView, type ColWidth, type Layout, type Panel, type ViewState } from "./ManageView";
import { Board } from "./Board";
import { Forecast } from "./Forecast";
import { NewLead } from "./NewLead";
import { OWNERS, addTag, moveStage, removeLeads, setOwner, useLeadStore } from "./store";

export type LeadTab = "open" | "mine" | "won" | "lost" | "all";

const isOpen = (l: Lead) => l.stage !== "Won" && l.stage !== "Lost";
const FILTERS: Record<LeadTab, (l: Lead) => boolean> = {
  open: isOpen,
  mine: (l) => l.ownerName === "Jane Moore" && isOpen(l),
  won: (l) => l.stage === "Won",
  lost: (l) => l.stage === "Lost",
  all: () => true,
};
const TAB_LABEL: Record<LeadTab, string> = { open: "Open", mine: "My leads", won: "Won", lost: "Lost", all: "All" };
const BOARD_STAGES: Record<LeadTab, LeadStage[]> = {
  open: ["New", "Qualified", "Proposal", "Negotiation"],
  mine: ["New", "Qualified", "Proposal", "Negotiation"],
  won: ["Won"],
  lost: ["Lost"],
  all: ["New", "Qualified", "Proposal", "Negotiation", "Won", "Lost"],
};
const WIDTH_FACTOR: Record<ColWidth, number> = { compact: 0.8, default: 1, wide: 1.25 };

function summary(all: Lead[]) {
  const open = all.filter(isOpen);
  const pipe = open.reduce((a, l) => a + l.value, 0);
  const weighted = open.reduce((a, l) => a + (l.value * l.prob) / 100, 0);
  return [
    { label: "Open pipeline", value: money(pipe), caption: `${open.length} open leads` },
    { label: "Weighted", value: money(weighted), caption: "Value × probability" },
    { label: "Win rate", value: "60%", caption: "6 of 10 closed in 90 days" },
    { label: "Days to close", value: "43", caption: "Average for won leads" },
  ];
}

/** Footer figure per column: click to show it, click again to hide it. */
const CALC: Record<string, [string, (rows: Lead[]) => string]> = {
  company: ["Count", (r) => String(r.length)],
  stage: ["Open", (r) => String(r.filter(isOpen).length)],
  value: ["Total", (r) => money(r.reduce((a, l) => a + l.value, 0))],
  prob: ["Weighted", (r) => money(r.reduce((a, l) => a + (l.value * l.prob) / 100, 0))],
  close: ["Count", (r) => String(r.filter((l) => l.close).length)],
  contact: ["Count", (r) => String(r.filter((l) => l.contact).length)],
  next: ["Count", (r) => String(r.filter((l) => l.next).length)],
  source: ["Unique", (r) => String(new Set(r.map((l) => l.source)).size)],
  owner: ["Unique", (r) => String(new Set(r.map((l) => l.ownerName)).size)],
  last: ["Count", (r) => String(r.length)],
};

function CalcCell({ on, onToggle, label, value }: { on: boolean; onToggle: () => void; label: string; value: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex size-full items-center gap-2.5 text-left text-textMuted opacity-70 transition-opacity hover:opacity-100"
    >
      <ChevronDown className={cn("size-4 shrink-0 transition-transform", on && "-rotate-90")} />
      <span key={String(on)} className="animate-fade truncate text-label">
        {on ? (
          <>
            {label} <span className="tabular-nums">{value}</span>
          </>
        ) : (
          "Calculate"
        )}
      </span>
    </button>
  );
}

type BarButtonProps = { icon: LucideIcon; label?: string; ariaLabel?: string; danger?: boolean; done?: boolean; confirm?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>;

/** Selection bar button with the reference's extra states: a green tick after a bulk change and the red "Delete 2?" confirm. */
function BarButton({ icon: Icon, label, ariaLabel, danger, done, confirm, ...rest }: BarButtonProps) {
  const text = confirm ?? label;
  return (
    <button
      type="button"
      title={ariaLabel ?? label}
      aria-label={ariaLabel ?? label}
      className={cn(
        "flex h-9 shrink-0 items-center gap-2 rounded-lg text-label whitespace-nowrap text-neutral-200 transition-colors focus-visible:bg-white/10 focus-visible:outline-none disabled:pointer-events-none disabled:text-neutral-500 data-[state=open]:bg-white/10",
        text ? "px-2.5" : "w-9 justify-center px-0",
        confirm ? "bg-red-500/15 hover:bg-red-500/25" : "hover:bg-white/10",
      )}
      {...rest}
    >
      {done ? <Check className="size-4 text-green-400" /> : <Icon className={cn("size-4", danger ? "text-red-400" : "text-neutral-400")} />}
      {confirm ? <span className="text-red-300">{confirm}</span> : label && <span className="hidden md:inline">{label}</span>}
    </button>
  );
}

function downloadCsv(rows: Lead[]) {
  const cell = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`;
  const head = LEAD_COLUMNS.map((c) => cell(c.label)).join(",");
  const body = rows.map((l) => [l.company, l.stage, l.value, `${l.prob}%`, l.close, `${l.contact} · ${l.role}`, l.next, l.source, l.ownerName, l.last].map(cell).join(","));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([[head, ...body].join("\n")], { type: "text/csv" }));
  a.download = "leads-2026-10-27.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function LeadsView() {
  const router = useRouter();
  const { leads } = useLeadStore();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [order, setOrder] = useState<string[]>(LEAD_COLUMNS.map((c) => c.key));
  const [calc, setCalc] = useState<Set<string>>(new Set());
  const [view, setViewState] = useState<ViewState>({ layout: "table", cards: true, rowHeight: "default", colWidth: "default", hidden: new Set(), filter: "open", sort: null });
  const [drawer, setDrawer] = useState(false);
  const [panel, setPanel] = useState<Panel>("root");
  const [newOpen, setNewOpen] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const doneTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const setView = (v: Partial<ViewState>) => setViewState((s) => ({ ...s, ...v }));
  const tab = view.filter as LeadTab;

  const counts = useMemo(() => Object.fromEntries(Object.entries(FILTERS).map(([k, f]) => [k, leads.filter(f).length])) as Record<LeadTab, number>, [leads]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = leads.filter(FILTERS[tab]).filter((l) => !q || [l.company, l.contact, l.role, l.next, l.source, l.ownerName, l.stage].some((s) => s.toLowerCase().includes(q)));
    return sortLeads(base, view.sort);
  }, [leads, tab, query, view.sort]);
  const columns = useMemo(
    () =>
      order
        .map((k) => LEAD_COLUMNS.find((c) => c.key === k)!)
        .filter((c) => !view.hidden.has(c.key))
        .map((c) => ({ ...c, width: Math.round(c.width * WIDTH_FACTOR[view.colWidth]) })),
    [order, view.hidden, view.colWidth],
  );

  useEffect(() => setConfirmDelete(false), [selected]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selected.size && !document.querySelector("[data-radix-popper-content-wrapper], [role=dialog][data-state=open]")) setSelected(new Set());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const flash = (k: string) => {
    setDone(k);
    clearTimeout(doneTimer.current);
    doneTimer.current = setTimeout(() => setDone(null), 1800);
  };
  const ids = [...selected];
  const n = ids.length;
  const picked = rows.filter((r) => selected.has(r.id));
  const move = (key: string, to: "left" | "right" | "start" | "end") =>
    setOrder((o) => {
      const vis = o.filter((k) => !view.hidden.has(k));
      const i = vis.indexOf(key);
      const j = to === "left" ? i - 1 : to === "right" ? i + 1 : to === "start" ? 1 : vis.length - 1;
      if (j < 1 || j >= vis.length || i === 0) return o;
      const next = vis.filter((k) => k !== key);
      next.splice(j, 0, key);
      return [...next, ...o.filter((k) => view.hidden.has(k))];
    });
  const filters = (Object.keys(TAB_LABEL) as LeadTab[]).map((k) => ({ value: k, label: TAB_LABEL[k], count: counts[k] }));

  return (
    <>
      <TopBar icon={<Target className="size-4 shrink-0 text-textMuted" />} title="Leads" center={<HeaderSearch label="Search leads" value={query} onChange={setQuery} />} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">
          <FilterTabs<LeadTab>
            label="Leads"
            value={tab}
            onChange={(t) => {
              setView({ filter: t });
              setSelected(new Set());
            }}
            items={filters.map((f) => ({ value: f.value, label: f.label, count: f.count }))}
          />
          <div className="flex shrink-0 flex-row items-center gap-1">
            <Segmented<Layout>
              variant="icon"
              label="Layout"
              value={view.layout}
              onChange={(v) => setView({ layout: v })}
              items={[
                { value: "table", icon: Table2, ariaLabel: "Table view" },
                { value: "kanban", icon: SquareKanban, ariaLabel: "Kanban view" },
                { value: "forecast", icon: CalendarRange, ariaLabel: "Forecast view" },
              ]}
            />
            <ToolButton
              icon={Settings2}
              className="hidden md:flex"
              onClick={() => {
                setPanel("root");
                setDrawer(true);
              }}
            >
              Edit View
            </ToolButton>
            <div className="mx-1 hidden h-4 w-hairline shrink-0 bg-borderDark md:block" />
            <div className="hidden shrink-0 flex-row items-center gap-1 md:flex">
              <ToolButton icon={CircleArrowDown} onClick={() => downloadCsv(rows)}>
                Export
              </ToolButton>
              <div className="mx-1 h-4 w-hairline shrink-0 bg-borderDark" />
            </div>
            <button
              type="button"
              onClick={() => setNewOpen(true)}
              className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40 md:flex"
            >
              <Plus className="size-4 shrink-0" />
              New lead
            </button>
          </div>
        </div>

        <div
          className={cn(
            "grid shrink-0 transition-[grid-template-rows,opacity] duration-(--motion-panel) ease-smooth motion-reduce:transition-none",
            view.cards ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <StatStrip label="Pipeline summary" items={summary(leads)} />
          </div>
        </div>

        {view.layout === "table" && (
          <LeadsTable
            rows={rows}
            columns={columns}
            widths={widths}
            onWidth={(k, w) => setWidths((s) => ({ ...s, [k]: w }))}
            rowHeight={view.rowHeight}
            selected={selected}
            onSelected={setSelected}
            onRowClick={(l) => router.push(`/leads/${l.id}`)}
            sort={view.sort}
            onSort={(s) => setView({ sort: s })}
            onMove={move}
            onHide={(k) => setView({ hidden: new Set([...view.hidden, k]) })}
            onFilter={() => {
              setPanel("filter");
              setDrawer(true);
            }}
            footerCell={(k) => {
              const [label, fn] = CALC[k];
              return (
                <CalcCell
                  on={calc.has(k)}
                  label={label}
                  value={fn(rows)}
                  onToggle={() =>
                    setCalc((s) => {
                      const x = new Set(s);
                      if (x.has(k)) x.delete(k);
                      else x.add(k);
                      return x;
                    })
                  }
                />
              );
            }}
          />
        )}
        {view.layout === "kanban" && <Board rows={rows} stages={BOARD_STAGES[tab]} />}
        {view.layout === "forecast" && <Forecast rows={rows} />}

        <SelectionBar count={n} noun="lead" onClear={() => setSelected(new Set())}>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <BarButton icon={CircleDot} label="Stage" done={done === "stage"} />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-56">
              <DropdownMenuLabel>Move to</DropdownMenuLabel>
              {(["New", "Qualified", "Proposal", "Negotiation"] as LeadStage[]).map((s) => (
                <DropdownMenuItem
                  key={s}
                  icon={<span className={cn("size-2 shrink-0 rounded-full", STAGE_DOT[s])} />}
                  onSelect={() => {
                    moveStage(ids, s);
                    flash("stage");
                  }}
                >
                  {s}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <BarButton icon={UserRound} label="Owner" done={done === "owner"} />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-56">
              <DropdownMenuLabel>Owner</DropdownMenuLabel>
              {OWNERS.map((o) => (
                <DropdownMenuItem
                  key={o.name}
                  onSelect={() => {
                    setOwner(ids, o.name);
                    flash("owner");
                  }}
                >
                  {o.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <BarButton icon={Tag} label="Tag" done={done === "tag"} />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-56">
              <DropdownMenuLabel>Add tag</DropdownMenuLabel>
              {["Hot", "Enterprise", "Upsell", "Partner"].map((t) => (
                <DropdownMenuItem
                  key={t}
                  onSelect={() => {
                    addTag(ids, t);
                    flash("tag");
                  }}
                >
                  {t}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <SelectionDivider />
          <BarButton
            icon={CircleArrowDown}
            label="Export"
            done={done === "export"}
            onClick={() => {
              downloadCsv(picked);
              flash("export");
            }}
          />
          <BarButton
            icon={ClipboardCopy}
            ariaLabel="Copy"
            onClick={() => {
              const text = picked.map((r) => [r.company, r.stage, money(r.value), r.contact].join("\t")).join("\n");
              void navigator.clipboard?.writeText(text).catch(() => {});
              toast({ icon: <ClipboardCopy />, message: `Copied ${n} lead${n === 1 ? "" : "s"}` });
            }}
          />
          <BarButton
            icon={Trash2}
            ariaLabel="Delete"
            danger
            confirm={confirmDelete ? `Delete ${n}?` : undefined}
            onClick={() => {
              if (!confirmDelete) return setConfirmDelete(true);
              removeLeads(ids);
              setSelected(new Set());
            }}
          />
        </SelectionBar>
      </div>
      <ManageView
        open={drawer}
        onOpenChange={setDrawer}
        panel={panel}
        onPanel={setPanel}
        view={view}
        onView={(v) => {
          if (v.filter) setSelected(new Set());
          setView(v);
        }}
        columns={LEAD_COLUMNS}
        filters={filters}
        widthsChanged={Object.keys(widths).length > 0}
        onResetWidths={() => setWidths({})}
        onExport={() => downloadCsv(rows)}
      />
      <NewLead open={newOpen} onOpenChange={setNewOpen} />
    </>
  );
}
