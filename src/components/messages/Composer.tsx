"use client";

// Thread composer: text box, + menu, @ mention, write-mode menu (message / note / ask AI), Draft, voice note, send.
import { useRef, useState } from "react";
import { AtSign, ChevronDown, FilePlus2, ListPlus, MessageSquare, Mic, Paperclip, Plus, Smile, Sparkles, SquareText, Check } from "lucide-react";
import { SendHorizontal } from "@/components/inbox/icons";
import { cn } from "@/components/ui";
import { AgentMark } from "@/components/marks/AgentMark";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import { toast } from "@/components/overlay/Toast";
import { ME } from "@/data/messages";

export type Mode = "message" | "note" | "ai";

const SEND_LABEL: Record<Mode, string> = { message: "Send", note: "Save note", ai: "Ask" };

const MODES: { value: Mode; label: string; icon: typeof MessageSquare; hint?: string }[] = [
  { value: "message", label: "Message", icon: MessageSquare },
  { value: "note", label: "Note", icon: SquareText, hint: "Only your team sees it" },
  { value: "ai", label: "Ask AI", icon: Sparkles, hint: "Ask Rune about this thread" },
];

const BTN = "flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark";
const PILL = "flex flex-row items-center gap-1.5 rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark";

export function Composer({
  first,
  onSend,
  onAddTask,
  onAttachDoc,
}: {
  /** First name of the contact ("Veronica"). */
  first: string;
  onSend: (text: string, mode: Mode) => void;
  onAddTask: () => void;
  onAttachDoc: () => void;
}) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("message");
  const [focus, setFocus] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const drafting = useRef<ReturnType<typeof setInterval> | null>(null);

  const cur = MODES.find((m) => m.value === mode)!;
  const placeholder =
    mode === "note" ? "Write a note only your team can see…" : mode === "ai" ? `Ask Rune about this conversation with ${first}…` : `Write to ${first}…`;
  const ready = text.trim().length > 0 && mode !== "ai";

  const insert = (s: string) => {
    const el = ta.current;
    const at = el?.selectionStart ?? text.length;
    const next = text.slice(0, at) + s + text.slice(el?.selectionEnd ?? at);
    setText(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + s.length, at + s.length);
    });
  };

  const send = () => {
    if (!ready) return;
    onSend(text.trim(), mode);
    setText("");
  };

  const draft = () => {
    const full = `Hi ${first},\n\nThanks for getting back to me. I'll follow up with the details shortly.\n\nBest,\n${ME.name.split(" ")[0]}`;
    if (drafting.current) clearInterval(drafting.current);
    const words = full.split(/(?<=\s)/);
    let i = 0;
    setText("");
    drafting.current = setInterval(() => {
      i += 1;
      setText(words.slice(0, i).join(""));
      if (i >= words.length && drafting.current) {
        clearInterval(drafting.current);
        drafting.current = null;
        ta.current?.focus();
      }
    }, 40);
  };

  return (
    <div className="shrink-0 px-4 pt-2 pb-4 md:px-6">
      <div
        data-chat-composer="true"
        onFocus={() => setFocus(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocus(false);
        }}
        className={cn(
          "relative box-border flex w-full flex-col items-start justify-end gap-3 rounded-panel border bg-card p-2.5 transition-[box-shadow,border-color] duration-300 ease-out",
          focus ? "chatbox-focus" : "chatbox-idle",
          mode === "note" ? "border-amber-300/70 dark:border-amber-500/40" : "border-borderDark",
        )}
      >
        <input ref={file} type="file" multiple tabIndex={-1} aria-hidden className="sr-only" />
        <div className="flex min-h-0 w-full grow flex-row items-start px-1 py-1">
          <textarea
            ref={ta}
            rows={1}
            value={text}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            className="field-sizing-content max-h-[200px] min-h-control w-full resize-none overflow-y-auto bg-transparent text-body leading-7 text-textPrimary outline-none placeholder:text-textMuted placeholder:opacity-50"
          />
        </div>
        <div className="flex w-full shrink-0 flex-row items-center justify-between gap-3">
          <div className="flex flex-row items-center gap-1 sm:gap-2">
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger title="Add" aria-label="Add" className={BTN}>
                <Plus className="size-4 text-textMuted" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" sideOffset={6} className="w-56">
                <DropdownMenuItem icon={<ListPlus />} onSelect={onAddTask}>
                  Add a task
                </DropdownMenuItem>
                <DropdownMenuItem icon={<FilePlus2 />} onSelect={onAttachDoc}>
                  Attach a document
                </DropdownMenuItem>
                <DropdownMenuItem icon={<Paperclip />} onSelect={() => file.current?.click()}>
                  Upload a file
                </DropdownMenuItem>
                <DropdownMenuItem icon={<Smile />} onSelect={() => setTimeout(() => insert("🙂"), 0)}>
                  Insert an emoji
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <button type="button" title="Mention" aria-label="Mention someone" className={BTN} onClick={() => insert("@")}>
              <AtSign className="size-4 text-textMuted" />
            </button>
            <div className="mx-1 hidden h-4.5 w-hairline shrink-0 bg-borderDark sm:block" />
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger aria-label={`Writing a ${cur.label}`} className={PILL}>
                <cur.icon className="size-4 shrink-0 text-textSecondary" />
                <span className="text-body leading-5 text-textSecondary">{cur.label}</span>
                <ChevronDown className="size-3.5 text-textMuted" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" sideOffset={6} className="w-72">
                <DropdownMenuLabel>Write a</DropdownMenuLabel>
                {MODES.map((m) => (
                  <DropdownMenuItem
                    key={m.value}
                    icon={<m.icon />}
                    onSelect={() => {
                      setMode(m.value);
                      setTimeout(() => ta.current?.focus(), 0);
                    }}
                    shortcut={m.value === mode ? <Check className="size-4 text-textPrimary" /> : m.hint}
                  >
                    {m.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <button type="button" title="Draft a reply with AI" className={PILL} onClick={draft}>
              <AgentMark />
              <span className="hidden text-body leading-5 text-textSecondary sm:block">Draft</span>
            </button>
          </div>
          <div className="ml-auto flex shrink-0 flex-row items-center gap-2">
            <button
              type="button"
              title="Record a voice note"
              aria-label="Record a voice note"
              className={BTN}
              onClick={() => toast({ icon: <Mic />, message: "Voice notes are coming soon" })}
            >
              <Mic className="size-4 text-textMuted" />
            </button>
            <button
              type="button"
              data-send="true"
              data-ready={ready ? "true" : "false"}
              aria-label={SEND_LABEL[mode]}
              title={SEND_LABEL[mode]}
              onClick={send}
              className="flex size-control items-center justify-center rounded-md transition-[background-color,opacity] hover:opacity-90"
            >
              <SendHorizontal className="size-4 shrink-0 fill-current stroke-current" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

