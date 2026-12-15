// Settings › Imports / Exports: the sample CSVs, what each column maps to, exports and past imports.
export type ImportKind = "customers" | "leads";

export const CUSTOMER_TARGETS = ["Company name", "Location", "Founder", "Employees", "Website", "Tags"];
export const LEAD_TARGETS = ["Company name", "Website", "Contact name", "Contact email", "Value per year", "Stage", "Source", "Location", "Employees"];
export const SKIP = "Don't import";

export type SampleFile = { name: string; columns: { header: string; target: string }[]; rows: string[][] };

export const SAMPLES: Record<ImportKind, SampleFile> = {
  customers: {
    name: "sample-customers.csv",
    columns: [
      { header: "Company", target: "Company name" },
      { header: "City", target: "Location" },
      { header: "Contact", target: "Founder" },
      { header: "Headcount", target: "Employees" },
      { header: "Domain", target: "Website" },
      { header: "Segment", target: "Tags" },
    ],
    rows: [
      ["Brightline Analytics", "Austin, United States", "Maya Ortiz", "11-100", "brightline.io", "B2B"],
      ["Kestrel Robotics", "Munich, Germany", "Jonas Weber", "100-199", "kestrel.ai", "B2B|Enterprise"],
      ["Lumen Health", "Toronto, Canada", "Priya Nair", "200-500", "lumenhealth.com", "B2C"],
      ["Harbor & Pine", "Portland, United States", "Sam Lee", "1-10", "harborpine.co", "B2C|Seed"],
    ],
  },
  leads: {
    name: "sample-leads.csv",
    columns: [
      { header: "Company", target: "Company name" },
      { header: "Domain", target: "Website" },
      { header: "Contact", target: "Contact name" },
      { header: "Email", target: "Contact email" },
      { header: "Deal value", target: "Value per year" },
      { header: "Stage", target: "Stage" },
      { header: "Source", target: "Source" },
      { header: "City", target: "Location" },
    ],
    rows: [
      ["Northwind Trading", "northwind.com", "Elena Varga", "elena@northwind.com", "24000", "Qualified", "Event", "Amsterdam, Netherlands"],
      ["Bluefin Logistics", "bluefin.io", "Omar Haddad", "omar@bluefin.io", "18500", "New", "Website", "Dubai, UAE"],
      ["Cedar & Stone", "cedarstone.co", "Hannah Park", "hannah@cedarstone.co", "9600", "Proposal", "Referral", "Seattle, United States"],
      ["Polaris Learning", "polarislearning.com", "Tom Becker", "tom@polarislearning.com", "42000", "New", "Outbound", "Berlin, Germany"],
    ],
  },
};

export const EXPORTS: { id: string; title: string; description: string; format: "CSV" | "JSON"; toast: string }[] = [
  { id: "export-customers", title: "Customers", description: "Every customer with location, founder, size and tags", format: "CSV", toast: "Customers exported" },
  { id: "export-leads", title: "Leads", description: "Stage, value, close date, source and owner for every lead", format: "CSV", toast: "Leads exported" },
  { id: "export-contracts", title: "Contracts", description: "Status, value, dates and owner for every contract", format: "CSV", toast: "Contracts exported" },
  { id: "export-balances", title: "Balances", description: "What each customer owes, by age", format: "CSV", toast: "Balances exported" },
  { id: "export-transactions", title: "Transactions", description: "Payments and refunds matched to invoices", format: "CSV", toast: "Transactions exported" },
  { id: "backup", title: "Full backup", description: "Workspace settings, members and your preferences as JSON.", format: "JSON", toast: "Backup downloaded" },
];

export type ImportRecord = { id: string; file: string; kind: ImportKind; count: number; when: string };

export const HISTORY: ImportRecord[] = [{ id: "h1", file: "hubspot-export.csv", kind: "customers", count: 48, when: "Sep 2" }];
