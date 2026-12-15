"use client";

import { useState } from "react";
import {
  Copy, Download, Ellipsis, Keyboard, LayoutTemplate, Link2, Maximize2, PenLine, Presentation, Star, Store, Trash2, UserPlus, X,
} from "lucide-react";
import { MousePointer2 } from "./icons";
import { avatarBg } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@/components/overlay/DropdownMenu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/overlay/Popover";
import { Tooltip } from "@/components/overlay/Tooltip";
import type { Board } from "./model";

const ICON_BTN =
  "flex size-control shrink-0 items-center justify-center rounded-md text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg";

const WORKSPACE = [
  { name: "Jane Moore", n: 3 },
  { name: "Veronica Han", n: 8 },
  { name: "John Harry", n: 12 },
  { name: "Lily Sinh Katty", n: 17 },
  { name: "James Karen Baker", n: 21 },
];

function SharePopover() {
  const [invited, setInvited] = useState<string[]>([]);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Share"
          className="flex h-control items-center gap-1.5 rounded-md border border-borderDark px-2.5 text-label text-textPrimary shadow-xs transition-colors hover:bg-panelBg"
        >
          <UserPlus className="size-4 text-textMuted" />
          <span className="hidden sm:inline">Share</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={4} className="flex w-80 flex-col gap-3 !p-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-label font-medium text-textPrimary">Share this board</span>
          <span className="text-caption text-textMuted">People in the workspace can view and edit.</span>
        </div>
        <ul className="flex flex-col gap-1">
          {WORKSPACE.map((p, i) => {
            const on = invited.includes(p.name);
            return (
              <li key={p.name} className="flex items-center gap-2.5 py-1">
                <span className="size-6 shrink-0 rounded-full" style={avatarBg(p.n)} />
                <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{p.name}</span>
                {i === 0 ? (
                  <span className="text-caption text-textMuted">Owner</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setInvited((v) => (on ? v.filter((x) => x !== p.name) : [...v, p.name]))}
                    className={`h-6 rounded-md px-2 text-caption transition-colors ${on ? "bg-panelBg text-textMuted" : "border border-borderDark text-textSecondary hover:bg-panelBg"}`}
                  >
                    {on ? "Invited" : "Invite"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(window.location.href)}
          className="flex h-control items-center justify-center gap-1.5 rounded-md border border-borderDark text-label text-textPrimary transition-colors hover:bg-panelBg"
        >
          <Link2 className="size-4 text-textMuted" />
          Copy link
        </button>
      </PopoverContent>
    </Popover>
  );
}

export type HeaderActions = {
  rename: (name: string) => void;
  toggleFavorite: () => void;
  copyLink: () => void;
  duplicate: () => void;
  changeCustomer: () => void;
  exportAs: (what: "board" | "selection", fmt: "png" | "svg") => void;
  templates: () => void;
  toggleCursors: () => void;
  shortcuts: () => void;
  remove: () => void;
  fullscreen: () => void;
  close: () => void;
};

export function BoardHeader({
  board, favorite, cursors, hasSelection, a, nameRef,
}: {
  board: Board;
  favorite: boolean;
  cursors: boolean;
  hasSelection: boolean;
  a: HeaderActions;
  nameRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [name, setName] = useState(board.name);
  const [prev, setPrev] = useState(board.name);
  if (board.name !== prev) {
    setPrev(board.name);
    setName(board.name);
  }
  const others = board.people;
  return (
    <header className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-2 border-b border-borderDark bg-appBg px-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <button
          type="button"
          onClick={a.close}
          className="hidden h-control shrink-0 items-center gap-1.5 rounded-md px-1.5 text-label text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary sm:flex"
        >
          <Presentation className="size-4" />
          Whiteboards
        </button>
        <span className="hidden text-label text-textMuted sm:inline">/</span>
        <input
          ref={nameRef}
          aria-label="Board name"
          value={name}
          size={Math.max(1, name.length + 1)}
          // Their Inter build sizes a size-N input at 8px a character plus 42px; ours measures wider, so pin it.
          style={{ width: 8 * Math.max(1, name.length + 1) + 42 }}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => {
            const v = name.trim() || "Untitled board";
            setName(v);
            if (v !== board.name) a.rename(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
          }}
          className="h-control min-w-0 truncate rounded-md border border-transparent bg-transparent px-1.5 text-label font-medium text-textPrimary outline-none hover:border-borderDark focus:border-textMuted"
        />
        <button type="button" aria-label={favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={favorite} onClick={a.toggleFavorite} className={ICON_BTN}>
          <Star className={`size-4 ${favorite ? "fill-current text-amber-500" : ""}`} />
        </button>
        {board.customer && (
          <button
            type="button"
            onClick={a.changeCustomer}
            className="hidden h-6 min-w-0 items-center gap-1.5 rounded-full border border-borderDark pr-2.5 pl-1 text-caption text-textSecondary transition-colors hover:bg-panelBg lg:flex"
          >
            <span className={`size-4 shrink-0 rounded-[4px] mesh-g${board.customer.mesh}`} />
            <span className="truncate">{board.customer.name}</span>
          </button>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <div aria-label="People on this board" className="mr-1 hidden items-center sm:flex">
          {others.map((p, i) => (
            <Tooltip key={p.name} content={p.name} sideOffset={0}>
              <span
                tabIndex={0}
                aria-label={p.name}
                className={`relative size-6 shrink-0 rounded-full border-2 border-appBg outline-none focus-visible:ring-2 focus-visible:ring-textMuted/40 ${i ? "-ml-2" : ""}`}
                style={{ ...avatarBg(p.n), zIndex: 10 - i }}
              />
            </Tooltip>
          ))}
        </div>
        <SharePopover />
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Board menu" className={ICON_BTN}>
              <Ellipsis className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={6} className="w-60">
            <DropdownMenuItem icon={<PenLine />} onSelect={() => setTimeout(() => nameRef.current?.select(), 0)}>
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Link2 />} onSelect={a.copyLink}>
              Copy link
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Copy />} onSelect={a.duplicate}>
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Star />} onSelect={a.toggleFavorite}>
              {favorite ? "Remove from favorites" : "Add to favorites"}
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Store />} onSelect={a.changeCustomer}>
              Change customer
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger icon={<Download />}>Export</DropdownMenuSubTrigger>
              <DropdownMenuSubContent sideOffset={0} alignOffset={0} className="w-56">
                <DropdownMenuItem onSelect={() => a.exportAs("board", "png")}>Whole board as PNG</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => a.exportAs("board", "svg")}>Whole board as SVG</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled={!hasSelection} onSelect={() => a.exportAs("selection", "png")}>
                  Selection as PNG
                </DropdownMenuItem>
                <DropdownMenuItem disabled={!hasSelection} onSelect={() => a.exportAs("selection", "svg")}>
                  Selection as SVG
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem icon={<LayoutTemplate />} onSelect={a.templates}>
              Templates
            </DropdownMenuItem>
            <DropdownMenuItem icon={<MousePointer2 />} onSelect={a.toggleCursors}>
              {cursors ? "Hide teammates' cursors" : "Show teammates' cursors"}
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Keyboard />} shortcut="?" onSelect={a.shortcuts}>
              Keyboard shortcuts
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive icon={<Trash2 />} onSelect={a.remove}>
              Delete board
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <button type="button" aria-label="Full screen" title="Full screen" onClick={a.fullscreen} className={ICON_BTN.replace("flex ", "") + " hidden sm:flex"}>
          <Maximize2 className="size-4" />
        </button>
        <button type="button" aria-label="Close board" title="Close" onClick={a.close} className={ICON_BTN}>
          <X className="size-4" />
        </button>
      </div>
    </header>
  );
}
