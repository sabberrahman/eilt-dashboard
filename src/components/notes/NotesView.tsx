"use client";

// Notes: status tabs, a table or card layout, customer filter, Edit View drawer and the
// floating note editor. View settings persist in localStorage like the reference.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown, Building2, CircleArrowDown, Copy, Star, Trash2, Columns3, LayoutGrid, Link2, ListFilter, Lock, MoveHorizontal, RotateCcw, Rows3,
  Settings2, SquareText, Table2,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { FilterTabs, Segmented } from "@/components/ui/tabs";
import { cn } from "@/components/ui/cn";
import { CheckList, toast } from "@/components/overlay";
import { NOTES, NOTE_GROUPS } from "@/data/notes";
import { ManageViewDrawer, MvGroup, MvOptions, MvRow, MvSection, MvSwitch, Flash } from "@/components/tasks/ManageView";
import { PageSearch } from "@/components/tasks/PageSearch";
import { NotesEmpty } from "./NotesEmpty";
import { MeshTile, noteText } from "./parts";
import { NotesTable, COLUMNS } from "./NotesTable";
import { sortNotes, type ColKey, type ColWidth, type NoteState, type RowHeight, type SortKey } from "./model";
import { NoteCards } from "./NoteCards";
import { NoteEditor, type EditorMode } from "./NoteEditor";


type Tab = "all" | "mine" | "ai" | "meetings";
const TABS: { value: Tab; label: string }[] = [
  { value: "all", label: "All notes" },
  { value: "mine", label: "Written by me" },
  { value: "ai", label: "AI notes" },
  { value: "meetings", label: "From meetings" },
];
const ME = 3;
const inTab = (n: NoteState, t: Tab) =>
  t === "all" ? true : t === "mine" ? n.by.person === ME : t === "ai" ? n.ai : n.links.some((l) => l.kind === "meeting");

type Layout = "table" | "cards";
const VIEW_KEY = "poneglyph:views:notes";
type MvPage = "layout" | "rowHeight" | "colWidth" | "columns" | "filter" | "sort";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "title", label: "Note" },
  { value: "customer", label: "Customer" },
  { value: "by", label: "Written by" },
  { value: "updated", label: "Updated" },
];

const initial = (): NoteState[] => NOTES.map((n) => ({ ...n, links: n.linked ? [n.linked] : [], fav: false }));

export function NotesView() {
  const [notes, setNotes] = useState<NoteState[]>(initial);
  const [tab, setTab] = useState<Tab>("all");
  const [layout, setLayout] = useState<Layout>("table");
  const [rowHeight, setRowHeight] = useState<RowHeight>("default");
  const [colWidth, setColWidth] = useState<ColWidth>("default");
  const [widths, setWidths] = useState<Partial<Record<ColKey, number>>>({});
  const [hidden, setHidden] = useState<ColKey[]>([]);
  const [order, setOrder] = useState<ColKey[]>(COLUMNS.map((c) => c.key));
  const [sort, setSort] = useState<SortKey>("default");
  const [desc, setDesc] = useState(false);
  const [customers, setCustomers] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [drawerPage, setDrawerPage] = useState<MvPage | undefined>(undefined);
  const [openId, setOpenId] = useState<string | null>(null);
  const [newId, setNewId] = useState<string | null>(null);
  const [mode, setMode] = useState<EditorMode>("popup");
  const [flash, setFlash] = useState<null | "copy" | "export">(null);

  // Restore the saved view after mount (the reference does the same, a beat after load).
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(VIEW_KEY) ?? "null");
      if (v) {
        if (v.layout) setLayout(v.layout);
        if (v.rowHeight) setRowHeight(v.rowHeight);
        if (v.colWidth) setColWidth(v.colWidth);
        if (v.hidden) setHidden(v.hidden);
        if (Array.isArray(v.order) && v.order.length === COLUMNS.length) setOrder(v.order);
        if (v.sort) setSort(v.sort);
        if (typeof v.desc === "boolean") setDesc(v.desc);
      }
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (restored) localStorage.setItem(VIEW_KEY, JSON.stringify({ layout, rowHeight, colWidth, hidden, order, sort, desc }));
  }, [restored, layout, rowHeight, colWidth, hidden, order, sort, desc]);

  const base = useMemo(() => {
    const s = q.trim().toLowerCase();
    return notes.filter(
      (n) =>
        (customers.length === 0 || customers.includes(n.customer)) &&
        (!s || [n.title, n.customer, n.by.name, noteText(n), ...n.links.map((l) => l.text)].some((x) => x.toLowerCase().includes(s))),
    );
  }, [notes, customers, q]);
  const counts = useMemo(() => Object.fromEntries(TABS.map((t) => [t.value, base.filter((n) => inTab(n, t.value)).length])) as Record<Tab, number>, [base]);
  const rows = useMemo(() => base.filter((n) => inTab(n, tab)), [base, tab]);

  const customerOptions = useMemo(() => {
    const m = new Map<string, { mesh: number; n: number }>();
    for (const n of notes) m.set(n.customer, { mesh: n.mesh, n: (m.get(n.customer)?.n ?? 0) + 1 });
    return [...m.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, v]) => ({ value: name, label: name, icon: <MeshTile mesh={v.mesh} />, meta: v.n }));
  }, [notes]);

  const patch = useCallback((id: string, p: Partial<NoteState>) => setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, ...p } : n))), []);
  const remove = (id: string) => {
    const n = notes.find((x) => x.id === id);
    setNotes((ns) => ns.filter((x) => x.id !== id));
    if (openId === id) setOpenId(null);
    toast({ icon: <Trash2 />, message: `Deleted ${n?.title || "Untitled note"}` });
  };
  const toggleFav = (id: string) => {
    const n = notes.find((x) => x.id === id);
    if (!n) return;
    patch(id, { fav: !n.fav });
    toast({ icon: <Star />, message: n.fav ? "Removed from favorites" : "Added to favorites" });
  };
  const copyLink = (id: string) => {
    navigator.clipboard?.writeText(`${location.origin}/notes?open=${id}`).catch(() => {});
    toast({ icon: <Copy />, message: "Link to note copied" });
  };

  const newNote = () => {
    const id = `new-${Date.now()}`;
    const n: NoteState = {
      id,
      title: "",
      ai: false,
      customer: "Aegean Technologies",
      mesh: 4,
      customerId: 47,
      linked: null,
      links: [],
      fav: false,
      by: { name: "Jane Moore", person: ME },
      updated: "Today",
      updatedAt: "Today at 5:00 PM",
      group: "Today",
      blocks: [{ k: "p", t: "" }],
    };
    // New notes sit above the seed notes, oldest first (all "Today at 5:00 PM").
    setNotes((ns) => {
      const k = ns.findIndex((x) => !x.id.startsWith("new-"));
      return k < 0 ? [...ns, n] : [...ns.slice(0, k), n, ...ns.slice(k)];
    });
    setNewId(id);
    setOpenId(id);
  };
  // Closing a new note that is still blank throws it away, like the reference.
  const close = useCallback(() => {
    setNotes((ns) => ns.filter((n) => !(n.id === newId && !n.title.trim() && n.blocks.every((b) => !b.t && b.k !== "img") && n.links.length === 0)));
    setOpenId(null);
    setNewId(null);
    setMode("popup");
  }, [newId]);

  const ping = (f: "copy" | "export") => {
    setFlash(f);
    setTimeout(() => setFlash((x) => (x === f ? null : x)), 2000);
  };
  const exportCsv = () => {
    const cols = COLUMNS.filter((c) => !hidden.includes(c.key));
    const val = (n: NoteState, k: ColKey) =>
      k === "title" ? n.title : k === "customer" ? n.customer : k === "linked" ? (n.links[0]?.text ?? "Customer") : k === "content" ? noteText(n).replace(/\n+/g, " ") : k === "by" ? n.by.name : n.updated;
    const csv = [cols.map((c) => c.label), ...rows.map((n) => cols.map((c) => val(n, c.key)))]
      .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "notes.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    ping("export");
  };

  const open = notes.find((n) => n.id === openId) ?? null;
  const tabLabel = TABS.find((t) => t.value === tab)!.label;
  const empty = rows.length === 0;
  const sortLabel = sort === "default" ? "None" : `${SORTS.find((s) => s.value === sort)!.label} ${desc ? "↓" : "↑"}`;

  return (
    <>
      <TopBar
        icon={<SquareText className="size-4 shrink-0 text-textMuted" />}
        title="Notes"
        center={<PageSearch value={q} onChange={setQ} placeholder="Search notes" scope="notes" />}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">
          <FilterTabs label="Notes" value={tab} onChange={setTab} items={TABS.map((t) => ({ value: t.value, label: t.label, count: counts[t.value] }))} />
          <div className="flex shrink-0 items-center gap-1.5">
            <Segmented
              variant="tab"
              label="Layout"
              value={layout}
              onChange={setLayout}
              items={[
                { value: "table", icon: Table2, ariaLabel: "Table" },
                { value: "cards", icon: LayoutGrid, ariaLabel: "Cards" },
              ]}
            />
            <button
              type="button"
              title="Edit view"
              onClick={() => {
                setDrawerPage(undefined);
                setDrawer((d) => !d);
              }}
              className="hidden h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg md:flex"
            >
              <Settings2 className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Edit View</span>
            </button>
            <CheckList
              trigger={
                <button
                  type="button"
                  className="hidden h-control max-w-56 shrink-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg md:flex"
                >
                  <Building2 className="size-4 shrink-0 text-textMuted" />
                  <span className="truncate whitespace-nowrap">
                    {customers.length === 0 ? "Filter by Customer" : customers.length === 1 ? customers[0] : `${customers.length} customers`}
                  </span>
                </button>
              }
              placeholder="Search customers"
              options={customerOptions}
              value={customers}
              onValueChange={setCustomers}
            />
            <button
              type="button"
              onClick={newNote}
              className="flex h-control shrink-0 items-center gap-1.5 rounded-md bg-brand px-2.5 text-label text-brandFg shadow-xs transition-opacity hover:opacity-90"
            >
              <SquareText className="size-3.5" />
              New note
            </button>
          </div>
        </div>

        {empty ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <NotesEmpty
              onNew={newNote}
              onClear={() => {
                setQ("");
                setCustomers([]);
                setTab("all");
              }}
            />
          </div>
        ) : layout === "table" ? (
          <NotesTable
            key="table"
            rows={rows}
            rowHeight={rowHeight}
            colWidth={colWidth}
            widths={widths}
            onWidth={(k, w) => setWidths((x) => ({ ...x, [k]: w }))}
            hidden={hidden}
            order={order}
            onMove={(k, dir) =>
              setOrder((o) => {
                const vis = o.filter((x) => !hidden.includes(x));
                const j = vis.indexOf(k) + dir;
                if (j < 1 || j >= vis.length) return o;
                const a = o.indexOf(k);
                const b = o.indexOf(vis[j]);
                const n = [...o];
                [n[a], n[b]] = [n[b], n[a]];
                return n;
              })
            }
            sort={sort}
            desc={desc}
            onSort={(k, d) => {
              setSort(k);
              setDesc(d);
            }}
            onOpen={(id) => setOpenId(id)}
            onFilterColumn={() => {
              setDrawerPage("filter");
              setDrawer(true);
            }}
          />
        ) : (
          <NoteCards
            key="cards"
            notes={sortNotes(rows, sort, desc)}
            groups={sort === "default" ? NOTE_GROUPS : null}
            onOpen={(id) => setOpenId(id)}
            onCopy={copyLink}
            onFav={toggleFav}
            onDelete={remove}
          />
        )}

        {open && (
          <NoteEditor
            key={open.id}
            note={open}
            isNew={open.id === newId}
            mode={mode}
            onMode={setMode}
            onChange={(p) => patch(open.id, p)}
            onClose={close}
            onDelete={() => remove(open.id)}
            onToggleFav={() => toggleFav(open.id)}
          />
        )}

        <ManageViewDrawer
          open={drawer}
          startPage={drawerPage}
          onClose={() => {
            setDrawer(false);
            setDrawerPage(undefined);
          }}
          titles={{ layout: "Layout", rowHeight: "Row Height", colWidth: "Column Width", columns: "Columns", filter: "Filter", sort: "Sort" }}
          render={(page, go) => {
            if (page === "root")
              return (
                <div className="flex flex-col gap-3 overflow-y-auto p-3">
                  <MvGroup>
                    <MvRow icon={Rows3} label="Layout" value={layout === "table" ? "Table" : "Cards"} onClick={() => go("layout")} />
                    <MvRow
                      icon={Link2}
                      label="Copy Link"
                      onClick={() => {
                        navigator.clipboard?.writeText(location.href).catch(() => {});
                        ping("copy");
                      }}
                      after={flash === "copy" && <Flash>Copied</Flash>}
                    />
                  </MvGroup>
                  <MvGroup>
                    <MvRow icon={Rows3} label="Row Height" value={cap(rowHeight)} onClick={() => go("rowHeight")} />
                    <MvRow icon={MoveHorizontal} label="Column Width" value={cap(colWidth)} onClick={() => go("colWidth")} />
                    <MvRow icon={RotateCcw} label="Reset Column Width" disabled={Object.keys(widths).length === 0} onClick={() => setWidths({})} />
                  </MvGroup>
                  <MvGroup>
                    <MvRow icon={Columns3} label="Columns" value={hidden.length ? `${COLUMNS.length - hidden.length} of ${COLUMNS.length}` : "Show All"} onClick={() => go("columns")} />
                    <MvRow icon={ListFilter} label="Filter" value={tabLabel} onClick={() => go("filter")} />
                    <MvRow icon={ArrowUpDown} label="Sort" value={sortLabel} onClick={() => go("sort")} />
                  </MvGroup>
                  <MvGroup>
                    <MvRow icon={CircleArrowDown} label="Export Table" onClick={exportCsv} after={flash === "export" && <Flash>Downloaded</Flash>} />
                  </MvGroup>
                </div>
              );
            if (page === "layout")
              return (
                <div className="overflow-y-auto p-3">
                  <MvOptions
                    options={[
                      { value: "table", label: "Table", icon: Table2 },
                      { value: "cards", label: "Cards", icon: LayoutGrid },
                    ]}
                    value={layout}
                    onChange={setLayout}
                  />
                </div>
              );
            if (page === "rowHeight")
              return (
                <div className="overflow-y-auto p-3">
                  <MvOptions
                    options={[
                      { value: "compact", label: "Compact", sub: "More rows on screen" },
                      { value: "default", label: "Default", sub: "Balanced for reading" },
                      { value: "comfortable", label: "Comfortable", sub: "Extra room around each row" },
                    ]}
                    value={rowHeight}
                    onChange={setRowHeight}
                  />
                </div>
              );
            if (page === "colWidth")
              return (
                <div className="overflow-y-auto p-3">
                  <MvOptions
                    options={[
                      { value: "compact", label: "Compact", sub: "Narrower columns, fewer scrolls" },
                      { value: "default", label: "Default", sub: "Each column's standard width" },
                      { value: "wide", label: "Wide", sub: "Roomier columns for long values" },
                    ]}
                    value={colWidth}
                    onChange={(v) => {
                      setColWidth(v);
                      setWidths({});
                    }}
                  />
                </div>
              );
            if (page === "columns")
              return (
                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-label text-textSecondary">
                        {hidden.length ? `${COLUMNS.length - hidden.length} of ${COLUMNS.length} shown` : "All columns shown"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setHidden(hidden.length ? [] : COLUMNS.filter((c) => !c.locked).map((c) => c.key))}
                        className="text-caption text-textMuted transition-colors hover:text-textPrimary"
                      >
                        {hidden.length ? "Select all" : "Deselect all"}
                      </button>
                    </div>
                    <MvGroup>
                      {COLUMNS.map((c) => (
                        <li key={c.key}>
                          <label
                            title={c.locked ? "This column always shows" : undefined}
                            className={cn(
                              "flex h-10 w-full items-center gap-2.5 px-3 text-left transition-colors focus-visible:bg-panelBg focus-visible:outline-none",
                              c.locked ? "cursor-default hover:bg-transparent" : "cursor-pointer hover:bg-panelBg",
                            )}
                          >
                            <input
                              type="checkbox"
                              className="crm-check"
                              disabled={c.locked}
                              checked={!hidden.includes(c.key)}
                              onChange={(e) => setHidden((h) => (e.target.checked ? h.filter((x) => x !== c.key) : [...h, c.key]))}
                            />
                            <c.icon className="size-4 shrink-0 text-textMuted" />
                            <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{c.label}</span>
                            {c.locked && <Lock className="size-3.5 shrink-0 text-textMuted" />}
                          </label>
                        </li>
                      ))}
                    </MvGroup>
                  </div>
                </div>
              );
            if (page === "filter")
              return (
                <div className="overflow-y-auto p-3">
                  <MvOptions options={TABS.map((t) => ({ value: t.value, label: t.label, sub: `${counts[t.value]} notes` }))} value={tab} onChange={setTab} />
                </div>
              );
            return (
              <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
                <MvSection label="Sort by">
                  <MvOptions label="Sort by" options={SORTS} value={sort} onChange={setSort} />
                </MvSection>
                <MvSection label="Direction">
                  <MvSwitch
                    label="Descending"
                    sub={sort === "default" ? "Pick a field to sort by first" : "Largest or latest first"}
                    checked={desc}
                    disabled={sort === "default"}
                    onChange={setDesc}
                  />
                </MvSection>
              </div>
            );
          }}
        />
      </div>
    </>
  );
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

