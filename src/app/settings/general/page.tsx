import type { Metadata } from "next";
import { GeneralSettings } from "@/components/settings/general/GeneralSettings";

export const metadata: Metadata = { title: "General · Settings · Poneglyph" };

export default function GeneralSettingsPage() {
  return <GeneralSettings />;
}
