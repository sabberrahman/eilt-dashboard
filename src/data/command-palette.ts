// Sample rows for the ⌘K palette (copied from the reference's demo data).

export type PaletteKind = "contract" | "customer" | "app" | "task" | "invoice" | "lead" | "person" | "quote" | "ticket";
export type PaletteRow = {
  id: string;
  kind: PaletteKind;
  title: string;
  section: string;
  /** Status dot colour class, if any. */
  dot?: string;
  detail: string;
  href: string;
  /** Mesh tile number for companies (1–6). */
  mesh?: number;
  /** Letter-tile colour for third-party apps. */
  tile?: string;
};

export const RECENT: PaletteRow[] = [
  { id: "contract:CT-1012", kind: "contract", title: "CT-1012 · Growth plan subscription", section: "Contracts", dot: "bg-amber-500", detail: "Expiring · Cortex Technologies", href: "/contracts/CT-1012" },
  { id: "customer:0", kind: "customer", title: "Global Dynamics Corp", section: "Customers", detail: "San Francisco, California, United States of America", href: "/customers/1", mesh: 3 },
  { id: "app:stripe", kind: "app", title: "Stripe MCP integration", section: "App Library", dot: "bg-highlight", detail: "stripe.com/apps/mcp", href: "/apps", tile: "#635bff" },
  { id: "task:TK-001", kind: "task", title: "Chase payment for INV-00006", section: "Tasks", dot: "bg-red-500", detail: "2 days late · Summit Software Systems", href: "/tasks" },
  { id: "customer:1", kind: "customer", title: "Fusion Networks", section: "Customers", detail: "Toronto, Canada", href: "/customers/7", mesh: 2 },
  { id: "invoice:INV-00006", kind: "invoice", title: "INV-00006 · $420", section: "Invoices", dot: "bg-red-500", detail: "Overdue · Summit Software Systems · due Jul 1, 2026", href: "/invoices" },
];

/** Searchable beyond the recent list. */
export const INDEX: PaletteRow[] = [
  ...RECENT,
  { id: "lead:LD-1001", kind: "lead", title: "Acme Robotics", section: "Leads", detail: "New · $88,800 · John Harry", href: "/leads/LD-1001" },
  { id: "person:ben-ruiz", kind: "person", title: "Ben Ruiz", section: "People", dot: "bg-textMuted", detail: "Head of Operations · Acme Robotics · Cold", href: "/network" },
  { id: "person:tariq-chen", kind: "person", title: "Tariq Chen", section: "People", dot: "bg-textMuted", detail: "Head of Finance · Acme Robotics · Cold", href: "/network" },
  { id: "customer:2", kind: "customer", title: "Heritage Manufacturing", section: "Customers", detail: "Berlin, Germany", href: "/customers/1", mesh: 2 },
  { id: "customer:3", kind: "customer", title: "Summit Software Systems", section: "Customers", detail: "San Francisco, United States", href: "/customers/2", mesh: 3 },
  { id: "customer:4", kind: "customer", title: "Quantum Innovations", section: "Customers", detail: "Paris, France", href: "/customers/3", mesh: 1 },
  { id: "customer:5", kind: "customer", title: "Pinnacle Software", section: "Customers", detail: "Moscow, Russia", href: "/customers/10", mesh: 4 },
  { id: "contract:CT-1021", kind: "contract", title: "CT-1021 · Scale plan subscription", section: "Contracts", dot: "bg-amber-500", detail: "Expiring · Stratosphere Innovations", href: "/contracts/CT-1021" },
  { id: "invoice:INV-00112", kind: "invoice", title: "INV-00112 · $24,480", section: "Invoices", dot: "bg-red-500", detail: "Overdue · Matrix Networks · due Aug 1, 2026", href: "/invoices" },
  { id: "quote:QT-1001", kind: "quote", title: "QT-1001 · Scale plan for Stratosphere Innovations", section: "Quotes", dot: "bg-emerald-500", detail: "Accepted · Stratosphere Innovations", href: "/quotes/QT-1001" },
  { id: "ticket:TK-1160", kind: "ticket", title: "TK-1160 · Can we pay this invoice in two parts?", section: "Tickets", dot: "bg-textMuted", detail: "Luminary Systems · Priya Silva", href: "/helpdesk/TK-1160" },
];

export const FILTERS = [
  { key: "Customers", icon: "store" },
  { key: "Leads", icon: "target" },
  { key: "Quotes", icon: "quote" },
  { key: "Tickets", icon: "ticket" },
  { key: "Contracts", icon: "contract" },
] as const;

export const GUIDE: { key: string; text: string }[] = [
  { key: "CT-1012", text: "Type a contract or invoice id (INV-00006) to jump straight to it" },
  { key: "Fusion", text: "Type part of a company, person, task or message" },
  { key: "Chips", text: "Narrow the search to customers, contracts, invoices, tasks and more" },
  { key: "⌘ 1–9", text: "Open the numbered row without moving the highlight" },
  { key: "Tab", text: "Reach the highlighted row's actions: copy link, remove from recent" },
  { key: "Ask Rune", text: "Anything that isn't a record goes to Rune as a question" },
];
