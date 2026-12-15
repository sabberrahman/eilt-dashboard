"use client";

// Cards layout: documents grouped by when they were uploaded.
import Link from "next/link";
import { Building2, Download, Ellipsis, Eye, Link2, Star, Trash2 } from "lucide-react";
import { avatarBg, cn } from "@/components/ui";
import type { DocumentRow } from "@/data/documents";
import { DocIcon } from "./DocIcon";
import { Menu, MenuItem, MenuSeparator } from "./overlays";

export type CardActions = {
  open: (d: DocumentRow) => void;
  copy: (d: DocumentRow) => void;
  download: (d: DocumentRow) => void;
  remove: (d: DocumentRow) => void;
  favorite: (d: DocumentRow) => void;
};

export function fileName(d: DocumentRow) {
  return `${d.title}.${d.type.toLowerCase()}`;
}

function Card({ d, act }: { d: DocumentRow; act: CardActions }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => act.open(d)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          act.open(d);
        }
      }}
      className="crm-focus group flex h-[172px] animate-fade-in cursor-pointer flex-col rounded-panel border border-borderDark bg-card p-4 text-left shadow-xs transition-[border-color,box-shadow] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-sm"
    >
      <div className="flex items-center gap-2">
        <Link
          href={`/customers/${d.companyId}`}
          onClick={(e) => e.stopPropagation()}
          className="flex min-w-0 items-center gap-2 rounded text-label text-textPrimary hover:underline hover:underline-offset-2"
        >
          <span className={cn("size-4 shrink-0 rounded", d.mesh)} />
          <span className="truncate">{d.company}</span>
        </Link>
        <span className="relative ml-auto flex h-7 shrink-0 items-center justify-end">
          <span className="flex items-center gap-1.5 text-label text-textMuted transition-opacity duration-(--motion-fast) group-focus-within:opacity-0 group-hover:opacity-0">
            <DocIcon type={d.type} className="size-3.5" />
            {d.type}
          </span>
          <Menu
            align="end"
            className="w-56"
            trigger={
              <button
                type="button"
                aria-label={`More for ${fileName(d)}`}
                onClick={(e) => e.stopPropagation()}
                className="absolute top-0 right-0 flex size-7 items-center justify-center rounded-md text-textMuted opacity-0 transition-[opacity,background-color] duration-(--motion-fast) group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-panelBg hover:text-textPrimary focus-visible:opacity-100 data-[state=open]:bg-panelBg data-[state=open]:opacity-100"
              >
                <Ellipsis className="size-4" />
              </button>
            }
          >
            <MenuItem icon={Eye} onSelect={() => act.open(d)}>
              Open
            </MenuItem>
            <MenuItem icon={Building2} onSelect={() => (window.location.href = `/customers/${d.companyId}`)}>
              Go to {d.company}
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={Link2} onSelect={() => act.copy(d)}>
              Copy link
            </MenuItem>
            <MenuItem icon={Download} onSelect={() => act.download(d)}>
              Download
            </MenuItem>
            <MenuItem icon={Star} onSelect={() => act.favorite(d)}>
              Add to favorites
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={Trash2} destructive onSelect={() => act.remove(d)}>
              Delete
            </MenuItem>
          </Menu>
        </span>
      </div>
      <span className="mt-3 truncate text-body font-medium text-textPrimary">{d.title}</span>
      <p className="mt-1 line-clamp-2 text-label leading-5 text-textMuted">{d.description}</p>
      <div className="mt-auto flex items-center gap-2">
        <span className="size-5 shrink-0 rounded-full" style={avatarBg(d.avatar)} />
        <span className="min-w-0 truncate text-label text-textPrimary">{d.uploader}</span>
        <span className="ml-auto shrink-0 text-label text-textMuted tabular-nums">{d.uploaded}</span>
      </div>
    </div>
  );
}

export function DocumentCards({ docs, act }: { docs: DocumentRow[]; act: CardActions }) {
  const groups: { name: string; items: DocumentRow[] }[] = [];
  for (const d of docs) {
    const g = groups.find((x) => x.name === d.group);
    if (g) g.items.push(d);
    else groups.push({ name: d.group, items: [d] });
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="flex flex-col gap-6 p-4">
        {groups.map((g) => (
          <section key={g.name} className="flex flex-col gap-3">
            <h2 className="flex items-center gap-1.5 px-1 text-label text-textSecondary">
              {g.name}
              <span className="flex h-4 min-w-4 items-center justify-center rounded bg-kbdBg px-1 text-micro text-textMuted tabular-nums">{g.items.length}</span>
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {g.items.map((d) => (
                <Card key={d.id} d={d} act={act} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
