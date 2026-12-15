"use client";

// Record table for Network and Helpdesk: sticky check, number and first column, a sort arrow on
// the sorted header, the active (drawer-open) row, the sticky Calculate footer and the selection bar.
// Built on the ui table pieces; ui/DataTable has no sort arrow or active row yet.
import { useState } from "react";
import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";
import { CalculateButton, SelectionBar, TableCheck } from "@/components/ui/table";
import { cn } from "@/components/ui/cn";

export type RecordColumn<R> = {
  key: string;
  label: string;
  icon: LucideIcon;
  width: number;
  sticky?: boolean;
  render: (row: R, index: number) => React.ReactNode;
  tdClassName?: string;
};

export type Sort = { key: string; dir: "asc" | "desc" } | null;

export function RecordTable<R>({
  label,
  totalsLabel,
  columns,
  rows,
  rowKey,
  sort,
  onSort,
  activeKey,
  onRowClick,
  noun,
  bulkActions,
}: {
  label: string;
  totalsLabel: string;
  columns: RecordColumn<R>[];
  rows: R[];
  rowKey: (row: R) => string;
  sort: Sort;
  onSort: (key: string) => void;
  activeKey?: string | null;
  onRowClick?: (row: R, index: number) => void;
  noun: string;
  /** Selection-bar actions; a function gets the selected row keys. */
  bulkActions?: React.ReactNode | ((keys: string[]) => React.ReactNode);
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [scrolled, setScrolled] = useState(false);

  const widths = [40, 44, ...columns.map((c) => c.width)];
  const minWidth = widths.reduce((a, b) => a + b, 0);
  const lefts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  const lastSticky = columns.reduce((acc, c, i) => (c.sticky ? i : acc), -1);
  const stick = (ci: number) => (columns[ci].sticky ? (ci === lastSticky ? "stick stick-edge" : "stick") : undefined);
  const left = (ci: number) => (columns[ci].sticky ? { left: lefts[ci + 2] } : undefined);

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

  const count = [...selected].filter((k) => keys.includes(k)).length;

  return (
    <>
      <div className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none" data-scrolled={scrolled} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full" aria-label={label} style={{ minWidth }}>
            {colgroup}
            <thead>
              <tr>
                <th className="stick" style={{ left: 0 }}>
                  <TableCheck label="Select all rows" checked={all} indeterminate={some} onChange={(v) => setSelected(v ? new Set(keys) : new Set())} />
                </th>
                <th className="stick" style={{ left: 40 }}>
                  <span className="sr-only">Row number</span>
                </th>
                {columns.map((c, ci) => {
                  const Icon = c.icon;
                  const on = sort?.key === c.key;
                  return (
                    <th key={c.key} className={cn(stick(ci), "cursor-pointer")} style={left(ci)} onClick={() => onSort(c.key)}>
                      <div className="flex items-center gap-2.5">
                        <Icon className="size-4 shrink-0 text-textMuted" />
                        <span className="truncate text-label leading-5 text-textMuted">{c.label}</span>
                        {on && (
                          <span key={sort.dir} className="flex animate-fade text-textSecondary">
                            {sort.dir === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                          </span>
                        )}
                      </div>
                      <span role="separator" aria-label={`Resize ${c.label} column`} className="col-resizer" onClick={(e) => e.stopPropagation()} />
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => {
                const k = keys[ri];
                const sel = selected.has(k) || activeKey === k;
                return (
                  <tr key={k} data-selected={sel || undefined} onClick={() => onRowClick?.(r, ri)}>
                    <td className="stick" style={{ left: 0 }} onClick={(e) => e.stopPropagation()}>
                      <TableCheck label={`Select row ${ri + 1}`} checked={selected.has(k)} onChange={(v) => toggle(k, v)} />
                    </td>
                    <td className="stick text-center text-label font-light text-textMuted tabular-nums" style={{ left: 40 }}>
                      {ri + 1}
                    </td>
                    {columns.map((c, ci) => (
                      <td key={c.key} className={cn(stick(ci), c.tdClassName)} style={left(ci)}>
                        {c.render(r, ri)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="flex-1" />
          <table className="crm-table crm-table-foot sticky bottom-0 z-[4] w-full" aria-label={totalsLabel} style={{ minWidth }}>
            {colgroup}
            <tfoot>
              <tr>
                <td className="stick" style={{ left: 0 }} />
                <td className="stick" style={{ left: 40 }} />
                {columns.map((c, ci) => (
                  <td key={c.key} className={stick(ci)} style={left(ci)}>
                    <CalculateButton />
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      <SelectionBar count={count} noun={noun} onClear={() => setSelected(new Set())}>
        {typeof bulkActions === "function" ? bulkActions([...selected].filter((k) => keys.includes(k))) : bulkActions}
      </SelectionBar>
    </>
  );
}

/** Sort rows by a key getter; strings compare naturally, numbers numerically. Stable. */
export function sortRows<R>(rows: R[], sort: Sort, get: (row: R, key: string) => string | number) {
  if (!sort) return rows;
  const m = sort.dir === "asc" ? 1 : -1;
  return rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => {
      const x = get(a.r, sort.key);
      const y = get(b.r, sort.key);
      const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return c * m || a.i - b.i;
    })
    .map((o) => o.r);
}
