"use client";

// "Edit View" drawer on the Quotes and Contracts lists: a menu of view settings, each opening a
// sub-view that slides in from the right (and back from the left).
import { useState } from "react";
import {
  ArrowLeft, ArrowUpDown, Check, ChevronRight, CircleArrowDown, Columns3, LayoutDashboard, Link2, ListFilter, Lock, MoveHorizontal, RotateCcw,
  Rows3, X, type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { Drawer } from "@/components/overlay";
import { notify } from "./Toast";

type View = "root" | "layout" | "cards" | "height" | "width" | "columns" | "filter" | "sort";
export type RowHeight = "default" | "compact" | "comfortable";
export type ColWidth = "compact" | "default" | "wide";
export type ViewSort = { key: string; desc: boolean };

const TITLES: Record<Exclude<View, "root">, string> = {
  layout: "Layout",
  cards: "Overview Cards",
  height: "Row Height",
  width: "Column Width",
  columns: "Columns",
  filter: "Filter",
  sort: "Sort",
};

const ROW_BTN =
  "flex w-full items-center gap-2.5 px-3 text-left transition-colors hover:bg-panelBg focus-visible:bg-panelBg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";
const GROUP = "flex flex-col divide-y divide-borderDark overflow-hidden rounded-lg border border-borderDark";
const CAPTION = "px-1 text-tiny font-medium tracking-[0.04em] text-textMuted uppercase";

function MenuRow({ icon: Icon, label, value, onClick, disabled }: { icon: LucideIcon; label: string; value?: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <li>
      <button type="button" disabled={disabled} onClick={onClick} className={cn(ROW_BTN, "h-10")}>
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

type Option<T> = { value: T; label: string; sub?: string; icon?: LucideIcon; dot?: string };

function Options<T extends string>({ label, items, value, onChange }: { label?: string; items: Option<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <ul role="listbox" aria-label={label} className={GROUP}>
      {items.map((o) => (
        <li key={o.value} role="option" aria-selected={o.value === value}>
          <button type="button" onClick={() => onChange(o.value)} className={cn(ROW_BTN, o.sub ? "h-auto min-h-10 py-2" : "h-10")}>
            {o.icon && <o.icon className="size-4 shrink-0 text-textMuted" />}
            {o.dot && <span className={cn("size-2 shrink-0 rounded-full", o.dot)} />}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-label text-textPrimary">{o.label}</span>
              {o.sub && <span className="truncate text-caption text-textMuted">{o.sub}</span>}
            </span>
            <Check className={cn("size-4 shrink-0 text-textPrimary transition-opacity duration-(--motion-base)", o.value === value ? "opacity-100" : "opacity-0")} />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ManageView({
  open,
  onClose,
  cards,
  onCards,
  rowHeight,
  onRowHeight,
  colWidth,
  onColWidth,
  columns,
  hidden,
  onHidden,
  filter,
  filters,
  onFilter,
  sorts,
  sort,
  onSort,
  onExport,
  layout,
}: {
  open: boolean;
  onClose: () => void;
  cards: boolean;
  onCards: (v: boolean) => void;
  rowHeight: RowHeight;
  onRowHeight: (v: RowHeight) => void;
  colWidth: ColWidth;
  onColWidth: (v: ColWidth) => void;
  columns: { key: string; label: string; icon?: LucideIcon }[];
  hidden: string[];
  onHidden: (v: string[]) => void;
  filter: string;
  filters: Option<string>[];
  onFilter: (v: string) => void;
  /** First entry is "Default". */
  sorts: { key: string; label: string }[];
  sort: ViewSort;
  onSort: (s: ViewSort) => void;
  onExport: () => void;
  /** Table or board, for lists that have both. */
  layout?: { value: string; items: Option<string>[]; onChange: (v: string) => void };
}) {
  const [view, setView] = useState<View>("root");
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const go = (v: View) => {
    setDir(v === "root" ? "back" : "forward");
    setView(v);
  };
  const close = () => {
    onClose();
    setTimeout(() => setView("root"), 300);
  };
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const sortLabel = sorts.find((s) => s.key === sort.key)?.label ?? "Default";
  const shown = columns.length - hidden.length;

  return (
    <Drawer
      open={open}
      onOpenChange={(v) => !v && close()}
      label="Manage View"
      width={400}
      minWidth={340}
      header={null}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="box-border flex h-tabbar w-full shrink-0 items-center gap-2 border-b border-borderDark py-2 pr-2 pl-2">
          {view !== "root" && (
            <button
              type="button"
              onClick={() => go("root")}
              className="flex h-control shrink-0 animate-fade items-center gap-1 rounded-md pr-2 pl-1.5 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <ArrowLeft className="size-4 text-textMuted" />
              Back
            </button>
          )}
          <h2 key={view} className={cn("min-w-0 grow animate-fade truncate text-body leading-5 font-medium text-textPrimary", view === "root" && "pl-2")}>
            {view === "root" ? "Manage View:" : `Edit ${TITLES[view]}:`}
          </h2>
          <button type="button" aria-label="Close" onClick={close} className="flex size-control-lg shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg">
            <X className="size-4 text-textMuted" />
          </button>
        </div>
        <div key={view} className={cn("flex min-h-0 flex-1 flex-col", dir === "forward" ? "qc-mv-forward" : "qc-mv-back")}>
          {view === "root" && (
            <div className="flex flex-col gap-3 overflow-y-auto p-3">
              <ul className={GROUP}>
                {layout && <MenuRow icon={Rows3} label="Layout" value={layout.items.find((l) => l.value === layout.value)?.label} onClick={() => go("layout")} />}
                <MenuRow icon={Link2} label="Copy Link" onClick={() => (navigator.clipboard?.writeText(location.href).catch(() => {}), notify(<Link2 />, "Link to view copied"))} />
                <MenuRow icon={LayoutDashboard} label="Overview Cards" value={cards ? "Show" : "Hide"} onClick={() => go("cards")} />
              </ul>
              <ul className={GROUP}>
                <MenuRow icon={Rows3} label="Row Height" value={cap(rowHeight)} onClick={() => go("height")} />
                <MenuRow icon={MoveHorizontal} label="Column Width" value={cap(colWidth)} onClick={() => go("width")} />
                <MenuRow icon={RotateCcw} label="Reset Column Width" disabled={colWidth === "default"} onClick={() => onColWidth("default")} />
              </ul>
              <ul className={GROUP}>
                <MenuRow icon={Columns3} label="Columns" value={hidden.length ? `${shown} of ${columns.length}` : "Show All"} onClick={() => go("columns")} />
                <MenuRow icon={ListFilter} label="Filter" value={filters.find((f) => f.value === filter)?.label} onClick={() => go("filter")} />
                <MenuRow icon={ArrowUpDown} label="Sort" value={sort.key === "default" ? "None" : `${sortLabel} ${sort.desc ? "↓" : "↑"}`} onClick={() => go("sort")} />
              </ul>
              <ul className={GROUP}>
                <MenuRow icon={CircleArrowDown} label="Export Table" onClick={onExport} />
              </ul>
            </div>
          )}
          {view !== "root" && view !== "columns" && view !== "sort" && (
            <div className="overflow-y-auto p-3">
              <div className="flex flex-col gap-2">
                {view === "cards" && (
                  <Options
                    value={cards ? "show" : "hide"}
                    onChange={(v) => onCards(v === "show")}
                    items={[
                      { value: "show", label: "Show", sub: "Key numbers above the list" },
                      { value: "hide", label: "Hide", sub: "More room for the list" },
                    ]}
                  />
                )}
                {view === "height" && (
                  <Options
                    value={rowHeight}
                    onChange={onRowHeight}
                    items={[
                      { value: "compact", label: "Compact", sub: "More rows on screen" },
                      { value: "default", label: "Default", sub: "Balanced for reading" },
                      { value: "comfortable", label: "Comfortable", sub: "Extra room around each row" },
                    ]}
                  />
                )}
                {view === "width" && (
                  <Options
                    value={colWidth}
                    onChange={onColWidth}
                    items={[
                      { value: "compact", label: "Compact", sub: "Narrower columns, fewer scrolls" },
                      { value: "default", label: "Default", sub: "Each column's standard width" },
                      { value: "wide", label: "Wide", sub: "Roomier columns for long values" },
                    ]}
                  />
                )}
                {view === "filter" && <Options value={filter} onChange={onFilter} items={filters} />}
                {view === "layout" && layout && <Options value={layout.value} onChange={layout.onChange} items={layout.items} />}
              </div>
            </div>
          )}
          {view === "columns" && (
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-label text-textSecondary">{hidden.length ? `${shown} of ${columns.length} columns shown` : "All columns shown"}</span>
                  <button
                    type="button"
                    onClick={() => onHidden(hidden.length ? [] : columns.slice(1).map((c) => c.key))}
                    className="text-caption text-textMuted transition-colors hover:text-textPrimary"
                  >
                    {hidden.length ? "Select all" : "Deselect all"}
                  </button>
                </div>
                <ul className={GROUP}>
                  {columns.map((c, i) => {
                    const locked = i === 0;
                    const on = !hidden.includes(c.key);
                    const I = c.icon;
                    return (
                      <li key={c.key}>
                        <label title={locked ? "This column always shows" : undefined} className={cn(ROW_BTN, "h-10", locked ? "cursor-default hover:bg-transparent" : "cursor-pointer")}>
                          <input
                            type="checkbox"
                            className="crm-check"
                            disabled={locked}
                            checked={on}
                            onChange={() => onHidden(on ? [...hidden, c.key] : hidden.filter((k) => k !== c.key))}
                          />
                          {I && <I className="size-4 shrink-0 text-textMuted" />}
                          <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.label}</span>
                          {locked && <Lock className="size-3.5 shrink-0 text-textMuted" />}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
          {view === "sort" && (
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
              <div className="flex flex-col gap-2">
                <span className={CAPTION}>Sort by</span>
                <Options label="Sort by" value={sort.key} onChange={(k) => onSort({ ...sort, key: k })} items={sorts.map((s) => ({ value: s.key, label: s.label }))} />
              </div>
              <div className="flex flex-col gap-2">
                <span className={CAPTION}>Direction</span>
                <div className={cn("overflow-hidden rounded-lg border border-borderDark transition-opacity", sort.key === "default" && "pointer-events-none opacity-45")}>
                  <button type="button" role="switch" aria-checked={sort.desc} onClick={() => onSort({ ...sort, desc: !sort.desc })} className={cn(ROW_BTN, "h-auto min-h-10 py-2")}>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-label text-textPrimary">Descending</span>
                      <span className="truncate text-caption text-textMuted">{sort.key === "default" ? "Pick a field to sort by first" : "Largest or latest first"}</span>
                    </span>
                    <span className={cn("relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base)", sort.desc ? "bg-brand" : "bg-borderDark")}>
                      <span className={cn("absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth", sort.desc && "translate-x-3.5")} />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
}
