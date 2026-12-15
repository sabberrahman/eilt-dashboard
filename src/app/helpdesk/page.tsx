import type { Metadata } from "next";
import { HelpdeskView } from "@/components/helpdesk/HelpdeskView";

export const metadata: Metadata = { title: "Helpdesk · Poneglyph" };

export default function Page() {
  return <HelpdeskView />;
}
