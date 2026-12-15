"use client";

// "Edit View" drawer on the Leads list: a menu of view settings, each opening a panel that
// slides in from the right (and back from the left).
import { useState } from "react";
import {
  ArrowLeft, ArrowUpDown, CalendarRange, Check, ChevronRight, CircleArrowDown, Columns3, LayoutDashboard, Link2, ListFilter, Lock, MoveHorizontal,
  RotateCcw, Rows3, SquareKanban, Table2, X, type LucideIcon,
} from "lucide-react";
import { Drawer, toast } from "@/components/overlay";
import { cn } from "@/components/ui";
import type { LeadColumn, RowHeight, SortState } from "./LeadsTable";
import "./leads.css";

export type Layout = "table" | "kanban" | "forecast";
export type ColWidth = "compact" | "default" | "wide";
export type Panel = "root" | "layout" | "cards" | "height" | "width" | "columns" | "filter" | "sort";

const TITLES: Record<Exclude<Panel, "root">, string> = {
  layout: "Edit Layout:",
  cards: "Edit Overview Cards:",
  height: "Edit Row Height:",
  width: "Edit Column Width:",
  columns: "Edit Columns:",
  filter: "Edit Filter:",
  sort: "Edit Sort:",
};

const ROW =
  "flex w-full items-center gap-2.5 px-3 text-left transition-colors hover:bg-panelBg focus-visible:bg-panelBg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";
const GROUP = "flex flex-col divide-y divide-borderDark overflow-hidden rounded-lg border border-borderDark";
const CAPTION = "text-tiny font-medium tracking-[0.04em] text-textMuted uppercase px-1";

function MenuRow({ icon: Icon, label, value, onClick, disabled }: { icon: LucideIcon; label: string; value?: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <li>
      <button type="button" disabled={disabled} onClick={onClick} className={cn(ROW, "h-10")}>
        <Icon className="size-4 shrink-0 text-textMuted" />
        {value !== undefined ? (
          <>
            <span className="shrink-0 text-label whitespace-nowrap text-textPrimary">{label}</span>
            <span className="min-w-0 flex-1 truncate text-right text-label text-textMuted">{value}</span>
            <ChevronRight className="size-4 shrink-0 text-textMuted" />
          </>
        ) : (
          <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{label}</span>
        )}
      </button>
    </li>
  );
}

type Opt<T> = { value: T; label: string; sub?: string; icon?: LucideIcon; dot?: boolean };

function Options<T extends string>({ label, items, value, onChange }: { label?: string; items: Opt<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <ul role="listbox" aria-label={label} className={GROUP}>
      {items.map((o) => {
        const Icon = o.icon;
        return (
          <li key={o.value} role="option" aria-selected={o.value === value}>
            <button type="button" onClick={() => onChange(o.value)} className={cn(ROW, o.sub ? "h-auto min-h-10 py-2" : "h-10")}>
              {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
              {o.dot && <span className="size-2 shrink-0 rounded-full bg-textMuted" />}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label text-textPrimary">{o.label}</span>
                {o.sub && <span className="truncate text-caption text-textMuted">{o.sub}</span>}
              </span>
              <Check
                className={cn(
                  "size-4 shrink-0 text-textPrimary transition-opacity duration-(--motion-base)",
                  o.value === value ? "opacity-100" : "opacity-0",
                )}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export type ViewState = {
  layout: Layout;
  cards: boolean;
  rowHeight: RowHeight;
  colWidth: ColWidth;
  hidden: Set<string>;
  filter: string;
  sort: SortState;
};

export function ManageView({
  open,
  onOpenChange,
  panel,
  onPanel,
  view,
  onView,
  columns,
  filters,
  widthsChanged,
  onResetWidths,
  onExport,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  panel: Panel;
  onPanel: (p: Panel) => void;
  view: ViewState;
  onView: (v: Partial<ViewState>) => void;
  columns: LeadColumn[];
  filters: { value: string; label: string; count: number }[];
  widthsChanged: boolean;
  onResetWidths: () => void;
  onExport: () => void;
}) {
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const go = (p: Panel) => {
    setDir(p === "root" ? "back" : "forward");
    onPanel(p);
  };
  const LAYOUTS: Opt<Layout>[] = [
    { value: "table", label: "Table", icon: Table2 },
    { value: "kanban", label: "Kanban", icon: SquareKanban },
    { value: "forecast", label: "Forecast", icon: CalendarRange },
  ];
  const layoutName = LAYOUTS.find((l) => l.value === view.layout)!.label;
  const filterName = filters.find((f) => f.value === view.filter)?.label ?? "All";
  const sortName = view.sort ? columns.find((c) => c.key === view.sort!.key)?.label ?? "Default" : "None";
  const shownAll = columns.every((c) => !view.hidden.has(c.key));
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const sortKeys = ["last", "company", "value", "prob", "close", "stage", "owner"];

  const header = (
    <div className="box-border flex h-tabbar w-full shrink-0 items-center gap-2 border-b border-borderDark py-2 pr-2 pl-2">
      {panel !== "root" && (
        <button
          type="button"
          onClick={() => go("root")}
          className="flex h-control shrink-0 animate-fade items-center gap-1 rounded-md pr-2 pl-1.5 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
        >
          <ArrowLeft className="size-4 text-textMuted" />
          Back
        </button>
      )}
      <h2 key={panel} className={cn("min-w-0 grow animate-fade truncate text-body leading-5 font-medium text-textPrimary", panel === "root" && "pl-2")}>
        {panel === "root" ? "Manage View:" : TITLES[panel]}
      </h2>
      <button
        type="button"
        aria-label="Close"
        onClick={() => onOpenChange(false)}
        className="flex size-control-lg shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg"
      >
        <X className="size-4 text-textMuted" />
      </button>
    </div>
  );

  let body: React.ReactNode;
  if (panel === "root") {
    body = (
      <div className="flex flex-col gap-3 overflow-y-auto p-3">
        <ul className={GROUP}>
          <MenuRow icon={Rows3} label="Layout" value={layoutName} onClick={() => go("layout")} />
          <MenuRow
            icon={Link2}
            label="Copy Link"
            onClick={() => {
              void navigator.clipboard?.writeText(window.location.href).catch(() => {});
              toast({ icon: <Link2 />, message: "Link to view copied" });
            }}
          />
          <MenuRow icon={LayoutDashboard} label="Overview Cards" value={view.cards ? "Show" : "Hide"} onClick={() => go("cards")} />
        </ul>
        {view.layout === "table" && (
          <>
            <ul className={GROUP}>
              <MenuRow icon={Rows3} label="Row Height" value={cap(view.rowHeight)} onClick={() => go("height")} />
              <MenuRow icon={MoveHorizontal} label="Column Width" value={cap(view.colWidth)} onClick={() => go("width")} />
              <MenuRow icon={RotateCcw} label="Reset Column Width" disabled={!widthsChanged} onClick={onResetWidths} />
            </ul>
            <ul className={GROUP}>
              <MenuRow icon={Columns3} label="Columns" value={shownAll ? "Show All" : `${columns.length - view.hidden.size} of ${columns.length}`} onClick={() => go("columns")} />
              <MenuRow icon={ListFilter} label="Filter" value={filterName} onClick={() => go("filter")} />
              <MenuRow icon={ArrowUpDown} label="Sort" value={sortName} onClick={() => go("sort")} />
            </ul>
          </>
        )}
        {view.layout !== "table" && (
          <ul className={GROUP}>
            <MenuRow icon={ListFilter} label="Filter" value={filterName} onClick={() => go("filter")} />
            <MenuRow icon={ArrowUpDown} label="Sort" value={sortName} onClick={() => go("sort")} />
          </ul>
        )}
        <ul className={GROUP}>
          <MenuRow icon={CircleArrowDown} label="Export Table" onClick={onExport} />
        </ul>
      </div>
    );
  } else if (panel === "columns") {
    body = (
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-label text-textSecondary">{shownAll ? "All columns shown" : `${columns.length - view.hidden.size} of ${columns.length} shown`}</span>
            <button
              type="button"
              onClick={() => onView({ hidden: shownAll ? new Set(columns.slice(1).map((c) => c.key)) : new Set() })}
              className="text-caption text-textMuted transition-colors hover:text-textPrimary"
            >
              {shownAll ? "Deselect all" : "Select all"}
            </button>
          </div>
          <ul className={GROUP}>
            {columns.map((c, i) => {
              const locked = i === 0;
              const on = !view.hidden.has(c.key);
              const Icon = c.icon;
              return (
                <li key={c.key}>
                  <label className={cn(ROW.replace(" hover:bg-panelBg", ""), "h-10", locked ? "cursor-default" : "cursor-pointer hover:bg-panelBg")}>
                    <input
                      type="checkbox"
                      className="crm-check"
                      checked={on}
                      disabled={locked}
                      onChange={(e) => {
                        const hidden = new Set(view.hidden);
                        if (e.target.checked) hidden.delete(c.key);
                        else hidden.add(c.key);
                        onView({ hidden });
                      }}
                    />
                    <Icon className="size-4 shrink-0 text-textMuted" />
                    <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.label}</span>
                    {locked && <Lock className="size-3.5 shrink-0 text-textMuted" />}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  } else if (panel === "sort") {
    const items: Opt<string>[] = [
      { value: "", label: "Default" },
      ...sortKeys.map((k) => ({ value: k, label: columns.find((c) => c.key === k)?.label ?? k })),
    ];
    body = (
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
        <div className="flex flex-col gap-2">
          <span className={CAPTION}>Sort by</span>
          <Options label="Sort by" items={items} value={view.sort?.key ?? ""} onChange={(k) => onView({ sort: k ? { key: k, dir: view.sort?.dir ?? "asc" } : null })} />
        </div>
        <div className="flex flex-col gap-2">
          <span className={CAPTION}>Direction</span>
          <div className={cn("overflow-hidden rounded-lg border border-borderDark transition-opacity", view.sort ? "opacity-100" : "opacity-45")}>
            <button
              type="button"
              role="switch"
              aria-checked={view.sort?.dir === "desc"}
              disabled={!view.sort}
              onClick={() => view.sort && onView({ sort: { key: view.sort.key, dir: view.sort.dir === "desc" ? "asc" : "desc" } })}
              className={cn(ROW, "h-auto min-h-10 py-2")}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label text-textPrimary">Descending</span>
                <span className="truncate text-caption text-textMuted">{view.sort ? "Largest or latest first" : "Pick a field to sort by first"}</span>
              </span>
              <span
                className={cn(
                  "relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base)",
                  view.sort?.dir === "desc" ? "bg-brand" : "bg-borderDark",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth",
                    view.sort?.dir === "desc" && "translate-x-3.5",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  } else {
    const panels = {
      layout: <Options label="Layout" items={LAYOUTS} value={view.layout} onChange={(v) => onView({ layout: v })} />,
      cards: (
        <Options
          label="Overview Cards"
          items={[
            { value: "show", label: "Show", sub: "Key numbers above the list" },
            { value: "hide", label: "Hide", sub: "More room for the list" },
          ]}
          value={view.cards ? "show" : "hide"}
          onChange={(v) => onView({ cards: v === "show" })}
        />
      ),
      height: (
        <Options<RowHeight>
          label="Row Height"
          items={[
            { value: "compact", label: "Compact", sub: "More rows on screen" },
            { value: "default", label: "Default", sub: "Balanced for reading" },
            { value: "comfortable", label: "Comfortable", sub: "Extra room around each row" },
          ]}
          value={view.rowHeight}
          onChange={(v) => onView({ rowHeight: v })}
        />
      ),
      width: (
        <Options<ColWidth>
          label="Column Width"
          items={[
            { value: "compact", label: "Compact", sub: "Narrower columns, fewer scrolls" },
            { value: "default", label: "Default", sub: "Each column's standard width" },
            { value: "wide", label: "Wide", sub: "Roomier columns for long values" },
          ]}
          value={view.colWidth}
          onChange={(v) => onView({ colWidth: v })}
        />
      ),
      filter: (
        <Options
          label="Filter"
          items={filters.map((f) => ({ value: f.value, label: f.label, sub: `${f.count} lead${f.count === 1 ? "" : "s"}`, dot: true }))}
          value={view.filter}
          onChange={(v) => onView({ filter: v })}
        />
      ),
    } as const;
    body = (
      <div className="overflow-y-auto p-3">
        <div className="flex flex-col gap-2">{panels[panel]}</div>
      </div>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} label="Manage View" width={400} minWidth={340} header={null}>
      {header}
      <div key={panel} className={cn("flex min-h-0 flex-1 flex-col", dir === "forward" ? "leads-mv-forward" : "leads-mv-back")}>
        {body}
      </div>
    </Drawer>
  );
}
