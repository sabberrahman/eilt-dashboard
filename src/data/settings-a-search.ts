// Settings quick search: every page ("Open …") plus the settings people look for most,
// each with the words it also answers to. Rows on the pages carry id="setting-<key>".
import { SETTINGS_LINKS, type SettingsLink } from "./settings-a-nav";

type Entry = { label: string; key?: string; kw: string[] };

/** Page label (as in the sidebar) → its settings, in page order. */
const INDEX: Record<string, Entry[]> = {
  Profile: [
    { label: "Avatar", key: "avatar", kw: ["photo", "picture", "colour"] },
    { label: "Full name", key: "name", kw: ["display name"] },
    { label: "Job title", key: "title", kw: ["position", "role"] },
    { label: "Email address", key: "email", kw: ["login", "mail address"] },
    { label: "Phone number", key: "phone", kw: ["mobile"] },
    { label: "Time zone", key: "timezone", kw: ["timezone", "clock", "region"] },
    { label: "Working hours", key: "working-hours", kw: ["availability", "schedule"] },
    { label: "Working days", key: "working-days", kw: ["schedule", "week"] },
  ],
  Preferences: [
    { label: "Theme", key: "theme", kw: ["appearance", "dark mode", "light mode", "colour"] },
    { label: "Theme colour", key: "theme-colour", kw: ["accent", "color", "brand", "primary button", "chart", "blue", "violet", "green"] },
    { label: "Font", key: "font", kw: ["typeface", "typography", "geist", "mono", "jetbrains", "source serif", "literata"] },
    { label: "Density", key: "density", kw: ["compact", "comfortable", "spacing", "size"] },
    { label: "Reduce motion", key: "reduce-motion", kw: ["animation", "accessibility"] },
    { label: "Date format", key: "date-format", kw: ["dates", "locale"] },
  ],
  Notifications: [
    { label: "Inbox notifications", key: "inbox", kw: ["feed", "updates"] },
    { label: "Email notifications", key: "email", kw: ["mail"] },
    { label: "Browser notifications", key: "browser", kw: ["desktop", "push"] },
    { label: "Slack notifications", key: "slack", kw: ["channel"] },
    { label: "Daily summary", key: "daily-summary", kw: ["digest", "morning summary"] },
    { label: "Quiet hours", key: "quiet-hours", kw: ["do not disturb", "mute"] },
  ],
  General: [
    { label: "Workspace logo", key: "logo", kw: ["avatar", "icon", "colour"] },
    { label: "Workspace name", key: "workspace-name", kw: ["company", "rename"] },
    { label: "Workspace URL", key: "workspace-url", kw: ["address", "domain", "link", "slug"] },
    { label: "Currency", key: "currency", kw: ["money", "usd", "eur"] },
    { label: "Fiscal year", key: "fiscal-year", kw: ["financial year", "start"] },
    { label: "Payment terms", key: "payment-terms", kw: ["net 30", "due", "invoice"] },
    { label: "Renewal window", key: "renewal-window", kw: ["renewals", "expiring", "days"] },
    { label: "Custom branding", key: "branding", kw: ["white label", "logo", "enterprise"] },
    { label: "Transfer ownership", key: "transfer", kw: ["owner"] },
    { label: "Delete workspace", key: "delete-workspace", kw: ["danger", "remove"] },
  ],
  People: [{ label: "Members", key: "members", kw: ["invite", "people", "users", "roles"] }],
  Plans: [{ label: "Change plan", key: "plan", kw: ["upgrade", "downgrade", "subscription", "pricing"] }],
  Billing: [
    { label: "Subscription", key: "subscription", kw: ["plan", "seats"] },
    { label: "Billing email", key: "billing-email", kw: ["invoice email"] },
    { label: "Billing address", key: "billing-address", kw: ["invoice", "vat"] },
    { label: "Invoice memo", key: "invoice-memo", kw: ["po number", "vat"] },
    { label: "Invoice emails", key: "invoice-emails", kw: ["receipts"] },
  ],
  "AI Usage": [
    { label: "AI credits", key: "allowance", kw: ["tokens", "usage", "allowance"] },
    { label: "AI usage alert", key: "ai-alert", kw: ["limit", "80%"] },
    { label: "When credits run out", key: "ai-overage", kw: ["cap", "limit", "overage"] },
  ],
  "Security & Permissions": [
    { label: "Two-factor authentication", key: "two-factor", kw: ["2fa", "mfa", "authenticator", "password"] },
    { label: "Single sign-on", key: "sso", kw: ["sso", "saml", "okta"] },
    { label: "Session timeout", key: "session-timeout", kw: ["inactivity", "sign out"] },
    { label: "Allowed email domains", key: "allowed-domains", kw: ["join", "domain"] },
    { label: "Role permissions", key: "permissions", kw: ["admin", "member", "guest", "access"] },
  ],
  "Audit Log": [{ label: "Audit log", key: "events", kw: ["activity", "events", "history"] }],
  Trash: [{ label: "Trash retention", key: "retention", kw: ["deleted", "restore"] }],
  Sidebar: [
    { label: "Main items", key: "main-items", kw: ["hide", "home", "inbox", "messages"] },
    { label: "Section name", key: "section-name", kw: ["rename section"] },
    { label: "Reorder items", key: "section-items", kw: ["drag", "custom", "show", "hide"] },
    { label: "Shortcut hints", key: "shortcuts", kw: ["keyboard", "kbd", "hotkeys"] },
    { label: "Show counts", key: "counts", kw: ["badges", "numbers", "unread"] },
  ],
  "Custom Fields": [{ label: "Custom fields", key: "field-f1", kw: ["properties", "attributes"] }],
  Tags: [{ label: "Customer tags", key: "tags", kw: ["labels", "colours"] }],
  Pipeline: [
    { label: "Lead stages", key: "lead-stages", kw: ["pipeline", "qualified", "proposal", "negotiation", "probability"] },
    { label: "Lost reasons", key: "lost-reasons", kw: ["why lost"] },
    { label: "Lead sources", key: "lead-sources", kw: ["referral", "event", "website"] },
  ],
  Quotes: [
    { label: "Quote numbers and validity", key: "quote-numbers", kw: ["prefix", "validity", "expiry", "days", "proposal"] },
    { label: "Quote signatures and terms", key: "quote-acceptance", kw: ["accept", "e-sign", "terms"] },
  ],
  Helpdesk: [
    { label: "Helpdesk queues", key: "helpdesk-queues", kw: ["support", "tickets", "billing", "technical"] },
    { label: "Business hours", key: "helpdesk-hours", kw: ["working days", "support hours", "sla"] },
    { label: "Support targets by plan", key: "helpdesk-targets", kw: ["sla", "reply", "response", "resolve", "tickets"] },
    { label: "Saved replies", key: "helpdesk-replies", kw: ["canned", "macros", "templates"] },
    { label: "Support address and ratings", key: "helpdesk-more", kw: ["inbox", "csat", "survey"] },
  ],
  "Contract Stages": [{ label: "Contract stages", key: "stages", kw: ["draft", "signed", "status", "pipeline"] }],
  Workflows: [],
  "AI Agents": [
    { label: "AI agents", key: "agents", kw: ["rune", "aether", "syntax", "theo", "clara", "model", "tone"] },
    { label: "Conversation memory", key: "memory-days", kw: ["history"] },
  ],
  "App Library": [],
  "Imports / Exports": [
    { label: "Import customers", key: "import", kw: ["csv", "upload", "migrate", "hubspot"] },
    { label: "Export data", key: "backup", kw: ["download", "backup", "csv", "json"] },
  ],
  API: [
    { label: "API keys", key: "api-keys", kw: ["developer", "token"] },
    { label: "Webhooks", key: "webhooks", kw: ["endpoint", "events"] },
  ],
  Email: [
    { label: "Email integration", key: "email-enabled", kw: ["gmail", "outlook", "inbox"] },
    { label: "Connected mailbox", key: "mailbox", kw: ["gmail", "outlook"] },
    { label: "Email signature", key: "signature", kw: ["sign-off"] },
    { label: "BCC logging address", key: "bcc", kw: ["bcc"] },
    { label: "Track email opens", key: "track-opens", kw: ["read receipts"] },
    { label: "Who can see your synced emails", key: "email-visibility", kw: ["privacy", "sharing", "subject", "sync"] },
  ],
};

export type SearchHit = {
  key: string;
  /** What the row shows ("Open Profile", "Currency"). */
  text: string;
  /** [start, end) of the matched part of `text`, if the match is in the name. */
  mark?: [number, number];
  href: string;
  score: number;
};

export type SearchGroup = { label: string; icon: SettingsLink["icon"]; hits: SearchHit[] };

const words = (s: string) => s.split(/[\s/&-]+/).filter(Boolean);

/** How well `q` fits a name: 4 starts it, 3 starts a word, 2 is inside it, 0 no. */
function nameScore(name: string, q: string) {
  const n = name.toLowerCase();
  if (n.startsWith(q)) return 4;
  if (q.length < 2) return 0;
  if (words(n).some((w) => w.startsWith(q))) return 3;
  return n.includes(q) ? 2 : 0;
}

function keywordScore(kw: string[], q: string) {
  return kw.some((k) => (q.length < 2 ? k.startsWith(q) : k.includes(q))) ? 1 : 0;
}

/** Groups in page order, the best-matching pages first; rows best first within a page. */
export function searchSettings(query: string): SearchGroup[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const groups: (SearchGroup & { best: number; order: number })[] = [];
  SETTINGS_LINKS.forEach((link, order) => {
    const hits: SearchHit[] = [];
    const open = `Open ${link.label}`;
    const ps = nameScore(link.label, q);
    if (ps) {
      const at = link.label.toLowerCase().indexOf(q);
      hits.push({ key: link.href, text: open, href: link.href, score: ps, mark: [5 + at, 5 + at + q.length] });
    }
    for (const e of INDEX[link.label] ?? []) {
      const s = nameScore(e.label, q) || keywordScore(e.kw, q);
      if (!s) continue;
      const at = s > 1 ? e.label.toLowerCase().indexOf(q) : -1;
      hits.push({
        key: `${link.href}#${e.key ?? e.label}`,
        text: e.label,
        href: e.key ? `${link.href}#${e.key}` : link.href,
        score: s,
        mark: at >= 0 ? [at, at + q.length] : undefined,
      });
    }
    if (!hits.length) return;
    hits.sort((a, b) => b.score - a.score);
    groups.push({ label: link.label, icon: link.icon, hits, best: hits[0].score, order });
  });
  groups.sort((a, b) => b.best - a.best || a.order - b.order);
  return groups.map(({ label, icon, hits }) => ({ label, icon, hits }));
}
