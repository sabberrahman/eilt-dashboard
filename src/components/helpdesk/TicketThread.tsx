"use client";

// Ticket conversation: the agent summary, the thread of messages and events, and the reply composer.
import { useState } from "react";
import { Check, ChevronDown, CircleCheck, Lock, MessageSquareReply, MessageSquareText, Plus, SendHorizontal, Star, X } from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { cn } from "@/components/ui/cn";
import type { ThreadItem } from "@/data/helpdesk-types";
import { PriorityText, avatarStyle } from "./TicketParts";
import { iconFor } from "@/components/network/icons";
import { formatDue } from "./newTicket";
import { DropdownMenu as RM } from "radix-ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";

export function TicketSummary({ lines }: { lines: string[] }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex animate-fade-in flex-col gap-0 rounded-lg border border-borderDark bg-card px-3.5 py-3">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 text-left text-caption text-textMuted">
        <AgentMark className="shrink-0 size-4" />
        <span className="flex-1">Summary</span>
        <ChevronDown className={cn("size-3.5 transition-transform duration-(--motion-base)", !open && "-rotate-90")} />
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-(--motion-panel) ease-smooth motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="flex flex-col gap-1 pt-2">
            {lines.map((l, i) => (
              <li key={i} className="animate-fade-in text-label leading-5 text-textSecondary" style={{ animationDelay: `${i * 80}ms` }}>
                {l}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** The demo's "now" for relative times: 40m before it is 10:25 AM on Oct 27. */
const DEMO_NOW = new Date(2026, 9, 27, 11, 5).getTime();
/** Hover title of a thread time: when it happened, for minutes and hours ago (and anything added here). */
const whenTitle = (t: { when: string; at?: string }) => {
  if (t.at) return t.at;
  const m = /^(\d+)(m|h)$/.exec(t.when);
  return m ? formatDue(new Date(DEMO_NOW - Number(m[1]) * (m[2] === "m" ? 6e4 : 36e5))) : undefined;
};

export function Thread({ items }: { items: ThreadItem[] }) {
  return (
    <ol className="flex flex-col gap-4 px-5 py-5">
      {items.map((t, i) => {
        if (t.kind === "end") return <li key={i} aria-hidden className="h-px" />;
        if (t.kind === "rated")
          return (
            <li key={i} className="flex animate-fade-in items-center gap-2 self-center rounded-full border border-borderDark px-3 py-1 text-caption text-textMuted">
              <CircleCheck className="size-3.5" />
              {t.text}
              {t.quote && <span className="text-textSecondary">{t.quote}</span>}
            </li>
          );
        if (t.kind === "event") {
          const Icon = iconFor(t.icon);
          return (
            <li key={i} className="flex animate-fade-in items-center gap-2 pl-10 text-caption text-textMuted">
              <Icon className="size-3.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{t.text}</span>
              <span className="shrink-0 tabular-nums" title={whenTitle(t)}>
                {t.when}
              </span>
            </li>
          );
        }
        return (
          <li key={i} className="flex animate-fade-in gap-3" style={{ animationDelay: `${t.delay}ms` }}>
            <span className="mt-0.5 size-7 shrink-0 rounded-full" style={avatarStyle(t.avatar)} />
            <div
              className={cn(
                "flex min-w-0 flex-1 flex-col gap-1.5 rounded-lg px-3.5 py-2.5",
                t.note ? "border border-dashed border-borderDark bg-panelBg" : "border border-borderDark bg-card",
              )}
            >
              <span className="flex flex-wrap items-center gap-x-2 text-caption text-textMuted">
                <span className="text-label text-textPrimary">{t.name}</span>
                {t.badges.map((b) =>
                  b === "Internal note" ? (
                    <span key={b} className="flex items-center gap-1">
                      <Lock className="size-3" />
                      {b}
                    </span>
                  ) : (
                    <span key={b}>{b}</span>
                  ),
                )}
                <span className="ml-auto tabular-nums" title={whenTitle(t)}>
                  {t.when}
                </span>
              </span>
              <p className="text-body leading-6 whitespace-pre-line text-textSecondary">{t.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

type Mode = "reply" | "note";

const SAVED_REPLIES = [
  { title: "Looking into it", body: "Thanks for reaching out. I'm looking into this now and will get back to you as soon as I know more." },
  {
    title: "Password reset",
    body: "You can reset your password from the sign-in page with \"Forgot password\". The link is valid for 30 minutes. If the email doesn't arrive, check your spam folder or reply here and I'll send it again.",
  },
  { title: "Invoice copy", body: "I've attached a copy of the invoice. You can also download every invoice from Settings › Billing. Let me know if anything on it looks wrong." },
  { title: "Checking it's solved", body: "The fix is live on your workspace. Could you check it works for you? I'll close this ticket in a few days if we don't hear back." },
];

const SEND_AND_SET = [
  { status: "Pending", dot: "bg-amber-500", hint: "Waiting on them" },
  { status: "On hold", dot: "bg-orange-500", hint: "Waiting on us" },
  { status: "Solved", dot: "bg-green-500" },
];

// Two-line saved-reply row: the shared menu row without its icon gap (title over a one-line preview).
const SAVED_ROW =
  "relative flex w-full cursor-pointer flex-col gap-0.5 rounded-md px-2 py-1.5 text-left text-label leading-5 text-textSecondary outline-hidden select-none transition-colors hover:bg-panelBg hover:text-textPrimary focus-visible:bg-panelBg data-[highlighted]:bg-panelBg data-[highlighted]:text-textPrimary";

export function Composer({
  to,
  placeholder,
  draft,
  basedOn,
  onSend,
  onSendAndSet,
}: {
  to: string;
  placeholder: string;
  /** Text the Draft button writes. */
  draft: string;
  /** The solved ticket the draft reuses, named in the header once drafted. */
  basedOn?: string;
  onSend: (text: string, note: boolean) => void;
  onSendAndSet: (text: string, status: string) => void;
}) {
  const [mode, setMode] = useState<Mode>("reply");
  const [text, setText] = useState("");
  const [focus, setFocus] = useState(false);
  const [drafted, setDrafted] = useState(false);
  const empty = !text.trim();
  const send = () => {
    if (empty) return;
    onSend(text.trim(), mode === "note");
    setText("");
    setDrafted(false);
  };
  const radio = (m: Mode, label: string, Icon: typeof Lock) => (
    <button
      type="button"
      role="radio"
      aria-checked={mode === m}
      onClick={() => setMode(m)}
      className={cn(
        "flex h-6 items-center gap-1.5 rounded px-2 text-label transition-colors duration-(--motion-base)",
        mode === m ? "bg-appBg text-textPrimary shadow-xs" : "text-textMuted hover:text-textSecondary",
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
  return (
    <div className="shrink-0 bg-appBg px-5 pt-1 pb-5">
      <div className="mx-auto w-full max-w-[820px]">
        <div
          className={cn(
            "relative box-border flex w-full flex-col rounded-panel border bg-card transition-[box-shadow,border-color,background-color] duration-300 ease-out",
            focus ? "border-textMuted/40 chatbox-focus" : "border-borderDark chatbox-idle",
          )}
        >
          <input type="file" className="sr-only" tabIndex={-1} aria-hidden />
          <div className="flex min-w-0 items-center gap-2 border-b border-borderDark px-2.5 py-2">
            <div role="radiogroup" aria-label="Reply or internal note" className="flex shrink-0 items-center gap-0.5 rounded-md bg-panelBg p-0.5">
              {radio("reply", "Reply", MessageSquareReply)}
              {radio("note", "Internal note", Lock)}
            </div>
            <span className="min-w-0 flex-1 truncate text-caption text-textMuted">{mode === "reply" ? to : "Only your team sees this"}</span>
            {drafted && basedOn && (
              <span className="hidden shrink-0 animate-fade-in items-center gap-1 text-caption text-textMuted sm:flex">
                <AgentMark className="size-3.5 shrink-0" />
                Based on {basedOn}
              </span>
            )}
          </div>
          <div className="flex min-h-0 w-full flex-col px-3.5 pt-3">
            <textarea
              aria-label={mode === "reply" ? "Your reply" : "Your note"}
              placeholder={mode === "reply" ? placeholder : "Write a note for the team…"}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (!e.target.value.trim()) setDrafted(false);
              }}
              onFocus={() => setFocus(true)}
              onBlur={() => setFocus(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  send();
                }
              }}
              className="field-sizing-content max-h-[320px] min-h-[72px] w-full resize-none overflow-y-auto bg-transparent text-body leading-6 text-textPrimary outline-none placeholder:text-textMuted placeholder:opacity-60"
            />
          </div>
          <div className="flex w-full shrink-0 flex-row items-center justify-between gap-3 px-2 pt-1 pb-2">
            <div className="flex flex-row items-center gap-1 sm:gap-2">
              <button type="button" aria-label="Attach files" title="Attach files" className="flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark">
                <Plus className="size-4 text-textMuted" />
              </button>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <button type="button" className="flex flex-row items-center gap-1.5 rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark">
                    <MessageSquareText className="size-4 text-textMuted" />
                    <span className="hidden text-body leading-5 whitespace-nowrap text-textSecondary xl:inline">Saved replies</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" sideOffset={6} className="w-72">
                  <DropdownMenuLabel>Saved replies</DropdownMenuLabel>
                  {SAVED_REPLIES.map((r) => (
                    <RM.Item key={r.title} className={SAVED_ROW} onSelect={() => setText(r.body)}>
                      <span className="w-full truncate">{r.title}</span>
                      <span className="w-full truncate text-caption text-textMuted">{r.body}</span>
                    </RM.Item>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <div className="mx-1 hidden h-4.5 w-hairline shrink-0 bg-borderDark sm:block" />
              <button
                type="button"
                onClick={() => {
                  setText(draft);
                  setDrafted(true);
                }}
                className="flex flex-row items-center gap-1.5 rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark disabled:opacity-60"
              >
                <AgentMark className="size-4 shrink-0" />
                <span className="text-body leading-5 text-textSecondary">Draft</span>
              </button>
            </div>
            <div className="ml-auto flex shrink-0 flex-row items-center gap-2">
              <span className="hidden items-center gap-1 text-caption text-textMuted md:flex">
                <kbd className="rounded border border-borderDark px-1 font-sans text-micro">⌘</kbd>
                <kbd className="rounded border border-borderDark px-1 font-sans text-micro">↵</kbd>
              </span>
              <div className="flex items-center">
                <button
                  type="button"
                  disabled={empty}
                  title="Send (⌘↵)"
                  onClick={send}
                  className="flex h-control items-center gap-1.5 rounded-l-md bg-brand px-3 text-label text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  <SendHorizontal className="size-3.5" />
                  Send
                </button>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      disabled={empty}
                      aria-label="Send and change the status"
                      className="flex h-control items-center rounded-r-md border-l border-brandFg/20 bg-brand px-1.5 text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      <ChevronDown className="size-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="top" align="end" className="w-60">
                    <DropdownMenuLabel>Send and set</DropdownMenuLabel>
                    {SEND_AND_SET.map((o) => (
                      <DropdownMenuItem
                        key={o.status}
                        icon={<span className={cn("size-2 rounded-full", o.dot)} />}
                        shortcut={o.hint}
                        disabled={empty}
                        onSelect={() => {
                          onSendAndSet(text.trim(), o.status);
                          setText("");
                        }}
                      >
                        {o.status}
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem icon={<SendHorizontal />} disabled={empty} onSelect={send}>
                      Just send
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Satisfaction survey sent but not answered: log the customer's 1–5 answer. */
export function SurveyStars({ prompt }: { prompt: string }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  if (rating) return <span className="tabular-nums">{rating} of 5</span>;
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="text-caption text-textMuted">{prompt}</span>
      <span className="flex items-center gap-0.5" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} of 5`}
            onMouseEnter={() => setHover(n)}
            onClick={() => setRating(n)}
            className="flex size-6 items-center justify-center rounded transition-colors hover:bg-panelBg"
          >
            <Star className={cn("size-4 transition-colors duration-(--motion-base)", n <= hover ? "fill-amber-400 text-amber-400" : "text-textMuted")} />
          </button>
        ))}
      </span>
    </span>
  );
}

/** Rune's triage suggestion on a new ticket: queue and priority, with Apply / Dismiss. */
export function Triage({ queue, priority, why, tag }: { queue: string; priority: string; why: string; tag?: string }) {
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <div aria-label="Rune's triage" className="flex animate-fade-in flex-col gap-2 rounded-lg border border-borderDark bg-card px-3.5 py-3">
      <span className="flex items-center gap-2 text-caption text-textMuted">
        <AgentMark className="shrink-0 size-4" />
        Rune suggests
      </span>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-label text-textPrimary">
        <span>{queue}</span>
        <PriorityText priority={priority} />
        {tag && <span className="rounded-full border border-borderDark px-2 text-caption leading-5 text-textSecondary">{tag}</span>}
      </div>
      <p className="text-caption leading-5 text-textMuted">{why}</p>
      <div className="flex items-center gap-2 pt-0.5">
        <button type="button" onClick={() => setGone(true)} className="flex h-7 items-center gap-1.5 rounded-md bg-brand px-2.5 text-label text-brandFg shadow-xs transition-opacity hover:opacity-90">
          <Check className="size-3.5" />
          Apply
        </button>
        <button type="button" onClick={() => setGone(true)} className="flex h-7 items-center gap-1.5 rounded-md px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg">
          <X className="size-3.5" />
          Dismiss
        </button>
      </div>
    </div>
  );
}
