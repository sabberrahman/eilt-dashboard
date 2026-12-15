"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown, Ellipsis, Maximize2, PanelRight, Plus, Reply, ReplyAll, SquareArrowOutUpRight, Trash2,
} from "lucide-react";
import { SendHorizontal } from "./icons";
import { AgentMark } from "@/components/marks/AgentMark";
import { Avatar, cn } from "@/components/ui";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/overlay/DropdownMenu";
import type { Email } from "@/data/emails";
import { DRAFTS, REPLY_ALL_EXTRA, REPLY_TO, type Recipient } from "@/data/emails-ai";
import { Collapse } from "./ReadingPane";

export type ReplyMode = "reply" | "replyAll";

/** Reply goes to one person; Reply all adds the rest of the thread. */
export function recipientsOf(email: Email): Recipient[] {
  const first = REPLY_TO[email.id];
  return first ? [first, ...(REPLY_ALL_EXTRA[email.id] ?? [])] : [];
}

const HEAD_BTN = "flex flex-row items-center gap-1.5 rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark";

function Chip({ r }: { r: Recipient }) {
  return (
    <span title={r.email} className="flex h-6 shrink-0 items-center gap-1.5 rounded-full border border-borderDark bg-appBg pr-2.5 pl-0.5 text-label text-textPrimary">
      <Avatar n={r.avatar} size={18} className="block" />
      {r.name}
    </span>
  );
}

export function ReplyComposer({
  email,
  mode,
  aiStart,
  onMode,
  onDiscard,
  onSend,
}: {
  email: Email;
  mode: ReplyMode;
  aiStart: boolean;
  onMode: (m: ReplyMode) => void;
  onDiscard: () => void;
  onSend: (body: string, mode: ReplyMode) => void;
}) {
  const [text, setText] = useState("");
  const [quote, setQuote] = useState(false);
  const [writing, setWriting] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(null);
  const others = recipientsOf(email);
  const last = email.messages?.[email.messages.length - 1];
  const first = others[0];
  const list = mode === "replyAll" ? others : first ? [first] : [];
  const placeholder = `Reply to ${first?.name.split(" ")[0] ?? ""}…`;

  const draft = () => {
    const full = DRAFTS[email.id];
    if (!full || writing) return;
    const words = full.split(/(\s+)/);
    let i = 0;
    setWriting(true);
    setText("");
    const step = Math.max(1, Math.ceil(words.length / 40));
    timer.current = setInterval(() => {
      i = Math.min(words.length, i + step);
      setText(words.slice(0, i).join(""));
      if (i >= words.length) {
        if (timer.current) clearInterval(timer.current);
        setWriting(false);
      }
    }, 24);
  };

  useEffect(() => {
    area.current?.focus();
    if (aiStart) draft();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canSend = text.trim().length > 0;
  const send = () => canSend && onSend(text, mode);
  const quoteText = last ? `On ${last.date}, ${last.from === "You" ? "Jane Moore" : last.from} wrote:\n${last.body}` : "";

  return (
    <div className="animate-fade-in pb-6">
      <div
        data-inline-reply
        data-chat-composer
        className="relative box-border flex w-full flex-col rounded-panel border border-borderDark bg-card transition-[box-shadow,border-color] duration-300 ease-out chatbox-focus"
      >
        <input className="sr-only" multiple tabIndex={-1} aria-hidden type="file" />
        <div className="flex min-w-0 items-center gap-2 border-b border-borderDark px-2.5 py-2">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger className={cn(HEAD_BTN, "-ml-1 h-7 px-1.5 py-0")}>
              {mode === "replyAll" ? (
                <ReplyAll className="size-4 shrink-0 text-textSecondary" />
              ) : (
                <Reply className="size-4 shrink-0 text-textSecondary" />
              )}
              <span className="text-label text-textSecondary">{mode === "replyAll" ? "Reply all" : "Reply"}</span>
              <ChevronDown className="size-3.5 text-textMuted" />
            </DropdownMenuTrigger>
            <DropdownMenuContent sideOffset={6} className="w-64">
              <DropdownMenuItem icon={<Reply />} shortcut={first?.name.split(" ")[0]} onSelect={() => onMode("reply")}>
                Reply
              </DropdownMenuItem>
              {others.length > 1 && (
                <DropdownMenuItem icon={<ReplyAll />} shortcut={`+${others.length - 1}`} onSelect={() => onMode("replyAll")}>
                  Reply all
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
            {list.map((r) => (
              <Chip key={r.email} r={r} />
            ))}
          </span>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger title="Pop out" aria-label="Pop out the reply" className="flex size-7 items-center justify-center rounded-md p-1.5 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark">
              <Maximize2 className="size-3.5 text-textMuted" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6}>
              <DropdownMenuLabel>Open the reply in</DropdownMenuLabel>
              <DropdownMenuItem icon={<SquareArrowOutUpRight />}>Pop-up</DropdownMenuItem>
              <DropdownMenuItem icon={<PanelRight />}>Drawer</DropdownMenuItem>
              <DropdownMenuItem icon={<Maximize2 />}>Full screen</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<Trash2 />} destructive onSelect={onDiscard}>
                Discard reply
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex min-h-0 w-full flex-col px-3.5 pt-3">
          <textarea
            ref={area}
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                send();
              }
              if (e.key === "Escape" && !text) onDiscard();
            }}
            placeholder={placeholder}
            aria-label="Your reply"
            className="field-sizing-content max-h-[360px] min-h-[96px] w-full resize-none overflow-y-auto bg-transparent text-body leading-6 text-textPrimary outline-none placeholder:text-textMuted placeholder:opacity-60"
          />
          {last && (
            <div className="pt-1 pb-1">
              <button
                type="button"
                aria-expanded={quote}
                title={quote ? "Hide the email you're replying to" : "Show the email you're replying to"}
                onClick={() => setQuote(!quote)}
                className="flex h-5 items-center rounded-full bg-panelBg px-2 text-textMuted transition-colors hover:bg-borderDark hover:text-textPrimary"
              >
                <Ellipsis className="size-3.5" />
              </button>
              <Collapse open={quote}>
                <p className="mt-2 border-l-2 border-borderDark pl-3 text-label leading-5 whitespace-pre-line text-textMuted">{quoteText}</p>
              </Collapse>
            </div>
          )}
        </div>
        <div className="flex w-full shrink-0 flex-row items-center justify-between gap-3 px-2 pt-1 pb-2">
          <div className="flex flex-row items-center gap-1 sm:gap-2">
            <button type="button" title="Attach files" aria-label="Attach files" className="flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark">
              <Plus className="size-4 text-textMuted" />
            </button>
            <div className="mx-1 hidden h-4.5 w-hairline shrink-0 bg-borderDark sm:block" />
            <button
              type="button"
              title="Draft a reply with AI"
              disabled={writing}
              onClick={draft}
              className={cn(HEAD_BTN, "disabled:opacity-60", writing && "bg-panelBg")}
            >
              <AgentMark className="size-4 shrink-0" />
              <span className="text-body leading-5 text-textSecondary">{writing ? "Writing…" : "Draft"}</span>
            </button>
          </div>
          <div className="ml-auto flex shrink-0 flex-row items-center gap-2">
            <span className="hidden items-center gap-1 text-caption text-textMuted sm:flex">
              <kbd className="rounded border border-borderDark px-1 font-sans text-micro">⌘</kbd>
              <kbd className="rounded border border-borderDark px-1 font-sans text-micro">↵</kbd>
            </span>
            <button
              type="button"
              title="Send (⌘↵)"
              disabled={!canSend || writing}
              onClick={send}
              className="flex h-control items-center gap-1.5 rounded-md bg-brand px-3 text-label text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <SendHorizontal className="size-3.5" />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
