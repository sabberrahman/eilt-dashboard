"use client";

// Card layout: notes grouped by when they were last updated (Today, Yesterday, …), each card
// with its customer, kind, title, two lines of body, author and link. A "…" menu on hover.
import Link from "next/link";
import { Building2, Ellipsis, Eye, Link2, Sparkles, SquareText, Star, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay";
import { AuthorMark, LinkedText, MeshTile, noteText } from "./parts";
import type { NoteState } from "./model";

export function NoteCards({
  notes,
  groups,
  onOpen,
  onCopy,
  onFav,
  onDelete,
}: {
  notes: NoteState[];
  /** Section order; null shows one flat grid (when sorted). */
  groups: string[] | null;
  onOpen: (id: string) => void;
  onCopy: (id: string) => void;
  onFav: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const sections = groups
    ? groups.map((g) => ({ label: g, notes: notes.filter((n) => n.group === g) })).filter((s) => s.notes.length)
    : [{ label: null, notes }];
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="flex flex-col gap-6 p-4">
        {sections.map((s) => (
          <section key={s.label ?? "all"} className="flex flex-col gap-3">
            {s.label && (
              <h2 className="flex items-center gap-1.5 px-1 text-label text-textSecondary">
                {s.label}
                <span className="flex h-4 min-w-4 items-center justify-center rounded bg-kbdBg px-1 text-micro text-textMuted tabular-nums">{s.notes.length}</span>
              </h2>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {s.notes.map((n) => (
                <NoteCard key={n.id} note={n} onOpen={onOpen} onCopy={onCopy} onFav={onFav} onDelete={onDelete} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function NoteCard({
  note: n,
  onOpen,
  onCopy,
  onFav,
  onDelete,
}: {
  note: NoteState;
  onOpen: (id: string) => void;
  onCopy: (id: string) => void;
  onFav: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const title = n.title || "Untitled note";
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(n.id)}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
          e.preventDefault();
          onOpen(n.id);
        }
      }}
      className="crm-focus group flex h-[172px] animate-fade-in cursor-pointer flex-col rounded-panel border border-borderDark bg-card p-4 text-left shadow-xs transition-[border-color,box-shadow] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-sm"
    >
      <div className="flex items-center gap-2">
        <Link
          href={`/customers/${n.customerId}`}
          onClick={(e) => e.stopPropagation()}
          className="flex min-w-0 items-center gap-2 rounded text-label text-textPrimary hover:underline hover:underline-offset-2"
        >
          <MeshTile mesh={n.mesh} />
          <span className="truncate">{n.customer}</span>
        </Link>
        <span className="relative ml-auto flex h-7 shrink-0 items-center justify-end">
          <span className="flex items-center gap-1.5 text-label text-textMuted transition-opacity duration-(--motion-fast) group-focus-within:opacity-0 group-hover:opacity-0">
            {n.ai ? <Sparkles className="size-4" /> : <SquareText className="size-4" />}
            {n.ai ? "AI" : "Note"}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`More for ${title}`}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className="absolute top-0 right-0 flex size-7 items-center justify-center rounded-md text-textMuted opacity-0 transition-[opacity,background-color] group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-panelBg hover:text-textPrimary focus-visible:opacity-100 data-[state=open]:bg-panelBg data-[state=open]:opacity-100"
              >
                <Ellipsis className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6} className="w-56" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem icon={<Eye />} onSelect={() => onOpen(n.id)}>
                Open
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/customers/${n.customerId}`}>
                  <Building2 />
                  <span className="flex-1">Go to {n.customer}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<Link2 />} onSelect={() => onCopy(n.id)}>
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Star />} onSelect={() => onFav(n.id)}>
                {n.fav ? "Remove from favorites" : "Add to favorites"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive icon={<Trash2 />} onSelect={() => onDelete(n.id)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      </div>
      <span className="mt-3 truncate text-body font-medium text-textPrimary">{title}</span>
      <p className="mt-1 line-clamp-2 text-label leading-5 whitespace-pre-line text-textMuted">{noteText(n)}</p>
      <div className="mt-auto flex items-center gap-2">
        <AuthorMark by={n.by} />
        <span className="min-w-0 truncate text-label text-textPrimary">{n.by.name}</span>
        <LinkedText link={n.links[0] ?? null} className="ml-auto max-w-[45%] justify-end" />
      </div>
    </div>
  );
}
