"use client";

// The record table (Leads, Customers, Notes, Quotes, Invoices…): sticky check, row number and
// first column, resizable columns, a sticky "Calculate" footer and a floating selection bar.
// Opt-in extras, all measured on the reference: header menus (sort, filter, move, hide), columns
// that move by drag or Alt + ←/→, row heights, and per-column footer figures.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowDown, ArrowLeft, ArrowLeftToLine, ArrowRight, ArrowRightToLine, ArrowUp, Check, ChevronDown, EyeOff, ListFilter, Minus, X, type LucideIcon,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import { cn } from "./cn";

export type SortDir = "asc" | "desc";
export type TableSort = { key: string; dir: SortDir } | null;
/** Row heights from Edit view → Row height: 32 / 40 / 52px. */
export type RowHeight = "compact" | "default" | "comfortable";

export type Column<R> = {
  key: string;
  label: string;
  icon?: LucideIcon;
  width: number;
  /** Pin to the left (with the check and number columns). The last pinned column gets the scroll shadow. */
  sticky?: boolean;
  render: (row: R, index: number) => React.ReactNode;
  tdClassName?: string;
  /** Value to sort by. The column's header menu then offers Ascending / Descending / No sorting. */
  sortValue?: (row: R) => string | number | null | undefined;
  /** Narrowest a drag can make it. Default 90. */
  minWidth?: number;
  /** Set false to keep this column a fixed width. */
  resizable?: boolean;
  /** Set false to leave "Hide column" disabled in its menu. */
  hideable?: boolean;
  /** Footer figure shown when its "Calculate" is clicked. Default: "Count" and the number of rows. */
  calc?: { label: string; value: (rows: R[]) => React.ReactNode };
  /** Replace the footer cell entirely. */
  footer?: (rows: R[]) => React.ReactNode;
};

const MIN_W = 90;
const KEY_STEP = 16;

/** Header cell content: muted icon + label, as in every record table, with the sort arrow when sorted. */
export function HeadLabel({ icon: Icon, children, sort }: { icon?: LucideIcon; children: React.ReactNode; sort?: SortDir | null }) {
  return (
    <div className="flex items-center gap-2.5">
      {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
      <span className="truncate text-label leading-5 text-textMuted">{children}</span>
      {sort && (
        <span key={sort} className="flex animate-fade text-textSecondary">
          {sort === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
        </span>
      )}
    </div>
  );
}

/** Table checkbox (the `.crm-check` square). Supports indeterminate. */
export function TableCheck({ checked, indeterminate, onChange, label }: { checked: boolean; indeterminate?: boolean; onChange: (v: boolean) => void; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return <input ref={ref} type="checkbox" aria-label={label} className="crm-check" checked={checked} onChange={(e) => onChange(e.target.checked)} />;
}

/**
 * Footer "Calculate ▾" button that fills a footer cell. With `on`, the chevron turns left and the
 * label (e.g. "Count 50") fades in; clicking toggles it back.
 */
export function CalculateButton({ label = "Calculate", on, onClick }: { label?: React.ReactNode; on?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex size-full items-center gap-2.5 text-left text-textMuted opacity-70 transition-opacity hover:opacity-100">
      <ChevronDown className={cn("size-4 shrink-0 transition-transform", on && "-rotate-90")} />
      <span key={on ? "on" : "off"} className="animate-fade truncate text-label">
        {label}
      </span>
    </button>
  );
}

/** Sort a copy of `rows` by a column's `sortValue`. Empty values go last either way. */
export function sortRows<R>(rows: R[], columns: Column<R>[], sort: TableSort): R[] {
  const col = sort && columns.find((c) => c.key === sort.key);
  if (!sort || !col?.sortValue) return rows;
  const get = col.sortValue;
  const m = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = get(a);
    const y = get(b);
    const ex = x == null || x === "";
    const ey = y == null || y === "";
    if (ex || ey) return ex === ey ? 0 : ex ? 1 : -1;
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true })) * m;
  });
}

/** Own state unless the caller controls it. */
function useMaybe<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [own, setOwn] = useState<T>(initial);
  const cur = value !== undefined ? value : own;
  const set = (v: T) => {
    if (value === undefined) setOwn(v);
    onChange?.(v);
  };
  return [cur, set] as const;
}

type Move = "left" | "right" | "start" | "end";

export function DataTable<R>({
  label,
  columns,
  rows,
  rowKey,
  selectable = true,
  numbered = true,
  footer = true,
  noun,
  bulkActions,
  onRowClick,
  className,
  selected: selectedProp,
  onSelectedChange,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  rowHeight = "default",
  resizable = true,
  widths: widthsProp,
  onWidthsChange,
  columnMenu,
  movable = false,
  order: orderProp,
  onOrderChange,
  hideable = false,
  hidden: hiddenProp,
  onHiddenChange,
  onFilterColumn,
}: {
  label: string;
  columns: Column<R>[];
  rows: R[];
  rowKey: (row: R, index: number) => string;
  selectable?: boolean;
  numbered?: boolean;
  /** Show the sticky Calculate footer. */
  footer?: boolean;
  /** Singular noun for the selection bar ("lead"). */
  noun?: string;
  /** Buttons for the selection bar (use SelectionAction). */
  bulkActions?: React.ReactNode;
  onRowClick?: (row: R, index: number) => void;
  className?: string;
  /** Controlled selection (row keys). Leave out to let the table keep it. */
  selected?: Set<string>;
  onSelectedChange?: (s: Set<string>) => void;
  /** Controlled sort. Rows are sorted by the column's `sortValue` either way. */
  sort?: TableSort;
  defaultSort?: TableSort;
  onSortChange?: (s: TableSort) => void;
  rowHeight?: RowHeight;
  /** Drag the header edge to resize, double-click to reset, ←/→ when focused. Default on. */
  resizable?: boolean;
  /** Controlled widths by column key (falls back to each column's `width`). */
  widths?: Record<string, number>;
  onWidthsChange?: (w: Record<string, number>) => void;
  /** Click a header for its menu. Default: on when any column sorts, or the table is movable, hideable or filterable. */
  columnMenu?: boolean;
  /** Drag headers (or Alt + ←/→) to reorder the unpinned columns. */
  movable?: boolean;
  /** Controlled column order (keys). */
  order?: string[];
  onOrderChange?: (keys: string[]) => void;
  /** "Hide column" in the header menu. */
  hideable?: boolean;
  /** Controlled hidden column keys. */
  hidden?: string[];
  onHiddenChange?: (keys: string[]) => void;
  /** Adds "Filter column" to the header menu. */
  onFilterColumn?: (key: string) => void;
}) {
  const [selected, setSelected] = useMaybe(selectedProp, new Set<string>(), onSelectedChange);
  const [sort, setSort] = useMaybe<TableSort>(sortProp, defaultSort, onSortChange);
  const [widths, setWidths] = useMaybe<Record<string, number>>(widthsProp, {}, onWidthsChange);
  const [order, setOrder] = useMaybe<string[]>(orderProp, [], onOrderChange);
  const [hidden, setHidden] = useMaybe<string[]>(hiddenProp, [], onHiddenChange);
  const [calcOn, setCalcOn] = useState<Set<string>>(new Set());
  const [scrolled, setScrolled] = useState(false);
  const [menuCol, setMenuCol] = useState<string | null>(null);
  const [resizing, setResizing] = useState<string | null>(null);
  const [landed, setLanded] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ key: string; x: number; top: number; width: number; drop: number; line: { left: number; top: number; height: number } | null } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const theadRef = useRef<HTMLTableSectionElement>(null);
  const suppressClick = useRef(false);
  const landedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const menuOn = columnMenu ?? (movable || hideable || !!onFilterColumn || columns.some((c) => c.sortValue));

  // Visible columns: caller order first, then any column the order doesn't name, minus hidden ones.
  const cols = useMemo(() => {
    const byKey = new Map(columns.map((c) => [c.key, c]));
    const ordered = [...order.filter((k) => byKey.has(k)).map((k) => byKey.get(k)!), ...columns.filter((c) => !order.includes(c.key))];
    return ordered.filter((c) => !hidden.includes(c.key));
  }, [columns, order, hidden]);
  const sorted = useMemo(() => sortRows(rows, columns, sort), [rows, columns, sort]);

  const w = (c: Column<R>) => widths[c.key] ?? c.width;
  const lead: number[] = [...(selectable ? [40] : []), ...(numbered ? [44] : [])];
  const widthList = [...lead, ...cols.map(w)];
  const minWidth = widthList.reduce((a, b) => a + b, 0);
  const lefts = widthList.map((_, i) => widthList.slice(0, i).reduce((a, b) => a + b, 0));
  const lastSticky = cols.reduce((acc, c, i) => (c.sticky ? i : acc), -1);
  const firstMovable = lastSticky + 1;
  const stickCls = (ci: number) => (ci === lastSticky ? "stick stick-edge" : "stick");
  const canMove = (ci: number) => movable && ci >= firstMovable;

  const keys = sorted.map(rowKey);
  const all = keys.length > 0 && keys.every((k) => selected.has(k));
  const some = !all && keys.some((k) => selected.has(k));
  const toggle = (k: string, v: boolean) => {
    const n = new Set(selected);
    if (v) n.add(k);
    else n.delete(k);
    setSelected(n);
  };

  /* ── Column moves ── */
  const visibleKeys = cols.map((c) => c.key);
  const commitOrder = (vis: string[]) => {
    const rest = columns.map((c) => c.key).filter((k) => !vis.includes(k));
    setOrder([...vis, ...rest]);
  };
  const land = (key: string) => {
    setLanded(key);
    clearTimeout(landedTimer.current);
    landedTimer.current = setTimeout(() => setLanded(null), 900);
  };
  const moveTo = (key: string, target: number) => {
    const i = visibleKeys.indexOf(key);
    const j = Math.max(firstMovable, Math.min(visibleKeys.length - 1, target));
    if (i < firstMovable || i === j) return;
    const next = visibleKeys.filter((k) => k !== key);
    next.splice(j, 0, key);
    commitOrder(next);
    land(key);
  };
  const move = (key: string, to: Move) => {
    const i = visibleKeys.indexOf(key);
    moveTo(key, to === "left" ? i - 1 : to === "right" ? i + 1 : to === "start" ? firstMovable : visibleKeys.length - 1);
  };

  /* ── Resize ── */
  const setWidth = (c: Column<R>, px: number) => setWidths({ ...widths, [c.key]: Math.max(c.minWidth ?? MIN_W, Math.round(px)) });
  const startResize = (e: React.PointerEvent, c: Column<R>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const x0 = e.clientX;
    const w0 = w(c);
    let latest = widths;
    setResizing(c.key);
    document.body.classList.add("is-col-resizing");
    const onMove = (ev: PointerEvent) => {
      latest = { ...latest, [c.key]: Math.max(c.minWidth ?? MIN_W, Math.round(w0 + ev.clientX - x0)) };
      setWidths(latest);
    };
    const onUp = () => {
      setResizing(null);
      document.body.classList.remove("is-col-resizing");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  /* ── Drag a header to move it ── */
  const startDrag = (e: React.PointerEvent<HTMLTableCellElement>, c: Column<R>, ci: number) => {
    if (e.button !== 0 || !canMove(ci)) return;
    const th = e.currentTarget;
    const x0 = e.clientX;
    const y0 = e.clientY;
    let active = false;
    let drop = ci;
    // Boundaries between movable columns, in viewport x: [left of first movable, …, right of last].
    const bounds = () => {
      const ths = [...(theadRef.current?.querySelectorAll<HTMLTableCellElement>("th[data-col]") ?? [])];
      const xs = ths.slice(firstMovable).map((t) => t.getBoundingClientRect().left);
      const lastTh = ths[ths.length - 1];
      if (lastTh) xs.push(lastTh.getBoundingClientRect().right);
      return xs;
    };
    const onMove = (ev: PointerEvent) => {
      if (!active) {
        if (Math.abs(ev.clientX - x0) < 5 && Math.abs(ev.clientY - y0) < 5) return;
        active = true;
        document.body.classList.add("is-col-dragging");
      }
      const xs = bounds();
      let best = 0;
      xs.forEach((x, i) => {
        if (Math.abs(x - ev.clientX) < Math.abs(xs[best] - ev.clientX)) best = i;
      });
      // Dropping on either edge of the column itself is no move.
      const from = ci - firstMovable;
      drop = best > from ? best - 1 + firstMovable : best + firstMovable;
      const r = th.getBoundingClientRect();
      const box = scrollRef.current?.getBoundingClientRect();
      const top = theadRef.current?.getBoundingClientRect().top ?? r.top;
      setDrag({
        key: c.key,
        x: ev.clientX - 24,
        top: r.top + 4,
        width: r.width,
        drop,
        line: best === from || best === from + 1 ? null : { left: xs[best] - 1, top, height: (box?.bottom ?? r.bottom) - top },
      });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (!active) return;
      // Swallow the click that follows this pointerup (it may land on another element, so reset soon after).
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 0);
      document.body.classList.remove("is-col-dragging");
      setDrag(null);
      moveTo(c.key, drop);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  useEffect(
    () => () => {
      clearTimeout(landedTimer.current);
      document.body.classList.remove("is-col-dragging", "is-col-resizing");
    },
    [],
  );

  const colgroup = (
    <colgroup>
      {widthList.map((x, i) => (
        <col key={i} style={{ width: x }} />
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
          {kind === "th" && <TableCheck label="Select all rows" checked={all} indeterminate={some} onChange={(v) => setSelected(v ? new Set(keys) : new Set())} />}
          {kind === "td" && row && <TableCheck label={`Select row ${row.index + 1}`} checked={selected.has(row.key)} onChange={(v) => toggle(row.key, v)} />}
        </Tag>,
      );
      i++;
    }
    if (numbered) {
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
    }
    return out;
  };

  // Classes shared by every cell of a column: pinning, the drag source fade, the landing flash.
  const colCls = (c: Column<R>, ci: number) => cn(c.sticky && stickCls(ci), drag?.key === c.key && "col-src", landed === c.key && "col-landed");
  const colStyle = (c: Column<R>, ci: number) => (c.sticky ? { left: lefts[lead.length + ci] } : undefined);

  const menuFor = (c: Column<R>, ci: number) => {
    const groups: React.ReactNode[][] = [];
    if (c.sortValue) {
      const cur = sort?.key === c.key ? sort.dir : null;
      const item = (dir: SortDir | null, icon: React.ReactNode, text: string) => (
        <DropdownMenuItem key={text} icon={icon} selected={cur === dir} className={cur === dir ? "text-textPrimary" : undefined} onSelect={() => setSort(dir ? { key: c.key, dir } : null)}>
          {text}
        </DropdownMenuItem>
      );
      groups.push([item("asc", <ArrowUp />, "Ascending"), item("desc", <ArrowDown />, "Descending"), item(null, <Minus />, "No sorting")]);
    }
    if (onFilterColumn)
      groups.push([
        <DropdownMenuItem key="filter" icon={<ListFilter />} onSelect={() => onFilterColumn(c.key)}>
          Filter column
        </DropdownMenuItem>,
      ]);
    if (movable) {
      const pinned = ci < firstMovable;
      const atStart = ci <= firstMovable;
      const atEnd = ci === cols.length - 1;
      groups.push([
        <DropdownMenuItem key="r" icon={<ArrowRight />} disabled={pinned || atEnd} onSelect={() => move(c.key, "right")}>
          Move right
        </DropdownMenuItem>,
        <DropdownMenuItem key="l" icon={<ArrowLeft />} disabled={pinned || atStart} onSelect={() => move(c.key, "left")}>
          Move left
        </DropdownMenuItem>,
        <DropdownMenuItem key="re" icon={<ArrowRightToLine />} disabled={pinned || atEnd} onSelect={() => move(c.key, "end")}>
          Move to right end
        </DropdownMenuItem>,
        <DropdownMenuItem key="le" icon={<ArrowLeftToLine />} disabled={pinned || atStart} onSelect={() => move(c.key, "start")}>
          Move to left end
        </DropdownMenuItem>,
      ]);
    }
    if (hideable)
      groups.push([
        <DropdownMenuItem key="hide" icon={<EyeOff />} destructive disabled={c.hideable === false || cols.length <= 1} onSelect={() => setHidden([...hidden, c.key])}>
          Hide column
        </DropdownMenuItem>,
      ]);
    return groups.flatMap((g, gi) => (gi ? [<DropdownMenuSeparator key={`sep${gi}`} />, ...g] : g));
  };

  const count = selected.size;

  return (
    <div className={cn("relative flex min-h-0 flex-1 animate-fade flex-col", className)}>
      <div ref={scrollRef} className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none" data-scrolled={scrolled} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full" aria-label={label} data-row-height={rowHeight === "default" ? undefined : rowHeight} style={{ minWidth }}>
            {colgroup}
            <thead ref={theadRef}>
              <tr>
                {leadCells("th")}
                {cols.map((c, ci) => {
                  const mv = canMove(ci);
                  const open = menuCol === c.key;
                  return (
                    <th
                      key={c.key}
                      scope="col"
                      data-col={c.key}
                      data-movable={mv || undefined}
                      tabIndex={menuOn || mv ? 0 : undefined}
                      aria-roledescription={mv ? "movable column header" : undefined}
                      title={mv ? "Drag to move · Alt + ←/→ to move with the keyboard" : undefined}
                      aria-haspopup={menuOn ? "menu" : undefined}
                      className={cn(colCls(c, ci), "cursor-pointer", open && "col-menu-open")}
                      style={colStyle(c, ci)}
                      // The open menu is portalled but still bubbles through React; ignore events from it.
                      onPointerDown={mv ? (e) => e.currentTarget.contains(e.target as Node) && startDrag(e, c, ci) : undefined}
                      onClick={(e) => {
                        if (!e.currentTarget.contains(e.target as Node)) return;
                        if (suppressClick.current) {
                          suppressClick.current = false;
                          return;
                        }
                        if (menuOn) setMenuCol(c.key);
                      }}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (mv && e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
                          e.preventDefault();
                          move(c.key, e.key === "ArrowLeft" ? "left" : "right");
                        } else if (menuOn && (e.key === "Enter" || e.key === " ")) {
                          e.preventDefault();
                          setMenuCol(c.key);
                        }
                      }}
                    >
                      <HeadLabel icon={c.icon} sort={sort?.key === c.key ? sort.dir : null}>
                        {c.label}
                      </HeadLabel>
                      {open && (
                        <DropdownMenu open modal={false} onOpenChange={(o) => !o && setMenuCol(null)}>
                          <DropdownMenuTrigger asChild>
                            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent sideOffset={5} className="w-56" onCloseAutoFocus={(e) => e.preventDefault()}>
                            {menuFor(c, ci)}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                      {resizable && c.resizable !== false ? (
                        <span
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={`Resize ${c.label} column`}
                          tabIndex={0}
                          title="Drag to resize · double-click to reset"
                          data-active={resizing === c.key}
                          className="col-resizer"
                          onPointerDown={(e) => startResize(e, c)}
                          onClick={(e) => e.stopPropagation()}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            const rest = { ...widths };
                            delete rest[c.key];
                            setWidths(rest);
                          }}
                          onKeyDown={(e) => {
                            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                            e.preventDefault();
                            e.stopPropagation();
                            setWidth(c, w(c) + (e.key === "ArrowRight" ? KEY_STEP : -KEY_STEP));
                          }}
                        />
                      ) : (
                        <span role="separator" aria-label={`Resize ${c.label} column`} className="col-resizer" />
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, ri) => {
                const k = keys[ri];
                return (
                  <tr key={k} data-selected={selected.has(k) || undefined} onClick={() => onRowClick?.(r, ri)}>
                    {leadCells("td", { key: k, index: ri })}
                    {cols.map((c, ci) => (
                      <td key={c.key} data-col={c.key} className={cn(colCls(c, ci), c.tdClassName)} style={colStyle(c, ci)}>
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
                  {cols.map((c, ci) => {
                    const on = calcOn.has(c.key);
                    const calc = c.calc ?? { label: "Count", value: (x: R[]) => x.length };
                    return (
                      <td key={c.key} data-col={c.key} className={colCls(c, ci) || undefined} style={colStyle(c, ci)}>
                        {c.footer ? (
                          c.footer(sorted)
                        ) : (
                          <CalculateButton
                            on={on}
                            label={
                              on ? (
                                <>
                                  {calc.label} {calc.value(sorted)}
                                </>
                              ) : (
                                "Calculate"
                              )
                            }
                            onClick={() => {
                              const n = new Set(calcOn);
                              if (on) n.delete(c.key);
                              else n.add(c.key);
                              setCalcOn(n);
                            }}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
          )}
        </div>
      </div>
      {selectable && noun && (
        <SelectionBar count={count} noun={noun} onClear={() => setSelected(new Set())}>
          {bulkActions}
        </SelectionBar>
      )}
      {drag &&
        createPortal(
          <>
            <div className="col-drag-ghost" style={{ width: drag.width, left: drag.x, top: drag.top }}>
              <HeadLabel icon={columns.find((c) => c.key === drag.key)?.icon}>{columns.find((c) => c.key === drag.key)?.label}</HeadLabel>
            </div>
            {drag.line && <div className="col-drop-indicator" style={{ top: drag.line.top, height: drag.line.height, left: drag.line.left, opacity: 1 }} />}
          </>,
          document.body,
        )}
    </div>
  );
}

/* ── Floating selection bar ────────────────────────────────────── */

/** Esc clears the selection too, unless a menu or dialog is open (it closes first). */
export function SelectionBar({ count, noun, onClear, children }: { count: number; noun: string; onClear: () => void; children?: React.ReactNode }) {
  const open = count > 0;
  const text = `${count} ${noun}${count === 1 ? "" : "s"} selected`;
  const clear = useRef(onClear);
  clear.current = onClear;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("[data-radix-popper-content-wrapper], [role=dialog][data-state=open], [role=alertdialog][data-state=open]")) return;
      clear.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <div
      role="toolbar"
      aria-label={text}
      aria-hidden={!open}
      data-open={open}
      className={cn(
        "absolute bottom-6 left-1/2 z-40 flex max-w-[calc(100%-32px)] -translate-x-1/2 [scrollbar-width:none] items-center gap-1 overflow-x-auto rounded-2xl border border-white/10 p-1.5 shadow-2xl transition-[opacity,translate] duration-(--motion-panel) ease-smooth bg-[#1c1c1c]",
        open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <div className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-white/10 pr-1.5 pl-3.5">
        <span className="text-label whitespace-nowrap text-neutral-100 tabular-nums">{text}</span>
        <button
          type="button"
          aria-label="Clear selection"
          title="Clear selection (Esc)"
          onClick={onClear}
          className="flex size-6 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-white/10 hover:text-neutral-100"
        >
          <X className="size-3.5" />
        </button>
      </div>
      <div className="ml-auto flex items-center gap-0.5 pl-3">{children}</div>
    </div>
  );
}

/**
 * A selection bar button. Leave out `label` for the 36px square form (Copy, Delete).
 * - `done`: a green tick replaces the icon for a moment after a bulk change (the caller times it, ~1.8s).
 * - `confirm`: second-click confirm, a red tint with the text ("Delete 2?").
 * Disabled buttons dim their icon to neutral-500. The hover title defaults to the label.
 */
export function SelectionAction({
  icon: Icon,
  label,
  ariaLabel,
  danger,
  done,
  confirm,
  title,
  disabled,
  ...rest
}: { icon: LucideIcon; label?: string; ariaLabel?: string; danger?: boolean; done?: boolean; confirm?: string } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  const wide = !!(label || confirm);
  return (
    <button
      type="button"
      disabled={disabled}
      title={title ?? label ?? ariaLabel}
      aria-label={ariaLabel ?? label}
      className={cn(
        "flex h-9 shrink-0 items-center gap-2 rounded-lg text-label whitespace-nowrap text-neutral-200 transition-colors focus-visible:bg-white/10 focus-visible:outline-none disabled:pointer-events-none disabled:text-neutral-500 data-[state=open]:bg-white/10",
        wide ? "px-2.5" : "w-9 justify-center px-0",
        confirm ? "bg-red-500/15 hover:bg-red-500/25" : "hover:bg-white/10",
      )}
      {...rest}
    >
      {done ? (
        <Check className="size-4 text-green-400" />
      ) : (
        <Icon className={cn("size-4", disabled ? "text-neutral-500" : danger ? "text-red-400" : "text-neutral-400")} />
      )}
      {confirm ? <span className="text-red-300">{confirm}</span> : label && <span className="hidden md:inline">{label}</span>}
    </button>
  );
}

export function SelectionDivider() {
  return <span className="mx-1.5 h-5 w-px shrink-0 bg-white/15" />;
}

/* ── Cell helpers ──────────────────────────────────────────────── */

/** Plain text cell. `tone` picks primary (default), secondary or muted. */
export function CellText({ children, tone = "primary", truncate, numeric }: { children: React.ReactNode; tone?: "primary" | "secondary" | "muted"; truncate?: boolean; numeric?: boolean }) {
  return (
    <span
      className={cn(
        truncate && "truncate",
        "text-label",
        tone === "primary" ? "text-textPrimary" : tone === "secondary" ? "text-textSecondary" : "text-textMuted",
        numeric && "tabular-nums",
      )}
    >
      {children}
    </span>
  );
}

/** Money with a muted unit: $70,800 / yr. */
export function CellMoney({ value, unit }: { value: React.ReactNode; unit?: string }) {
  return (
    <span className="text-label text-textPrimary tabular-nums">
      {value}
      {unit && <span className="text-textMuted"> / {unit}</span>}
    </span>
  );
}

/** Name · muted role (contact cells). */
export function CellNameRole({ name, role }: { name: React.ReactNode; role?: React.ReactNode }) {
  return (
    <span className="flex min-w-0 items-baseline gap-1.5 whitespace-nowrap">
      <span className="shrink-0 text-label text-textPrimary">{name}</span>
      {role && (
        <>
          <span className="text-caption text-textMuted">·</span>
          <span className="min-w-0 truncate text-label text-textMuted">{role}</span>
        </>
      )}
    </span>
  );
}
