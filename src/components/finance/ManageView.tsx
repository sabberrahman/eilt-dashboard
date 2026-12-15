"use client";

// "Edit View" drawer: a menu of view settings; each opens a sub-view that slides in from the
// right (and back from the left).
import { useState } from "react";
import {
  ArrowLeft, ArrowUpDown, Check, ChevronRight, CircleArrowDown, Columns3, LayoutDashboard, Link2, ListFilter, Lock, MoveHorizontal, RotateCcw, Rows3, X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { Drawer } from "@/components/overlay/Drawer";
import { toast } from "@/components/overlay/Toast";
import type { RowHeight } from "./FinanceTable";
import "./finance.css";

export type ColWidth = "compact" | "default" | "wide";
export const WIDTH_SCALE: Record<ColWidth, number> = { compact: 0.85, default: 1, wide: 1.25 };

type Option<T extends string> = { value: T; label: string; caption?: string; dot?: string };

export type ManageViewProps = {
  open: boolean;
  onClose: () => void;
  copyLink?: boolean;
  cards: { shown: boolean; set: (v: boolean) => void };
  rowHeight: RowHeight;
  setRowHeight: (v: RowHeight) => void;
  colWidth: ColWidth;
  setColWidth: (v: ColWidth) => void;
  columns?: { list: { key: string; label: string; icon?: LucideIcon; locked?: boolean }[]; hidden: Set<string>; setShown: (key: string, v: boolean) => void; setHidden: (s: Set<string>) => void };
  filter?: { options: Option<string>[]; value: string; onChange: (v: string) => void };
  sort?: { options: Option<string>[]; value: string; onChange: (v: string) => void; desc: boolean; setDesc: (v: boolean) => void };
  exportLabel: string;
};

type View = "root" | "cards" | "height" | "width" | "columns" | "filter" | "sort";
const TITLES: Record<View, string> = {
  root: "Manage View:",
  cards: "Edit Overview Cards:",
  height: "Edit Row Height:",
  width: "Edit Column Width:",
  columns: "Edit Columns:",
  filter: "Edit Filter:",
  sort: "Edit Sort:",
};

const ROW_BTN =
  "flex w-full items-center gap-2.5 px-3 text-left transition-colors hover:bg-panelBg focus-visible:bg-panelBg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";

function List({ children, role, label }: { children: React.ReactNode; role?: "listbox"; label?: string }) {
  return (
    <ul role={role} aria-label={label} className="flex flex-col divide-y divide-borderDark overflow-hidden rounded-lg border border-borderDark">
      {children}
    </ul>
  );
}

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

function Options<T extends string>({ options, value, onChange, label }: { options: Option<T>[]; value: T; onChange: (v: T) => void; label?: string }) {
  return (
    <List role="listbox" label={label}>
      {options.map((o) => (
        <li key={o.value} role="option" aria-selected={o.value === value}>
          <button type="button" onClick={() => onChange(o.value)} className={cn(ROW_BTN, o.caption ? "h-auto min-h-10 py-2" : "h-10")}>
            {o.dot && <span className={cn("size-2 shrink-0 rounded-full", o.dot)} />}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-label text-textPrimary">{o.label}</span>
              {o.caption && <span className="truncate text-caption text-textMuted">{o.caption}</span>}
            </span>
            <Check className={cn("size-4 shrink-0 text-textPrimary transition-opacity duration-(--motion-base)", o.value === value ? "opacity-100" : "opacity-0")} />
          </button>
        </li>
      ))}
    </List>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => <span className="px-1 text-tiny font-medium tracking-[0.04em] text-textMuted uppercase">{children}</span>;

export function ManageView(p: ManageViewProps) {
  const [view, setView] = useState<View>("root");
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const go = (v: View) => {
    setDir(v === "root" ? "back" : "fwd");
    setView(v);
  };
  const close = () => {
    p.onClose();
    setTimeout(() => setView("root"), 300);
  };

  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const sortLabel = p.sort ? `${p.sort.options.find((o) => o.value === p.sort!.value)?.label ?? ""}${p.sort.value === "default" ? "" : p.sort.desc ? " ↓" : " ↑"}` : "";
  const hiddenCount = p.columns ? p.columns.hidden.size : 0;

  const header = (
    <div className="box-border flex h-tabbar w-full shrink-0 items-center gap-2 border-b border-borderDark py-2 pr-2 pl-2">
      {view !== "root" && (
        <button
          key={`back-${view}`}
          type="button"
          onClick={() => go("root")}
          className="flex h-control shrink-0 animate-fade items-center gap-1 rounded-md pr-2 pl-1.5 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
        >
          <ArrowLeft className="size-4 text-textMuted" />
          Back
        </button>
      )}
      <h2 key={view} className={cn("min-w-0 grow animate-fade truncate text-body leading-5 font-medium text-textPrimary", view === "root" && "pl-2")}>
        {TITLES[view]}
      </h2>
      <button type="button" aria-label="Close" onClick={close} className="flex size-control-lg shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg">
        <X className="size-4 text-textMuted" />
      </button>
    </div>
  );

  let content: React.ReactNode;
  switch (view) {
    case "root":
      content = (
        <div className="flex flex-col gap-3 overflow-y-auto p-3">
          <List>
            {p.copyLink && <MenuRow icon={Link2} label="Copy Link" onClick={() => toast({ icon: <Link2 />, message: "Link to this view copied" })} />}
            <MenuRow icon={LayoutDashboard} label="Overview Cards" value={p.cards.shown ? "Show" : "Hide"} onClick={() => go("cards")} />
          </List>
          <List>
            <MenuRow icon={Rows3} label="Row Height" value={cap(p.rowHeight)} onClick={() => go("height")} />
            <MenuRow icon={MoveHorizontal} label="Column Width" value={cap(p.colWidth)} onClick={() => go("width")} />
            <MenuRow icon={RotateCcw} label="Reset Column Width" disabled={p.colWidth === "default"} onClick={() => p.setColWidth("default")} />
          </List>
          {(p.columns || p.filter || p.sort) && (
            <List>
              {p.columns && <MenuRow icon={Columns3} label="Columns" value={hiddenCount ? `${p.columns.list.length - hiddenCount} of ${p.columns.list.length}` : "Show All"} onClick={() => go("columns")} />}
              {p.filter && <MenuRow icon={ListFilter} label="Filter" value={p.filter.options.find((o) => o.value === p.filter!.value)?.label} onClick={() => go("filter")} />}
              {p.sort && <MenuRow icon={ArrowUpDown} label="Sort" value={sortLabel} onClick={() => go("sort")} />}
            </List>
          )}
          <List>
            <MenuRow icon={CircleArrowDown} label="Export Table" onClick={() => toast({ icon: <CircleArrowDown />, message: p.exportLabel })} />
          </List>
        </div>
      );
      break;
    case "cards":
      content = (
        <div className="overflow-y-auto p-3">
          <div className="flex flex-col gap-2">
            <Options
              options={[
                { value: "show", label: "Show", caption: "Key numbers above the list" },
                { value: "hide", label: "Hide", caption: "More room for the list" },
              ]}
              value={p.cards.shown ? "show" : "hide"}
              onChange={(v) => p.cards.set(v === "show")}
            />
          </div>
        </div>
      );
      break;
    case "height":
      content = (
        <div className="overflow-y-auto p-3">
          <div className="flex flex-col gap-2">
            <Options<RowHeight>
              options={[
                { value: "compact", label: "Compact", caption: "More rows on screen" },
                { value: "default", label: "Default", caption: "Balanced for reading" },
                { value: "comfortable", label: "Comfortable", caption: "Extra room around each row" },
              ]}
              value={p.rowHeight}
              onChange={p.setRowHeight}
            />
          </div>
        </div>
      );
      break;
    case "width":
      content = (
        <div className="overflow-y-auto p-3">
          <div className="flex flex-col gap-2">
            <Options<ColWidth>
              options={[
                { value: "compact", label: "Compact", caption: "Narrower columns, fewer scrolls" },
                { value: "default", label: "Default", caption: "Each column's standard width" },
                { value: "wide", label: "Wide", caption: "Roomier columns for long values" },
              ]}
              value={p.colWidth}
              onChange={p.setColWidth}
            />
          </div>
        </div>
      );
      break;
    case "columns": {
      const c = p.columns!;
      const optional = c.list.filter((x) => !x.locked);
      const allShown = c.hidden.size === 0;
      content = (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-label text-textSecondary">{allShown ? "All columns shown" : `${c.list.length - c.hidden.size} of ${c.list.length} shown`}</span>
              <button
                type="button"
                onClick={() => c.setHidden(allShown ? new Set(optional.map((x) => x.key)) : new Set())}
                className="text-caption text-textMuted transition-colors hover:text-textPrimary"
              >
                {allShown ? "Deselect all" : "Select all"}
              </button>
            </div>
            <List>
              {c.list.map((col) => {
                const Icon = col.icon;
                return (
                  <li key={col.key}>
                    <label
                      title={col.locked ? "This column always shows" : undefined}
                      className={cn(
                        "flex h-10 w-full items-center gap-2.5 px-3 text-left transition-colors focus-visible:bg-panelBg focus-visible:outline-none",
                        col.locked ? "cursor-default hover:bg-transparent" : "cursor-pointer hover:bg-panelBg",
                      )}
                    >
                      <input type="checkbox" className="crm-check" disabled={col.locked} checked={!c.hidden.has(col.key)} onChange={(e) => c.setShown(col.key, e.target.checked)} />
                      {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
                      <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{col.label}</span>
                      {col.locked && <Lock className="size-3.5 shrink-0 text-textMuted" />}
                    </label>
                  </li>
                );
              })}
            </List>
          </div>
        </div>
      );
      break;
    }
    case "filter":
      content = (
        <div className="overflow-y-auto p-3">
          <div className="flex flex-col gap-2">
            <Options options={p.filter!.options} value={p.filter!.value} onChange={p.filter!.onChange} />
          </div>
        </div>
      );
      break;
    case "sort": {
      const s = p.sort!;
      const off = s.value === "default";
      content = (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
          <div className="flex flex-col gap-2">
            <Label>Sort by</Label>
            <Options options={s.options} value={s.value} onChange={s.onChange} label="Sort by" />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Direction</Label>
            <div className={cn("overflow-hidden rounded-lg border border-borderDark transition-opacity", off && "pointer-events-none opacity-50")}>
              <button type="button" role="switch" aria-checked={s.desc} disabled={off} onClick={() => s.setDesc(!s.desc)} className={cn(ROW_BTN, "h-auto min-h-10 py-2")}>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label text-textPrimary">Descending</span>
                  <span className="truncate text-caption text-textMuted">Largest or latest first</span>
                </span>
                <span className={cn("relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base)", s.desc ? "bg-brand" : "bg-borderDark")}>
                  <span className={cn("absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth", s.desc && "translate-x-3.5")} />
                </span>
              </button>
            </div>
          </div>
        </div>
      );
      break;
    }
  }

  return (
    <Drawer open={p.open} onOpenChange={(o) => !o && close()} label="Manage View" header={header} width={400} bodyClassName="!overflow-hidden">
      <div key={view} className={cn("flex min-h-0 flex-1 flex-col", dir === "fwd" ? "fin-forward" : "fin-back")}>
        {content}
      </div>
    </Drawer>
  );
}
