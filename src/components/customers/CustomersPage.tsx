"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building, CalendarDays, CalendarRange, Ellipsis, CircleArrowDown, CircleDollarSign, CircleDot, CircleUser, ClipboardCopy, Clock, FilePlus2, Flag as FlagIcon, Folder,
  Globe, Hash, LayoutGrid, List, ListChecks, Mail, Map as MapIcon, MapPin, Plus, Rows3, Search, Settings2, Sparkles, SquareKanban, Star, Store, Table2, Tag,
  Trash2, TrendingUp, Undo2, UserRound, Users, type LucideIcon,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { SelectionBar, SelectionAction, SelectionDivider, Toolbar, ToolbarGroup, VDivider, avatarBg, cn } from "@/components/ui";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
  DropdownMenuTrigger, toast,
} from "@/components/overlay";
import { CUSTOMERS, CUSTOMER_STATS, type CustomerRow } from "@/data/customers";
import { CompanyName, LocationCell, Person, WebsiteCell, TagChips, GrowthCell, PresenceChips, EmailCell } from "./cells";
import { CustomersTable, type CustomerColumn } from "./CustomersTable";
import { CustomersList } from "./CustomersList";
import { CustomersKanban } from "./CustomersKanban";
import { FoldersView, GalleryView, MapView, TimelineView } from "./ExtraViews";
import { ManageView, type ViewSettings } from "./ManageView";
import { AddCompanyDialog, type NewCompany } from "./AddCompany";
import { FIRST_MADE_ID, nextMadeId, readMade, saveMade } from "./made";
import {
  FilterSortPopover, GROUPS, NO_FILTERS, OWNERS, RATINGS, TAGS, amountNum, applyFilters, groupRows, growthNum, sortRows, type GroupKey,
} from "./filters";

export function HeaderSearch({ placeholder, value, onChange }: { placeholder: string; value?: string; onChange?: (v: string) => void }) {
  return (
    <div className="hidden min-w-40 flex-1 justify-center px-3 md:flex xl:pointer-events-none xl:absolute xl:inset-0 xl:items-center xl:px-0">
      <label className="flex h-control w-full max-w-[420px] min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-sidebarBg px-2 transition-colors focus-within:border-textMuted xl:pointer-events-auto xl:w-[min(420px,34%)]">
        <Search className="size-3.5 shrink-0 text-textMuted" />
        <input
          aria-label={placeholder}
          aria-keyshortcuts="Meta+F Control+F"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
        />
        <span className="hidden shrink-0 items-center gap-0.5 sm:flex">
          <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">⌘</span>
          <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">F</span>
        </span>
      </label>
    </div>
  );
}

const COLUMNS: CustomerColumn[] = [
  { key: "company", label: "Company", icon: Store, width: 266, calc: "count", value: (c) => c.name, render: (c) => <CompanyName c={c} /> },
  { key: "location", label: "Location", icon: MapPin, width: 293, calc: "unique", value: (c) => c.location, render: (c) => <LocationCell c={c} /> },
  { key: "founder", label: "Founder", icon: CircleUser, width: 221, calc: "unique", value: (c) => c.founder[0], render: (c) => <Person p={c.founder} /> },
  { key: "employees", label: "Employees", icon: Users, width: 195, calc: "count", value: (c) => c.employees, render: (c) => <span className="text-label text-textPrimary tabular-nums">{c.employees}</span> },
  { key: "website", label: "Website", icon: Globe, width: 217, calc: "unique", value: (c) => c.website, render: (c) => <WebsiteCell site={c.website} /> },
  { key: "tags", label: "Tags", icon: Hash, width: 296, calc: "count", value: (c) => c.tags.join(), render: (c) => <TagChips tags={c.tags} /> },
  { key: "founded", label: "Founded", icon: FlagIcon, width: 195, calc: "count", value: (c) => c.founded, render: (c) => <span className="text-label text-textPrimary">{c.founded}</span> },
  { key: "growth", label: "Growth Rate", icon: TrendingUp, width: 260, calc: "average", value: growthNum, render: (c) => <GrowthCell c={c} /> },
  { key: "lead", label: "Lead", icon: CircleUser, width: 210, calc: "unique", value: (c) => c.lead[0], render: (c) => <Person p={c.lead} /> },
  { key: "amount", label: "Amount", icon: CircleDollarSign, width: 180, calc: "sum", value: amountNum, render: (c) => <span className="text-label text-textPrimary tabular-nums">{c.amount}</span> },
  { key: "start", label: "Start Date", icon: CalendarDays, width: 180, calc: "count", value: (c) => c.start, render: (c) => <span className="text-label text-textSecondary tabular-nums">{c.start}</span> },
  { key: "presence", label: "Online Presence", icon: Hash, width: 220, calc: "count", value: (c) => c.presence.join(), render: (c) => <PresenceChips items={c.presence} /> },
  { key: "email", label: "Email", icon: Mail, width: 230, calc: "count", value: (c) => c.email, render: (c) => <EmailCell email={c.email} /> },
  { key: "last", label: "Last Interaction", icon: Clock, width: 250, calc: "count", value: (c) => c.last, render: (c) => <span className="text-label text-textSecondary tabular-nums">{c.last}</span> },
];

type ViewKind = "table" | "list" | "kanban" | "gallery" | "folders" | "map" | "timeline";
type ViewDef = { id: string; kind: ViewKind; icon: LucideIcon; settings: ViewSettings };

const base = (name: string, group: GroupKey | null = null): ViewSettings => ({
  name,
  shared: false,
  cards: true,
  rowHeight: "default",
  colWidth: "default",
  hidden: new Set(),
  filters: NO_FILTERS,
  sort: null,
  group,
});

const KINDS: { kind: ViewKind; label: string; sub: string; icon: LucideIcon; name: string }[] = [
  { kind: "table", label: "Table", sub: "Rows and columns, like a spreadsheet", icon: Table2, name: "Table View" },
  { kind: "list", label: "List", sub: "A compact list to scan quickly", icon: List, name: "List View" },
  { kind: "kanban", label: "Kanban", sub: "Columns by rating or owner", icon: SquareKanban, name: "Kanban View" },
  { kind: "gallery", label: "Gallery", sub: "Cards with logo, tags and growth", icon: LayoutGrid, name: "Gallery View" },
  { kind: "folders", label: "Folders", sub: "Customers filed into folders", icon: Folder, name: "Folders View" },
  { kind: "map", label: "Map", sub: "Where your customers are", icon: MapIcon, name: "Map View" },
  { kind: "timeline", label: "Timeline", sub: "By the year each company was founded", icon: CalendarRange, name: "Timeline View" },
];

const START: ViewDef[] = [
  { id: "table", kind: "table", icon: Table2, settings: base("Table View") },
  { id: "list", kind: "list", icon: List, settings: base("List View") },
  { id: "kanban", kind: "kanban", icon: SquareKanban, settings: base("Kanban") },
];

export function ViewTab({ on, icon: Icon, label, onClick }: { on: boolean; icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      title="Drag to reorder"
      onClick={onClick}
      className={cn(
        "flex h-control max-w-48 shrink-0 animate-fade flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 pr-2.5 pl-2 transition-colors",
        on ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
      )}
    >
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className="truncate text-label leading-5 whitespace-nowrap">{label}</span>
    </button>
  );
}

function ToolButton({ icon: Icon, label, className, onClick, open, title }: { icon: LucideIcon; label: string; className?: string; onClick?: () => void; open?: boolean; title?: string }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      data-state={open ? "open" : "closed"}
      className={cn("flex h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg", className)}
    >
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{label}</span>
    </button>
  );
}

const Tile = ({ icon: Icon }: { icon: LucideIcon }) => (
  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-panelBg">
    <Icon className="size-4 text-textSecondary" />
  </span>
);

function TwoLine({ title, sub }: { title: string; sub: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="truncate text-label leading-5 text-textPrimary">{title}</span>
      <span className="truncate text-caption leading-4 text-textMuted">{sub}</span>
    </span>
  );
}

function AddViewMenu({ onPick }: { onPick: (kind: ViewKind, group?: GroupKey) => void }) {
  const ITEM = "min-h-13 gap-3 py-2";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
        >
          <Plus className="size-4 shrink-0 text-textMuted" />
          <span className="text-label leading-5 whitespace-nowrap text-textSecondary">View</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={6} onCloseAutoFocus={(e) => e.preventDefault()} className="flex w-80 flex-col gap-0.5 p-2">
        <DropdownMenuLabel className="pb-1.5">Add a view</DropdownMenuLabel>
        {KINDS.slice(0, 3).map((k) => (
          <DropdownMenuItem key={k.kind} className={ITEM} icon={<Tile icon={k.icon} />} onSelect={() => onPick(k.kind)}>
            <TwoLine title={k.label} sub={k.sub} />
          </DropdownMenuItem>
        ))}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={ITEM} icon={<Tile icon={Rows3} />}>
            <TwoLine title="Grouped" sub="Sections by tag, country or rating" />
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent alignOffset={0} className="w-56">
            <DropdownMenuLabel>Group by</DropdownMenuLabel>
            {GROUPS.map((g) => (
              <DropdownMenuItem key={g.key} onSelect={() => onPick("table", g.key)}>
                {g.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {KINDS.slice(3).map((k) => (
          <DropdownMenuItem key={k.kind} className={ITEM} icon={<Tile icon={k.icon} />} onSelect={() => onPick(k.kind)}>
            <TwoLine title={k.label} sub={k.sub} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function csv(rows: CustomerRow[], cols: CustomerColumn[]) {
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const val = (c: CustomerRow, k: string): string => {
    const m: Record<string, string> = {
      company: c.name, location: c.location, founder: c.founder[0], employees: c.employees, website: c.website, tags: c.tags.join("; "), founded: c.founded,
      growth: c.growth.text, lead: c.lead[0], amount: c.amount, start: c.start, presence: c.presence.join("; "), email: c.email, last: c.last,
    };
    return m[k] ?? "";
  };
  const lines = [cols.map((c) => cell(c.label)).join(","), ...rows.map((r) => cols.map((c) => cell(val(r, c.key))).join(","))];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "customers.csv";
  a.click();
  URL.revokeObjectURL(url);
}

const MENU_DARK = "w-56";

const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** A flat line through the middle: a new company has no payments yet. */
const FLAT = Array.from({ length: 12 }, (_, i) => `${i ? "L" : "M"}${(3 + (i * 46) / 11).toFixed(1)} 9.0`).join(" ");
/** What theirs gives the first companies added in a session (the 51st first). */
const MADE: { founderAv: number; lead: CustomerRow["lead"]; amount: string; start: string; presence: string[]; last: string }[] = [
  { founderAv: 20, lead: ["Joseph Wright", 16], amount: "$144,127.76", start: "12th Dec, 2026", presence: ["LinkedIn"], last: "10:00 AM, October 10, 2026" },
];

export function CustomersPage() {
  const router = useRouter();
  const [data, setData] = useState<CustomerRow[]>(CUSTOMERS);
  // Companies added earlier in this tab come back after hydration.
  useEffect(() => {
    const made = readMade();
    if (made.length) setData((d) => [...d, ...made.map((m) => m.row).filter((r) => !d.some((c) => c.id === r.id))]);
  }, []);
  const [views, setViews] = useState<ViewDef[]>(START);
  const [active, setActive] = useState("table");
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<null | "filter" | "edit" | "add">(null);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [order, setOrder] = useState(COLUMNS.map((c) => c.key));
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [favs, setFavs] = useState<Set<number>>(new Set());

  const view = views.find((v) => v.id === active) ?? views[0];
  const s = view.settings;
  const setS = (p: Partial<ViewSettings>) => setViews((vs) => vs.map((v) => (v.id === view.id ? { ...v, settings: { ...v.settings, ...p } } : v)));

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((c) => [c.name, c.location, c.founder[0], c.website, c.email, c.lead[0], c.owner[0]].some((x) => x.toLowerCase().includes(q)));
  }, [query, data]);
  const rows = useMemo(() => sortRows(applyFilters(searched, s.filters), s.sort), [searched, s.filters, s.sort]);

  const factor = s.colWidth === "compact" ? 0.8 : s.colWidth === "wide" ? 1.25 : 1;
  const columns = order
    .map((k) => COLUMNS.find((c) => c.key === k)!)
    .filter((c) => !s.hidden.has(c.key))
    .map((c) => ({ ...c, width: Math.round(c.width * factor) }));

  const open = (c: CustomerRow) => router.push(`/customers/${c.id}`);

  const addView = (kind: ViewKind, group?: GroupKey) => {
    const k = KINDS.find((x) => x.kind === kind)!;
    const stem = group ? GROUPS.find((g) => g.key === group)!.view : k.name;
    const taken = new Set(views.map((v) => v.settings.name));
    let name = stem;
    for (let n = 2; taken.has(name); n++) name = `${stem} ${n}`;
    const id = `view-${Date.now().toString(36)}`;
    setViews((vs) => [...vs, { id, kind, icon: group ? Rows3 : k.icon, settings: base(name, group ?? null) }]);
    setActive(id);
  };

  const move = (key: string, to: "left" | "right" | "start" | "end") =>
    setOrder((o) => {
      const shown = o.filter((k) => !s.hidden.has(k));
      const i = shown.indexOf(key);
      const target = to === "left" ? shown[i - 1] : to === "right" ? shown[i + 1] : to === "start" ? shown[1] : shown[shown.length - 1];
      if (!target) return o;
      const without = o.filter((k) => k !== key);
      const at = without.indexOf(target) + (to === "right" || to === "end" ? 1 : 0);
      return [...without.slice(0, at), key, ...without.slice(at)];
    });

  const exportRows = (list: CustomerRow[]) => csv(list, columns);
  const sel = data.filter((c) => selected.has(c.id));
  const patch = (fn: (c: CustomerRow) => CustomerRow) => setData((d) => d.map((c) => (selected.has(c.id) ? fn(c) : c)));
  const n = selected.size;
  const noun = n === 1 ? "customer" : "customers";

  const removeSelected = () => {
    const before = data;
    setData((d) => d.filter((c) => !selected.has(c.id)));
    setSelected(new Set());
    toast({ icon: <Trash2 />, message: `Deleted ${n} ${noun}`, action: { label: "Undo", icon: <Undo2 />, onClick: () => setData(before) } });
  };

  const addCompany = (nc: NewCompany) => {
    // Theirs numbers added companies from 1000 and opens the new one's page once the row is in.
    const id = nextMadeId();
    const owner = OWNERS.find((o) => o[0] === nc.owner) ?? OWNERS[0];
    const name = nc.name.trim();
    const location = [nc.city, nc.country].filter(Boolean).join(", ") || "—";
    // Theirs fills the rest from its sample generator: the account lead, a contract amount and dates.
    const made = MADE[(id - FIRST_MADE_ID) % MADE.length];
    const now = new Date();
    const row: CustomerRow = {
      ...data[0],
      id,
      name,
      mesh: nc.mesh as CustomerRow["mesh"],
      location,
      flag: data.find((c) => c.location.endsWith(nc.country))?.flag ?? "",
      founder: [nc.founder.trim() || "—", made.founderAv],
      employees: nc.employees,
      website: nc.website.trim() || "—",
      tags: nc.tags,
      founded: `${MONTHS[now.getMonth()]} ${now.getFullYear()}`,
      growth: { text: "New", tone: "new", label: nc.rating, spark: FLAT, dot: [49, 9], aria: `${name} revenue per month: from $0 to $0` },
      lead: made.lead,
      amount: made.amount,
      start: made.start,
      presence: made.presence,
      email: `${made.lead[0].split(" ")[0].toLowerCase()}@${name.split(/\s+/)[0].toLowerCase()}.co`,
      last: made.last,
      contact: ["—", 1, "", "/network"],
      owner: [owner[0], owner[1]],
    };
    setData((d) => [...d, row]);
    saveMade({ row, nc, founded: `${MONTHS_LONG[now.getMonth()]} ${now.getFullYear()}` });
    toast({ icon: <Building />, message: `${name} added to customers` });
    window.setTimeout(() => router.push(`/customers/${id}`), 1200);
  };

  // New companies count in the totals, as theirs do (50 → 51, "25 new" → "26 new").
  const added = data.filter((c) => c.id > CUSTOMERS.length).length;
  const stats = CUSTOMER_STATS.map((it) =>
    it.label === "Customers"
      ? { ...it, value: String(data.length) }
      : { ...it, caption: it.caption.replace(/^(\d+) new/, (_, n) => `${Number(n) + added} new`) },
  );

  const table = view.kind === "table";
  const groups = table && s.group ? groupRows(rows, s.group) : null;

  return (
    <>
      <TopBar
        icon={<Users className="size-4 shrink-0 text-textMuted" />}
        title="Customers"
        center={<HeaderSearch placeholder="Search customers" value={query} onChange={setQuery} />}
      />
      <div className="relative flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <Toolbar
          start={
            <div role="tablist" aria-label="Views" className="flex min-w-0 flex-row items-center gap-2 overflow-x-auto py-1">
              {views.map((v) => (
                <ViewTab key={v.id} on={v.id === view.id} icon={v.icon} label={v.settings.name} onClick={() => setActive(v.id)} />
              ))}
              <div className="mx-1 h-4 w-hairline shrink-0 bg-borderDark" />
              <AddViewMenu onPick={addView} />
            </div>
          }
          end={
            <ToolbarGroup>
              <div className="hidden flex-row items-center gap-1 md:flex">
                <ToolButton icon={CircleArrowDown} label="Export Table" onClick={() => exportRows(rows)} />
                <div className="mx-1 h-4 w-hairline shrink-0 bg-borderDark" />
                <FilterSortPopover
                  open={menu === "filter"}
                  onOpenChange={(o) => setMenu(o ? "filter" : null)}
                  filters={s.filters}
                  onFilters={(filters) => setS({ filters })}
                  sort={s.sort}
                  onSort={(sort) => setS({ sort })}
                  shown={rows.length}
                  total={searched.length}
                />
              </div>
              <ToolButton icon={Settings2} label="Edit View" title="Edit view" className="hidden md:flex" open={menu === "edit"} onClick={() => setMenu(menu === "edit" ? null : "edit")} />
              <VDivider hideBelow="md" />
              <button
                type="button"
                onClick={() => setMenu("add")}
                className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40 md:flex"
              >
                <Plus className="size-4 shrink-0" />
                Add Company
              </button>
            </ToolbarGroup>
          }
        />
        <div
          aria-hidden={!s.cards}
          className={cn(
            "grid shrink-0 transition-[grid-template-rows,opacity] duration-(--motion-panel) ease-smooth motion-reduce:transition-none",
            s.cards ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <section aria-label="Customers summary" className="flex shrink-0 flex-col border-b border-borderDark">
              <div className="grid grid-cols-2 md:grid-cols-4">
                {stats.map((it, i) => (
                  <div
                    key={it.label}
                    className="flex min-w-0 animate-fade-in flex-col gap-1 border-borderDark px-5 py-3.5 not-last:border-r max-md:[&:nth-child(-n+2)]:border-b max-md:[&:nth-child(2)]:border-r-0"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <span className="truncate text-caption text-textMuted">{it.label}</span>
                    <span className="flex min-w-0 items-end justify-between gap-3">
                      <span className="truncate text-heading-sm leading-6 tabular-nums text-textPrimary">{it.value}</span>
                    </span>
                    <span className="truncate text-caption text-textMuted">{it.caption}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <div key={view.id} className="flex min-h-0 flex-1 animate-fade flex-col">
          {table && (
            <CustomersTable
              rows={rows}
              groups={groups}
              columns={columns}
              widths={widths}
              onWidth={(k, w) => setWidths((x) => ({ ...x, [k]: w }))}
              rowHeight={s.rowHeight}
              selected={selected}
              onSelected={setSelected}
              onRowClick={open}
              sort={s.sort}
              onSort={(sort) => setS({ sort })}
              onMove={move}
              onHide={(k) => setS({ hidden: new Set([...s.hidden, k]) })}
              onFilter={() => setMenu("filter")}
            />
          )}
          {view.kind === "list" && <CustomersList rows={rows} onOpen={open} />}
          {view.kind === "kanban" && <CustomersKanban rows={rows} onOpen={open} />}
          {view.kind === "gallery" && <GalleryView rows={rows} />}
          {view.kind === "folders" && <FoldersView rows={rows} />}
          {view.kind === "map" && <MapView rows={rows} />}
          {view.kind === "timeline" && <TimelineView rows={rows} />}
        </div>

        {table && (
          <SelectionBar count={n} noun="customer" onClear={() => setSelected(new Set())}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SelectionAction icon={CircleDot} label="Rating" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="center" sideOffset={8} className={MENU_DARK}>
                <DropdownMenuLabel>Set rating</DropdownMenuLabel>
                {RATINGS.map((r) => (
                  <DropdownMenuItem key={r.label} selected={sel.length > 0 && sel.every((c) => c.growth.label === r.label)} icon={<span className={cn("size-2 shrink-0 rounded-full", r.dot)} />} onSelect={() => patch((c) => ({ ...c, growth: { ...c.growth, label: r.label } }))}>
                    {r.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SelectionAction icon={UserRound} label="Owner" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="center" sideOffset={8} className={MENU_DARK}>
                <DropdownMenuLabel>Account owner</DropdownMenuLabel>
                {OWNERS.map(([name, av]) => (
                  <DropdownMenuItem key={name} selected={sel.length > 0 && sel.every((c) => c.owner[0] === name)} icon={<span className="size-4 shrink-0 rounded-full" style={avatarBg(av)} />} onSelect={() => patch((c) => ({ ...c, owner: [name, av] }))}>
                    {name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SelectionAction icon={Tag} label="Tags" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="center" sideOffset={8} className={MENU_DARK}>
                <DropdownMenuLabel>Add a tag</DropdownMenuLabel>
                {TAGS.map((t) => {
                  const all = sel.length > 0 && sel.every((c) => c.tags.includes(t));
                  return (
                    <DropdownMenuItem
                      key={t}
                      selected={all}
                      onSelect={() => patch((c) => ({ ...c, tags: all ? c.tags.filter((x) => x !== t) : c.tags.includes(t) ? c.tags : [...c.tags, t] }))}
                    >
                      {t}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
            <SelectionDivider />
            <SelectionAction icon={FilePlus2} label="New contract" disabled={n !== 1} onClick={() => router.push("/contracts")} />
            <SelectionAction icon={CircleArrowDown} label="Export" onClick={() => exportRows(sel)} />
            <SelectionAction
              icon={ClipboardCopy}
              label="Copy"
              onClick={() => {
                void navigator.clipboard?.writeText(sel.map((c) => c.name).join("\n")).catch(() => {});
                toast({ icon: <ClipboardCopy />, message: `Copied ${n} ${noun}` });
              }}
            />
            <SelectionAction
              icon={Star}
              ariaLabel="Favorite"
              onClick={() =>
                setFavs((f) => {
                  const x = new Set(f);
                  const allFav = sel.every((c) => x.has(c.id));
                  for (const c of sel) {
                    if (allFav) x.delete(c.id);
                    else x.add(c.id);
                  }
                  toast({ icon: <Star />, message: allFav ? "Removed from favorites" : "Added to favorites" });
                  return x;
                })
              }
            />
            <SelectionAction icon={Trash2} ariaLabel="Delete" danger onClick={removeSelected} />
            <SelectionDivider />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SelectionAction icon={Ellipsis} label="More" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="end" sideOffset={8} className={MENU_DARK}>
                <DropdownMenuItem icon={<Sparkles />} onSelect={() => toast({ icon: <Sparkles />, message: `Asking AI about ${n} ${noun}` })}>
                  Ask AI about these
                </DropdownMenuItem>
                <DropdownMenuItem icon={<ListChecks />} onSelect={() => setSelected(new Set(rows.map((c) => c.id)))}>
                  Select all {rows.length}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SelectionBar>
        )}

        <ManageView
          open={menu === "edit"}
          onOpenChange={(o) => setMenu(o ? "edit" : null)}
          view={s}
          onView={setS}
          columns={order.map((k) => COLUMNS.find((c) => c.key === k)!)}
          shown={rows.length}
          total={searched.length}
          widthsChanged={Object.keys(widths).length > 0}
          onResetWidths={() => setWidths({})}
          onExport={() => exportRows(rows)}
          onDuplicate={() => {
            const id = `view-${Date.now().toString(36)}`;
            setViews((vs) => [...vs, { ...view, id, settings: { ...s, name: `${s.name} copy` } }]);
            setActive(id);
            toast({ icon: <ClipboardCopy />, message: `Duplicated “${s.name}”` });
          }}
          canRemove={views.length > 1}
          onRemove={() => {
            const before = views;
            const rest = views.filter((v) => v.id !== view.id);
            setViews(rest);
            setActive(rest[0].id);
            setMenu(null);
            toast({ icon: <Trash2 />, message: `Deleted “${s.name}”`, action: { label: "Undo", icon: <Undo2 />, onClick: () => (setViews(before), setActive(view.id)) } });
          }}
        />
        <AddCompanyDialog open={menu === "add"} onOpenChange={(o) => setMenu(o ? "add" : null)} onAdd={addCompany} />
      </div>
    </>
  );
}

