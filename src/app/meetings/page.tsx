import type { Metadata } from "next";
import { MeetingsView } from "@/components/meetings/MeetingsView";

export const metadata: Metadata = { title: "Meetings · Poneglyph" };

export default function MeetingsPage() {
  return <MeetingsView />;
}
