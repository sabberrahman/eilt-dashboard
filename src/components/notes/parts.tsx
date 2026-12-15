// Small pieces shared by the notes table, cards and editor.
import {
  ArrowLeftRight, LayoutGrid, Network, MessageSquareMore, SquareCheck, StickyNoteCheck, Video, type LucideIcon,
} from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { avatarBg } from "@/components/ui/avatar";
import { cn } from "@/components/ui/cn";
import type { Note, NoteAuthor, NoteLink } from "@/data/notes";

export const LINK_ICON: Record<NoteLink["kind"], LucideIcon | null> = {
  meeting: Video,
  message: MessageSquareMore,
  contract: StickyNoteCheck,
  transaction: ArrowLeftRight,
  task: SquareCheck,
  app: LayoutGrid,
  workflow: Network,
  customer: null,
};

export const LINK_NOUN: Record<NoteLink["kind"], string> = {
  meeting: "Meeting",
  message: "Message",
  contract: "Contract",
  transaction: "Transaction",
  task: "Task",
  app: "App",
  workflow: "Workflow",
  customer: "Customer",
};

/** 20px author mark: an agent's petals in a ringed disc, or a person's avatar. */
export function AuthorMark({ by }: { by: NoteAuthor }) {
  if (by.agent)
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-borderDark bg-appBg">
        <AgentMark agent={by.agent} className="size-[70%] shrink-0" />
      </span>
    );
  return <span className="size-5 shrink-0 rounded-full" style={avatarBg(by.person ?? 1)} />;
}

/** Icon + text of what a note is linked to (table cell, card footer). */
export function LinkedText({ link, className }: { link: NoteLink | null; className?: string }) {
  if (!link) return null;
  const Icon = LINK_ICON[link.kind];
  return (
    <span className={cn("flex min-w-0 items-center gap-1.5 text-label text-textSecondary", className)}>
      {Icon && <Icon className="size-3.5 shrink-0 text-textMuted" />}
      <span className="truncate">{link.text}</span>
    </span>
  );
}

/** Body text of a note as one string, blocks on their own lines. */
export function noteText(n: Note) {
  return n.blocks
    .filter((b) => b.k !== "img")
    .map((b) => b.t)
    .join("\n");
}

const MESH = ["", "mesh-g1", "mesh-g2", "mesh-g3", "mesh-g4", "mesh-g5", "mesh-g6"];
/** 16px mesh tile with the 4px radius used on notes (cards, editor). */
export function MeshTile({ mesh, className }: { mesh: number; className?: string }) {
  return <span className={cn("size-4 shrink-0 rounded", MESH[mesh], className)} />;
}
