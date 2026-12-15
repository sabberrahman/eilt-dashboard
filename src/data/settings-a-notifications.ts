// Notifications sample data: four channels, their presets and the update types a channel can carry.

export type ChannelId = "inbox" | "email" | "browser" | "slack";
export type PresetId = "default" | "focused" | "replies" | "custom" | "off";
export type UpdateType = "replies" | "payments" | "leads" | "contracts" | "tasks" | "helpdesk";

export const UPDATE_TYPES: { id: UpdateType; label: string; description: string; inboxCount: number }[] = [
  { id: "replies", label: "Customer replies", description: "Replies and new messages from contacts", inboxCount: 37 },
  { id: "payments", label: "Payments & invoices", description: "Payments, refunds, pending transfers, overdue invoices", inboxCount: 24 },
  { id: "leads", label: "Leads", description: "Leads assigned to you, won, lost or gone quiet", inboxCount: 6 },
  { id: "contracts", label: "Contracts & renewals", description: "Signatures and renewals coming up", inboxCount: 19 },
  { id: "tasks", label: "Tasks & workflows", description: "Tasks due today or late, workflow updates", inboxCount: 15 },
  { id: "helpdesk", label: "Helpdesk", description: "Tickets assigned to you, customer replies, targets due or missed, ratings", inboxCount: 28 },
];

const ALL = UPDATE_TYPES.map((t) => t.id);

/** Menu presets in order. `types` is what the preset delivers (custom uses the channel's own picks). */
export const PRESETS: { id: Exclude<PresetId, "off">; label: string; description: string; types?: UpdateType[] }[] = [
  { id: "default", label: "Default", description: "Poneglyph's recommended settings", types: ALL },
  { id: "focused", label: "Focused", description: "Keep track of work without attention overload", types: ["replies", "payments"] },
  { id: "replies", label: "Customer replies only", description: "Only replies and messages from contacts", types: ["replies"] },
  { id: "custom", label: "Custom", description: "Choose which updates this channel gets" },
];

export const OFF = { label: "Off", menuLabel: "Disable notifications", description: "No notifications on this channel" };

export type ChannelState = { preset: PresetId; custom: UpdateType[] };

export const CHANNELS: { id: ChannelId; label: string; test: boolean; initial: ChannelState }[] = [
  { id: "inbox", label: "Inbox", test: false, initial: { preset: "default", custom: ALL } },
  { id: "email", label: "Email", test: true, initial: { preset: "focused", custom: ALL } },
  { id: "browser", label: "Browser", test: true, initial: { preset: "default", custom: ALL } },
  { id: "slack", label: "Slack", test: true, initial: { preset: "custom", custom: ["payments", "contracts"] } },
];

/** Half-hour steps for the daily summary and quiet hours. */
export const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
