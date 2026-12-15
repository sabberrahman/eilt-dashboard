"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AtSign, Building2, CalendarClock, CircleArrowDown, CircleUser, ClipboardCopy, Gauge, LayoutGrid, ListFilter, Mail, Maximize2,
  MessageSquareQuote, Phone, Plus, RotateCcwClock, Settings2, Table2, Tags, Trash2, UserRound, Users, Waypoints,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { OutlinePill } from "@/components/ui/badge";
import { PersonCell } from "@/components/ui/entity";
import { SelectionAction, SelectionDivider } from "@/components/ui/table";
import { avatarBg } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import { PEOPLE, TEAM_AVATAR } from "@/data/network";
import { GOING_COLD, isCustomer } from "@/data/network-views";
import type { NetPerson, Strength } from "@/data/network-types";
import { HeaderSearch } from "./HeaderSearch";
import { RecordTable, sortRows, type RecordColumn, type Sort } from "./RecordTable";
import { SummaryStrip } from "./SummaryStrip";
import { ViewTabs, toolbarBtn, ToolbarLabel, primaryBtn } from "./ToolbarParts";
import { StrengthPill } from "./PersonParts";
import { PersonDrawerBody } from "./PersonDrawer";
import { Drawer } from "@/components/overlay";
import { PersonMenu } from "./PersonMenu";
import { NetworkMap } from "./NetworkMap";
import { NetworkCards } from "./NetworkCards";
import { CheckList } from "@/components/overlay";
import { FilterPopover, ManageViewDrawer, type FilterSection } from "./ListOverlays";
import { AddPersonDrawer } from "./AddPersonDrawer";
import { ExportMenu } from "./ExportMenu";

// Customers in the people list (not prospects' companies), alphabetical, with how many people each (Filter by Customer, Add person).
const COMPANIES = [...new Map(PEOPLE.filter(isCustomer).map((p) => [p.company, { name: p.company, mesh: p.mesh as number | null }])).values()].sort((a, b) =>
  a.name.localeCompare(b.name),
);
const COMPANY_OPTIONS = COMPANIES.map((c) => ({
  value: c.name,
  label: c.name,
  icon: <span className={cn("size-4 shrink-0 rounded", c.mesh ? `mesh-g${c.mesh}` : "bg-panelBg")} />,
  meta: PEOPLE.filter((p) => p.company === c.name).length,
}));

const TEAM = ["Jane Moore", "John Harry", "Lily Sinh Katty", "Veronica Han"];
const teamRow = (n: string) => (
  <>
    <span className="size-4 shrink-0 rounded-full" style={avatarBg(TEAM_AVATAR[n])} />
    <span className="truncate text-textPrimary">{n}</span>
  </>
);
const FILTER_SECTIONS: FilterSection[] = [
  { label: "Strength", items: (["Strong", "Good", "Weak", "Cold"] as Strength[]).map((s) => ({ value: `s:${s}`, node: <StrengthPill strength={s} /> })) },
  {
    label: "Tags",
    items: ["Champion", "Decision maker", "Signer", "Billing", "Technical", "Prospect"].map((t) => ({ value: `t:${t}`, node: <span className="text-textPrimary">{t}</span> })),
  },
  { label: "Known by", items: TEAM.map((n) => ({ value: `k:${n}`, node: teamRow(n) })) },
  { label: "Account owner", items: TEAM.map((n) => ({ value: `o:${n}`, node: teamRow(n) })) },
];

/** Ticks in one section are OR'ed; sections are AND'ed. */
function passes(p: NetPerson, f: string[]) {
  const pick = (k: string) => f.filter((x) => x.startsWith(k)).map((x) => x.slice(2));
  const s = pick("s:"), t = pick("t:"), k = pick("k:"), o = pick("o:");
  return (
    (!s.length || s.includes(p.strength)) &&
    (!t.length || p.tags.some((x) => t.includes(x))) &&
    (!k.length || p.known.some((x) => k.includes(x.name))) &&
    (!o.length || o.includes(p.owner))
  );
}

type Tab = "all" | "customers" | "prospects" | "strong" | "cold";
type View = "table" | "cards" | "map";

const RANK: Record<Strength, number> = { Strong: 3, Good: 2, Weak: 1, Cold: 0 };

const inTab = (p: NetPerson, t: Tab) =>
  t === "all" ? true : t === "customers" ? isCustomer(p) : t === "prospects" ? !isCustomer(p) : t === "strong" ? p.strength === "Strong" : GOING_COLD.includes(p.id);

const METRICS = [
  { label: "People", value: "140", sub: "Across 51 customers" },
  { label: "Strong relationships", value: "30", sub: "Good or better at 50 of 51 customers" },
  { label: "Going cold", value: "10", sub: "Used to talk, quiet for 2+ weeks", valueClassName: "text-amber-600 dark:text-amber-400" },
  { label: "Meetings booked", value: "10", sub: "People with a meeting coming up" },
];

function KnownBy({ p }: { p: NetPerson }) {
  const label = "Known by " + p.known.map((k) => `${k.name} (${k.count ?? "owner"})`).join(", ");
  const shown = p.known.slice(0, 3);
  const more = p.known.length - shown.length;
  return (
    <span aria-label={label} title={label} className="flex items-center">
      {shown.map((k, i) => (
        <span key={k.name} className={cn("shrink-0 rounded-full ring-2 ring-appBg", i > 0 && "-ml-1.5")} style={{ ...avatarBg(TEAM_AVATAR[k.name] ?? 21), width: 20, height: 20 }} />
      ))}
      {more > 0 && <span className="ml-1.5 text-caption text-textMuted tabular-nums">+{more}</span>}
    </span>
  );
}

const COLUMNS: RecordColumn<NetPerson>[] = [
  {
    key: "person",
    label: "Person",
    icon: CircleUser,
    width: 260,
    sticky: true,
    render: (p) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="flex shrink-0 rounded-full" style={{ ...avatarBg(p.avatar), width: 22, height: 22 }} />
        <span className="flex min-w-0 items-baseline gap-1.5 whitespace-nowrap">
          <span className="shrink-0 text-label text-textPrimary">{p.name}</span>
          <span className="min-w-0 truncate text-label text-textMuted">{p.title}</span>
        </span>
      </span>
    ),
  },
  {
    key: "company",
    label: "Company",
    icon: Building2,
    width: 200,
    render: (p) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className={`shrink-0 rounded mesh-g${p.mesh}`} style={{ width: 16, height: 16 }} />
        <span className="truncate text-label text-textPrimary">{p.company}</span>
      </span>
    ),
  },
  { key: "strength", label: "Strength", icon: Gauge, width: 130, render: (p) => <span><StrengthPill strength={p.strength} /></span> },
  { key: "why", label: "Why", icon: MessageSquareQuote, width: 300, render: (p) => <span className="truncate text-label text-textSecondary">{p.why}</span> },
  {
    key: "last",
    label: "Last contact",
    icon: RotateCcwClock,
    width: 140,
    render: (p) => <span className={cn("text-label tabular-nums", p.last === "Never" ? "text-textMuted" : "text-textSecondary")}>{p.last}</span>,
  },
  {
    key: "next",
    label: "Next meeting",
    icon: CalendarClock,
    width: 170,
    render: (p) => <span className={cn("truncate text-label tabular-nums", p.next === "—" ? "text-textMuted" : "text-textPrimary")}>{p.next}</span>,
  },
  { key: "known", label: "Known by", icon: Users, width: 140, render: (p) => <KnownBy p={p} /> },
  {
    key: "tags",
    label: "Tags",
    icon: Tags,
    width: 220,
    render: (p) => (
      <span className="flex min-w-0 items-center gap-1 overflow-hidden">
        {p.tags.map((t) => (
          <OutlinePill key={t}>{t}</OutlinePill>
        ))}
      </span>
    ),
  },
  {
    key: "owner",
    label: "Owner",
    icon: CircleUser,
    width: 180,
    render: (p) => (TEAM_AVATAR[p.owner] ? <PersonCell n={TEAM_AVATAR[p.owner]} name={p.owner} /> : <span className="text-label text-textMuted">{p.owner}</span>),
  },
  {
    key: "email",
    label: "Email",
    icon: AtSign,
    width: 240,
    render: (p) => (
      <a href={`mailto:${p.email}`} onClick={(e) => e.stopPropagation()} className="truncate text-label text-blue-600 hover:underline dark:text-blue-400">
        {p.email}
      </a>
    ),
  },
  { key: "phone", label: "Phone", icon: Phone, width: 170, render: (p) => <span className="truncate text-label text-textSecondary tabular-nums">{p.phone}</span> },
];

const sortValue = (p: NetPerson, key: string): string | number => {
  switch (key) {
    case "person":
      return p.name;
    case "strength":
      return RANK[p.strength];
    case "known":
      return p.known.length;
    case "tags":
      return p.tags.join(", ");
    default:
      return String((p as unknown as Record<string, unknown>)[key] ?? "");
  }
};

export function NetworkView({ initialView = "table", focus }: { initialView?: View; focus?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("all");
  const [view, setView] = useState<View>(initialView);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>({ key: "strength", dir: "desc" });
  const [openId, setOpenId] = useState<string | null>(null);
  const [drawerShown, setDrawerShown] = useState(false);
  const [customers, setCustomers] = useState<string[]>([]);
  const [filters, setFilters] = useState<string[]>([]);
  const [manage, setManage] = useState(false);
  const [adding, setAdding] = useState(false);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return PEOPLE.filter(
      (p) =>
        inTab(p, tab) &&
        (!needle || `${p.name} ${p.title} ${p.company} ${p.email}`.toLowerCase().includes(needle)) &&
        (!customers.length || customers.includes(p.company)) &&
        passes(p, filters),
    );
  }, [tab, q, customers, filters]);
  const rows = useMemo(() => sortRows(filtered, sort, sortValue), [filtered, sort]);

  const counts = useMemo(() => {
    const c = (t: Tab) => PEOPLE.filter((p) => inTab(p, t)).length;
    return { all: c("all"), customers: c("customers"), prospects: c("prospects"), strong: c("strong"), cold: c("cold") };
  }, []);

  const onSort = (key: string) =>
    setSort((s) => (s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "strength" ? "desc" : "asc" }));

  const open = (p: NetPerson) => {
    setOpenId(p.id);
    setDrawerShown(true);
  };
  const person = PEOPLE.find((p) => p.id === openId) ?? null;

  const layoutBtn = (v: View, label: string, Icon: typeof Table2) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setView(v)}
      className={cn("flex w-7 items-center justify-center rounded transition-colors", view === v ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
    >
      <Icon className="size-3.5" />
    </button>
  );

  return (
    <>
      <TopBar icon={<Waypoints className="size-4 shrink-0 text-textMuted" />} title="Network" center={<HeaderSearch placeholder="Search people" value={q} onChange={setQ} />} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">
          <ViewTabs
            label="Network"
            value={tab}
            onChange={setTab}
            items={[
              { value: "all", label: "All", count: counts.all, hint: "Everyone you work with" },
              { value: "customers", label: "Customers", count: counts.customers, hint: "People at your customers" },
              { value: "prospects", label: "Prospects", count: counts.prospects, hint: "People on open leads" },
              { value: "strong", label: "Strong", count: counts.strong, hint: "In regular, recent contact" },
              { value: "cold", label: "Going cold", count: counts.cold, hint: "Used to talk, quiet for 2+ weeks" },
            ]}
          />
          <div className="flex shrink-0 flex-row items-center gap-1">
            <div className="flex items-center gap-1">
              <CheckList
                trigger={
                  <button
                    type="button"
                    className="hidden h-control max-w-56 shrink-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg 2xl:flex"
                  >
                    <Building2 className="size-4 shrink-0 text-textMuted" />
                    <span className="truncate whitespace-nowrap">{customers.length ? customers.join(", ") : "Filter by Customer"}</span>
                  </button>
                }
                placeholder="Search customers"
                options={COMPANY_OPTIONS}
                value={customers}
                onValueChange={setCustomers}
              />
              <FilterPopover
                trigger={
                  <button type="button" aria-label="Filter" className={toolbarBtn}>
                    <ToolbarLabel icon={ListFilter} className="hidden text-label leading-5 whitespace-nowrap text-textSecondary md:inline">
                      Filter
                    </ToolbarLabel>
                  </button>
                }
                sections={FILTER_SECTIONS}
                value={filters}
                onChange={setFilters}
              />
            </div>
            <div role="group" aria-label="Layout" className="flex h-control rounded-md border border-borderDark p-0.5">
              {layoutBtn("table", "Table", Table2)}
              {layoutBtn("cards", "Cards", LayoutGrid)}
              {layoutBtn("map", "Network map", Waypoints)}
            </div>
            <button type="button" title="Edit view" onClick={() => setManage(true)} className="hidden h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg md:flex">
              <ToolbarLabel icon={Settings2}>Edit View</ToolbarLabel>
            </button>
            <div className="mx-1 hidden h-4 w-hairline shrink-0 bg-borderDark md:block" />
            <div className="hidden shrink-0 flex-row items-center gap-1 md:flex">
              <ExportMenu />
              <div className="mx-1 h-4 w-hairline shrink-0 bg-borderDark" />
            </div>
            <button type="button" onClick={() => setAdding(true)} className={primaryBtn}>
              <Plus className="size-4 shrink-0" />
              Add person
            </button>
          </div>
        </div>
        <SummaryStrip label="Network summary" metrics={METRICS} open={view !== "map"} />
        {view === "table" && (
          <div key="table" className="flex min-h-0 flex-1 animate-fade flex-col">
            <RecordTable
              label="People"
              totalsLabel="People totals"
              columns={COLUMNS}
              rows={rows}
              rowKey={(p) => p.id}
              sort={sort}
              onSort={onSort}
              activeKey={drawerShown ? openId : null}
              onRowClick={open}
              noun="person"
              bulkActions={
                <>
                  <SelectionAction icon={Mail} label="Email" />
                  <SelectionDivider />
                  <SelectionAction icon={CircleArrowDown} label="Export" />
                  <SelectionAction icon={ClipboardCopy} ariaLabel="Copy" />
                  <SelectionAction icon={Trash2} ariaLabel="Remove" danger />
                </>
              }
            />
          </div>
        )}
        {view === "cards" && <NetworkCards key="cards" rows={rows} onOpen={open} />}
        {view === "map" && <NetworkMap key="map" people={filtered} focus={focus} onOpenPerson={open} />}
        <Drawer
          open={drawerShown && !!person}
          onOpenChange={setDrawerShown}
          label={person?.name ?? "Person"}
          icon={<UserRound />}
          width={480}
          bodyClassName="gap-6 p-5"
          actions={
            person && (
              <>
                <Link href={`/network/${person.id}`} aria-label="Open full page" title="Open full page" className="flex size-control-lg items-center justify-center rounded-md transition-colors hover:bg-panelBg">
                  <Maximize2 className="size-4 text-textMuted" />
                </Link>
                <PersonMenu />
              </>
            )
          }
        >
          {person && <PersonDrawerBody key={person.id} p={person} onSeeAll={() => router.push(`/network/${person.id}?tab=timeline`)} />}
        </Drawer>
        <ManageViewDrawer
          open={manage}
          onOpenChange={setManage}
          layout={view === "table" ? "Table" : view === "cards" ? "Cards" : "Network map"}
          sort={sort ? `${COLUMNS.find((c) => c.key === sort.key)?.label ?? sort.key} ${sort.dir === "asc" ? "↑" : "↓"}` : "None"}
        />
        <AddPersonDrawer open={adding} onOpenChange={setAdding} companies={COMPANIES} />
      </div>
    </>
  );
}
