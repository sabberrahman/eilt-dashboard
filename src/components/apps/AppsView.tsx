"use client";

// App Library: All apps / Connected, category pills, cards grouped by category (or a table),
// search in the header, the details drawer, the connect wizard and Manage View.
import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, Settings2, Table2 } from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { FilterTabs, PillTabs } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { APP_CATEGORIES, APPS, RECOMMENDED_APPS, type AppCategory, type AppItem } from "@/data/apps";
import { AppCard } from "./AppCard";
import { AppDetails } from "./AppDetails";
import { APP_COLUMNS, AppsTable } from "./AppsTable";
import { AppsManageView, type AppsView as ViewState } from "./AppsManageView";
import { ConnectWizard, type WizardStart } from "./ConnectWizard";
import { AppsArt, EmptyState } from "./EmptyState";
import { PageSearch } from "./PageSearch";
import { agentsFor, setConnected, useAppsState } from "./store";

type Cat = "All" | AppCategory;
const BY_ID = new Map(APPS.map((a) => [a.id, a]));
const REC = new Set(RECOMMENDED_APPS);

function matches(a: AppItem, q: string) {
  if (!q) return true;
  return [a.name, a.title, a.desc, ...a.tags].some((s) => s.toLowerCase().includes(q));
}

function exportCsv(apps: AppItem[], connected: Set<string>) {
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = [["App", "Category", "What it does", "Tags", "Status"], ...apps.map((a) => [a.name, a.category, a.title, a.tags.join(", "), connected.has(a.id) ? "Connected" : "Not connected"])];
  const blob = new Blob([rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "apps.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AppsView() {
  const s = useAppsState();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<Cat>("All");
  const [view, setView] = useState<ViewState>({
    layout: "cards",
    rowHeight: "default",
    colWidth: "default",
    hidden: new Set(),
    filter: "all",
    sortKey: null,
    sortDesc: false,
  });
  const [order, setOrder] = useState(APP_COLUMNS.map((c) => c.key));
  const [manageOpen, setManageOpen] = useState(false);

  const [detail, setDetail] = useState<AppItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [wizard, setWizard] = useState<{ app: AppItem; start: WizardStart; run: number } | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);

  // A copied "link to app" opens its drawer.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("app");
    const app = id ? BY_ID.get(id) : undefined;
    if (app) {
      setDetail(app);
      setDetailOpen(true);
    }
  }, []);

  const openDetails = (app: AppItem) => {
    setManageOpen(false);
    setDetail(app);
    setDetailOpen(true);
  };
  const connect = (app: AppItem, start: WizardStart = 1) => {
    setWizard((w) => ({ app, start, run: (w?.run ?? 0) + 1 }));
    setWizardOpen(true);
  };

  const q = query.trim().toLowerCase();
  const showRec = view.filter === "all" && cat === "All" && !q;

  const filtered = useMemo(() => {
    const list = APPS.filter((a) => (view.filter === "all" || s.connected.has(a.id)) && (cat === "All" || a.category === cat) && matches(a, q));
    if (!view.sortKey) return list;
    const key = (a: AppItem) => (view.sortKey === "app" ? a.name.toLowerCase() : view.sortKey === "category" ? a.category : s.connected.has(a.id) ? "0" : "1");
    const sorted = [...list].sort((a, b) => key(a).localeCompare(key(b)));
    return view.sortDesc ? sorted.reverse() : sorted;
  }, [view.filter, view.sortKey, view.sortDesc, cat, q, s.connected]);

  const sections = useMemo(() => {
    const out: { label: string; apps: AppItem[] }[] = [];
    if (showRec) out.push({ label: "Recommended", apps: RECOMMENDED_APPS.map((id) => BY_ID.get(id)!) });
    for (const c of APP_CATEGORIES) {
      const apps = filtered.filter((a) => a.category === c && !(showRec && REC.has(a.id)));
      if (apps.length) out.push({ label: c, apps });
    }
    return out;
  }, [filtered, showRec]);

  const empty = filtered.length === 0;
  const table = view.layout === "table";

  const emptyState = (
    <div key="empty" className="animate-fade">
      <EmptyState
        art={<AppsArt />}
        badge="0 results"
        title="No apps match"
        body="Try another name or what you want it to do, like “payments” or “calendar”."
        action={q ? "Clear search" : "Show all apps"}
        onAction={() => {
          if (q) setQuery("");
          else {
            setCat("All");
            setView({ ...view, filter: "all" });
          }
        }}
      />
    </div>
  );

  return (
    <>
      <TopBar
        icon={<LayoutGrid className="size-4 shrink-0 text-textMuted" />}
        title="App Library"
        center={<PageSearch id="apps" value={query} onChange={setQuery} placeholder="Search apps" />}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">
          <FilterTabs<"all" | "connected">
            label="Apps"
            value={view.filter}
            onChange={(v) => setView({ ...view, filter: v })}
            items={[
              { value: "all", label: "All apps", count: APPS.length },
              { value: "connected", label: "Connected", count: s.connected.size },
            ]}
          />
          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
            {/* The shared Segmented has no hover titles; the reference shows "Cards" and "Table". */}
            <div role="tablist" aria-label="Layout" className="flex h-control shrink-0 items-center rounded-md border border-borderDark p-0.5">
              {(
                [
                  ["cards", LayoutGrid, "Cards"],
                  ["table", Table2, "Table"],
                ] as const
              ).map(([v, Icon, name]) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view.layout === v}
                  aria-label={name}
                  title={name}
                  onClick={() => setView({ ...view, layout: v })}
                  className={cn("flex h-full items-center rounded px-1.5 transition-colors", view.layout === v ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
            <button
              type="button"
              title="Edit view"
              onClick={() => {
                setDetailOpen(false);
                setManageOpen((o) => !o);
              }}
              className="hidden h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg md:flex"
            >
              <Settings2 className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Edit View</span>
            </button>
          </div>
        </div>

        <div className={table ? "flex min-h-0 flex-1 flex-col" : "flex min-h-0 flex-1 flex-col overflow-y-auto"}>
          <div className={table ? "mx-auto w-full shrink-0 px-4 py-3" : "mx-auto w-full max-w-[1240px] shrink-0 px-4 pt-4 md:px-6 md:pt-6"}>
            <PillTabs<Cat>
              size="lg"
              label="Categories"
              value={cat}
              onChange={setCat}
              className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0"
              items={(["All", ...APP_CATEGORIES] as Cat[]).map((c) => ({ value: c, label: c }))}
            />
          </div>

          {empty ? (
            emptyState
          ) : table ? (
            <AppsTable
              apps={filtered}
              view={view}
              setView={setView}
              order={order}
              setOrder={setOrder}
              selectedId={detailOpen ? (detail?.id ?? null) : null}
              isConnected={(id) => s.connected.has(id)}
              agentsOf={(id) => agentsFor(s, id)}
              onOpen={openDetails}
              onConnect={(a) => connect(a)}
              onDisconnect={(a) => setConnected(a.id, false)}
            />
          ) : (
            <div key={`${view.filter}-${cat}`} className="animate-fade">
              <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-8 p-4 md:p-6">
                {sections.map((sec) => (
                  <section key={sec.label} className="flex flex-col gap-3">
                    <h2 className="text-label text-textMuted">{sec.label}</h2>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {sec.apps.map((a) => (
                        <AppCard
                          key={a.id}
                          app={a}
                          connected={s.connected.has(a.id)}
                          onOpen={() => openDetails(a)}
                          onConnect={() => connect(a)}
                          onDisconnect={() => setConnected(a.id, false)}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <AppDetails app={detail} open={detailOpen} onOpenChange={setDetailOpen} onConnect={connect} />
      <AppsManageView
        open={manageOpen}
        onClose={() => setManageOpen(false)}
        view={view}
        setView={setView}
        columns={APP_COLUMNS}
        counts={{ all: APPS.length, connected: s.connected.size }}
        onExport={() => exportCsv(filtered, s.connected)}
      />
      <ConnectWizard
        app={wizard?.app ?? null}
        start={wizard?.start}
        runId={wizard?.run}
        initialAgents={wizard ? agentsFor(s, wizard.app.id) : undefined}
        open={wizardOpen}
        onOpenChange={setWizardOpen}
      />
    </>
  );
}
