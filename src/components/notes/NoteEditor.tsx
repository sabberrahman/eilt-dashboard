"use client";

// The floating note window: a pop-up (or drawer / full screen / minimised bar) with the note's
// links, title, author line, customer and a stack of auto-growing blocks, plus a right rail
// (link, write with AI, copy link, export). Moved by its header, resized from any edge.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Building2, ChevronDown, ChevronUp, Copy, Download, Ellipsis, FileText, LayoutTemplate, Link2, Maximize2, Minus, PanelRight,
  PictureInPicture2, Plus, Sparkles, Square, SquareText, Star, Trash2, X,
} from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { cn } from "@/components/ui/cn";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub,
  DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger, SelectContent, SelectItem, SelectRoot,
  SelectBox, SelectValue, Drawer, toast,
} from "@/components/overlay";
import type { NoteBlock, NoteLink } from "@/data/notes";
import { linkOptionsFor, type LinkGroup } from "@/data/notes-links";
import { TASK_COMPANIES } from "@/data/tasks-companies";
import { AuthorMark, LINK_ICON, LINK_NOUN, MeshTile } from "./parts";
import { aiDraft, TEMPLATES } from "./templates";
import type { NoteState } from "./model";

export type EditorMode = "popup" | "drawer" | "full" | "min";

const RAIL_BTN =
  "flex size-8 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary";
const HEAD_BTN =
  "flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary";
const QUICK =
  "flex h-9 items-center gap-3 rounded-md px-2 text-left text-body text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary";

type Rect = { x: number; y: number; w: number; h: number };

export function NoteEditor({
  note,
  isNew,
  mode,
  onMode,
  onChange,
  onClose,
  onDelete,
  onToggleFav,
}: {
  note: NoteState;
  isNew: boolean;
  mode: EditorMode;
  onMode: (m: EditorMode) => void;
  onChange: (patch: Partial<NoteState>) => void;
  onClose: () => void;
  onDelete: () => void;
  onToggleFav: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [writing, setWriting] = useState<null | { section: string; progress: number; blocks: NoteBlock[]; fresh: number }>(null);
  const stopRef = useRef<() => void>(() => {});
  const finishRef = useRef<() => void>(() => {});
  const blockRefs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const [focusIdx, setFocusIdx] = useState<number | null>(null);

  // Escape closes (unless a menu is open: Radix stops it there).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A menu or select closing on this same Escape is still in the DOM here; let it go first.
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (document.querySelector("[data-radix-popper-content-wrapper], [role=listbox]")) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => () => stopRef.current(), []);

  // Follow the agent's caret while it writes.
  useEffect(() => {
    const el = scroller.current;
    if (writing && el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [writing]);

  useEffect(() => {
    if (focusIdx == null) return;
    const el = blockRefs.current[focusIdx];
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
    setFocusIdx(null);
  }, [focusIdx, note.blocks.length]);

  /* ── move and resize ─────────────────────────────────────────── */
  const startDrag = (e: React.PointerEvent, edge: string | null) => {
    if (mode !== "popup") return;
    if (!edge && (e.target as HTMLElement).closest("button, a, input, [role=combobox]")) return;
    const el = panel.current;
    if (!el) return;
    e.preventDefault();
    const r0 = el.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY };
    const base: Rect = { x: r0.left, y: r0.top, w: r0.width, h: r0.height };
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - start.x;
      const dy = ev.clientY - start.y;
      const r = { ...base };
      if (!edge) {
        r.x = Math.min(Math.max(base.x + dx, 8 - base.w + 120), window.innerWidth - 120);
        r.y = Math.min(Math.max(base.y + dy, 8), window.innerHeight - 48);
      } else {
        if (edge.includes("e")) r.w = Math.max(420, base.w + dx);
        if (edge.includes("s")) r.h = Math.max(360, base.h + dy);
        if (edge.includes("w")) {
          r.w = Math.max(420, base.w - dx);
          r.x = base.x + base.w - r.w;
        }
        if (edge.includes("n")) {
          r.h = Math.max(360, base.h - dy);
          r.y = base.y + base.h - r.h;
        }
      }
      setRect(r);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.documentElement.style.userSelect = "";
    };
    document.documentElement.style.userSelect = "none";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  /* ── blocks ──────────────────────────────────────────────────── */
  const setBlocks = (blocks: NoteBlock[]) => onChange({ blocks });
  const editBlock = (i: number, t: string) => setBlocks(note.blocks.map((b, j) => (j === i ? { ...b, t } : b)));
  const onBlockKey = (i: number, e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const b = note.blocks[i];
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const k: NoteBlock["k"] = b.k === "li" || b.k === "ol" ? (b.t ? b.k : "p") : "p";
      const next = [...note.blocks];
      if ((b.k === "li" || b.k === "ol") && !b.t) next[i] = { k: "p", t: "" };
      else next.splice(i + 1, 0, { k, t: "" });
      setBlocks(next);
      setFocusIdx(b.t || (b.k !== "li" && b.k !== "ol") ? i + 1 : i);
    } else if (e.key === "Backspace" && !b.t && note.blocks.length > 1) {
      e.preventDefault();
      if (b.k !== "p") setBlocks(note.blocks.map((x, j) => (j === i ? { k: "p", t: "" } : x)));
      else {
        setBlocks(note.blocks.filter((_, j) => j !== i));
        setFocusIdx(Math.max(0, i - 1));
      }
    }
  };

  /* ── write with AI ───────────────────────────────────────────── */
  const writeWithAi = () => {
    if (writing) return;
    const draft = aiDraft(note);
    const shown: NoteBlock[] = note.blocks.filter((b) => b.t || b.k === "img");
    let i = 0;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const finish = () => {
      stopped = true;
      clearTimeout(timer);
      setWriting(null);
      onChange({ blocks: shown.length ? [...shown] : [{ k: "p", t: "" }], updatedAt: "Today at 5:00 PM", updated: "Today" });
    };
    const step = () => {
      if (stopped) return;
      if (i >= draft.length) return finish();
      const d = draft[i++];
      shown.push(d.block);
      setWriting({ section: d.section, progress: i / draft.length, blocks: [...shown], fresh: shown.length - 1 });
      const words = d.block.t.split(/\s+/).filter(Boolean).length;
      timer = setTimeout(step, d.block.k === "img" ? 500 : d.block.k === "h2" ? 200 : 110 + words * 22);
    };
    stopRef.current = () => {
      stopped = true;
      clearTimeout(timer);
    };
    finishRef.current = finish;
    setWriting({ section: draft[0]?.section ?? "", progress: 0.07, blocks: [...shown], fresh: -1 });
    timer = setTimeout(step, 300);
  };
  const stop = () => finishRef.current();

  const applyTemplate = (name: string) => {
    const t = TEMPLATES[name];
    onChange({ title: note.title || t.title, blocks: t.blocks.map((b) => ({ ...b })) });
  };

  const copyLink = () => {
    navigator.clipboard?.writeText(`${location.origin}/notes?open=${note.id}`).catch(() => {});
    toast({ icon: <Copy />, message: "Link to note copied" });
  };
  const exportNote = () => {
    const md = [`# ${note.title || "Untitled note"}`, "", ...note.blocks.map((b) => (b.k === "h2" ? `## ${b.t}` : b.k === "h3" ? `### ${b.t}` : b.k === "li" ? `- ${b.t}` : b.k === "ol" ? `1. ${b.t}` : b.t))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    a.download = `${note.title || "Untitled note"}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast({ icon: <Download />, message: `Downloaded ${note.title || "Untitled note"}.md` });
  };

  const empty = note.blocks.every((b) => !b.t && b.k !== "img");
  const company = TASK_COMPANIES.findIndex((c) => c.name === note.customer);
  const groups = linkOptionsFor(note.customer);
  let olN = 0;

  const lastMode = useRef<EditorMode>("popup");
  useEffect(() => {
    if (mode !== "min") lastMode.current = mode;
  }, [mode]);

  const frame =
    rect
          ? "rounded-2xl"
          : "right-4 bottom-4 h-[min(700px,calc(100vh-32px))] w-[min(620px,calc(100vw-32px))] rounded-2xl";

  const inner = (
    <div className="flex min-h-0 flex-1 flex-col">
        <div
          onPointerDown={(e) => startDrag(e, null)}
          className={cn(
            "flex h-toolbar shrink-0 items-center gap-2 border-b border-borderDark px-4 touch-none select-none",
            mode === "popup" && "cursor-grab active:cursor-grabbing",
          )}
        >
          <span className="flex min-w-0 items-center gap-2 text-label text-textPrimary">
            <MeshTile mesh={note.mesh} />
            <span className="truncate">{note.customer}</span>
          </span>
          <span className="ml-auto" />
          <button
            type="button"
            aria-label={note.fav ? "Remove from favorites" : "Add to favorites"}
            title={note.fav ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={note.fav}
            onClick={onToggleFav}
            className={HEAD_BTN}
          >
            <Star className={cn("size-4", note.fav && "fill-amber-400 text-amber-400")} />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`More for ${note.title || "Untitled note"}`}
                className="flex size-7 items-center justify-center rounded-md text-textMuted transition-[opacity,background-color] hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg"
              >
                <Ellipsis className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6} className="!z-[100] w-56">
              <DropdownMenuItem asChild>
                <a href={`/customers/${note.customerId}`}>
                  <Building2 />
                  <span className="flex-1">Go to {note.customer}</span>
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<Link2 />} onSelect={copyLink}>
                Copy link
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Star />} onSelect={onToggleFav}>
                {note.fav ? "Remove from favorites" : "Add to favorites"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive icon={<Trash2 />} onSelect={onDelete}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="mx-0.5 h-4 w-hairline bg-borderDark" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Layout"
                title="Layout"
                className="flex h-7 items-center gap-0.5 rounded-md px-1.5 text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg data-[state=open]:text-textPrimary"
              >
                {mode === "drawer" ? <PanelRight className="size-4" /> : mode === "full" ? <Maximize2 className="size-4" /> : <PictureInPicture2 className="size-4" />}
                <ChevronDown className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6} className="!z-[100] w-48">
              <DropdownMenuLabel>Open as</DropdownMenuLabel>
              <DropdownMenuItem icon={<PictureInPicture2 />} selected={mode === "popup"} onSelect={() => onMode("popup")}>
                Pop-up
              </DropdownMenuItem>
              <DropdownMenuItem icon={<PanelRight />} selected={mode === "drawer"} onSelect={() => onMode("drawer")}>
                Drawer
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Maximize2 />} selected={mode === "full"} onSelect={() => onMode("full")}>
                Full screen
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<Minus />} onSelect={() => onMode(mode === "min" ? lastMode.current : "min")}>
                {mode === "min" ? "Restore" : "Minimize"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" aria-label="Close" onClick={onClose} className={HEAD_BTN}>
            <X className="size-4" />
          </button>
        </div>

        {mode !== "min" && (
          <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto">
            <div className="absolute top-4 right-3 z-10 hidden flex-col gap-1 sm:flex">
              <button type="button" aria-label="Link a record" title="Link a record" onClick={() => setLinkOpen(true)} className={RAIL_BTN}>
                <Link2 className="size-4" />
              </button>
              <button type="button" aria-label="Write with AI" title="Write with AI" onClick={writeWithAi} className={cn(RAIL_BTN, writing && "bg-panelBg text-textPrimary")}>
                <Sparkles className="size-4" />
              </button>
              <button type="button" aria-label="Copy link" title="Copy link" onClick={copyLink} className={RAIL_BTN}>
                <Copy className="size-4" />
              </button>
              <button type="button" aria-label="Export" title="Export" onClick={exportNote} className={RAIL_BTN}>
                <Download className="size-4" />
              </button>
            </div>

            <div className={cn("mx-auto flex w-full max-w-[680px] animate-fade-in flex-col px-6 pb-16 sm:pr-16", mode === "popup" ? "pt-8 md:pl-10" : mode === "full" ? "pt-20" : "pt-14")}>
              <div className="flex flex-wrap items-center gap-1.5">
                {note.links.map((l) => (
                  <LinkChip key={l.kind + l.text} link={l} onRemove={() => onChange({ links: note.links.filter((x) => x !== l) })} />
                ))}
                <LinkMenu
                  open={linkOpen}
                  onOpenChange={setLinkOpen}
                  groups={groups}
                  customer={note.customer}
                  customerId={note.customerId}
                  links={note.links}
                  label={note.links.length ? "Link" : "Link a meeting, contract or task"}
                  onToggle={(l) => {
                    const on = note.links.some((x) => x.kind === l.kind && x.text === l.text);
                    onChange({ links: on ? note.links.filter((x) => !(x.kind === l.kind && x.text === l.text)) : [...note.links, l] });
                  }}
                />
              </div>
              {note.ai && (
                <span className="mt-5 flex w-fit items-center gap-1.5 rounded-full bg-panelBg px-2.5 py-0.5 text-caption text-textSecondary">
                  <Sparkles className="size-3" />
                  AI meeting notes
                </span>
              )}
              <input
                autoFocus={isNew}
                value={note.title}
                onChange={(e) => onChange({ title: e.target.value })}
                placeholder="Untitled note"
                aria-label="Note title"
                className="mt-4 w-full bg-transparent text-[28px] leading-9 font-medium text-textPrimary outline-none placeholder:text-textMuted/60"
              />
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-body text-textMuted">
                <AuthorMark by={note.by} />
                <span className="text-textPrimary">{note.by.name}</span>
                <span aria-hidden>·</span>
                <span className="flex items-center gap-x-2">
                  <span>Last updated {note.updatedAt}</span>
                  <span aria-hidden>·</span>
                </span>
                <span className="flex items-center gap-x-2">
                  <SelectRoot
                    value={String(company)}
                    onValueChange={(v) => {
                      const c = TASK_COMPANIES[Number(v)];
                      onChange({ customer: c.name, mesh: c.mesh, customerId: Number(v) });
                    }}
                  >
                    <SelectBox
                      aria-label="Customer"
                      className="!h-9 !w-auto gap-1.5 !border-0 !bg-transparent !px-1 text-body text-textPrimary !shadow-none hover:!bg-panelBg [&>svg]:hidden"
                    >
                      {/* Like theirs: the tile sits beside the value (6px gap), not inside it. */}
                      <MeshTile mesh={TASK_COMPANIES[company]?.mesh ?? note.mesh} />
                      <SelectValue>{TASK_COMPANIES[company]?.name ?? note.customer}</SelectValue>
                    </SelectBox>
                    <SelectContent className="!z-[100] max-h-80">
                      {TASK_COMPANIES.map((c, i) => (
                        <SelectItem key={c.name} value={String(i)}>
                          <span className="flex items-center gap-2">
                            <MeshTile mesh={c.mesh} />
                            {c.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </SelectRoot>
                </span>
              </div>

              <div className="mt-8 min-h-12">
                {writing ? (
                  <Streaming writing={writing} onStop={stop} />
                ) : (
                  <div className="flex flex-col">
                    {note.blocks.map((b, i) => {
                      if (b.k === "img") return <SummaryImage key={i} block={b} onRemove={() => setBlocks(note.blocks.filter((_, j) => j !== i))} />;
                      olN = b.k === "ol" ? olN + 1 : 0;
                      return (
                        <BlockRow
                          key={i}
                          block={b}
                          n={olN}
                          placeholder={empty && i === 0 ? "Start writing, or press / for commands" : undefined}
                          inputRef={(el) => {
                            blockRefs.current[i] = el;
                          }}
                          onChange={(t) => editBlock(i, t)}
                          onKeyDown={(e) => onBlockKey(i, e)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              {isNew && empty && !writing && (
                <div className="mt-2 flex animate-[nw-rise_400ms_var(--ease-smooth)_both] flex-col">
                  <button type="button" className={QUICK} onClick={() => setFocusIdx(0)}>
                    <FileText className="size-4 text-textMuted" />
                    Start writing
                  </button>
                  <button type="button" className={QUICK} onClick={writeWithAi}>
                    <Sparkles className="size-4 text-textMuted" />
                    Write with AI
                  </button>
                  <span className="mt-6 mb-1 px-2 text-label text-textMuted">Templates</span>
                  {Object.keys(TEMPLATES).map((name) => (
                    <button key={name} type="button" className={QUICK} onClick={() => applyTemplate(name)}>
                      <LayoutTemplate className="size-4 text-textMuted" />
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
  );

  if (mode === "drawer")
    return (
      <Drawer open onOpenChange={(o) => !o && onClose()} label="Note" width={680} minWidth={460} header={null} closeOnEscape={false}>
        {inner}
      </Drawer>
    );

  // Minimised, theirs folds to a small pill: the note's title, restore (to the mode it came from) and close.
  const restore = () => onMode(lastMode.current);
  if (mode === "min")
    return (
      <div className="fixed right-4 bottom-4 z-[80] flex w-80 animate-[nw-rise_250ms_var(--ease-smooth)_both] items-center gap-2 rounded-xl border border-borderDark bg-appBg py-2 pr-2 pl-3 shadow-xl">
        <SquareText className="size-4 shrink-0 text-textMuted" />
        <button type="button" onClick={restore} className="min-w-0 flex-1 truncate text-left text-label text-textPrimary">
          {note.title || "Untitled note"}
        </button>
        <button type="button" aria-label="Restore note" onClick={restore} className={HEAD_BTN}>
          <ChevronUp className="size-4" />
        </button>
        <button type="button" aria-label="Close" onClick={onClose} className={HEAD_BTN}>
          <X className="size-4" />
        </button>
      </div>
    );

  // Full screen fills the main pane (sidebar and banner stay), like theirs: no frame, no shadow.
  if (mode === "full") {
    const host = typeof document !== "undefined" ? document.querySelector("main.app-main") : null;
    const full = (
      <div ref={panel} role="dialog" aria-label="Note" className="absolute inset-0 z-[70] flex animate-fade-in flex-col bg-appBg">
        {inner}
      </div>
    );
    return host ? createPortal(full, host) : full;
  }

  return (
    <div
      ref={panel}
      role="dialog"
      aria-label="Note"
      className={cn(
        "fixed z-[80] flex animate-[nw-rise_300ms_var(--ease-smooth)_both] flex-col overflow-hidden border border-borderDark bg-appBg shadow-[0_32px_100px_-24px_rgba(0,0,0,0.35)]",
        frame,
      )}
      style={mode === "popup" && rect ? { left: rect.x, top: rect.y, width: rect.w, height: rect.h } : undefined}
    >
      {inner}
      {mode === "popup" &&
        (
          [
            ["n", "inset-x-3 top-0 h-1.5 cursor-ns-resize"],
            ["s", "inset-x-3 bottom-0 h-1.5 cursor-ns-resize"],
            ["w", "inset-y-3 left-0 w-1.5 cursor-ew-resize"],
            ["e", "inset-y-3 right-0 w-1.5 cursor-ew-resize"],
            ["nw", "top-0 left-0 size-3 cursor-nwse-resize"],
            ["ne", "top-0 right-0 size-3 cursor-nesw-resize"],
            ["sw", "bottom-0 left-0 size-3 cursor-nesw-resize"],
            ["se", "right-0 bottom-0 size-3 cursor-nwse-resize"],
          ] as const
        ).map(([edge, cls]) => (
          <div key={edge} aria-hidden onPointerDown={(e) => startDrag(e, edge)} className={cn("absolute z-50 hidden touch-none md:block", cls)} />
        ))}
    </div>
  );
}

/* ── blocks ────────────────────────────────────────────────────── */

function BlockRow({
  block,
  n,
  placeholder,
  inputRef,
  onChange,
  onKeyDown,
}: {
  block: NoteBlock;
  n: number;
  placeholder?: string;
  inputRef: (el: HTMLTextAreaElement | null) => void;
  onChange: (t: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
  }, [block.t, block.k]);

  const text =
    block.k === "h2"
      ? "text-[20px] leading-8 font-medium"
      : block.k === "h3"
        ? "text-title leading-7 font-medium"
        : "text-body leading-7";
  const ph = placeholder ?? (block.k === "h2" ? "Heading 2" : block.k === "h3" ? "Heading 3" : block.k === "li" || block.k === "ol" ? "List" : undefined);
  return (
    <div className={cn("relative flex items-start gap-2", block.k === "h2" && "pt-4", block.k === "h3" && "pt-3")}>
      {block.k === "li" && <span className="mt-[13px] ml-1 size-1.5 shrink-0 rounded-full bg-brand" />}
      {block.k === "ol" && <span className="w-5 shrink-0 text-right text-body leading-7 text-textMuted tabular-nums">{n}.</span>}
      <textarea
        ref={(el) => {
          ref.current = el;
          inputRef(el);
        }}
        rows={1}
        value={block.t}
        placeholder={ph}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className={cn("w-full resize-none overflow-hidden bg-transparent outline-none placeholder:text-textMuted/70 text-textPrimary", text)}
      />
    </div>
  );
}

const CARD_BG = [
  "radial-gradient(60% 75% at 28% 12%, #22c55e 0%, transparent 70%), radial-gradient(55% 65% at 58% 78%, #3b82f6 0%, transparent 70%), radial-gradient(45% 60% at 86% 28%, #14b8a6 0%, transparent 70%), #0d2a27",
  "radial-gradient(55% 70% at 22% 18%, #6366f1 0%, transparent 70%), radial-gradient(50% 60% at 60% 22%, #22d3ee 0%, transparent 70%), radial-gradient(55% 65% at 48% 85%, #db2777 0%, transparent 70%), #0b1020",
];

/** A generated summary card: our own gradient panel with a caption (never their images). */
function CardArt({ block, develop }: { block: NoteBlock; develop?: boolean }) {
  const bg = CARD_BG[block.sub?.startsWith("Account") ? 0 : 1];
  return (
    <div
      role="img"
      aria-label={block.sub?.startsWith("Account") ? `${block.t} account summary` : "Health and outlook"}
      className={cn("relative flex h-[222px] w-full flex-col justify-end p-7", develop && "animate-[nt-develop_1100ms_var(--ease-smooth)_both]")}
      style={{ background: bg }}
    >
      <span className="text-[24px] leading-8 text-white">{block.t}</span>
      {block.sub && <span className="mt-1 text-caption text-white/70">{block.sub}</span>}
    </div>
  );
}

function SummaryImage({ block, onRemove }: { block: NoteBlock; onRemove: () => void }) {
  return (
    <div className="group/img relative my-3 animate-fade-in">
      <div className="overflow-hidden rounded-lg border border-borderDark">
        <CardArt block={block} />
      </div>
      <button
        type="button"
        aria-label="Remove image"
        onClick={onRemove}
        className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-md bg-appBg/90 text-textMuted opacity-0 shadow-sm transition-opacity group-hover/img:opacity-100 hover:text-textPrimary"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/* ── write with AI ─────────────────────────────────────────────── */

const STREAM_TEXT: Record<NoteBlock["k"], string> = {
  p: "text-body leading-7",
  li: "text-body leading-7",
  ol: "text-body leading-7",
  h3: "text-title leading-7 font-medium",
  h2: "text-[20px] leading-8 font-medium",
  img: "",
};

/** While the agent writes: a sticky status bar, then the blocks so far, the newest one word by word. */
function Streaming({
  writing,
  onStop,
}: {
  writing: { section: string; progress: number; blocks: NoteBlock[]; fresh: number };
  onStop: () => void;
}) {
  let olN = 0;
  return (
    <div className="flex flex-col" aria-busy aria-live="polite">
      <div className="sticky top-0 z-10 -mx-2 mb-3 flex animate-[nw-rise_300ms_var(--ease-smooth)_both] items-center gap-2 rounded-lg border border-borderDark bg-appBg/90 px-2.5 py-1.5 shadow-sm backdrop-blur-sm">
        <AgentMark agent="Rune" className="size-4 shrink-0 animate-[nw-spin_1.6s_linear_infinite]" />
        <span className="text-label text-textPrimary">Rune is writing</span>
        <span key={writing.section} className="animate-[nw-word_400ms_var(--ease-smooth)_both] truncate text-label text-textMuted">
          · {writing.section}
        </span>
        <span className="ml-auto h-1 w-20 overflow-hidden rounded-full bg-panelBg" role="progressbar" aria-valuenow={Math.round(writing.progress * 100)}>
          <span className="block h-full rounded-full bg-linear-to-r from-violet-500 to-pink-500 transition-[width] duration-300 ease-out" style={{ width: `${Math.round(writing.progress * 100)}%` }} />
        </span>
        <button
          type="button"
          onClick={onStop}
          className="flex h-6 items-center gap-1 rounded-md px-1.5 text-caption text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
        >
          <Square className="size-3 fill-current" />
          Stop
        </button>
      </div>
      {writing.blocks.map((b, i) => {
        const fresh = i === writing.fresh;
        if (b.k === "img")
          return (
            <div key={i} className="relative my-3 overflow-hidden rounded-lg border border-borderDark">
              <CardArt block={b} develop={fresh} />
              {fresh && (
                <span aria-hidden className="pointer-events-none absolute inset-0 animate-[nt-shine_1100ms_ease-out_both] bg-linear-to-r from-transparent via-white/40 to-transparent" />
              )}
            </div>
          );
        olN = b.k === "ol" ? olN + 1 : 0;
        const words = b.t.split(" ");
        return (
          <div key={i} className={cn("flex items-start gap-2", b.k === "h2" && "pt-4", b.k === "h3" && "pt-3")}>
            {b.k === "li" && <span className="mt-[13px] ml-1 size-1.5 shrink-0 rounded-full bg-brand" />}
            {b.k === "ol" && <span className="w-5 shrink-0 text-right text-body leading-7 text-textMuted tabular-nums">{olN}.</span>}
            <p className={cn("min-w-0 flex-1 whitespace-pre-wrap text-textPrimary", STREAM_TEXT[b.k])}>
              {words.map((w, j) => (
                <span key={j} className={fresh ? "inline animate-[nw-word_420ms_var(--ease-smooth)_both]" : undefined} style={fresh ? { animationDelay: `${j * 22}ms` } : undefined}>
                  {w}
                  {j < words.length - 1 ? " " : ""}
                </span>
              ))}
              {fresh && (
                <span
                  aria-hidden
                  className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-[nw-blink_900ms_ease-in-out_infinite] rounded-full bg-violet-500"
                />
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/* ── links ─────────────────────────────────────────────────────── */

function LinkChip({ link, onRemove }: { link: NoteLink; onRemove: () => void }) {
  const Icon = LINK_ICON[link.kind];
  return (
    <span className="group/link flex h-7 max-w-[260px] animate-[nw-pop_300ms_var(--ease-smooth)_both] items-center gap-1.5 rounded-md border border-borderDark bg-appBg pr-1 pl-2 text-label text-textSecondary">
      {Icon && <Icon className="size-3.5 shrink-0 text-textMuted" />}
      <button type="button" title={`${LINK_NOUN[link.kind]}: ${link.text}`} className="truncate hover:text-textPrimary hover:underline hover:underline-offset-2">
        {link.text}
      </button>
      <button
        type="button"
        aria-label={`Unlink ${link.text}`}
        onClick={onRemove}
        className="flex size-5 shrink-0 items-center justify-center rounded text-textMuted opacity-0 transition-opacity group-hover/link:opacity-100 hover:bg-panelBg hover:text-textPrimary"
      >
        <X className="size-3" />
      </button>
    </span>
  );
}

function LinkMenu({
  open,
  onOpenChange,
  groups,
  customer,
  customerId,
  links,
  label,
  onToggle,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  groups: LinkGroup[];
  customer: string;
  customerId: number;
  links: NoteLink[];
  label: string;
  onToggle: (l: NoteLink) => void;
}) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex h-7 items-center gap-1.5 rounded-md px-1.5 text-label text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg"
        >
          {links.length ? <Plus className="size-4" /> : <Link2 className="size-4" />}
          {label}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={6} className="!z-[100] w-60">
        <DropdownMenuLabel>Link to</DropdownMenuLabel>
        {groups.map((g) => {
          const Icon = LINK_ICON[g.kind]!;
          return (
            <DropdownMenuSub key={g.kind}>
              <DropdownMenuSubTrigger
                disabled={g.items.length === 0}
                icon={<Icon />}
                className="[&>svg:last-child]:!size-4"
              >
                <span className="flex w-full items-center">
                  <span className="flex-1">{LINK_NOUN[g.kind]}</span>
                  <span className="w-6 text-right text-caption text-textMuted tabular-nums">{g.items.length}</span>
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="!z-[100] max-h-80 w-72 overflow-y-auto">
                {g.items.map((it) => {
                  const on = links.some((l) => l.kind === g.kind && l.text === it.link);
                  return (
                    <DropdownMenuItem
                      key={it.title + (it.sub ?? "")}
                      selected={on}
                      className={it.sub ? "!h-auto min-h-10 py-1.5" : undefined}
                      onSelect={(e) => {
                        e.preventDefault();
                        onToggle({ kind: g.kind, text: it.link });
                      }}
                    >
                      {it.sub ? (
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate" style={{ lineHeight: "20px" }}>
                            {it.title}
                          </span>
                          <span className="truncate text-caption text-textMuted" style={{ lineHeight: "20px" }}>
                            {it.sub}
                          </span>
                        </span>
                      ) : (
                        it.title
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href={`/customers/${customerId}`}>
            <FileText />
            <span className="flex-1">Open {customer}</span>
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
