"use client";

// Record table for the finance pages: built from the shared table pieces, plus header menus
// (sort, move, hide), a sticky Calculate footer and optional row selection.
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check, ArrowDown, ArrowLeft, ArrowLeftToLine, ArrowRight, ArrowRightToLine, ArrowUp, ChevronDown, EyeOff, ListFilter, Minus, type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { TableCheck } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";

export type SortDir = "asc" | "desc";
export type SortState = { key: string; dir: SortDir } | null;
export type RowHeight = "compact" | "default" | "comfortable";

export type FinColumn<R> = {
  key: string;
  label: string;
  icon?: LucideIcon;
  width: number;
  sticky?: boolean;
  render: (row: R, index: number) => React.ReactNode;
  /** Sort key; columns without one keep the current order. */
  sortValue?: (row: R) => number | string;
  /** Footer result, e.g. "Total $3,821,220". Defaults to "Count N". */
  calc?: (rows: R[]) => string;
};

export function sortRows<R>(rows: R[], columns: FinColumn<R>[], sort: SortState): R[] {
  if (!sort) return rows;
  const col = columns.find((c) => c.key === sort.key);
  if (!col?.sortValue) return rows;
  const f = col.sortValue;
  const m = sort.dir === "asc" ? 1 : -1;
  return rows
    .map((r, i) => ({ r, i, v: f(r) }))
    .sort((a, b) => {
      const c = typeof a.v === "number" && typeof b.v === "number" ? a.v - b.v : String(a.v).localeCompare(String(b.v));
      return c !== 0 ? c * m : a.i - b.i;
    })
    .map((x) => x.r);
}

function CalcCell({ text, onClick }: { text: string | null; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex size-full items-center gap-2.5 text-left text-textMuted opacity-70 transition-opacity hover:opacity-100">
      <ChevronDown className={cn("size-4 shrink-0 transition-transform", text && "-rotate-90")} />
      <span key={text ?? "calc"} className="animate-fade truncate text-label">
        {text ?? "Calculate"}
      </span>
    </button>
  );
}

export function FinanceTable<R>({
  label,
  columns,
  rows,
  rowKey,
  selectable = false,
  selected,
  onSelectedChange,
  sort,
  onSortChange,
  onMove,
  onHide,
  rowHeight = "default",
  onRowClick,
  rowClassName,
  footer = true,
  empty,
  fade = true,
  menu = "full",
  children,
}: {
  label: string;
  columns: FinColumn<R>[];
  rows: R[];
  rowKey: (row: R, index: number) => string;
  selectable?: boolean;
  selected?: Set<string>;
  onSelectedChange?: (s: Set<string>) => void;
  sort?: SortState;
  onSortChange?: (s: SortState) => void;
  onMove?: (key: string, to: "left" | "right" | "start" | "end") => void;
  onHide?: (key: string) => void;
  rowHeight?: RowHeight;
  onRowClick?: (row: R, index: number) => void;
  rowClassName?: (row: R) => string | undefined;
  footer?: boolean;
  /** Shown in place of the rows when there are none. */
  empty?: React.ReactNode;
  /** Fade the table in on mount (the reference's Transactions table does not). */
  fade?: boolean;
  /** Header menu: sort, filter, move and hide, or (Balances) only the four moves. */
  menu?: "full" | "move";
  /** Floating pieces over the table (selection bar); they sit against the page, like the reference. */
  children?: React.ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight - 40 - (footer ? 44 : 0) - 6 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [footer]);
  const [calc, setCalc] = useState<Record<string, boolean>>({});
  const sel = selected ?? new Set<string>();

  const lead = useMemo(() => [...(selectable ? [40] : []), 44], [selectable]);
  const widths = [...lead, ...columns.map((c) => c.width)];
  const minWidth = widths.reduce((a, b) => a + b, 0);
  const lefts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  const lastSticky = columns.reduce((acc, c, i) => (c.sticky ? i : acc), -1);
  const stickCls = (ci: number) => (ci === lastSticky ? "stick stick-edge" : "stick");
  const left = (ci: number) => (columns[ci].sticky ? { left: lefts[lead.length + ci] } : undefined);

  const keys = rows.map(rowKey);
  const all = keys.length > 0 && keys.every((k) => sel.has(k));
  const some = !all && keys.some((k) => sel.has(k));
  const toggle = (k: string, v: boolean) => {
    const n = new Set(sel);
    if (v) n.add(k);
    else n.delete(k);
    onSelectedChange?.(n);
  };

  const colgroup = (
    <colgroup>
      {widths.map((w, i) => (
        <col key={i} style={{ width: w }} />
      ))}
    </colgroup>
  );

  const leadCells = (kind: "th" | "td" | "foot", row?: { key: string; index: number }) => {
    const out: React.ReactNode[] = [];
    let i = 0;
    const Tag = kind === "th" ? "th" : "td";
    if (selectable) {
      out.push(
        <Tag key="check" className="stick" style={{ left: lefts[i] }} onClick={kind === "td" ? (e) => e.stopPropagation() : undefined}>
          {kind === "th" && <TableCheck label="Select all rows" checked={all} indeterminate={some} onChange={(v) => onSelectedChange?.(v ? new Set(keys) : new Set())} />}
          {kind === "td" && row && <TableCheck label={`Select row ${row.index + 1}`} checked={sel.has(row.key)} onChange={(v) => toggle(row.key, v)} />}
        </Tag>,
      );
      i++;
    }
    out.push(
      kind === "td" && row ? (
        <td key="num" className="stick text-center text-label font-light text-textMuted tabular-nums" style={{ left: lefts[i] }}>
          {row.index + 1}
        </td>
      ) : (
        <Tag key="num" className="stick" style={{ left: lefts[i] }}>
          {kind === "th" && <span className="sr-only">Row number</span>}
        </Tag>
      ),
    );
    return out;
  };

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", fade && "animate-fade")}>
      <div ref={scrollRef} className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none" data-scrolled={scrolled} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full" aria-label={label} data-row-height={rowHeight} style={{ minWidth }}>
            {colgroup}
            <thead>
              <tr>
                {leadCells("th")}
                {columns.map((c, ci) => (
                  <HeaderCell
                    key={c.key}
                    col={c}
                    index={ci}
                    count={columns.length}
                    menu={menu}
                    leftmost={ci <= 1}
                    className={c.sticky ? stickCls(ci) : undefined}
                    style={left(ci)}
                    sort={sort?.key === c.key ? sort.dir : null}
                    onSort={(dir) => onSortChange?.(dir ? { key: c.key, dir } : null)}
                    onMove={(to) => onMove?.(c.key, to)}
                    onHide={() => onHide?.(c.key)}
                  />
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && empty && (
                <tr data-empty="true">
                  <td colSpan={widths.length} style={{ height: "auto", cursor: "default", background: "var(--ac-app-bg)" }}>
                    <div className="sticky left-0 flex animate-fade-in" style={{ width: box.w || undefined, minHeight: box.h > 0 ? box.h : undefined }}>
                      {empty}
                    </div>
                  </td>
                </tr>
              )}
              {rows.map((r, ri) => {
                const k = keys[ri];
                return (
                  <tr key={k} data-selected={sel.has(k) || undefined} onClick={() => onRowClick?.(r, ri)} className={rowClassName?.(r)}>
                    {leadCells("td", { key: k, index: ri })}
                    {columns.map((c, ci) => (
                      <td key={c.key} className={c.sticky ? stickCls(ci) : undefined} style={left(ci)}>
                        {c.render(r, ri)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="flex-1" />
          {footer && (
            <table className="crm-table crm-table-foot sticky bottom-0 z-[4] w-full" aria-label={`${label} totals`} style={{ minWidth }}>
              {colgroup}
              <tfoot>
                <tr>
                  {leadCells("foot")}
                  {columns.map((c, ci) => (
                    <td key={c.key} data-col={c.key} className={c.sticky ? stickCls(ci) : undefined} style={left(ci)}>
                      <CalcCell
                        text={calc[c.key] ? (c.calc ? c.calc(rows) : `Count ${rows.length}`) : null}
                        onClick={() => setCalc((s) => ({ ...s, [c.key]: !s[c.key] }))}
                      />
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Selected sort row: primary label colour (the shared item keeps the muted one). */
const Sel = ({ on, children }: { on: boolean; children: React.ReactNode }) => (on ? <span className="text-textPrimary">{children}</span> : <>{children}</>);

function HeaderCell<R>({
  col,
  index,
  count,
  className,
  style,
  sort,
  onSort,
  onMove,
  onHide,
  menu,
  leftmost,
}: {
  col: FinColumn<R>;
  index: number;
  count: number;
  className?: string;
  style?: React.CSSProperties;
  sort: SortDir | null;
  onSort: (dir: SortDir | null) => void;
  onMove: (to: "left" | "right" | "start" | "end") => void;
  onHide: () => void;
  menu: "full" | "move";
  /** The first column is pinned, so the first two cannot move further left. */
  leftmost: boolean;
}) {
  const [open, setOpen] = useState(false);
  const Icon = col.icon;
  const movable = !col.sticky;
  const first = leftmost || col.sticky;
  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <th
          scope="col"
          tabIndex={0}
          data-col={col.key}
          data-movable={movable || undefined}
          aria-roledescription={movable ? "movable column header" : undefined}
          title={movable ? "Drag to move · Alt + ←/→ to move with the keyboard" : undefined}
          className={cn(className, "cursor-pointer", open && "col-menu-open")}
          style={style}
        >
          <div className="flex items-center gap-2.5">
            {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
            <span className="truncate text-label leading-5 text-textMuted">{col.label}</span>
            {sort && <span className="flex animate-fade text-textSecondary">{sort === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}</span>}
          </div>
          <span role="separator" aria-orientation="vertical" aria-label={`Resize ${col.label} column`} title="Drag to resize · double-click to reset" className="col-resizer" />
        </th>
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={5} className="w-56">
        {menu === "full" && (
          <>
            <DropdownMenuItem icon={<ArrowUp />} onSelect={() => onSort("asc")} shortcut={sort === "asc" ? <Check className="size-4 text-textPrimary" /> : undefined}>
              <Sel on={sort === "asc"}>Ascending</Sel>
            </DropdownMenuItem>
            <DropdownMenuItem icon={<ArrowDown />} onSelect={() => onSort("desc")} shortcut={sort === "desc" ? <Check className="size-4 text-textPrimary" /> : undefined}>
              <Sel on={sort === "desc"}>Descending</Sel>
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Minus />} onSelect={() => onSort(null)} shortcut={!sort ? <Check className="size-4 text-textPrimary" /> : undefined}>
              <Sel on={!sort}>No sorting</Sel>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<ListFilter />}>Filter column</DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem icon={<ArrowRight />} disabled={!movable || index === count - 1} onSelect={() => onMove("right")}>
          Move right
        </DropdownMenuItem>
        <DropdownMenuItem icon={<ArrowLeft />} disabled={!movable || first} onSelect={() => onMove("left")}>
          Move left
        </DropdownMenuItem>
        <DropdownMenuItem icon={<ArrowRightToLine />} disabled={!movable || index === count - 1} onSelect={() => onMove("end")}>
          Move to right end
        </DropdownMenuItem>
        <DropdownMenuItem icon={<ArrowLeftToLine />} disabled={!movable || first} onSelect={() => onMove("start")}>
          Move to left end
        </DropdownMenuItem>
        {menu === "full" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<EyeOff />} destructive disabled={col.sticky} onSelect={onHide}>
              Hide column
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Column order and visibility for a table, with the moves the header menu offers. */
export function useColumnLayout(keys: string[]) {
  const [order, setOrder] = useState(keys);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const move = (key: string, to: "left" | "right" | "start" | "end") =>
    setOrder((o) => {
      const vis = o.filter((k) => !hidden.has(k));
      const i = vis.indexOf(key);
      const n = vis.filter((k) => k !== key);
      // The first column is pinned; moves happen among the rest.
      const j = to === "left" ? Math.max(1, i - 1) : to === "right" ? i + 1 : to === "start" ? 1 : n.length;
      n.splice(j, 0, key);
      return [...n, ...o.filter((k) => hidden.has(k))];
    });
  const hide = (key: string) => setHidden((h) => new Set(h).add(key));
  const setShown = (key: string, shown: boolean) =>
    setHidden((h) => {
      const n = new Set(h);
      if (shown) n.delete(key);
      else n.add(key);
      return n;
    });
  const reset = () => {
    setOrder(keys);
    setHidden(new Set());
  };
  return { order, hidden, move, hide, setShown, setHidden, reset };
}

export function arrange<C extends { key: string }>(cols: C[], order: string[], hidden: Set<string>): C[] {
  const by = new Map(cols.map((c) => [c.key, c]));
  return order.filter((k) => !hidden.has(k)).map((k) => by.get(k)!).filter(Boolean);
}
