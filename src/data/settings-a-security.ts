// Sample data for Settings · Security & permissions: timeouts, who can join, role grid and signed-in devices.
export const SESSION_TIMEOUTS = [
  { value: "1", label: "1 day" },
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
];

export const ALLOWED_DOMAINS = ["locally.inc"];

export const ROLES = ["Owner", "Admin", "Member", "Guest"] as const;
export type Role = (typeof ROLES)[number];

/** Each permission with the roles that have it. Owners always have everything and can't be changed. */
export const PERMISSIONS: { label: string; roles: Role[] }[] = [
  { label: "View and edit customers, contracts and tasks", roles: ["Owner", "Admin", "Member"] },
  { label: "See balances, transactions and invoices", roles: ["Owner", "Admin", "Member"] },
  { label: "Export data to CSV", roles: ["Owner", "Admin"] },
  { label: "Create and edit workflows", roles: ["Owner", "Admin", "Member"] },
  { label: "Connect apps and manage API keys", roles: ["Owner", "Admin"] },
  { label: "Invite people and change roles", roles: ["Owner", "Admin"] },
  { label: "Manage plan and billing", roles: ["Owner"] },
  { label: "View records shared with them", roles: ["Owner", "Admin", "Member", "Guest"] },
];

export type Device = "laptop" | "phone" | "tablet";

export const SESSIONS: { id: string; name: string; device: Device; place: string; seen: string; current?: boolean }[] = [
  { id: "s1", name: "Chrome on macOS", device: "laptop", place: "San Francisco, US", seen: "Active now", current: true },
  { id: "s2", name: "Poneglyph for iPhone", device: "phone", place: "San Francisco, US", seen: "Today, 8:12 AM" },
  { id: "s3", name: "Safari on iPad", device: "tablet", place: "Oakland, US", seen: "Oct 24" },
  { id: "s4", name: "Edge on Windows", device: "laptop", place: "Ho Chi Minh City, VN", seen: "Oct 19" },
];
