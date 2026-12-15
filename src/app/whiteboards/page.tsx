"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarClock, CircleUser, LayoutGrid, LayoutTemplate, Plus, Presentation, Search, Shapes, Store, Table2 } from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { DataTable, type Column } from "@/components/ui/table";
import { avatarBg } from "@/components/ui/avatar";
import { BoardThumb } from "@/components/whiteboards/BoardSvg";
import { TemplatesDialog } from "@/components/whiteboards/TemplatesDialog";
import { createBoard, useBoards } from "@/components/whiteboards/store";
import type { Board } from "@/components/whiteboards/model";

function SearchBoards({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="hidden min-w-40 flex-1 justify-center px-3 md:flex xl:pointer-events-none xl:absolute xl:inset-0 xl:items-center xl:px-0">
      <label className="flex h-control w-full max-w-[420px] min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-sidebarBg px-2 transition-colors focus-within:border-textMuted xl:pointer-events-auto xl:w-[min(420px,34%)]">
        <Search className="size-3.5 shrink-0 text-textMuted" />
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search boards"
          aria-label="Search boards"
          aria-keyshortcuts="Meta+F Control+F"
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

function BoardCard({ b, i }: { b: Board; i: number }) {
  return (
    <li className="animate-fade-in" style={{ animationDelay: `${Math.min(i * 30, 240)}ms` }}>
      <Link
        href={`/whiteboards/${b.id}`}
        className="group flex flex-col overflow-hidden rounded-xl border border-borderDark bg-card shadow-xs transition-[box-shadow,border-color] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-textMuted/40 focus-visible:outline-none"
      >
        <BoardThumb board={b} />
        <div className="flex flex-col gap-2 p-3.5">
          <span className="truncate text-body text-textPrimary">{b.name}</span>
          <span className="flex min-w-0 items-center gap-2 text-caption text-textMuted">
            {b.customer ? (
              <span className="flex min-w-0 items-center gap-1.5">
                <span className={`size-3.5 shrink-0 rounded-[3px] mesh-g${b.customer.mesh}`} />
                <span className="truncate text-textSecondary">{b.customer.name}</span>
              </span>
            ) : (
              <span>No customer</span>
            )}
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{b.updated}</span>
            <span title={b.owner.name} aria-label={`Owner ${b.owner.name}`} className="ml-auto size-5 shrink-0 rounded-full" style={avatarBg(b.owner.n)} />
          </span>
        </div>
      </Link>
    </li>
  );
}

const COLUMNS: Column<Board>[] = [
  {
    key: "name",
    label: "Board",
    icon: Presentation,
    width: 320,
    sticky: true,
    render: (b) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <BoardThumb board={b} className="h-7 w-10 shrink-0 rounded-[5px] border border-borderDark" />
        <span className="truncate text-label text-textPrimary">{b.name}</span>
      </span>
    ),
  },
  {
    key: "customer",
    label: "Customer",
    icon: Store,
    width: 220,
    render: (b) =>
      b.customer ? (
        <span className="flex min-w-0 items-center gap-2">
          <span className={`size-4 shrink-0 rounded-[4px] mesh-g${b.customer.mesh}`} />
          <span className="truncate text-label text-textPrimary">{b.customer.name}</span>
        </span>
      ) : (
        <span className="text-label text-textMuted">—</span>
      ),
  },
  {
    key: "objects",
    label: "Items",
    icon: Shapes,
    width: 110,
    render: (b) => <span className="text-label text-textSecondary tabular-nums">{b.objects.length}</span>,
  },
  { key: "updated", label: "Last updated", icon: CalendarClock, width: 160, render: (b) => <span className="text-label text-textSecondary">{b.updated}</span> },
  {
    key: "owner",
    label: "Owner",
    icon: CircleUser,
    width: 180,
    render: (b) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className="size-4 shrink-0 rounded-full" style={avatarBg(b.owner.n)} />
        <span className="truncate text-label text-textPrimary">{b.owner.name}</span>
      </span>
    ),
  },
];

export default function WhiteboardsPage() {
  const router = useRouter();
  const boards = useBoards();
  const [view, setView] = useState<"cards" | "table">("cards");
  const [q, setQ] = useState("");
  const [templates, setTemplates] = useState(false);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return boards;
    return boards.filter((b) => b.name.toLowerCase().includes(s) || b.customer?.name.toLowerCase().includes(s));
  }, [boards, q]);

  const newBoard = () => {
    const b = createBoard();
    router.push(`/whiteboards/${b.id}`);
  };

  const seg = (on: boolean) =>
    `flex w-7 items-center justify-center rounded transition-colors ${on ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary"}`;

  return (
    <>
      <TopBar icon={<Presentation className="size-4 shrink-0 text-textMuted" />} title="Whiteboards" center={<SearchBoards value={q} onChange={setQ} />} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-3 border-b border-borderDark bg-appBg px-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div role="group" aria-label="Layout" className="flex h-control rounded-md border border-borderDark p-0.5">
              <button type="button" aria-pressed={view === "cards"} aria-label="Cards view" title="Cards view" onClick={() => setView("cards")} className={seg(view === "cards")}>
                <LayoutGrid className="size-3.5" />
              </button>
              <button type="button" aria-pressed={view === "table"} aria-label="Table view" title="Table view" onClick={() => setView("table")} className={seg(view === "table")}>
                <Table2 className="size-3.5" />
              </button>
            </div>
          </div>
          <button
            type="button"
            aria-label="Templates"
            onClick={() => setTemplates(true)}
            className="flex h-control shrink-0 items-center gap-1.5 rounded-md border border-borderDark px-2.5 text-label text-textPrimary transition-colors hover:bg-panelBg"
          >
            <LayoutTemplate className="size-4 text-textMuted" />
            <span className="hidden sm:inline">Templates</span>
          </button>
          <button
            type="button"
            onClick={newBoard}
            className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40 sm:flex"
          >
            <Plus className="size-4 shrink-0" />
            New board
          </button>
        </div>

        {view === "cards" ? (
          <div key="cards" className="flex min-h-0 flex-1 animate-fade flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto">
              <ul className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {rows.map((b, i) => (
                  <BoardCard key={b.id} b={b} i={i} />
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <DataTable
            key="table"
            label="Whiteboards"
            columns={COLUMNS}
            rows={rows}
            rowKey={(b) => b.id}
            selectable={false}
            onRowClick={(b) => router.push(`/whiteboards/${b.id}`)}
          />
        )}
      </div>
      <TemplatesDialog open={templates} onOpenChange={setTemplates} />
    </>
  );
}
