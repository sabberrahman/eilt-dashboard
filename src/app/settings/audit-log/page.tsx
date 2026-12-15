import type { Metadata } from "next";
import { AuditLogSettings } from "@/components/settings/audit-log/AuditLogSettings";

export const metadata: Metadata = { title: "Audit Log · Settings · Poneglyph" };

export default function AuditLogSettingsPage() {
  return <AuditLogSettings />;
}
