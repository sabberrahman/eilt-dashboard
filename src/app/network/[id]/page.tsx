import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PersonRecord } from "@/components/network/PersonRecord";
import { PEOPLE } from "@/data/network";

export function generateStaticParams() {
  return PEOPLE.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `${PEOPLE.find((p) => p.id === id)?.name ?? "Person"} · Network · Poneglyph` };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!PEOPLE.some((p) => p.id === id)) notFound();
  return (
    <Suspense>
      <PersonRecord id={id} />
    </Suspense>
  );
}
