// Shared logic for a ticket made in the New ticket wizard: Rune's first read of it,
// the plan's reply and fix targets in business hours, and the hand-off to its page.

import { CONTRACTS } from "@/data/contracts";
import { PEOPLE } from "@/data/network";
import type { Ticket } from "@/data/helpdesk-types";

export const NEW_TICKET_ID = "TK-1161";
export const NEW_TICKET_KEY = "poneglyph:new-ticket";
/**
 * The sample data is written as of Oct 27, so a new ticket is made on Oct 27 at the
 * current time of day (UTC, as the reference demo does).
 */
export function createdNow(): [number, number] {
  const now = new Date();
  return [now.getUTCHours(), now.getUTCMinutes()];
}
export const createdDate = ([h, m]: [number, number]) => new Date(2026, 9, 27, h, m);

export type NewTicket = {
  customer: string;
  customerId: string;
  mesh: number | null;
  askerId: string;
  subject: string;
  need: string;
  channel: string;
  queue: string;
  priority: string;
  assignee: string;
  tag?: string;
  /** Hour and minute it was made, on Oct 27. */
  created: [number, number];
};

export type Suggestion = { queue: string; priority: string; why: string; tag?: string };

const has = (s: string, words: string[]) => words.some((w) => s.includes(w));

/** Rune's read of a new ticket: which queue, how urgent, and a topic tag. */
export function suggest(subject: string, need: string): Suggestion {
  const s = `${subject} ${need}`.toLowerCase();
  const queue = has(s, ["invoice", "billing", "pay", "charge", "refund", "receipt", "price"])
    ? "Billing"
    : has(s, ["integration", "import", "export", "api", "webhook", "sync", "csv"])
      ? "Technical"
      : "Support";
  const broken = has(s, ["can't", "cannot", "failed", "fails", "stopped", "not working", "broken", "error", "down", "not arriving"]);
  const howTo = !broken && has(s, ["how do i", "how to", "question", "?"]);
  const priority = broken ? "High" : howTo ? "Low" : "Normal";
  const reads = `reads like a ${queue.toLowerCase()} question`;
  const why = broken ? `Something has stopped working; ${reads}` : howTo ? `A how-to question; ${reads}` : reads[0].toUpperCase() + reads.slice(1);
  const TAGS: [string[], string][] = [
    [["import"], "Import"],
    [["export"], "Export"],
    [["sign in", "sign-in", "password", "log in", "two-factor"], "Sign-in"],
    [["invoice"], "Invoice"],
    [["pay"], "Payment"],
    [["integration"], "Integrations"],
    [["webhook"], "Webhooks"],
    [["api"], "API"],
    [["slow"], "Performance"],
    [["dashboard"], "Dashboard"],
    [["seat"], "Seats"],
  ];
  const tag = TAGS.find(([w]) => has(s, w))?.[1];
  return { queue, priority, why, tag };
}

/** First reply and fix targets per plan, in business hours (9 to 6, Monday to Friday). */
export const PLAN_TARGETS: Record<string, { reply: number; fix: number }> = {
  Enterprise: { reply: 1, fix: 8 },
  Scale: { reply: 4, fix: 24 },
  Growth: { reply: 8, fix: 40 },
  Starter: { reply: 24, fix: 72 },
};

const OPEN = 9;
const CLOSE = 18;

/** The moment a target of `hours` business hours from `start` falls due. */
export function businessDue(start: Date, hours: number): Date {
  const d = new Date(start);
  let left = hours * 60;
  while (left > 0) {
    const day = d.getDay();
    if (d.getHours() < OPEN) d.setHours(OPEN, 0, 0, 0);
    if (day === 0 || day === 6 || d.getHours() >= CLOSE) {
      d.setDate(d.getDate() + 1);
      d.setHours(OPEN, 0, 0, 0);
      continue;
    }
    const room = (CLOSE - d.getHours()) * 60 - d.getMinutes();
    const step = Math.min(room, left);
    d.setMinutes(d.getMinutes() + step);
    left -= step;
  }
  return d;
}

export const formatDue = (d: Date) =>
  `${d.toLocaleString("en-US", { month: "short" })} ${d.getDate()}, ${d.toLocaleString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}`;

/** Time left on a target set just now: hours under a day, then working days. */
export function timeLeft(hours: number) {
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  if (hours < 24) return `${Math.floor(hours)}h`;
  return `${Math.round(hours / (CLOSE - OPEN))}d`;
}

/** Each customer's plan, from its subscription contract. */
const PLAN = new Map(CONTRACTS.filter((c) => c.title.endsWith("plan subscription")).map((c) => [c.customer, c.title.split(" ")[0]]));
const TEAM_AVATAR: Record<string, number> = { "Jane Moore": 26, "Veronica Han": 17, "John Harry": 12, "Lily Sinh Katty": 19 };

/** The list row of a ticket made in the wizard: new, nobody has answered, updated now. */
export function newTicketRow(t: NewTicket): Ticket {
  const p = PEOPLE.find((x) => x.id === t.askerId);
  const targets = PLAN_TARGETS[PLAN.get(t.customer) ?? "Scale"] ?? PLAN_TARGETS.Scale;
  const assigned = t.assignee && t.assignee !== "Unassigned" ? t.assignee : null;
  return {
    id: NEW_TICKET_ID,
    priority: t.priority,
    subject: t.subject,
    customer: t.customer,
    mesh: t.mesh as Ticket["mesh"],
    requester: p?.name ?? "",
    reqAvatar: p?.avatar ?? null,
    status: "New",
    statusTitle: "Just arrived, nobody has answered yet",
    target: { text: `Reply in ${timeLeft(targets.reply)}`, tone: "muted", title: `Reply by ${formatDue(businessDue(createdDate(t.created), targets.reply))}` },
    assignee: assigned,
    assigneeAvatar: assigned ? (TEAM_AVATAR[assigned] ?? null) : null,
    queue: t.queue,
    updated: "now",
  };
}
