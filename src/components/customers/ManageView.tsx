"use client";

// "Edit View" drawer on the Customers list: a menu of view settings; each row opens a panel that
// slides in from the right (and back from the left).
import { useState } from "react";
import {
  ArrowLeft, ArrowUpDown, Check, ChevronRight, CircleArrowDown, Columns3, Copy, LayoutDashboard, Link2, ListFilter, Lock, MoveHorizontal, PenLine,
  RotateCcw, Rows3, Group as GroupIcon, Trash2, Users, X, type LucideIcon,
} from "lucide-react";
import { Drawer, toast } from "@/components/overlay";
import { cn } from "@/components/ui";
import type { CustomerColumn, RowHeight } from "./CustomersTable";
import { CAPTION, FilterChips, GROUPS, NO_FILTERS, SORT_FIELDS, filterCount, type Filters, type GroupKey, type SortState } from "./filters";

export type ColWidth = "compact" | "default" | "wide";
type Panel = "root" | "name" | "share" | "cards" | "height" | "width" | "columns" | "filter" | "sort" | "group";

const TITLES: Record<Exclude<Panel, "root">, string> = {
  name: "Edit Name:",
  share: "Share View:",
  cards: "Edit Overview Cards:",
  height: "Edit Row Height:",
  width: "Edit Column Width:",
  columns: "Edit Columns:",
  filter: "Edit Filter:",
  sort: "Edit Sort:",
  group: "Edit Group:",
};

const ROW =
  "flex w-full items-center gap-2.5 px-3 text-left transition-colors hover:bg-panelBg focus-visible:bg-panelBg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";
const GROUP = "flex flex-col divide-y divide-borderDark overflow-hidden rounded-lg border border-borderDark";

function MenuRow({ icon: Icon, label, value, onClick, disabled, danger }: { icon: LucideIcon; label: string; value?: string; onClick?: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <li>
      <button type="button" disabled={disabled} onClick={onClick} className={cn(ROW, "h-10")}>
        <Icon className={cn("size-4 shrink-0", danger ? "text-red-500" : "text-textMuted")} />
        {value !== undefined ? (
          <>
            <span className="shrink-0 text-label whitespace-nowrap text-textPrimary">{label}</span>
            <span className="min-w-0 flex-1 truncate text-right text-label text-textMuted">{value}</span>
            <ChevronRight className="size-4 shrink-0 text-textMuted" />
          </>
        ) : (
          <span className={cn("min-w-0 flex-1 truncate text-label", danger ? "text-red-500" : "text-textPrimary")}>{label}</span>
        )}
      </button>
    </li>
  );
}

type Opt<T> = { value: T; label: string; sub?: string };

function Options<T extends string>({ label, items, value, onChange }: { label?: string; items: Opt<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <ul role="listbox" aria-label={label} className={GROUP}>
      {items.map((o) => (
        <li key={o.value} role="option" aria-selected={o.value === value}>
          <button type="button" onClick={() => onChange(o.value)} className={cn(ROW, o.sub ? "h-auto min-h-10 py-2" : "h-10")}>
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

export type ViewSettings = {
  name: string;
  shared: boolean;
  cards: boolean;
  rowHeight: RowHeight;
  colWidth: ColWidth;
  hidden: Set<string>;
  filters: Filters;
  sort: SortState;
  group: GroupKey | null;
};

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function ManageView({
  open,
  onOpenChange,
  view,
  onView,
  columns,
  shown,
  total,
  widthsChanged,
  onResetWidths,
  onExport,
  onDuplicate,
  onRemove,
  canRemove,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  view: ViewSettings;
  onView: (v: Partial<ViewSettings>) => void;
  columns: CustomerColumn[];
  shown: number;
  total: number;
  widthsChanged: boolean;
  onResetWidths: () => void;
  onExport: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const [panel, setPanel] = useState<Panel>("root");
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const [draft, setDraft] = useState(view.name);
  const go = (p: Panel) => {
    setDir(p === "root" ? "back" : "forward");
    if (p === "name") setDraft(view.name);
    setPanel(p);
  };
  const shownAll = columns.every((c) => !view.hidden.has(c.key));
  const nf = filterCount(view.filters);
  const sortName = view.sort ? (SORT_FIELDS.find((f) => f.key === view.sort!.key)?.label ?? "Default") : "None";
  const groupName = view.group ? (GROUPS.find((g) => g.key === view.group)?.label ?? "None") : "None";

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
          <MenuRow icon={PenLine} label="Name" value={view.name} onClick={() => go("name")} />
          <MenuRow icon={Users} label="Share View" value={view.shared ? "Workspace" : "Private"} onClick={() => go("share")} />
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
        <ul className={GROUP}>
          <MenuRow icon={Rows3} label="Row Height" value={cap(view.rowHeight)} onClick={() => go("height")} />
          <MenuRow icon={MoveHorizontal} label="Column Width" value={cap(view.colWidth)} onClick={() => go("width")} />
          <MenuRow icon={RotateCcw} label="Reset Column Width" disabled={!widthsChanged} onClick={onResetWidths} />
        </ul>
        <ul className={GROUP}>
          <MenuRow icon={Columns3} label="Columns" value={shownAll ? "Show All" : `${columns.length - view.hidden.size} of ${columns.length}`} onClick={() => go("columns")} />
          <MenuRow icon={ListFilter} label="Filter" value={nf ? `${nf} active` : "None"} onClick={() => go("filter")} />
          <MenuRow icon={ArrowUpDown} label="Sort" value={sortName} onClick={() => go("sort")} />
          <MenuRow icon={GroupIcon} label="Group" value={groupName} onClick={() => go("group")} />
        </ul>
        <ul className={GROUP}>
          <MenuRow icon={Copy} label="Duplicate View" onClick={onDuplicate} />
          <MenuRow icon={CircleArrowDown} label="Export Table" onClick={onExport} />
          <MenuRow icon={Trash2} label="Remove View" danger disabled={!canRemove} onClick={onRemove} />
        </ul>
      </div>
    );
  } else if (panel === "name") {
    body = (
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim()) onView({ name: draft.trim() });
            go("root");
          }}
        >
          <label htmlFor="view-name" className={cn(CAPTION, "px-1")}>
            View name
          </label>
          <input
            id="view-name"
            maxLength={40}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="h-control-lg w-full min-w-0 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted dark:[color-scheme:dark]"
          />
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => go("root")} className="h-button rounded-md px-3 text-label text-textSecondary transition-colors hover:bg-panelBg">
              Cancel
            </button>
            <button type="submit" disabled={!draft.trim()} className="h-button rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90 disabled:opacity-40">
              Save
            </button>
          </div>
        </form>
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
              const Icon = c.icon;
              return (
                <li key={c.key}>
                  <label className={cn(ROW.replace(" hover:bg-panelBg", ""), "h-10", locked ? "cursor-default hover:bg-transparent" : "cursor-pointer hover:bg-panelBg")}>
                    <input
                      type="checkbox"
                      className="crm-check"
                      checked={!view.hidden.has(c.key)}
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
  } else if (panel === "filter") {
    body = (
      <>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
          <div className="flex flex-col gap-5 px-1 pt-1">
            <FilterChips value={view.filters} onChange={(filters) => onView({ filters })} />
          </div>
        </div>
        <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-t border-borderDark px-4 py-2.5">
          <span className="text-caption text-textMuted tabular-nums">{shown === total ? `Showing all ${total} companies` : `Showing ${shown} of ${total} companies`}</span>
          <button
            type="button"
            disabled={!nf}
            onClick={() => onView({ filters: NO_FILTERS })}
            className="h-button rounded-md px-3 text-label text-textSecondary transition-colors hover:bg-panelBg disabled:opacity-40 disabled:hover:bg-transparent"
          >
            Clear
          </button>
        </div>
      </>
    );
  } else if (panel === "sort") {
    body = (
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
        <div className="flex flex-col gap-2">
          <span className={cn(CAPTION, "px-1")}>Sort by</span>
          <Options
            label="Sort by"
            items={[{ value: "", label: "Default" }, ...SORT_FIELDS.map((f) => ({ value: f.key, label: f.label }))]}
            value={view.sort?.key ?? ""}
            onChange={(k) => onView({ sort: k ? { key: k, dir: view.sort?.dir ?? "asc" } : null })}
          />
        </div>
        <div className="flex flex-col gap-2">
          <span className={cn(CAPTION, "px-1")}>Direction</span>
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
              <span className={cn("relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base)", view.sort?.dir === "desc" ? "bg-brand" : "bg-borderDark")}>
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
    const panels: Record<string, React.ReactNode> = {
      share: (
        <Options
          label="Share View"
          items={[
            { value: "private", label: "Private", sub: "Only you can see this view" },
            { value: "workspace", label: "Workspace", sub: "Everyone in the workspace can use it" },
          ]}
          value={view.shared ? "workspace" : "private"}
          onChange={(v) => onView({ shared: v === "workspace" })}
        />
      ),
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
      group: (
        <Options<string>
          label="Group"
          items={[{ value: "", label: "None" }, ...GROUPS.map((g) => ({ value: g.key, label: g.label }))]}
          value={view.group ?? ""}
          onChange={(v) => onView({ group: (v || null) as GroupKey | null })}
        />
      ),
    };
    body = (
      <div className="overflow-y-auto p-3">
        <div className="flex flex-col gap-2">{panels[panel]}</div>
      </div>
    );
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setPanel("root");
      }}
      label="Manage View"
      width={400}
      minWidth={340}
      header={header}
    >
      <div
        key={panel}
        className={cn(
          "flex min-h-0 flex-1 flex-col animate-in fade-in-0 duration-(--motion-base) ease-smooth",
          dir === "forward" ? "slide-in-from-right-4" : "slide-in-from-left-4",
        )}
      >
        {body}
      </div>
    </Drawer>
  );
}
