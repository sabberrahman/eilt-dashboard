"use client";

// Right side of /messages: header with record chips, intro block, day sections, composer,
// and the "Thread" side panel for replies.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Ellipsis, FilePenLine, FileText, ListChecks, Mail, Phone, Receipt, X } from "lucide-react";
import { MessageSquareReply, SendHorizontal } from "@/components/inbox/icons";
import { avatarBg, cn } from "@/components/ui";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import type { Thread } from "@/data/messages";
import { Composer, type Mode } from "./Composer";
import { MessageItem, type Reply } from "./MessageItem";
import { ThreadMenuContent, type ThreadAction } from "./ThreadMenu";

const GLIDE_AFTER_MS = 500;

// The thread panel shows the root message's time read as UTC and put in the viewer's clock (8:41 AM shows
// as 2:41 PM in Dhaka), the way the reference does.
function asLocalTime(time: string) {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time);
  if (!m) return time;
  const h = (Number(m[1]) % 12) + (m[3] === "PM" ? 12 : 0);
  const d = new Date();
  d.setUTCHours(h, Number(m[2]), 0, 0);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

const CHIP =
  "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg";
const LINK =
  "flex h-control-lg items-center justify-center gap-2 rounded-md border border-borderDark bg-appBg text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg";

const CARDS = [
  { key: "task", title: "Track a task", icon: ListChecks, tone: "bg-pink-50/70 hover:bg-pink-50 dark:bg-pink-500/8 dark:hover:bg-pink-500/12", box: "bg-pink-100 text-pink-600 dark:bg-pink-500/15 dark:text-pink-300" },
  { key: "doc", title: "Share a document", icon: FileText, tone: "bg-blue-50/70 hover:bg-blue-50 dark:bg-blue-500/8 dark:hover:bg-blue-500/12", box: "bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300" },
  { key: "call", title: "Schedule a call", icon: Phone, tone: "bg-green-50/70 hover:bg-green-50 dark:bg-green-500/8 dark:hover:bg-green-500/12", box: "bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-300" },
] as const;

/** Key for per-message state (reactions, replies). */
export const msgKey = (thread: string, s: number, m: number) => `${thread}:${s}:${m}`;

function ThreadPanel({
  root,
  replies,
  onClose,
  onReply,
}: {
  root: { name: string; av: number; time: string; body: string };
  replies: Reply[];
  onClose: () => void;
  onReply: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const send = () => {
    if (!text.trim()) return;
    onReply(text.trim());
    setText("");
  };
  return (
    <aside
      aria-label="Thread"
      className="absolute inset-y-0 right-0 z-30 flex w-[min(400px,100%)] animate-[mv-from-right_260ms_var(--ease-smooth)_both] flex-col border-l border-borderDark bg-appBg shadow-[-16px_0_40px_-28px_rgba(0,0,0,0.35)]"
    >
      <div className="flex h-toolbar shrink-0 items-center gap-2 border-b border-borderDark px-4">
        <MessageSquareReply className="size-4 text-textMuted" />
        <span className="text-label font-medium text-textPrimary">Thread</span>
        <span className="text-caption text-textMuted">Only your team sees replies</span>
        <button
          type="button"
          aria-label="Close thread"
          onClick={onClose}
          className="ml-auto flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="flex gap-3 px-4 pt-4 pb-3">
          <span className="size-8 shrink-0 rounded-full" style={avatarBg(root.av)} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-baseline gap-2">
              <span className="text-label font-medium text-textPrimary">{root.name}</span>
              <span className="text-caption text-textMuted">{asLocalTime(root.time)}</span>
            </span>
            <p className="text-label leading-6 whitespace-pre-line text-textPrimary">{root.body}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-1">
          <span className="text-caption text-textMuted">
            {replies.length === 0 ? "No replies yet" : replies.length === 1 ? "1 reply" : `${replies.length} replies`}
          </span>
          <span className="h-px flex-1 bg-borderDark" />
        </div>
        {replies.map((r, i) => (
          <div key={i} className="flex animate-[nw-rise_300ms_var(--ease-smooth)_both] gap-3 px-4 py-2">
            <span className="size-8 shrink-0 rounded-md" style={avatarBg(r.av)} />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="flex items-baseline gap-2">
                <span className="text-label font-medium text-textPrimary">{r.name}</span>
                <span className="text-caption text-textMuted">{r.time}</span>
              </span>
              <p className="text-label leading-6 whitespace-pre-line text-textPrimary">{r.body}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="shrink-0 p-3">
        <div className="flex items-end gap-2 rounded-xl border border-borderDark bg-card p-2 transition-colors focus-within:border-textMuted/60">
          <textarea
            rows={2}
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Reply in thread…"
            aria-label="Reply in thread"
            className="min-h-10 flex-1 resize-none bg-transparent px-1 text-label leading-5 text-textPrimary outline-none placeholder:text-textMuted"
          />
          <button
            type="button"
            aria-label="Send reply"
            disabled={!text.trim()}
            onClick={send}
            className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand text-brandFg transition-opacity disabled:opacity-30"
          >
            <SendHorizontal className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export function ThreadPane({
  thread,
  follow = true,
  unread,
  muted,
  others,
  reactions,
  replies,
  onAction,
  onReact,
  onReply,
  onSend,
  onCard,
  onForward,
  onCopyText,
  onCopyLink,
}: {
  thread: Thread;
  /** Scroll to the newest message when the thread opens. */
  follow?: boolean;
  unread: boolean;
  muted: boolean;
  others: Thread[];
  reactions: Record<string, string[]>;
  replies: Record<string, Reply[]>;
  onAction: (a: ThreadAction) => void;
  onReact: (key: string, emoji: string) => void;
  onReply: (key: string, text: string) => void;
  onSend: (text: string, mode: Mode) => void;
  onCard: (card: "task" | "doc" | "call") => void;
  onForward: (name: string) => void;
  onCopyText: (body: string) => void;
  onCopyLink: (key: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const count = thread.sections.reduce((n, s) => n + s.msgs.length, 0);

  // A thread picked by hand opens at the newest message; new messages are always followed.
  const followOnOpen = useRef(follow);
  const seen = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = scroller.current;
    const grew = seen.current !== null && count > seen.current;
    const first = seen.current === null;
    seen.current = count;
    if (el && (grew || (first && followOnOpen.current))) el.scrollTop = el.scrollHeight;
  }, [count]);
  // The thread already open when the page loads glides down to the newest message after a moment.
  useEffect(() => {
    if (followOnOpen.current) return;
    const t = setTimeout(() => {
      const el = scroller.current;
      el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, GLIDE_AFTER_MS);
    return () => clearTimeout(t);
  }, []);

  const RecordIcon = thread.record.kind === "contract" ? FilePenLine : Receipt;
  const rootOf = (key: string) => {
    const [, s, m] = key.split(":").map(Number);
    return thread.sections[s]?.msgs[m];
  };
  const root = open ? rootOf(open) : undefined;

  return (
    <div className="relative flex min-h-0 flex-1 animate-fade flex-col">
      {root && open && <ThreadPanel root={root} replies={replies[open] ?? []} onClose={() => setOpen(null)} onReply={(t) => onReply(open, t)} />}
      <div className="flex h-toolbar shrink-0 items-center gap-2.5 border-b border-borderDark px-4">
        <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(thread.av), width: 24, height: 24 }} />
        <span className="shrink-0 text-label font-medium text-textPrimary">{thread.name}</span>
        <span className="min-w-0 truncate text-label text-textMuted">{thread.subject}</span>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <span className="hidden items-center gap-1.5 sm:flex">
            <Link href={thread.customerHref} title={`Customer · ${thread.company}`} className={CHIP}>
              <span className={`size-3.5 shrink-0 rounded-chip mesh-g${thread.mesh}`} />
              <span className="truncate">{thread.company}</span>
            </Link>
            <Link href={thread.record.href} title={thread.record.title} className={CHIP}>
              <RecordIcon className="size-3.5 shrink-0 text-textMuted" />
              <span className="truncate">{thread.record.label}</span>
            </Link>
          </span>
          <span className="mx-0.5 hidden h-4 w-hairline bg-borderDark sm:block" />
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              aria-label={`More for ${thread.subject}`}
              className="flex size-control shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg data-[state=open]:text-textPrimary"
            >
              <Ellipsis className="size-4" />
            </DropdownMenuTrigger>
            <ThreadMenuContent unread={unread} muted={muted} onAction={onAction} />
          </DropdownMenu>
        </div>
      </div>
      <div ref={scroller} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-5 pt-14 pb-10">
          <div className="flex flex-col gap-2">
            <h2 className="text-title leading-6 font-medium text-textPrimary">Chat with {thread.name}</h2>
            <p className="text-body leading-6 text-textMuted">
              {thread.subject}. Replies here go to {thread.first} ({thread.role} at {thread.company}) by email, and stay on the customer&apos;s timeline.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Link href={thread.customerHref} className={LINK}>
              <span className={`size-4 rounded-chip mesh-g${thread.mesh}`} />
              Open {thread.company}
            </Link>
            <a href={`mailto:${thread.email}`} className={LINK}>
              <Mail className="size-4 text-textMuted" />
              Email {thread.first} directly
            </a>
          </div>
          <div className="flex flex-col gap-2.5">
            {CARDS.map((c) => (
              <button key={c.key} type="button" onClick={() => onCard(c.key)} className={cn("flex items-center gap-3.5 rounded-lg p-3 text-left transition-colors", c.tone)}>
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", c.box)}>
                  <c.icon className="size-5" />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-label leading-5 font-medium text-textPrimary">{c.title}</span>
                  <span className="truncate text-caption leading-4.5 text-textMuted">
                    {c.key === "task"
                      ? `Turn this conversation into a task for ${thread.company}`
                      : c.key === "doc"
                        ? "Attach a proposal, contract or report from their files"
                        : `Add a call with ${thread.first} to tomorrow's tasks`}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
        {thread.sections.map((s, si) => (
          <section key={s.label + si} aria-label={s.label} className="flex flex-col pb-2">
            <div className="relative my-3 flex items-center justify-center">
              <span className="absolute inset-x-0 top-1/2 h-hairline bg-borderDark" />
              <span className="relative rounded-full border border-borderDark bg-appBg px-3 py-0.5 text-caption leading-5 text-textSecondary">{s.label}</span>
            </div>
            {s.msgs.map((m, mi) => {
              const key = msgKey(thread.id, si, mi);
              const isLast = si === thread.sections.length - 1 && mi === s.msgs.length - 1;
              return (
                <MessageItem
                  key={key}
                  msg={m}
                  animate={isLast}
                  reactions={reactions[key] ?? []}
                  replies={replies[key] ?? []}
                  others={others}
                  onReact={(e) => onReact(key, e)}
                  onReply={() => setOpen(key)}
                  onForward={onForward}
                  onCopyText={() => onCopyText(m.body)}
                  onCopyLink={() => onCopyLink(key)}
                />
              );
            })}
          </section>
        ))}
      </div>
      <Composer
        key={thread.id}
        first={thread.first}
        onSend={onSend}
        onAddTask={() => onCard("task")}
        onAttachDoc={() => onCard("doc")}
      />
    </div>
  );
}
