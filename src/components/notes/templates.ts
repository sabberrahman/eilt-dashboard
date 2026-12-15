// New-note templates and the "Write with AI" draft (copied from the reference demo's output).
import type { NoteBlock } from "@/data/notes";
import { ACCOUNT_FACTS } from "@/data/notes-ai";
import { linkOptionsFor } from "@/data/notes-links";
import type { NoteState } from "./model";

const outline = (...heads: string[]): NoteBlock[] => heads.flatMap((t) => [{ k: "h2" as const, t }, { k: "li" as const, t: "" }]);

export const TEMPLATES: Record<string, { title: string; blocks: NoteBlock[] }> = {
  "Meeting notes": { title: "Meeting notes", blocks: outline("Attendees", "What we discussed", "Decisions", "Next steps") },
  "Discovery call": { title: "Discovery call", blocks: outline("Their goals", "Current tools", "Pain points", "Budget and timing") },
  "Renewal check-in": { title: "Renewal check-in", blocks: outline("Health", "Risks", "Expansion ideas", "Renewal plan") },
  "Quarterly business review": { title: "Quarterly business review", blocks: outline("Results this quarter", "Goals next quarter", "Asks from the customer") },
};

export type DraftStep = { section: string; block: NoteBlock };

const MONTHS: Record<string, string> = {
  Jan: "January", Feb: "February", Mar: "March", Apr: "April", May: "May", Jun: "June",
  Jul: "July", Aug: "August", Sep: "September", Oct: "October", Nov: "November", Dec: "December",
};
const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const daysOut = (due: string) => Number(/in (\d+) days?/.exec(due)?.[1] ?? Infinity);

/** The agent's account summary, written from the customer's records the way theirs words it. */
export function aiDraft(note: NoteState): DraftStep[] {
  const f = ACCOUNT_FACTS[note.customer];
  const s = (section: string, ...blocks: NoteBlock[]) => blocks.map((block) => ({ section, block }));
  if (!f) return fallbackDraft(note, s);
  const live = f.contracts.filter((c) => c.status === "Active" || c.status === "Expiring");
  const main = live[0] ?? f.contracts[0];
  const [mon, year] = f.founded.split(" ");
  const short = note.customer.split(" ")[0];
  const value = live.reduce((t, c) => t + c.value, 0);
  const seats = main?.seats ?? 0;
  const mood = f.overdue.length ? "needs attention" : f.rating === "Excellent" || f.rating === "Good" ? "healthy" : "steady";
  const soon = main && daysOut(main.due) <= 60;
  const down = f.tone === "down";
  const first = f.founder.split(" ")[0];
  return [
    ...s(
      "Overview",
      { k: "img", t: note.customer, sub: `Account summary · ${f.city}` },
      { k: "h2", t: "Overview" },
      {
        k: "p",
        t: `${note.customer} is a ${f.employees} person team based in ${f.location}, founded in ${MONTHS[mon] ?? mon} ${year} by ${f.founder}. ${short}, based in ${f.city}, focuses on creating innovative software solutions for experienced teams.`,
      },
      {
        k: "p",
        t: `Overall the account looks ${mood}. They run ${plural(live.length, "live contract")} worth ${money(value)} a year across ${seats} seats. Growth is ${f.growth} and the team rates the relationship as ${f.rating.toLowerCase()}.`,
      },
    ),
    ...s(
      "Account at a glance",
      { k: "h2", t: "Account at a glance" },
      ...(main
        ? [
            `Main contract: ${main.title} (${main.id}), ${main.status.toLowerCase()}`,
            `Plan: ${main.plan}, ${main.seats} seats, billed ${main.billing}`,
            `Value: ${money(main.value)} a year`,
            `Renewal: ${main.renews} (${main.due}), ${main.auto ? "auto-renews" : "manual renewal"}`,
            `Account owner: ${main.owner}`,
          ]
        : []
      ).map((t) => ({ k: "li" as const, t })),
      { k: "li", t: `Tags: ${f.tags.join(", ")}` },
    ),
    ...s(
      "Relationship",
      { k: "h2", t: "Relationship" },
      { k: "p", t: `There ${f.topics.length === 1 ? "is 1 conversation" : `are ${f.topics.length} conversations`} on record. The most recent topics were:` },
      ...f.topics.map((t) => ({ k: "li" as const, t })),
    ),
    ...s(
      "Billing",
      { k: "h2", t: "Billing" },
      { k: "li", t: `${plural(f.paid[0], "paid invoice")}, ${money(f.paid[1])} collected` },
      { k: "li", t: `${f.open[0]} open, ${money(f.open[1])} not yet due` },
      { k: "li", t: f.overdue.length ? `${f.overdue.length} overdue, ${money(f.overdueSum)} to chase` : "Nothing overdue" },
    ),
    ...s(
      "Health and risks",
      { k: "img", t: down ? "Growth has slowed" : "Growing steadily", sub: `${f.growth === "New" ? "New" : f.growth} growth · ${f.rating} rating` },
      { k: "h2", t: "Health and risks" },
      { k: "li", t: f.overdue.length ? `Overdue balance of ${money(f.overdueSum)}; a friendly reminder should go out this week` : "Payments are on time" },
      { k: "li", t: soon ? `Renewal is close (${main.due}); start the conversation now` : "Renewal is comfortably far out" },
      { k: "li", t: down ? "Growth has slowed; check in on their priorities" : "Team is growing, which usually means more seats" },
    ),
    ...s(
      "Opportunities",
      { k: "h2", t: "Opportunities" },
      { k: "li", t: `Expand seats as the ${f.employees} person team grows` },
      { k: "li", t: main?.plan === "Enterprise" ? "Offer premium support and a quarterly business review" : `Move from ${main?.plan ?? "their plan"} to the next plan for advanced workflows` },
      { k: "li", t: "Introduce workflow automation to save their team time" },
    ),
    ...s(
      "Next steps",
      { k: "h2", t: "Next steps" },
      ...f.overdue.map((id) => ({ k: "ol" as const, t: `Chase payment for ${id}` })),
      ...f.contracts.filter((c) => c.status === "Awaiting signature").map((c) => ({ k: "ol" as const, t: `Follow up on signature for ${c.id}` })),
      ...(soon ? [{ k: "ol" as const, t: `Prepare renewal quote for ${main.id}` }] : []),
      ...(main?.plan === "Enterprise" && !f.meetings ? [{ k: "ol" as const, t: "Schedule quarterly business review" }] : []),
      { k: "ol", t: "Confirm their priorities for next quarter" },
      { k: "ol", t: `Share an updated proposal with ${first}` },
    ),
  ];
}

/** Customers without records in the sample (none today): a short summary from the linked records. */
function fallbackDraft(note: NoteState, s: (section: string, ...blocks: NoteBlock[]) => DraftStep[]): DraftStep[] {
  const links = linkOptionsFor(note.customer);
  const messages = links.find((g) => g.kind === "message")?.items ?? [];
  return [
    ...s("Overview", { k: "img", t: note.customer, sub: "Account summary" }, { k: "h2", t: "Overview" }, { k: "p", t: `${note.customer} is one of your accounts.` }),
    ...s(
      "Relationship",
      { k: "h2", t: "Relationship" },
      { k: "p", t: `There ${messages.length === 1 ? "is 1 conversation" : `are ${messages.length} conversations`} on record. The most recent topics were:` },
      ...messages.map((m) => ({ k: "li" as const, t: m.title })),
    ),
    ...s("Next steps", { k: "h2", t: "Next steps" }, { k: "ol", t: "Confirm their priorities for next quarter" }),
  ];
}
