import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeadRecord } from "@/components/leads/LeadRecord";
import { LEADS, leadById } from "@/data/leads";

export function generateStaticParams() {
  return LEADS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `${leadById(id)?.company ?? "Lead"} · Poneglyph` };
}

/** Sample leads and ones made in "New lead" this session (LD-1089 and up) both open here. */
export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^LD-\d{4,}$/.test(id)) notFound();
  return <LeadRecord id={id} />;
}
