"use client";

// In-memory workflow state for the session: the list (live switch, names), drafts made from templates or
// by Rune, extra runs started by hand and published versions. Shared by the list and the builder.
import { useSyncExternalStore } from "react";
import { WORKFLOWS, type WfRun, type WfStep, type Workflow } from "@/data/workflows";

export type WfVersion = { n: number; meta: string };
export type WfExtras = { runs: WfRun[]; versions: WfVersion[]; published: WfStep[] | null };

type State = { list: Workflow[]; extras: Record<string, WfExtras>; nextDraft: number; clock: number };

/** Demo "now": Tue Oct 27, 2026, 11:05 AM, in minutes from the start of Oct 27. */
export const NOW_MINUTES = 11 * 60 + 5;

let state: State = { list: WORKFLOWS, extras: {}, nextDraft: 100, clock: NOW_MINUTES };
const subs = new Set<() => void>();
const initial = state;

function emit() {
  for (const s of subs) s();
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  emit();
}

export function setWorkflows(next: Workflow[] | ((w: Workflow[]) => Workflow[])) {
  set({ list: typeof next === "function" ? next(state.list) : next });
}

export function updateWorkflow(id: string, patch: Partial<Workflow>) {
  setWorkflows((all) => all.map((w) => (w.id === id ? { ...w, ...patch } : w)));
}

export function extrasOf(id: string): WfExtras {
  return state.extras[id] ?? { runs: [], versions: [], published: null };
}

export function updateExtras(id: string, patch: Partial<WfExtras>) {
  set({ extras: { ...state.extras, [id]: { ...extrasOf(id), ...patch } } });
}

/** Adds an unpublished workflow at the end of the list and returns its id (WF-100, WF-101…). */
export function createDraft(wf: Omit<Workflow, "id">) {
  const id = `WF-${state.nextDraft}`;
  set({ list: [...state.list, { ...wf, id, draft: true }], nextDraft: state.nextDraft + 1 });
  return id;
}

export function removeWorkflow(id: string) {
  setWorkflows((all) => all.filter((w) => w.id !== id));
}

export function moveClock(minutes: number | null) {
  set({ clock: minutes === null ? NOW_MINUTES : state.clock + minutes });
}

function useStore<T>(pick: (s: State) => T) {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => pick(state),
    () => pick(initial),
  );
}

export const useWorkflows = () => useStore((s) => s.list);
export const useExtras = (id: string) => useStore((s) => s.extras[id]);
export const useClock = () => useStore((s) => s.clock);

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The demo clock as "Oct 27, 11:05 AM" (short) or "Tue, Oct 27, 11:05 AM" (long). */
export function clockLabel(minutes: number, long = false) {
  const day = 27 + Math.floor(minutes / 1440);
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const date = day > 31 ? `Nov ${day - 31}` : `Oct ${day}`;
  const dow = DAYS[(2 + (day - 27)) % 7];
  return `${long ? `${dow}, ` : ""}${date}, ${h12}:${mm} ${ampm}`;
}
