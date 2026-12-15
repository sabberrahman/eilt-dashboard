"use client";

// Read state shared by Inbox and Messages: opening a conversation marks its Inbox row read, and back.
// Module-level, so it survives client navigation like the reference demo (resets on reload).
import { useSyncExternalStore } from "react";
import { INBOX } from "@/data/inbox";
import { THREADS } from "@/data/messages";

type State = {
  readRows: ReadonlySet<string>;
  readThreads: ReadonlySet<string>;
  /** Threads marked unread by hand. */
  unreadThreads: ReadonlySet<string>;
  muted: ReadonlySet<string>;
  closed: ReadonlySet<string>;
};

let state: State = { readRows: new Set(), readThreads: new Set(), unreadThreads: new Set(), muted: new Set(), closed: new Set() };
const subs = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  subs.forEach((f) => f());
}
function subscribe(f: () => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

const threadOf = (href: string) => (href.startsWith("/messages#") ? href.slice("/messages#".length) : null);

export function useReadState() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}

export function isRowUnread(s: State, id: string) {
  const row = INBOX.find((r) => r.id === id);
  if (!row || !row.unread || s.readRows.has(id)) return false;
  const th = threadOf(row.href);
  return !(th && s.readThreads.has(th));
}

export function isThreadUnread(s: State, id: string) {
  if (s.closed.has(id)) return false;
  if (s.unreadThreads.has(id)) return true;
  const t = THREADS.find((x) => x.id === id);
  return !!t?.unread && !s.readThreads.has(id);
}

export function markRowsRead(ids: string[]) {
  const rows = new Set(state.readRows);
  const threads = new Set(state.readThreads);
  const unread = new Set(state.unreadThreads);
  for (const id of ids) {
    rows.add(id);
    const th = threadOf(INBOX.find((r) => r.id === id)?.href ?? "");
    if (th) {
      threads.add(th);
      unread.delete(th);
    }
  }
  set({ readRows: rows, readThreads: threads, unreadThreads: unread });
}

export function markThreadRead(id: string) {
  if (state.readThreads.has(id) && !state.unreadThreads.has(id)) return;
  const unread = new Set(state.unreadThreads);
  unread.delete(id);
  set({ readThreads: new Set(state.readThreads).add(id), unreadThreads: unread });
}

export function markThreadUnread(id: string) {
  set({ unreadThreads: new Set(state.unreadThreads).add(id) });
}

const toggle = (from: ReadonlySet<string>, id: string, on: boolean) => {
  const next = new Set(from);
  if (on) next.add(id);
  else next.delete(id);
  return next;
};

export function setMuted(id: string, on: boolean) {
  set({ muted: toggle(state.muted, id, on) });
}

export function setClosed(id: string, on: boolean) {
  set({ closed: toggle(state.closed, id, on) });
}

/** Unread totals, for the sidebar badges (Inbox, Messages). */
export function useUnreadCounts() {
  const s = useReadState();
  return {
    inbox: INBOX.filter((r) => isRowUnread(s, r.id)).length,
    messages: THREADS.filter((t) => isThreadUnread(s, t.id)).length,
  };
}
