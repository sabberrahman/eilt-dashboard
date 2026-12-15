"use client";

// The leads record table. Same geometry and classes as the shared DataTable, plus what the
// Leads view needs on top: sortable headers, hideable and resizable columns, row heights,
// and a controlled selection that feeds the floating bar.
import { useRef, useState } from "react";
import {
  Building2, CircleDot, CircleDollarSign, Gauge, CalendarClock, UserRound, Footprints, Megaphone, CircleUser, RotateCcwClock,
  ArrowUp, ArrowDown, Minus, ListFilter, ArrowRight, ArrowLeft, ArrowRightToLine, ArrowLeftToLine, EyeOff, type LucideIcon,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from "@/components/overlay";
import { CompanyCell, PersonCell, CellNameRole, TableCheck, cn } from "@/components/ui";
import type { Lead } from "@/data/leads";
import { LeadStagePill, QuietChip, SmallChip, ProbabilityCell } from "./parts";

export type LeadColumn = {
  key: string;
  label: string;
  icon: LucideIcon;
  width: number;
  render: (l: Lead) => React.ReactNode;
  sort: (l: Lead) => string | number;
};

const STAGE_ORDER = { New: 0, Qualified: 1, Proposal: 2, Negotiation: 3, Won: 4, Lost: 5 };
const dateNum = (s: string) => (s ? Date.parse(s) || 0 : 0);
const agoNum = (s: string) => (s === "Today" ? 0 : s === "Yesterday" ? 1 : parseInt(s, 10) || 0);

export const LEAD_COLUMNS: LeadColumn[] = [
  {
    key: "company",
    label: "Company",
    icon: Building2,
    width: 260,
    render: (l) => <CompanyCell mesh={l.mesh} name={l.company} after={l.upsell ? <SmallChip>Upsell</SmallChip> : undefined} />,
    sort: (l) => l.company,
  },
  {
    key: "stage",
    label: "Stage",
    icon: CircleDot,
    width: 150,
    render: (l) => (
      <span className="flex min-w-0 items-center gap-1.5">
        <LeadStagePill stage={l.stage} />
        {l.quiet != null && <QuietChip days={l.quiet} />}
      </span>
    ),
    sort: (l) => STAGE_ORDER[l.stage],
  },
  {
    key: "value",
    label: "Value",
    icon: CircleDollarSign,
    width: 140,
    render: (l) => (
      <span className="text-label text-textPrimary tabular-nums">
        ${l.value.toLocaleString("en-US")} <span className="text-textMuted">/ yr</span>
      </span>
    ),
    sort: (l) => l.value,
  },
  { key: "prob", label: "Probability", icon: Gauge, width: 140, render: (l) => <ProbabilityCell value={l.prob} />, sort: (l) => l.prob },
  {
    key: "close",
    label: "Expected close",
    icon: CalendarClock,
    width: 150,
    render: (l) => <span className="text-label tabular-nums text-textPrimary">{l.close}</span>,
    sort: (l) => dateNum(l.close),
  },
  { key: "contact", label: "Contact", icon: UserRound, width: 260, render: (l) => <CellNameRole name={l.contact} role={l.role} />, sort: (l) => l.contact },
  { key: "next", label: "Next step", icon: Footprints, width: 240, render: (l) => <span className="truncate text-label text-textPrimary">{l.next}</span>, sort: (l) => l.next },
  { key: "source", label: "Source", icon: Megaphone, width: 140, render: (l) => <span className="text-label text-textPrimary">{l.source}</span>, sort: (l) => l.source },
  { key: "owner", label: "Owner", icon: CircleUser, width: 190, render: (l) => <PersonCell n={l.owner} name={l.ownerName} />, sort: (l) => l.ownerName },
  {
    key: "last",
    label: "Last activity",
    icon: RotateCcwClock,
    width: 150,
    render: (l) => <span className="text-label tabular-nums text-textSecondary">{l.last}</span>,
    sort: (l) => agoNum(l.last),
  },
];

export type RowHeight = "compact" | "default" | "comfortable";
export type SortState = { key: string; dir: "asc" | "desc" } | null;

export function sortLeads(rows: Lead[], sort: SortState) {
  if (!sort) return rows;
  const col = LEAD_COLUMNS.find((c) => c.key === sort.key);
  if (!col) return rows;
  const m = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = col.sort(a);
    const y = col.sort(b);
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * m;
  });
}

export function LeadsTable({
  rows,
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
  footerCell,
}: {
  rows: Lead[];
  columns: LeadColumn[];
  widths: Record<string, number>;
  onWidth: (key: string, w: number) => void;
  rowHeight: RowHeight;
  selected: Set<string>;
  onSelected: (s: Set<string>) => void;
  onRowClick: (l: Lead) => void;
  sort: SortState;
  onSort: (s: SortState) => void;
  onMove: (key: string, to: "left" | "right" | "start" | "end") => void;
  onHide: (key: string) => void;
  onFilter: (key: string) => void;
  footerCell: (key: string) => React.ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [resizing, setResizing] = useState<string | null>(null);
  const drag = useRef<{ key: string; x: number; w: number } | null>(null);

  const w = (c: LeadColumn) => widths[c.key] ?? c.width;
  const all = [40, 44, ...columns.map(w)];
  const minWidth = all.reduce((a, b) => a + b, 0);
  const keys = rows.map((r) => r.id);
  const allOn = keys.length > 0 && keys.every((k) => selected.has(k));
  const someOn = !allOn && keys.some((k) => selected.has(k));
  const toggle = (k: string, v: boolean) => {
    const n = new Set(selected);
    if (v) n.add(k);
    else n.delete(k);
    onSelected(n);
  };

  const startResize = (e: React.PointerEvent, c: LeadColumn) => {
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
  const firstSticky = (i: number) => i === 0;

  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none" data-scrolled={scrolled} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full" aria-label="Leads" data-row-height={rowHeight === "default" ? undefined : rowHeight} style={{ minWidth }}>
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
                        className={cn(firstSticky(i) && "stick stick-edge", "cursor-pointer")}
                        style={firstSticky(i) ? { left: 84 } : undefined}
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
                    <DropdownMenuContent sideOffset={5} className="w-56">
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
                      <DropdownMenuItem icon={<ListFilter />} onSelect={() => onFilter(c.key)}>
                        Filter column
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem icon={<ArrowRight />} disabled={i === 0 || i === columns.length - 1} onSelect={() => onMove(c.key, "right")}>
                        Move right
                      </DropdownMenuItem>
                      <DropdownMenuItem icon={<ArrowLeft />} disabled={i <= 1} onSelect={() => onMove(c.key, "left")}>
                        Move left
                      </DropdownMenuItem>
                      <DropdownMenuItem icon={<ArrowRightToLine />} disabled={i === 0 || i === columns.length - 1} onSelect={() => onMove(c.key, "end")}>
                        Move to right end
                      </DropdownMenuItem>
                      <DropdownMenuItem icon={<ArrowLeftToLine />} disabled={i <= 1} onSelect={() => onMove(c.key, "start")}>
                        Move to left end
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem icon={<EyeOff />} destructive disabled={c.key === "company"} onSelect={() => onHide(c.key)}>
                        Hide column
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={r.id} data-selected={selected.has(r.id) || undefined} onClick={() => onRowClick(r)}>
                  <td className="stick" style={{ left: 0 }} onClick={(e) => e.stopPropagation()}>
                    <TableCheck label={`Select row ${ri + 1}`} checked={selected.has(r.id)} onChange={(v) => toggle(r.id, v)} />
                  </td>
                  <td className="stick text-center text-label font-light text-textMuted tabular-nums" style={{ left: 40 }}>
                    {ri + 1}
                  </td>
                  {columns.map((c, i) => (
                    <td key={c.key} className={firstSticky(i) ? "stick stick-edge" : undefined} style={firstSticky(i) ? { left: 84 } : undefined}>
                      {c.render(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex-1" />
          <table className="crm-table crm-table-foot sticky bottom-0 z-[4] w-full" aria-label="Leads totals" style={{ minWidth }}>
            {colgroup}
            <tfoot>
              <tr>
                <td className="stick" style={{ left: 0 }} />
                <td className="stick" style={{ left: 40 }} />
                {columns.map((c, i) => (
                  <td key={c.key} className={firstSticky(i) ? "stick stick-edge" : undefined} style={firstSticky(i) ? { left: 84 } : undefined}>
                    {footerCell(c.key)}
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
