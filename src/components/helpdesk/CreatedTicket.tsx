"use client";

// The page of a ticket just made in the New ticket wizard. The wizard leaves what was entered
// in session storage; with nothing there it shows the sample the reference demo makes.
import { useEffect, useState } from "react";
import type { AsideGroup, TicketDetail } from "@/data/helpdesk-types";
import type { NewTicketCustomer } from "@/data/helpdesk-new";
import { PEOPLE } from "@/data/network";
import { TicketRecord } from "./TicketRecord";
import { PRIORITY_DOT } from "./TicketParts";
import { AGENTS } from "./HelpdeskFilter";
import { NEW_TICKET_ID, NEW_TICKET_KEY, PLAN_TARGETS, businessDue, createdDate, createdNow, formatDue, timeLeft, suggest, type NewTicket } from "./newTicket";

const SAMPLE: Omit<NewTicket, "created"> = {
  customer: "Global Dynamics Corp",
  customerId: "0",
  mesh: 3,
  askerId: "ct-0-1",
  subject: "Import failed",
  need: "The CSV import stops at row 200.",
  channel: "Phone",
  queue: "Technical",
  priority: "High",
  assignee: "Unassigned",
  tag: "Import",
};

const CHANNEL_ICON: Record<string, string> = { Phone: "phone", Email: "mail", Message: "message-square-more", Form: "square-pen" };

function build(t: NewTicket, c: NewTicketCustomer | undefined): TicketDetail {
  const p = PEOPLE.find((x) => x.id === t.askerId);
  const name = p?.name ?? "";
  const plan = c?.plan ?? "Scale";
  const targets = PLAN_TARGETS[plan] ?? PLAN_TARGETS.Scale;
  const start = createdDate(t.created);
  const created = formatDue(start);
  const replyDue = formatDue(businessDue(start, targets.reply));
  const fixDue = formatDue(businessDue(start, targets.fix));
  const agent = AGENTS.find(([n]) => n === t.assignee);
  const why = suggest(t.subject, t.need);
  const groups: AsideGroup[] = [
    {
      head: `Targets · ${plan} plan`,
      rows: [
        { icon: "timer", label: "First reply", value: { kind: "target", text: `${timeLeft(targets.reply)} left`, due: `Due ${replyDue}`, tone: "text-textPrimary" } },
        { icon: "timer", label: "Resolution", value: { kind: "target", text: `${timeLeft(targets.fix)} left`, due: `Due ${fixDue}`, tone: "text-textPrimary" } },
      ],
    },
    {
      head: "Ticket",
      rows: [
        { icon: "circle-dot", label: "Status", value: { kind: "field", text: "New", dot: "bg-blue-500" } },
        { icon: "flag", label: "Priority", value: { kind: "field", text: t.priority, dot: PRIORITY_DOT[t.priority] } },
        { icon: "folder-input", label: "Queue", value: { kind: "field", text: t.queue } },
        { icon: "user-round", label: "Assignee", value: { kind: "field", text: t.assignee, avatar: agent?.[1] ?? null } },
        { icon: "hash", label: "ID", value: { kind: "text", text: NEW_TICKET_ID, className: "tabular-nums" } },
        { icon: CHANNEL_ICON[t.channel] ?? "phone", label: "Channel", value: { kind: "text", text: t.channel } },
        { icon: "calendar-clock", label: "Created", value: { kind: "text", text: created, className: "tabular-nums" } },
        { icon: "tag", label: "Tags", value: { kind: "tags", tags: [] } },
      ],
    },
    { head: "Customer", rows: c?.rows ?? [] },
    {
      head: "Requester",
      rows: p
        ? [
            { icon: "circle-user", label: "Person", value: { kind: "link2", text: name, sub: p.title, href: `/network/${p.id}`, subTruncate: true } },
            { icon: "at-sign", label: "Email", value: { kind: "text", text: p.email, className: "truncate" } },
            { icon: "star", label: "Relationship", value: { kind: "rel", strength: p.strength, why: p.why } },
          ]
        : [],
    },
    ...(c?.others ? [c.others] : []),
  ];
  return {
    subject: t.subject,
    channel: { text: t.channel, icon: CHANNEL_ICON[t.channel] ?? "phone" },
    created,
    target: { text: `Reply in ${timeLeft(targets.reply)}`, tone: "text-textMuted", title: `Reply by ${replyDue}` },
    requester: { name, avatar: p?.avatar ?? null, company: t.customer, mesh: t.mesh },
    buttons: t.priority === "Urgent" ? ["Solve", "Pending"] : ["Solve", "Pending", "Escalate"],
    groups,
    summary: null,
    thread: [{ kind: "msg", avatar: p?.avatar ?? null, name, badges: [], when: "now", at: created, body: t.need, note: false, delay: 0 }, { kind: "end" }],
    to: `To ${name} · ${p?.email ?? ""}`,
    placeholder: `Reply to ${name.split(" ")[0]}…`,
    triage: { queue: t.queue, priority: t.priority, why: why.why, tag: t.tag },
  };
}

export function CreatedTicket({ customers, nextId }: { customers: Record<string, NewTicketCustomer>; nextId?: string }) {
  const [t, setT] = useState<NewTicket | null>(null);
  useEffect(() => {
    let made: NewTicket = { ...SAMPLE, created: createdNow() };
    try {
      const raw = sessionStorage.getItem(NEW_TICKET_KEY);
      if (raw) made = JSON.parse(raw) as NewTicket;
    } catch {}
    setT(made);
  }, []);
  if (!t) return null;
  return <TicketRecord key={JSON.stringify(t)} id={NEW_TICKET_ID} d={build(t, customers[t.customer])} nextId={nextId} />;
}

