// Sample data for the /system specimens (copied from the reference Leads table).
import type { Mesh, TintTone } from "@/components/ui";

export type SampleLead = {
  id: string;
  company: string;
  mesh: Mesh;
  upsell?: boolean;
  stage: string;
  tone: TintTone;
  value: string;
  probability: number;
  close: string;
  contact: string;
  role: string;
  nextStep: string;
  source: string;
  owner: string;
  ownerAvatar: number;
  activity: string;
};

export const LEADS: SampleLead[] = [
  { id: "LD-1001", company: "NexGen Solutions", mesh: 6, upsell: true, stage: "Qualified", tone: "blue", value: "$70,800", probability: 25, close: "Dec 28, 2026", contact: "Veronica Han", role: "Founder & CEO", nextStep: "Show the Enterprise features", source: "Referral", owner: "Lily Sinh Katty", ownerAvatar: 17, activity: "Today" },
  { id: "LD-1002", company: "Tidal Apparel", mesh: 2, stage: "Negotiation", tone: "amber", value: "$18,000", probability: 75, close: "Nov 12, 2026", contact: "Yara Nielsen", role: "COO", nextStep: "Agree the start date", source: "Event", owner: "Veronica Han", ownerAvatar: 8, activity: "Today" },
  { id: "LD-1003", company: "Sparrow Logistics", mesh: 4, stage: "Negotiation", tone: "amber", value: "$111,360", probability: 75, close: "Nov 3, 2026", contact: "Uma Becker", role: "COO", nextStep: "Send the order form", source: "Event", owner: "Lily Sinh Katty", ownerAvatar: 17, activity: "Today" },
  { id: "LD-1004", company: "Nimbus Weather", mesh: 2, stage: "Proposal", tone: "violet", value: "$960", probability: 50, close: "Nov 24, 2026", contact: "Kenji Costa", role: "CEO", nextStep: "Follow up on the proposal", source: "Referral", owner: "Jane Moore", ownerAvatar: 3, activity: "Today" },
  { id: "LD-1005", company: "Juniper Legal", mesh: 3, stage: "Qualified", tone: "blue", value: "$7,920", probability: 25, close: "Dec 15, 2026", contact: "Tariq Silva", role: "VP Sales", nextStep: "Loop in their IT lead", source: "Partner", owner: "Jane Moore", ownerAvatar: 3, activity: "Today" },
  { id: "LD-1006", company: "Glacier Cloud", mesh: 4, stage: "New", tone: "neutral", value: "$12,240", probability: 10, close: "Dec 24, 2026", contact: "Wen Osei", role: "Head of Customer Success", nextStep: "Qualify on a first call", source: "Email", owner: "Lily Sinh Katty", ownerAvatar: 17, activity: "Today" },
];

// Token values from globals.css, light then dark.
export const COLOR_TOKENS: { name: string; cls: string; light: string; dark: string }[] = [
  { name: "appBg", cls: "bg-appBg", light: "#ffffff", dark: "#0a0a0a" },
  { name: "panelBg", cls: "bg-panelBg", light: "#f4f4f5", dark: "#171717" },
  { name: "card", cls: "bg-card", light: "#ffffff", dark: "#171717" },
  { name: "kbdBg", cls: "bg-kbdBg", light: "#e5e7eb", dark: "#262626" },
  { name: "sidebarBg", cls: "bg-sidebarBg", light: "#fafafa", dark: "#0f0f10" },
  { name: "sidebarActive", cls: "bg-sidebarActive", light: "#f0f0f1", dark: "#1f1f22" },
  { name: "textPrimary", cls: "bg-textPrimary", light: "#09090b", dark: "#fafafa" },
  { name: "textSubtle", cls: "bg-textSubtle", light: "#3f3f46", dark: "#e5e5e5" },
  { name: "textSecondary", cls: "bg-textSecondary", light: "#52525b", dark: "#a3a3a3" },
  { name: "textMuted", cls: "bg-textMuted", light: "#71717a", dark: "#8a8a8a" },
  { name: "borderDark", cls: "bg-borderDark", light: "#0000001a", dark: "#ffffff1a" },
  { name: "brand", cls: "bg-brand", light: "= textPrimary", dark: "= textPrimary" },
  { name: "brandFg", cls: "bg-brandFg", light: "= appBg", dark: "= appBg" },
  { name: "brandSoft", cls: "bg-brandSoft", light: "#0000000f", dark: "#ffffff14" },
  { name: "highlight", cls: "bg-highlight", light: "#3b82f6", dark: "#3b82f6" },
  { name: "destructive", cls: "bg-destructive", light: "#ef4444", dark: "#f87171" },
];

export const SERIES_TOKENS: { name: string; v: string; light: string; dark: string }[] = [
  { name: "--series-1", v: "var(--series-1)", light: "#2a78d6", dark: "#3987e5" },
  { name: "--series-2", v: "var(--series-2)", light: "#eb6834", dark: "#d95926" },
  { name: "--series-3", v: "var(--series-3)", light: "#1baf7a", dark: "#199e70" },
  { name: "--series-4", v: "var(--series-4)", light: "#eda100", dark: "#c98500" },
  { name: "--age-1", v: "var(--age-1)", light: "#86b6ef", dark: "#86b6ef" },
  { name: "--age-2", v: "var(--age-2)", light: "#5598e7", dark: "#5598e7" },
  { name: "--age-3", v: "var(--age-3)", light: "#2a78d6", dark: "#2a78d6" },
  { name: "--age-4", v: "var(--age-4)", light: "#1c5cab", dark: "#1c5cab" },
  { name: "--age-5", v: "var(--age-5)", light: "#104281", dark: "#104281" },
];

export const STICKY_TOKENS = ["yellow", "orange", "red", "pink", "violet", "blue", "cyan", "teal", "green", "lime", "gray", "white"];
