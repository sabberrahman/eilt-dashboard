// How each Memory conversation replays in the chat drawer, as the reference plays it:
// the verb in the "Working" reasoning, then the first and last of its three steps
// (the middle one is always "Checking what's still open"). The answer is the row's summary.
import type { ChatReplay } from "./agent-chat";

type Replay = Required<Pick<ChatReplay, "verb" | "steps">>;

const WORKSPACE = { label: "Searched workspace records", icon: "search" } as const;
const SQL = { label: "SQL query executed", icon: "database" } as const;
const REPORT = { label: "Generated the report", icon: "file" } as const;
const CONTRACTS = { label: "Searched contracts", icon: "search" } as const;
const CUSTOMERS = { label: "Looked up customer records", icon: "search" } as const;
const CONVERSATIONS = { label: "Read recent conversations", icon: "mail" } as const;

export const MEMORY_REPLAYS: Record<string, Replay> = {
  "Analyze customer feedback trends for Q2": { verb: "look up the customer records", steps: [CUSTOMERS, WORKSPACE] },
  "Create follow up reminders for overdue invoices": { verb: "query the invoices", steps: [SQL, CONVERSATIONS] },
  "Identify top 5 leads from last month’s campaign": { verb: "search the pipeline", steps: [{ label: "Searched the pipeline", icon: "target" }, WORKSPACE] },
  "Prepare weekly sync agenda for the Design team": { verb: "search the workspace", steps: [WORKSPACE, SQL] },
  "Summarise the CT-1021 renewal terms": { verb: "search the contracts", steps: [CONTRACTS, REPORT] },
  "Draft a payment reminder for INV-00006": { verb: "query the invoices", steps: [SQL, WORKSPACE] },
  "Which customers are most at risk of churning?": { verb: "look up the customer records", steps: [CUSTOMERS, WORKSPACE] },
  "Write release notes for the October update": { verb: "search the workspace", steps: [WORKSPACE, SQL] },
  "Compare Stripe payouts with September invoices": { verb: "check Stripe", steps: [{ label: "Checked Stripe", icon: "stripe" }, SQL] },
  "Plan the kick-off call with Vanguard Digital": { verb: "search the contracts", steps: [CONTRACTS, WORKSPACE] },
  "Forecast Q4 collections": { verb: "build the report", steps: [REPORT, WORKSPACE] },
  "Clean up duplicate contacts at Fjord Robotics": { verb: "search the workspace", steps: [WORKSPACE, SQL] },
  "Draft onboarding email sequence for new customers": { verb: "search your mailbox", steps: [{ label: "Searched your mailbox", icon: "mail" }, CONVERSATIONS] },
  "Why did August collections spike?": { verb: "search the workspace", steps: [WORKSPACE, SQL] },
};
