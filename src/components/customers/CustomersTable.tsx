"use client";

// The customers record table: sticky check, number and company columns, header menus (sort, filter,
// move, hide), drag-to-resize, optional group rows and a "Calculate" footer that toggles each total.
import { Fragment, useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowLeftToLine, ArrowRight, ArrowRightToLine, ArrowUp, ChevronDown, ChevronRight, EyeOff, ListFilter, Minus, type LucideIcon,
} from "lucide-react";
import { TableCheck, cn } from "@/components/ui";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/overlay";
import type { CustomerRow } from "@/data/customers";

export type RowHeight = "compact" | "default" | "comfortable";
export type SortState = { key: string; dir: "asc" | "desc" } | null;
export type CalcKind = "count" | "unique" | "average" | "sum";

export type CustomerColumn = {
  key: string;
  label: string;
  icon: LucideIcon;
  width: number;
  calc: CalcKind;
  /** Value used for sorting and unique counts. */
  value: (c: CustomerRow) => string | number;
  render: (c: CustomerRow) => React.ReactNode;
};

export type Group = { key: string; label: string; rows: CustomerRow[] };

const money = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function calcText(col: CustomerColumn, rows: CustomerRow[]) {
  if (col.calc === "count") return `Count ${rows.length}`;
  if (col.calc === "unique") return `Unique ${new Set(rows.map(col.value)).size}`;
  const nums = rows.map(col.value).filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
  if (col.calc === "sum") return `Sum ${money(nums.reduce((a, b) => a + b, 0))}`;
  const avg = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
  return `Average ${avg >= 0 ? "+" : ""}${avg.toFixed(2)}%`;
}

function CalcCell({ col, rows }: { col: CustomerColumn; rows: CustomerRow[] }) {
  const [on, setOn] = useState(false);
  const label = on ? calcText(col, rows) : "Calculate";
  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      className="flex size-full items-center gap-2.5 text-left text-textMuted opacity-70 transition-opacity hover:opacity-100"
    >
      <ChevronDown className={cn("size-4 shrink-0 transition-transform", on && "-rotate-90")} />
      <span key={label} className="animate-fade truncate text-label">
        {label}
      </span>
    </button>
  );
}

export function CustomersTable({
  rows,
  groups,
  columns,
  widths,
  onWidth,
  rowHeight,
  selected,
  onSelected,
  onRowClick,
  sort,
  onSort,
  onMove,
  onHide,
  onFilter,
}: {
  rows: CustomerRow[];
  groups: Group[] | null;
  columns: CustomerColumn[];
  widths: Record<string, number>;
  onWidth: (key: string, w: number) => void;
  rowHeight: RowHeight;
  selected: Set<number>;
  onSelected: (s: Set<number>) => void;
  onRowClick: (c: CustomerRow) => void;
  sort: SortState;
  onSort: (s: SortState) => void;
  onMove: (key: string, to: "left" | "right" | "start" | "end") => void;
  onHide: (key: string) => void;
  onFilter: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [resizing, setResizing] = useState<string | null>(null);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const drag = useRef<{ key: string; x: number; w: number } | null>(null);

  const w = (c: CustomerColumn) => widths[c.key] ?? c.width;
  const all = [40, 44, ...columns.map(w)];
  const minWidth = all.reduce((a, b) => a + b, 0);
  const keys = rows.map((r) => r.id);
  const allOn = keys.length > 0 && keys.every((k) => selected.has(k));
  const someOn = !allOn && keys.some((k) => selected.has(k));
  const toggle = (k: number, v: boolean) => {
    const n = new Set(selected);
    if (v) n.add(k);
    else n.delete(k);
    onSelected(n);
  };

  const startResize = (e: React.PointerEvent, c: CustomerColumn) => {
    e.preventDefault();
    e.stopPropagation();
    drag.current = { key: c.key, x: e.clientX, w: w(c) };
    setResizing(c.key);
    const move = (ev: PointerEvent) => {
      const d = drag.current;
      if (d) onWidth(d.key, Math.max(90, d.w + ev.clientX - d.x));
    };
    const up = () => {
      drag.current = null;
      setResizing(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const colgroup = (
    <colgroup>
      {all.map((x, i) => (
        <col key={i} style={{ width: x }} />
      ))}
    </colgroup>
  );

  let n = 0;
  const body = (list: CustomerRow[]) =>
    list.map((r) => {
      n += 1;
      const num = n;
      return (
        <tr key={r.id} data-flip-id={r.id} data-selected={selected.has(r.id)} tabIndex={0} onClick={() => onRowClick(r)} onKeyDown={(e) => e.key === "Enter" && onRowClick(r)}>
          <td className="stick" style={{ left: 0 }} onClick={(e) => e.stopPropagation()}>
            <TableCheck label={`Select row ${num}`} checked={selected.has(r.id)} onChange={(v) => toggle(r.id, v)} />
          </td>
          <td className="stick text-center text-label font-light text-textMuted tabular-nums" style={{ left: 40 }}>
            {num}
          </td>
          {columns.map((c, i) => (
            <td key={c.key} data-col={c.key} className={i === 0 ? "stick stick-edge" : undefined} style={i === 0 ? { left: 84 } : undefined}>
              {c.render(r)}
            </td>
          ))}
        </tr>
      );
    });

  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none" data-scrolled={scrolled} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full" aria-label="Customers" data-row-height={rowHeight === "default" ? undefined : rowHeight} style={{ minWidth }}>
            {colgroup}
            <thead>
              <tr>
                <th className="stick" style={{ left: 0 }}>
                  <TableCheck label="Select all rows" checked={allOn} indeterminate={someOn} onChange={(v) => onSelected(v ? new Set(keys) : new Set())} />
                </th>
                <th className="stick" style={{ left: 40 }}>
                  <span className="sr-only">Row number</span>
                </th>
                {columns.map((c, i) => (
                  <DropdownMenu key={c.key} modal={false}>
                    <DropdownMenuTrigger asChild>
                      <th
                        scope="col"
                        data-col={c.key}
                        aria-haspopup="menu"
                        tabIndex={0}
                        className={cn(i === 0 && "stick stick-edge", "cursor-pointer")}
                        style={i === 0 ? { left: 84 } : undefined}
                      >
                        <div className="flex items-center gap-2.5">
                          <c.icon className="size-4 shrink-0 text-textMuted" />
                          <span className="truncate text-label leading-5 text-textMuted">{c.label}</span>
                          {sort?.key === c.key && (
                            <span key={sort.dir} className="flex animate-fade text-textSecondary">
                              {sort.dir === "asc" ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />}
                            </span>
                          )}
                        </div>
                        <span
                          role="separator"
                          aria-orientation="vertical"
                          aria-label={`Resize ${c.label} column`}
                          title="Drag to resize · double-click to reset"
                          tabIndex={0}
                          className="col-resizer"
                          data-active={resizing === c.key}
                          onPointerDown={(e) => startResize(e, c)}
                          onClick={(e) => e.stopPropagation()}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            onWidth(c.key, c.width);
                          }}
                        />
                      </th>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      <DropdownMenuRadioGroup
                        value={sort?.key === c.key ? sort.dir : "none"}
                        onValueChange={(v) => onSort(v === "none" ? null : { key: c.key, dir: v as "asc" | "desc" })}
                      >
                        <DropdownMenuRadioItem value="asc" icon={<ArrowUp />}>
                          Ascending
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="desc" icon={<ArrowDown />}>
                          Descending
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="none" icon={<Minus />}>
                          No sorting
                        </DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem icon={<ListFilter />} onSelect={onFilter}>
                        Filter column
                      </DropdownMenuItem>
                      {i > 0 && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem icon={<ArrowRight />} disabled={i === columns.length - 1} onSelect={() => onMove(c.key, "right")}>
                            Move right
                          </DropdownMenuItem>
                          <DropdownMenuItem icon={<ArrowLeft />} disabled={i === 1} onSelect={() => onMove(c.key, "left")}>
                            Move left
                          </DropdownMenuItem>
                          <DropdownMenuItem icon={<ArrowRightToLine />} disabled={i === columns.length - 1} onSelect={() => onMove(c.key, "end")}>
                            Move to right end
                          </DropdownMenuItem>
                          <DropdownMenuItem icon={<ArrowLeftToLine />} disabled={i === 1} onSelect={() => onMove(c.key, "start")}>
                            Move to left end
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem icon={<EyeOff />} destructive onSelect={() => onHide(c.key)}>
                            Hide column
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups
                ? groups.map((g) => {
                    const open = !closed.has(g.key);
                    return (
                      <Fragment key={g.key}>
                        <tr data-group-row="true" data-flip-id={`group:${g.key}`}>
                          <td colSpan={columns.length + 2} style={{ cursor: "default" }}>
                            <button
                              type="button"
                              aria-expanded={open}
                              onClick={() =>
                                setClosed((s) => {
                                  const x = new Set(s);
                                  if (open) x.add(g.key);
                                  else x.delete(g.key);
                                  return x;
                                })
                              }
                              className="sticky left-0 flex h-full items-center gap-2 px-3 text-left"
                            >
                              <ChevronRight className={cn("size-3.5 shrink-0 text-textMuted transition-transform duration-(--motion-base)", open && "rotate-90")} />
                              <span className="text-label text-textPrimary">{g.label}</span>
                              <span className="text-caption text-textMuted tabular-nums">{g.rows.length}</span>
                            </button>
                          </td>
                        </tr>
                        {open ? body(g.rows) : ((n += g.rows.length), null)}
                      </Fragment>
                    );
                  })
                : body(rows)}
            </tbody>
          </table>
          <div className="flex-1" />
          <table className="crm-table crm-table-foot sticky bottom-0 z-[4] w-full" aria-label="Customers totals" style={{ minWidth }}>
            {colgroup}
            <tfoot>
              <tr>
                <td className="stick" style={{ left: 0 }} />
                <td className="stick" style={{ left: 40 }} />
                {columns.map((c, i) => (
                  <td key={c.key} data-col={c.key} className={i === 0 ? "stick stick-edge" : undefined} style={i === 0 ? { left: 84 } : undefined}>
                    <CalcCell col={c} rows={rows} />
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
