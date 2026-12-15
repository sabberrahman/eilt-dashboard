// Builds the records the New quote and New contract wizards create, in the same shape as the
// sample data, so the detail pages render them like any other draft. "Today" is Oct 27, 2026.
import type { Mesh } from "@/components/ui/entity";
import type { NewQuoteContact, NewQuoteTarget } from "@/data/quotes-new";
import type { DetailRow, QuoteDetail } from "@/data/quotes-types";
import type { ContractDetail } from "@/data/contracts-types";
import type { NewContractCustomer } from "@/data/contracts-new";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const TODAY = "2026-10-27";
export const OWNER = { name: "Lily Sinh Katty", av: 17 };
export const COMPANY = "Locally inc.";

export const money = (n: number, cents = false) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })}`;

/** "Nov 26, 2026" from an ISO day plus some days and months. */
export function day(iso: string, addDays = 0, addMonths = 0) {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + addMonths, d + addDays));
  return `${MONTHS[t.getUTCMonth()]} ${t.getUTCDate()}, ${t.getUTCFullYear()}`;
}

/** Time of day as the history shows it ("16:05"). */
const clock = () => new Date().toTimeString().slice(0, 5);

export const QUOTE_TERMS =
  "Prices are in US dollars and exclude any tax that applies. Seats are billed for the full term from the start date. This quote is valid until the date shown and becomes a binding order once accepted and signed.";

export function draftQuote(o: {
  id: string;
  kind: "lead" | "customer";
  target: NewQuoteTarget;
  to: NewQuoteContact;
  plan: string;
  price: number;
  seats: number;
  billing: string;
}): QuoteDetail {
  const { id, kind, target: t, to, plan, price, seats } = o;
  const title = `${plan} plan for ${t.name}`;
  const total = price * seats;
  const billing = `Billed ${o.billing}`;
  const written = day(TODAY);
  const valid = day(TODAY, 30);
  const rows: DetailRow[] = [];
  if (kind === "lead" && t.lead)
    rows.push({ label: "Lead", icon: "target", parts: [{ k: "chip", href: `/leads/${t.lead}`, text: t.name, title: `Lead ${t.lead} · ${t.stage ?? "New"}`, icon: "target" }] });
  if (t.customer != null)
    rows.push({ label: "Customer", icon: "circle-user", parts: [{ k: "chip", href: `/customers/${t.customer}`, text: t.name, title: `Customer · ${t.name}`, mesh: t.mesh as Mesh }] });
  rows.push(
    { label: "Send to", icon: "mail", parts: [{ k: "lines", lines: [to.name, to.email] }] },
    { label: "Plan", icon: "layers", parts: [{ k: "num", text: `${plan} · ${seats} seats` }] },
    { label: "Total", icon: "circle-dollar-sign", parts: [{ k: "num", text: money(total) }] },
    { label: "Billing", icon: "repeat", parts: [{ k: "text", text: billing }] },
    { label: "Written", icon: "send", parts: [{ k: "num", text: written }] },
    { label: "Valid until", icon: "calendar-clock", parts: [{ k: "num", text: valid, tone: "secondary" }] },
    { label: "Owner", icon: "circle-user", parts: [{ k: "person", av: OWNER.av, text: OWNER.name, btn: true }] },
  );
  return {
    id,
    title,
    status: "Draft",
    tone: "neutral",
    statusTitle: "Being written, not sent yet",
    actions: [
      { icon: "send", label: "Send quote", primary: true },
      { icon: "eye", label: "Preview" },
    ],
    historyCount: "1",
    rows,
    footer: [{ icon: "trash", label: "Delete quote" }],
    banner: { text: "", editor: true },
    paper: {
      title,
      company: COMPANY,
      preparedFor: { company: t.name, person: to.name, role: to.role, email: to.email },
      dl: [
        ["Quote no.", id],
        ["Issued", written],
        ["Valid until", valid],
        ["Billing", billing],
      ],
      total: `${money(total, true)} USD, valid until ${valid}`,
      lines: [{ desc: `${plan} plan`, detail: `${seats} seats · 12 months`, qty: String(seats), price: price.toLocaleString("en-US"), amount: money(total, true) }],
      sums: [
        ["Subtotal", money(total, true)],
        ["Discount%", "−$0.00"],
        ["Tax%", "$0.00"],
        ["Total", money(total, true)],
      ],
      terms: QUOTE_TERMS,
      signature: null,
      ours: OWNER.name,
      editable: true,
    },
    history: [{ icon: "file-pen-line", text: "Jane Moore wrote the draft", when: `${written} · ${clock()}` }],
  };
}

const ME = { name: "Jane Moore", av: 3 };
const CONTRACT_OWNERS: Record<string, number> = { "Jane Moore": 3, "Veronica Han": 8, "John Harry": 12, "Lily Sinh Katty": 17 };

/** A contract the New contract wizard creates: a draft, not sent for signature yet. */
export function draftContract(o: {
  id: string;
  customer: { name: string; mesh: number; customer?: number };
  info?: NewContractCustomer;
  support?: string;
  title: string;
  plan: string;
  price: number;
  seats: number;
  start: string;
  term: number;
  billing: "Monthly" | "Quarterly" | "Annual";
  renew: boolean;
  signer: NewQuoteContact;
  owner: string;
}): ContractDetail {
  const { id, customer: c, info, plan, price, seats, term, renew, signer } = o;
  const value = price * seats;
  const bill = o.billing.toLowerCase();
  const href = info?.href ?? `/customers/${c.customer ?? 0}`;
  const start = day(o.start);
  const ends = day(o.start, 0, term);
  const card = info?.cards[signer.name];
  const known = info?.people.find((p) => p.name === signer.name);
  const who = card?.who ?? { a: true, href: known?.href ?? "/network", title: `${signer.role} · ${signer.email}`, av: signer.av, text: signer.name };
  const lines = card?.lines ?? [{ text: signer.role }, { text: signer.email, href: `mailto:${signer.email}` }];
  const others = (info?.people ?? []).filter((p) => p.name !== signer.name);
  const seatLine = `${plan} plan seats (annual)`;
  const ownerAv = CONTRACT_OWNERS[o.owner] ?? ME.av;
  const notSent = { text: "Not sent yet", tone: "neutral" as const };
  return {
    id,
    title: o.title,
    logo: { mesh: c.mesh, href, label: `Open ${c.name}` },
    actions: [
      { icon: "send", label: "Send for signature" },
      { icon: "sparkles", label: "Summarise" },
      { icon: "mail", label: "Email signer" },
      { icon: "download", label: "Download" },
      { icon: "star", label: "Favorite" },
    ],
    rows: [
      { label: "Customer", icon: "store", parts: [{ k: "chip", href, text: c.name, title: `Customer · ${c.name}`, mesh: c.mesh as Mesh }] },
      { label: "Status", icon: "circle-dot", parts: [{ k: "badge", text: "Draft", tone: "neutral" }] },
      ...(o.support ? [{ label: "Support targets", icon: "life-buoy", parts: [{ k: "num" as const, text: o.support }] }] : []),
      { label: "Plan", icon: "layers", parts: [{ k: "text", text: plan }] },
      { label: "Seats", icon: "users", parts: [{ k: "num", text: String(seats) }] },
      { label: "Annual value", icon: "circle-dollar-sign", parts: [{ k: "num", text: money(value) }] },
      { label: "Billing", icon: "repeat", parts: [{ k: "text", text: bill, capitalize: true }] },
      { label: "Start", icon: "calendar-days", parts: [{ k: "text", text: start }] },
      { label: renew ? "Renews" : "Ends", icon: "calendar-clock", parts: [{ k: "date", text: ends, sub: "Not started" }] },
      { label: "Owner", icon: "circle-user", parts: [{ k: "person", av: ownerAv, text: o.owner }] },
      { label: "Signer", icon: "pen-line", parts: [{ k: "chip", href: who.href ?? "/network", text: signer.name, title: who.title ?? "", av: who.av }] },
    ],
    terms: [
      ["Term", `${term} months`],
      ["Billing", `${o.billing} in advance`],
      ["Payment terms", "Net 30 from invoice date"],
      ["Renewal", renew ? `Renews automatically for ${term} months at list price +5%` : "Ends at term end unless both parties sign a renewal"],
      ["Notice period", "60 days before the renewal date"],
      ["Seat changes", "Add seats any time, pro-rated; remove at renewal"],
      ["Governing law", "Delaware, United States"],
    ],
    counts: { Invoices: "0", Tickets: "0", Tasks: "0", Documents: "5", Boards: "0" },
    overview: [
      { k: "metric", w: 3, w2: 2, h: 2, label: "Annual Value", value: money(value), chip: plan, note: `${seats} seats on the ${plan} plan, billed ${bill}. Line items add up to this amount.` },
      { k: "metric", w: 3, w2: 2, h: 2, label: "Renewal", value: "—", chip: renew ? "Auto-renew" : "Manual renewal", note: `The term ends on ${ends}. Contracts within 60 days of renewal are flagged in amber.` },
      { k: "metric", w: 3, w2: 2, h: 2, label: "Invoiced to Date", value: "$0", chip: "0 invoices", note: "Total of every invoice issued under this contract so far." },
      { k: "metric", w: 3, w2: 2, h: 2, label: "Outstanding", value: "$0", chip: "All paid", note: "Open and overdue invoices the customer still owes under this contract." },
      {
        k: "bar", w: 6, w2: 2, h: 2, label: "Invoices by status", total: "$0", segs: [],
        legend: [
          { label: "Paid", color: "--color-green-500", value: "$0" },
          { label: "Open", color: "--series-1", value: "$0" },
          { label: "Overdue", color: "--color-red-500", value: "$0" },
        ],
      },
      { k: "list", w: 3, w2: 2, h: 4, title: "Invoices", items: [], empty: "Invoices appear once the contract starts billing." },
      { k: "list", w: 3, w2: 2, h: 4, title: "Line items", items: [{ a: seatLine, b: `${seats} × ${money(price)}`, right: money(value) }] },
    ],
    activities: [],
    lines: { head: { text: "1 line item" }, rows: [[seatLine, String(seats), money(price), money(value)]], foot: ["Total per year", money(value)] },
    invoices: { rows: [], empty: { badge: "Draft", text: "The first invoice goes out once the customer signs and the term starts. You can also write one now." } },
    signers: {
      cards: [
        { label: `For ${c.name}`, badge: notSent, who, lines },
        { label: "For your company", badge: notSent, who: { a: false, av: ownerAv, text: o.owner }, lines: [{ text: "Account owner · countersigns after the customer" }] },
      ],
      people: [
        { href: who.href ?? "/network", av: who.av, name: signer.name, tag: "Signer", sub: known?.sub ?? signer.role, strength: known?.strength },
        ...others,
      ],
      net: info?.net,
    },
    tickets: { items: [], empty: `Support tickets on ${o.title} show up here, with reply and resolve targets from the ${plan} plan.` },
    tasks: { head: { text: "0 open tasks" }, items: [] },
    docs: [
      { icon: "file-text", name: `${id} Order form.pdf`, meta: `2 pages · ${start}` },
      { icon: "file-text", name: "Master services agreement.pdf", meta: `14 pages · ${start}` },
      { icon: "file-spreadsheet", name: "Pricing breakdown.xlsx", meta: `3 sheets · ${start}` },
      { icon: "presentation", name: "Kickoff deck.pptx", meta: `4 slides · ${start}` },
      { icon: "file-spreadsheet", name: "Usage export.csv", meta: `14 rows · ${start}` },
    ],
  };
}
