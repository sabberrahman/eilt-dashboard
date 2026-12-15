// Shapes of the contract detail sample data.
import type { TintTone } from "@/components/ui/badge";
import type { Action, DetailRow, IconName } from "./quotes-types";

export type TextTone = "red" | "amber" | "green" | "blue" | "secondary" | "muted";

export type OverviewCard =
  | { k: "metric"; w: number; w2: number; h: number; label: string; value: string; tone?: TextTone; chip: string; note: string }
  | {
      k: "bar";
      w: number;
      w2: number;
      h: number;
      label: string;
      total: string;
      segs: { grow: number; color: string }[];
      legend: { label: string; color: string; value: string }[];
    }
  | { k: "list"; w: number; w2: number; h: number; title: string; items: { a: string; b: string; right: string; btn?: boolean; tone?: TintTone }[]; empty?: string };

export type ActivityPart = { t: "p" | "m" | "a"; text: string; href?: string };
export type ActivityItem = {
  av?: number;
  mesh?: number;
  line?: boolean;
  parts: ActivityPart[];
  when: string;
  whenAmber?: boolean;
  task?: { title: string; who: string; whoAv?: number; due: string; tone?: TextTone };
};

export type TicketCard = {
  href: string;
  title: string;
  pill: { text: string; tone: TintTone; title: string };
  faded?: boolean;
  meta: { text: string; dot?: string; title?: string; tone?: TextTone; right?: boolean }[];
};

export type ContractDetail = {
  id: string;
  title: string;
  logo: { mesh: number; href: string; label: string };
  actions: Action[];
  rows: DetailRow[];
  terms: [string, string][];
  counts: Record<string, string>;
  overview: OverviewCard[];
  activities: { title: string; amber?: boolean; items: ActivityItem[] }[];
  lines: { head: { text: string }; rows: string[][]; foot: string[] };
  invoices: {
    head?: { text: string };
    rows: [string, string, string, string, { text: string; tone: string }][];
    empty?: { badge: string; text: string };
  };
  signers: {
    cards: {
      label: string;
      badge: { text: string; tone: TintTone };
      who: { a: boolean; href?: string; title?: string; av: number; text: string };
      lines: { text: string; href?: string }[];
    }[];
    people: { href: string; av: number; name: string; tag?: string; sub: string; strength?: { text: string; tone: string } }[];
    net?: string;
  };
  tickets: { head?: { text: string; muted?: string }; items: TicketCard[]; empty?: string };
  tasks: {
    head?: { text: string };
    items: { title: string; chip: { href: string; title: string; text: string }; due: string; av: number; who: string; done: boolean; dueTone: TextTone }[];
  };
  docs: { icon: IconName; name: string; meta: string }[];
};
