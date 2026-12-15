"use client";

// The agent conversation: user bubble, "Thinking…" step timeline, streamed answer, result cards.
// Timing measured on the reference: answer block at ~430ms, a step every ~720ms, Processing,
// then ~800ms later the timeline folds into "N tools used" and the answer streams a word every ~85ms.
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, CornerDownRight, Database, FileText, Mail, RefreshCw, Search, Target, ThumbsUp } from "lucide-react";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import { reasoningFor, replayScript, scriptFor, type ChatCard, type ChatReplay, type ChatScript, type StepIcon } from "@/data/agent-chat";
import { ChatCards } from "./ChatCards";

export type Turn = {
  id: number;
  user: string;
  agent: AgentName;
  script: ChatScript;
  reasoning: string;
  phase: "pending" | "think" | "stream" | "done";
  /** Tool steps shown so far. */
  shown: number;
  processing: boolean;
  words: number;
};

type Token = { text: string; bold: boolean; space: boolean };

/** Splits an answer into word and space tokens; `**x**` marks medium-weight words. */
export function tokenize(answer: string): Token[] {
  const out: Token[] = [];
  let bold = false;
  for (const part of answer.split(/(\*\*|\s+)/)) {
    if (!part) continue;
    if (part === "**") bold = !bold;
    else out.push({ text: part, bold, space: /^\s+$/.test(part) });
  }
  return out;
}

const wordCount = (answer: string) => tokenize(answer).filter((t) => !t.space).length;

let nextId = 1;

/** A finished turn from a ready-made script (previous chats, hand-offs). */
export function readyTurn(user: string, agent: AgentName, script: ChatScript, reasoning?: string): Turn {
  return { id: nextId++, user, agent, script, reasoning: reasoning ?? reasoningFor(user, script), phase: "done", shown: script.steps.length, processing: true, words: Infinity };
}

/** Runs canned conversations. `send` adds a turn and plays it; `reset` clears everything. */
export function useAgentChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const timers = useRef<number[]>([]);

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  // A typed message: thinking at 430ms, +720ms per step, +720 processing, +800 answer.
  // A replayed conversation starts thinking at once and moves every 700ms (measured on the reference).
  const play = useCallback((id: number, script: ChatScript, replay = false) => {
    const patch = (p: Partial<Turn>) => setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    const gap = replay ? 700 : 720;
    let t = replay ? 0 : 430;
    if (!replay) at(t, () => patch({ phase: "think" }));
    script.steps.forEach((_, i) => {
      t += gap;
      at(t, () => patch({ shown: i + 1 }));
    });
    t += gap;
    at(t, () => patch({ processing: true }));
    t += replay ? 700 : 800;
    at(t, () => patch({ phase: "stream", words: 0 }));
    const total = wordCount(script.answer);
    for (let w = 1; w <= total; w++) {
      t += 45 + Math.random() * 80;
      at(t, () => patch({ words: w }));
    }
    t += 220;
    at(t, () => patch({ phase: "done" }));
  }, []);

  const count = useRef(0);
  count.current = turns.length;
  const send = useCallback(
    (text: string, agent: AgentName) => {
      const script = scriptFor(text, count.current);
      const id = nextId++;
      setTurns((ts) => [
        ...ts,
        { id, user: text, agent, script, reasoning: reasoningFor(text, script), phase: "pending", shown: 0, processing: false, words: 0 },
      ]);
      play(id, script);
    },
    [play],
  );

  /** Plays a saved conversation (Memory rows): the title as the question, the summary as the answer. */
  const replay = useCallback(
    (r: ChatReplay, agent: AgentName) => {
      clear();
      const script = replayScript(r);
      const id = nextId++;
      setTurns([{ id, user: r.prompt, agent, script, reasoning: reasoningFor(r.prompt, script), phase: "think", shown: 0, processing: false, words: 0 }]);
      play(id, script, true);
    },
    [clear, play],
  );

  const regenerate = useCallback(
    (id: number) => {
      setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, phase: "pending", shown: 0, processing: false, words: 0 } : t)));
      const turn = turns.find((t) => t.id === id);
      if (turn) play(id, turn.script);
    },
    [play, turns],
  );

  const reset = useCallback(() => {
    clear();
    setTurns([]);
  }, [clear]);

  /** Takes over a conversation from elsewhere; anything still playing is shown finished. */
  const adopt = useCallback(
    (next: Turn[]) => {
      clear();
      setTurns(next.map((t) => ({ ...t, phase: "done", shown: t.script.steps.length, processing: true, words: Infinity })));
    },
    [clear],
  );

  const busy = turns.some((t) => t.phase !== "done");
  return { turns, busy, send, replay, regenerate, reset, adopt };
}

const ICONS: Record<Exclude<StepIcon, "stripe" | "gmeet">, typeof Search> = { database: Database, search: Search, mail: Mail, file: FileText, target: Target };

function Collapse({ open, slow, block, children }: { open: boolean; slow?: boolean; block?: boolean; children: React.ReactNode }) {
  const Tag = block ? "div" : "span";
  return (
    <Tag
      className={`grid transition-[grid-template-rows,opacity] ease-smooth ${slow ? "duration-(--motion-panel)" : "duration-(--motion-base)"} ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <Tag className="min-h-0 overflow-hidden">{children}</Tag>
    </Tag>
  );
}

function Step({
  index,
  last,
  active,
  label,
  icon,
  bubble,
}: {
  index: number;
  last: boolean;
  active: boolean;
  label: string;
  icon?: StepIcon;
  bubble?: string;
}) {
  const [open, setOpen] = useState(true);
  const Icon = icon && icon !== "stripe" && icon !== "gmeet" ? ICONS[icon] : null;
  return (
    <li className="flex animate-[nw-rise_380ms_var(--ease-smooth)_both] gap-3 pb-2.5 last:pb-0" style={{ animationDelay: `${index * 40}ms` }}>
      <span aria-hidden className="relative flex w-4 shrink-0 justify-center">
        <span className={`relative z-10 mt-[8.5px] size-[7px] rounded-full transition-colors duration-300 ${active ? "bg-violet-500" : "bg-textMuted/60"}`}>
          {active && <span className="absolute -inset-1 animate-[nw-pulse_1.4s_ease-out_infinite] rounded-full bg-violet-500/40" />}
        </span>
        {!last && <span className="absolute top-[19px] -bottom-[16px] left-1/2 w-px -translate-x-1/2 bg-borderDark" />}
      </span>
      {bubble !== undefined ? (
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex w-fit items-center gap-1 text-body leading-6 text-textSecondary transition-colors hover:text-textPrimary"
          >
            {label}
            <ChevronDown className={`size-3.5 text-textMuted transition-transform duration-(--motion-base) ${open ? "" : "-rotate-90"}`} />
          </button>
          <Collapse open={open}>
            <span className="block rounded-xl bg-panelBg px-3.5 py-2.5 text-label leading-6 text-textSecondary">{bubble}</span>
          </Collapse>
        </span>
      ) : (
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {icon === "gmeet" ? (
            <span className="flex size-4 shrink-0 items-center justify-center">
              <span className="flex scale-[0.7]">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-chip border border-borderDark bg-white p-[3px] dark:bg-card">
                  <span className="flex size-full items-center justify-center rounded-[3px] bg-[#00832d] text-[11px] leading-none font-semibold text-white">M</span>
                </span>
              </span>
            </span>
          ) : icon === "stripe" ? (
            <span className="flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-[#635bff] text-[10px] leading-none font-semibold text-white">S</span>
          ) : (
            Icon && <Icon className="size-4 shrink-0 text-textMuted" />
          )}
          <span className={`truncate text-body leading-6 ${active ? "text-textPrimary" : "text-textSecondary"}`}>{label}</span>
        </span>
      )}
    </li>
  );
}

function Answer({ turn }: { turn: Turn }) {
  const tokens = tokenize(turn.script.answer);
  const streaming = turn.phase === "stream";
  let seen = 0;
  const shown: React.ReactNode[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!t.space) {
      if (streaming && seen >= turn.words) break;
      seen++;
    }
    if (t.space) {
      shown.push(t.bold && !streaming ? <strong key={i} className="font-medium">{t.text}</strong> : t.text);
      continue;
    }
    const word = t.bold ? <strong className="font-medium">{t.text}</strong> : t.text;
    shown.push(
      streaming ? (
        <span key={i} className="animate-[nw-word_420ms_var(--ease-smooth)_both]">
          {word}
        </span>
      ) : (
        <span key={i} className="contents">
          {word}
        </span>
      ),
    );
  }
  return (
    <div className="flex w-full flex-row items-center px-3.5">
      <span className="text-body leading-7 whitespace-pre-line text-textPrimary">
        {shown}
        {streaming && (
          <span aria-hidden className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] animate-[nw-blink_900ms_ease-in-out_infinite] rounded-full bg-violet-500" />
        )}
      </span>
    </div>
  );
}

function Actions({ text, onRegenerate }: { text: string; onRegenerate: () => void }) {
  const [copied, setCopied] = useState(false);
  const [good, setGood] = useState(false);
  const btn = "flex size-7 items-center justify-center rounded-md transition-colors hover:bg-panelBg";
  return (
    <div className="flex w-full max-w-[var(--chat-card,592px)] flex-row items-center justify-end gap-1">
      <button
        type="button"
        title="Copy"
        aria-label="Copy message"
        className={btn}
        onClick={() => {
          navigator.clipboard?.writeText(text.replace(/\*\*/g, "")).catch(() => {});
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? <Check key="c" className="size-4 animate-fade text-textMuted" /> : <Copy key="p" className="size-4 animate-fade text-textMuted" />}
      </button>
      <button type="button" title="Good response" aria-label="Good response" aria-pressed={good} className={btn} onClick={() => setGood(!good)}>
        <ThumbsUp className={`size-4 ${good ? "fill-current text-textPrimary" : "text-textMuted"}`} />
      </button>
      <button type="button" title="Regenerate" aria-label="Regenerate response" className={btn} onClick={onRegenerate}>
        <RefreshCw className="size-4 text-textMuted" />
      </button>
    </div>
  );
}

function AgentTurn({
  turn,
  onRegenerate,
  onOpenDraft,
  onChoice,
}: {
  turn: Turn;
  onRegenerate: () => void;
  onOpenDraft?: (card: Extract<ChatCard, { kind: "draft" }>) => void;
  onChoice?: (text: string) => void;
}) {
  const thinking = turn.phase === "think";
  const [override, setOverride] = useState<boolean | null>(null);
  const [lastPhase, setLastPhase] = useState(turn.phase);
  if (lastPhase !== turn.phase) {
    setLastPhase(turn.phase);
    if (turn.phase === "stream" || turn.phase === "think") setOverride(null);
  }
  const open = override ?? thinking;
  const { script } = turn;
  const steps = script.steps.slice(0, turn.shown);
  const n = steps.length + 1 + (turn.processing ? 1 : 0);
  const running = turn.phase !== "done";
  const tools = `${script.tools} tool${script.tools === 1 ? "" : "s"} used`;

  return (
    <div className="flex w-full msg-ai-in flex-col items-start gap-4 pr-10">
      <div className="flex w-full flex-col gap-2 px-3.5">
        <button type="button" aria-expanded={open} onClick={() => setOverride(!open)} className="flex w-fit flex-row items-center gap-2 text-left">
          <AgentMark agent={turn.agent} className={`size-4 shrink-0 ${thinking ? "animate-[nw-spin_1.4s_linear_infinite]" : ""}`} />
          <span key={thinking ? "t" : "d"} className="animate-[nw-word_400ms_var(--ease-smooth)_both] text-body leading-5 text-textMuted">
            {thinking ? "Thinking…" : tools}
          </span>
          {!thinking && (
            <ChevronDown className={`size-4 text-textMuted transition-transform duration-(--motion-base) ease-smooth ${open ? "" : "-rotate-90"}`} />
          )}
        </button>
        <Collapse open={open} slow block>
          <div className="max-w-[var(--chat-card,592px)] pt-1">
            <ol className="flex flex-col">
              <Step index={0} last={n === 1} active={running && n === 1} label="Working" bubble={turn.reasoning} />
              {steps.map((s, i) => (
                <Step key={s.label + i} index={i + 1} last={n === i + 2} active={running && n === i + 2} label={s.label} icon={s.icon} />
              ))}
              {turn.processing && (
                <Step index={n - 1} last active={running} label="Processing" bubble={`Putting it together: ${script.put}`} />
              )}
            </ol>
          </div>
        </Collapse>
      </div>
      {(turn.phase === "stream" || turn.phase === "done") && <Answer turn={turn} />}
      {turn.phase === "done" && (
        <div className="flex w-full animate-[nw-rise_420ms_var(--ease-smooth)_both] flex-col items-start gap-4">
          <ChatCards cards={script.cards} onOpenDraft={onOpenDraft} onChoice={onChoice} />
          <Actions text={script.answer} onRegenerate={onRegenerate} />
        </div>
      )}
    </div>
  );
}

export function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex w-full msg-user-in flex-col items-end gap-4 pl-10 md:pl-20">
      <div className="flex max-w-[var(--chat-bubble,552px)] flex-row items-start rounded-lg bg-panelBg p-3 px-4">
        <span className="text-body leading-7 break-words whitespace-pre-wrap text-textPrimary">{text}</span>
      </div>
    </div>
  );
}

/**
 * The scrolling conversation. Sending scrolls to the bottom once; the reply then plays in place
 * without following it (as measured). `panel` is the Quick Chat layout: no centred 672px column,
 * bubbles at most 492px and cards 532px (60px narrower than the page).
 */
export function ChatThread({
  turns,
  onRegenerate,
  onOpenDraft,
  onChoice,
  panel = false,
  empty,
  suggestions,
  suggestionsEarly = false,
  className = "",
}: {
  turns: Turn[];
  onRegenerate: (id: number) => void;
  onOpenDraft?: (card: Extract<ChatCard, { kind: "draft" }>) => void;
  onChoice?: (text: string) => void;
  panel?: boolean;
  /** Shown when there are no turns yet. */
  empty?: React.ReactNode;
  /** "Conversation suggestions:" rows under the last finished answer. */
  suggestions?: string[];
  /** Show the suggestions while the answer is still playing (replayed conversations). */
  suggestionsEarly?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useRef("");
  const last = turns[turns.length - 1];
  // Scroll once when the bubble lands and once more when the thinking block opens under it.
  const mark = last ? `${last.id}:${last.phase === "pending" ? 0 : 1}` : "";
  useEffect(() => {
    const el = ref.current;
    if (!el || !mark || mark === seen.current) return;
    const first = !seen.current;
    seen.current = mark;
    el.scrollTo({ top: el.scrollHeight, behavior: first ? "auto" : "smooth" });
  }, [mark]);

  const items = turns.map((t) => (
    <Fragment key={t.id}>
      <UserBubble text={t.user} />
      {t.phase !== "pending" && <AgentTurn turn={t} onRegenerate={() => onRegenerate(t.id)} onOpenDraft={onOpenDraft} onChoice={onChoice} />}
    </Fragment>
  ));

  return (
    <div
      ref={ref}
      data-chat-timeline
      style={panel ? ({ "--chat-card": "532px", "--chat-bubble": "492px" } as React.CSSProperties) : undefined}
      className={`flex w-full flex-1 flex-col gap-8 overflow-y-auto p-5 ${panel ? "bg-appBg" : "items-center"} ${className}`}
    >
      {!turns.length && empty}
      {panel ? items : <div className="flex w-full max-w-[672px] flex-col items-center gap-8">{items}</div>}
      {!!suggestions?.length && last && (suggestionsEarly || last.phase === "done") && (
        <div className="flex w-full animate-[nw-rise_420ms_var(--ease-smooth)_both] flex-col items-start gap-3 pr-10">
          <span className="text-body leading-5 text-textMuted">Conversation suggestions:</span>
          <div className="flex w-full flex-col items-start gap-0.5">
            {suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onChoice?.(q)}
                className="box-border flex w-full max-w-[var(--chat-card,592px)] flex-row items-center gap-2 rounded-lg bg-appBg px-3 py-1.5 text-left transition-colors hover:bg-kbdBg"
              >
                <CornerDownRight className="size-4 shrink-0 text-textMuted" />
                <span className="grow truncate text-body leading-5 text-textMuted">{q}</span>
                <AgentMark agent={last.agent} className="size-4 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
