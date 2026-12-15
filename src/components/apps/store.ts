"use client";

// App Library state shared by the cards, the table, the details drawer and the connect wizard:
// which apps are connected, which agents may use each one, its access level and favourites.
// A tiny module store, so it survives moving between pages like the reference does.
import { useSyncExternalStore } from "react";
import type { AgentName } from "@/components/marks/AgentMark";
import { APPS } from "@/data/apps";

export type AccessLevel = "read" | "act";

type State = {
  connected: Set<string>;
  agents: Record<string, AgentName[]>;
  access: Record<string, AccessLevel>;
  favorites: Set<string>;
};

let state: State = {
  connected: new Set(APPS.filter((a) => a.connected).map((a) => a.id)),
  agents: {},
  access: {},
  favorites: new Set(),
};
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

function update(fn: (s: State) => Partial<State>) {
  state = { ...state, ...fn(state) };
  emit();
}

export function useAppsState() {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function agentsFor(s: State, id: string): AgentName[] {
  return s.agents[id] ?? ["Rune"];
}

export function setConnected(id: string, on: boolean) {
  update((s) => {
    const c = new Set(s.connected);
    if (on) c.add(id);
    else c.delete(id);
    return { connected: c };
  });
}

export function finishConnect(id: string, agents: AgentName[], access: AccessLevel) {
  update((s) => {
    const c = new Set(s.connected);
    c.add(id);
    return { connected: c, agents: { ...s.agents, [id]: agents }, access: { ...s.access, [id]: access } };
  });
}

export function toggleFavorite(id: string) {
  update((s) => {
    const f = new Set(s.favorites);
    if (f.has(id)) f.delete(id);
    else f.add(id);
    return { favorites: f };
  });
}
