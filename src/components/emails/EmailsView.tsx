"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  Archive, Building2, Check, Mail, MailOpen, Search, Sparkles, SquarePen, Trash2, Undo2, UserPlus,
} from "lucide-react";
import { Send } from "./icons";
import { TopBar } from "@/components/shell/TopBar";
import { SelectionAction, SelectionBar, SelectionDivider, cn } from "@/components/ui";
import type { Mesh } from "@/components/ui/entity";
import { EMAILS, type Email, type Folder } from "@/data/emails";
import { AccountFooter, EmailRow, GroupHeader, NoMatch } from "./EmailList";
import { EmptyArt } from "./EmptyArt";
import { DraftPane, ReadingPane } from "./ReadingPane";
import { ComposeDialog, type ComposeSeed } from "./ComposeDialog";
import { FiltersButton, NO_FILTERS, activeFilters, type MailFilters } from "./Filters";
import { Drawer, toast as showToast } from "@/components/overlay";
import { TicketDialog } from "./TicketDialog";
import { recipientsOf, type ReplyMode } from "./ReplyComposer";

type Tab = Folder | "starred";
const TABS: { id: Tab; label: string }[] = [
  { id: "inbox", label: "Inbox" },
  { id: "starred", label: "Starred" },
  { id: "sent", label: "Sent" },
  { id: "drafts", label: "Drafts" },
  { id: "archive", label: "Archive" },
];

const SUGGESTIONS = [
  { id: "s1", kind: "person", title: "Marta Kowalska", line: "New contact at Pinnacle Software · Legal counsel", email: "marta.kowalska@summit.com", source: "Contract extension: two options for 2027" },
  { id: "s2", kind: "company", title: "Northpeak Labs", line: "New lead · Priya Raman · Head of Operations", email: "priya@northpeak.io", source: "Intro: Poneglyph for Northpeak Labs?" },
  { id: "s3", kind: "company", title: "Brightline Health", line: "New lead · Dev Anand", email: "dev@brightline.health", source: "Demo request from Brightline Health" },
] as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TODAY = new Date(2026, 9, 27);

/** Days between the newest message and "today" (Tue, Oct 27 2026). */
function ageDays(e: Email) {
  const last = e.messages?.[e.messages.length - 1]?.date ?? "";
  const m = last.match(/([A-Z][a-z]{2}) (\d+)/);
  if (!m) return 0;
  const d = new Date(2026, MONTHS.indexOf(m[1]), Number(m[2]));
  return Math.round((TODAY.getTime() - d.getTime()) / 86400000);
}

function clock() {
  return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function inTab(e: Email, tab: Tab) {
  return tab === "starred" ? !!e.starred && e.folder !== "drafts" : e.folder === tab;
}

function matches(e: Email, q: string, f: MailFilters) {
  const hay = (s?: string) => (s ?? "").toLowerCase();
  const all = [e.listName, e.subject, e.preview, e.companyChip?.name, e.people?.text, ...(e.messages ?? []).flatMap((m) => [m.from, m.email, m.body, m.to])]
    .map(hay)
    .join("\n");
  if (q && !q.toLowerCase().split(/\s+/).every((w) => all.includes(w))) return false;
  const msgs = e.messages ?? [];
  if (f.from && !msgs.some((m) => hay(m.from + " " + m.email).includes(f.from.toLowerCase()))) return false;
  if (f.to && !msgs.some((m) => hay(m.to).includes(f.to.toLowerCase())) && !hay(e.listName).includes(f.to.toLowerCase())) return false;
  if (f.domain && !msgs.some((m) => hay(m.email).endsWith(f.domain.toLowerCase().replace(/^@/, "")))) return false;
  if (f.date !== "any" && ageDays(e) > Number(f.date)) return false;
  if (f.customer && e.companyChip?.name !== f.customer && e.company?.name !== f.customer) return false;
  if (f.attachments && !e.attachment) return false;
  return true;
}

type ToastArgs = { icon: React.ComponentType<{ className?: string }>; text: string; undo?: () => void };

function toast({ icon: Icon, text, undo }: ToastArgs) {
  showToast({ icon: <Icon />, message: text, action: undo ? { label: "Undo", icon: <Undo2 />, onClick: undo } : undefined });
}

export function EmailsView() {
  const [emails, setEmails] = useState<Email[]>(EMAILS);
  const [tab, setTab] = useState<Tab>("inbox");
  const [selected, setSelected] = useState<string | null>("EM-001");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<MailFilters>(NO_FILTERS);
  const [compose, setCompose] = useState<{ seed: ComposeSeed; key: number; draftId?: string } | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>(SUGGESTIONS.map((s) => s.id));
  const [ticket, setTicket] = useState<Email | null>(null);
  const [tickets, setTickets] = useState<Record<string, string>>({});
  const [listW, setListW] = useState(440);
  const drag = useRef<{ x: number; w: number } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const patch = (id: string, p: Partial<Email>) => setEmails((all) => all.map((e) => (e.id === id ? { ...e, ...p } : e)));

  const filtering = query.trim() !== "" || activeFilters(filters) > 0;
  const list = useMemo(() => emails.filter((e) => inTab(e, tab) && (!filtering || matches(e, query.trim(), filters))), [emails, tab, query, filters, filtering]);
  const current = emails.find((e) => e.id === selected && inTab(e, tab)) ?? null;
  const customers = useMemo(() => {
    const seen = new Map<string, Mesh>();
    for (const e of emails) if (e.company && !seen.has(e.company.name)) seen.set(e.company.name, e.company.mesh);
    return [...seen].map(([name, mesh]) => ({ name, mesh })).sort((a, b) => a.name.localeCompare(b.name));
  }, [emails]);

  const count = (t: Tab) => {
    const items = emails.filter((e) => inTab(e, t));
    return t === "inbox" ? items.filter((e) => e.unread).length : items.length;
  };

  const open = (id: string) => {
    setSelected(id);
    patch(id, { unread: false });
  };

  const switchTab = (t: Tab) => {
    setTab(t);
    setChecked(new Set());
    const first = emails.find((e) => inTab(e, t) && (!filtering || matches(e, query.trim(), filters)));
    setSelected(first?.id ?? null);
  };

  /** Move the selection to the next email in the list before something leaves it. */
  const advance = (ids: string[]) => {
    if (!selected || !ids.includes(selected)) return;
    const i = list.findIndex((e) => e.id === selected);
    const next = list.slice(i + 1).find((e) => !ids.includes(e.id)) ?? list.slice(0, i).reverse().find((e) => !ids.includes(e.id));
    setSelected(next?.id ?? null);
  };

  // Like theirs: an email that opens by itself (on load, tab switch, after archiving)
  // counts as read once it has been on screen for about 3.5 seconds; a click reads it at once.
  useEffect(() => {
    if (!selected) return;
    const t = setTimeout(() => patch(selected, { unread: false }), 3500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const archive = (ids: string[]) => {
    const before = new Map(emails.filter((e) => ids.includes(e.id)).map((e) => [e.id, e.folder]));
    const restoring = ids.every((id) => before.get(id) === "archive");
    advance(ids);
    setEmails((all) => all.map((e) => (ids.includes(e.id) ? { ...e, folder: restoring ? "inbox" : "archive" } : e)));
    setChecked(new Set());
    toast({
      icon: Archive,
      text: restoring ? (ids.length > 1 ? `${ids.length} emails moved to Inbox` : "Moved to Inbox") : ids.length > 1 ? `${ids.length} emails archived` : "Email archived",
      undo: () => setEmails((all) => all.map((e) => (before.has(e.id) ? { ...e, folder: before.get(e.id)! } : e))),
    });
  };

  const remove = (ids: string[]) => {
    const gone = emails.filter((e) => ids.includes(e.id));
    advance(ids);
    setEmails((all) => all.filter((e) => !ids.includes(e.id)));
    setChecked(new Set());
    toast({
      icon: Trash2,
      text: ids.length > 1 ? `${ids.length} emails deleted` : "Email deleted",
      undo: () => setEmails((all) => EMAILS.map((o) => all.find((e) => e.id === o.id) ?? gone.find((g) => g.id === o.id)).filter((e): e is Email => !!e).concat(all.filter((e) => !EMAILS.some((o) => o.id === e.id)))),
    });
  };

  const markRead = (ids: string[], unread: boolean) => {
    setEmails((all) => all.map((e) => (ids.includes(e.id) ? { ...e, unread } : e)));
    setChecked(new Set());
  };

  const sendReply = (email: Email, body: string, mode: ReplyMode) => {
    const rec = recipientsOf(email);
    const who = mode === "replyAll" ? rec : rec.slice(0, 1);
    const time = clock();
    const msg = {
      from: "You",
      avatar: 3,
      email: "jane@locally.inc",
      to: `to ${who[0]?.name ?? ""}${who.length > 1 ? `, cc ${who.slice(1).map((r) => r.name).join(", ")}` : ""}`,
      date: `Tue, Oct 27, ${time}`,
      short: time,
      body,
    };
    setEmails((all) => {
      const e = all.find((x) => x.id === email.id)!;
      const next: Email = { ...e, messages: [...(e.messages ?? []), msg], count: (e.count ?? 1) + 1, time, group: "Today", preview: body.replace(/\s*\n+\s*/g, " ") };
      return [next, ...all.filter((x) => x.id !== email.id)];
    });
    toast({ icon: Send, text: `Email sent to ${who.map((r) => r.name).join(", ")}` });
  };

  // ⌘F focuses search; Esc clears the selection.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && checked.size) setChecked(new Set());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checked.size]);

  const checkedIds = [...checked];
  const live = SUGGESTIONS.filter((s) => suggestions.includes(s.id));

  return (
    <>
      <TopBar
        icon={<Mail className="size-4 shrink-0 text-textMuted" />}
        title="Emails"
        center={
          <div className="hidden min-w-40 flex-1 justify-center px-3 md:flex xl:pointer-events-none xl:absolute xl:inset-0 xl:items-center xl:px-0">
            <label className="flex h-control w-full max-w-[420px] min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-sidebarBg px-2 transition-colors focus-within:border-textMuted xl:pointer-events-auto xl:w-[min(420px,34%)]">
              <Search className="size-3.5 shrink-0 text-textMuted" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setQuery("")}
                placeholder="Search mail"
                aria-label="Search mail"
                className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
              />
              <span className="hidden shrink-0 items-center gap-0.5 sm:flex">
                <kbd className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">⌘</kbd>
                <kbd className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">F</kbd>
              </span>
            </label>
          </div>
        }
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <nav aria-label="Mail folders" className="box-border flex h-toolbar w-full shrink-0 items-center gap-4 border-b border-borderDark bg-appBg px-2">
          <div role="tablist" aria-label="Folders" className="flex min-w-0 items-center gap-2 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => switchTab(t.id)}
                className={cn(
                  "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors",
                  tab === t.id ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
                )}
              >
                <span className="text-label leading-5 whitespace-nowrap">{t.label}</span>
                <span className="text-caption text-textMuted tabular-nums">{count(t.id)}</span>
              </button>
            ))}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {live.length > 0 && (
              <button
                type="button"
                onClick={() => setDrawer(true)}
                className="flex h-control shrink-0 animate-fade-in items-center gap-1.5 rounded-md px-2 text-label whitespace-nowrap text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
              >
                <Sparkles className="size-4 text-violet-500" />
                Suggested records
                <span className="text-caption text-textMuted tabular-nums">{live.length}</span>
              </button>
            )}
            <FiltersButton value={filters} onChange={setFilters} customers={customers} />
            <button
              type="button"
              onClick={() => setCompose({ seed: {}, key: Date.now() })}
              className="flex h-control shrink-0 items-center gap-1.5 rounded-md bg-brand px-2.5 text-label whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90"
            >
              <SquarePen className="size-3.5" />
              Email
            </button>
          </div>
        </nav>

        <div className="flex min-h-0 w-full flex-1 flex-row">
          <section aria-label={TABS.find((t) => t.id === tab)!.label} className="relative flex min-h-0 w-full flex-col border-borderDark md:shrink-0 md:border-r" style={{ width: listW }}>
            <div
              aria-hidden
              title="Drag to resize · double-click to reset"
              onDoubleClick={() => setListW(440)}
              onPointerDown={(e) => {
                drag.current = { x: e.clientX, w: listW };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => drag.current && setListW(Math.max(320, Math.min(720, drag.current.w + e.clientX - drag.current.x)))}
              onPointerUp={() => (drag.current = null)}
              className="group/edge absolute top-0 -right-1 z-20 flex h-full w-2 cursor-ew-resize justify-center"
            >
              <span className="h-full w-px transition-colors group-hover/edge:bg-textMuted/50" />
            </div>
            <div key={tab} className="min-h-0 flex-1 animate-fade overflow-y-auto pb-20">
              {list.length === 0 ? (
                filtering ? (
                  <NoMatch
                    onClear={() => {
                      setQuery("");
                      setFilters(NO_FILTERS);
                    }}
                  />
                ) : (
                  <div className="flex animate-fade-in flex-col items-center justify-center px-6 py-10 text-center whitespace-normal">
                    <EmptyArt />
                    <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">Nothing here</h2>
                    <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Emails you move here will show up in this list.</p>
                  </div>
                )
              ) : (
                list.map((e, i) => (
                  <Fragment key={e.id}>
                    <div className="contents">
                      {(i === 0 || list[i - 1].group !== e.group) && <GroupHeader>{e.group}</GroupHeader>}
                      <EmailRow
                        email={e}
                        selected={e.id === selected}
                        checked={checked.has(e.id)}
                        anyChecked={checked.size > 0}
                        archived={e.folder === "archive"}
                        onOpen={() => open(e.id)}
                        onCheck={(v) =>
                          setChecked((s) => {
                            const n = new Set(s);
                            if (v) n.add(e.id);
                            else n.delete(e.id);
                            return n;
                          })
                        }
                        onArchive={() => archive([e.id])}
                        onToggleRead={() => patch(e.id, { unread: !e.unread })}
                        onToggleStar={() => patch(e.id, { starred: !e.starred })}
                      />
                    </div>
                  </Fragment>
                ))
              )}
            </div>
            <AccountFooter />
            <SelectionBar count={checked.size} noun="email" onClear={() => setChecked(new Set())}>
              <SelectionAction icon={Archive} label="Archive" title="Archive" onClick={() => archive(checkedIds)} />
              <SelectionAction icon={MailOpen} label="Mark read" title="Mark read" onClick={() => markRead(checkedIds, false)} />
              <SelectionAction icon={Mail} ariaLabel="Mark unread" title="Mark unread" onClick={() => markRead(checkedIds, true)} />
              <SelectionDivider />
              <SelectionAction icon={Trash2} ariaLabel="Delete" title="Delete" danger onClick={() => remove(checkedIds)} />
            </SelectionBar>
          </section>

          <section aria-label="Email" className="flex min-h-0 min-w-0 flex-1 flex-col">
            {current?.draft ? (
              <DraftPane
                key={current.id}
                email={current}
                onDiscard={() => remove([current.id])}
                onContinue={() =>
                  setCompose({
                    key: Date.now(),
                    draftId: current.id,
                    seed: {
                      to: [{ name: current.draft!.to, email: current.draft!.to === "John Harry" ? "john.harry@summit.com" : "", avatar: current.avatar }],
                      subject: current.subject,
                      body: current.draft!.body,
                      company: current.companyChip,
                    },
                  })
                }
              />
            ) : current ? (
              <ReadingPane
                key={current.id}
                email={current}
                archived={current.folder === "archive"}
                onArchive={() => archive([current.id])}
                onToggleRead={() => patch(current.id, { unread: !current.unread })}
                onToggleStar={() => patch(current.id, { starred: !current.starred })}
                onDelete={() => remove([current.id])}
                ticketId={tickets[current.id]}
                onTicket={() => setTicket(current)}
                onForward={() => {
                  const m = current.messages?.[current.messages.length - 1];
                  setCompose({
                    key: Date.now(),
                    seed: {
                      subject: `Fwd: ${current.subject}`,
                      company: current.company,
                      forward: m && {
                        quote: `---------- Forwarded message ----------\nFrom: ${m.from === "You" ? "Jane Moore" : m.from} <${m.email}>\nSubject: ${current.subject}\n\n${m.body}`,
                        attachments: (current.messages ?? []).flatMap((x) => x.attachments ?? []).map((a) => ({ name: a.name, size: a.meta.replace(/^[A-Z]+ · /, "") })),
                      },
                    },
                  });
                }}
                onSend={(body, mode) => sendReply(current, body, mode)}
              />
            ) : (
              <div className="flex min-h-full flex-1 animate-fade-in flex-col items-center justify-center px-6 py-16 text-center whitespace-normal">
                <EmptyArt className="mb-8" />
                <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">Pick an email</h2>
                <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Choose an email on the left to read it, or write a new one.</p>
              </div>
            )}
          </section>
        </div>
      </div>

      <Drawer open={drawer} onOpenChange={setDrawer} label="Suggested records" icon={<Sparkles />} width={420} minWidth={360}>
        <div className="flex flex-col gap-3 p-4">
          <p className="text-label text-textMuted">Rune found these in your emails. Approve to add people as contacts and new companies as leads, or dismiss to hide them.</p>
          {live.map((s) => {
            const Icon = s.kind === "person" ? UserPlus : Building2;
            const drop = (msg?: string) => {
              setSuggestions((x) => x.filter((id) => id !== s.id));
              if (msg) toast({ icon: Check, text: msg });
            };
            return (
              <div key={s.id} className="flex animate-fade-in flex-col gap-3 rounded-lg border border-borderDark p-3.5">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-panelBg text-textSecondary">
                    <Icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-label font-medium text-textPrimary">{s.title}</span>
                    <span className="truncate text-caption text-textMuted">{s.line}</span>
                    <span className="truncate text-caption text-textMuted">{s.email}</span>
                    <span className="truncate text-caption text-textMuted">Found in “{s.source}”</span>
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => drop(s.kind === "person" ? `${s.title} added as a contact` : `${s.title} added as a lead`)}
                    className="flex h-control items-center gap-1.5 rounded-md bg-brand px-3 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
                  >
                    <Check className="size-3.5" />
                    {s.kind === "person" ? "Approve" : "Add as lead"}
                  </button>
                  <button type="button" onClick={() => drop()} className="flex h-control items-center rounded-md px-3 text-label text-textSecondary transition-colors hover:bg-panelBg">
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Drawer>

      {compose && (
        <ComposeDialog
          key={compose.key}
          seed={compose.seed}
          onDiscard={() => {
            if (compose.draftId) remove([compose.draftId]);
            setCompose(null);
          }}
          onClose={(d) => {
            setCompose(null);
            if (!d.to.length && !d.subject.trim() && !d.body.trim()) return;
            const time = clock();
            const row: Email = {
              id: compose.draftId ?? `EM-D${Date.now()}`,
              folder: "drafts",
              group: "Today",
              listName: `Draft to ${d.to.map((p) => p.name).join(", ") || "(no recipient)"}`,
              avatar: d.to[0]?.avatar ?? 3,
              time,
              subject: d.subject || "(no subject)",
              preview: d.body.replace(/\s*\n+\s*/g, " "),
              companyChip: compose.seed.company,
              draft: { badge: `Draft · ${time}`, to: d.to.map((p) => p.name).join(", "), body: d.body },
            };
            setEmails((all) => [row, ...all.filter((e) => e.id !== row.id)]);
            toast({ icon: MailOpen, text: "Saved to Drafts" });
          }}
          onSend={(to, subject, body) => {
            const time = clock();
            const names = to.map((p) => p.name).join(", ");
            const row: Email = {
              id: `EM-S${Date.now()}`,
              folder: "sent",
              group: "Today",
              listName: `To ${names}`,
              avatar: to[0]?.avatar ?? 3,
              time,
              subject: subject || "(no subject)",
              preview: body.replace(/\s*\n+\s*/g, " "),
              companyChip: compose.seed.company,
              company: compose.seed.company && emails.find((e) => e.company?.name === compose.seed.company?.name)?.company,
              people: { avatars: [...to.map((p) => p.avatar ?? 1), 3], text: `${names}, You` },
              messages: [{ from: "You", avatar: 3, email: "jane@locally.inc", to: `to ${names}`, date: `Tue, Oct 27, ${time}`, short: time, body }],
            };
            setEmails((all) => [row, ...all.filter((e) => e.id !== compose.draftId)]);
            setCompose(null);
            toast({ icon: Send, text: `Email sent to ${names}` });
          }}
        />
      )}

      {ticket && <TicketDialog email={ticket} onClose={() => setTicket(null)} onCreated={(id) => setTickets((t) => ({ ...t, [ticket.id]: id }))} />}
    </>
  );
}
