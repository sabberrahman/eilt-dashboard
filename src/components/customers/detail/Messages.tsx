"use client";

import { useState } from "react";
import { AtSign, Download, Ellipsis, MessageSquare, Mic, Paperclip, Play, SendHorizontal, Smile, SquarePen, Trash2 } from "lucide-react";
import { avatarBg, cn } from "@/components/ui";
import type { CustomerDetail, NoteItem } from "@/data/customers-detail-types";
import { MESH, icon } from "../tones";
import { EmptyState, BAR, BAR_SOFT, CARD, Dot } from "./Empty";

function Segment({ items, value, onChange }: { items: [string, string][]; value: number; onChange: (i: number) => void }) {
  return (
    <div role="group" aria-label="Show" className="flex h-control rounded-md border border-borderDark p-0.5">
      {items.map(([label, count], i) => (
        <button
          key={label}
          type="button"
          aria-pressed={value === i}
          onClick={() => onChange(i)}
          className={cn("flex items-center gap-1.5 rounded px-2.5 text-caption transition-colors", value === i ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
        >
          {label}
          <span className="tabular-nums opacity-70">{count}</span>
        </button>
      ))}
    </div>
  );
}

function Threads({ c }: { c: CustomerDetail }) {
  const m = c.messages;
  return (
    <div className="flex animate-fade flex-col">
      {m.threads.map((t) => (
        <div key={t.id ?? t.subject} className="group/thread relative">
          <button type="button" className="crm-focus flex w-full items-start gap-3 border-b border-borderDark px-4 py-3 text-left transition-colors hover:bg-panelBg/60">
            <span className="relative mt-0.5">
              <span className="flex shrink-0 rounded-full" style={{ width: 28, height: 28, ...(t.av ? avatarBg(t.av) : {}) }} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex items-center gap-2">
                <span className="truncate text-label leading-5 font-medium text-textPrimary">{t.name}</span>
                <span className="ml-auto shrink-0 text-caption text-textMuted tabular-nums transition-opacity group-focus-within/thread:opacity-0 group-hover/thread:opacity-0">{t.when}</span>
              </span>
              <span className={cn("truncate text-label leading-5", t.unread ? "text-textPrimary" : "text-textSecondary")}>{t.subject}</span>
              <span className="flex items-center gap-2">
                <span className="line-clamp-1 flex-1 text-caption leading-4.5 text-textMuted">{t.preview}</span>
                {t.dot && <span className="size-2 shrink-0 rounded-full bg-highlight" />}
              </span>
            </span>
          </button>
          <button
            type="button"
            aria-label={`More for ${t.subject}`}
            className="absolute top-2.5 right-3 flex size-7 items-center justify-center rounded-md text-textMuted opacity-0 transition-[opacity,background-color] group-focus-within/thread:opacity-100 group-hover/thread:opacity-100 hover:bg-appBg hover:text-textPrimary"
          >
            <Ellipsis className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

function ComposerTool({ icon: Icon, label, title }: { icon: typeof Mic; label: string; title: string }) {
  return (
    <button type="button" aria-label={label} title={title} className="flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-borderDark">
      <Icon className="size-4 text-textMuted" />
    </button>
  );
}

function NotesPane({ c }: { c: CustomerDetail }) {
  const [draft, setDraft] = useState("");
  const [notes, setNotes] = useState<NoteItem[]>(c.notes?.items ?? []);
  const save = () => {
    if (!draft.trim()) return;
    setNotes((n) => [{ who: "Jane Moore", av: 3, when: "Just now", text: draft.trim() }, ...n]);
    setDraft("");
  };
  return (
    <div className="flex animate-fade flex-col gap-3 p-3">
      <div className="chatbox-idle relative box-border flex w-full flex-col items-start justify-end gap-3 rounded-panel border border-borderDark bg-card p-2.5 transition-shadow duration-300 ease-out">
        <div className="flex min-h-0 w-full grow flex-row items-start px-1 py-1">
          <textarea
            aria-label="Write a note for your team…"
            placeholder="Write a note for your team…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="field-sizing-content max-h-[200px] min-h-control w-full resize-none overflow-y-auto bg-transparent text-body leading-7 text-textPrimary outline-none placeholder:text-textMuted placeholder:opacity-50"
          />
        </div>
        <div className="flex w-full shrink-0 flex-row items-center gap-1 sm:gap-2">
          <ComposerTool icon={Paperclip} label="Attach a file" title="Attach a file" />
          <ComposerTool icon={AtSign} label="Mention someone" title="Mention" />
          <ComposerTool icon={Smile} label="Add an emoji" title="Add an emoji" />
          <div className="mx-1 hidden h-4.5 w-hairline shrink-0 bg-borderDark sm:block" />
          <span className="min-w-0 truncate text-caption text-textMuted">Only your team sees notes</span>
          <div className="ml-auto flex shrink-0 flex-row items-center gap-2">
            <ComposerTool icon={Mic} label="Record a voice note" title="Record a voice note" />
            <button
              type="button"
              aria-label="Save note"
              title="Save note"
              onClick={save}
              className={cn(
                "flex size-control shrink-0 items-center justify-center rounded-md transition-[background-color,opacity] hover:opacity-90",
                draft.trim() ? "bg-brand text-brandFg" : "bg-kbdBg text-textMuted",
              )}
            >
              <SendHorizontal className="size-4 shrink-0 fill-current stroke-current" />
            </button>
          </div>
        </div>
      </div>
      {notes.length ? (
        <ul className="flex flex-col gap-2">
          {notes.map((n, i) => (
            <li key={i} className="group flex animate-fade-in gap-3 rounded-lg border border-borderDark bg-card p-3">
              <span className="flex shrink-0 rounded-full" style={{ width: 22, height: 22, ...(n.av ? avatarBg(n.av) : {}) }} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-caption font-medium text-textPrimary">{n.who}</span>
                  <span className="text-caption text-textMuted">{n.when}</span>
                  <button
                    type="button"
                    aria-label="Delete note"
                    onClick={() => setNotes((all) => all.filter((_, j) => j !== i))}
                    className="ml-auto flex size-6 items-center justify-center rounded-md opacity-0 transition-[opacity,background-color] group-hover:opacity-100 hover:bg-panelBg focus-visible:opacity-100"
                  >
                    <Trash2 className="size-3.5 text-textMuted" />
                  </button>
                </div>
                <p className="text-label leading-5 whitespace-pre-line text-textPrimary">{n.text}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          art={<NotesArt m={c.notes?.empty?.meshes ?? [2, 1]} />}
          title={c.notes?.empty?.title ?? "No notes yet"}
          text={c.notes?.empty?.text ?? "Jot down context your team should know – preferences, risks, who to call. Notes never reach the customer."}
        />
      )}
    </div>
  );
}

function NotesArt({ m }: { m: number[] }) {
  const head = (mesh: number) => (
    <span className="flex items-center gap-2">
      <Dot m={mesh} size={16} />
      <span className={BAR} style={{ width: "40%", height: 5 }} />
      <span className="ml-auto">
        <span className={BAR_SOFT} style={{ width: 22, height: 5 }} />
      </span>
    </span>
  );
  return (
    <div className="relative h-[140px] w-[270px]">
      <div className={cn(CARD, "absolute top-0 left-[20px] flex w-[170px] flex-col gap-2 p-3 opacity-70")}>
        {head(m[0] ?? 2)}
        <span className={BAR} style={{ width: "86%", height: 5 }} />
        <span className={BAR_SOFT} style={{ width: "70%", height: 5 }} />
      </div>
      <div className={cn(CARD, "absolute top-[22px] left-[60px] flex w-[170px] flex-col gap-2 p-3 shadow-lg")}>
        {head(m[1] ?? 1)}
        <span className={BAR} style={{ width: "90%", height: 5 }} />
        <span className={BAR_SOFT} style={{ width: "78%", height: 5 }} />
        <span className={BAR_SOFT} style={{ width: "52%", height: 5 }} />
      </div>
      <div className={cn(CARD, "absolute top-[96px] left-[108px] flex w-[140px] rotate-[-3deg] items-center gap-2 px-3 py-2.5 shadow-xl")}>
        <span className={BAR} style={{ width: "60%", height: 5 }} />
        <span className="h-3 w-px bg-textMuted" />
      </div>
    </div>
  );
}

export function MessagesPane({ c }: { c: CustomerDetail }) {
  const [show, setShow] = useState(0);
  const m = c.messages;
  return (
    <div className="flex animate-fade-in flex-col">
      <div className="flex items-center gap-2 border-b border-borderDark px-3 py-2">
        <Segment
          items={[
            ["Conversations", m.counts[0] ?? String(m.threads.length)],
            ["Notes", m.counts[1] ?? "0"],
          ]}
          value={show}
          onChange={setShow}
        />
        {show === 0 && (
          <span className="ml-auto">
            <button type="button" className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
              <SquarePen className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 whitespace-nowrap text-textSecondary">New</span>
            </button>
          </span>
        )}
      </div>
      {show === 0 ? <Threads c={c} /> : <NotesPane c={c} />}
    </div>
  );
}

function FilesArt({ m }: { m: number[] }) {
  const card = (cls: string, mesh: number, wide: boolean) => (
    <div className={cn(CARD, "absolute flex h-[112px] w-[92px] flex-col gap-2 p-2.5", cls)}>
      <span className={cn("shrink-0 rounded-md", MESH[mesh])} style={{ width: 18, height: 18 }} />
      <span className={BAR} style={{ width: wide ? "80%" : "40%", height: 6 }} />
      {wide && <span className={BAR_SOFT} style={{ width: "55%", height: 5 }} />}
      <span className="mt-auto flex items-center justify-between">
        <span className={BAR_SOFT} style={{ width: "40%", height: 5 }} />
        <span className="size-2.5 rounded-[3px] border border-borderDark" />
      </span>
    </div>
  );
  return (
    <div className="relative h-[140px] w-[270px]">
      {card("top-4 left-[34px] rotate-[-8deg] opacity-70", m[0] ?? 5, false)}
      {card("top-4 left-[144px] rotate-[8deg] opacity-70", m[1] ?? 2, false)}
      {card("top-0 left-[89px] shadow-xl", m[2] ?? 1, true)}
    </div>
  );
}

const KIND = ["All", "Images", "Videos", "Other"];

export function FilesPane({ c, onMessages }: { c: CustomerDetail; onMessages: () => void }) {
  const f = c.files;
  const [show, setShow] = useState(0);
  if (!f || (!f.tiles.length && !f.others.length))
    return (
      <EmptyState
        art={<FilesArt m={f?.empty?.meshes ?? []} />}
        title={f?.empty?.title ?? "No files yet"}
        text={f?.empty?.text ?? `Images, videos and other files shared in Messages with ${c.name} collect here. Contracts and reports live in Documents.`}
        action={f?.empty?.button ?? "Open Messages"}
        actionIcon={MessageSquare}
        onAction={onMessages}
      />
    );
  const k = KIND[show];
  const tiles = f.tiles.filter((t) => k === "All" || (k === "Videos" ? t.video : k === "Images" ? !t.video : false));
  const others = k === "All" || k === "Other" ? f.others : [];
  return (
    <div className="flex animate-fade-in flex-col">
      <div className="flex items-center gap-2 border-b border-borderDark px-3 py-2">
        <Segment items={f.counts} value={show} onChange={setShow} />
      </div>
      <div className="flex animate-fade flex-col gap-4 p-3">
        {tiles.length > 0 && (
          <div className="grid grid-cols-3 gap-1.5">
            {tiles.map((t, i) => (
              <button key={i} type="button" title={t.title ?? undefined} className="group/file relative aspect-square overflow-hidden rounded-lg border border-borderDark">
                <span className="relative block size-full overflow-hidden bg-panelBg transition-transform duration-500 ease-smooth group-hover/file:scale-105">
                  <span className={cn("block size-full bg-cover bg-center", t.mesh ? MESH[t.mesh] : "")} style={t.av ? avatarBg(t.av) : undefined} />
                  {t.video && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex size-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm">
                        <Play className="ml-px size-3.5 fill-current" />
                      </span>
                    </span>
                  )}
                </span>
                {t.dur && <span className="absolute right-1 bottom-1 rounded bg-black/50 px-1 text-micro leading-4 text-white tabular-nums">{t.dur}</span>}
              </button>
            ))}
          </div>
        )}
        {others.length > 0 && (
          <ul className="flex flex-col">
            {others.map((o) => {
              const Icon = icon(o.icon);
              return (
                <li key={o.name} className="group/row relative">
                  <button type="button" className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 pr-10 text-left transition-colors hover:bg-panelBg">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-gradient-to-b from-card to-panelBg text-textSecondary">
                      <Icon className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-label text-textPrimary">{o.name}</span>
                      <span className="truncate text-caption text-textMuted tabular-nums">{o.meta}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Download ${o.name}`}
                    className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-textMuted opacity-0 transition-[opacity,background-color,color] group-hover/row:opacity-100 hover:bg-appBg hover:text-textPrimary"
                  >
                    <Download className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
