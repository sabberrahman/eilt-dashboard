"use client";

// The page of a company added with Add Company in this tab (/customers/1000 and up, as theirs).
// It lives in sessionStorage, so it is built in the browser: a new customer with nothing yet.
import { useEffect, useState } from "react";
import Link from "next/link";
import type { CustomerDetail } from "@/data/customers-detail-types";
import { readMade, type MadeCompany } from "../made";
import { CustomerRecord } from "./CustomerRecord";

const SIZE_WORD: Record<string, string> = {
  "1-10": "a small-business",
  "11-100": "a small-business",
  "100-199": "a mid-market",
  "200-500": "a mid-market",
  "500-1000": "an enterprise",
};

const MONTH_SHORT = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct (to date)"];

export function madeDetail({ row, nc, founded }: MadeCompany): CustomerDetail {
  const name = row.name;
  const first = name.split(/\s+/)[0];
  const founder = nc.founder.trim();
  const website = nc.website.trim();
  const city = nc.city.trim();
  const place = [city, nc.country].filter(Boolean).join(", ");
  const tags = nc.tags.length ? `, tagged ${nc.tags.join(", ")}` : "";
  return {
    id: row.id,
    name,
    mesh: nc.mesh,
    sub: website || "—",
    fields: [
      ["building-complex", "Legal Name", `${name}, Inc`],
      ["mail", "Email", `${founder ? founder.split(" ")[0].toLowerCase() : "—"}@${website || "—"}`],
      ["link", "Website", website || "—"],
      ["map-pin", "Location", place || "—"],
      ["calendar-days", "Founded", founded],
      ["user", "Founders", founder || "—"],
      ["anchor", "Crunchbase", name],
      ["users", "Employees", nc.employees],
    ],
    pipeline: { empty: "No leads yet. Start an upsell lead for more seats, a bigger plan or an add-on.", won: null, open: [] },
    custom: { industry: "—", risk: "—", health: null },
    about: [],
    counts: { Contracts: 0, Quotes: 0, Tickets: 0, Emails: 0, Tasks: 0, Boards: 0 },
    cards: [
      {
        key: "response-rate",
        label: "Response Rate",
        value: "92%",
        tone: null,
        badge: "Very Good",
        badgeTone: null,
        desc: "Response rate indicates the percentage of recipients who respond to emails or surveys, a vital metric for measuring outreach success.",
      },
      {
        key: "email-exchange",
        label: "Email Exchange Rate",
        value: "1,198",
        tone: null,
        badge: "High",
        badgeTone: null,
        desc: "Email exchange rate reflects the percentage of emails that result in meaningful interactions, like replies, which helps evaluate engagement in campaigns.",
      },
      {
        key: "invoiced",
        label: "Invoice Amount Sent",
        value: "$0",
        tone: null,
        badge: "All paid",
        badgeTone: null,
        desc: `Total of the 0 invoices issued to ${name} under its contracts. See the Billing tab for what is still owed.`,
      },
      {
        key: "growth",
        label: "Growth Rate",
        value: "New",
        tone: "secondary",
        badge: "New customer",
        badgeTone: null,
        spark: true,
        desc: `${name} started paying in the last 6 months, so there's nothing earlier to compare with yet.`,
      },
      {
        key: "team-size",
        label: "Team Size",
        value: nc.employees,
        tone: null,
        badge: nc.tags[0],
        badgeTone: null,
        desc: `With ${nc.employees} employees, ${name} is ${SIZE_WORD[nc.employees] ?? "a small-business"} account${tags}.`,
      },
      {
        key: "company-age",
        label: "Company Age",
        value: "0 yrs",
        tone: null,
        badge: `Since ${founded}`,
        badgeTone: null,
        desc: `Founded in ${founded} by ${founder || "—"} and based in ${city || "—"}.`,
      },
    ],
    pay: { bars: MONTH_SHORT.map((m) => [m, "$0", 2, "0 payments"]), y: ["$1", "$1", "$0"] },
    rev: null,
    contracts: {
      head: null,
      empty: { meshes: [nc.mesh], title: "No contracts yet", text: `When ${name} signs a quote, its contract shows up here.`, button: "New contract" },
    },
    quotes: {
      head: null,
      empty: { meshes: [nc.mesh], title: "No quotes yet", text: `Quote an upgrade, more seats or services for ${name}. When they sign, a draft contract is made from it.`, button: "New quote" },
    },
    billing: {
      metrics: [
        ["Balance", "$0", "primary", "0 unpaid invoices"],
        ["Overdue", "$0", "primary", "Nothing late"],
        ["Collected to Date", "$0", "primary", "Payments minus refunds"],
      ],
      segments: [],
      buckets: [],
      invoices: [],
      tx: [],
      invHead: "0 invoices",
      txHead: "0 transactions",
      invLink: `/invoices?customer=${row.id}`,
    },
    tickets: { empty: { meshes: [6, 4, 5, 2], title: "No tickets", text: `When someone at ${name} asks for help, their tickets show up here.`, button: "New ticket" } },
    activities: [],
    emails: { head: { title: "0 emails", sub: null }, empty: { meshes: [6, 6], title: "No emails yet", text: "Emails you send or receive with this customer will appear here.", button: "Write the first one" } },
    tasks: {
      head: { title: "0 open tasks", sub: null },
      showDone: null,
      items: [],
      empty: { meshes: [2, 6, 4, 3], title: "No tasks yet", text: "Add a follow-up with an owner and a due date; it also shows on the Tasks page.", button: "New task" },
    },
    documents: { head: { title: "Total: 0 documents", sub: null }, items: [] },
    boards: { empty: { meshes: [4], title: "No boards yet", text: "Plan the account, map stakeholders or run a review on a whiteboard linked to this customer.", button: "New board for this customer" } },
    members: { people: [], network: null },
    settings: { name, about: "", count: null, switches: [true, true, true, false], deliver: "Inbox and email" },
    messages: { counts: ["0", "0"], threads: [], empty: null },
    notes: { items: [], empty: { meshes: [2, 1], title: "No notes yet", text: "Jot down context your team should know – preferences, risks, who to call. Notes never reach the customer.", button: null } },
    files: null,
  };
}

export function MadeCustomer({ id, prev }: { id: number; prev: number | null }) {
  const [made, setMade] = useState<MadeCompany | null | undefined>(undefined);
  useEffect(() => {
    // sessionStorage is only there after hydration.
    setMade(readMade().find((m) => m.row.id === id) ?? null);
  }, [id]);
  if (made === undefined) return null;
  if (!made)
    return (
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col items-center justify-center gap-2 text-center">
        <span className="text-subtitle font-medium text-textPrimary">Customer not found</span>
        <Link href="/customers" className="text-label text-textMuted transition-colors hover:text-textPrimary">
          Back to Customers
        </Link>
      </div>
    );
  const all = readMade().map((m) => m.row.id);
  const i = all.indexOf(id);
  return <CustomerRecord c={madeDetail(made)} prev={i > 0 ? all[i - 1] : prev} next={all[i + 1] ?? null} />;
}
