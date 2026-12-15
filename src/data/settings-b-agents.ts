// Settings › AI agents: model, tone, instructions and the records each agent can read.
import type { AgentName } from "@/components/marks/AgentMark";

export type Tone = "friendly" | "concise" | "formal";
export type Model = "auto" | "fast" | "balanced" | "deep";

export const MODELS: { value: Model; label: string; short: string }[] = [
  { value: "auto", label: "Auto (best for the task)", short: "Auto" },
  { value: "fast", label: "Fast", short: "Fast" },
  { value: "balanced", label: "Balanced", short: "Balanced" },
  { value: "deep", label: "Deep reasoning", short: "Deep reasoning" },
];

export const TONES: Tone[] = ["friendly", "concise", "formal"];

export const SOURCES = ["Customers & people", "Contracts & tasks", "Balances & transactions", "Messages & notes"];

export type AgentConfig = { name: AgentName; role: string; model: Model; tone: Tone; instructions: string; reads: string[]; on: boolean; isDefault?: boolean };

export const AGENTS: AgentConfig[] = [
  { name: "Rune", role: "CRM assistant", model: "auto", tone: "friendly", instructions: "Answer from the records first. Keep emails short and end with one question.", reads: [...SOURCES], on: true, isDefault: true },
  { name: "Aether", role: "Research & market intel", model: "deep", tone: "concise", instructions: "Cite sources for market facts.", reads: ["Customers & people"], on: true },
  { name: "Syntax", role: "Data & reporting", model: "balanced", tone: "concise", instructions: "Show numbers in tables; round to the nearest dollar.", reads: ["Customers & people", "Contracts & tasks", "Balances & transactions"], on: true },
  { name: "Theo", role: "Finance & billing", model: "balanced", tone: "formal", instructions: "Never promise payment-plan changes without a human.", reads: ["Contracts & tasks", "Balances & transactions"], on: true },
  { name: "Clara", role: "Customer success", model: "fast", tone: "friendly", instructions: "Flag at-risk accounts with a reason.", reads: ["Customers & people", "Contracts & tasks", "Messages & notes"], on: true },
];

export const KEEP_FOR = [
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "365", label: "1 year" },
];
