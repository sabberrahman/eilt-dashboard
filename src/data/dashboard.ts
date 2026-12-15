// Sample data for the Dashboard (route /home): card catalog, default dashboards, KPI and chart numbers.
// Copied from the reference demo; the rebrand pass replaces it later.

export type CardKind = "metric" | "chart" | "list";

export type CardDef = {
  id: string;
  title: string;
  desc: string;
  kind: CardKind;
  icon: string; // lucide icon name, resolved in the catalog drawer
  w: number;
  h: number;
};

// The Add card catalog, in the order their drawer lists it.
export const CARD_CATALOG: CardDef[] = [
  { id: "arr", title: "Annual recurring revenue", desc: "Yearly value of every live contract.", kind: "metric", icon: "repeat", w: 3, h: 2 },
  { id: "collected", title: "Collected this month", desc: "Payments received so far this month.", kind: "metric", icon: "hand-coins", w: 3, h: 2 },
  { id: "owed", title: "Owed to you", desc: "Everything invoiced and not yet paid.", kind: "metric", icon: "badge-dollar-sign", w: 3, h: 2 },
  { id: "renewing", title: "Renewing soon", desc: "Contracts inside your renewal window.", kind: "metric", icon: "calendar-clock", w: 3, h: 2 },
  { id: "overdue-total", title: "Overdue", desc: "Money past its due date.", kind: "metric", icon: "circle-alert", w: 3, h: 2 },
  { id: "tasks-due", title: "Tasks due", desc: "Open tasks due today or late.", kind: "metric", icon: "list-checks", w: 3, h: 2 },
  { id: "customers", title: "Customers", desc: "Accounts with a live contract.", kind: "metric", icon: "users", w: 3, h: 2 },
  { id: "ai-credits", title: "AI credits used", desc: "Credits used by agents this month.", kind: "metric", icon: "gauge", w: 3, h: 2 },
  { id: "pipeline-value", title: "Pipeline value", desc: "Yearly value of every open lead.", kind: "metric", icon: "target", w: 3, h: 2 },
  { id: "weighted-pipeline", title: "Weighted pipeline", desc: "Open leads × the chance each stage closes.", kind: "metric", icon: "scale", w: 3, h: 2 },
  { id: "win-rate", title: "Win rate", desc: "Won out of closed leads, last 90 days.", kind: "metric", icon: "percent", w: 3, h: 2 },
  { id: "new-leads", title: "New leads this month", desc: "Leads added since the 1st.", kind: "metric", icon: "user-plus", w: 3, h: 2 },
  { id: "open-quotes", title: "Open quotes", desc: "Sent quotes waiting for an answer.", kind: "metric", icon: "file-signature", w: 3, h: 2 },
  { id: "quote-acceptance", title: "Quote acceptance", desc: "Accepted out of answered quotes, last 90 days.", kind: "metric", icon: "file-check-2", w: 3, h: 2 },
  { id: "open-tickets", title: "Open tickets", desc: "Helpdesk tickets not solved yet.", kind: "metric", icon: "life-buoy", w: 3, h: 2 },
  { id: "sla-met", title: "Targets met", desc: "Reply and solve targets met, last 7 days.", kind: "metric", icon: "timer", w: 3, h: 2 },
  { id: "satisfaction", title: "Satisfaction", desc: "Ratings of 4 or 5, last 30 days.", kind: "metric", icon: "star", w: 3, h: 2 },

  { id: "first-reply-time", title: "First reply time", desc: "Median first reply in business hours, by week.", kind: "chart", icon: "chart-line", w: 6, h: 4 },
  { id: "tickets-by-channel", title: "Tickets by channel", desc: "Email, messages, forms and calls, last 30 days.", kind: "chart", icon: "chart-pie", w: 4, h: 4 },
  { id: "quotes-by-status", title: "Quotes by status", desc: "Every quote's latest version: waiting, accepted, drafts and the rest.", kind: "chart", icon: "chart-pie", w: 4, h: 4 },
  { id: "collections", title: "Collected per month", desc: "Payments minus refunds, last 12 months.", kind: "chart", icon: "chart-column", w: 8, h: 4 },
  { id: "receivables", title: "Receivables by age", desc: "What's owed, from current to 90+ days late.", kind: "chart", icon: "chart-no-axes-gantt", w: 6, h: 2 },
  { id: "revenue-trend", title: "Collected vs invoiced", desc: "Money in against money billed, over 3, 6 or 12 months.", kind: "chart", icon: "chart-spline", w: 8, h: 4 },
  { id: "plan-mix", title: "Collected by plan", desc: "Each month's payments split by the plan they paid for.", kind: "chart", icon: "chart-column-stacked", w: 6, h: 4 },
  { id: "pipeline-funnel", title: "Pipeline funnel", desc: "How many leads reached each stage, and how many carried on.", kind: "chart", icon: "funnel", w: 6, h: 4 },
  { id: "lead-sources", title: "Pipeline by source", desc: "Open pipeline value by where the leads came from.", kind: "chart", icon: "chart-pie", w: 6, h: 4 },
  { id: "status-mix", title: "Contracts by status", desc: "How many contracts sit in each stage.", kind: "chart", icon: "chart-pie", w: 4, h: 4 },
  { id: "revenue-by-plan", title: "Revenue by plan", desc: "Annual value of live contracts per plan.", kind: "chart", icon: "chart-column", w: 4, h: 4 },

  { id: "busiest-customers", title: "Busiest customers", desc: "Customers with the most tickets this month.", kind: "list", icon: "life-buoy", w: 4, h: 6 },
  { id: "quotes-expiring", title: "Quotes ending soon", desc: "Unanswered quotes that end in the next 7 days.", kind: "list", icon: "hourglass", w: 4, h: 6 },
  { id: "due-now", title: "Due now", desc: "Tasks due today or already late.", kind: "list", icon: "list-checks", w: 4, h: 4 },
  { id: "renewals", title: "Renewals coming up", desc: "Contracts ending in the next 90 days.", kind: "list", icon: "calendar-clock", w: 4, h: 6 },
  { id: "overdue-invoices", title: "Overdue invoices", desc: "Late invoices with a one-click reminder.", kind: "list", icon: "circle-alert", w: 4, h: 6 },
  { id: "activity", title: "Recent activity", desc: "The latest from your Inbox.", kind: "list", icon: "inbox", w: 4, h: 6 },
  { id: "top-customers", title: "Top customers", desc: "Biggest accounts by annual value.", kind: "list", icon: "trophy", w: 4, h: 6 },
  { id: "messages", title: "Latest messages", desc: "Newest customer conversations.", kind: "list", icon: "messages-square", w: 4, h: 6 },
  { id: "closing-soon", title: "Closing soon", desc: "Open leads expected to close in the next 30 days.", kind: "list", icon: "target", w: 4, h: 6 },
  { id: "upcoming-invoices", title: "Upcoming invoices", desc: "The next bill of each live contract, 45 days ahead.", kind: "list", icon: "receipt", w: 4, h: 6 },
  { id: "key-relationships", title: "Key relationships", desc: "Decision makers and champions you're closest to.", kind: "list", icon: "waypoints", w: 4, h: 6 },
  { id: "going-cold", title: "Relationships going cold", desc: "People you used to talk to who haven't heard from you lately.", kind: "list", icon: "snowflake", w: 4, h: 6 },
  { id: "workflow-runs", title: "Automations", desc: "Runs this week, time saved, failures, and what your workflows did recently.", kind: "list", icon: "workflow", w: 4, h: 4 },
];

export const CARD_BY_ID: Record<string, CardDef> = Object.fromEntries(CARD_CATALOG.map((c) => [c.id, c]));

export type Placed = { uid: string; card: string; w: number; h: number };
export type Dashboard = { id: string; name: string; cards: Placed[] };

const p = (uid: string, card: string, w: number, h: number): Placed => ({ uid, card, w, h });

export const DEFAULT_DASHBOARDS: Dashboard[] = [
  {
    id: "overview",
    name: "Overview",
    cards: [
      p("o1", "arr", 3, 2), p("o2", "collected", 3, 2), p("o3", "customers", 3, 2), p("o4", "owed", 3, 2),
      p("o10", "revenue-trend", 8, 4), p("o11", "status-mix", 4, 4),
      p("o12", "pipeline-funnel", 6, 4), p("o13", "lead-sources", 6, 4),
      p("o14", "plan-mix", 8, 4), p("o5", "collections", 4, 4),
      p("o15", "receivables", 12, 2),
      p("o7", "renewals", 4, 6), p("o8", "overdue-invoices", 4, 6), p("o9", "activity", 4, 6),
    ],
  },
  {
    id: "revenue",
    name: "Revenue",
    cards: [
      p("r1", "arr", 3, 2), p("r2", "collected", 3, 2), p("r3", "owed", 3, 2), p("r4", "overdue-total", 3, 2),
      p("r5", "revenue-trend", 8, 4), p("r6", "status-mix", 4, 4),
      p("r10", "plan-mix", 12, 4),
      p("r7", "receivables", 12, 2),
      p("r8", "top-customers", 6, 6), p("r9", "overdue-invoices", 6, 6),
    ],
  },
  {
    id: "renewals",
    name: "Renewals",
    cards: [
      p("n1", "renewing", 4, 2), p("n2", "customers", 4, 2), p("n3", "tasks-due", 4, 2),
      p("n4", "renewals", 6, 6), p("n5", "status-mix", 6, 6),
      p("n6", "due-now", 6, 4), p("n7", "workflow-runs", 6, 4),
    ],
  },
  {
    id: "pipeline",
    name: "Pipeline",
    cards: [
      p("p1", "pipeline-value", 3, 2), p("p2", "weighted-pipeline", 3, 2), p("p3", "win-rate", 3, 2), p("p4", "new-leads", 3, 2),
      p("p7", "pipeline-funnel", 6, 4), p("p8", "lead-sources", 6, 4),
      p("p5", "closing-soon", 6, 6), p("p6", "due-now", 6, 6),
      p("p9", "open-quotes", 6, 2), p("p10", "quote-acceptance", 6, 2),
      p("p11", "quotes-by-status", 6, 4), p("p12", "quotes-expiring", 6, 4),
    ],
  },
  {
    id: "support",
    name: "Support",
    cards: [
      p("s1", "open-tickets", 4, 2), p("s2", "sla-met", 4, 2), p("s3", "satisfaction", 4, 2),
      p("s4", "first-reply-time", 8, 4), p("s5", "tickets-by-channel", 4, 4),
      p("s6", "busiest-customers", 6, 6), p("s7", "tasks-due", 6, 2), p("s8", "due-now", 6, 4),
    ],
  },
  {
    id: "relationships",
    name: "Relationships",
    cards: [
      p("l1", "key-relationships", 4, 6), p("l2", "going-cold", 4, 6), p("l3", "upcoming-invoices", 4, 6),
      p("l4", "overdue-invoices", 6, 6), p("l5", "receivables", 6, 2), p("l6", "owed", 3, 2), p("l7", "overdue-total", 3, 2),
    ],
  },
];

/* ── KPIs ─────────────────────────────────────────────────────── */

export type Kpi = {
  label: string;
  value: string;
  sub: string;
  subRed?: string; // red lead-in before `sub`
  href: string;
  spark?: number[]; // y values in a 72×24 box, x = 3 + 6i
  sparkLabel?: string;
};

export const KPIS: Record<string, Kpi> = {
  arr: {
    label: "Annual recurring revenue", value: "$3,215,520", sub: "51 live contracts", href: "/contracts",
    spark: [21, 20.7, 19.5, 17.2, 13.9, 13.7, 11.1, 10.5, 9.9, 5.5, 3, 3],
    sparkLabel: "Annual recurring revenue, last 12 months: from $1,006,800 to $3,215,520",
  },
  collected: {
    label: "Collected this month", value: "$14,540", sub: "$309,771 in Sep", href: "/transactions",
    spark: [17.5, 20, 3, 5.2, 6.1, 4.9, 7.3, 17.9, 16.6, 5.1, 4.6, 21],
    sparkLabel: "Collected this month, last 12 months: from $77,490 to $14,540",
  },
  customers: {
    label: "Customers", value: "51", sub: "with a live contract", href: "/customers",
    spark: [21, 20.1, 18.4, 17.5, 14.9, 14, 10.9, 10, 8.7, 5.2, 3, 3],
    sparkLabel: "Customers, last 12 months: from 10 to 51",
  },
  owed: { label: "Owed to you", value: "$186,250", subRed: "$81,120", sub: " overdue", href: "/balances" },
  "overdue-total": { label: "Overdue", value: "$81,120", sub: "17 invoices past due", href: "/balances" },
  renewing: { label: "Renewing in 60 days", value: "$427,920", sub: "8 contracts", href: "/contracts" },
  "tasks-due": { label: "Tasks due", value: "15", sub: "8 late · 7 today", href: "/tasks" },
  "ai-credits": { label: "AI credits used", value: "13,360", sub: "67% of 20,000 this month", href: "/settings/ai-usage" },
  "pipeline-value": { label: "Pipeline value", value: "$1,191,240", sub: "28 open leads", href: "/leads" },
  "weighted-pipeline": { label: "Weighted pipeline", value: "$362,922", sub: "Value × each stage's chance", href: "/leads" },
  "win-rate": { label: "Win rate", value: "60%", sub: "6 of 10 closed in 90 days", href: "/leads" },
  "new-leads": { label: "New leads this month", value: "16", sub: "4 open leads gone quiet", href: "/leads" },
  "open-quotes": { label: "Open quotes", value: "$329,384", sub: "12 waiting for an answer", href: "/quotes?tab=sent" },
  "quote-acceptance": { label: "Quote acceptance", value: "83%", sub: "Signed in 8 days on average", href: "/quotes?tab=accepted" },
  "open-tickets": { label: "Open tickets", value: "40", sub: "9 late · 3 unassigned", href: "/helpdesk" },
  "sla-met": { label: "Targets met", value: "61%", sub: "First reply in 2h, median", href: "/helpdesk?view=due" },
  satisfaction: { label: "Satisfaction", value: "82%", sub: "Rated 4 or 5 · 22 ratings in 30 days", href: "/helpdesk?view=solved" },
};

/* ── Charts ───────────────────────────────────────────────────── */

const MONTHS = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const LONG = ["November 2025", "December 2025", "January 2026", "February 2026", "March 2026", "April 2026", "May 2026", "June 2026", "July 2026", "August 2026", "September 2026", "October 2026"];

const COLLECTED = [77490, 32985, 339120, 298650, 283840, 305460, 262153, 70940, 93360, 300788, 309771, 14540];
const INVOICED = [77490, 33420, 339120, 302930, 279560, 305460, 262170, 83580, 98910, 352710, 349500, 119670];
const PAYMENTS = [7, 6, 9, 9, 14, 15, 20, 12, 16, 24, 19, 4];

export const MONTHLY = MONTHS.map((m, i) => ({
  month: m,
  long: LONG[i],
  collected: COLLECTED[i],
  invoiced: INVOICED[i],
  payments: PAYMENTS[i],
}));

// Collected by plan: Starter, Growth, Scale, Enterprise.
export const PLAN_SERIES = ["Starter", "Growth", "Scale", "Enterprise"];
export const PLAN_MIX: number[][] = [
  [0, 13410, 64080, 0],
  [0, 11025, 21960, 0],
  [180, 4980, 56760, 277200],
  [0, 14970, 64080, 219600],
  [620, 11460, 53960, 217800],
  [480, 10380, 72600, 222000],
  [283, 42150, 96120, 123600],
  [200, 13620, 57120, 0],
  [480, 17040, 75840, 0],
  [720, 63828, 80840, 155400],
  [440, 16513, 95178, 197640],
  [200, 2940, 11400, 0],
];

export type Slice = { label: string; value: number; display: string; share: string; color: string };

export const CONTRACT_STATUS: Slice[] = [
  { label: "Active", value: 43, display: "43", share: "66%", color: "var(--color-green-500)" },
  { label: "Expiring", value: 8, display: "8", share: "12%", color: "var(--color-amber-500)" },
  { label: "Awaiting signature", value: 11, display: "11", share: "17%", color: "var(--color-blue-500)" },
  { label: "Draft", value: 3, display: "3", share: "5%", color: "var(--color-textMuted)" },
  { label: "Ended", value: 0, display: "0", share: "0%", color: "var(--color-textSubtle)" },
];

export const LEAD_SOURCES: Slice[] = [
  { label: "Referral", value: 531.5, display: "$531.5K", share: "45%", color: "var(--series-1)" },
  { label: "Event", value: 409, display: "$409K", share: "34%", color: "var(--series-2)" },
  { label: "Website form", value: 131.3, display: "$131.3K", share: "11%", color: "var(--series-3)" },
  { label: "Other", value: 119.5, display: "$119.5K", share: "10%", color: "var(--color-textMuted)" },
];

export const TICKET_CHANNELS: Slice[] = [
  { label: "Email", value: 33, display: "33", share: "46%", color: "var(--series-1)" },
  { label: "Message", value: 11, display: "11", share: "15%", color: "var(--series-2)" },
  { label: "Form", value: 15, display: "15", share: "21%", color: "var(--series-3)" },
  { label: "Phone", value: 13, display: "13", share: "18%", color: "var(--color-textMuted)" },
];

export const QUOTE_STATUS: Slice[] = [
  { label: "Waiting for an answer", value: 12, display: "12", share: "18%", color: "var(--series-1)" },
  { label: "Accepted", value: 45, display: "45", share: "68%", color: "var(--series-2)" },
  { label: "Drafts", value: 3, display: "3", share: "5%", color: "var(--series-3)" },
  { label: "Declined or expired", value: 6, display: "6", share: "9%", color: "var(--color-textMuted)" },
];

export const FUNNEL = [
  { stage: "New", count: 88, fromPrev: "–", ofNew: "100%" },
  { stage: "Qualified", count: 75, fromPrev: "85%", ofNew: "85%" },
  { stage: "Proposal", count: 63, fromPrev: "84%", ofNew: "72%" },
  { stage: "Negotiation", count: 56, fromPrev: "89%", ofNew: "64%" },
  { stage: "Won", count: 45, fromPrev: "80%", ofNew: "51%" },
];

export const RECEIVABLES = {
  total: "$186,250",
  buckets: [
    { short: "Current", long: "Current (not yet due)", value: 105130, amount: "$105,130", share: "56%", invoices: 16 },
    { short: "1–30 days", long: "1–30 days late", value: 12850, amount: "$12,850", share: "7%", invoices: 6 },
    { short: "31–60 days", long: "31–60 days late", value: 50080, amount: "$50,080", share: "27%", invoices: 5 },
    { short: "61–90 days", long: "61–90 days late", value: 5550, amount: "$5,550", share: "3%", invoices: 2 },
    { short: "90+ days", long: "Over 90 days late", value: 12640, amount: "$12,640", share: "7%", invoices: 4 },
  ],
};

export const FIRST_REPLY = [
  { week: "Aug 5", hours: 2.2 }, { week: "Aug 12", hours: 1.5 }, { week: "Aug 19", hours: 1.1 }, { week: "Aug 26", hours: 2.2 },
  { week: "Sep 2", hours: 1.9 }, { week: "Sep 9", hours: 1.4 }, { week: "Sep 16", hours: 2.1 }, { week: "Sep 23", hours: 1.5 },
  { week: "Sep 30", hours: 1.6 }, { week: "Oct 7", hours: 1.9 }, { week: "Oct 14", hours: 1.5 }, { week: "Oct 21", hours: 1.8 },
];

export const REVENUE_BY_PLAN = [
  { plan: "Starter", amount: "$8,640", width: 2 },
  { plan: "Growth", amount: "$444,960", width: 30.9516 },
  { plan: "Scale", amount: "$1,324,320", width: 92.1202 },
  { plan: "Enterprise", amount: "$1,437,600", width: 100 },
];

export const WORKFLOW_STATS = [
  { label: "Runs this week", value: "37" },
  { label: "Time saved", value: "3.5h" },
  { label: "Failed", value: "0" },
];

export const UPCOMING_SUMMARY = { count: 31, total: "$184,150" };
