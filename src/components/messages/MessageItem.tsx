"use client";

// One message in a thread: avatar, name + time, body, attachments, reactions, reply summary,
// and the hover toolbar (quick reactions, reaction picker, reply in thread, forward, more).
import { useState } from "react";
import { Copy, Download, Ellipsis, File, FileArchive, FileHeadphone, Forward, Link2, Play, Search, SmilePlus } from "lucide-react";
import { MessageSquareReply } from "@/components/inbox/icons";
import { avatarBg, cn } from "@/components/ui";
import { Popover, PopoverContent, PopoverTrigger, PopoverClose } from "@/components/overlay/Popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import { ALL_REACTIONS, ME, QUICK_REACTIONS, TEAMMATES, type ChatMessage, type MessageFile, type Thread } from "@/data/messages";

const TOOL =
  "flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg data-[state=open]:text-textPrimary";
const EMOJI = "flex size-7 items-center justify-center rounded-md text-[15px] transition-[background-color,transform] hover:scale-110 hover:bg-panelBg";

export type Reply = { name: string; av: number; time: string; body: string };

/** Background for a media tile: our mesh gradients, or a person-style gradient. */
function tileBg(bg: string): { className?: string; style?: React.CSSProperties } {
  const m = bg.match(/^avatar-(\d+)$/);
  return m ? { style: avatarBg(Number(m[1])) } : { className: bg };
}

function Files({ files }: { files: MessageFile[] }) {
  const media = files.filter((f) => f.kind !== "file");
  const docs = files.filter((f) => f.kind === "file");
  const size = media.length > 1 ? "h-28 w-40" : "h-40 w-60";
  return (
    <div className="mt-1.5 flex flex-col gap-2">
      {media.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {media.map((f) => {
            const bg = tileBg(f.bg);
            return (
              <button key={f.name} type="button" title={f.title} className="group/file relative overflow-hidden rounded-lg border border-borderDark">
                <span className={`relative block overflow-hidden bg-panelBg ${size}`}>
                  <span className={cn("block size-full bg-cover bg-center", bg.className)} style={bg.style} />
                  {f.kind === "video" && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex size-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm">
                        <Play className="ml-px size-3.5 fill-current" />
                      </span>
                    </span>
                  )}
                </span>
                <span className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-black/55 to-transparent px-2 pt-5 pb-1.5 text-left opacity-0 transition-opacity group-hover/file:opacity-100">
                  <span className="min-w-0 flex-1 truncate text-caption text-white">{f.name}</span>
                  {f.kind === "video" && f.duration && <span className="text-micro text-white/80 tabular-nums">{f.duration}</span>}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {docs.map((f) => {
        if (f.kind !== "file") return null;
        const Icon = f.icon === "archive" ? FileArchive : f.icon === "audio" ? FileHeadphone : File;
        return (
          <div key={f.name} className="flex w-full max-w-72 items-center gap-2.5 rounded-lg border border-borderDark bg-card p-2 pr-1.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-gradient-to-b from-card to-panelBg text-textSecondary">
              <Icon className="size-4" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-label text-textPrimary">{f.name}</span>
              <span className="truncate text-caption text-textMuted tabular-nums">{f.meta}</span>
            </span>
            <button
              type="button"
              aria-label={`Download ${f.name}`}
              className="flex size-7 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <Download className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function ForwardPicker({ msg, others, onPick }: { msg: ChatMessage; others: Thread[]; onPick: (name: string) => void }) {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const people = TEAMMATES.slice(0, 3).filter((p) => !s || p.name.toLowerCase().includes(s));
  const convs = others.filter((t) => !s || `${t.name} ${t.company} ${t.subject}`.toLowerCase().includes(s)).slice(0, 8);
  const row = "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-panelBg";
  return (
    <>
      <div className="border-b border-borderDark px-3 pt-3 pb-2.5">
        <span className="text-caption text-textMuted">Forward message</span>
        <p className="mt-1.5 line-clamp-2 border-l-2 border-borderDark pl-2 text-caption leading-5 text-textSecondary">{msg.body}</p>
      </div>
      <label className="flex h-10 items-center gap-2 border-b border-borderDark px-3">
        <Search className="size-4 shrink-0 text-textMuted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search people and conversations"
          aria-label="Forward to"
          className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
        />
      </label>
      <div className="flex max-h-72 flex-col overflow-y-auto p-1">
        {people.length > 0 && <span className="px-2 pt-1.5 pb-1 text-micro tracking-wide text-textMuted uppercase">Teammates</span>}
        {people.map((p) => (
          <PopoverClose key={p.name} asChild>
            <button type="button" className={row} onClick={() => onPick(p.name)}>
              <span className="size-6 shrink-0 rounded-full" style={avatarBg(p.av)} />
              <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{p.name}</span>
              <span className="text-caption text-textMuted">Teammate</span>
            </button>
          </PopoverClose>
        ))}
        {convs.length > 0 && <span className="px-2 pt-2 pb-1 text-micro tracking-wide text-textMuted uppercase">Conversations</span>}
        {convs.map((t) => (
          <PopoverClose key={t.id} asChild>
            <button type="button" className={row} onClick={() => onPick(t.name)}>
              <span className="size-6 shrink-0 rounded-full" style={avatarBg(t.av)} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label text-textPrimary">{t.name}</span>
                <span className="truncate text-caption text-textMuted">
                  {t.company} · {t.subject}
                </span>
              </span>
            </button>
          </PopoverClose>
        ))}
      </div>
    </>
  );
}

export function MessageItem({
  msg,
  animate,
  reactions,
  replies,
  others,
  onReact,
  onReply,
  onForward,
  onCopyText,
  onCopyLink,
}: {
  msg: ChatMessage;
  animate: boolean;
  /** Emojis the signed-in teammate reacted with, in order. */
  reactions: string[];
  replies: Reply[];
  others: Thread[];
  onReact: (emoji: string) => void;
  onReply: () => void;
  onForward: (name: string) => void;
  onCopyText: () => void;
  onCopyLink: () => void;
}) {
  const [open, setOpen] = useState<null | "react" | "forward" | "more">(null);
  const toggle = (k: "react" | "forward" | "more") => (o: boolean) => setOpen(o ? k : null);
  const last = replies[replies.length - 1];
  return (
    <article className={cn("group relative flex gap-3 px-5 transition-colors hover:bg-panelBg/50 md:px-8 pt-3 pb-1", animate && "animate-user-msg")}>
      <div className="w-9 shrink-0">
        <span aria-hidden className="flex shrink-0 rounded-full" style={{ ...avatarBg(msg.av), width: 36, height: 36 }} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <span className="text-label font-medium text-textPrimary">{msg.name}</span>
          <span className="text-caption text-textMuted tabular-nums">{msg.time}</span>
          {msg.note && (
            <span className="rounded bg-amber-100 px-1.5 text-micro leading-4 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">Note</span>
          )}
        </div>
        <p className="text-body leading-6 whitespace-pre-line text-textPrimary">{msg.body}</p>
        {msg.files && <Files files={msg.files} />}
        {reactions.length > 0 && (
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {reactions.map((e) => (
              <button
                key={e}
                type="button"
                title={ME.name}
                aria-pressed
                onClick={() => onReact(e)}
                className="flex h-6 animate-[nw-pop_260ms_var(--ease-smooth)_both] items-center gap-1 rounded-full border px-2 text-caption tabular-nums transition-colors border-brand/40 bg-brandSoft text-textPrimary"
              >
                <span className="text-[13px] leading-none">{e}</span>1
              </button>
            ))}
          </div>
        )}
        {last && (
          <button
            type="button"
            onClick={onReply}
            className="group/sum mt-1 -ml-1 flex w-fit animate-fade items-center gap-2 rounded-md py-1 pr-2 pl-1 transition-colors hover:bg-appBg hover:shadow-[inset_0_0_0_1px_var(--ac-border)]"
          >
            <span className="flex -space-x-1">
              {[...new Map(replies.map((r) => [r.av, r])).values()].slice(0, 3).map((r) => (
                <span key={r.av} className="size-5 rounded-md ring-2 ring-appBg" style={avatarBg(r.av)} />
              ))}
            </span>
            <span className="text-caption font-medium text-brandText">
              {replies.length} {replies.length === 1 ? "reply" : "replies"}
            </span>
            <span className="text-caption text-textMuted group-hover/sum:hidden">Last reply {last.time}</span>
            <span className="hidden text-caption text-textMuted group-hover/sum:inline">View thread</span>
          </button>
        )}
      </div>
      <div
        className={cn(
          "absolute -top-4 right-5 z-10 transition-opacity md:right-8",
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100",
        )}
      >
        <div role="toolbar" aria-label="Message actions" className="flex items-center gap-0.5 rounded-lg border border-borderDark bg-card p-0.5 shadow-[0_4px_14px_-6px_rgba(0,0,0,0.2)]">
          {QUICK_REACTIONS.map((e) => (
            <button key={e} type="button" aria-label={`React ${e}`} className={EMOJI} onClick={() => onReact(e)}>
              {e}
            </button>
          ))}
          <Popover open={open === "react"} onOpenChange={toggle("react")}>
            <PopoverTrigger aria-label="Add reaction" title="Add reaction" className={TOOL}>
              <SmilePlus className="size-4" />
            </PopoverTrigger>
            <PopoverContent align="end" flush className="w-auto">
              <div className="grid grid-cols-6 gap-0.5 p-2">
                {ALL_REACTIONS.map((e, i) => (
                  <PopoverClose
                    key={e}
                    aria-label={`React ${e}`}
                    onClick={() => onReact(e)}
                    style={{ animationDelay: `${i * 12}ms` }}
                    className="flex size-8 animate-[nw-pop_260ms_var(--ease-smooth)_both] items-center justify-center rounded-md text-[17px] transition-[background-color,transform] hover:scale-110 hover:bg-panelBg"
                  >
                    {e}
                  </PopoverClose>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <span className="mx-0.5 h-4 w-hairline bg-borderDark" />
          <button type="button" aria-label="Reply in thread" title="Reply in thread" className={TOOL} onClick={onReply}>
            <MessageSquareReply className="size-4" />
          </button>
          <Popover open={open === "forward"} onOpenChange={toggle("forward")}>
            <PopoverTrigger aria-label="Forward" title="Forward" className={TOOL}>
              <Forward className="size-4" />
            </PopoverTrigger>
            <PopoverContent align="end" flush className="flex w-80 flex-col">
              <ForwardPicker msg={msg} others={others} onPick={onForward} />
            </PopoverContent>
          </Popover>
          <DropdownMenu modal={false} open={open === "more"} onOpenChange={toggle("more")}>
            <DropdownMenuTrigger aria-label="More actions" className={TOOL}>
              <Ellipsis className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={6} className="w-48">
              <DropdownMenuItem icon={<Copy />} onSelect={onCopyText}>
                Copy text
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Link2 />} onSelect={onCopyLink}>
                Copy link
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </article>
  );
}
