"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown, FileText, Maximize2, Minus, Paperclip, PanelRight, PictureInPicture2, Trash2, X,
} from "lucide-react";
import { Send } from "./icons";
import { AgentMark } from "@/components/marks/AgentMark";
import { Avatar, cn } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import type { Mesh } from "@/components/ui/entity";
import { CONTACTS, COMPOSE_AI, TEMPLATES } from "@/data/emails-ai";

export type ComposeSeed = {
  to?: { name: string; email: string; avatar: number }[];
  subject?: string;
  body?: string;
  company?: { name: string; mesh: Mesh };
  /** Forwarded message block and its attachments. */
  forward?: { quote: string; attachments: { name: string; size: string }[] };
};

type Person = { name: string; email: string; avatar?: number };

const ICON_BTN = "flex size-control-lg items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary";

export function ComposeDialog({
  seed,
  onClose,
  onDiscard,
  onSend,
}: {
  seed: ComposeSeed;
  onClose: (draft: { to: Person[]; subject: string; body: string }) => void;
  onDiscard: () => void;
  onSend: (to: Person[], subject: string, body: string) => void;
}) {
  const [to, setTo] = useState<Person[]>(seed.to ?? []);
  const [toText, setToText] = useState("");
  const [cc, setCc] = useState(false);
  const [subject, setSubject] = useState(seed.subject ?? "");
  const [body, setBody] = useState(seed.body ?? "");
  const [writing, setWriting] = useState(false);
  const [layout, setLayout] = useState<"popup" | "drawer" | "full" | "min">("popup");
  const [files, setFiles] = useState(seed.forward?.attachments ?? []);
  const [hi, setHi] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const toRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    if (seed.to?.length) bodyRef.current?.focus();
    else toRef.current?.focus();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [seed]);

  const q = toText.trim().toLowerCase();
  const sugg = q ? CONTACTS.filter((c) => (c.name + " " + c.email).toLowerCase().includes(q) && !to.some((t) => t.email === c.email)).slice(0, 6) : [];
  const pick = (c: Person) => {
    setTo((t) => [...t, c]);
    setToText("");
    setHi(0);
  };
  const addTo = (raw: string) => {
    const v = raw.trim().replace(/,$/, "");
    if (!v) return;
    if (sugg[hi]) return pick(sugg[hi]);
    if (v.includes("@")) pick({ name: v, email: v });
  };

  const aiDraft = () => {
    if (writing) return;
    const full = COMPOSE_AI(to[0]?.name.split(" ")[0] ?? "there");
    const words = full.split(/(\s+)/);
    let i = 0;
    setWriting(true);
    setBody("");
    timer.current = setInterval(() => {
      i = Math.min(words.length, i + 2);
      setBody(words.slice(0, i).join(""));
      if (i >= words.length) {
        if (timer.current) clearInterval(timer.current);
        setWriting(false);
      }
    }, 24);
  };

  const frame =
    layout === "full"
      ? "inset-4"
      : layout === "drawer"
        ? "top-4 right-4 bottom-4 w-[min(520px,calc(100vw-32px))]"
        : layout === "min"
          ? "right-4 bottom-4 h-11 w-[min(360px,calc(100vw-32px))]"
          : "right-4 bottom-4 h-[min(640px,calc(100vh-32px))] w-[min(600px,calc(100vw-32px))]";

  return (
    <div
      role="dialog"
      aria-label="New email"
      className={cn(
        "fixed z-[80] flex flex-col overflow-hidden rounded-2xl border border-borderDark bg-appBg shadow-[0_32px_100px_-24px_rgba(0,0,0,0.35)] animate-[nw-rise_300ms_var(--ease-smooth)_both]",
        frame,
      )}
      style={layout === "popup" ? { translate: `${pos.x}px ${pos.y}px` } : undefined}
    >
      {["inset-x-3 top-0 h-1.5 cursor-ns-resize", "inset-x-3 bottom-0 h-1.5 cursor-ns-resize", "inset-y-3 left-0 w-1.5 cursor-ew-resize", "inset-y-3 right-0 w-1.5 cursor-ew-resize", "top-0 left-0 size-3 cursor-nwse-resize", "top-0 right-0 size-3 cursor-nesw-resize", "bottom-0 left-0 size-3 cursor-nesw-resize", "right-0 bottom-0 size-3 cursor-nwse-resize"].map((c) => (
        <div key={c} aria-hidden className={`absolute z-50 hidden touch-none md:block ${c}`} />
      ))}
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          className="flex h-toolbar shrink-0 cursor-grab touch-none items-center gap-2 border-b border-borderDark px-4 select-none"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            setPos({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y });
          }}
          onPointerUp={() => (drag.current = null)}
        >
          <span className="min-w-0 truncate text-label font-medium text-textPrimary" onClick={() => layout === "min" && setLayout("popup")}>
            {subject || "New email"}
          </span>
          <span className="ml-auto" />
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              aria-label="Layout"
              title="Layout"
              className="flex h-7 items-center gap-0.5 rounded-md px-1.5 text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg data-[state=open]:text-textPrimary"
            >
              <PictureInPicture2 className="size-4" />
              <ChevronDown className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6} style={{ zIndex: 100 }}>
              <DropdownMenuLabel>Open as</DropdownMenuLabel>
              <DropdownMenuItem icon={<PictureInPicture2 />} selected={layout === "popup"} onSelect={() => setLayout("popup")}>
                Pop-up
              </DropdownMenuItem>
              <DropdownMenuItem icon={<PanelRight />} selected={layout === "drawer"} onSelect={() => setLayout("drawer")}>
                Drawer
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Maximize2 />} selected={layout === "full"} onSelect={() => setLayout("full")}>
                Full screen
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<Minus />} onSelect={() => setLayout("min")}>
                Minimize
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            aria-label="Close and save draft"
            title="Close (saves a draft)"
            onClick={() => onClose({ to, subject, body })}
            className="flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex shrink-0 flex-col border-b border-borderDark">
          <div className="relative flex min-h-11 flex-wrap items-center gap-1.5 border-b border-borderDark px-4 py-1.5">
            <span className="w-14 shrink-0 text-label text-textMuted">To</span>
            {to.map((p, i) => (
              <span key={i} title={p.email} className="flex h-6 items-center gap-1.5 rounded-full border border-borderDark bg-panelBg/60 pr-1 pl-0.5 text-caption text-textPrimary">
                {p.avatar ? <Avatar n={p.avatar} size={18} className="block" /> : <span className="size-4.5 shrink-0 rounded-full bg-kbdBg" />}
                {p.name}
                <button
                  type="button"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => setTo(to.filter((_, j) => j !== i))}
                  className="flex size-4 items-center justify-center rounded-full text-textMuted hover:bg-borderDark hover:text-textPrimary"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
            <input
              ref={toRef}
              value={toText}
              onChange={(e) => {
                setToText(e.target.value);
                setHi(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && sugg.length) {
                  e.preventDefault();
                  setHi((h) => (h + 1) % sugg.length);
                }
                if (e.key === "ArrowUp" && sugg.length) {
                  e.preventDefault();
                  setHi((h) => (h - 1 + sugg.length) % sugg.length);
                }
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTo(toText);
                }
                if (e.key === "Backspace" && !toText && to.length) setTo(to.slice(0, -1));
              }}
              placeholder={to.length ? "" : "Name or email"}
              aria-label="To recipients"
              className="min-w-24 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
            />
            {sugg.length > 0 && (
              <ul role="listbox" className="absolute top-full left-14 z-20 mt-1 w-72 rounded-popover border border-borderDark bg-appBg p-1.5 shadow-xl">
                {sugg.map((c, i) => (
                  <li key={c.email}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={i === hi}
                      onMouseEnter={() => setHi(i)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pick(c)}
                      className={cn("flex min-h-10 w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left", i === hi && "bg-panelBg")}
                    >
                      <Avatar n={c.avatar} size={22} className="block" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-label text-textPrimary">{c.name}</span>
                        <span className="truncate text-caption text-textMuted">{c.email}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" onClick={() => setCc(!cc)} className="shrink-0 rounded px-1.5 text-caption text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
              Cc/Bcc
            </button>
          </div>
          {cc && (
            <>
              <label className="flex h-11 items-center gap-3 border-b border-borderDark px-4">
                <span className="w-14 shrink-0 text-label text-textMuted">Cc</span>
                <input placeholder="Name or email" className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted" />
              </label>
              <label className="flex h-11 items-center gap-3 border-b border-borderDark px-4">
                <span className="w-14 shrink-0 text-label text-textMuted">Bcc</span>
                <input placeholder="Name or email" className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted" />
              </label>
            </>
          )}
          <label className="flex h-11 items-center gap-3 px-4">
            <span className="w-14 shrink-0 text-label text-textMuted">Subject</span>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="What's it about?"
              className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
            />
            {seed.company && (
              <span className="hidden h-5 shrink-0 items-center gap-1.5 rounded-full border border-borderDark pr-2 pl-1 text-caption text-textSecondary sm:flex">
                <span className={`size-3.5 rounded-[4px] mesh-g${seed.company.mesh}`} />
                {seed.company.name}
              </span>
            )}
          </label>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-3">
          <textarea
            ref={bodyRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && to.length) onSend(to, subject, body);
            }}
            placeholder="Write your email…"
            className="min-h-40 w-full flex-1 resize-none bg-transparent text-body leading-6 text-textPrimary outline-none placeholder:text-textMuted"
          />
          {seed.forward && <p className="mt-3 border-l-2 border-borderDark pl-3 text-label leading-5 whitespace-pre-line text-textMuted">{seed.forward.quote}</p>}
          {files.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {files.map((f) => (
                <span key={f.name} className="flex max-w-56 animate-fade-in items-center gap-2 rounded-lg border border-borderDark bg-appBg py-1 pr-1 pl-1">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-borderDark bg-gradient-to-b from-card to-panelBg text-textSecondary">
                    <FileText className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-caption text-textPrimary">{f.name}</span>
                    <span className="truncate text-micro text-textMuted tabular-nums">{f.size}</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${f.name}`}
                    onClick={() => setFiles(files.filter((x) => x !== f))}
                    className="flex size-6 shrink-0 items-center justify-center rounded text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 border-t border-borderDark px-3 py-2.5">
          <button
            type="button"
            disabled={!to.length || writing}
            title={to.length ? "Send (⌘↵)" : "Add a recipient to send"}
            onClick={() => onSend(to, subject, body)}
            className="flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <Send className="size-4" />
            Send
          </button>
          <button
            type="button"
            disabled={writing}
            onClick={aiDraft}
            className="flex h-control-lg shrink-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-3 text-label whitespace-nowrap text-textPrimary shadow-xs transition-colors hover:bg-panelBg disabled:opacity-50"
          >
            <AgentMark className="size-4 shrink-0" />
            {writing ? "Writing…" : "Draft with AI"}
          </button>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger className="flex h-control-lg items-center gap-1.5 rounded-md px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg">
              <FileText className="size-4 text-textMuted" />
              <span className="hidden sm:inline">Templates</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" sideOffset={6} className="w-60" style={{ zIndex: 100 }}>
              <DropdownMenuLabel>Templates</DropdownMenuLabel>
              {TEMPLATES.map((t) => (
                <DropdownMenuItem
                  key={t.name}
                  icon={<FileText />}
                  onSelect={() => {
                    if (!subject) setSubject(t.subject);
                    setBody(t.body(to[0]?.name.split(" ")[0] ?? "there"));
                  }}
                >
                  {t.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" aria-label="Attach files" title="Attach files" className={ICON_BTN}>
            <Paperclip className="size-4" />
          </button>
          <span className="ml-auto" />
          <button type="button" aria-label="Discard" title="Discard" onClick={onDiscard} className={cn(ICON_BTN, "hover:text-red-600")}>
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
