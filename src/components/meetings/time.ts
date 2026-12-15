// Date helpers for the meetings calendar. Dates are "yyyy-mm-dd" strings and
// times are minutes since midnight, so nothing depends on the viewer's timezone.

/** Their demo is frozen at Tue Oct 27 2026, 11:05 AM, whatever the real clock says. */
export const TODAY = "2026-10-27";
export const NOW_MIN = 11 * 60 + 5;
export const DAY_START = 7 * 60;
export const DAY_END = 20 * 60;
export const HOUR_PX = 64;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const parse = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day));
};
const fmt = (d: Date) => d.toISOString().slice(0, 10);

export const addDays = (d: string, n: number) => {
  const x = parse(d);
  x.setUTCDate(x.getUTCDate() + n);
  return fmt(x);
};
export const addMonths = (d: string, n: number) => {
  const x = parse(d);
  x.setUTCDate(1);
  x.setUTCMonth(x.getUTCMonth() + n);
  return fmt(x);
};
/** Monday of the week that holds d. */
export const weekStart = (d: string) => addDays(d, -((parse(d).getUTCDay() + 6) % 7));
export const monthStart = (d: string) => d.slice(0, 8) + "01";
export const sameMonth = (a: string, b: string) => a.slice(0, 7) === b.slice(0, 7);
export const dayNum = (d: string) => parse(d).getUTCDate();
export const weekday = (d: string) => DAYS[parse(d).getUTCDay()];
export const wd3 = (d: string) => weekday(d).slice(0, 3);
export const month = (d: string) => MONTHS[parse(d).getUTCMonth()];
export const mon3 = (d: string) => month(d).slice(0, 3);
export const year = (d: string) => parse(d).getUTCFullYear();
export const isWeekend = (d: string) => [0, 6].includes(parse(d).getUTCDay());

/** 42 days (6 rows) starting on the Monday on or before the 1st. */
export const monthGrid = (d: string) => {
  const s = weekStart(monthStart(d));
  return Array.from({ length: 42 }, (_, i) => addDays(s, i));
};

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const toHHMM = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** 9:30 AM */
export const clock = (min: number) => {
  const h = Math.floor(min / 60);
  return `${h % 12 || 12}:${String(min % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
/** 9:30am */
export const clockShort = (min: number) => clock(min).replace(" ", "").toLowerCase();
/** 8 AM */
export const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;

export const rangeLabel = (start: string) => {
  const end = addDays(start, 6);
  return sameMonth(start, end) ? `${month(start)} ${dayNum(start)} – ${dayNum(end)}, ${year(end)}` : `${month(start)} ${dayNum(start)} – ${month(end)} ${dayNum(end)}, ${year(end)}`;
};
/** Tue, Oct 27 */
export const shortDate = (d: string) => `${wd3(d)}, ${mon3(d)} ${dayNum(d)}`;
/** Tuesday, Oct 27 */
export const longDate = (d: string) => `${weekday(d)}, ${mon3(d)} ${dayNum(d)}`;
