"use client";

// In-memory board store for the session: boards created, renamed or edited survive moving
// between the list and a board.
import { useSyncExternalStore } from "react";
import { BOARDS } from "@/data/whiteboards";
import type { Board, WbConnector, WbObject } from "./model";

let boards: Board[] = BOARDS;
let favorites = new Set<string>();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function subscribe(f: () => void) {
  subs.add(f);
  return () => subs.delete(f);
}

export function useBoards() {
  return useSyncExternalStore(subscribe, () => boards, () => BOARDS);
}

export function useBoard(id: string) {
  const all = useBoards();
  return all.find((b) => b.id === id);
}

export function useFavorite(id: string): [boolean, () => void] {
  const fav = useSyncExternalStore(subscribe, () => favorites.has(id), () => false);
  return [
    fav,
    () => {
      favorites = new Set(favorites);
      if (favorites.has(id)) favorites.delete(id);
      else favorites.add(id);
      emit();
    },
  ];
}

export function updateBoard(id: string, patch: Partial<Board>) {
  boards = boards.map((b) => (b.id === id ? { ...b, ...patch } : b));
  emit();
}

export function saveContent(id: string, objects: WbObject[], connectors: WbConnector[]) {
  boards = boards.map((b) => (b.id === id ? { ...b, objects, connectors, updated: "Just now" } : b));
  emit();
}

export function nextBoardId() {
  const max = boards.reduce((m, b) => Math.max(m, Number(b.id.slice(3)) || 0), 1000);
  return `WB-${max + 1}`;
}

export function createBoard(init: Partial<Board> = {}): Board {
  const b: Board = {
    id: nextBoardId(),
    name: "Untitled board",
    customer: null,
    updated: "Just now",
    owner: { name: "Jane Moore", n: 3 },
    people: [
      { name: "Jane Moore", n: 3 },
      { name: "Veronica Han", n: 8 },
      { name: "John Harry", n: 12 },
    ],
    objects: [],
    connectors: [],
    ...init,
  };
  boards = [b, ...boards];
  emit();
  return b;
}

export function deleteBoard(id: string) {
  boards = boards.filter((b) => b.id !== id);
  emit();
}
