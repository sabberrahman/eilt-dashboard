import type { Metadata } from "next";
import { AiUsageSettings } from "@/components/settings/ai-usage/AiUsageSettings";

export const metadata: Metadata = { title: "AI Usage · Settings · Poneglyph" };

export default function AiUsageSettingsPage() {
  return <AiUsageSettings />;
}
