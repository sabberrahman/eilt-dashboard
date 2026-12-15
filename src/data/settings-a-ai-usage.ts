// Sample data for Settings · AI usage: October 2026 credits (the demo clock reads Tue Oct 27).
import type { AgentName } from "@/components/marks/AgentMark";

export const INCLUDED_CREDITS = 20_000;
export const ALERT_AT = 0.8;
export const MONTH = { short: "Oct", year: 2026, days: 31, resets: "Nov 1" };

/** Credits used on Oct 1 … Oct 27. */
export const DAILY_CREDITS = [833, 617, 60, 183, 643, 441, 489, 748, 733, 132, 245, 815, 610, 437, 588, 654, 60, 61, 764, 770, 583, 651, 788, 162, 60, 561, 672];

export const BY_AGENT: { agent: AgentName; credits: number }[] = [
  { agent: "Rune", credits: 7420 },
  { agent: "Clara", credits: 2960 },
  { agent: "Aether", credits: 2180 },
  { agent: "Theo", credits: 1540 },
  { agent: "Syntax", credits: 1090 },
];

export const BY_FEATURE: { feature: string; runs: number; credits: number }[] = [
  { feature: "Chat with agents", runs: 412, credits: 6830 },
  { feature: "Contract summaries", runs: 96, credits: 2410 },
  { feature: "Email drafts", runs: 188, credits: 2160 },
  { feature: "Workflow runs", runs: 61, credits: 2090 },
  { feature: "Model Fusion", runs: 34, credits: 1700 },
];

export const OVERAGE = [
  { value: "pause", label: "Pause agents until reset" },
  { value: "allow", label: "Allow overage ($8 per 1,000)" },
];
