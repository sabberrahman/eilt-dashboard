"use client";

// Records made in this browser tab by the New quote and New contract wizards. They live in
// sessionStorage so a new detail page survives client navigation and a reload of the tab.
import { useMemo, useSyncExternalStore } from "react";

type Kind = "quotes" | "contracts";
const KEY = "poneglyph:created";
const listeners = new Set<() => void>();
let cache: Record<Kind, Record<string, unknown>> | null = null;

function read(): Record<Kind, Record<string, unknown>> {
  if (cache) return cache;
  try {
    cache = { quotes: {}, contracts: {}, ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") };
  } catch {
    cache = { quotes: {}, contracts: {} };
  }
  return cache!;
}

/** Keep a new record, so its detail route can render it. */
export function saveCreated<T>(kind: Kind, id: string, record: T) {
  const all = read();
  cache = { ...all, [kind]: { ...all[kind], [id]: record } };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
  listeners.forEach((l) => l());
}

/** Next free id after the sample data and anything made in this tab ("QT-1067"). */
export function nextCreatedId(kind: Kind, prefix: string, known: string[]) {
  const ids = [...known, ...Object.keys(read()[kind])];
  const n = Math.max(...ids.map((i) => Number(i.slice(prefix.length + 1)) || 0));
  return `${prefix}-${n + 1}`;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The record made in this tab with that id: undefined while unknown, null on the server. */
export function useCreated<T>(kind: Kind, id: string): T | undefined | null {
  return useSyncExternalStore(
    subscribe,
    () => read()[kind][id] as T | undefined,
    () => null,
  );
}

const NONE: Record<string, unknown> = {};

/** Every record of that kind made in this tab, oldest first (empty on the server). */
export function useCreatedAll<T>(kind: Kind): T[] {
  const map = useSyncExternalStore(
    subscribe,
    () => read()[kind],
    () => NONE,
  );
  return useMemo(() => Object.values(map) as T[], [map]);
}

// A toast to show once the new record's page has mounted (the wizard navigates away first).
let pending: string | null = null;

export function toastOnArrival(message: string) {
  pending = message;
}

export function takeArrivalToast() {
  const m = pending;
  pending = null;
  return m;
}
