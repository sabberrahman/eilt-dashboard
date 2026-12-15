// Types for the Helpdesk sample data.
import type { Mesh } from "@/components/ui/entity";
import type { Strength } from "./network-types";

export type TicketStatus = "New" | "Open" | "Pending" | "On hold" | "Solved" | "Closed";
export type Priority = "Urgent" | "High" | "Normal" | "Low";

export type Ticket = {
  id: string;
  priority: Priority | string;
  subject: string;
  customer: string;
  mesh: Mesh | null;
  requester: string;
  reqAvatar: number | null;
  status: TicketStatus | string;
  statusTitle: string;
  /** Reply / solve target: red when late, amber when close, muted otherwise; "none" is the "—" of closed tickets. */
  target: { text: string; tone: "red" | "amber" | "muted" | "none"; title?: string };
  assignee: string | null;
  assigneeAvatar: number | null;
  queue: string;
  updated: string;
};

export type ThreadItem =
  | { kind: "msg"; avatar: number | null; name: string; badges: string[]; when: string; body: string; note: boolean; delay: number; at?: string }
  | { kind: "event"; icon: string; text: string; when: string; at?: string }
  /** The customer's rating, a pill centred under the thread. */
  | { kind: "rated"; text: string; quote?: string }
  | { kind: "end" };

/** A value in the ticket side panel, by how it is drawn. */
export type AsideValue =
  | { kind: "target"; text: string; due: string; tone: string }
  | { kind: "field"; text: string; dot?: string; avatar?: number | null }
  | { kind: "tags"; tags: string[] }
  | { kind: "company"; text: string; href: string; mesh: number | null }
  | { kind: "link2"; text: string; sub: string; href: string; subTruncate?: boolean }
  | { kind: "link"; text: string; href: string; className: string }
  | { kind: "person"; text: string; avatar: number | null }
  | { kind: "rel"; strength: Strength; why: string }
  | { kind: "rating"; text: string; quote?: string }
  | { kind: "survey"; text: string }
  | { kind: "text"; text: string; className?: string };

export type AsideRow = { icon: string; label: string; value: AsideValue };
export type AsideGroup = {
  head: string;
  count?: string;
  rows: AsideRow[];
  list?: { href: string; title: string; when: string; status: string }[];
};

export type TicketDetail = {
  subject: string;
  channel: { text: string; icon: string };
  created: string;
  target?: { text: string; tone: string; title?: string };
  requester: { name: string; avatar: number | null; company: string; mesh: number | null };
  buttons: string[];
  groups: AsideGroup[];
  summary: string[] | null;
  thread: ThreadItem[];
  to: string;
  placeholder: string;
  /** Agent triage suggestion shown above the thread on new tickets. */
  triage?: { queue: string; priority: string; why: string; tag?: string };
};
