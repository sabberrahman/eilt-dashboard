"use client";

// Client-side edits on top of the sample leads: stage moves, owners, deletes and new leads.
// Module state, so it survives moving between the list and a lead page.
import { useSyncExternalStore } from "react";
import { LEADS, type Lead, type LeadStage, type StageEvent } from "@/data/leads";

export const OWNERS: { name: string; avatar: number }[] = [
  { name: "Jane Moore", avatar: 3 },
  { name: "Veronica Han", avatar: 8 },
  { name: "John Harry", avatar: 12 },
  { name: "Lily Sinh Katty", avatar: 17 },
];
export const ME = OWNERS[0];
export const STAGE_PROB: Record<LeadStage, number> = { New: 10, Qualified: 25, Proposal: 50, Negotiation: 75, Won: 100, Lost: 0 };
/** The demo's fixed "today". */
export const TODAY = "Oct 27, 2026";

type State = { leads: Lead[]; favs: Set<string>; tags: Record<string, string[]> };
let state: State = { leads: LEADS, favs: new Set(), tags: {} };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  emit();
};

export function useLeadStore() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}

function patch(ids: string[], fn: (l: Lead) => Lead) {
  const on = new Set(ids);
  set({ leads: state.leads.map((l) => (on.has(l.id) ? fn(l) : l)) });
}

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export function moveStage(ids: string[], stage: LeadStage, extra?: Partial<Lead>) {
  patch(ids, (l) => {
    if (l.stage === stage) return l;
    const prob = STAGE_PROB[stage];
    const ev: StageEvent = [stage === "Won" ? "Marked won" : stage === "Lost" ? "Marked lost" : `Moved to ${stage}`, ME.name, TODAY];
    const cards = l.cards.map((c) => (c[0] === "Weighted" ? ([c[0], money((l.value * prob) / 100), `${prob}% probability`] as typeof c) : c));
    return { ...l, stage, prob, cards, history: [ev, ...l.history], last: "Today", quiet: undefined, ...extra };
  });
}

export function setOwner(ids: string[], name: string) {
  const o = OWNERS.find((x) => x.name === name) ?? ME;
  patch(ids, (l) => ({ ...l, owner: o.avatar, ownerName: o.name }));
}

export function setCloseDate(id: string, iso: string) {
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return;
  const close = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  patch([id], (l) => ({ ...l, closeIso: iso, close }));
}

export function setNextStep(id: string, text: string) {
  patch([id], (l) => ({ ...l, nextStep: text, next: text }));
}

export function addTag(ids: string[], tag: string) {
  const tags = { ...state.tags };
  ids.forEach((id) => (tags[id] = [...new Set([...(tags[id] ?? []), tag])]));
  set({ tags });
}

export function removeLeads(ids: string[]) {
  const on = new Set(ids);
  const removed = state.leads.filter((l) => on.has(l.id));
  set({ leads: state.leads.filter((l) => !on.has(l.id)) });
  return () => set({ leads: [...removed, ...state.leads] });
}

export function toggleFav(id: string) {
  const favs = new Set(state.favs);
  if (favs.has(id)) favs.delete(id);
  else favs.add(id);
  set({ favs });
  return favs.has(id);
}

export function nextLeadId() {
  const max = Math.max(...state.leads.map((l) => parseInt(l.id.slice(3), 10)), 1088);
  return `LD-${max + 1}`;
}

export function addLead(l: Lead) {
  set({ leads: [l, ...state.leads] });
}
