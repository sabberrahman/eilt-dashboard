"use client";

// A quote made with the New quote wizard in this tab (not in the sample data).
import { notFound } from "next/navigation";
import type { QuoteDetail as Q } from "@/data/quotes-types";
import { QuoteDetail } from "./QuoteDetail";
import { useCreated } from "./created";

export function CreatedQuote({ id, next }: { id: string; next?: string }) {
  const q = useCreated<Q>("quotes", id);
  if (q === undefined) notFound();
  if (!q) return null;
  return <QuoteDetail key={id} q={q} next={next} />;
}
