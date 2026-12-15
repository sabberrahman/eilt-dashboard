// Documents library sample data (copied from the reference demo; the rebrand replaces it later).

export type DocType = "PDF" | "CSV" | "DOCX" | "PPTX" | "XLSX";
export type DocKind = "pdf" | "doc" | "sheet" | "slides";

export type DocumentRow = {
  id: number;
  title: string;
  company: string;
  companyId: number;
  mesh: string;
  type: DocType;
  description: string;
  uploader: string;
  avatar: number;
  uploaded: string;
  group: string;
  size: string;
};

export const DOCUMENTS: DocumentRow[] = [
  { id: 1, title: "Master services agreement", company: "Quantum Innovations", companyId: 3, mesh: "mesh-g1", type: "PDF", description: "Signed MSA covering scope, liability caps and a 30-day termination notice. Renews every year unless either side cancels in writing.", uploader: "Jane Moore", avatar: 3, uploaded: "Today", group: "Uploaded today", size: "1.2 MB" },
  { id: 2, title: "Usage export", company: "Pinnacle Software", companyId: 10, mesh: "mesh-g6", type: "CSV", description: "Daily active users and API calls for the last 90 days, exported from the admin console.", uploader: "Lily Sinh Katty", avatar: 17, uploaded: "Today", group: "Uploaded today", size: "1.6 MB" },
  { id: 3, title: "Meeting notes", company: "ByteWave Technologies", companyId: 17, mesh: "mesh-g4", type: "DOCX", description: "Quarterly check-in: their champion is changing roles, budget is confirmed for next year and they want a reporting demo.", uploader: "John Harry", avatar: 12, uploaded: "Yesterday", group: "Yesterday", size: "148 KB" },
  { id: 4, title: "Security questionnaire", company: "Dynamo Systems", companyId: 24, mesh: "mesh-g5", type: "DOCX", description: "Completed vendor security review: SOC 2 Type II, SSO through SAML, data stored in EU-West, yearly penetration test.", uploader: "Veronica Han", avatar: 8, uploaded: "Yesterday", group: "Yesterday", size: "210 KB" },
  { id: 5, title: "Kickoff deck", company: "Vistula Software", companyId: 31, mesh: "mesh-g2", type: "PPTX", description: "Goals, success metrics and owners agreed in the kickoff call, with a timeline for the first 90 days.", uploader: "Jane Moore", avatar: 3, uploaded: "October 24, 2026", group: "Earlier this week", size: "8.4 MB" },
  { id: 6, title: "Q3 business review", company: "Bosphorus Systems", companyId: 38, mesh: "mesh-g3", type: "PPTX", description: "Usage is up 18% on last quarter. Three expansion opportunities in the EMEA team and one open support escalation to close before renewal.", uploader: "Lily Sinh Katty", avatar: 17, uploaded: "October 22, 2026", group: "Earlier this week", size: "3.7 MB" },
  { id: 7, title: "Onboarding plan", company: "Inca Data Systems", companyId: 45, mesh: "mesh-g1", type: "DOCX", description: "Six-week rollout: admin setup, data import, team training and a go-live check-in with their operations lead.", uploader: "John Harry", avatar: 12, uploaded: "October 19, 2026", group: "Earlier this month", size: "210 KB" },
  { id: 8, title: "Forecast model", company: "Summit Software Systems", companyId: 2, mesh: "mesh-g3", type: "XLSX", description: "Seat growth forecast for the next four quarters, with best, expected and worst cases.", uploader: "Veronica Han", avatar: 8, uploaded: "October 15, 2026", group: "Earlier this month", size: "212 KB" },
  { id: 9, title: "Renewal proposal", company: "Cortex Technologies", companyId: 9, mesh: "mesh-g1", type: "PDF", description: "Two options: renew at the current seat count, or move to a two-year term with 40 extra seats at a lower rate.", uploader: "Jane Moore", avatar: 3, uploaded: "October 11, 2026", group: "Earlier this month", size: "1.2 MB" },
  { id: 10, title: "Purchase order", company: "Stratosphere Innovations", companyId: 16, mesh: "mesh-g6", type: "PDF", description: "Purchase order for the annual subscription. Net-30 terms; invoices go to their accounts payable inbox.", uploader: "Lily Sinh Katty", avatar: 17, uploaded: "October 6, 2026", group: "Earlier this month", size: "2.4 MB" },
  { id: 11, title: "Pricing breakdown", company: "Matrix Networks", companyId: 23, mesh: "mesh-g4", type: "XLSX", description: "Seat pricing by tier with the 12% multi-year discount applied, plus the priority support add-on.", uploader: "John Harry", avatar: 12, uploaded: "September 28, 2026", group: "September 2026", size: "212 KB" },
  { id: 12, title: "Data processing addendum", company: "Alpine Secure", companyId: 30, mesh: "mesh-g5", type: "PDF", description: "GDPR addendum with standard contractual clauses and the current list of sub-processors.", uploader: "Veronica Han", avatar: 8, uploaded: "September 19, 2026", group: "September 2026", size: "3.1 MB" },
  { id: 13, title: "Master services agreement", company: "Cumbre Digital", companyId: 37, mesh: "mesh-g2", type: "PDF", description: "Signed MSA covering scope, liability caps and a 30-day termination notice. Renews every year unless either side cancels in writing.", uploader: "Jane Moore", avatar: 3, uploaded: "September 10, 2026", group: "September 2026", size: "1.2 MB" },
  { id: 14, title: "Usage export", company: "Straits Digital Labs", companyId: 44, mesh: "mesh-g3", type: "CSV", description: "Daily active users and API calls for the last 90 days, exported from the admin console.", uploader: "Lily Sinh Katty", avatar: 17, uploaded: "August 25, 2026", group: "August 2026", size: "1.6 MB" },
  { id: 15, title: "Meeting notes", company: "Heritage Manufacturing", companyId: 1, mesh: "mesh-g2", type: "DOCX", description: "Quarterly check-in: their champion is changing roles, budget is confirmed for next year and they want a reporting demo.", uploader: "John Harry", avatar: 12, uploaded: "August 10, 2026", group: "August 2026", size: "148 KB" },
  { id: 16, title: "Security questionnaire", company: "Vertex Systems", companyId: 8, mesh: "mesh-g3", type: "DOCX", description: "Completed vendor security review: SOC 2 Type II, SSO through SAML, data stored in EU-West, yearly penetration test.", uploader: "Veronica Han", avatar: 8, uploaded: "July 24, 2026", group: "July 2026", size: "210 KB" },
  { id: 17, title: "Kickoff deck", company: "InnovaTech Corp", companyId: 15, mesh: "mesh-g1", type: "PPTX", description: "Goals, success metrics and owners agreed in the kickoff call, with a timeline for the first 90 days.", uploader: "Jane Moore", avatar: 3, uploaded: "June 19, 2026", group: "June 2026", size: "8.4 MB" },
  { id: 18, title: "Q3 business review", company: "Celestial Technologies", companyId: 22, mesh: "mesh-g6", type: "PPTX", description: "Usage is up 18% on last quarter. Three expansion opportunities in the EMEA team and one open support escalation to close before renewal.", uploader: "Lily Sinh Katty", avatar: 17, uploaded: "May 10, 2026", group: "May 2026", size: "3.7 MB" },
  { id: 19, title: "Onboarding plan", company: "Emerald Health Tech", companyId: 29, mesh: "mesh-g4", type: "DOCX", description: "Six-week rollout: admin setup, data import, team training and a go-live check-in with their operations lead.", uploader: "John Harry", avatar: 12, uploaded: "March 11, 2026", group: "March 2026", size: "210 KB" },
  { id: 20, title: "Forecast model", company: "Andes Fintech", companyId: 36, mesh: "mesh-g5", type: "XLSX", description: "Seat growth forecast for the next four quarters, with best, expected and worst cases.", uploader: "Veronica Han", avatar: 8, uploaded: "December 31, 2025", group: "December 2025", size: "212 KB" },
  { id: 21, title: "Renewal proposal", company: "Atomium Software", companyId: 43, mesh: "mesh-g2", type: "PDF", description: "Two options: renew at the current seat count, or move to a two-year term with 40 extra seats at a lower rate.", uploader: "Jane Moore", avatar: 3, uploaded: "October 2, 2025", group: "Over a year ago", size: "1.2 MB" },
  { id: 22, title: "Purchase order", company: "Thames Creative Studio", companyId: 50, mesh: "mesh-g3", type: "PDF", description: "Purchase order for the annual subscription. Net-30 terms; invoices go to their accounts payable inbox.", uploader: "Lily Sinh Katty", avatar: 17, uploaded: "September 2, 2025", group: "Over a year ago", size: "2.4 MB" },
  { id: 23, title: "Pricing breakdown", company: "Fusion Networks", companyId: 7, mesh: "mesh-g2", type: "XLSX", description: "Seat pricing by tier with the 12% multi-year discount applied, plus the priority support add-on.", uploader: "John Harry", avatar: 12, uploaded: "July 29, 2025", group: "Over a year ago", size: "212 KB" },
];

export const KIND_OF: Record<DocType, DocKind> = { PDF: "pdf", DOCX: "doc", CSV: "sheet", XLSX: "sheet", PPTX: "slides" };
export const EXT_OF: Record<DocType, string> = { PDF: "pdf", DOCX: "docx", CSV: "csv", XLSX: "xlsx", PPTX: "pptx" };

export const DOC_TABS = [
  { value: "all", label: "All documents" },
  { value: "pdf", label: "PDFs" },
  { value: "doc", label: "Docs" },
  { value: "sheet", label: "Sheets" },
  { value: "slides", label: "Slides" },
] as const;
export type DocTab = (typeof DOC_TABS)[number]["value"];

export const UPLOADERS = [
  { name: "Jane Moore", avatar: 3 },
  { name: "Veronica Han", avatar: 8 },
  { name: "John Harry", avatar: 12 },
  { name: "Lily Sinh Katty", avatar: 17 },
];

/* ── Preview content ───────────────────────────────────────────── */

export type PageBlock =
  | { kind: "p"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "table"; head: string[]; rows: string[][] };
export type PageSection = PageBlock[];
export type DocPage = { chip?: string; title?: string; sections: PageSection[] };

const FEES_TABLE: PageBlock = {
  kind: "table",
  head: ["Item", "Qty", "Unit price", "Total"],
  rows: [
    ["Growth plan seats", "71", "$360", "$25,560"],
    ["Onboarding", "1", "$0", "$0"],
    ["Total per year", "", "", "$25,560"],
  ],
};

/** Agreement-style PDFs (MSA, purchase order, addendum): two pages. */
export function agreementPages(title: string, company: string): DocPage[] {
  return [
    {
      chip: company,
      title,
      sections: [
        [{ kind: "p", text: `This ${title.toLowerCase()} ("Agreement") is made between Locally inc. ("Provider") and ${company} ("Customer"), together the "Parties".` }],
        [
          { kind: "h2", text: "1. Services" },
          { kind: "p", text: "Provider will make the subscription services described in each order form available to Customer for the subscription term." },
          { kind: "p", text: "Customer may use the services for its internal business purposes, within the seat limits set out in the order form." },
        ],
        [
          { kind: "h2", text: "2. Fees and payment" },
          { kind: "p", text: "Customer will pay the fees in each order form. Invoices are due within thirty (30) days of the invoice date unless the order form says otherwise." },
          FEES_TABLE,
        ],
      ],
    },
    {
      sections: [
        [
          { kind: "h2", text: "3. Term and renewal" },
          { kind: "p", text: "The Agreement starts on the effective date and continues until every order form has expired or been terminated." },
          { kind: "p", text: "Subscriptions renew automatically for the same term unless either Party gives notice at least thirty (30) days before the end of the current term." },
        ],
        [
          { kind: "h2", text: "4. Confidentiality" },
          { kind: "p", text: "Each Party will protect the other's confidential information with at least the care it uses for its own, and no less than reasonable care." },
        ],
        [
          { kind: "h2", text: "5. Data protection" },
          { kind: "p", text: "Provider processes personal data on Customer's behalf in line with the data processing addendum, which forms part of this Agreement." },
        ],
      ],
    },
  ];
}

/** Working documents (notes, questionnaires, plans, proposals): one page. */
export function briefPages(title: string, company: string, chip: string): DocPage[] {
  return [
    {
      chip,
      title,
      sections: [
        [{ kind: "p", text: `Prepared for ${company}. This document summarises the work, decisions and next steps agreed so far.` }],
        [
          { kind: "h2", text: "Summary" },
          { kind: "p", text: "Usage grew steadily over the quarter, led by the operations and finance teams. Adoption of workflows doubled after the March training session." },
          { kind: "p", text: "Two open questions remain: the rollout plan for the second region and the timeline for the data warehouse sync." },
        ],
        [
          { kind: "h2", text: "Key numbers" },
          {
            kind: "table",
            head: ["Metric", "Q1", "Q2", "Change"],
            rows: [
              ["Active seats", "58", "71", "+22%"],
              ["Workflows running", "6", "13", "+117%"],
              ["Tickets per month", "24", "17", "−29%"],
            ],
          },
        ],
        [
          { kind: "h2", text: "Next steps" },
          { kind: "p", text: "Confirm the regional rollout owner · Schedule the renewal review · Share the updated pricing proposal." },
        ],
      ],
    },
  ];
}

export function pagesFor(doc: DocumentRow): DocPage[] {
  if (/agreement|order|addendum/i.test(doc.title)) return agreementPages(doc.title, doc.company);
  return briefPages(doc.title, doc.company, doc.type === "PDF" ? doc.company : "Draft");
}

export type Sheet = { cols: number; rows: number; data: string[][]; tabs?: string[] };

export const USAGE_SHEET: Sheet = {
  cols: 7,
  rows: 23,
  data: [
    ["Date", "Active users", "Workflows run", "API calls", "Storage (GB)"],
    ["Jun 1, 2026", "52", "120", "4200", "12.4"],
    ["Jun 2, 2026", "59", "157", "4813", "12.7"],
    ["Jun 3, 2026", "66", "194", "5426", "13.0"],
    ["Jun 4, 2026", "54", "141", "6039", "13.3"],
    ["Jun 5, 2026", "61", "178", "4552", "13.6"],
    ["Jun 6, 2026", "68", "125", "5165", "13.9"],
    ["Jun 7, 2026", "56", "162", "5778", "14.2"],
    ["Jun 8, 2026", "63", "199", "4291", "14.5"],
    ["Jun 9, 2026", "70", "146", "4904", "14.8"],
    ["Jun 10, 2026", "58", "183", "5517", "15.1"],
    ["Jun 11, 2026", "65", "130", "6130", "15.4"],
    ["Jun 12, 2026", "53", "167", "4643", "15.7"],
    ["Jun 13, 2026", "60", "204", "5256", "16.0"],
    ["Jun 14, 2026", "67", "151", "5869", "16.3"],
  ],
};

export const REVENUE_SHEET: Sheet = {
  cols: 8,
  rows: 21,
  tabs: ["Summary", "By month", "Notes"],
  data: [
    ["Month", "Seats", "Price / seat", "Revenue", "Discount", "Net"],
    ["Jan 2026", "58", "$30", "$1,740", "−$87", "$1,653"],
    ["Feb 2026", "59", "$30", "$1,770", "—", "$1,770"],
    ["Mar 2026", "60", "$30", "$1,800", "—", "$1,800"],
    ["Apr 2026", "61", "$30", "$1,830", "—", "$1,830"],
    ["May 2026", "62", "$30", "$1,860", "−$93", "$1,767"],
    ["Jun 2026", "63", "$30", "$1,890", "—", "$1,890"],
    ["Jul 2026", "64", "$30", "$1,920", "—", "$1,920"],
    ["Aug 2026", "65", "$30", "$1,950", "—", "$1,950"],
    ["Sep 2026", "66", "$30", "$1,980", "−$99", "$1,881"],
    ["Oct 2026", "67", "$30", "$2,010", "—", "$2,010"],
    ["Nov 2026", "68", "$30", "$2,040", "—", "$2,040"],
    ["Dec 2026", "69", "$30", "$2,070", "—", "$2,070"],
  ],
};

export type Slide = { title: string; lines: string[]; cover?: boolean };

export function slidesFor(doc: DocumentRow): Slide[] {
  return [
    { title: doc.title, lines: [doc.company, "Prepared by Locally inc.", "July 2026"], cover: true },
    { title: "Where we are", lines: ["71 active seats across 3 teams", "13 workflows running daily", "Renewal due July 2027"] },
    { title: "What's next", lines: ["Roll out to the second region", "Connect the data warehouse", "Quarterly review in October"] },
    { title: "Thank you", lines: ["Questions? jane@locally.inc"] },
  ];
}

/** Every customer a document can be filed under (upload dialog), in customer order. */
const CUSTOMER_NAMES = [
  "Heritage Manufacturing", "Summit Software Systems", "Quantum Innovations", "NexGen Solutions", "Synergy Tech",
  "Apex Dynamics", "Fusion Networks", "Vertex Systems", "Cortex Technologies", "Pinnacle Software",
  "Elevate Digital", "Hyperion Labs", "Nimbus Data Solutions", "Catalyst Cybernetics", "InnovaTech Corp",
  "Stratosphere Innovations", "ByteWave Technologies", "Luminary Systems", "EchoWare Solutions", "TerraTech Innovations",
  "Vanguard Digital", "Celestial Technologies", "Matrix Networks", "Dynamo Systems", "Northwind Analytics",
  "Polaris Cloud", "Fjord Robotics", "Harbor Logistics", "Emerald Health Tech", "Alpine Secure",
  "Vistula Software", "Savanna Payments", "Lotus Commerce", "Archipelago Labs", "Kiwi Data Works",
  "Andes Fintech", "Cumbre Digital", "Bosphorus Systems", "Negev AI", "Oasis Ventures",
  "Aurora Networks", "Danube Cloudworks", "Atomium Software", "Straits Digital Labs", "Inca Data Systems",
  "Atlas Commerce", "Aegean Technologies", "Vltava Interactive", "Formosa Semiconductors", "Thames Creative Studio",
];
const MESH_CYCLE = ["mesh-g2", "mesh-g3", "mesh-g1", "mesh-g6", "mesh-g4", "mesh-g5"];

export const CUSTOMERS = CUSTOMER_NAMES.map((name, i) => ({ id: i + 1, name, mesh: MESH_CYCLE[i % 6] }));

export const ME = { name: "Jane Moore", avatar: 3 };
