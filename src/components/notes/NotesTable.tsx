"use client";

// The notes record table: sticky row number and Note column, header menus (sort / filter),
// drag-to-resize columns, row heights, and a sticky footer whose "Calculate" cells toggle
// to a count.
import { useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Building2, CalendarDays, ChevronDown, Link2, ListFilter, Minus, Sparkles, SquareText, TextAlignStart,
  UserRound, type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { CompanyCell } from "@/components/ui/entity";
import type { Mesh } from "@/components/ui/entity";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/overlay";
import { AuthorMark, LinkedText, noteText } from "./parts";
import { sortNotes, type ColKey, type ColWidth, type NoteState, type RowHeight, type SortKey } from "./model";

export type Column = { key: ColKey; label: string; icon: LucideIcon; width: number; col: string; locked?: boolean };
export const COLUMNS: Column[] = [
  { key: "title", label: "Note", icon: SquareText, width: 280, col: "document", locked: true },
  { key: "customer", label: "Customer", icon: Building2, width: 220, col: "company" },
  { key: "linked", label: "Linked to", icon: Link2, width: 240, col: "linked" },
  { key: "content", label: "Content", icon: TextAlignStart, width: 360, col: "description" },
  { key: "by", label: "Written by", icon: UserRound, width: 190, col: "uploader" },
  { key: "updated", label: "Updated", icon: CalendarDays, width: 170, col: "uploaded" },
];
const SCALE: Record<ColWidth, number> = { compact: 0.82, default: 1, wide: 1.3 };
const SORT_OF: Partial<Record<ColKey, SortKey>> = { title: "title", customer: "customer", by: "by", updated: "updated", linked: "linked", content: "content" };

export function NotesTable({
  rows,
  rowHeight,
  colWidth,
  widths,
  onWidth,
  hidden,
  order,
  onMove,
  sort,
  desc,
  onSort,
  onOpen,
  onFilterColumn,
}: {
  rows: NoteState[];
  rowHeight: RowHeight;
  colWidth: ColWidth;
  widths: Partial<Record<ColKey, number>>;
  onWidth: (k: ColKey, w: number | undefined) => void;
  hidden: ColKey[];
  /** Column order (the Note column always stays first). */
  order: ColKey[];
  onMove: (k: ColKey, dir: -1 | 1) => void;
  sort: SortKey;
  desc: boolean;
  onSort: (k: SortKey, desc: boolean) => void;
  onOpen: (id: string) => void;
  onFilterColumn: (k: ColKey) => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [calc, setCalc] = useState<ColKey[]>([]);
  const [resizing, setResizing] = useState<ColKey | null>(null);
  const cols = order.map((k) => COLUMNS.find((c) => c.key === k)!).filter((c) => !hidden.includes(c.key));
  const w = (c: Column) => widths[c.key] ?? Math.round(c.width * SCALE[colWidth]);
  const all = [44, ...cols.map(w)];
  const minWidth = all.reduce((a, b) => a + b, 0);
  const sorted = sortNotes(rows, sort, desc);

  const colgroup = (
    <colgroup>
      {all.map((x, i) => (
        <col key={i} style={{ width: x }} />
      ))}
    </colgroup>
  );

  const startResize = (e: React.PointerEvent, c: Column) => {
    e.preventDefault();
    e.stopPropagation();
    const x0 = e.clientX;
    const w0 = w(c);
    setResizing(c.key);
    const move = (ev: PointerEvent) => onWidth(c.key, Math.max(80, w0 + ev.clientX - x0));
    const up = () => {
      setResizing(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none" data-scrolled={scrolled} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full" aria-label="Notes" data-row-height={rowHeight === "default" ? undefined : rowHeight} style={{ minWidth }}>
            {colgroup}
            <thead>
              <tr>
                <th scope="col" className="stick" style={{ left: 0 }}>
                  <span className="sr-only">Row number</span>
                </th>
                {cols.map((c, ci) => {
                  const sk = SORT_OF[c.key]!;
                  const canLeft = !c.locked && ci > 1;
                  const canRight = !c.locked && ci < cols.length - 1;
                  const active = sort === sk;
                  const SortIcon = active ? (desc ? ArrowDown : ArrowUp) : null;
                  return (
                    <DropdownMenu key={c.key}>
                      <DropdownMenuTrigger asChild>
                        <th
                          scope="col"
                          data-col={c.col}
                          data-movable={c.locked ? undefined : true}
                          tabIndex={0}
                          aria-roledescription={c.locked ? undefined : "movable column header"}
                          title={c.locked ? undefined : "Drag to move · Alt + ←/→ to move with the keyboard"}
                          aria-sort={active ? (desc ? "descending" : "ascending") : undefined}
                          className={cn(c.locked ? "stick stick-edge" : undefined, "cursor-pointer")}
                          style={c.locked ? { left: 44 } : undefined}
                        >
                          <div className="flex items-center gap-2.5">
                            <c.icon className="size-4 shrink-0 text-textMuted" />
                            <span className="truncate text-label leading-5 text-textMuted">{c.label}</span>
                            {SortIcon && (
                              <span key={String(desc)} className="flex animate-fade text-textSecondary">
                                <SortIcon className="size-3.5" />
                              </span>
                            )}
                          </div>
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
                              onWidth(c.key, undefined);
                            }}
                          />
                        </th>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" sideOffset={5} className="w-56">
                        <DropdownMenuItem icon={<ArrowUp />} selected={active && !desc} onSelect={() => onSort(sk, false)}>
                          Ascending
                        </DropdownMenuItem>
                        <DropdownMenuItem icon={<ArrowDown />} selected={active && desc} onSelect={() => onSort(sk, true)}>
                          Descending
                        </DropdownMenuItem>
                        <DropdownMenuItem icon={<Minus />} selected={!active} onSelect={() => onSort("default", false)}>
                          No sorting
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem icon={<ListFilter />} onSelect={() => onFilterColumn(c.key)}>
                          Filter column
                        </DropdownMenuItem>
                        {(canLeft || canRight) && <DropdownMenuSeparator />}
                        {canLeft && (
                          <DropdownMenuItem icon={<ArrowLeft />} onSelect={() => onMove(c.key, -1)}>
                            Move left
                          </DropdownMenuItem>
                        )}
                        {canRight && (
                          <DropdownMenuItem icon={<ArrowRight />} onSelect={() => onMove(c.key, 1)}>
                            Move right
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map((n, i) => (
                <tr
                  key={n.id}
                  data-flip-id={n.id}
                  data-selected={false}
                  tabIndex={0}
                  onClick={() => onOpen(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onOpen(n.id);
                  }}
                >
                  <td className="stick text-center text-label font-light text-textMuted tabular-nums" style={{ left: 0 }}>
                    {i + 1}
                  </td>
                  {cols.map((c) => (
                    <td key={c.key} data-col={c.col} className={c.locked ? "stick stick-edge" : undefined} style={c.locked ? { left: 44 } : undefined}>
                      <Cell note={n} k={c.key} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex-1" aria-hidden />
          <table className="crm-table crm-table-foot sticky bottom-0 z-[4] w-full" aria-label="Notes totals" style={{ minWidth }}>
            {colgroup}
            <tfoot>
              <tr>
                <td className="stick" style={{ left: 0 }} />
                {cols.map((c) => {
                  const on = calc.includes(c.key);
                  return (
                    <td key={c.key} data-col={c.col} className={c.locked ? "stick stick-edge" : undefined} style={c.locked ? { left: 44 } : undefined}>
                      <button
                        type="button"
                        onClick={() => setCalc((x) => (on ? x.filter((k) => k !== c.key) : [...x, c.key]))}
                        className={cn("flex size-full items-center gap-2.5 text-left text-textMuted transition-opacity hover:opacity-100", on ? "opacity-100" : "opacity-70")}
                      >
                        <ChevronDown className={cn("size-4 shrink-0 transition-transform", on && "-rotate-90")} />
                        <span key={String(on)} className="animate-fade truncate text-label">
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

function Cell({ note: n, k }: { note: NoteState; k: ColKey }) {
  if (k === "title") {
    const Icon = n.ai ? Sparkles : SquareText;
    return (
      <span className="flex min-w-0 items-center gap-2">
        <Icon className="size-4 shrink-0 text-textMuted" />
        <span className="truncate text-label text-textPrimary">{n.title || "Untitled note"}</span>
      </span>
    );
  }
  if (k === "customer") return <CompanyCell mesh={n.mesh as Mesh} name={n.customer} />;
  if (k === "linked") return n.links[0] ? <LinkedText link={n.links[0]} /> : <span className="text-label text-textMuted">Customer</span>;
  if (k === "content") return <span className="truncate text-label text-textMuted">{noteText(n)}</span>;
  if (k === "by")
    return (
      <span className="flex min-w-0 items-center gap-2">
        <AuthorMark by={n.by} />
        <span className="truncate text-label text-textPrimary">{n.by.name}</span>
      </span>
    );
  return <span className="text-label text-textPrimary tabular-nums">{n.updated}</span>;
}
