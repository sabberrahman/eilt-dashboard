"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive, ChevronDown, Download, Ellipsis, FileText, Forward, LifeBuoy, Mail, MailOpen, Reply, ReplyAll, Sparkles, Star, Trash2, X,
} from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { Avatar, cn } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import type { Email, Message } from "@/data/emails";
import { SUMMARIES } from "@/data/emails-ai";
import { ReplyComposer, type ReplyMode } from "./ReplyComposer";

const HEAD_BTN =
  "flex size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary";
const FOOT_BTN =
  "flex h-control-lg items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg";

/** Height-collapsing wrapper (grid rows 0fr ↔ 1fr). */
export function Collapse({ open, children, className }: { open: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-(--motion-panel) ease-smooth motion-reduce:transition-none",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        className,
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

function QuoteToggle({ open, onToggle, title }: { open: boolean; onToggle: () => void; title: string }) {
  return (
    <button
      type="button"
      aria-expanded={open}
      title={title}
      onClick={onToggle}
      className="flex h-5 items-center rounded-full bg-panelBg px-2 text-textMuted transition-colors hover:bg-borderDark hover:text-textPrimary"
    >
      <Ellipsis className="size-3.5" />
    </button>
  );
}

function MessageItem({ m, open, onToggle }: { m: Message; open: boolean; onToggle: () => void }) {
  const [quote, setQuote] = useState(false);
  const snippet = m.body.replace(/\s*\n+\s*/g, " ");
  const to = m.to.replace(", cc ", " , cc ");
  return (
    <li className="border-b border-borderDark last:border-b-0">
      <Collapse open={!open}>
        <button type="button" onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-panelBg/60">
          <Avatar n={m.avatar} size={24} className="block" />
          <span className="w-28 shrink-0 truncate text-label text-textPrimary sm:w-36">{m.from}</span>
          <span className="min-w-0 flex-1 truncate text-label text-textMuted">{snippet}</span>
          <span className="shrink-0 text-caption text-textMuted tabular-nums">{m.short}</span>
        </button>
      </Collapse>
      <Collapse open={open}>
        <article className="flex flex-col gap-3 px-4 py-4">
          <div className="flex cursor-pointer items-start gap-3" onClick={onToggle}>
            <Avatar n={m.avatar} size={32} className="block" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-baseline gap-2">
                <span className="shrink-0 text-label font-medium text-textPrimary">{m.from}</span>
                <span className="hidden min-w-0 truncate text-caption text-textMuted sm:inline">{m.email}</span>
              </span>
              <span className="truncate text-caption text-textMuted">{to}</span>
            </div>
            <span className="shrink-0 text-caption text-textMuted tabular-nums">{m.date}</span>
          </div>
          <p className="text-body leading-6 whitespace-pre-line text-textPrimary sm:pl-11">{m.body}</p>
          {m.attachments && (
            <div className="sm:pl-11">
              <div className="mt-1.5 flex flex-col gap-2">
                {m.attachments.map((a) => (
                  <div key={a.name} className="flex w-full max-w-72 items-center gap-2.5 rounded-lg border border-borderDark bg-card p-2 pr-1.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-gradient-to-b from-card to-panelBg text-textSecondary">
                      <FileText className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-label text-textPrimary">{a.name}</span>
                      <span className="truncate text-caption text-textMuted tabular-nums">{a.meta}</span>
                    </span>
                    <button
                      type="button"
                      aria-label={`Download ${a.name}`}
                      className="flex size-7 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
                    >
                      <Download className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {m.quote && (
            <div className="sm:pl-11">
              <QuoteToggle open={quote} onToggle={() => setQuote(!quote)} title={quote ? "Hide quoted text" : "Show quoted text"} />
              <Collapse open={quote}>
                <p className="mt-2 border-l-2 border-borderDark pl-3 text-label leading-5 whitespace-pre-line text-textMuted">{m.quote}</p>
              </Collapse>
            </div>
          )}
        </article>
      </Collapse>
    </li>
  );
}

function Summary({ email, open, onClose, onDraft }: { email: Email; open: boolean; onClose: () => void; onDraft: () => void }) {
  const s = SUMMARIES[email.id];
  const [showBtn, setShowBtn] = useState(false);
  const lines = s ? 2 + s.bullets.length : 0;
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => setShowBtn(true), lines * 140 + 120);
    return () => clearTimeout(t);
  }, [open, lines]);
  return (
    <Collapse open={open} className={open ? undefined : "-mb-5"}>
      {open && s && (
        <section className="relative rounded-lg border border-violet-200 bg-violet-50/50 p-4 dark:border-violet-400/20 dark:bg-violet-500/5">
          <div className="mb-2 flex items-center gap-2">
            <AgentMark className="size-4 shrink-0" />
            <span className="text-label font-medium text-textPrimary">Summary</span>
            <button
              type="button"
              aria-label="Close summary"
              onClick={onClose}
              className="ml-auto flex size-6 items-center justify-center rounded-md text-textMuted hover:bg-appBg hover:text-textPrimary"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <div className="flex flex-col gap-1.5 text-label leading-6 text-textSecondary">
            <p className="animate-fade-in" style={{ animationDelay: "0ms" }}>
              <span>{s.intro}</span>
            </p>
            {s.bullets.map((b, i) => (
              <p key={i} className="flex animate-fade-in gap-2 pl-1" style={{ animationDelay: `${(i + 1) * 140}ms` }}>
                <span className="mt-2.5 size-1 shrink-0 rounded-full bg-textMuted" />
                <span>
                  {b.who && <span className="font-medium text-textPrimary">{b.who}</span>}
                  {b.who ? " " : ""}
                  {b.text}
                </span>
              </p>
            ))}
            {s.next && (
              <p className="animate-fade-in" style={{ animationDelay: `${(s.bullets.length + 1) * 140}ms` }}>
                <span>
                  <span className="font-medium text-textPrimary">Next:</span> {s.next}
                </span>
              </p>
            )}
          </div>
          {showBtn && (
            <button type="button" onClick={onDraft} className={cn(FOOT_BTN, "mt-3 h-control animate-fade-in")}>
              <Sparkles className="size-3.5 text-violet-500" />
              Draft a reply
            </button>
          )}
        </section>
      )}
    </Collapse>
  );
}

export function ReadingPane({
  email,
  archived,
  onArchive,
  onToggleRead,
  onToggleStar,
  onDelete,
  ticketId,
  onTicket,
  onForward,
  onSend,
}: {
  email: Email;
  archived: boolean;
  onArchive: () => void;
  onToggleRead: () => void;
  onToggleStar: () => void;
  onDelete: () => void;
  ticketId?: string;
  onTicket: () => void;
  onForward: () => void;
  onSend: (body: string, mode: ReplyMode) => void;
}) {
  const msgs = email.messages ?? [];
  const [open, setOpen] = useState<Set<number>>(() => new Set([msgs.length - 1]));
  const [summary, setSummary] = useState(false);
  const [reply, setReply] = useState<{ mode: ReplyMode; ai: number } | null>(null);
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  const startReply = (mode: ReplyMode, ai = false) => setReply((r) => ({ mode, ai: ai ? (r?.ai ?? 0) + 1 : 0 }));

  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 px-4 py-6 sm:px-8">
          <header className="flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <h1 className="min-w-0 flex-1 text-heading leading-8 font-medium text-textPrimary">{email.subject}</h1>
              <div className="-mr-1.5 flex shrink-0 items-center gap-0.5 pt-0.5">
                {email.company &&
                  (ticketId ? (
                    <Link href="/helpdesk" title={`Open ${ticketId}`} aria-label={`Open ${ticketId}`} className={HEAD_BTN}>
                      <LifeBuoy className="size-4" />
                    </Link>
                  ) : (
                    <button type="button" title="Create ticket" aria-label="Create ticket" onClick={onTicket} className={HEAD_BTN}>
                      <LifeBuoy className="size-4" />
                    </button>
                  ))}
                <button type="button" title={archived ? "Move to Inbox" : "Archive"} aria-label={archived ? "Move to Inbox" : "Archive"} onClick={onArchive} className={HEAD_BTN}>
                  {archived ? <Mail className="size-4" /> : <Archive className="size-4" />}
                </button>
                <button type="button" title={email.unread ? "Mark as read" : "Mark as unread"} aria-label={email.unread ? "Mark as read" : "Mark as unread"} onClick={onToggleRead} className={HEAD_BTN}>
                  {email.unread ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
                </button>
                <button
                  type="button"
                  title={email.starred ? "Remove star" : "Star"}
                  aria-label={email.starred ? "Remove star" : "Star"}
                  aria-pressed={!!email.starred}
                  onClick={onToggleStar}
                  className={HEAD_BTN}
                >
                  <Star className={cn("size-4", email.starred && "fill-amber-400 text-amber-400")} />
                </button>
                <button type="button" title="Delete" aria-label="Delete" onClick={onDelete} className={HEAD_BTN}>
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
            {email.people && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex -space-x-1.5">
                  {email.people.avatars.map((n, i) => (
                    <span key={i} className="rounded-full ring-2 ring-appBg">
                      <Avatar n={n} size={22} className="block" />
                    </span>
                  ))}
                </span>
                <span className="min-w-0 truncate text-label text-textSecondary">{email.people.text}</span>
                {email.lead && (
                  <Link
                    href={email.lead.href}
                    className="ml-auto flex h-6 items-center gap-1.5 rounded-full border border-borderDark bg-appBg px-1 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
                  >
                    <span className={`size-4 rounded-[4px] mesh-g${email.lead.mesh}`} />
                    {email.lead.label}
                    <span
                      className={cn(
                        "inline-flex h-4 shrink-0 items-center gap-1.5 rounded-full border px-1.5 text-caption whitespace-nowrap",
                        email.lead.status === "Qualified"
                          ? "border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400"
                          : "border-violet-200 bg-violet-50 text-violet-600 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-400",
                      )}
                    >
                      <span className={cn("size-1.5 shrink-0 rounded-full", email.lead.status === "Qualified" ? "bg-blue-500" : "bg-violet-500")} />
                      {email.lead.status}
                    </span>
                  </Link>
                )}
                {email.company && (
                  <Link
                    href={email.company.href}
                    className={cn(
                      "flex h-6 items-center gap-1.5 rounded-full border border-borderDark bg-appBg pr-2.5 pl-1 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary",
                      !email.lead && "ml-auto",
                    )}
                  >
                    <span className={`size-4 rounded-[4px] mesh-g${email.company.mesh}`} />
                    {email.company.name}
                  </Link>
                )}
              </div>
            )}
          </header>

          <Summary email={email} open={summary} onClose={() => setSummary(false)} onDraft={() => startReply("reply", true)} />

          <ol className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
            {msgs.map((m, i) => (
              <MessageItem key={i} m={m} open={open.has(i)} onToggle={() => toggle(i)} />
            ))}
            {/* Theirs ends the list with a hidden item, so the last message keeps its bottom rule. */}
            <li hidden />
          </ol>

          {reply ? (
            <ReplyComposer
              key={reply.ai}
              email={email}
              mode={reply.mode}
              aiStart={reply.ai > 0}
              onMode={(mode) => setReply((r) => ({ mode, ai: r?.ai ?? 0 }))}
              onDiscard={() => setReply(null)}
              onSend={(body, mode) => {
                onSend(body, mode);
                setReply(null);
              }}
            />
          ) : (
            <div className="flex flex-wrap items-center gap-2 pb-6">
              <button type="button" onClick={() => startReply("reply")} className={FOOT_BTN}>
                <Reply className="size-4 text-textMuted" />
                Reply
              </button>
              {email.replyAll && (
                <button type="button" onClick={() => startReply("replyAll")} className={FOOT_BTN}>
                  <ReplyAll className="size-4 text-textMuted" />
                  Reply all
                </button>
              )}
              <button type="button" onClick={onForward} className={FOOT_BTN}>
                <Forward className="size-4 text-textMuted" />
                Forward
              </button>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger className={FOOT_BTN}>
                  <AgentMark className="size-4 shrink-0" />
                  Ask AI
                  <ChevronDown className="size-3.5 text-textMuted" />
                </DropdownMenuTrigger>
                <DropdownMenuContent sideOffset={6} className="w-56">
                  <DropdownMenuLabel>Rune</DropdownMenuLabel>
                  <DropdownMenuItem icon={<Sparkles />} onSelect={() => setSummary(true)}>
                    Summarise this thread
                  </DropdownMenuItem>
                  <DropdownMenuItem icon={<Reply />} onSelect={() => startReply("reply", true)}>
                    Draft a reply
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function DraftPane({ email, onDiscard, onContinue }: { email: Email; onDiscard: () => void; onContinue: () => void }) {
  const d = email.draft!;
  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 py-6 sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <span className="w-fit rounded-full bg-amber-50 px-2 py-0.5 text-caption text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">{d.badge}</span>
            <button type="button" title="Discard draft" aria-label="Discard draft" onClick={onDiscard} className={cn(HEAD_BTN, "-mr-1.5")}>
              <Trash2 className="size-4" />
            </button>
          </div>
          <h1 className="text-heading leading-8 font-medium text-textPrimary">{email.subject}</h1>
          <p className="text-label text-textMuted">To {d.to}</p>
          <p className="rounded-lg border border-dashed border-borderDark p-4 text-body leading-6 whitespace-pre-line text-textPrimary">{d.body}</p>
          <div>
            <button type="button" onClick={onContinue} className={FOOT_BTN}>
              <Reply className="size-4 text-textMuted" />
              Continue writing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
