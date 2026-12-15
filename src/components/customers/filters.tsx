"use client";

// Filter chips, sorting and grouping shared by the Filter & Sort popover, the Edit View drawer
// and every customers view.
import { ListFilter } from "lucide-react";
import { avatarBg, cn } from "@/components/ui";
import { Popover, PopoverContent, PopoverTrigger, SelectBox, SelectContent, SelectItem, SelectRoot } from "@/components/overlay";
import type { CustomerRow } from "@/data/customers";

export type Filters = { growth: "all" | "growing" | "declining"; rating: string[]; tags: string[]; employees: string[]; founder: string[] };
export const NO_FILTERS: Filters = { growth: "all", rating: [], tags: [], employees: [], founder: [] };
export const filterCount = (f: Filters) => (f.growth !== "all" ? 1 : 0) + f.rating.length + f.tags.length + f.employees.length + f.founder.length;

export const RATINGS: { label: string; dot: string }[] = [
  { label: "Excellent", dot: "bg-green-500" },
  { label: "Good", dot: "bg-green-500" },
  { label: "Normal", dot: "bg-blue-500" },
  { label: "Bad", dot: "bg-red-500" },
  { label: "Very Bad", dot: "bg-red-500" },
];
export const TAGS = ["B2B", "Animation", "Education", "B2C", "Enterprise", "Pre-seed", "Seed"];
export const EMPLOYEES = ["1-10", "11-100", "100-199", "200-500", "500-1000"];
export const FOUNDERS: [string, number][] = [
  ["Veronica Han", 8],
  ["John Harry", 12],
  ["Lily Sinh Katty", 17],
];
export const OWNERS: [string, number][] = [
  ["Jane Moore", 3],
  ["Veronica Han", 8],
  ["John Harry", 12],
  ["Lily Sinh Katty", 17],
];

export const growthNum = (c: CustomerRow) => (c.growth.tone === "new" ? NaN : parseFloat(c.growth.text.replace("+", "")));
export const amountNum = (c: CustomerRow) => parseFloat(c.amount.replace(/[^0-9.]/g, ""));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Feb 2019" → 201901 so dates sort; plain years sort as January. */
export const monthNum = (s: string) => {
  const [m, y] = s.split(" ");
  return y ? Number(y) * 100 + MONTHS.indexOf(m) : Number(m) * 100;
};
export const country = (c: CustomerRow) => c.location.split(", ").pop() ?? c.location;

export function applyFilters(rows: CustomerRow[], f: Filters) {
  return rows.filter((c) => {
    const g = growthNum(c);
    if (f.growth === "growing" && !(g > 0)) return false;
    if (f.growth === "declining" && !(g < 0)) return false;
    if (f.rating.length && !f.rating.includes(c.growth.label)) return false;
    if (f.tags.length && !f.tags.some((t) => c.tags.includes(t))) return false;
    if (f.employees.length && !f.employees.includes(c.employees)) return false;
    if (f.founder.length && !f.founder.includes(c.founder[0])) return false;
    return true;
  });
}

export type SortState = { key: string; dir: "asc" | "desc" } | null;
/** Sortable fields in the order the Sort panel lists them. */
export const SORT_FIELDS: { key: string; label: string; value: (c: CustomerRow) => string | number }[] = [
  { key: "company", label: "Company", value: (c) => c.name },
  { key: "location", label: "Location", value: (c) => c.location },
  { key: "founder", label: "Founder", value: (c) => c.founder[0] },
  { key: "employees", label: "Employees", value: (c) => EMPLOYEES.indexOf(c.employees) },
  { key: "founded", label: "Founded", value: (c) => monthNum(c.founded) },
  { key: "growth", label: "Growth rate", value: (c) => (Number.isNaN(growthNum(c)) ? -Infinity : growthNum(c)) },
  { key: "lead", label: "Lead", value: (c) => c.lead[0] },
  { key: "amount", label: "Amount", value: amountNum },
  { key: "start", label: "Start date", value: (c) => Date.parse(c.start) || 0 },
  { key: "last", label: "Last interaction", value: (c) => c.last },
];
const EXTRA_SORT: Record<string, (c: CustomerRow) => string | number> = {
  website: (c) => c.website,
  tags: (c) => c.tags.join(","),
  presence: (c) => c.presence.join(","),
  email: (c) => c.email,
};

export function sortRows(rows: CustomerRow[], sort: SortState) {
  if (!sort) return rows;
  const val = SORT_FIELDS.find((f) => f.key === sort.key)?.value ?? EXTRA_SORT[sort.key];
  if (!val) return rows;
  const d = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = val(a);
    const y = val(b);
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * d;
  });
}

export type GroupKey = "tags" | "country" | "rating" | "employees" | "owner" | "founder" | "year";
export const GROUPS: { key: GroupKey; label: string; view: string }[] = [
  { key: "tags", label: "Tags", view: "By Tags" },
  { key: "country", label: "Country", view: "By Country" },
  { key: "rating", label: "Rating", view: "By Rating" },
  { key: "employees", label: "Employees", view: "By Employees" },
  { key: "owner", label: "Account owner", view: "By Owner" },
  { key: "founder", label: "Founder", view: "By Founder" },
  { key: "year", label: "Founded year", view: "By Year" },
];

export function groupRows(rows: CustomerRow[], key: GroupKey): { key: string; label: string; rows: CustomerRow[] }[] {
  const by = (labels: string[], pick: (c: CustomerRow) => string | string[]) =>
    labels
      .map((l) => ({ key: l, label: l, rows: rows.filter((c) => ([] as string[]).concat(pick(c)).includes(l)) }))
      .filter((g) => g.rows.length > 0);
  if (key === "tags") return by(TAGS, (c) => c.tags);
  if (key === "rating") return by(RATINGS.map((r) => r.label), (c) => c.growth.label);
  if (key === "employees") return by(EMPLOYEES, (c) => c.employees);
  if (key === "owner") return by(OWNERS.map((o) => o[0]), (c) => c.owner[0]);
  if (key === "founder") return by(FOUNDERS.map((o) => o[0]), (c) => c.founder[0]);
  const pick = key === "country" ? country : (c: CustomerRow) => String(Math.floor(monthNum(c.founded) / 100));
  const labels = [...new Set(rows.map(pick))].sort((a, b) => a.localeCompare(b));
  return by(labels, pick);
}

/* ── Chips ─────────────────────────────────────────────── */

const CHIP = "inline-flex h-6.5 items-center gap-1.5 rounded-md border px-2.5 text-caption transition-colors";
const CHIP_ON = "border-brand bg-brand text-brandFg";
const CHIP_OFF = "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg";
export const CAPTION = "text-tiny font-medium tracking-[0.04em] text-textMuted uppercase";

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn(CHIP, on ? CHIP_ON : CHIP_OFF)}>
      {children}
    </button>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className={CAPTION}>{label}</span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function FilterChips({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  return (
    <>
      <Section label="Growth">
        {(["all", "growing", "declining"] as const).map((g) => (
          <Chip key={g} on={value.growth === g} onClick={() => onChange({ ...value, growth: g })}>
            {g === "all" ? "All" : g === "growing" ? "Growing" : "Declining"}
          </Chip>
        ))}
      </Section>
      <Section label="Rating">
        {RATINGS.map((r) => (
          <Chip key={r.label} on={value.rating.includes(r.label)} onClick={() => onChange({ ...value, rating: flip(value.rating, r.label) })}>
            <span className={cn("size-1.5 rounded-full", r.dot)} />
            {r.label}
          </Chip>
        ))}
      </Section>
      <Section label="Tags">
        {TAGS.map((t) => (
          <Chip key={t} on={value.tags.includes(t)} onClick={() => onChange({ ...value, tags: flip(value.tags, t) })}>
            {t}
          </Chip>
        ))}
      </Section>
      <Section label="Employees">
        {EMPLOYEES.map((t) => (
          <Chip key={t} on={value.employees.includes(t)} onClick={() => onChange({ ...value, employees: flip(value.employees, t) })}>
            {t}
          </Chip>
        ))}
      </Section>
      <Section label="Founder">
        {FOUNDERS.map(([n, av]) => (
          <Chip key={n} on={value.founder.includes(n)} onClick={() => onChange({ ...value, founder: flip(value.founder, n) })}>
            <span className="size-3.5 rounded-full" style={avatarBg(av)} />
            {n}
          </Chip>
        ))}
      </Section>
    </>
  );
}

/* ── Filter & Sort popover ─────────────────────────────── */

export function FilterSortPopover({
  open,
  onOpenChange,
  filters,
  onFilters,
  sort,
  onSort,
  shown,
  total,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  filters: Filters;
  onFilters: (f: Filters) => void;
  sort: SortState;
  onSort: (s: SortState) => void;
  shown: number;
  total: number;
}) {
  const dirty = filterCount(filters) > 0 || !!sort;
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
        >
          <ListFilter className="size-4 shrink-0 text-textMuted" />
          <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Filter &amp; Sort</span>
          {filterCount(filters) > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-micro leading-none text-brandFg tabular-nums">{filterCount(filters)}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" flush className="flex max-h-[min(640px,var(--radix-popover-content-available-height))] w-[340px] flex-col">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-borderDark px-4">
          <span className="text-body font-medium text-textPrimary">Filter &amp; sort</span>
          <button
            type="button"
            onClick={() => {
              onFilters(NO_FILTERS);
              onSort(null);
            }}
            className={cn("text-caption text-textMuted transition-colors hover:text-textPrimary", !dirty && "invisible")}
          >
            Reset all
          </button>
        </div>
        <div className="flex flex-col gap-5 overflow-y-auto p-4">
          <div className="flex flex-col gap-2">
            <span className={CAPTION}>Sort by</span>
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <SelectRoot value={sort?.key ?? "default"} onValueChange={(v) => onSort(v === "default" ? null : { key: v, dir: sort?.dir ?? "asc" })}>
                  <SelectBox aria-label="Sort by" size="sm" />
                  <SelectContent>
                    <SelectItem value="default">Default order</SelectItem>
                    {SORT_FIELDS.map((f) => (
                      <SelectItem key={f.key} value={f.key}>
                        {f.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </SelectRoot>
              </div>
              <div role="group" aria-label="Sort direction" className={cn("flex h-control-lg rounded-md border border-borderDark p-0.5", !sort && "pointer-events-none opacity-40")}>
                {(["asc", "desc"] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={(sort?.dir ?? "asc") === d}
                    onClick={() => sort && onSort({ ...sort, dir: d })}
                    className={cn("rounded px-2 text-caption", (sort?.dir ?? "asc") === d ? "bg-panelBg text-textPrimary" : "text-textMuted")}
                  >
                    {d === "asc" ? "A → Z" : "Z → A"}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <FilterChips value={filters} onChange={onFilters} />
        </div>
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-t border-borderDark px-4">
          <span className="text-caption text-textMuted tabular-nums">
            Showing {shown} of {total}
          </span>
          <button type="button" onClick={() => onOpenChange(false)} className="h-button rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90">
            Done
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
