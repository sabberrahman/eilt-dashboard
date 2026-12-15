import { redirect } from "next/navigation";

// The reference opens Settings on Profile.
export default function SettingsIndexPage() {
  redirect("/settings/profile");
}
