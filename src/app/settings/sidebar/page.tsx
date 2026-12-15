"use client";

import { useState } from "react";
import { GripVertical, RotateCcw, Settings } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Input, Switch, cn } from "@/components/ui";
import { SmallButton, done } from "@/components/settings-b/bits";
import { SortableList, type Handle } from "@/components/settings-b/SortableList";
import { GROUPS, TOP_PAGES, type SidebarGroup, type SidebarPage } from "@/data/settings-b-sidebar";

/** One page in a list: handle, icon, name (struck through when hidden) and its switch. */
function PageRow({ page, handle, overlay, onToggle }: { page: SidebarPage; handle: Handle; overlay?: boolean; onToggle: (on: boolean) => void }) {
  const Icon = page.icon;
  return (
    <div className={cn("flex items-center gap-3 bg-card px-3 py-3 md:px-4", overlay && "rounded-lg border border-borderDark shadow-xl")}>
      {overlay ? (
        <GripVertical className="size-4 text-textMuted" />
      ) : (
        <button
          type="button"
          aria-label={`Move ${page.label}`}
          className="flex size-6 cursor-grab touch-none items-center justify-center rounded text-textMuted transition-colors hover:bg-panelBg active:cursor-grabbing"
          {...handle}
        >
          <GripVertical className="size-4" />
        </button>
      )}
      <Icon className={cn("size-4 shrink-0", page.on ? "text-textMuted" : "text-textMuted/50")} />
      <span className={cn("flex-1 text-body", page.on ? "text-textPrimary" : "text-textMuted line-through decoration-textMuted/50")}>{page.label}</span>
      {!overlay && <Switch label={`Show ${page.label}`} checked={page.on} onChange={onToggle} />}
    </div>
  );
}

function PageList({
  pages,
  label,
  onChange,
  onPreview,
}: {
  pages: SidebarPage[];
  label: string;
  onChange: (next: SidebarPage[]) => void;
  onPreview: (next: SidebarPage[] | null) => void;
}) {
  return (
    <SortableList
      items={pages}
      label={label}
      onPreview={onPreview}
      onMove={(next, via) => {
        onChange(next);
        if (via === "pointer") done("Sidebar order saved");
      }}
      renderRow={(p, handle, overlay) => (
        <PageRow page={p} handle={handle} overlay={overlay} onToggle={(on) => onChange(pages.map((x) => (x.id === p.id ? { ...x, on } : x)))} />
      )}
    />
  );
}

function PreviewRow({ page: p, counts }: { page: SidebarPage; counts: boolean }) {
  const Icon = p.icon;
  return (
    <span className="flex h-7 items-center gap-2 rounded-md px-2 text-label text-textSecondary">
      <Icon className="size-3.5 text-textMuted" />
      <span className="flex-1 truncate">{p.label}</span>
      {counts && p.count != null && <span className="rounded bg-kbdBg px-1 text-micro text-textMuted tabular-nums">{p.count}</span>}
    </span>
  );
}

/** The app sidebar as it will look: search, top pages, each group, Settings. */
function Preview({ top, groups, counts, hints }: { top: SidebarPage[]; groups: SidebarGroup[]; counts: boolean; hints: boolean }) {
  const shownTop = top.filter((p) => p.on);
  return (
    <aside aria-label="Sidebar preview" className="flex flex-col gap-3 lg:sticky lg:top-0 lg:self-start">
      <span className="text-body font-medium text-textPrimary">Preview</span>
      <div className="flex flex-col gap-3 rounded-panel border border-borderDark bg-sidebarBg p-2 shadow-xs">
        <span className="flex h-7 items-center gap-2 rounded-md border border-borderDark bg-appBg px-2 text-label text-textMuted">
          Search
          {hints && <span className="ml-auto text-micro">⌘K</span>}
        </span>
        {shownTop.length > 0 && (
          <div className="flex flex-col">
            {shownTop.map((p) => (
              <PreviewRow key={p.id} page={p} counts={counts} />
            ))}
          </div>
        )}
        {groups.map((g) => {
          const shown = g.pages.filter((p) => p.on);
          if (!shown.length) return null;
          return (
            <div key={g.id} className="flex flex-col">
              <span className="px-2 pb-1 text-caption text-textMuted">{g.name}</span>
              {shown.map((p) => (
                <PreviewRow key={p.id} page={p} counts={counts} />
              ))}
            </div>
          );
        })}
        <div className="flex flex-col border-t border-borderDark pt-2">
          <span className="flex h-7 items-center gap-2 rounded-md px-2 text-label text-textSecondary">
            <Settings className="size-3.5 text-textMuted" />
            Settings
          </span>
        </div>
      </div>
    </aside>
  );
}

export default function SidebarSettings() {
  const [top, setTop] = useState(TOP_PAGES);
  const [groups, setGroups] = useState(GROUPS);
  const [counts, setCounts] = useState(true);
  const [hints, setHints] = useState(true);
  // While a row is held, the preview shows the order it would land in.
  const [held, setHeld] = useState<{ list: string; pages: SidebarPage[] } | null>(null);
  const hold = (list: string) => (pages: SidebarPage[] | null) => setHeld(pages ? { list, pages } : null);
  const setGroup = (id: string, p: Partial<SidebarGroup>) => setGroups((all) => all.map((g) => (g.id === id ? { ...g, ...p } : g)));

  return (
    <SettingsScreen title="Sidebar" intro="Choose what the app sidebar shows and in what order. Hidden pages stay reachable from ⌘K.">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-10">
          <SettingsSection
            id="setting-main-items"
            title="Top"
            description="Under Agents, with no header. Drag to reorder, or focus a handle and use the arrow keys."
            action={
              <SmallButton
                icon={RotateCcw}
                mutedIcon
                onClick={() => {
                  setTop(TOP_PAGES);
                  setGroups(GROUPS);
                  done("Sidebar reset");
                }}
              >
                Reset
              </SmallButton>
            }
          >
            <PageList pages={top} label="Top pages" onChange={setTop} onPreview={hold("top")} />
          </SettingsSection>

          {groups.map((g, i) => (
            <SettingsSection key={g.id} id={i === 0 ? "setting-section-items" : undefined} title={g.name} description="Drag to reorder within the group. The header folds the group away in the sidebar.">
              <SettingRow id={i === 0 ? "section-name" : undefined} title="Group name">
                <Input
                  variant="settings"
                  maxLength={24}
                  aria-label={`${GROUPS[i].name} group name`}
                  value={g.name}
                  onChange={(e) => setGroup(g.id, { name: e.target.value })}
                  onBlur={(e) => !e.target.value.trim() && setGroup(g.id, { name: GROUPS[i].name })}
                  onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                />
              </SettingRow>
              <PageList pages={g.pages} label={`${g.name} pages`} onChange={(pages) => setGroup(g.id, { pages })} onPreview={hold(g.id)} />
            </SettingsSection>
          ))}

          <SettingsSection title="Display">
            <SettingRow id="counts" layout="inline" title="Show counts" description="Unread, due and waiting numbers next to Inbox, Messages, Tasks, Leads and Invoices.">
              <Switch label="Show counts" checked={counts} onChange={setCounts} />
            </SettingRow>
            <SettingRow id="shortcuts" layout="inline" title="Shortcut hints" description="Show ⌘K and ⌘Y next to Search and Agents.">
              <Switch label="Shortcut hints" checked={hints} onChange={setHints} />
            </SettingRow>
          </SettingsSection>
        </div>
        <Preview
          top={held?.list === "top" ? held.pages : top}
          groups={held ? groups.map((g) => (g.id === held.list ? { ...g, pages: held.pages } : g)) : groups}
          counts={counts}
          hints={hints}
        />
      </div>
    </SettingsScreen>
  );
}
