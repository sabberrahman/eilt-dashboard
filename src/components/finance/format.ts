// Money and date helpers shared by the finance pages. Dates in the sample data read "Sep 1, 2026".
import { FIN_TODAY, type Invoice } from "@/data/finance-invoices";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Sep 1, 2026" → days since epoch (UTC), so comparisons and sums are exact. */
export function dayNum(s: string): number {
  const m = /^(\w{3}) (\d{1,2}), (\d{4})$/.exec(s);
  if (!m) return NaN;
  return Date.UTC(+m[3], MONTHS.indexOf(m[1]), +m[2]) / 86400000;
}

export function fmtDay(n: number): string {
  const d = new Date(n * 86400000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/** "2026-09-01" for date inputs. */
export function isoDay(n: number): string {
  return new Date(n * 86400000).toISOString().slice(0, 10);
}

export const TODAY = dayNum(FIN_TODAY);

/** $186,250 (whole dollars), −$424 for negatives. */
export function money(n: number): string {
  const s = `$${Math.abs(n).toLocaleString("en-US")}`;
  return n < 0 ? `−${s}` : s;
}

/** $420.00 */
export function money2(n: number): string {
  const s = `$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return n < 0 ? `−${s}` : s;
}

/** Every invoice is Net 30. */
export const NET_DAYS = 30;

export function dueDay(inv: Pick<Invoice, "issued">): number {
  return dayNum(inv.issued) + NET_DAYS;
}

export function daysLate(inv: Pick<Invoice, "issued">): number {
  return TODAY - dueDay(inv);
}

/** Due column text and tone: "26 days late" (red), "In 4 days" (amber) or the date. */
export function dueCell(inv: Invoice): { text: string; tone: "late" | "soon" | "plain" } {
  if (inv.status === "Overdue") return { text: `${daysLate(inv)} days late`, tone: "late" };
  if (inv.status === "Sent") {
    const n = dueDay(inv) - TODAY;
    return { text: n === 1 ? "Tomorrow" : `In ${n} days`, tone: "soon" };
  }
  return { text: fmtDay(dueDay(inv)), tone: "plain" };
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
