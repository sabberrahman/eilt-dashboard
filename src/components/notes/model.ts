// Notes view state types and sorting.
import { NOTES, type Note, type NoteLink } from "@/data/notes";

export type NoteState = Note & { links: NoteLink[]; fav: boolean };
export type ColKey = "title" | "customer" | "linked" | "content" | "by" | "updated";
export type SortKey = "default" | "title" | "customer" | "linked" | "content" | "by" | "updated";
export type RowHeight = "compact" | "default" | "comfortable";
export type ColWidth = "compact" | "default" | "wide";

/** Seed order is newest first, so "updated" sorts by it. */
const ORDER = new Map(NOTES.map((n, i) => [n.id, i]));

export function sortNotes(ns: NoteState[], sort: SortKey, desc: boolean) {
  if (sort === "default") return ns;
  const key = (n: NoteState): string | number =>
    sort === "title"
      ? n.title
      : sort === "customer"
        ? n.customer
        : sort === "by"
          ? n.by.name
          : sort === "linked"
            ? (n.links[0]?.text ?? "")
            : sort === "content"
              ? n.blocks.map((b) => b.t).join(" ")
              : -(ORDER.get(n.id) ?? -1);
  const out = [...ns].sort((a, b) => {
    const x = key(a);
    const y = key(b);
    return typeof x === "number" ? x - (y as number) : x.localeCompare(y as string);
  });
  return desc ? out.reverse() : out;
}
