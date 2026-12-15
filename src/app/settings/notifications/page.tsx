import type { Metadata } from "next";
import { NotificationsSettings } from "@/components/settings/notifications/NotificationsSettings";

export const metadata: Metadata = { title: "Notifications · Settings · Poneglyph" };

export default function NotificationsSettingsPage() {
  return <NotificationsSettings />;
}
