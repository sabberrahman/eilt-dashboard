// Due-date wording, buckets, priority and ordering for the Tasks page.
import { TODAY, type Task } from "@/data/tasks";
import type { Priority } from "@/components/ui/badge";

export type Bucket = "overdue" | "today" | "week" | "later";

export const BUCKETS: { key: Bucket; section: string; column: string; dot: string }[] = [
  { key: "overdue", section: "Overdue", column: "Late", dot: "bg-red-500" },
  { key: "today", section: "Today", column: "Today", dot: "bg-amber-500" },
  { key: "week", section: "This week", column: "This week", dot: "bg-blue-500" },
  { key: "later", section: "Later", column: "Later", dot: "bg-textMuted/50" },
];

export function bucketOf(due: number): Bucket {
  if (due < 0) return "overdue";
  if (due === 0) return "today";
  if (due < 7) return "week";
  return "later";
}

/** Due offset a card gets when dropped into a column. */
export const DROP_DUE: Record<Bucket, number> = { overdue: -1, today: 0, week: 3, later: 14 };

export function priorityOf(due: number): Priority {
  const b = bucketOf(due);
  return b === "overdue" || b === "today" ? "high" : b === "week" ? "medium" : "low";
}

export function dateOf(due: number) {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + due);
  return d;
}

export function shortDate(due: number) {
  return dateOf(due).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function isoDate(due: number) {
  const d = dateOf(due);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function dueFromIso(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return 1;
  return Math.round((new Date(y, m - 1, d).getTime() - TODAY.getTime()) / 86400000);
}

export function dueText(t: Task) {
  if (t.done) return shortDate(t.due);
  const d = t.due;
  if (d < -1) return `${-d} days late`;
  if (d === -1) return "Yesterday";
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d < 7) return `In ${d} days`;
  return shortDate(d);
}

/** Colour of the due text. Cards keep later dates secondary; table rows mute them. */
export function dueTone(t: Task, where: "card" | "row") {
  if (t.done) return "text-textMuted";
  if (t.due < 0) return "text-red-600 dark:text-red-400";
  if (t.due === 0) return "text-amber-700 dark:text-amber-400";
  if (where === "row" && t.due >= 7) return "text-textMuted";
  return "text-textSecondary";
}

const num = (id: string) => Number(id.replace(/\D/g, ""));

/** Open lists: soonest first, then by id. */
export const byDue = (a: Task, b: Task) => a.due - b.due || num(a.id) - num(b.id);
/** Done list: latest first, then newest id. */
export const byDoneDate = (a: Task, b: Task) => b.due - a.due || num(b.id) - num(a.id);
/** Board columns: by id. */
export const byId = (a: Task, b: Task) => num(a.id) - num(b.id);

export type Status = "open" | "due" | "upcoming" | "done";

export function inStatus(t: Task, s: Status) {
  if (s === "done") return !!t.done;
  if (t.done) return false;
  if (s === "due") return t.due <= 0;
  if (s === "upcoming") return t.due > 0;
  return true;
}
