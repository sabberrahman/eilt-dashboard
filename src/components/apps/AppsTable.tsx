"use client";

// Table layout of the App Library: row number, a sticky App column, then category, what it does,
// tags, agents and the connect button. Header cells open a sort / move / hide menu.
import {
  AlignLeft, ArrowDown, ArrowLeft, ArrowLeftToLine, ArrowRight, ArrowRightToLine, ArrowUp, Bot, ChevronDown, CircleDot, EyeOff, LayoutGrid,
  ListFilter, Minus, Shapes, Tags, type LucideIcon,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";
import { cn } from "@/components/ui";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import type { AppItem } from "@/data/apps";
import { AppBadge } from "./AppCard";
import { AppLogo } from "./AppLogo";
import { ConnectButton } from "./ConnectButton";
import type { AppsColumn, AppsView } from "./AppsManageView";

export const APP_COLUMNS: (AppsColumn & { width: number })[] = [
  { key: "app", label: "App", icon: LayoutGrid, width: 260, locked: true },
  { key: "category", label: "Category", icon: Shapes, width: 160 },
  { key: "description", label: "What it does", icon: AlignLeft, width: 340 },
  { key: "tags", label: "Tags", icon: Tags, width: 260 },
  { key: "agents", label: "Agents", icon: Bot, width: 180 },
  { key: "status", label: "Status", icon: CircleDot, width: 160 },
];

const SCALE = { compact: 0.8, default: 1, wide: 1.25 } as const;
const NUM_W = 44;

export type ColumnMove = "right" | "left" | "end" | "start";

function HeadMenu({
  col,
  sort,
  onSort,
  movable,
  canLeft,
  canRight,
  onMove,
  onHide,
  children,
  className,
  style,
}: {
  col: { key: string };
  sort: "asc" | "desc" | null;
  onSort: (s: "asc" | "desc" | null) => void;
  movable: boolean;
  canLeft: boolean;
  canRight: boolean;
  onMove: (m: ColumnMove) => void;
  onHide: () => void;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <th scope="col" data-col={col.key} data-movable={movable || undefined} tabIndex={0} className={cn("cursor-pointer", className)} style={style}>
          {children}
        </th>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56" sideOffset={5}>
        <DropdownMenuItem icon={<ArrowUp />} selected={sort === "asc"} className={sort === "asc" ? "text-textPrimary" : undefined} onSelect={() => onSort("asc")}>
          Ascending
        </DropdownMenuItem>
        <DropdownMenuItem icon={<ArrowDown />} selected={sort === "desc"} className={sort === "desc" ? "text-textPrimary" : undefined} onSelect={() => onSort("desc")}>
          Descending
        </DropdownMenuItem>
        <DropdownMenuItem icon={<Minus />} selected={sort === null} className={sort === null ? "text-textPrimary" : undefined} onSelect={() => onSort(null)}>
          No sorting
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<ListFilter />}>Filter column</DropdownMenuItem>
        {movable && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={<ArrowRight />} disabled={!canRight} onSelect={() => onMove("right")}>
              Move right
            </DropdownMenuItem>
            <DropdownMenuItem icon={<ArrowLeft />} disabled={!canLeft} onSelect={() => onMove("left")}>
              Move left
            </DropdownMenuItem>
            <DropdownMenuItem icon={<ArrowRightToLine />} disabled={!canRight} onSelect={() => onMove("end")}>
              Move to right end
            </DropdownMenuItem>
            <DropdownMenuItem icon={<ArrowLeftToLine />} disabled={!canLeft} onSelect={() => onMove("start")}>
              Move to left end
            </DropdownMenuItem>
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

function HeadLabel({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className="truncate text-label leading-5 text-textMuted">{label}</span>
    </div>
  );
}

function Cell({ col, app, connected, agents, onConnect, onDisconnect }: { col: string; app: AppItem; connected: boolean; agents: AgentName[]; onConnect: () => void; onDisconnect: () => void }) {
  switch (col) {
    case "app":
      return (
        <span className="flex min-w-0 items-center gap-2.5">
          <AppLogo app={app} size="sm" />
          <span className="truncate text-label text-textPrimary">{app.name}</span>
          {app.badge && <AppBadge>{app.badge}</AppBadge>}
        </span>
      );
    case "category":
      return <span className="text-label text-textPrimary">{app.category}</span>;
    case "description":
      return <span className="truncate text-label text-textSecondary">{app.title}</span>;
    case "tags":
      return (
        <span className="flex min-w-0 gap-1 overflow-hidden">
          {app.tags.slice(0, 3).map((t) => (
            <span key={t} className="flex h-5.5 shrink-0 items-center rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textSecondary">
              {t}
            </span>
          ))}
          {app.tags.length > 3 && <span className="flex h-5.5 shrink-0 items-center text-caption text-textMuted">+{app.tags.length - 3}</span>}
        </span>
      );
    case "agents":
      return (
        <span className="flex min-w-0 items-center gap-2" title={agents.join(", ")}>
          <span className="flex -space-x-1">
            {agents.map((a) => (
              <span key={a} className="flex size-5 items-center justify-center rounded-full border border-borderDark bg-appBg">
                <AgentMark agent={a} className="size-3.5 shrink-0" />
              </span>
            ))}
          </span>
          <span className="truncate text-label text-textSecondary">{agents.join(", ")}</span>
        </span>
      );
    case "status":
      return <ConnectButton connected={connected} onConnect={onConnect} onDisconnect={onDisconnect} />;
    default:
      return null;
  }
}

export function AppsTable({
  apps,
  view,
  setView,
  order,
  setOrder,
  selectedId,
  isConnected,
  agentsOf,
  onOpen,
  onConnect,
  onDisconnect,
}: {
  apps: AppItem[];
  view: AppsView;
  setView: (v: AppsView) => void;
  /** Column order (keys); App stays first. */
  order: string[];
  setOrder: (o: string[]) => void;
  selectedId: string | null;
  isConnected: (id: string) => boolean;
  agentsOf: (id: string) => AgentName[];
  onOpen: (app: AppItem) => void;
  onConnect: (app: AppItem) => void;
  onDisconnect: (app: AppItem) => void;
}) {
  const k = SCALE[view.colWidth];
  const cols = order.map((key) => APP_COLUMNS.find((c) => c.key === key)!).filter((c) => !view.hidden.has(c.key));
  const widths = [NUM_W, ...cols.map((c) => Math.round(c.width * k))];
  const minWidth = widths.reduce((a, b) => a + b, 0);
  const movable = cols.filter((c) => !c.locked).map((c) => c.key);

  const colgroup = (
    <colgroup>
      {widths.map((w, i) => (
        <col key={i} style={{ width: w }} />
      ))}
    </colgroup>
  );

  const move = (key: string, m: ColumnMove) => {
    const rest = order.filter((x) => x !== "app" && x !== key);
    const visible = movable;
    const vi = visible.indexOf(key);
    let target: string | null = null;
    if (m === "right") target = visible[vi + 1] ?? null;
    if (m === "left") target = visible[vi - 1] ?? null;
    let next: string[];
    if (m === "start") next = [key, ...rest];
    else if (m === "end") next = [...rest, key];
    else if (!target) return;
    else {
      const ti = rest.indexOf(target);
      next = [...rest];
      next.splice(m === "right" ? ti + 1 : ti, 0, key);
    }
    setOrder(["app", ...next]);
  };

  const sortOf = (key: string) => (view.sortKey === key ? (view.sortDesc ? "desc" : "asc") : null);

  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col border-t border-borderDark">
      <div className="crm-scroll min-h-0 flex-1 overflow-auto overscroll-x-none">
        <div className="flex min-h-full flex-col" style={{ minWidth }}>
          <table className="crm-table w-full tabular-nums" aria-label="Apps" data-row-height={view.rowHeight} style={{ minWidth }}>
            {colgroup}
            <thead>
              <tr>
                <th className="stick" style={{ left: 0 }}>
                  <span className="sr-only">Row number</span>
                </th>
                {cols.map((c) => {
                  const sticky = c.key === "app";
                  const vi = movable.indexOf(c.key);
                  return (
                    <HeadMenu
                      key={c.key}
                      col={c}
                      sort={sortOf(c.key)}
                      onSort={(s) => setView({ ...view, sortKey: s ? c.key : null, sortDesc: s === "desc" })}
                      movable={!sticky}
                      canLeft={vi > 0}
                      canRight={vi >= 0 && vi < movable.length - 1}
                      onMove={(m) => move(c.key, m)}
                      onHide={() => setView({ ...view, hidden: new Set([...view.hidden, c.key]) })}
                      className={sticky ? "stick stick-edge" : undefined}
                      style={sticky ? { left: NUM_W } : undefined}
                    >
                      <HeadLabel icon={c.icon} label={c.label} />
                      <span role="separator" aria-orientation="vertical" aria-label={`Resize ${c.label} column`} className="col-resizer" />
                    </HeadMenu>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {apps.map((app, ri) => (
                <tr
                  key={app.id}
                  tabIndex={0}
                  data-selected={selectedId === app.id}
                  onClick={() => onOpen(app)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onOpen(app);
                  }}
                >
                  <td className="stick text-center text-label font-light text-textMuted tabular-nums" style={{ left: 0 }}>
                    {ri + 1}
                  </td>
                  {cols.map((c) => (
                    <td key={c.key} data-col={c.key} className={c.key === "app" ? "stick stick-edge" : undefined} style={c.key === "app" ? { left: NUM_W } : undefined}>
                      <Cell
                        col={c.key}
                        app={app}
                        connected={isConnected(app.id)}
                        agents={agentsOf(app.id)}
                        onConnect={() => onConnect(app)}
                        onDisconnect={() => onDisconnect(app)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex-1" />
          <table className="crm-table crm-table-foot sticky bottom-0 z-[4] w-full tabular-nums" aria-label="Apps totals" style={{ minWidth }}>
            {colgroup}
            <tfoot>
              <tr>
                <td className="stick" style={{ left: 0 }} />
                {cols.map((c) => (
                  <td key={c.key} className={c.key === "app" ? "stick stick-edge" : undefined} style={c.key === "app" ? { left: NUM_W } : undefined}>
                    <button type="button" className="flex size-full items-center gap-2.5 text-left text-textMuted opacity-70 transition-opacity hover:opacity-100">
                      <ChevronDown className="size-4 shrink-0 transition-transform" />
                      <span className="animate-fade truncate text-label">Calculate</span>
                    </button>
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
