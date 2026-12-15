"use client";

// Record table for Quotes and Contracts: the shared `.crm-table` look plus what those two pages
// need on top of the design-system DataTable: a sort arrow in the header, a menu on each header
// cell, footer cells that calculate on click, row links and the page's own selection actions.
import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, type LucideIcon } from "lucide-react";
import { TableCheck, SelectionBar } from "@/components/ui/table";
import { cn } from "@/components/ui/cn";
import { ColumnMenu, type ColumnMove, type SortDir } from "./ListMenus";

export type RecordColumn<R> = {
  key: string;
  label: string;
  icon?: LucideIcon;
  width: number;
  /** Pinned with the check and number columns; the last pinned one gets the scroll shadow. */
  sticky?: boolean;
  render: (row: R, index: number) => React.ReactNode;
  /** Footer result once calculated ("Total $4,118,358"); defaults to "Count 66". */
  calc?: (rows: R[]) => string;
};

export type SortState = { key: string; dir: "asc" | "desc" } | null;

/** Move a column key within an order list. */
export function moveColumn(order: string[], key: string, m: ColumnMove, pinned = 1): string[] {
  const i = order.indexOf(key);
  if (i < pinned) return order;
  const out = order.filter((k) => k !== key);
  const to = m === "left" ? Math.max(pinned, i - 1) : m === "right" ? Math.min(out.length, i + 1) : m === "start" ? pinned : out.length;
  out.splice(to, 0, key);
  return out;
}

function CalcCell<R>({ col, rows }: { col: RecordColumn<R>; rows: R[] }) {
  const [on, setOn] = useState(false);
  const label = on ? (col.calc ? col.calc(rows) : `Count ${rows.length}`) : "Calculate";
  return (
    <button type="button" onClick={() => setOn((v) => !v)} className="flex size-full items-center gap-2.5 text-left text-textMuted opacity-70 transition-opacity hover:opacity-100">
      <ChevronDown className={cn("size-4 shrink-0 transition-transform", on && "-rotate-90")} />
      <span key={label} className="animate-fade truncate text-label">
        {label}
      </span>
    </button>
  );
}

export function RecordTable<R>({
  label,
  columns,
  rows,
  rowKey,
  sort,
  noun,
  bulkActions,
  onRowClick,
  onHide,
  onMove,
  onSort,
  rowHeight,
  widthScale = 1,
}: {
  label: string;
  columns: RecordColumn<R>[];
  rows: R[];
  rowKey: (row: R) => string;
  sort?: SortState;
  /** Singular noun for the selection bar and footer counts ("quote"). */
  noun: string;
  bulkActions?: (selected: string[]) => React.ReactNode;
  onRowClick?: (row: R) => void;
  onHide?: (key: string) => void;
  onMove?: (key: string, m: ColumnMove) => void;
  /** Sort from a column's header menu; only columns listed in `sortable` offer it. */
  onSort?: { sortable: string[]; change: (key: string, dir: SortDir) => void };
  rowHeight?: "compact" | "comfortable";
  /** Column width preset from Manage View. */
  widthScale?: number;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [scrolled, setScrolled] = useState(false);

  const widths = [40, 44, ...columns.map((c) => Math.round(c.width * widthScale))];
  const minWidth = widths.reduce((a, b) => a + b, 0);
  const lefts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  const lastSticky = columns.reduce((acc, c, i) => (c.sticky ? i : acc), -1);
  const stick = (ci: number) => (ci === lastSticky ? "stick stick-edge" : "stick");
  const pos = (c: RecordColumn<R>, ci: number) => (c.sticky ? { left: lefts[2 + ci] } : undefined);

  const keys = rows.map(rowKey);
  const all = keys.length > 0 && keys.every((k) => selected.has(k));
  const some = !all && keys.some((k) => selected.has(k));
  const toggle = (k: string, v: boolean) =>
    setSelected((s) => {
      const n = new Set(s);
      if (v) n.add(k);
      else n.delete(k);
      return n;
    });

  const colgroup = (
    <colgroup>
      {widths.map((w, i) => (
        <col key={i} style={{ width: w }} />
      ))}
    </colgroup>
  );

  return (
    <div className="relative flex min-h-0 flex-1 animate-fade flex-col">
      <div className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none" data-scrolled={scrolled} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full" aria-label={label} data-row-height={rowHeight} style={{ minWidth }}>
            {colgroup}
            <thead>
              <tr>
                <th className="stick" style={{ left: 0 }}>
                  <TableCheck label="Select all rows" checked={all} indeterminate={some} onChange={(v) => setSelected(v ? new Set(keys) : new Set())} />
                </th>
                <th className="stick" style={{ left: 40 }}>
                  <span className="sr-only">Row number</span>
                </th>
                {columns.map((c, ci) => (
                  <ColumnMenu
                    key={c.key}
                    canHide={!c.sticky}
                    onHide={() => onHide?.(c.key)}
                    onMove={(m) => onMove?.(c.key, m)}
                    sort={
                      onSort?.sortable.includes(c.key)
                        ? { dir: sort?.key === c.key ? sort.dir : null, onChange: (d) => onSort.change(c.key, d) }
                        : undefined
                    }
                    trigger={
                      <th className={cn(c.sticky && stick(ci), "cursor-pointer")} style={pos(c, ci)}>
                        <div className="flex items-center gap-2.5">
                          {c.icon && <c.icon className="size-4 shrink-0 text-textMuted" />}
                          <span className="truncate text-label leading-5 text-textMuted">{c.label}</span>
                          {sort?.key === c.key && (
                            <span className="flex animate-fade text-textSecondary">
                              {sort.dir === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                            </span>
                          )}
                        </div>
                        <span role="separator" aria-label={`Resize ${c.label} column`} className="col-resizer" onPointerDown={(e) => e.stopPropagation()} />
                      </th>
                    }
                  />
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => {
                const k = keys[ri];
                return (
                  <tr key={k} data-selected={selected.has(k) || undefined} onClick={() => onRowClick?.(r)}>
                    <td className="stick" style={{ left: 0 }} onClick={(e) => e.stopPropagation()}>
                      <TableCheck label={`Select row ${ri + 1}`} checked={selected.has(k)} onChange={(v) => toggle(k, v)} />
                    </td>
                    <td className="stick text-center text-label font-light text-textMuted tabular-nums" style={{ left: 40 }}>
                      {ri + 1}
                    </td>
                    {columns.map((c, ci) => (
                      <td key={c.key} className={c.sticky ? stick(ci) : undefined} style={pos(c, ci)}>
                        {c.render(r, ri)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="flex-1" />
          <table className="crm-table crm-table-foot sticky bottom-0 z-[4] w-full" aria-label={`${label} totals`} style={{ minWidth }}>
            {colgroup}
            <tfoot>
              <tr>
                <td className="stick" style={{ left: 0 }} />
                <td className="stick" style={{ left: 40 }} />
                {columns.map((c, ci) => (
                  <td key={c.key} data-col={c.key} className={c.sticky ? stick(ci) : undefined} style={pos(c, ci)}>
                    <CalcCell col={c} rows={rows} />
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      <SelectionBar count={selected.size} noun={noun} onClear={() => setSelected(new Set())}>
        {bulkActions?.([...selected])}
      </SelectionBar>
    </div>
  );
}
