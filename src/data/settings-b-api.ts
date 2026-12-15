// Settings › API: keys, webhooks and the quick-start request.
export type ApiKey = { id: string; name: string; access: "read" | "write"; prefix: string; created: string; lastUsed?: string };

export const ACCESS = [
  { value: "read", label: "Read only" },
  { value: "write", label: "Read and write" },
];

export const API_KEYS: ApiKey[] = [
  { id: "k1", name: "Data warehouse sync", access: "read", prefix: "acc_live_4f2a", created: "Aug 14, 2026", lastUsed: "Oct 27, 2026" },
  { id: "k2", name: "Website signup form", access: "write", prefix: "acc_live_9c1e", created: "May 2, 2026", lastUsed: "Oct 25, 2026" },
];

/** A key made today: the demo's "today" and a fresh random secret (32 hex characters). */
export const NEW_KEY_CREATED = "Oct 27, 2026";
export function newSecret() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return `acc_live_${[...bytes].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

export const EVENTS = ["contract.signed", "contract.renewing", "invoice.overdue", "payment.received", "customer.created", "task.completed"];

export type Webhook = { id: string; url: string; events: string[]; on: boolean };

export const WEBHOOKS: Webhook[] = [{ id: "w1", url: "https://hooks.locally.inc/accordion", events: ["contract.signed", "payment.received"], on: true }];

export const QUICK_START = 'curl https://api.poneglyph.app/v1/customers \\\n  -H "Authorization: Bearer acc_live_…"';
