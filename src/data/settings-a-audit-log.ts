// Sample data for Settings · Audit log: who changed what, grouped by day (the demo clock reads Tue Oct 27, 2026).
export type AuditCategory = "People" | "Settings" | "Billing" | "Security" | "Records" | "Apps";

export type AuditEvent = {
  id: string;
  day: string;
  initials: string;
  actor: string;
  action: string;
  target: string;
  category: AuditCategory;
  ip: string;
  time: string;
};

export const AUDIT_CATEGORIES: AuditCategory[] = ["People", "Settings", "Billing", "Security", "Records", "Apps"];

export const AUDIT_EVENTS: AuditEvent[] = [
  { id: "e1", day: "Today", initials: "JM", actor: "Jane Moore", action: "exported customers to CSV", target: "52 customers", category: "Records", ip: "73.162.4.18", time: "3:02 PM" },
  { id: "e2", day: "Today", initials: "WF", actor: "Workflow", action: "ran Renewal reminders", target: "8 contracts", category: "Records", ip: "—", time: "9:00 AM" },
  { id: "e3", day: "Yesterday", initials: "VH", actor: "Veronica Han", action: "connected Slack", target: "#renewals", category: "Apps", ip: "73.162.4.22", time: "5:44 PM" },
  { id: "e4", day: "Yesterday", initials: "JH", actor: "John Harry", action: "signed contract", target: "CT-1005", category: "Records", ip: "98.42.11.7", time: "11:10 AM" },
  { id: "e5", day: "Sunday, Oct 25", initials: "JM", actor: "Jane Moore", action: "invited", target: "marco@locally.inc", category: "People", ip: "73.162.4.18", time: "9:30 AM" },
  { id: "e6", day: "Saturday, Oct 24", initials: "JM", actor: "Jane Moore", action: "changed role", target: "Veronica Han → Admin", category: "People", ip: "73.162.4.18", time: "2:20 PM" },
  { id: "e7", day: "Thursday, Oct 22", initials: "JM", actor: "Jane Moore", action: "turned on two-factor", target: "Own account", category: "Security", ip: "73.162.4.18", time: "8:55 AM" },
  { id: "e8", day: "Sunday, Oct 18", initials: "JK", actor: "James Karen Baker", action: "updated billing email", target: "billing@locally.inc", category: "Billing", ip: "24.5.88.140", time: "4:00 PM" },
  { id: "e9", day: "Thursday, Oct 15", initials: "LS", actor: "Lily Sinh Katty", action: "deleted task", target: "Send Q3 usage report", category: "Records", ip: "67.180.2.9", time: "10:31 AM" },
  { id: "e10", day: "Friday, Oct 9", initials: "JM", actor: "Jane Moore", action: "changed payment terms", target: "Net 15 → Net 30", category: "Settings", ip: "73.162.4.18", time: "12:12 PM" },
  { id: "e11", day: "Friday, Oct 2", initials: "JM", actor: "Jane Moore", action: "renewed plan", target: "Pro · yearly", category: "Billing", ip: "73.162.4.18", time: "9:00 AM" },
  { id: "e12", day: "Thursday, Oct 1", initials: "VH", actor: "Veronica Han", action: "signed in from a new device", target: "Edge on Windows", category: "Security", ip: "113.161.4.2", time: "8:00 AM" },
];
