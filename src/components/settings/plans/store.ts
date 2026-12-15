"use client";

// The workspace subscription, shared by Plans and Billing for the session.
import { useSyncExternalStore } from "react";
import type { Cycle, PlanId } from "@/data/settings-a-plans";

type Sub = { plan: PlanId; cycle: Cycle };

let sub: Sub = { plan: "pro", cycle: "yearly" };
const listeners = new Set<() => void>();

export function setSubscription(patch: Partial<Sub>) {
  sub = { ...sub, ...patch };
  listeners.forEach((l) => l());
}

export function useSubscription() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => sub,
    () => sub,
  );
}
