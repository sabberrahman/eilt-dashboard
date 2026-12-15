// Types for the Network sample data (people table, person records, map).
import type { Mesh } from "@/components/ui/entity";

export type Strength = "Strong" | "Good" | "Weak" | "Cold";

/** One team member who knows the person, with how many touches (null = owner, no touches). */
export type Known = { name: string; count: number | null };

export type NetPerson = {
  id: string;
  avatar: number;
  name: string;
  title: string;
  company: string;
  /** Company logo tile; null for prospects without one (drawn as a building icon). */
  mesh: Mesh | null;
  /** Customer or lead number the map focuses on (?map=N), and the company record link. */
  mapId: string;
  strength: Strength;
  why: string;
  last: string;
  next: string;
  known: Known[];
  tags: string[];
  owner: string;
  email: string;
  phone: string;
};

export type Field = { icon: string; label: string; text: string; href?: string; avatar?: number; muted?: boolean };

export type ScoreItem = { icon: string; text: string; delta: string };

export type WhoKnows = { avatar: number; name: string; count: string; closest?: boolean };

export type LinkChip = { href: string; title?: string; text: string; mesh?: Mesh; icon?: string };

export type LinkedRow = { icon: string; label: string; chips: LinkChip[]; role?: string };

export type Invoice = { href: string; title: string; due: string; amount: string; status: string; tone: "emerald" | "amber" | "red" | "sky" | "neutral" | "violet" };

export type TimelineItem = { href: string; icon: string; title: string; sub: string; when: string };

export type TimelineGroup = { h: string; items: TimelineItem[] };

export type PersonTicket = {
  id: string;
  title: string;
  status: string;
  statusTone: "blue" | "violet" | "amber" | "orange" | "green" | "neutral" | "red";
  statusTitle: string;
  requester: string;
  priority: string;
  priorityDot: string;
  target?: { text: string; tone: "red" | "amber" | "muted" | "primary"; title: string };
  when: string;
  faded?: boolean;
};

export type PersonDetail = {
  fields: Field[];
  score: { score: string; head: string; sub: string | null; items: ScoreItem[] };
  who: WhoKnows[];
  linked: LinkedRow[];
  invoices: Invoice[];
  /** Line above the invoice list ("2 unpaid · $6,840"), or the whole section when there are none. */
  invNote?: string;
  /** Link under the list when the customer has more invoices than shown. */
  invAll?: { text: string; href: string };
  timeline: TimelineGroup[];
  tickets: { head: string; headMuted: string; items: PersonTicket[] } | null;
};
