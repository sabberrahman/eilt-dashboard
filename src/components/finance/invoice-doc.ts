// The invoice document behind the drawer: built from an invoice row, its contract and customer.
import { CONTRACTS, NEXT_INVOICE_NO, type Invoice, type InvoiceStatus } from "@/data/finance-invoices";
import { contactName, finCustomer } from "@/data/finance-customers";
import { dayNum, daysLate, dueDay, fmtDay, money, NET_DAYS, TODAY } from "./format";

export type DocLine = { id: number; desc: string; detail: string; qty: string; rate: string };

export type InvoiceDoc = {
  key: string;
  /** Draft: editable, not yet saved or sent. */
  status: InvoiceStatus | "Draft";
  title: string;
  number: string;
  issued: number;
  dueIn: number;
  fromName: string;
  fromEmail: string;
  fromAddress: string;
  fromTax: string;
  toName: string;
  toEmail: string;
  toAddress: string;
  toTax: string;
  lines: DocLine[];
  payment: string;
  notes: string;
  contract: string;
  paid: string | null;
};

export const FROM = {
  name: "Locally inc.",
  email: "billing@locally.com",
  address: "548 Market Street\nSan Francisco, CA 94104\nUnited States",
};

export const paymentDetails = (contract: string) => `Bank: First Republic · Account 0042 1188 · Routing 321081669\nReference: ${contract}`;

export const fmtRate = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const parseNum = (s: string) => {
  const n = parseFloat(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export function lineAmount(l: DocLine) {
  return parseNum(l.qty) * parseNum(l.rate);
}

export function docTotal(d: InvoiceDoc) {
  return d.lines.reduce((s, l) => s + lineAmount(l), 0);
}

let lineId = 1;
export const newLineId = () => lineId++;

/** Document for a list row. Upcoming rows open as the next draft (issued today). */
export function docFor(inv: Invoice): InvoiceDoc {
  const c = CONTRACTS[inv.contract];
  const cust = finCustomer(inv.customer);
  const draft = inv.status === "Upcoming";
  return {
    key: inv.key,
    status: draft ? "Draft" : inv.status,
    title: `${c.period} invoice · ${c.plan} plan`,
    number: inv.id ?? NEXT_INVOICE_NO,
    issued: draft ? TODAY : dayNum(inv.issued),
    dueIn: NET_DAYS,
    fromName: FROM.name,
    fromEmail: FROM.email,
    fromAddress: FROM.address,
    fromTax: "",
    toName: inv.customer,
    toEmail: cust.email,
    toAddress: cust.address,
    toTax: "",
    lines: [{ id: newLineId(), desc: `${c.plan} plan · ${c.seats} seats`, detail: `${c.period} billing for ${c.plan} plan subscription`, qty: "1", rate: fmtRate(inv.amount) }],
    payment: paymentDetails(inv.contract),
    notes: "",
    contract: inv.contract,
    paid: inv.paid,
  };
}

export type DetailRow = [string, string];

/** Right-hand "Details" list for a sent invoice. */
export function detailRows(inv: Invoice): DetailRow[] {
  const c = CONTRACTS[inv.contract];
  const cust = finCustomer(inv.customer);
  const rows: DetailRow[] = [
    ["Status", inv.status === "Sent" ? "Open" : inv.status],
    ["Invoice no.", inv.id ?? ""],
    ["Issued", inv.issued],
    ["Due", `${fmtDay(dueDay(inv))} · Net ${NET_DAYS}`],
  ];
  if (inv.status === "Overdue") rows.push(["Overdue", `${daysLate(inv)} days`]);
  if (inv.status === "Paid" && inv.paid) rows.push(["Paid", inv.paid]);
  rows.push(["Billed to", inv.customer], ["Contact", contactName(cust.email)], ["Email", cust.email], ["Contract", `${inv.contract} · ${c.plan}`], ["Currency", "USD"]);
  return rows;
}

export type ActivityItem = { title: string; sub: string; dot: "done" | "late" | "open" };

export function activity(inv: Invoice): ActivityItem[] {
  const email = finCustomer(inv.customer).email;
  const due = fmtDay(dueDay(inv));
  const out: ActivityItem[] = [
    { title: "Invoice issued", sub: inv.issued, dot: "done" },
    { title: `Sent to ${email}`, sub: inv.issued, dot: "done" },
  ];
  if (inv.status === "Overdue") out.push({ title: `Overdue by ${daysLate(inv)} days`, sub: `Was due ${due}`, dot: "late" });
  else if (inv.status === "Sent") out.push({ title: "Waiting for payment", sub: `Due ${due}`, dot: "open" });
  else if (inv.status === "Paid") out.push({ title: "Paid in full", sub: inv.paid ?? "", dot: "done" });
  return out;
}

export const headerAmount = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export { money };
