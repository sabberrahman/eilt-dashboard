"use client";

// Record table for Documents and Workflows: row numbers, a pinned first column, a sort menu on every
// header and a "Calculate" footer that counts the column.
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ListFilter, Minus, type LucideIcon } from "lucide-react";
import { HeadLabel, cn } from "@/components/ui";
import { Menu, MenuItem, MenuSeparator } from "./overlays";

export type RecordColumn<R> = {
  key: string;
  label: string;
  icon: LucideIcon;
  width: number;
  sticky?: boolean;
  render: (row: R) => React.ReactNode;
  /** Value used by Ascending / Descending. */
  sortValue?: (row: R) => string | number;
};

export type Sort = { key: string; dir: "asc" | "desc" } | null;

export function RecordTable<R>({
  label,
  columns,
  rows,
  rowKey,
  onRowClick,
  sort,
  onSort,
}: {
  label: string;
  columns: RecordColumn<R>[];
  rows: R[];
  rowKey: (row: R) => string;
  onRowClick?: (row: R) => void;
  sort: Sort;
  onSort: (s: Sort) => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const setSort = onSort;
  const [counted, setCounted] = useState<Set<string>>(new Set());

  const widths = [44, ...columns.map((c) => c.width)];
  const minWidth = widths.reduce((a, b) => a + b, 0);
  const lefts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  const lastSticky = columns.reduce((acc, c, i) => (c.sticky ? i : acc), -1);
  const stickCls = (ci: number) => (ci === lastSticky ? "stick stick-edge" : "stick");

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return rows;
    const v = col.sortValue;
    const out = [...rows].sort((a, b) => {
      const x = v(a);
      const y = v(b);
      return typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    });
    return sort.dir === "desc" ? out.reverse() : out;
  }, [rows, sort, columns]);

  const colgroup = (
    <colgroup>
      {widths.map((w, i) => (
        <col key={i} style={{ width: w }} />
      ))}
    </colgroup>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none" data-scrolled={scrolled} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full" aria-label={label} style={{ minWidth }}>
            {colgroup}
            <thead>
              <tr>
                <th className="stick" style={{ left: 0 }}>
                  <span className="sr-only">Row number</span>
                </th>
                {columns.map((c, ci) => {
                  const dir = sort?.key === c.key ? sort.dir : null;
                  return (
                    <Menu
                      key={c.key}
                      className="w-56"
                      trigger={
                        <th className={cn(c.sticky && stickCls(ci), "cursor-pointer")} style={c.sticky ? { left: lefts[ci + 1] } : undefined}>
                          <HeadLabel icon={c.icon}>{c.label}</HeadLabel>
                          <span role="separator" aria-label={`Resize ${c.label} column`} className="col-resizer" />
                        </th>
                      }
                    >
                      <MenuItem icon={ArrowUp} checked={dir === "asc"} onSelect={() => setSort({ key: c.key, dir: "asc" })}>
                        Ascending
                      </MenuItem>
                      <MenuItem icon={ArrowDown} checked={dir === "desc"} onSelect={() => setSort({ key: c.key, dir: "desc" })}>
                        Descending
                      </MenuItem>
                      <MenuItem icon={Minus} checked={dir === null} onSelect={() => setSort(null)}>
                        No sorting
                      </MenuItem>
                      <MenuSeparator />
                      <MenuItem icon={ListFilter} checked={false}>
                        Filter column
                      </MenuItem>
                    </Menu>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, ri) => (
                <tr key={rowKey(r)} onClick={() => onRowClick?.(r)}>
                  <td className="stick text-center text-label font-light text-textMuted tabular-nums" style={{ left: 0 }}>
                    {ri + 1}
                  </td>
                  {columns.map((c, ci) => (
                    <td key={c.key} className={c.sticky ? stickCls(ci) : undefined} style={c.sticky ? { left: lefts[ci + 1] } : undefined}>
                      {c.render(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex-1" />
          <table className="crm-table crm-table-foot sticky bottom-0 z-[4] w-full" aria-label={`${label} totals`} style={{ minWidth }}>
            {colgroup}
            <tfoot>
              <tr>
                <td className="stick" style={{ left: 0 }} />
                {columns.map((c, ci) => {
                  const on = counted.has(c.key);
                  return (
                    <td key={c.key} className={c.sticky ? stickCls(ci) : undefined} style={c.sticky ? { left: lefts[ci + 1] } : undefined}>
                      <button
                        type="button"
                        onClick={() =>
                          setCounted((s) => {
                            const n = new Set(s);
                            if (on) n.delete(c.key);
                            else n.add(c.key);
                            return n;
                          })
                        }
                        className={cn("flex size-full items-center gap-2.5 text-left transition-opacity hover:opacity-100", "text-textMuted", !on && "opacity-70")}
                      >
                        <ChevronDown className={cn("size-4 shrink-0 transition-transform", on && "-rotate-90")} />
                        <span key={on ? "n" : "c"} className="animate-fade truncate text-label">
                          {on ? `Count ${rows.length}` : "Calculate"}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
