// Settings › Pipeline: lead stages, lost reasons and lead sources.
import type { Colour } from "@/components/settings-b/tones";

export type LeadStage = { id: string; name: string; colour: Colour; describe: string; probability: number; count: number; locked?: boolean };

export const LEAD_STAGES: LeadStage[] = [
  { id: "new", name: "New", colour: "gray", describe: "Just came in, not qualified yet", probability: 10, count: 8 },
  { id: "qualified", name: "Qualified", colour: "blue", describe: "Has a need, a budget and someone who decides", probability: 25, count: 8 },
  { id: "proposal", name: "Proposal", colour: "violet", describe: "A proposal or quote is with them", probability: 50, count: 6 },
  { id: "negotiation", name: "Negotiation", colour: "amber", describe: "Agreeing terms, price and a start date", probability: 75, count: 6 },
  { id: "won", name: "Won", colour: "green", describe: "Became a customer with a contract", probability: 100, count: 45, locked: true },
  { id: "lost", name: "Lost", colour: "red", describe: "Didn't go ahead; can be reopened", probability: 0, count: 15, locked: true },
];

export const LOST_REASONS = ["Price", "Timing", "Chose a competitor", "No budget", "No response", "Other"];

export const LEAD_SOURCES: { id: string; name: string; count: number }[] = [
  { id: "website", name: "Website form", count: 29 },
  { id: "referral", name: "Referral", count: 18 },
  { id: "email", name: "Email", count: 7 },
  { id: "event", name: "Event", count: 13 },
  { id: "outbound", name: "Outbound", count: 15 },
  { id: "partner", name: "Partner", count: 6 },
  { id: "import", name: "Import", count: 0 },
];
