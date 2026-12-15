"use client";

// A contract made with the New contract wizard in this tab (not in the sample data).
import { useEffect } from "react";
import { notFound } from "next/navigation";
import { FilePlusCorner } from "lucide-react";
import type { ContractDetail as C } from "@/data/contracts-types";
import { takeArrivalToast, useCreated } from "@/components/quotes/created";
import { notify } from "@/components/quotes/Toast";
import { ContractDetail } from "./ContractDetail";

export function CreatedContract({ id, next }: { id: string; next?: string }) {
  const c = useCreated<C>("contracts", id);
  useEffect(() => {
    const m = c && takeArrivalToast();
    if (m) notify(<FilePlusCorner />, m);
  }, [c]);
  if (c === undefined) notFound();
  if (!c) return null;
  return <ContractDetail key={id} c={c} next={next} />;
}
