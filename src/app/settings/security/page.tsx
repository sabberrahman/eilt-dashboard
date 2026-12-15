import type { Metadata } from "next";
import { SecuritySettings } from "@/components/settings/security/SecuritySettings";

export const metadata: Metadata = { title: "Security & Permissions · Settings · Poneglyph" };

export default function SecuritySettingsPage() {
  return <SecuritySettings />;
}
