"use client";

// "Manage View" drawer for the App Library: layout, copy link, filter, sort and export, plus the
// table-only rows (row height, column width, columns) while the table is showing.
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowUpDown, Check, ChevronRight, CircleArrowDown, Columns3, LayoutGrid, Link2, ListFilter, Lock, MoveHorizontal,
  RotateCcw, Rows3, Table2, X, type LucideIcon,
} from "lucide-react";
import { Drawer } from "@/components/overlay";
import { cn } from "@/components/ui";

const ROW =
  "flex w-full items-center gap-2.5 px-3 text-left transition-colors hover:bg-panelBg focus-visible:bg-panelBg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";
const LIST = "flex flex-col divide-y divide-borderDark overflow-hidden rounded-lg border border-borderDark";
const CAPS = "text-tiny font-medium tracking-[0.04em] text-textMuted uppercase px-1";

export type AppsColumn = { key: string; label: string; icon: LucideIcon; locked?: boolean };
type Option = { value: string; label: string; caption?: string };
export type AppsView = {
  layout: "cards" | "table";
  rowHeight: "compact" | "default" | "comfortable";
  colWidth: "compact" | "default" | "wide";
  hidden: Set<string>;
  filter: "all" | "connected";
  sortKey: string | null;
  sortDesc: boolean;
};

type Page = "root" | "layout" | "rowHeight" | "colWidth" | "columns" | "filter" | "sort";

const ROW_HEIGHTS: Option[] = [
  { value: "compact", label: "Compact", caption: "More rows on screen" },
  { value: "default", label: "Default", caption: "Balanced for reading" },
  { value: "comfortable", label: "Comfortable", caption: "Extra room around each row" },
];
const COL_WIDTHS: Option[] = [
  { value: "compact", label: "Compact", caption: "Narrower columns, fewer scrolls" },
  { value: "default", label: "Default", caption: "Each column's standard width" },
  { value: "wide", label: "Wide", caption: "Roomier columns for long values" },
];
const TITLES: Record<Page, string> = {
  root: "Manage View:",
  layout: "Edit Layout:",
  rowHeight: "Edit Row Height:",
  colWidth: "Edit Column Width:",
  columns: "Edit Columns:",
  filter: "Edit Filter:",
  sort: "Edit Sort:",
};

function NavRow({ icon: Icon, label, value, onClick, disabled, note }: { icon: LucideIcon; label: string; value?: string; onClick?: () => void; disabled?: boolean; note?: string | null }) {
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
          <>
            <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{label}</span>
            {note && (
              <span className="flex animate-fade items-center gap-1 text-caption text-textMuted">
                <Check className="size-3.5" />
                {note}
              </span>
            )}
          </>
        )}
      </button>
    </li>
  );
}

function Choices({ options, value, onPick, icons, label }: { options: Option[]; value: string; onPick: (v: string) => void; icons?: Record<string, LucideIcon>; label?: string }) {
  return (
    <ul role="listbox" aria-label={label} className={LIST}>
      {options.map((o) => {
        const on = o.value === value;
        const Icon = icons?.[o.value];
        return (
          <li key={o.value} role="option" aria-selected={on}>
            <button type="button" onClick={() => onPick(o.value)} className={cn(ROW, o.caption ? "h-auto min-h-10 py-2" : "h-10")}>
              {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label text-textPrimary">{o.label}</span>
                {o.caption && <span className="truncate text-caption text-textMuted">{o.caption}</span>}
              </span>
              <Check className={cn("size-4 shrink-0 text-textPrimary transition-opacity duration-(--motion-base)", on ? "opacity-100" : "opacity-0")} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function AppsManageView({
  open,
  onClose,
  view,
  setView,
  columns,
  counts,
  onExport,
}: {
  open: boolean;
  onClose: () => void;
  view: AppsView;
  setView: (v: AppsView) => void;
  columns: AppsColumn[];
  counts: { all: number; connected: number };
  onExport: () => void;
}) {
  const [page, setPage] = useState<Page>("root");
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const [note, setNote] = useState<"copy" | "export" | null>(null);
  const noteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(noteTimer.current), []);

  const set = (p: Partial<AppsView>) => setView({ ...view, ...p });
  const go = (p: Page) => {
    setDir(p === "root" ? "back" : "forward");
    setPage(p);
  };
  const flash = (n: "copy" | "export") => {
    setNote(n);
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => setNote(null), 1600);
  };
  const close = () => {
    onClose();
    setTimeout(() => {
      setPage("root");
      setDir("forward");
    }, 300);
  };

  const table = view.layout === "table";
  const shown = columns.filter((c) => !view.hidden.has(c.key)).length;
  const label = (opts: Option[], v: string) => opts.find((o) => o.value === v)?.label ?? "";
  const filters: Option[] = [
    { value: "all", label: "All apps", caption: `${counts.all} apps` },
    { value: "connected", label: "Connected", caption: `${counts.connected} apps` },
  ];
  const sortFields: Option[] = [
    { value: "app", label: "App" },
    { value: "category", label: "Category" },
    { value: "status", label: "Status" },
  ];

  return (
    <Drawer
      open={open}
      onOpenChange={(v) => (v ? undefined : close())}
      label="Manage View"
      width={400}
      minWidth={340}
      header={
        <div className="box-border flex h-tabbar w-full shrink-0 items-center gap-2 border-b border-borderDark py-2 pr-2 pl-2">
          {page !== "root" && (
            <button
              key={`back-${page}`}
              type="button"
              onClick={() => go("root")}
              className="flex h-control shrink-0 animate-fade items-center gap-1 rounded-md pr-2 pl-1.5 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <ArrowLeft className="size-4 text-textMuted" />
              Back
            </button>
          )}
          <h2 key={page} className={cn("min-w-0 grow animate-fade truncate text-body leading-5 font-medium text-textPrimary", page === "root" && "pl-2")}>
            {TITLES[page]}
          </h2>
          <button type="button" aria-label="Close" onClick={close} className="flex size-control-lg shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg">
            <X className="size-4 text-textMuted" />
          </button>
        </div>
      }
    >
      <div key={page} className={cn("flex min-h-0 flex-1 flex-col", dir === "forward" ? "ap-forward" : "ap-back")}>
        {page === "root" && (
          <div className="flex flex-col gap-3 overflow-y-auto p-3">
            <ul className={LIST}>
              <NavRow icon={Rows3} label="Layout" value={table ? "Table" : "Cards"} onClick={() => go("layout")} />
              <NavRow
                icon={Link2}
                label="Copy Link"
                note={note === "copy" ? "Copied" : null}
                onClick={() => {
                  navigator.clipboard?.writeText(location.href).catch(() => {});
                  flash("copy");
                }}
              />
            </ul>
            {table && (
              <ul className={LIST}>
                <NavRow icon={Rows3} label="Row Height" value={label(ROW_HEIGHTS, view.rowHeight)} onClick={() => go("rowHeight")} />
                <NavRow icon={MoveHorizontal} label="Column Width" value={label(COL_WIDTHS, view.colWidth)} onClick={() => go("colWidth")} />
                <NavRow icon={RotateCcw} label="Reset Column Width" disabled={view.colWidth === "default"} onClick={() => set({ colWidth: "default" })} />
              </ul>
            )}
            <ul className={LIST}>
              {table && <NavRow icon={Columns3} label="Columns" value={shown === columns.length ? "Show All" : `${shown} of ${columns.length}`} onClick={() => go("columns")} />}
              <NavRow icon={ListFilter} label="Filter" value={label(filters, view.filter)} onClick={() => go("filter")} />
              <NavRow icon={ArrowUpDown} label="Sort" value={view.sortKey ? label(sortFields, view.sortKey) : "None"} onClick={() => go("sort")} />
            </ul>
            <ul className={LIST}>
              <NavRow
                icon={CircleArrowDown}
                label="Export Table"
                note={note === "export" ? "Downloaded" : null}
                onClick={() => {
                  onExport();
                  flash("export");
                }}
              />
            </ul>
          </div>
        )}
        {page === "layout" && (
          <div className="overflow-y-auto p-3">
            <div className="flex flex-col gap-2">
              <Choices
                options={[
                  { value: "cards", label: "Cards" },
                  { value: "table", label: "Table" },
                ]}
                icons={{ cards: LayoutGrid, table: Table2 }}
                value={view.layout}
                onPick={(v) => set({ layout: v as AppsView["layout"] })}
              />
            </div>
          </div>
        )}
        {page === "rowHeight" && (
          <div className="overflow-y-auto p-3">
            <div className="flex flex-col gap-2">
              <Choices options={ROW_HEIGHTS} value={view.rowHeight} onPick={(v) => set({ rowHeight: v as AppsView["rowHeight"] })} />
            </div>
          </div>
        )}
        {page === "colWidth" && (
          <div className="overflow-y-auto p-3">
            <div className="flex flex-col gap-2">
              <Choices options={COL_WIDTHS} value={view.colWidth} onPick={(v) => set({ colWidth: v as AppsView["colWidth"] })} />
            </div>
          </div>
        )}
        {page === "filter" && (
          <div className="overflow-y-auto p-3">
            <div className="flex flex-col gap-2">
              <Choices options={filters} value={view.filter} onPick={(v) => set({ filter: v as AppsView["filter"] })} />
            </div>
          </div>
        )}
        {page === "columns" && (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-label text-textSecondary">{shown === columns.length ? "All columns shown" : `${shown} of ${columns.length} columns shown`}</span>
                <button
                  type="button"
                  onClick={() => set({ hidden: shown === columns.length ? new Set(columns.filter((c) => !c.locked).map((c) => c.key)) : new Set() })}
                  className="text-caption text-textMuted transition-colors hover:text-textPrimary"
                >
                  {shown === columns.length ? "Deselect all" : "Select all"}
                </button>
              </div>
              <ul className={LIST}>
                {columns.map((c) => (
                  <li key={c.key}>
                    <label title={c.locked ? "This column always shows" : undefined} className={cn(ROW, "h-10", c.locked ? "cursor-default hover:bg-transparent" : "cursor-pointer")}>
                      <input
                        type="checkbox"
                        className="crm-check"
                        disabled={c.locked}
                        checked={!view.hidden.has(c.key)}
                        onChange={(e) => {
                          const h = new Set(view.hidden);
                          if (e.target.checked) h.delete(c.key);
                          else h.add(c.key);
                          set({ hidden: h });
                        }}
                      />
                      <c.icon className="size-4 shrink-0 text-textMuted" />
                      <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.label}</span>
                      {c.locked && <Lock className="size-3.5 shrink-0 text-textMuted" />}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {page === "sort" && (
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
            <div className="flex flex-col gap-2">
              <span className={CAPS}>Sort by</span>
              <Choices
                label="Sort by"
                options={[{ value: "", label: "Default" }, ...sortFields]}
                value={view.sortKey ?? ""}
                onPick={(v) => set({ sortKey: v || null, sortDesc: v ? view.sortDesc : false })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <span className={CAPS}>Direction</span>
              <div className={cn("overflow-hidden rounded-lg border border-borderDark transition-opacity", !view.sortKey && "opacity-45")}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={view.sortDesc}
                  disabled={!view.sortKey}
                  onClick={() => set({ sortDesc: !view.sortDesc })}
                  className={cn(ROW, "h-auto min-h-10 py-2")}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-label text-textPrimary">Descending</span>
                    <span className="truncate text-caption text-textMuted">{view.sortKey ? "Largest or latest first" : "Pick a field to sort by first"}</span>
                  </span>
                  <span className={cn("relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base)", view.sortDesc ? "bg-brand" : "bg-borderDark")}>
                    <span
                      className={cn(
                        "absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth",
                        view.sortDesc && "translate-x-3.5",
                      )}
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
