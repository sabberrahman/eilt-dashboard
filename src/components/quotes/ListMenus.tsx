"use client";

// Menus on the record lists: the column header menu and the owner filter.
import { ArrowDown, ArrowLeft, ArrowLeftToLine, ArrowRight, ArrowRightToLine, ArrowUp, EyeOff, ListFilter, Minus, X } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/overlay";
import { Avatar } from "@/components/ui/entity";
import { QUOTE_OWNERS } from "@/data/quotes";
import { ToolButton } from "./ListParts";

export type ColumnMove = "right" | "left" | "end" | "start";

/** Header cell menu. The trigger is the whole header cell (passed as a th). */
export type SortDir = "asc" | "desc" | null;
const SORT_ITEMS: [SortDir, string, React.ReactNode][] = [
  ["asc", "Ascending", <ArrowUp key="a" />],
  ["desc", "Descending", <ArrowDown key="d" />],
  [null, "No sorting", <Minus key="n" />],
];

export function ColumnMenu({
  trigger,
  onHide,
  onMove,
  canHide = true,
  sort,
}: {
  trigger: React.ReactElement;
  onHide: () => void;
  onMove: (m: ColumnMove) => void;
  canHide?: boolean;
  /** Sortable columns get Ascending / Descending / No sorting on top. */
  sort?: { dir: SortDir; onChange: (d: SortDir) => void };
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" sideOffset={5}>
        {sort && (
          <>
            {SORT_ITEMS.map(([d, label, icon]) => (
              <DropdownMenuItem key={label} icon={icon} selected={sort.dir === d} onSelect={() => sort.onChange(d)} className={sort.dir === d ? "text-textPrimary" : undefined}>
                {label}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem icon={<ListFilter />}>Filter column</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<ArrowRight />} onSelect={() => onMove("right")}>
          Move right
        </DropdownMenuItem>
        <DropdownMenuItem icon={<ArrowLeft />} onSelect={() => onMove("left")}>
          Move left
        </DropdownMenuItem>
        <DropdownMenuItem icon={<ArrowRightToLine />} onSelect={() => onMove("end")}>
          Move to right end
        </DropdownMenuItem>
        <DropdownMenuItem icon={<ArrowLeftToLine />} onSelect={() => onMove("start")}>
          Move to left end
        </DropdownMenuItem>
        {canHide && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<EyeOff />} destructive onSelect={onHide}>
              Hide column
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function OwnerFilter({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <ToolButton icon={ListFilter} label="Filter" hideLabel />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56" sideOffset={6}>
        {QUOTE_OWNERS.map((o) => {
          const on = value === o.name;
          return (
            <DropdownMenuItem key={o.name} icon={<Avatar n={o.av} className="size-4" />} selected={on} onSelect={() => onChange(on ? null : o.name)} className={on ? "text-textPrimary" : undefined}>
              {o.name}
            </DropdownMenuItem>
          );
        })}
        {value && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<X className="size-4" />} onSelect={() => onChange(null)}>
              Clear filter
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
