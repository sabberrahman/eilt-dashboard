// What a ticket made in the New ticket wizard shows about its customer: the Customer group
// and the other tickets from them, taken from the tickets they already have (or their contract).
import type { AsideGroup, AsideRow } from "./helpdesk-types";
import { TICKETS } from "./helpdesk";
import { TICKET_DETAILS } from "./helpdesk-details";
import { CONTRACTS } from "./contracts";
import { PEOPLE } from "./network";

export type NewTicketCustomer = { plan: string; rows: AsideRow[]; others: AsideGroup | null };

const TEAM: Record<string, number> = { "Jane Moore": 26, "Veronica Han": 17, "John Harry": 12, "Lily Sinh Katty": 19 };

export function newTicketCustomers(): Record<string, NewTicketCustomer> {
  const out: Record<string, NewTicketCustomer> = {};
  const lists = new Map<string, Map<string, NonNullable<AsideGroup["list"]>[number]>>();
  for (const t of TICKETS) {
    const d = TICKET_DETAILS[t.id];
    for (const g of d.groups) {
      if (g.head === "Customer" && !out[t.customer]) {
        const plan = d.groups.find((x) => x.head.startsWith("Targets"))?.head.replace(/^Targets · | plan$/g, "") ?? "Scale";
        out[t.customer] = { plan, rows: g.rows, others: null };
      }
      if (g.head.startsWith("Other tickets") && g.list) {
        const m = lists.get(t.customer) ?? new Map();
        for (const x of g.list) m.set(x.href, x);
        lists.set(t.customer, m);
      }
    }
  }
  for (const [name, m] of lists) {
    const list = [...m.values()].sort((a, b) => b.href.localeCompare(a.href));
    out[name].others = { head: `Other tickets from ${name}`, rows: [], count: String(list.length), list };
  }
  // Customers with no tickets yet: what their contract says.
  for (const p of PEOPLE) {
    if (out[p.company]) continue;
    const ct = CONTRACTS.find((c) => c.customer === p.company && c.title.endsWith("plan subscription"));
    const plan = ct?.title.split(" ")[0] ?? "Scale";
    const owner = ct?.owner ?? p.owner;
    out[p.company] = {
      plan,
      others: null,
      rows: [
        { icon: "circle-user", label: "Company", value: { kind: "company", text: p.company, href: `/customers/${p.mapId}`, mesh: p.mesh } },
        ...(ct ? [{ icon: "file-pen-line", label: "Contract", value: { kind: "link2" as const, text: plan, sub: `${ct.id} · renews ${ct.due}`, href: `/contracts/${ct.id}` } }] : []),
        { icon: "circle-dollar-sign", label: "Owes", value: { kind: "text", text: "Nothing due", className: "text-textMuted" } },
        { icon: "layers", label: "Owner", value: { kind: "person", text: owner, avatar: TEAM[owner] ?? null } },
      ],
    };
  }
  return out;
}
