// Canned agent conversations for the Agents home, Quick Chat and previous chats.
// Text and numbers as the reference shows them; "Accordee" written as "Poneglyph".

/** "stripe" and "gmeet" are letter tiles for the app (the reference shows its logo). */
export type StepIcon = "database" | "search" | "mail" | "file" | "target" | "stripe" | "gmeet";

export type InvoiceRow = { id: string; customer: string; due: string; amount: string };
export type TicketRow = {
  id: string;
  title: string;
  customer: string;
  priority: "Urgent" | "High" | "Normal";
  late: string;
  by: string;
  status: "Open" | "New";
};
export type LeadRow = { id: string; name: string; mesh: 1 | 2 | 3 | 4 | 5 | 6; meta: string; stage: "Negotiation" | "Proposal"; quiet?: number };
export type EmailRow = { id: string; from: string; avatar: number; time: string; subject: string; preview: string; unread?: boolean; attachment?: boolean };

export type ChatCard =
  | { kind: "invoices"; rows: InvoiceRow[] }
  | { kind: "contact"; name: string; role: string; company: string; mesh: 1 | 2 | 3 | 4 | 5 | 6; avatar: number; href: string; strength?: "Strong" | "Good" }
  | { kind: "draft"; to: string; email: string; avatar: number; subject: string; body: string; company?: { name: string; mesh: 1 | 2 | 3 | 4 | 5 | 6 } }
  | { kind: "workflow"; name: string; meta: string; href: string }
  | { kind: "tickets"; count: string; rows: TicketRow[] }
  | { kind: "emails"; count: string; rows: EmailRow[] }
  | { kind: "leads"; count: string; rows: LeadRow[] }
  | { kind: "file"; name: string; text: string }
  | { kind: "choices"; title: string; sub: string; options: string[] }
  /** Team poll: options fill with their share of the votes once you vote. */
  | { kind: "poll"; title: string; sub: string; options: { label: string; votes: number }[] }
  /** Pick-one company tiles; `picked` gets the green check, the rest sit at 50% opacity. */
  | { kind: "companies"; options: { name: string; tile: string }[]; picked?: number };

export type ChatScript = {
  /** What the agent says it will do first ("query the invoices"). */
  verb: string;
  steps: { label: string; icon: StepIcon }[];
  tools: number;
  /** Answer text. `**x**` renders as medium weight. */
  answer: string;
  /** Text after "Putting it together: " in the Processing bubble. */
  put: string;
  cards: ChatCard[];
};

const OVERDUE_BODY =
  "Hi John,\n\nI hope you're well. A quick note that these invoices are now past due:\n\n• INV-00006: $420, due Jul 1, 2026 (118 days ago)\n• INV-00007: $420, due Oct 1, 2026 (26 days ago)\n\nThat's $840 in total. If payment is already on its way, thank you, and please ignore this. If anything's holding it up, just reply and we'll sort it out together.\n\nBest,\nJane Moore";

const REPORT_ANSWER = "The quarterly sales report for Acme Corp has been successfully generated and is available in PDF format.";

export const OVERDUE: ChatScript = {
  verb: "query the invoices",
  steps: [
    { label: "SQL query executed", icon: "database" },
    { label: "Checking what's still open", icon: "search" },
    { label: "Looked up customer records", icon: "search" },
    { label: "Searched workspace records", icon: "search" },
  ],
  tools: 3,
  put: "17 invoices are overdue, $81,120 in total, across 12 customers.",
  answer:
    "17 invoices are overdue, $81,120 in total, across 12 customers. Chase Summit Software Systems first: their oldest invoice is 118 days late. Summit Software Systems has 2 overdue invoices for $840. I've drafted a friendly reminder to John Harry, their Founder & CEO. Open it in the composer to check it; nothing is sent until you press Send.",
  cards: [
    {
      kind: "invoices",
      rows: [
        { id: "INV-00006", customer: "Summit Software Systems", due: "Due Jul 1, 2026", amount: "$420" },
        { id: "INV-00007", customer: "Summit Software Systems", due: "Due Oct 1, 2026", amount: "$420" },
      ],
    },
    { kind: "contact", name: "John Harry", role: "Founder & CEO", company: "Summit Software Systems", mesh: 3, avatar: 12, href: "/network" },
    {
      kind: "draft",
      to: "John Harry",
      email: "john.harry@summit.com",
      avatar: 12,
      subject: "Overdue invoices · $840",
      body: OVERDUE_BODY,
      company: { name: "Summit Software Systems", mesh: 3 },
    },
  ],
};

const WORKFLOW: ChatScript = {
  verb: "search the pipeline",
  steps: [
    { label: "Searched the pipeline", icon: "target" },
    { label: "Checking what's still open", icon: "search" },
    { label: "SQL query executed", icon: "database" },
  ],
  tools: 2,
  put: "i built “Pings #revenue when an Enterprise deal” as a draft.",
  answer:
    "I built “Pings #revenue when an Enterprise deal” as a draft. It starts when: contract is signed, then filter, inbox notification. Open it to check the blocks, try a test run on a real record, and publish when it looks right. Nothing runs until you do.",
  cards: [{ kind: "workflow", name: "Pings #revenue when an Enterprise deal", meta: "Draft · Contract is signed", href: "/workflows" }],
};

const HELPDESK: ChatScript = {
  verb: "build the report",
  steps: [
    { label: "Generated the report", icon: "file" },
    { label: "Checking what's still open", icon: "search" },
    { label: "Searched workspace records", icon: "search" },
  ],
  tools: 2,
  put: "there are **40 open tickets**.",
  answer: "There are **40 open tickets**. 9 are past their target, 3 are close to it and 5 are urgent. 3 have nobody on them yet.\n\nStart with these:",
  cards: [
    {
      kind: "tickets",
      count: "6 tickets",
      rows: [
        { id: "TK-1139", title: "API returns 429 too many requests", customer: "NexGen Solutions", priority: "Urgent", late: "Late 15h", by: "Solve by Oct 23, 2:10 PM", status: "Open" },
        { id: "TK-1155", title: "Two-factor codes not arriving", customer: "Straits Digital Labs", priority: "High", late: "Late 1h", by: "Reply by Oct 27, 10:00 AM", status: "New" },
        { id: "TK-1135", title: "Can't sign in after the password reset", customer: "Straits Digital Labs", priority: "High", late: "Late 19h", by: "Solve by Oct 23, 9:41 AM", status: "Open" },
        { id: "TK-1146", title: "Dashboard cards disappeared", customer: "Harbor Logistics", priority: "Normal", late: "Late 5h", by: "Solve by Oct 26, 3:33 PM", status: "Open" },
        { id: "TK-1141", title: "Need a W-9 and a vendor form", customer: "Dynamo Systems", priority: "Normal", late: "Late 9h", by: "Solve by Oct 26, 10:55 AM", status: "Open" },
        { id: "TK-1137", title: "Can we pay this invoice in two parts?", customer: "Hyperion Labs", priority: "Normal", late: "Late 2h", by: "Solve by Oct 27, 9:18 AM", status: "Open" },
      ],
    },
  ],
};

function renewal(q: string): ChatScript {
  return {
    verb: "search your mailbox",
    steps: [
      { label: "Searched your mailbox", icon: "mail" },
      { label: "Checking what's still open", icon: "search" },
      { label: "Searched contracts", icon: "search" },
    ],
    tools: 2,
    put: "here's a draft to John Harry.",
    answer: "Here's a draft to John Harry. Open it in the composer to check the details and add anything I missed; I won't send it for you.",
    cards: [
      {
        kind: "draft",
        to: "John Harry",
        email: "john.harry@summit.com",
        avatar: 12,
        subject: q,
        body: `Hi John,\n\nI wanted to follow up about ${q}. Do you have 20 minutes this week to go through it together?\n\nBest,\nJane Moore`,
      },
    ],
  };
}

const CONTRACT: ChatScript = {
  verb: "search the contracts",
  steps: [
    { label: "Searched contracts", icon: "search" },
    { label: "Checking what's still open", icon: "search" },
    { label: "Generated the report", icon: "file" },
  ],
  tools: 2,
  put: "scale plan subscription (CT-1001) with Global Dynamics Corp is active: 99 seats on the Scale plan, worth $47,520 a year, billed quarterly.",
  answer:
    "Scale plan subscription (CT-1001) with Global Dynamics Corp is active: 99 seats on the Scale plan, worth $47,520 a year, billed quarterly. It runs Mar 1, 2026 to Mar 1, 2028 (24 months) and renews automatically at list price +5%. 3 invoices have been issued; all are paid. Nothing needs attention right now.",
  cards: [
    {
      kind: "file",
      name: "CT-1001 summary - Global Dynamics Corp.pdf",
      text: "Key terms, renewal date, invoice status and signer for scale plan subscription with Global Dynamics Corp.",
    },
  ],
};

const MAILBOX: ChatScript = {
  verb: "search your mailbox",
  steps: [{ label: "Searched your mailbox", icon: "mail" }],
  tools: 1,
  put: "i found 27 threads.",
  answer: "I found 27 threads. The most recent is “Agenda for tomorrow's contract extension meeting” from John Harry. Here are the five newest.",
  cards: [
    {
      kind: "emails",
      count: "5 emails",
      rows: [
        { id: "EM-002", from: "John Harry", avatar: 12, time: "9:40 AM", subject: "Agenda for tomorrow's contract extension meeting", preview: "Here's the plan for tomorrow at 10:20 (Google Meet link in the invite):" },
        { id: "EM-001", from: "John Harry", avatar: 12, time: "8:12 AM", unread: true, attachment: true, subject: "Contract extension: two options for 2027", preview: "Marta has gone through the terms and is happy with them. We'll come to tomorrow's call ready to agree on 14 seats and a signing date. See you at 10:20." },
        { id: "EM-009", from: "Veronica Han", avatar: 8, time: "7:55 AM", unread: true, subject: "Renewal before November 1", preview: "Our Scale plan ends on November 1 and I haven't seen the renewal paperwork yet. We'd like to renew, but we need INV-00112 sorted first; I believe it was paid twice in August. Can you check?" },
        { id: "EM-013", from: "Oliver Okafor", avatar: 6, time: "7:30 AM", subject: "SSO setup before the kickoff", preview: "Good idea, Oliver. Have an Okta admin on the call and the list of people who need access. We'll do the rest together." },
        { id: "EM-026", from: "Priya Raman", avatar: 22, time: "Yesterday", unread: true, subject: "Intro: Poneglyph for Northpeak Labs?", preview: "Lucas Kim at Quantum suggested I reach out. We're a 60-person team at Northpeak Labs looking to replace our CRM in Q1. Would you have 30 minutes next week for a demo?" },
      ],
    },
  ],
};

const CONVERSATIONS: ChatScript = {
  verb: "read the latest conversations",
  steps: [{ label: "Read recent conversations", icon: "mail" }],
  tools: 1,
  put: "the quarterly sales report for Acme Corp has been successfully generated and is available in PDF format.",
  answer: REPORT_ANSWER,
  cards: [],
};

const REPORT_FILE: ChatCard = {
  kind: "file",
  name: "Quarterly sales report for Acme Corp.pdf",
  text: "Explore your Stripe data thoroughly to uncover vital insights that can shape your business strategies. By analyzing trends and patterns, you can make informed decisions.",
};

const POLL_CARD: ChatCard = {
  kind: "poll",
  title: "Team poll: How should we re-engage Acme Corp?",
  sub: "13 votes · closes Friday",
  options: [
    { label: "Schedule an executive check-in", votes: 6 },
    { label: "Offer an integration walkthrough", votes: 4 },
    { label: "Send a renewal discount", votes: 2 },
    { label: "Wait until next quarter", votes: 1 },
  ],
};

const CHOICES_CARD: ChatCard = {
  kind: "choices",
  title: "What would you like me to do next?",
  sub: "Pick one to continue",
  options: ["Draft the check-in email", "Build a renewal proposal", "Show the usage breakdown"],
};

/** The reference hangs a random card under its stock "quarterly report" answer: none, the PDF, the team poll or next steps. */
const REPORT_CARDS: ChatCard[][] = [[], [REPORT_FILE], [POLL_CARD], [CHOICES_CARD]];
const withReportCard = (s: ChatScript): ChatScript => ({ ...s, cards: REPORT_CARDS[Math.floor(Math.random() * REPORT_CARDS.length)] });

/** Cards under the follow-up answers. The reference also shows web results and three charts here (not built yet). */
const FOLLOW_UP_CARDS: ChatCard[][] = [[], [POLL_CARD]];

const FALLBACK: ChatScript = {
  verb: "search the workspace",
  steps: [{ label: "Searched workspace records", icon: "search" }],
  tools: 1,
  put: "the quarterly sales report for Acme Corp has been successfully generated and is available in PDF format.",
  answer: REPORT_ANSWER,
  cards: [REPORT_FILE],
};

const MEET: ChatScript = {
  verb: "check Google Meet",
  steps: [{ label: "Checked Google Meet", icon: "gmeet" }],
  tools: 1,
  put: "the quarterly sales report for Acme Corp has been successfully generated and is available in PDF format.",
  answer: REPORT_ANSWER,
  cards: [REPORT_FILE],
};

const BRIEF: ChatScript = {
  verb: "build the report",
  steps: [{ label: "Generated the report", icon: "file" }],
  tools: 1,
  put: "the quarterly sales report for Acme Corp has been successfully generated and is available in PDF format.",
  answer: REPORT_ANSWER,
  cards: [],
};

const NEW_INVOICE: ChatScript = {
  verb: "query the invoices",
  steps: [{ label: "SQL query executed", icon: "database" }],
  tools: 1,
  put: "the quarterly sales report for Acme Corp has been successfully generated and is available in PDF format.",
  answer: REPORT_ANSWER,
  cards: [],
};

const PINNACLE_MAIL: ChatScript = {
  verb: "search your mailbox",
  steps: [{ label: "Searched your mailbox", icon: "mail" }],
  tools: 1,
  put: "i found 3 threads with Pinnacle Software about the contract extension.",
  answer: "I found 3 threads with Pinnacle Software about the contract extension. The most recent is “Agenda for tomorrow's contract extension meeting” from John Harry.",
  cards: [
    {
      kind: "emails",
      count: "3 emails",
      rows: [
        { id: "EM-002", from: "John Harry", avatar: 12, time: "9:40 AM", subject: "Agenda for tomorrow's contract extension meeting", preview: "Here's the plan for tomorrow at 10:20 (Google Meet link in the invite):" },
        { id: "EM-001", from: "John Harry", avatar: 12, time: "8:12 AM", unread: true, attachment: true, subject: "Contract extension: two options for 2027", preview: "Marta has gone through the terms and is happy with them. We'll come to tomorrow's call ready to agree on 14 seats and a signing date. See you at 10:20." },
        { id: "EM-003", from: "Lily Sinh Katty", avatar: 17, time: "Oct 18", subject: "Handover notes: Pinnacle Software", preview: "Super helpful, thank you Lily. I'll loop you into the meeting." },
      ],
    },
  ],
};

const CLOSING: ChatScript = {
  verb: "search the pipeline",
  steps: [
    { label: "Searched the pipeline", icon: "target" },
    { label: "Checking what's still open", icon: "search" },
    { label: "Searched workspace records", icon: "search" },
  ],
  tools: 2,
  put: "10 leads are expected to close in the next 30 days: $243,000 in total, $162,720 weighted by stage.",
  answer:
    "10 leads are expected to close in the next 30 days: $243,000 in total, $162,720 weighted by stage. 4 open leads have gone quiet, led by Crescent Hotels; ask me \"which leads have gone quiet?\" for the list.",
  cards: [
    {
      kind: "leads",
      count: "5 leads",
      rows: [
        { id: "LD-1019", name: "Sparrow Logistics", mesh: 4, meta: "$111,360 / yr · closes Nov 3 · Send the order form", stage: "Negotiation" },
        { id: "LD-1022", name: "Vantage Clinics", mesh: 3, meta: "$25,560 / yr · closes Nov 2 · Agree the start date", stage: "Negotiation" },
        { id: "LD-1018", name: "Redwood Capital", mesh: 1, meta: "$27,360 / yr · closes Nov 14 · Walk their CFO through the quote", stage: "Proposal" },
        { id: "LD-1020", name: "Tidal Apparel", mesh: 2, meta: "$18,000 / yr · closes Nov 12 · Agree the start date", stage: "Negotiation" },
        { id: "LD-1015", name: "Opal Architects", mesh: 6, meta: "$20,160 / yr · closes Nov 12 · Walk their CFO through the quote", stage: "Proposal", quiet: 12 },
      ],
    },
  ],
};

const WARM_INTRO: ChatScript = {
  verb: "search the workspace",
  steps: [
    { label: "Searched workspace records", icon: "search" },
    { label: "Checking what's still open", icon: "search" },
    { label: "SQL query executed", icon: "database" },
  ],
  tools: 2,
  put: "john Harry knows Quantum Innovations best, with 11 conversations on record, mostly with Lily Sinh Katty.",
  answer:
    "John Harry knows Quantum Innovations best, with 11 conversations on record, mostly with Lily Sinh Katty. Jane Moore (5) and Lily Sinh Katty (4) have been in touch too. Ask John for a warm introduction.",
  cards: [
    { kind: "contact", name: "Sarah Silva", role: "Procurement Lead", company: "Quantum Innovations", mesh: 1, avatar: 8, href: "/network/ct-3-2" },
    { kind: "contact", name: "Lily Sinh Katty", role: "Founder & CEO", company: "Quantum Innovations", mesh: 1, avatar: 19, href: "/network/ct-3-1" },
    { kind: "contact", name: "Lucas Kim", role: "VP of Sales", company: "Quantum Innovations", mesh: 1, avatar: 21, href: "/network/ct-3-3", strength: "Good" },
  ],
};

/** "What's urgent in support today?": the helpdesk answer reached through a workspace search. */
const SUPPORT: ChatScript = {
  ...HELPDESK,
  verb: "search the workspace",
  steps: [
    { label: "Searched workspace records", icon: "search" },
    { label: "Checking what's still open", icon: "search" },
    { label: "SQL query executed", icon: "database" },
  ],
};

/** Picks the canned reply for a message, the way the reference routes its sample prompts. */
/**
 * Later messages that would get the stock report answer get the next line from this list instead,
 * in order, each with a random card (none, the team poll, web results or one of three charts).
 */
export const FOLLOW_UP_ANSWERS = [
  "I analyzed the usage signals for this account over the last 90 days. Active seat utilization dropped by 24%, and no admin logins were recorded in the past three weeks. This places the account in the high churn-risk category. I recommend scheduling an executive check-in before the upcoming renewal cycle.",
  "This account is currently operating at 94% of its tier license capacity across active workspaces. Based on their recent hiring trends and cross-departmental invitations, they are a strong candidate for an enterprise upgrade. Potential expansion value is estimated at +$18,500 ARR.",
  "The current contract expires in 45 days. The agreement includes an auto-renewal clause with a standard 5% escalation. Total contract value is $72,000 across 60 seats. All invoices have been settled on time with an average payment turnaround of 12 days.",
  "Key stakeholder activity shows a shift in leadership: the primary decision-maker (VP of Operations) has been inactive for 6 weeks, while two new team leads were onboarded last Tuesday. I suggest updating the stakeholder map to re-establish relationship continuity.",
  "Core workflow feature adoption sits at 82%, but advanced integration tools (Stripe and Slack connectors) remain unconfigured. Accounts using at least two integrations exhibit a 38% higher retention rate. Recommending an integration walkthrough could increase stickiness.",
  "The account submitted 7 support tickets over the last 14 days, primarily related to webhook latency and billing reconciliation. While all tickets have been resolved, customer sentiment scores dipped to neutral. An engineering follow-up note would help rebuild confidence.",
  "Activity velocity has surged by 45% month-over-month. Weekly active users increased from 110 to 160 following their recent marketing campaign launch. The account is healthy and may require higher API rate limits soon.",
  "Historical spend analysis: Current ARR is $44,000, with a customer lifetime value (LTV) projected at $168,000 over 4 years. Margin contribution remains high at 81%. This account ranks within your top 10% of revenue contributors.",
];

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** `earlier` is how many messages the conversation already has. */
export function scriptFor(text: string, earlier = 0): ChatScript {
  const s = route(text);
  if (s.answer !== REPORT_ANSWER) return s;
  if (!earlier) return withReportCard(s);
  const answer = FOLLOW_UP_ANSWERS[(earlier - 1) % FOLLOW_UP_ANSWERS.length];
  const first = answer.slice(0, answer.indexOf(". ") + 1 || undefined);
  return { ...s, answer, put: first.charAt(0).toLowerCase() + first.slice(1), cards: pick(FOLLOW_UP_CARDS) };
}

function route(text: string): ChatScript {
  const q = text.toLowerCase();
  if (/overdue|chase/.test(q)) return OVERDUE;
  if (/workflow/.test(q)) return WORKFLOW;
  if (/urgent in support|support today/.test(q)) return SUPPORT;
  if (/helpdesk|ticket/.test(q)) return HELPDESK;
  if (/renewal email|draft a renewal/.test(q)) return renewal(text.trim().replace(/[?.!]+$/, ""));
  if (/summari[sz]e contract|contract for/.test(q)) return CONTRACT;
  if (/emails? from pinnacle/.test(q)) return PINNACLE_MAIL;
  if (/^email customer|mailbox|emails?\b/.test(q)) return MAILBOX;
  if (/message someone|conversation/.test(q)) return CONVERSATIONS;
  if (/google meet|meeting/.test(q)) return MEET;
  if (/closing this month|gone quiet/.test(q)) return CLOSING;
  if (/who knows|warm intro/.test(q)) return WARM_INTRO;
  if (/create an invoice|invoice for/.test(q)) return NEW_INVOICE;
  if (/^summari[sz]e|before my call/.test(q)) return BRIEF;
  return FALLBACK;
}

/**
 * A saved conversation replayed in the chat drawer (Memory rows): the title as the question,
 * three steps with "Checking what's still open" in the middle, "2 tools used", and the row's
 * summary as the answer. `verb` and `steps` (first and last) default from the title's routing.
 */
export type ChatReplay = {
  prompt: string;
  answer: string;
  suggestions?: string[];
  verb?: string;
  /** The first and third steps; the second is always "Checking what's still open". */
  steps?: [ChatScript["steps"][number], ChatScript["steps"][number]];
};

export const REPLAY_SUGGESTIONS = ["Go into more detail", "Turn this into tasks"];

export function replayScript(r: ChatReplay): ChatScript {
  const routed = scriptFor(r.prompt);
  const [first, last] = r.steps ?? [routed.steps[0], { label: "Searched workspace records", icon: "search" as const }];
  return {
    verb: r.verb ?? routed.verb,
    steps: [first, { label: "Checking what's still open", icon: "search" }, last],
    tools: 2,
    put: r.answer.charAt(0).toLowerCase() + r.answer.slice(1),
    answer: r.answer,
    cards: [],
  };
}

/** "I'm reading “…” as a question about your live workspace data, so I should … first and work from there." */
export function reasoningFor(text: string, s: ChatScript) {
  const q = text.trim().replace(/[?.!]+$/, "");
  return `I'm reading “${q}” as a question about your live workspace data, so I should ${s.verb} first and work from there.`;
}

/** Chat title: the first message, cut at a word near 48 characters. */
export function titleFor(text: string) {
  const t = text.trim().replace(/\s+/g, " ");
  if (t.length <= 48) return t;
  const cut = t.slice(0, 48);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…";
}

/** Examples under a running conversation. */
export const FOLLOW_UPS = [
  "Turn this into a note on the customer",
  "Draft a follow-up email from this",
  "Show it as a table by customer",
  "Create a task for the account owner",
];

/** Composer "+" menu. */
export const ADD_PROMPTS: { label: string; icon: "receipt" | "calendar-clock" | "calendar-days" | "mail" | "chart"; prompt: string }[] = [
  { label: "Chase overdue invoices", icon: "receipt", prompt: "Which invoices are overdue, and who should I chase first? Draft a reminder for the top one." },
  { label: "Review upcoming renewals", icon: "calendar-clock", prompt: "Which contracts renew in the next 60 days, and which of them look at risk?" },
  { label: "Prep my next meeting", icon: "calendar-days", prompt: "Prep me for my next customer meeting: open items, recent activity and three talking points." },
  { label: "Draft a follow-up email", icon: "mail", prompt: "Draft a short follow-up email to the customer I spoke with most recently, in my tone." },
  { label: "Recap this week", icon: "chart", prompt: "What changed across my accounts this week? New deals, payments, renewals and anything that needs me." },
];

/** Composer Skills menu. Tile colours as measured. */
export const SKILLS: { label: string; sub: string; icon: "file" | "chart" | "mail" | "alert" | "calendar" | "trending" | "search"; tile: string; prompt: string }[] = [
  { label: "Summarise contract", sub: "Key terms, renewal dates and risks", icon: "file", tile: "#8b5cf6", prompt: "Summarise the contract for my largest customer: key terms, renewal date and any risks." },
  { label: "Sales report", sub: "Quarterly revenue and pipeline summary", icon: "chart", tile: "#f97316", prompt: "Build a sales report for this quarter: revenue, new deals and pipeline by stage." },
  { label: "Draft email", sub: "Write a follow-up in your tone", icon: "mail", tile: "#3b82f6", prompt: "Draft a friendly follow-up email to my most recent customer conversation, in my tone." },
  { label: "Churn risk check", sub: "Spot accounts that need attention", icon: "alert", tile: "#ef4444", prompt: "Which accounts are at risk of churning, and why? Suggest one next step for each." },
  { label: "Meeting prep", sub: "Agenda and talking points for a call", icon: "calendar", tile: "#22c55e", prompt: "Prep me for my next call: agenda, open items and talking points." },
  { label: "Revenue forecast", sub: "Project ARR for the next quarters", icon: "trending", tile: "#ec4899", prompt: "Forecast ARR for the next two quarters from current contracts and renewals." },
  { label: "Enrich company data", sub: "Fill in size, funding and founders", icon: "search", tile: "#06b6d4", prompt: "Fill in company size, funding and founders for customers that are missing them." },
];

export const MENTION_AGENTS: { name: "Rune" | "Aether" | "Syntax" | "Theo" | "Clara"; role: string }[] = [
  { name: "Rune", role: "CRM assistant" },
  { name: "Aether", role: "Research & market intel" },
  { name: "Syntax", role: "Data & reporting" },
  { name: "Theo", role: "Finance & billing" },
  { name: "Clara", role: "Customer success" },
];

export const MENTION_PEOPLE = [
  { name: "Jane Moore", role: "Workspace admin", avatar: 3 },
  { name: "Veronica Han", role: "Sales lead", avatar: 8 },
  { name: "John Harry", role: "Account manager", avatar: 12 },
  { name: "Lily Sinh Katty", role: "Customer success", avatar: 17 },
  { name: "James Karen Baker", role: "Finance", avatar: 21 },
];

export const FUSION_MODELS: { name: string; sub: string; mesh: 1 | 2 | 3 | 4 | 5 | 6 }[] = [
  { name: "Claude Opus", sub: "Deep reasoning", mesh: 1 },
  { name: "Claude Sonnet", sub: "Fast and balanced", mesh: 2 },
  { name: "GPT-6", sub: "General purpose", mesh: 3 },
  { name: "Gemini Ultra", sub: "Long documents", mesh: 4 },
  { name: "Llama 5", sub: "Open weights", mesh: 5 },
  { name: "Mistral Large", sub: "Low latency", mesh: 6 },
];
export const FUSION_DEFAULT = ["Claude Opus", "Claude Sonnet", "GPT-6"];

export const ATTACH_CUSTOMERS: { name: string; place: string; mesh: 1 | 2 | 3 | 4 | 5 | 6 }[] = [
  { name: "Heritage Manufacturing", place: "Berlin, Germany", mesh: 2 },
  { name: "Summit Software Systems", place: "San Francisco, United States", mesh: 3 },
  { name: "Quantum Innovations", place: "Paris, France", mesh: 4 },
  { name: "NexGen Solutions", place: "Tokyo, Japan", mesh: 5 },
  { name: "Synergy Tech", place: "New York, USA", mesh: 6 },
  { name: "Apex Dynamics", place: "Sydney, Australia", mesh: 1 },
];
export const ATTACH_CONTRACTS: { name: string; customer: string }[] = [
  { name: "Scale plan subscription", customer: "" },
  { name: "Scale plan subscription", customer: "Heritage Manufacturing" },
  { name: "Starter plan subscription", customer: "Summit Software Systems" },
  { name: "Growth plan subscription", customer: "Quantum Innovations" },
  { name: "Premium support add-on", customer: "Quantum Innovations" },
];

/** The "Quarterly sales report" previous chat, as it opens from the home page. */
/** Examples that rotate in an empty composer (Agents home, empty Quick Chat). */
export const HOME_EXAMPLES = [
  "Which customers have overdue invoices, and who should I chase first?",
  "Summarise Global Dynamics Corp before my call tomorrow",
  "Find emails from Pinnacle Software about the contract extension",
  "Draft a renewal email for contracts ending in the next 60 days",
  "Create an invoice for 40 extra seats at $30, due in 30 days",
  "Build a workflow that pings #revenue when an Enterprise deal signs",
  "Schedule a Google Meet with NexGen Solutions next Tuesday and join to take notes",
  "Which leads are closing this month, and which have gone quiet?",
  "Who knows Quantum Innovations best? I need a warm intro",
  "What's urgent in support today?",
];

/** The "Quarterly sales report" chat that opens from the first previous-chat card. */
export const QUARTERLY_CHAT: {
  title: string;
  turns: { user: string; reasoning: string; script: ChatScript }[];
  suggestions: string[];
} = {
  title: "Quarterly sales report",
  turns: [
    {
      user: "Generate a quarterly sales report for Acme Corp.",
      reasoning: "I'm reading “Generate a quarterly sales report for Acme Corp” as a question about your live workspace data, so I should build the report first and work from there.",
      script: {
        verb: "build the report",
        steps: [
          { label: "Generated the report", icon: "file" },
          { label: "Checking what's still open", icon: "search" },
          { label: "Looked up customer records", icon: "search" },
          { label: "Searched workspace records", icon: "search" },
        ],
        tools: 3,
        put: 'i have identified 2 companies named "Acme." Which one do you prefer:',
        answer: 'I have identified 2 companies named "Acme." Which one do you prefer:',
        cards: [
          {
            kind: "companies",
            picked: 0,
            options: [
              { name: "Acme Corp", tile: "from-indigo-500 to-purple-500" },
              { name: "New Acme Corp", tile: "from-rose-400 to-orange-500" },
            ],
          },
        ],
      },
    },
    {
      user: "The first one. Can you whip up the quarterly sales report using the data we have for this company?",
      reasoning: "I'm reading “The first one. Can you whip up the quarterly sales report using the data we hav…” as a question about your live workspace data, so I should build the report first and work from there.",
      script: {
        verb: "build the report",
        steps: [{ label: "Generated the report", icon: "file" }],
        tools: 1,
        put: "the quarterly sales report for Acme Corp has been successfully generated and is available in PDF format.",
        answer: REPORT_ANSWER,
        cards: [
          {
            kind: "file",
            name: "Quarterly sales report for Acme Corp.pdf",
            text: "Explore your Stripe data thoroughly to uncover vital insights that can shape your business strategies. By analyzing trends and patterns, you can make informed decisions.",
          },
        ],
      },
    },
  ],
  suggestions: ["Update contract liability time range to 5.5 years", "Draft updated description for Acme Corp"],
};

/* ── Agent settings and the Add Agent wizard ─────────────────────────────── */

export const AGENT_MODELS: { name: string; sub: string; icon: "sparkles" | "zap" | "scale" | "brain"; speed: number; depth: number }[] = [
  { name: "Auto", sub: "Picks the right model for each request", icon: "sparkles", speed: 75, depth: 75 },
  { name: "Fast", sub: "Quick answers and simple lookups", icon: "zap", speed: 95, depth: 35 },
  { name: "Balanced", sub: "Good for most drafting and summaries", icon: "scale", speed: 65, depth: 65 },
  { name: "Deep reasoning", sub: "Slower; for analysis and multi-step work", icon: "brain", speed: 30, depth: 98 },
];

export const AGENT_SKILLS = [
  "Summarise contracts",
  "Draft emails",
  "Create tasks",
  "Chase invoices",
  "Research the web",
  "Analyse data & charts",
  "Update records",
  "Book meetings",
];

export const AGENT_CONTEXT: { name: string; sub: string; icon: "users" | "file" | "wallet" | "message" }[] = [
  { name: "Customers & people", sub: "Companies, people and their history", icon: "users" },
  { name: "Contracts & tasks", sub: "Deals, renewals and open tasks", icon: "file" },
  { name: "Balances & transactions", sub: "Invoices, balances and payments", icon: "wallet" },
  { name: "Messages & notes", sub: "Conversations and internal notes", icon: "message" },
];

export const AGENT_TONES: { name: string; sub: string }[] = [
  { name: "Friendly", sub: "Warm and personal" },
  { name: "Concise", sub: "Short and to the point" },
  { name: "Formal", sub: "Polished and professional" },
];

export const AGENT_ROLES: Record<string, string> = {
  Rune: "CRM assistant",
  Aether: "Research & market intel",
  Syntax: "Data & reporting",
  Theo: "Finance & billing",
  Clara: "Customer success",
};

/** Wizard previews: the question on step 2 and the reply the new agent drafts on step 5, per tone. */
export const WIZARD_REPLY = {
  to: "To Maria Chen · Renewal",
  question: "Which renewals are at risk this month?",
  text: {
    Friendly: "Hi Maria! Hope your week's going well. Your renewal comes up on Nov 14, and I'd love to make it easy. Want me to send the paperwork over?",
    Concise: "Hi Maria, your renewal is due Nov 14. Paperwork attached. Reply to confirm and you're set.",
    Formal: "Dear Ms. Chen, this is a reminder that your agreement renews on 14 November. Please find the renewal documents attached for your review.",
  } as Record<string, string>,
};
