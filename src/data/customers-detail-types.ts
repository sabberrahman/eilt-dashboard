// Shapes of the per-customer record data in customers-detail.ts.

/** A colour family name ("green", "amber", …) or a text role ("muted", "secondary", "primary"). */
export type Tone = string | null;

export type Chip = { text: string; tone: Tone; title?: string | null; pill?: boolean };

export type OverviewCard = {
  key: string;
  label: string;
  value: string;
  tone: Tone;
  badge?: string;
  badgeTone?: Tone;
  spark?: boolean;
  desc: string;
};

export type Pipeline = {
  empty: string | null;
  won: { href: string; title: string | null; mesh: number; name: string; meta: string } | null;
  open: { href: string; plan: string; stage: string; tone: Tone; amount: string }[];
};

export type EmptyInfo = { meshes: number[]; title: string | null; text: string | null; button: string | null };

export type RecordCard = {
  href: string;
  title: string;
  chip: Chip | null;
  meta: string;
  amount: string | null;
  unit: string | null;
  foot: [string, Tone][] | null;
};

export type TicketMeta =
  | { kind: "text"; text: string }
  | { kind: "prio"; text: string; title: string; dot: Tone }
  | { kind: "sla"; text: string; title: string; tone: Tone }
  | { kind: "age"; text: string };

export type Ticket = { href: string; title: string; chip: Chip; meta: TicketMeta[]; dim: boolean };

export type Invoice = {
  id: string;
  href: string | null;
  contract: { id: string; href: string | null; title: string | null } | string | null;
  issued: string;
  due: string;
  late: string | null;
  amount: string;
  status: Chip | null;
};

export type Transaction = {
  id: string;
  date: string;
  invoice: string;
  method: { title: string | null; brand: string | null; text: string };
  amount: string;
  status: Chip | null;
};

export type Billing = {
  metrics: [string, string, Tone, string][];
  segments: [number, number, string | null][];
  buckets: [string, string][];
  ageLabel?: string;
  invHead: string | null;
  invLink?: string | null;
  invoices: Invoice[];
  txHead: string | null;
  tx: Transaction[];
};

export type ActivitySeg = ["b" | "m", string] | ["link", string, string | null];
export type Activity = {
  who: { av?: number; mesh?: number } | null;
  p: ActivitySeg[];
  time: [string, Tone];
  line: boolean;
  body: null | { task: { title: string; who: string; av: number | null; due: [string, Tone]; checked: boolean } } | { note: string };
};
export type ActivitySection = { label: string; tone: Tone; items: Activity[] };

export type EmailItem = {
  href: string;
  av: number | null;
  name: string;
  unread: boolean;
  when: string;
  clip: boolean;
  sent: string | null;
  dot: boolean;
  subject: string;
  preview: string;
};

export type TaskItem = {
  id: string;
  title: string;
  done: boolean;
  link: { href: string | null; title: string | null; icon: string | null; mesh: number | null; text: string } | null;
  due: [string, Tone] | null;
  av: number | null;
  who: string | null;
};

export type DocItem = { icon: string | null; tone: Tone; name: string; meta: string; star: boolean };

export type BoardShape =
  | { t: "rect"; x: number; y: number; w: number; h: number; rx: number; fill: string; stroke?: string; op?: number }
  | { t: "text"; x: number; y: number; size: number; weight?: number; fill: string; lines: [number, string][]; anchor?: string }
  | { t: "path"; d: string; stroke?: string; fill?: string; w?: number }
  | { t: "ellipse"; cx: number; cy: number; rx: number; ry: number; fill: string; stroke?: string };
export type BoardItem = { href: string; title: string; when: string; av: number | null; owner: string | null; vb: string | null; shapes: BoardShape[] };

export type Person = {
  id: string;
  av: number | null;
  name: string;
  primary: boolean;
  email: string;
  title: string;
  rel: [string, Tone] | null;
  relText: string | null;
  phone: string;
};

export type Thread = { id: string | null; av: number | null; name: string; when: string; subject: string; preview: string; dot: boolean; unread: boolean };
export type NoteItem = { who: string | null; av: number | null; when: string | null; text: string };
export type FileTile = { title: string | null; mesh: number | null; av: number | null; video: boolean; dur: string | null };
export type FileRow = { icon: string | null; name: string; meta: string };

export type Bar = [month: string, amount: string, height: number, payments: string];
export type RevPoint = [month: string, value: string];
/** One range of the revenue line: month rows, the axis top value and the three tick labels (bottom to top). */
export type RevRange = { rows: RevPoint[]; max: number; ticks: [string, string, string] };

export type CustomerDetail = {
  id: number;
  name: string;
  mesh: number;
  sub: string;
  fields: [icon: string, label: string, value: string][];
  pipeline: Pipeline;
  custom: { industry: string; risk: string; health: string | null };
  about: string[];
  counts: Record<string, number>;
  cards: OverviewCard[];
  pay: { bars: Bar[]; y: string[] } | null;
  rev: Record<"3M" | "6M" | "12M", RevRange> | null;
  contracts: { head: { title: string; sub: string | null } | null; items?: RecordCard[]; empty?: EmptyInfo };
  quotes: { head: { title: string; sub: string | null } | null; items?: RecordCard[]; empty?: EmptyInfo };
  billing: Billing;
  tickets: { head?: { title: string; sub: string | null } | null; items?: Ticket[]; empty?: EmptyInfo };
  activities: ActivitySection[];
  emails: { head: { title: string; sub: string | null } | null; items?: EmailItem[]; empty?: EmptyInfo };
  tasks: { head: { title: string; sub: string | null } | null; showDone: string | null; items: TaskItem[]; all?: TaskItem[]; empty?: EmptyInfo };
  documents: { head: { title: string; sub: string | null } | null; items: DocItem[] };
  boards: { head?: { title: string; sub: string | null } | null; items?: BoardItem[]; empty?: EmptyInfo };
  members: { people: Person[]; network: string | null };
  settings: { name: string | null; about: string | null; count: string | null; switches: boolean[]; deliver: string | null };
  messages: { counts: string[]; threads: Thread[]; empty: EmptyInfo | null };
  notes: { items: NoteItem[]; empty: EmptyInfo | null } | null;
  files: { counts: [string, string][]; tiles: FileTile[]; others: FileRow[]; empty: EmptyInfo | null } | null;
};
