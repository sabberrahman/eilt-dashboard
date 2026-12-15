"use client";

// /messages: conversations on the left, the open thread on the right. The URL hash (#TH-0002) picks the thread.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Bell, BellOff, Copy, Forward, Link2, MessageSquareMore, Phone, SquarePen, Undo2 } from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { toast } from "@/components/overlay/Toast";
import { NewTaskDrawer, type NewTaskPrefill } from "@/components/tasks";
import { NewTicketDialog, type NewTicketPrefill } from "@/components/helpdesk/NewTicketDialog";
import { HeaderSearch } from "@/components/inbox/HeaderSearch";
import { EmptyState } from "@/components/inbox/EmptyState";
import { isThreadUnread, markThreadRead, markThreadUnread, setClosed, setMuted, useReadState } from "@/components/inbox/store";
import { ME, NOW_LABEL, THREADS, type ChatMessage, type Thread } from "@/data/messages";
import { ChatArt } from "./ChatArt";
import { ConversationList, LIST_WIDTH, type ListTab, type Row, type Sort } from "./ConversationList";
import { NewConversation, type NewThreadInput } from "./NewConversation";
import { ThreadPane } from "./ThreadPane";
import type { Reply } from "./MessageItem";
import type { ThreadAction } from "./ThreadMenu";
import type { Mode } from "./Composer";

// Measured on the reference from hydration: the open thread glides down after ~0.5 s and is read after ~0.9 s.
const READ_AFTER_MS = 900;

const clock = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

const copy = (text: string) => {
  navigator.clipboard?.writeText(text).catch(() => {});
};

/** Append a message under "Today" (adding the day if the thread has none yet). */
function withMessage(t: Thread, m: ChatMessage, preview: string): Thread {
  const sections = [...t.sections];
  const lastSec = sections[sections.length - 1];
  if (lastSec?.label === "Today") sections[sections.length - 1] = { ...lastSec, msgs: [...lastSec.msgs, m] };
  else sections.push({ label: "Today", msgs: [m] });
  return { ...t, sections, group: "Today", time: NOW_LABEL, preview };
}

export function MessagesView() {
  const router = useRouter();
  const read = useReadState();
  const [threads, setThreads] = useState<Thread[]>(THREADS);
  const [hashId, setHashId] = useState<string | null>(null);
  const [tab, setTab] = useState<ListTab>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [query, setQuery] = useState("");
  const [width, setWidth] = useState(LIST_WIDTH);
  const [reactions, setReactions] = useState<Record<string, string[]>>({});
  const [replies, setReplies] = useState<Record<string, Reply[]>>({});
  const [wizard, setWizard] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [taskPrefill, setTaskPrefill] = useState<NewTaskPrefill>();
  const [ticketOpen, setTicketOpen] = useState(false);
  const [ticketPrefill, setTicketPrefill] = useState<NewTicketPrefill>();

  const live = useMemo(
    () => threads.filter((t) => !read.closed.has(t.id)).map((t) => ({ ...t, isUnread: isThreadUnread(read, t.id), isMuted: read.muted.has(t.id) })),
    [threads, read],
  );
  const counts = { all: live.length, unread: live.filter((t) => t.isUnread).length };

  const rows: Row[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = tab === "unread" ? live.filter((t) => t.isUnread) : live;
    if (q)
      list = list.filter((t) =>
        [t.name, t.company, t.subject, t.preview, ...t.sections.flatMap((s) => s.msgs.map((m) => m.body))].some((x) => x.toLowerCase().includes(q)),
      );
    if (sort === "oldest") list = [...list].reverse();
    if (sort === "unread") list = [...list].sort((a, b) => Number(b.isUnread) - Number(a.isUnread));
    return list;
  }, [live, tab, query, sort]);

  // The open thread is the one in the URL hash, else the first row in view (so filters can change it).
  const thread = (hashId ? live.find((t) => t.id === hashId) : undefined) ?? rows[0];
  const selId = thread?.id ?? null;

  // The thread on screen when the page opens is read after a short look. Once the user has done anything,
  // whatever leaves the screen and whatever arrives on it is read at once, and changing tabs reads the open
  // thread. That is how the reference behaves, so its Unread tab with no thread picked reads its way down
  // to "You're all caught up".
  const [touched, setTouched] = useState(false);
  const touchedRef = useRef(false);
  const touch = () => {
    touchedRef.current = true;
    setTouched(true);
  };
  const prevSel = useRef<string | null>(null);
  const glanceAt = useRef<string | null>(null);
  useEffect(() => {
    const prev = prevSel.current;
    prevSel.current = selId;
    if (prev === selId) return;
    if (prev) markThreadRead(prev);
    if (!selId) return;
    if (prev === null || !touchedRef.current) glanceAt.current = selId;
    else markThreadRead(selId);
  }, [selId]);
  useEffect(() => {
    if (!selId || glanceAt.current !== selId) return;
    const t = setTimeout(() => markThreadRead(selId), READ_AFTER_MS);
    return () => clearTimeout(t);
  }, [selId]);

  // Hash → selection, on load and when a link on the page changes it.
  useEffect(() => {
    const fromHash = (e?: HashChangeEvent) => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      if (e) {
        touch();
        markThreadRead(id);
      }
      setHashId(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const open = (id: string) => {
    touch();
    setHashId(id);
    window.history.replaceState(null, "", `#${id}`);
  };
  const changeTab = (t: ListTab) => {
    touch();
    if (selId) markThreadRead(selId);
    setTab(t);
  };
  const changeQuery = (q: string) => {
    touch();
    setQuery(q);
  };
  const changeSort = (v: Sort) => {
    touch();
    setSort(v);
  };

  const act = (id: string, a: ThreadAction) => {
    const t = threads.find((x) => x.id === id);
    if (!t) return;
    if (a === "read") markThreadRead(id);
    if (a === "unread") markThreadUnread(id);
    if (a === "link") {
      copy(`${window.location.origin}/messages#${id}`);
      toast({ icon: <Link2 />, message: "Link to conversation copied" });
    }
    if (a === "mute") {
      setMuted(id, true);
      toast({ icon: <BellOff />, message: `Muted ${t.name}` });
    }
    if (a === "unmute") {
      setMuted(id, false);
      toast({ icon: <Bell />, message: `Unmuted ${t.name}` });
    }
    // The reference opens the New ticket wizard on top of the conversation, prefilled with its customer,
    // contact, subject and last message.
    if (a === "ticket") {
      const last = t.sections.at(-1)?.msgs.at(-1)?.body ?? t.preview;
      setTicketPrefill({ customer: t.company, asker: t.name, channel: "Message", subject: t.subject, need: last });
      setTicketOpen(true);
    }
    if (a === "close") {
      setClosed(id, true);
      toast({ icon: <Archive />, message: "Conversation closed", action: { label: "Undo", icon: <Undo2 />, onClick: () => setClosed(id, false) } });
    }
  };

  const send = (text: string, mode: Mode) => {
    if (!thread) return;
    const m: ChatMessage = { av: ME.av, name: ME.name, time: NOW_LABEL, body: text, ...(mode === "note" ? { note: true } : {}) };
    setThreads((ts) => {
      const t = ts.find((x) => x.id === thread.id)!;
      return [withMessage(t, m, mode === "note" ? t.preview : `You: ${text}`), ...ts.filter((x) => x.id !== thread.id)];
    });
  };

  const create = (n: NewThreadInput) => {
    const id = `TH-${1000 + threads.filter((t) => Number(t.id.slice(3)) >= 1000).length}`;
    const lead = n.people[0];
    const t: Thread = {
      id,
      group: "Today",
      unread: false,
      av: lead?.av ?? 1,
      mesh: n.mesh,
      name: n.people.map((p) => p.name).join(", ") || n.company,
      first: lead?.name.split(" ")[0] ?? n.company,
      role: lead?.role ?? "Contact",
      email: lead?.email ?? "",
      company: n.company,
      customerHref: n.customerHref,
      time: NOW_LABEL,
      subject: n.subject,
      preview: `You: ${n.body}`,
      record: n.record
        ? { kind: n.record.kind, href: n.record.href, label: n.record.id, title: n.record.chipTitle }
        : { kind: "contract", href: n.customerHref, label: n.company, title: `Customer · ${n.company}` },
      sections: [{ label: "Today", msgs: [{ av: ME.av, name: ME.name, time: NOW_LABEL, body: n.body }] }],
    };
    setThreads((ts) => [t, ...ts]);
    setTab("all");
    setQuery("");
    open(id);
  };

  const card = (c: "task" | "doc" | "call") => {
    if (!thread) return;
    if (c === "task") {
      // Prefilled the way the reference does: the thread's company, its first record, due tomorrow, owned by me.
      const id = Number(thread.customerHref.split("/").pop());
      setTaskPrefill({ company: Number.isFinite(id) ? id : thread.company });
      setTaskOpen(true);
    }
    if (c === "doc") router.push(`${thread.customerHref}#documents`);
    if (c === "call")
      toast({
        icon: <Phone />,
        message: `Call with ${thread.first} added to tomorrow's tasks`,
        action: { label: "View tasks", onClick: () => router.push("/tasks") },
      });
  };

  let pane: React.ReactNode;
  if (thread) {
    pane = (
      <ThreadPane
        key={thread.id}
        follow={touched}
        thread={thread}
        unread={thread.isUnread}
        muted={thread.isMuted}
        others={rows.filter((t) => t.id !== thread.id)}
        reactions={reactions}
        replies={replies}
        onAction={(a) => act(thread.id, a)}
        onReact={(key, e) =>
          setReactions((r) => {
            const cur = r[key] ?? [];
            return { ...r, [key]: cur.includes(e) ? cur.filter((x) => x !== e) : [...cur, e] };
          })
        }
        onReply={(key, text) => setReplies((r) => ({ ...r, [key]: [...(r[key] ?? []), { name: ME.name, av: ME.av, time: clock(), body: text }] }))}
        onSend={send}
        onCard={card}
        onForward={(name) => toast({ icon: <Forward />, message: `Forwarded to ${name}` })}
        onCopyText={(body) => {
          copy(body);
          toast({ icon: <Copy />, message: "Message copied" });
        }}
        onCopyLink={(key) => {
          copy(`${window.location.origin}/messages#${thread.id}`);
          toast({ icon: <Link2 />, message: "Link to message copied" });
          void key;
        }}
      />
    );
  } else {
    pane = (
      <EmptyState
        art={<ChatArt />}
        title="Pick a conversation"
        body="Choose a thread on the left to read it and reply, or start a new message to a customer contact."
        action="New message"
        actionIcon={<SquarePen className="size-4" />}
        onAction={() => setWizard(true)}
      />
    );
  }

  return (
    <>
      <TopBar
        icon={<MessageSquareMore className="size-4 shrink-0 text-textMuted" />}
        title="Messages"
        center={<HeaderSearch value={query} onChange={changeQuery} placeholder="Search people, companies, messages" page="messages" />}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-row">
        <ConversationList
          rows={rows}
          counts={counts}
          tab={tab}
          onTab={changeTab}
          sort={sort}
          onSort={changeSort}
          current={selId}
          onOpen={open}
          onAction={act}
          onNew={() => setWizard(true)}
          query={query}
          onClearQuery={() => changeQuery("")}
          width={width}
          onResize={setWidth}
        />
        <section aria-label="Conversation" className="flex min-h-0 min-w-0 flex-1 flex-col">
          {pane}
        </section>
      </div>
      <NewConversation open={wizard} onOpenChange={setWizard} onCreate={create} />
      <NewTaskDrawer
        open={taskOpen}
        onClose={() => setTaskOpen(false)}
        nextId="TK-900"
        prefill={taskPrefill}
        // The reference closes the drawer and shows no toast.
        onAdd={() => {}}
      />
      <NewTicketDialog open={ticketOpen} onOpenChange={setTicketOpen} prefill={ticketPrefill} />
    </>
  );
}
