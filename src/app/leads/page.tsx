import type { Metadata } from "next";
import { LeadsView } from "@/components/leads/LeadsView";

export const metadata: Metadata = { title: "Leads · Poneglyph" };

export default function LeadsPage() {
  return <LeadsView />;
}
