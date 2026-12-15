import type { Metadata } from "next";
import { TrashSettings } from "@/components/settings/trash/TrashSettings";

export const metadata: Metadata = { title: "Trash · Settings · Poneglyph" };

export default function TrashSettingsPage() {
  return <TrashSettings />;
}
