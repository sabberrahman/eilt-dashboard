// "Link to" menu options in the note editor, per customer (copied from the reference demo).
import type { NoteLink } from "./notes";

export type LinkItem = { title: string; sub?: string; link: string };
export type LinkGroup = { kind: Exclude<NoteLink["kind"], "customer">; items: LinkItem[] };
type Raw = { title: string; sub?: string };
type Per = Partial<Record<"meeting" | "contract" | "transaction" | "message" | "task", Raw[]>>;

const APPS: Raw[] = [{ title: "Stripe MCP", sub: "Connected" }, { title: "Slack", sub: "Connected" }, { title: "Google Calendar", sub: "Connected" }, { title: "Email inbox", sub: "Connected" }, { title: "Google Meet", sub: "Connected" }, { title: "Microsoft Teams", sub: "Connected" }, { title: "Zoom", sub: "Connected" }, { title: "Notion" }, { title: "Webhooks" }, { title: "CSV import" }, { title: "REST API" }, { title: "Discord" }, { title: "Outlook" }, { title: "Statuspage" }, { title: "Jira Service Management" }, { title: "Jira Work Management" }, { title: "Linear" }, { title: "Google Workspace" }, { title: "Dropbox" }, { title: "OneDrive" }];

const WORKFLOWS: Raw[] = [{ title: "Renewal reminders" }, { title: "Chase overdue invoices" }, { title: "Welcome new customers" }, { title: "Weekly pipeline digest" }, { title: "Route new leads" }, { title: "Warm up cold relationships" }, { title: "Chase quiet leads" }, { title: "Call when a quote is viewed twice" }, { title: "Nudge quotes before they end" }, { title: "Route billing tickets to Finance" }, { title: "Escalate Enterprise tickets about to breach" }, { title: "Enterprise renewal plan" }, { title: "Flag manual renewals" }, { title: "Big renewals to finance" }, { title: "Escalate 30-day overdue" }, { title: "Large overdue amounts" }, { title: "Friendly payment reminder" }, { title: "Celebrate new deals" }, { title: "Enterprise onboarding" }, { title: "Sync signed deals" }];

const BY_CUSTOMER: Record<string, Per> = {
  "NexGen Solutions": {
    meeting: [{ title: "Executive sponsor call", sub: "Tue, Nov 3 · 9:00 AM" }, { title: "Onboarding kickoff", sub: "Tue, Oct 27 · 9:30 AM" }, { title: "Kickoff retro", sub: "Wed, Oct 21 · 11:00 AM" }],
    contract: [{ title: "Enterprise plan subscription", sub: "CT-1006" }],
    transaction: [{ title: "$217,800", sub: "TX-00058 · 2026-03-28" }],
    message: [{ title: "Quarterly check-in" }],
    task: [{ title: "Share adoption report with NexGen Solutions" }],
  },
  "Bosphorus Systems": {
    meeting: [{ title: "Renewal negotiation", sub: "Fri, Nov 6 · 2:00 PM" }, { title: "Product demo", sub: "Mon, Oct 26 · 4:00 PM" }],
    contract: [{ title: "Enterprise plan subscription", sub: "CT-1048" }],
    transaction: [{ title: "$219,600", sub: "TX-00042 · 2026-02-27" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Aegean Technologies": {
    meeting: [],
    contract: [{ title: "Growth plan subscription", sub: "CT-1062" }],
    transaction: [{ title: "$8,820", sub: "TX-00134 · 2026-08-13" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Dynamo Systems": {
    meeting: [{ title: "Pricing discussion", sub: "Thu, Oct 29 · 3:30 PM" }, { title: "Support escalation", sub: "Wed, Oct 28 · 3:00 PM" }, { title: "Discovery call", sub: "Thu, Oct 22 · 3:00 PM" }],
    contract: [{ title: "Enterprise plan subscription", sub: "CT-1033" }],
    transaction: [{ title: "$123,600", sub: "TX-00079 · 2026-05-11" }],
    message: [{ title: "Quarterly check-in" }],
    task: [{ title: "Schedule quarterly business review" }],
  },
  "ByteWave Technologies": {
    meeting: [{ title: "Contract signing", sub: "Thu, Nov 12 · 10:00 AM" }, { title: "Data migration review", sub: "Wed, Nov 4 · 1:30 PM" }, { title: "Renewal check-in", sub: "Thu, Oct 29 · 11:00 AM" }],
    contract: [{ title: "Growth plan subscription", sub: "CT-1023" }, { title: "Workflow automation add-on", sub: "CT-1024" }],
    transaction: [{ title: "$810", sub: "TX-00171 · 2026-10-06" }, { title: "$810", sub: "TX-00160 · 2026-09-16" }, { title: "-$193", sub: "TX-00148 · 2026-09-02" }, { title: "$810", sub: "TX-00138 · 2026-08-18" }, { title: "$810", sub: "TX-00118 · 2026-07-25" }],
    message: [{ title: "Quarterly check-in" }, { title: "Workflow automation add-on – ready to sign" }],
    task: [{ title: "Follow up on signature for CT-1024" }],
  },
  "Celestial Technologies": {
    meeting: [],
    contract: [{ title: "Growth plan subscription", sub: "CT-1030" }],
    transaction: [{ title: "$9,270", sub: "TX-00107 · 2026-07-06" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "InnovaTech Corp": {
    meeting: [],
    contract: [{ title: "Starter plan subscription", sub: "CT-1020" }],
    transaction: [{ title: "$100", sub: "TX-00175 · 2026-10-25" }, { title: "$100", sub: "TX-00146 · 2026-08-29" }, { title: "$100", sub: "TX-00108 · 2026-07-10" }, { title: "$100", sub: "TX-00088 · 2026-05-23" }, { title: "-$17", sub: "TX-00076 · 2026-05-07" }, { title: "$100", sub: "TX-00069 · 2026-04-23" }],
    message: [{ title: "Quarterly check-in" }, { title: "Invoice INV-00056" }],
    task: [{ title: "Chase payment for INV-00056" }, { title: "Chase payment for INV-00059" }],
  },
  "Vistula Software": {
    meeting: [{ title: "Training session", sub: "Thu, Nov 5 · 11:00 AM" }, { title: "Security review", sub: "Fri, Oct 30 · 1:00 PM" }, { title: "Health check", sub: "Thu, Oct 15 · 2:30 PM" }],
    contract: [{ title: "Growth plan subscription", sub: "CT-1041" }],
    transaction: [{ title: "$5,400", sub: "TX-00109 · 2026-07-10" }, { title: "$5,400", sub: "TX-00063 · 2026-04-10" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Elevate Digital": {
    meeting: [],
    contract: [{ title: "Scale plan subscription", sub: "CT-1014" }],
    transaction: [{ title: "$3,240", sub: "TX-00176 · 2026-10-26" }, { title: "$3,240", sub: "TX-00158 · 2026-09-15" }, { title: "$3,240", sub: "TX-00117 · 2026-07-23" }, { title: "$3,240", sub: "TX-00101 · 2026-06-23" }, { title: "$3,240", sub: "TX-00082 · 2026-05-18" }],
    message: [{ title: "Invoice INV-00029" }, { title: "Quarterly check-in" }],
    task: [{ title: "Chase payment for INV-00029" }],
  },
  "Atomium Software": {
    meeting: [],
    contract: [{ title: "Scale plan subscription", sub: "CT-1056" }],
    transaction: [{ title: "$4,280", sub: "TX-00132 · 2026-08-11" }, { title: "$4,280", sub: "TX-00114 · 2026-07-20" }, { title: "$4,280", sub: "TX-00083 · 2026-05-20" }, { title: "$4,280", sub: "TX-00066 · 2026-04-12" }, { title: "$4,280", sub: "TX-00048 · 2026-03-09" }, { title: "$4,280", sub: "TX-00045 · 2026-03-01" }],
    message: [{ title: "Quarterly check-in" }, { title: "Invoice INV-00176" }],
    task: [{ title: "Chase payment for INV-00176" }, { title: "Chase payment for INV-00179" }],
  },
  "Harbor Logistics": {
    meeting: [],
    contract: [{ title: "Enterprise plan subscription", sub: "CT-1038" }],
    transaction: [{ title: "$277,200", sub: "TX-00027 · 2026-01-07" }, { title: "$277,200", sub: "TX-00002 · 2025-01-16" }],
    message: [{ title: "Quarterly check-in" }],
    task: [{ title: "Share adoption report with Harbor Logistics" }],
  },
  "Atlas Commerce": {
    meeting: [],
    contract: [{ title: "Growth plan subscription", sub: "CT-1061" }],
    transaction: [{ title: "$2,430", sub: "TX-00130 · 2026-08-10" }, { title: "$2,430", sub: "TX-00080 · 2026-05-11" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Heritage Manufacturing": {
    meeting: [],
    contract: [{ title: "Scale plan subscription", sub: "CT-1002" }],
    transaction: [{ title: "$12,480", sub: "TX-00140 · 2026-08-19" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Summit Software Systems": {
    meeting: [],
    contract: [{ title: "Starter plan subscription", sub: "CT-1003" }],
    transaction: [{ title: "$420", sub: "TX-00056 · 2026-03-26" }],
    message: [{ title: "Quarterly check-in" }, { title: "Invoice INV-00006" }],
    task: [{ title: "Chase payment for INV-00006" }, { title: "Chase payment for INV-00007" }],
  },
  "Global Dynamics Corp": {
    meeting: [],
    contract: [{ title: "Scale plan subscription", sub: "CT-1001" }],
    transaction: [{ title: "$11,880", sub: "TX-00164 · 2026-09-23" }, { title: "$11,880", sub: "TX-00095 · 2026-06-10" }, { title: "$11,880", sub: "TX-00051 · 2026-03-13" }],
    message: [{ title: "Quarterly check-in" }],
    task: [{ title: "Schedule quarterly business review" }],
  },
  "Archipelago Labs": {
    meeting: [],
    contract: [{ title: "Growth plan subscription", sub: "CT-1044" }],
    transaction: [{ title: "$2,160", sub: "TX-00097 · 2026-06-15" }],
    message: [{ title: "Invoice INV-00150" }],
    task: [{ title: "Chase payment for INV-00150" }],
  },
  "Vertex Systems": {
    meeting: [],
    contract: [{ title: "Enterprise plan subscription", sub: "CT-1010" }, { title: "Workflow automation add-on", sub: "CT-1011" }],
    transaction: [{ title: "$155,400", sub: "TX-00143 · 2026-08-24" }],
    message: [{ title: "Quarterly check-in" }],
    task: [{ title: "Schedule quarterly business review" }],
  },
  "Aurora Networks": {
    meeting: [],
    contract: [{ title: "Growth plan subscription", sub: "CT-1052" }, { title: "Premium support add-on", sub: "CT-1053" }],
    transaction: [{ title: "$9,090", sub: "TX-00139 · 2026-08-18" }, { title: "$9,090", sub: "TX-00077 · 2026-05-07" }, { title: "$9,090", sub: "TX-00040 · 2026-02-20" }, { title: "$9,090", sub: "TX-00019 · 2025-11-27" }],
    message: [{ title: "Renewal of growth plan subscription" }, { title: "Premium support add-on – ready to sign" }],
    task: [{ title: "Prepare renewal quote for CT-1052" }, { title: "Follow up on signature for CT-1053" }],
  },
  "Formosa Semiconductors": {
    meeting: [],
    contract: [{ title: "Enterprise plan subscription", sub: "CT-1064" }],
    transaction: [{ title: "-$24,360", sub: "TX-00165 · 2026-09-24" }, { title: "$222,000", sub: "TX-00155 · 2026-09-10" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Alpine Secure": {
    meeting: [],
    contract: [{ title: "Growth plan subscription", sub: "CT-1040" }],
    transaction: [{ title: "$10,260", sub: "TX-00125 · 2026-08-06" }, { title: "$10,260", sub: "TX-00081 · 2026-05-14" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Vltava Interactive": {
    meeting: [],
    contract: [{ title: "Scale plan subscription", sub: "CT-1063" }],
    transaction: [{ title: "$9,840", sub: "TX-00163 · 2026-09-19" }, { title: "$9,840", sub: "TX-00144 · 2026-08-24" }, { title: "$9,840", sub: "TX-00111 · 2026-07-12" }, { title: "$9,840", sub: "TX-00106 · 2026-06-29" }, { title: "$9,840", sub: "TX-00090 · 2026-05-23" }, { title: "$9,840", sub: "TX-00072 · 2026-04-25" }, { title: "$9,840", sub: "TX-00053 · 2026-03-16" }, { title: "$9,840", sub: "TX-00044 · 2026-02-28" }, { title: "$9,840", sub: "TX-00028 · 2026-01-08" }, { title: "$9,840", sub: "TX-00021 · 2025-12-12" }, { title: "$9,840", sub: "TX-00017 · 2025-11-23" }],
    message: [{ title: "Renewal of scale plan subscription" }, { title: "Quarterly check-in" }],
    task: [{ title: "Prepare renewal quote for CT-1063" }, { title: "Schedule quarterly business review" }],
  },
  "Emerald Health Tech": {
    meeting: [],
    contract: [{ title: "Scale plan subscription", sub: "CT-1039" }],
    transaction: [{ title: "$11,400", sub: "TX-00172 · 2026-10-15" }, { title: "-$1,902", sub: "TX-00153 · 2026-09-10" }, { title: "$11,400", sub: "TX-00149 · 2026-09-07" }, { title: "$11,400", sub: "TX-00137 · 2026-08-16" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Pinnacle Software": {
    meeting: [{ title: "Roadmap preview", sub: "Tue, Nov 10 · 4:00 PM" }, { title: "Contract extension meeting", sub: "Wed, Oct 28 · 10:20 AM" }, { title: "Implementation sync", sub: "Mon, Oct 26 · 10:00 AM" }],
    contract: [{ title: "Starter plan subscription", sub: "CT-1013" }],
    transaction: [{ title: "$420", sub: "TX-00133 · 2026-08-12" }],
    message: [{ title: "Quarterly check-in" }],
    task: [],
  },
  "Kiwi Data Works": {
    meeting: [],
    contract: [{ title: "Starter plan subscription", sub: "CT-1045" }],
    transaction: [{ title: "$180", sub: "TX-00110 · 2026-07-12" }, { title: "$180", sub: "TX-00071 · 2026-04-23" }, { title: "$180", sub: "TX-00032 · 2026-01-19" }],
    message: [{ title: "$180", sub: "TX-00110 · 2026-07-12" }, { title: "$180", sub: "TX-00071 · 2026-04-23" }, { title: "$180", sub: "TX-00032 · 2026-01-19" }, { title: "Quarterly check-in" }],
    task: [],
  },
};

/** What a picked item reads as on the chip: a contract shows "CT-1001 · Scale plan subscription". */
function linkText(kind: LinkGroup["kind"], r: Raw) {
  if (kind === "contract" && r.sub) return `${r.sub} · ${r.title}`;
  if (kind === "transaction" && r.sub) return `${r.sub.split(" · ")[0]} · ${r.title}`;
  return r.title;
}

export function linkOptionsFor(customer: string): LinkGroup[] {
  const p = BY_CUSTOMER[customer] ?? { message: [{ title: "Quarterly check-in" }] };
  const kinds = ["meeting", "contract", "transaction", "message", "task"] as const;
  return [
    ...kinds.map((k) => ({ kind: k, items: (p[k] ?? []).map((r) => ({ ...r, link: linkText(k, r) })) })),
    { kind: "app" as const, items: APPS.map((r) => ({ ...r, link: r.title })) },
    { kind: "workflow" as const, items: WORKFLOWS.map((r) => ({ ...r, link: r.title })) },
  ];
}
