import type { Metadata } from "next";
import { ProfileSettings } from "@/components/settings/profile/ProfileSettings";

export const metadata: Metadata = { title: "Profile · Settings · Poneglyph" };

export default function ProfileSettingsPage() {
  return <ProfileSettings />;
}
