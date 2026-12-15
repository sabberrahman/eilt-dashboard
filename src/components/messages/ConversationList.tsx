"use client";

// Left column of /messages: All / Unread tabs, sort menu, "Message" button and the grouped conversation rows.
import { useRef } from "react";
import { ArrowDownWideNarrow, ArrowUpDown, BellOff, ArrowUpNarrowWide, Check, Ellipsis, MailWarning, SquarePen } from "lucide-react";
import { avatarBg, cn, FilterTabs } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import { THREAD_GROUPS, type Thread } from "@/data/messages";
import { EmptyState } from "@/components/inbox/EmptyState";
import { ChatArt } from "./ChatArt";
import { ThreadMenuContent, type ThreadAction } from "./ThreadMenu";

export type Sort = "newest" | "oldest" | "unread";
export type ListTab = "all" | "unread";

export const LIST_WIDTH = 360;

const SORTS: { value: Sort; label: string; icon: React.ReactNode }[] = [
  { value: "newest", label: "Newest first", icon: <ArrowDownWideNarrow /> },
  { value: "oldest", label: "Oldest first", icon: <ArrowUpNarrowWide /> },
  { value: "unread", label: "Unread first", icon: <MailWarning /> },
];

export type Row = Thread & { isUnread: boolean; isMuted: boolean };

function ThreadRow({
  t,
  current,
  onOpen,
  onAction,
}: {
  t: Row;
  current: boolean;
  onOpen: () => void;
  onAction: (a: ThreadAction) => void;
}) {
  return (
    <div className="group/thread relative" data-flip-id={t.id}>
      <button
        type="button"
        aria-current={current || undefined}
        onClick={onOpen}
        className={cn(
          "crm-focus flex w-full items-start gap-3 border-b border-borderDark px-4 py-3 text-left transition-colors",
          current ? "bg-panelBg" : "hover:bg-panelBg/60",
        )}
      >
        <span className="relative mt-0.5">
          <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(t.av), width: 28, height: 28 }} />
          <span className={`absolute -right-1 -bottom-1 size-3.5 rounded-[4px] border border-appBg mesh-g${t.mesh}`} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span className="truncate text-label leading-5 font-medium text-textPrimary">{t.name}</span>
            <span className="truncate text-caption text-textMuted">{t.company}</span>
            {t.isMuted && <BellOff aria-label="Muted" className="size-3.5 shrink-0 text-textMuted" />}
            <span className="ml-auto shrink-0 text-caption text-textMuted tabular-nums transition-opacity group-focus-within/thread:opacity-0 group-hover/thread:opacity-0">
              {t.time}
            </span>
          </span>
          <span className={cn("truncate text-label leading-5", t.isUnread ? "text-textPrimary" : "text-textSecondary")}>{t.subject}</span>
          <span className="flex items-center gap-2">
            <span className="line-clamp-1 flex-1 text-caption leading-4.5 text-textMuted">{t.preview}</span>
            {t.isUnread && <span aria-label="Unread" className="size-2 shrink-0 rounded-full bg-highlight" />}
          </span>
        </span>
      </button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label={`More for ${t.subject}`}
          className="absolute top-2.5 right-3 flex size-7 items-center justify-center rounded-md text-textMuted opacity-0 transition-[opacity,background-color] group-focus-within/thread:opacity-100 group-hover/thread:opacity-100 hover:bg-appBg hover:text-textPrimary data-[state=open]:bg-appBg data-[state=open]:opacity-100"
        >
          <Ellipsis className="size-4" />
        </DropdownMenuTrigger>
        <ThreadMenuContent unread={t.isUnread} muted={t.isMuted} onAction={onAction} />
      </DropdownMenu>
    </div>
  );
}

export function ConversationList({
  rows,
  counts,
  tab,
  onTab,
  sort,
  onSort,
  current,
  onOpen,
  onAction,
  onNew,
  query,
  onClearQuery,
  width,
  onResize,
}: {
  rows: Row[];
  counts: { all: number; unread: number };
  tab: ListTab;
  onTab: (t: ListTab) => void;
  sort: Sort;
  onSort: (s: Sort) => void;
  current: string | null;
  onOpen: (id: string) => void;
  onAction: (id: string, a: ThreadAction) => void;
  onNew: () => void;
  query: string;
  onClearQuery: () => void;
  width: number;
  onResize: (w: number) => void;
}) {
  const drag = useRef<{ x: number; w: number } | null>(null);

  const groups = sort === "oldest" ? [...THREAD_GROUPS].reverse() : THREAD_GROUPS;

  let body: React.ReactNode;
  if (rows.length === 0 && query.trim()) {
    body = (
      <EmptyState
        variant="list"
        art={<ChatArt />}
        badge="0 results"
        title="No conversations match"
        body="Try a person's name, a company or a word from the message."
        action="Clear search"
        onAction={onClearQuery}
      />
    );
  } else if (rows.length === 0) {
    body = (
      <EmptyState
        variant="list"
        art={<ChatArt />}
        badge="All read"
        title="You're all caught up"
        body="New replies from customers will show up here as unread."
        action="Show all"
        onAction={() => onTab("all")}
      />
    );
  } else {
    body = groups.map((g) => {
      const list = rows.filter((r) => r.group === g);
      if (!list.length) return null;
      return (
        <div key={g} className="contents">
          <div className="sticky top-0 z-10 flex items-center gap-2 bg-appBg/95 px-4 pt-3 pb-1.5 backdrop-blur-sm">
            <span className="text-tiny font-medium tracking-[0.04em] text-textMuted uppercase">{g}</span>
          </div>
          {list.map((t) => (
            <ThreadRow key={t.id} t={t} current={t.id === current} onOpen={() => onOpen(t.id)} onAction={(a) => onAction(t.id, a)} />
          ))}
        </div>
      );
    });
  }

  return (
    <section aria-label="Conversations" className="relative flex min-h-0 w-full flex-col border-borderDark md:shrink-0 md:border-r" style={{ width }}>
      <div
        aria-hidden
        title="Drag to resize · double-click to reset"
        className="group/edge absolute top-0 -right-1 z-20 flex h-full w-2 cursor-ew-resize justify-center"
        onDoubleClick={() => onResize(LIST_WIDTH)}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, w: width };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          onResize(Math.min(560, Math.max(280, drag.current.w + e.clientX - drag.current.x)));
        }}
        onPointerUp={() => (drag.current = null)}
      >
        <span className="h-full w-px transition-colors group-hover/edge:bg-textMuted/50" />
      </div>
      <div className="flex h-toolbar shrink-0 items-center gap-2 border-b border-borderDark px-2">
        <FilterTabs
          label="Filter conversations"
          items={[
            { value: "all" as ListTab, label: "All", count: counts.all },
            { value: "unread" as ListTab, label: "Unread", count: counts.unread },
          ]}
          value={tab}
          onChange={onTab}
        />
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger className="ml-auto flex h-control shrink-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg">
            <ArrowUpDown className="size-4 text-textMuted" />
            Sort
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={6} className="w-48">
            <DropdownMenuLabel>Sort by date</DropdownMenuLabel>
            {SORTS.map((s) => (
              <DropdownMenuItem
                key={s.value}
                icon={s.icon}
                onSelect={() => onSort(s.value)}
                shortcut={s.value === sort ? <Check className="size-3.5 text-textPrimary" /> : undefined}
              >
                {s.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <button
          type="button"
          onClick={onNew}
          className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
        >
          <SquarePen className="size-4 shrink-0" />
          Message
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{body}</div>
    </section>
  );
}
