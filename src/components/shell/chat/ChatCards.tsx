"use client";

// Rich result cards under an agent answer. Classes transcribed from the reference.
import { useState } from "react";
import Link from "next/link";
import { Bell, Check, Download, FilePenLine, FileText, Funnel, LifeBuoy, Mail, Moon, Paperclip, PenLine, Share2, Target } from "lucide-react";
import { avatarBg } from "@/components/ui/avatar";
import type { ChatCard } from "@/data/agent-chat";

const PANEL = "box-border flex w-full max-w-[var(--chat-card,592px)] flex-col overflow-hidden rounded-popover border border-borderDark bg-appBg shadow-xs";
const PILL = "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-caption whitespace-nowrap";
const LIST_HEAD = "flex items-center gap-2 border-b border-borderDark px-3.5 py-2.5";
const LIST_LINK = "ml-auto rounded-sm text-caption leading-4 text-textMuted transition-colors hover:text-textPrimary";

const PRIORITY_DOT = { Urgent: "bg-red-500", High: "bg-orange-500", Normal: "bg-blue-500" } as const;
const STATUS = {
  Open: { cls: "bg-violet-50 border-violet-200 text-violet-600 dark:bg-violet-500/10 dark:border-violet-500/30 dark:text-violet-300", dot: "bg-violet-500", title: "Being worked on by the team" },
  New: { cls: "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-400", dot: "bg-blue-500", title: "Just arrived, nobody has answered yet" },
} as const;

const LEAD_STAGE = {
  Negotiation: { cls: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-400", dot: "bg-amber-500" },
  Proposal: { cls: "bg-violet-50 border-violet-200 text-violet-600 dark:bg-violet-500/10 dark:border-violet-500/30 dark:text-violet-300", dot: "bg-violet-500" },
} as const;

/** Body preview for a draft card: the greeting line is dropped and lines run together. */
function preview(body: string) {
  return body
    .split("\n")
    .slice(1)
    .filter((l) => l.trim() && l.trim() !== "Best,")
    .join(" ");
}

export function ChatCards({
  cards,
  onOpenDraft,
  onChoice,
}: {
  cards: ChatCard[];
  onOpenDraft?: (card: Extract<ChatCard, { kind: "draft" }>) => void;
  onChoice?: (text: string) => void;
}) {
  const contacts = cards.filter((c): c is Extract<ChatCard, { kind: "contact" }> => c.kind === "contact");
  let contactsDone = false;
  return (
    <>
      {cards.map((c, i) => {
        switch (c.kind) {
          case "invoices":
            return (
              <ul key={i} className="flex w-full max-w-[var(--chat-card,592px)] flex-col overflow-hidden rounded-xl border border-borderDark bg-card">
                {c.rows.map((r) => (
                  <li key={r.id} className="border-b border-borderDark last:border-0">
                    <Link href={`/invoices?open=${r.id}`} className="flex min-h-12 items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-panelBg">
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-body leading-5 text-textPrimary tabular-nums">
                          {r.id} · {r.customer}
                        </span>
                        <span className="truncate text-caption text-textMuted tabular-nums">{r.due}</span>
                      </span>
                      <span className="text-label text-textPrimary tabular-nums">{r.amount}</span>
                      <span className={`${PILL} bg-red-500/10 text-red-700 dark:text-red-300`}>
                        <span className="size-1.5 rounded-full bg-red-500" />
                        Overdue
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            );
          case "contact":
            if (contactsDone) return null;
            contactsDone = true;
            return (
              <ul key={i} className="grid w-full max-w-[var(--chat-card,592px)] grid-cols-1 gap-2 sm:grid-cols-2">
                {contacts.map((p) => (
                  <li key={p.name}>
                    <Link
                      href={p.href}
                      className="flex items-center gap-3 rounded-xl border border-borderDark bg-card px-3.5 py-3 transition-[border-color,box-shadow] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-md"
                    >
                      <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(p.avatar), width: 32, height: 32 }} />
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-body leading-5 text-textPrimary">{p.name}</span>
                        <span className="flex min-w-0 items-center gap-1.5 text-caption text-textMuted">
                          <span aria-hidden className={`shrink-0 rounded mesh-g${p.mesh}`} style={{ width: 12, height: 12 }} />
                          <span className="truncate">
                            {p.role} · {p.company}
                          </span>
                        </span>
                        <span className="mt-1 flex">
                          {p.strength === "Good" ? (
                            <span className={`${PILL} border border-transparent bg-sky-500/10 text-sky-700 dark:text-sky-300`}>
                              <span className="size-1.5 shrink-0 rounded-full bg-sky-500" />
                              Good
                            </span>
                          ) : (
                            <span className={`${PILL} border border-transparent bg-emerald-500/10 text-emerald-700 dark:text-emerald-300`}>
                              <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" />
                              Strong
                            </span>
                          )}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            );
          case "draft":
            return (
              <div key={i} className={`${PANEL} items-stretch gap-3 p-3.5`}>
                <div className="flex flex-col gap-0.5">
                  <span className="text-caption leading-4 text-textMuted">Draft to {c.to}</span>
                  <span className="text-body leading-5 text-textPrimary">{c.subject}</span>
                </div>
                <p className="line-clamp-3 text-body leading-5 text-textSecondary">{preview(c.body)}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <button
                    type="button"
                    onClick={() => onOpenDraft?.(c)}
                    className="box-border flex flex-row items-center gap-2 rounded-md border border-borderDark bg-appBg px-2.5 py-1.5 text-body leading-5 whitespace-nowrap text-textPrimary shadow-xs transition-colors hover:bg-kbdBg"
                  >
                    <PenLine className="size-4 text-textMuted" />
                    Open in composer
                  </button>
                  <span className="text-caption leading-4 text-textMuted">Nothing is sent until you press Send</span>
                </div>
              </div>
            );
          case "workflow":
            return (
              <ul key={i} className="flex w-full max-w-[var(--chat-card,592px)] flex-col gap-2">
                <li>
                  <Link
                    href={c.href}
                    className="group flex flex-col gap-2.5 rounded-xl border border-borderDark bg-card px-4 py-3 transition-[border-color,box-shadow] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-md"
                  >
                    <span className="flex items-center gap-1">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                        <FilePenLine className="size-3.5" />
                      </span>
                      <span className="mx-0.5 h-px w-3 bg-borderDark" />
                      <span className="flex" title="Filter">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                          <Funnel className="size-3.5" />
                        </span>
                      </span>
                      <span className="flex" title="Inbox notification">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                          <Bell className="size-3.5" />
                        </span>
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-body leading-5 text-textPrimary">{c.name}</span>
                      <span className="truncate text-caption text-textMuted">{c.meta}</span>
                    </span>
                    <span className="text-caption text-textSecondary group-hover:text-textPrimary">Open the workflow →</span>
                  </Link>
                </li>
              </ul>
            );
          case "tickets":
            return (
              <div key={i} className={`${PANEL} items-stretch`}>
                <div className={LIST_HEAD}>
                  <LifeBuoy className="size-4 text-textMuted" />
                  <span className="text-body leading-5 text-textPrimary">{c.count}</span>
                  <Link href="/helpdesk" className={LIST_LINK}>
                    Open Helpdesk
                  </Link>
                </div>
                <ul className="flex flex-col">
                  {c.rows.map((r) => {
                    const st = STATUS[r.status];
                    return (
                      <li key={r.id} className="border-b border-borderDark last:border-b-0">
                        <Link href={`/helpdesk/${r.id}`} className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-kbdBg">
                          <span className="inline-flex shrink-0 items-center gap-1.5 text-caption" title={`${r.priority} priority`}>
                            <span className={`size-2 shrink-0 rounded-full transition-colors duration-(--motion-base) ${PRIORITY_DOT[r.priority]}`} />
                          </span>
                          <span className="flex min-w-0 grow flex-col gap-0.5">
                            <span className="min-w-0 truncate text-body leading-5 text-textPrimary">{r.title}</span>
                            <span className="flex min-w-0 items-center gap-1.5 truncate text-caption leading-4 text-textMuted tabular-nums">
                              {r.id} · {r.customer}
                              <span aria-hidden>·</span>
                              <span
                                title={r.by}
                                className="inline-flex shrink-0 items-center gap-1.5 text-caption whitespace-nowrap text-red-600 tabular-nums transition-colors duration-(--motion-base) dark:text-red-400"
                              >
                                {r.late}
                              </span>
                            </span>
                          </span>
                          <span title={st.title} className={`${PILL} border transition-colors duration-(--motion-base) ${st.cls}`}>
                            <span className={`size-1.5 shrink-0 rounded-full ${st.dot}`} />
                            {r.status}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          case "emails":
            return (
              <div key={i} className={`${PANEL} items-stretch`}>
                <div className={LIST_HEAD}>
                  <Mail className="size-4 text-textMuted" />
                  <span className="text-body leading-5 text-textPrimary">{c.count}</span>
                  <Link href="/emails" className={LIST_LINK}>
                    Open Emails
                  </Link>
                </div>
                <ul className="flex flex-col">
                  {c.rows.map((r) => (
                    <li key={r.id} className="border-b border-borderDark last:border-b-0">
                      <Link href={`/emails#${r.id}`} className="flex items-start gap-3 px-3.5 py-2.5 transition-colors hover:bg-kbdBg">
                        <span aria-hidden className="block shrink-0 rounded-full" style={{ ...avatarBg(r.avatar), width: 28, height: 28 }} />
                        <span className="flex min-w-0 grow flex-col gap-0.5">
                          <span className="flex items-center gap-2">
                            <span className={`truncate text-body leading-5 ${r.unread ? "font-[440] text-textPrimary" : "text-textSecondary"}`}>{r.from}</span>
                            {r.unread && <span aria-label="Unread" className="size-2 shrink-0 rounded-full bg-highlight" />}
                            <span className="ml-auto flex shrink-0 items-center gap-1.5 text-caption leading-4 text-textMuted">
                              {r.attachment && <Paperclip aria-label="Has files" className="size-3" />}
                              {r.time}
                            </span>
                          </span>
                          <span className="truncate text-body leading-5 text-textPrimary">{r.subject}</span>
                          <span className="truncate text-caption leading-4 text-textMuted">{r.preview}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "leads":
            return (
              <div key={i} className={`${PANEL} items-stretch`}>
                <div className={LIST_HEAD}>
                  <Target className="size-4 text-textMuted" />
                  <span className="text-body leading-5 text-textPrimary">{c.count}</span>
                  <Link href="/leads" className={LIST_LINK}>
                    Open Leads
                  </Link>
                </div>
                <ul className="flex flex-col">
                  {c.rows.map((r) => (
                    <li key={r.id} className="border-b border-borderDark last:border-b-0">
                      <Link href={`/leads/${r.id}`} className="flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-kbdBg">
                        <span aria-hidden className={`shrink-0 rounded-chip mesh-g${r.mesh}`} style={{ width: 28, height: 28 }} />
                        <span className="flex min-w-0 grow flex-col gap-0.5">
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="truncate text-body leading-5 text-textPrimary">{r.name}</span>
                            {r.quiet && (
                              <span
                                title={`No activity for ${r.quiet} days`}
                                className="inline-flex h-4.25 shrink-0 items-center gap-1 rounded-chip border border-amber-200 bg-amber-50 px-1.5 text-micro leading-none text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
                              >
                                <Moon className="size-2.5" />
                                Quiet {r.quiet}d
                              </span>
                            )}
                          </span>
                          <span className="truncate text-caption leading-4 text-textMuted">{r.meta}</span>
                        </span>
                        <span className={`inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border px-2 text-caption whitespace-nowrap ${LEAD_STAGE[r.stage].cls}`}>
                          <span className={`size-1.5 shrink-0 rounded-full ${LEAD_STAGE[r.stage].dot}`} />
                          {r.stage}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "file":
            return <FileCard key={i} name={c.name} text={c.text} />;
          case "choices":
            return (
              <div key={i} className="box-border flex w-full max-w-[var(--chat-card,592px)] flex-col items-start gap-3 rounded-popover border border-borderDark bg-appBg p-3.5 shadow-xs">
                <div className="flex w-full flex-col gap-0.5">
                  <span className="text-body leading-5 text-textPrimary">{c.title}</span>
                  <span className="text-caption leading-4 text-textMuted">{c.sub}</span>
                </div>
                <div className="flex w-full flex-col gap-1.5">
                  {c.options.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => onChoice?.(o)}
                      className="flex w-full flex-row items-center gap-3 rounded-md border border-borderDark px-3 py-2 text-left transition-[background-color,opacity] hover:bg-panelBg"
                    >
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-borderDark" />
                      <span className="text-label leading-5 text-textPrimary">{o}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          case "poll":
            return <PollCard key={i} title={c.title} sub={c.sub} options={c.options} />;
          case "companies":
            return (
              <div key={i} className="flex w-full max-w-[var(--chat-card,592px)] flex-col items-start gap-3 sm:flex-row">
                {c.options.map((o, j) => {
                  const on = c.picked === j;
                  return (
                    <div
                      key={o.name}
                      role="button"
                      tabIndex={0}
                      onClick={() => onChoice?.(o.name)}
                      className={`box-border flex w-full cursor-pointer flex-row items-center gap-3 rounded-popover border border-borderDark bg-appBg p-3 shadow-xs sm:w-[260px] ${
                        c.picked === undefined || on ? "transition-colors hover:bg-kbdBg" : "opacity-50 transition-opacity hover:opacity-100"
                      }`}
                    >
                      <span className={`size-5 shrink-0 rounded-chip bg-gradient-to-tr ${o.tile}`} />
                      <span className="grow truncate text-body leading-5 text-textPrimary">{o.name}</span>
                      {on && <Check className="size-4 shrink-0 stroke-2 text-green-600" />}
                    </div>
                  );
                })}
              </div>
            );
        }
      })}
    </>
  );
}

/** Team poll: one vote, then every row fills with its share and the buttons lock. */
function PollCard({ title, sub, options }: { title: string; sub: string; options: { label: string; votes: number }[] }) {
  const [pick, setPick] = useState<number | null>(null);
  const voted = pick !== null;
  const total = options.reduce((n, o) => n + o.votes, 0) + (voted ? 1 : 0);
  return (
    <div className="box-border flex w-full max-w-[var(--chat-card,592px)] flex-col items-start gap-3 rounded-popover border border-borderDark bg-appBg p-3.5 shadow-xs">
      <div className="flex w-full flex-col gap-0.5">
        <span className="text-body leading-5 text-textPrimary">{title}</span>
        <span className="text-caption leading-4 text-textMuted">{voted ? `${total} votes · you voted` : sub}</span>
      </div>
      <div className="flex w-full flex-col gap-1.5">
        {options.map((o, j) => {
          const pct = Math.round(((o.votes + (pick === j ? 1 : 0)) / total) * 100);
          return (
            <button
              key={o.label}
              type="button"
              disabled={voted}
              onClick={() => setPick(j)}
              className={`relative flex w-full flex-row items-center justify-between gap-3 overflow-hidden rounded-md border px-3 py-2 text-left transition-colors ${
                pick === j ? "border-textMuted" : voted ? "border-borderDark" : "border-borderDark hover:bg-panelBg"
              }`}
            >
              <span className="absolute inset-y-0 left-0 bg-panelBg transition-[width] duration-500 ease-out" style={{ width: voted ? `${pct}%` : "0px" }} />
              <span className="relative text-label leading-5 text-textPrimary">{o.label}</span>
              {voted && (
                <span className={`relative text-caption leading-5 tabular-nums ${pick === j ? "text-textPrimary" : "text-textMuted"}`}>
                  {pick === j ? `✓ ${pct}%` : `${pct}%`}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Generated file with Share and Download (contract summary, quarterly report). */
export function FileCard({ name, text }: { name: string; text: string }) {
  return (
    <div className="box-border flex w-full max-w-[var(--chat-card,592px)] flex-col items-start gap-3 rounded-popover border border-borderDark bg-appBg p-3.5 shadow-xs">
      <div className="flex w-full flex-row items-start gap-3">
        <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-chip bg-amber-500">
          <FileText className="size-3.5 stroke-2 text-white" />
        </div>
        <div className="flex min-w-0 grow flex-col gap-2.5">
          <span className="w-full truncate text-body leading-5 text-textPrimary">{name}</span>
          <p className="text-caption leading-5 text-textMuted">{text}</p>
        </div>
      </div>
      <div className="mt-1 flex w-full flex-row items-center justify-end gap-2">
        <button type="button" className="box-border flex flex-row items-center gap-2 rounded-md border border-borderDark bg-appBg px-2.5 py-1.5 shadow-xs transition-colors hover:bg-kbdBg">
          <Share2 className="size-3.5 text-textSecondary" />
          <span className="text-caption leading-none text-textPrimary">Share</span>
        </button>
        <button type="button" className="box-border flex flex-row items-center gap-2 rounded-md bg-brand px-2.5 py-1.5 shadow-xs transition-opacity hover:opacity-90">
          <Download className="size-3.5 text-brandFg" />
          <span className="text-caption leading-none text-brandFg">Download</span>
        </button>
      </div>
    </div>
  );
}
