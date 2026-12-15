"use client";

// Inbox: every update that needs you (replies, payments, renewals, tasks due, tickets), grouped by day.
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Inbox } from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { FilterTabs } from "@/components/ui";
import { INBOX, INBOX_GROUPS, INBOX_TABS, type InboxKind } from "@/data/inbox";
import { HeaderSearch } from "./HeaderSearch";
import { EmptyState } from "./EmptyState";
import { InboxRow } from "./InboxRow";
import { isRowUnread, markRowsRead, useReadState } from "./store";

type Tab = "all" | "unread" | InboxKind;

export function InboxView() {
  const router = useRouter();
  const read = useReadState();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const unread = useMemo(() => new Set(INBOX.filter((r) => isRowUnread(read, r.id)).map((r) => r.id)), [read]);

  const tabs = INBOX_TABS.map((t) => {
    const n = t.value === "all" ? 0 : INBOX.filter((r) => unread.has(r.id) && (t.value === "unread" || r.kind === t.value)).length;
    return { value: t.value, label: t.label, count: n > 0 ? n : undefined };
  });

  const q = query.trim().toLowerCase();
  const rows = INBOX.filter((r) => {
    if (tab === "unread" && !unread.has(r.id)) return false;
    if (tab !== "all" && tab !== "unread" && r.kind !== tab) return false;
    if (!q) return true;
    return `${r.title} ${r.detail}`.toLowerCase().includes(q);
  });
  const anyUnread = rows.some((r) => unread.has(r.id));

  const open = (id: string, href: string) => {
    markRowsRead([id]);
    router.push(href);
  };

  let body: React.ReactNode;
  if (rows.length === 0 && q) {
    body = (
      <EmptyState
        badge="0 results"
        title="No updates match"
        body="Try a name, a company or a word from the update."
        action="Clear search"
        onAction={() => setQuery("")}
      />
    );
  } else if (rows.length === 0) {
    body = (
      <EmptyState
        badge="All read"
        title="You're all caught up"
        body="New replies, payments, renewals and tasks due will show up here as they happen."
        action="Show everything"
        onAction={() => setTab("all")}
      />
    );
  } else {
    body = (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-7 px-4 py-6 md:px-6">
        {INBOX_GROUPS.map((g) => {
          const list = rows.filter((r) => r.group === g);
          if (!list.length) return null;
          return (
            <section key={g} aria-label={g} className="flex flex-col gap-2.5">
              <h3 className="px-5 text-label leading-5 text-textSecondary">{g}</h3>
              <ul className="overflow-hidden rounded-lg border border-borderDark bg-card">
                {list.map((r) => (
                  <InboxRow
                    key={r.id}
                    item={r}
                    unread={unread.has(r.id)}
                    onOpen={() => open(r.id, r.href)}
                    onRead={() => markRowsRead([r.id])}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <>
      <TopBar
        icon={<Inbox className="size-4 shrink-0 text-textMuted" />}
        title="Inbox"
        center={<HeaderSearch value={query} onChange={setQuery} placeholder="Search notifications" page="inbox" />}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">
          <FilterTabs label="Inbox filter" items={tabs} value={tab} onChange={setTab} />
          <button
            type="button"
            disabled={!anyUnread}
            onClick={() => markRowsRead(rows.filter((r) => unread.has(r.id)).map((r) => r.id))}
            className="hidden h-control shrink-0 items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-[background-color,opacity] hover:bg-panelBg disabled:pointer-events-none disabled:opacity-40 md:flex"
          >
            <CheckCheck className="size-4 text-textMuted" />
            <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Mark all as read</span>
          </button>
        </div>
        <div className="min-h-0 flex-1 animate-fade overflow-y-auto">{body}</div>
      </div>
    </>
  );
}
