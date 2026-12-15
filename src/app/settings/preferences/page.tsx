import type { Metadata } from "next";
import { PreferencesSettings } from "@/components/settings/preferences/PreferencesSettings";

export const metadata: Metadata = { title: "Preferences · Settings · Poneglyph" };

export default function PreferencesSettingsPage() {
  return <PreferencesSettings />;
}
