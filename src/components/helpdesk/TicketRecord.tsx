"use client";

// Ticket page: record header, side panel (title, actions, targets, ticket, customer, requester,
// other tickets) and the conversation with its composer.
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleDot, Clock, Ellipsis, Flame, LifeBuoy, MessageSquarePlus, Pause, Plus, RotateCcw, Undo2, X, type LucideIcon } from "lucide-react";
import { toast } from "@/components/overlay";
import { RecordHeader } from "@/components/network/RecordHeader";
import { iconFor } from "@/components/network/icons";
import { StrengthPill } from "@/components/network/PersonParts";
import { PropertyRow } from "@/components/ui/detail";
import { cn } from "@/components/ui/cn";
import type { AsideGroup, AsideRow, AsideValue, ThreadItem, TicketDetail } from "@/data/helpdesk-types";
import { TICKET_WORKFLOWS } from "@/data/helpdesk-menus";
import { TicketStatus, avatarStyle } from "./TicketParts";
import { Composer, SurveyStars, Thread, TicketSummary, Triage } from "./TicketThread";
import { TicketMenu } from "./TicketMenu";
import { TicketField } from "./TicketField";
import { createdDate, createdNow, formatDue } from "./newTicket";

const ghost =
  "flex h-control shrink-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg";

const ACTION: Record<string, { icon: typeof Clock; label?: string }> = {
  Pending: { icon: Clock, label: "Set to pending" },
  Escalate: { icon: Flame, label: "Escalate" },
};

function Value({ v }: { v: AsideValue }) {
  switch (v.kind) {
    case "target":
      return (
        <span className="flex min-w-0 flex-col">
          <span className={cn("tabular-nums transition-colors duration-(--motion-base)", v.tone)}>{v.text}</span>
          <span className="text-caption text-textMuted tabular-nums">{v.due}</span>
        </span>
      );
    case "tags":
      return (
        <span className="flex flex-wrap items-center gap-1">
          {v.tags.map((t) => (
            <span key={t} className="group flex h-6 animate-fade-in items-center gap-1 rounded-full border border-borderDark pr-1 pl-2 text-caption text-textSecondary">
              {t}
              <button type="button" aria-label={`Remove ${t}`} className="flex size-4 items-center justify-center rounded-full text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
                <X className="size-3" />
              </button>
            </span>
          ))}
          <button type="button" aria-label="Add a tag" className="flex size-6 items-center justify-center rounded-full border border-dashed border-borderDark text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
            <Plus className="size-3" />
          </button>
        </span>
      );
    case "company":
      return (
        <Link href={v.href} className="min-w-0 hover:underline">
          <span className="flex min-w-0 items-center gap-2">
            <span className={cn("size-4 shrink-0 rounded-chip", v.mesh ? `mesh-g${v.mesh}` : "bg-panelBg")} />
            <span className="truncate text-label text-textPrimary">{v.text}</span>
          </span>
        </Link>
      );
    case "link2":
      return (
        <Link href={v.href} className="flex min-w-0 flex-col underline-offset-2 hover:underline">
          <span className="truncate">{v.text}</span>
          <span className={cn(v.subTruncate ? "truncate text-caption text-textMuted" : "text-caption text-textMuted tabular-nums")}>{v.sub}</span>
        </Link>
      );
    case "link":
      return (
        <Link href={v.href} className={v.className}>
          {v.className.includes("flex-col") ? <span className="tabular-nums">{v.text}</span> : v.text}
        </Link>
      );
    case "person":
      return (
        <span className="flex min-w-0 items-center gap-2">
          <span className="size-4 shrink-0 rounded-full" style={avatarStyle(v.avatar)} />
          <span className="truncate">{v.text}</span>
        </span>
      );
    case "rating":
      return (
        <span className="flex min-w-0 flex-col">
          <span className="tabular-nums">{v.text}</span>
          {v.quote && <span className="text-caption text-textMuted">{v.quote}</span>}
        </span>
      );
    case "survey":
      return <SurveyStars prompt={v.text} />;
    case "rel":
      return (
        <span className="flex min-w-0 flex-col items-start gap-0.5">
          <StrengthPill strength={v.strength} />
          <span className="line-clamp-2 text-caption text-textMuted">{v.why}</span>
        </span>
      );
    default:
      return v.kind === "text" && v.className ? <span className={v.className}>{v.text}</span> : <>{v.text}</>;
  }
}

const NEXT_PRIORITY: Record<string, string> = { Low: "Normal", Normal: "High", High: "Urgent", Urgent: "Urgent" };
const fieldText = (d: TicketDetail, label: string) => {
  for (const g of d.groups) for (const r of g.rows) if (r.label === label && r.value.kind === "field") return r.value.text;
  return "";
};

/** Toast wording per status: "TK-1160 solved" is theirs; the rest follow it. */
const STATUS_TOAST: Record<string, [string, LucideIcon]> = {
  Solved: ["solved", CircleCheck],
  Closed: ["closed", CircleCheck],
  Pending: ["set to pending", Clock],
  "On hold": ["put on hold", Pause],
  Open: ["reopened", RotateCcw],
};

export function TicketRecord({ id, d, prevId, nextId, basedOn }: { id: string; d: TicketDetail; prevId?: string; nextId?: string; basedOn?: string }) {
  const router = useRouter();
  const ChannelIcon = iconFor(d.channel.icon);
  const initialStatus = fieldText(d, "Status");
  const [status, setStatus] = useState(initialStatus);
  const [priority, setPriority] = useState(fieldText(d, "Priority"));
  const [added, setAdded] = useState<ThreadItem[]>([]);
  const [reply, setReply] = useState<string | null>(null);
  const closed = status === "Solved" || status === "Closed";
  const changed = status !== initialStatus;

  const log = (item: ThreadItem) => setAdded((a) => [...a, item]);
  // Anything added here happened now: on the demo's Oct 27, at the real clock time.
  const at = () => formatDue(createdDate(createdNow()));
  const unlog = (item: ThreadItem) => setAdded((a) => a.filter((x) => x !== item));
  // Each change says what happened in a toast, with Undo that takes the change and its line back.
  const changeStatus = (next: string) => {
    if (next === status) return;
    const prev = status;
    const item: ThreadItem = { kind: "event", icon: "arrow-right-left", text: `Jane Moore changed the status: ${status} → ${next}`, when: "now", at: at() };
    log(item);
    setStatus(next);
    const [verb, Icon] = STATUS_TOAST[next] ?? [`set to ${next.toLowerCase()}`, CircleDot];
    toast({ icon: <Icon />, message: `${id} ${verb}`, action: { label: "Undo", icon: <Undo2 />, onClick: () => { setStatus(prev); unlog(item); } } });
  };
  const changePriority = (next: string) => setPriority(next);
  const escalate = () => {
    const prev = priority;
    const next = NEXT_PRIORITY[priority] ?? priority;
    const item: ThreadItem = { kind: "event", icon: "flame", text: `Jane Moore escalated it: ${next} priority, Veronica Han notified`, when: "now", at: at() };
    log(item);
    setPriority(next);
    toast({ icon: <Flame />, message: `${id} escalated, Veronica Han notified`, action: { label: "Undo", icon: <Undo2 />, onClick: () => { setPriority(prev); unlog(item); } } });
  };
  const send = (text: string, note: boolean) => {
    log({ kind: "msg", avatar: 26, name: "Jane Moore", badges: [note ? "Internal note" : "Replied"], when: "now", at: at(), body: text, note, delay: 0 });
    if (!note) {
      setReply(text);
      toast({ icon: <MessageSquarePlus />, message: `Reply sent to ${d.requester.name}` });
    }
  };

  const buttons = closed ? ["Reopen"] : ["Solve", ...(status !== "Pending" ? ["Pending"] : []), ...(priority !== "Urgent" ? ["Escalate"] : [])];
  const target = !changed ? (d.target ?? (closed ? { text: "—", tone: "text-textMuted" } : undefined)) : closed ? { text: "—", tone: "text-textMuted" } : status === "Pending" ? { text: "Paused", tone: "text-textMuted", title: d.target?.title } : d.target;
  // Solving a ticket sends the customer a satisfaction survey, logged under the targets.
  const solvedHere = status === "Solved" && initialStatus !== "Solved" && initialStatus !== "Closed";
  const rowsOf = (g: AsideGroup): AsideRow[] =>
    solvedHere && g.head.startsWith("Targets") && !g.rows.some((r) => r.label === "Satisfaction")
      ? [...g.rows, { icon: "star", label: "Satisfaction", value: { kind: "survey", text: `Survey sent to ${d.requester.name.split(" ")[0]}. Log their answer:` } }]
      : g.rows;
  const resolution = (v: AsideValue): AsideValue =>
    v.kind !== "target" || !changed ? v : closed ? { ...v, text: "Met", tone: "text-textPrimary" } : status === "Pending" ? { ...v, text: "Paused while waiting", tone: "text-textPrimary" } : v;
  const summary = d.summary?.map((l, i) => {
    if (i === 1 && reply != null && l.startsWith("Jane replied:")) return `Jane replied: ${reply}${l.match(/ \(\d+ internal notes?\)$/)?.[0] ?? ""}`;
    if (i === d.summary!.length - 1 && changed && l.startsWith("Now: ")) {
      const rest = l.replace(/^Now: [a-z ]+?, /, "");
      return `Now: ${status.toLowerCase()}, ${closed ? rest.replace(/ \d+\w* (left|late)[^.]*\.$/, "").replace(/ Resolution is [^.]*\.$/, "") : rest}`;
    }
    return l;
  });
  const end = d.thread.length && d.thread[d.thread.length - 1].kind === "end" ? 1 : 0;
  const thread = [...d.thread.slice(0, d.thread.length - end), ...added, ...d.thread.slice(d.thread.length - end)];

  return (
    <>
      <RecordHeader
        noun="ticket"
        listHref="/helpdesk"
        listLabel="Helpdesk"
        icon={LifeBuoy}
        title={id}
        prevHref={prevId && `/helpdesk/${prevId}`}
        nextHref={nextId && `/helpdesk/${nextId}`}
        workflows={TICKET_WORKFLOWS}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <aside className="flex w-full shrink-0 flex-col border-b border-borderDark lg:w-[var(--aside-w,391px)] lg:overflow-y-auto lg:border-r lg:border-b-0">
          <div className="flex flex-col gap-5 border-b border-borderDark p-5 pb-6">
            <span className="flex size-[48px] shrink-0 items-center justify-center rounded-lg border border-borderDark bg-panelBg">
              <LifeBuoy className="size-5 text-textMuted" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-title leading-6 font-medium text-textPrimary">{d.subject}</h1>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label text-textMuted tabular-nums">
                {id}
                <span>·</span>
                <span className="flex items-center gap-1">
                  <ChannelIcon className="size-3.5" />
                  {d.channel.text}
                </span>
                <span>·</span>
                {d.created}
                {target && (
                  <>
                    <span>·</span>
                    <span title={target.title} className={cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap tabular-nums transition-colors duration-(--motion-base)", target.tone, "text-label")}>
                      {target.text}
                    </span>
                  </>
                )}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-2 text-label text-textSecondary">
              <span className="size-5 shrink-0 rounded-full" style={avatarStyle(d.requester.avatar)} />
              <span className="truncate">{d.requester.name}</span>
              <span className="text-textMuted">at</span>
              <span className="flex min-w-0 items-center gap-2">
                <span className={cn("size-4 shrink-0 rounded-chip", d.requester.mesh ? `mesh-g${d.requester.mesh}` : "bg-panelBg")} />
                <span className="truncate text-label text-textPrimary">{d.requester.company}</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {buttons.map((b) =>
                b === "Solve" || b === "Reopen" ? (
                  <button
                    key={b}
                    type="button"
                    onClick={() => changeStatus(b === "Solve" ? "Solved" : "Open")}
                    className="flex h-control shrink-0 items-center gap-1.5 rounded-md bg-brand px-2.5 text-label text-brandFg shadow-xs transition-opacity hover:opacity-90"
                  >
                    {b === "Solve" ? <CircleCheck className="size-3.5" /> : <RotateCcw className="size-3.5" />}
                    {b}
                  </button>
                ) : (
                  <ActionButton key={b} name={b} onClick={() => (b === "Pending" ? changeStatus("Pending") : escalate())} />
                ),
              )}
              <TicketMenu
                triggerClassName={cn(ghost.replace(" px-2.5", ""), "px-2")}
                icon={<Ellipsis className="size-4" />}
                canHold={!closed && status !== "On hold"}
                onHold={() => changeStatus("On hold")}
                onDelete={() => router.push("/helpdesk")}
              />
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="flex flex-col">
              {d.groups.map((g) => (
                <div key={g.head} className="flex flex-col gap-0.75 border-b border-borderDark px-3 py-4 last:border-b-0">
                  {g.count != null ? (
                    <span className="flex items-center px-2 pb-1 text-caption text-textMuted">
                      <span className="flex-1">{g.head}</span>
                      <span className="tabular-nums">{g.count}</span>
                    </span>
                  ) : (
                    <span className="px-2 pb-1 text-caption text-textMuted">{g.head}</span>
                  )}
                  {rowsOf(g).map((r) => (
                    <PropertyRow key={r.label} icon={iconFor(r.icon)} label={r.label}>
                      {r.value.kind === "field" ? (
                        r.label === "Status" ? (
                          <TicketField label="Status" v={r.value} value={status} onChange={changeStatus} />
                        ) : r.label === "Priority" ? (
                          <TicketField label="Priority" v={r.value} value={priority} onChange={changePriority} />
                        ) : (
                          <TicketField label={r.label} v={r.value} />
                        )
                      ) : (
                        <Value v={r.label === "Resolution" ? resolution(r.value) : r.value} />
                      )}
                    </PropertyRow>
                  ))}
                  {g.list && (
                    <ul className="flex flex-col">
                      {g.list.map((t) => (
                        <li key={t.href}>
                          <Link href={t.href} className="flex items-center gap-2 rounded-md p-2 transition-colors hover:bg-panelBg">
                            <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{t.title}</span>
                            <span className="shrink-0 text-caption text-textMuted tabular-nums">{t.when}</span>
                            <TicketStatus status={t.status} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
        <div className="relative hidden w-0 shrink-0 lg:block">
          <div
            role="separator"
            aria-label="Resize profile panel"
            className="absolute inset-y-0 -left-1 z-20 w-2 cursor-ew-resize transition-colors outline-none hover:bg-textMuted/20 focus-visible:bg-textMuted/20"
          />
        </div>
        <section className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
          <div className="flex min-h-0 flex-1 animate-fade flex-col">
            <div className="flex min-h-0 flex-1 flex-col lg:overflow-y-auto">
              <div className="mx-auto flex w-full max-w-[820px] flex-col">
                <div className="flex flex-col gap-3 px-5 pt-5 empty:hidden">
                  {d.triage && <Triage {...d.triage} />}
                  {summary && <TicketSummary lines={summary} />}
                </div>
                <Thread items={thread} />
              </div>
            </div>
            <Composer
              to={d.to}
              placeholder={d.placeholder}
              draft={draftFor(d)}
              basedOn={basedOn}
              onSend={send}
              onSendAndSet={(text, next) => {
                if (text) send(text, false);
                changeStatus(next);
              }}
            />
          </div>
        </section>
      </div>
    </>
  );
}

/** The Draft button's reply: greeting, the team's last answer, the invoice if there is one, sign-off. */
function draftFor(d: TicketDetail) {
  const first = d.requester.name.split(" ")[0];
  const last = [...d.thread].reverse().find((t) => t.kind === "msg" && !t.note && t.name === "Jane Moore");
  const body = last && last.kind === "msg" ? last.body : "Thanks for reaching out. I'm looking into this now and will get back to you as soon as I know more.";
  const rows = d.groups.flatMap((g) => g.rows);
  const inv = rows.find((r) => r.label === "Invoice")?.value;
  const owes = rows.find((r) => r.label === "Owes")?.value;
  const ref = inv?.kind === "link" && (owes?.kind === "link" || owes?.kind === "link2") ? `\n\nFor reference, this is about ${inv.text} for ${owes.text}.` : "";
  return `Hi ${first},\n\n${body}${ref}\n\nBest,\nJane`;
}

function ActionButton({ name, onClick }: { name: string; onClick: () => void }) {
  const a = ACTION[name] ?? { icon: Clock };
  const Icon = a.icon;
  return (
    <button type="button" aria-label={a.label} onClick={onClick} className={ghost}>
      <Icon className="size-3.5" />
      {name}
    </button>
  );
}
