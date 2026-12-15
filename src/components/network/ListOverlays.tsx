"use client";

// Floating pieces of the record lists (Network, Helpdesk), built on the shared overlays:
// the Filter popover with tick sections and the Manage View drawer.
import { ArrowUpDown, ChevronRight, CircleArrowDown, Columns3, LayoutDashboard, Link2, ListFilter, MoveHorizontal, RotateCcw, Rows3, type LucideIcon } from "lucide-react";
import { CheckBox, Drawer, MENU_ITEM_BASE, MenuLabel, MenuSeparator, Popover, PopoverContent, PopoverTrigger, toast } from "@/components/overlay";
import { cn } from "@/components/ui/cn";

export type FilterSection = { label: string; items: { value: string; node: React.ReactNode }[] };

// 27.5px rows, as the reference (13px text on a 19.5px line plus 4px above and below).
const CHECK_ROW = cn(MENU_ITEM_BASE, "h-[27.5px] gap-2.5 text-textSecondary hover:text-textPrimary data-[highlighted]:text-textPrimary");

/** Filter popover: uppercase sections of tick rows (Strength, Tags, Known by …). */
export function FilterPopover({
  trigger,
  sections,
  value,
  onChange,
}: {
  trigger: React.ReactNode;
  sections: FilterSection[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" className="w-64">
        {sections.map((s, i) => (
          <div key={s.label}>
            {i > 0 && <MenuSeparator />}
            <MenuLabel>{s.label}</MenuLabel>
            {s.items.map((it) => {
              const on = value.includes(it.value);
              return (
                <button key={it.value} type="button" role="menuitemcheckbox" aria-checked={on} onClick={() => toggle(it.value)} className={CHECK_ROW}>
                  <CheckBox checked={on} />
                  {it.node}
                </button>
              );
            })}
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}

type ViewRow = { icon: LucideIcon; label: string; value?: string; onClick?: () => void; disabled?: boolean };

/** "Manage View:" drawer behind Edit View: grouped setting rows. */
export function ManageViewDrawer({
  open,
  onOpenChange,
  layout,
  filter = "All",
  sort,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** Shown as the first row when the page has more than one layout in the drawer (Network). */
  layout?: string;
  filter?: string;
  sort: string;
}) {
  const groups: ViewRow[][] = [
    [
      ...(layout ? [{ icon: Rows3, label: "Layout", value: layout }] : []),
      { icon: Link2, label: "Copy Link", onClick: () => toast({ icon: <Link2 />, message: "Link to view copied" }) },
      { icon: LayoutDashboard, label: "Overview Cards", value: "Show" },
    ],
    [
      { icon: Rows3, label: "Row Height", value: "Default" },
      { icon: MoveHorizontal, label: "Column Width", value: "Default" },
      // Nothing to reset until a column has been dragged wider or narrower.
      { icon: RotateCcw, label: "Reset Column Width", disabled: true },
    ],
    [
      { icon: Columns3, label: "Columns", value: "Show All" },
      { icon: ListFilter, label: "Filter", value: filter },
      { icon: ArrowUpDown, label: "Sort", value: sort },
    ],
    ...(layout ? [[{ icon: CircleArrowDown, label: "Export Table" }]] : []),
  ];
  return (
    <Drawer open={open} onOpenChange={onOpenChange} label="Manage View" title="Manage View:" width={400}>
      <div className="flex flex-col gap-3 overflow-y-auto p-3">
        {groups.map((g, gi) => (
          <ul key={gi} className="flex flex-col divide-y divide-borderDark overflow-hidden rounded-lg border border-borderDark">
            {g.map((r) => (
              <li key={r.label}>
                <button
                  type="button"
                  onClick={r.onClick}
                  disabled={r.disabled}
                  className="flex h-10 w-full items-center gap-2.5 px-3 text-left transition-colors hover:bg-panelBg focus-visible:bg-panelBg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent"
                >
                  <r.icon className="size-4 shrink-0 text-textMuted" />
                  {r.value != null ? (
                    <>
                      <span className="shrink-0 text-label whitespace-nowrap text-textPrimary">{r.label}</span>
                      <span className="min-w-0 flex-1 truncate text-right text-label text-textMuted">{r.value}</span>
                      <ChevronRight className="size-4 shrink-0 text-textMuted" />
                    </>
                  ) : (
                    <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{r.label}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </Drawer>
  );
}
