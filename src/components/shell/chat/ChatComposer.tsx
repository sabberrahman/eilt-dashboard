"use client";

// The agent composer: hero (Agents home) and dock (under a conversation, Quick Chat).
// Menus: "+" (attach and quick asks), "@" (agents and people), Skills, Model Fusion. Dictation.
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle, AtSign, Building2, CalendarClock, CalendarDays, ChartColumn, Check, ChevronLeft, ChevronRight, FilePenLine, FileText,
  Mail, Mic, Paperclip, Plus, Receipt, Search, Send, SendHorizontal, SquareCode, TrendingUp, X,
} from "lucide-react";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import { avatarBg } from "@/components/ui/avatar";
import { MENU_LABEL, MENU_SEPARATOR, menuItemClass } from "@/components/overlay/classes";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/overlay/Popover";
import {
  ADD_PROMPTS, ATTACH_CONTRACTS, ATTACH_CUSTOMERS, FUSION_DEFAULT, FUSION_MODELS, MENTION_AGENTS, MENTION_PEOPLE, SKILLS,
} from "@/data/agent-chat";

type Variant = "hero" | "dock";
type Attachment = { key: string; label: string; kind: "customer" | "contract" | "file"; mesh?: number };
type Menu = "add" | "at" | "skills" | "fusion" | null;

const ADD_ICONS = { receipt: Receipt, "calendar-clock": CalendarClock, "calendar-days": CalendarDays, mail: Mail, chart: ChartColumn };
const SKILL_ICONS = { file: FileText, chart: ChartColumn, mail: Mail, alert: AlertTriangle, calendar: CalendarDays, trending: TrendingUp, search: Search };

const MENU_BODY = "flex max-h-(--radix-popover-content-available-height) max-w-[calc(100vw-16px)] flex-col items-stretch overflow-y-auto";
const ROW = menuItemClass();
const SEARCH_ROW = "mb-1 flex h-9 w-full shrink-0 flex-row items-center gap-2 border-b border-borderDark px-2";
const SEARCH_INPUT = "w-full bg-transparent text-label leading-5 text-textPrimary outline-none placeholder:text-textMuted";

const has = (q: string, ...s: string[]) => !q || s.some((x) => x.toLowerCase().includes(q.toLowerCase()));

export function ChatComposer({
  variant,
  value,
  onChange,
  onSend,
  examples,
  disabled,
  className = "",
  focusOnFill,
}: {
  variant: Variant;
  value: string;
  onChange: (v: string) => void;
  onSend: (text: string) => void;
  examples: string[];
  /** A reply is still playing: typing is allowed, sending waits. */
  disabled?: boolean;
  className?: string;
  /** When this turns true, focus the box with the caret after the text (a prefilled prompt). */
  focusOnFill?: boolean;
}) {
  const hero = variant === "hero";
  const [ex, setEx] = useState(0);
  const [focus, setFocus] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [models, setModels] = useState<string[]>(FUSION_DEFAULT);
  const [dictating, setDictating] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const upload = useRef<HTMLInputElement>(null);

  // A new example list starts from its first line.
  useEffect(() => {
    setEx(0);
    const t = window.setInterval(() => setEx((i) => (i + 1) % examples.length), 3600);
    return () => window.clearInterval(t);
  }, [examples]);

  useEffect(() => {
    const el = ta.current;
    if (!focusOnFill || !el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [focusOnFill]);

  const ready = !!value.trim() && !disabled;
  const submit = () => {
    if (!ready) return;
    onSend(value.trim());
    onChange("");
    setFiles([]);
  };
  const put = (text: string) => {
    onChange(text);
    setMenu(null);
    window.setTimeout(() => ta.current?.focus(), 0);
  };
  const attach = (a: Attachment) => {
    setFiles((f) => (f.some((x) => x.key === a.key) ? f : [...f, a]));
    setMenu(null);
  };

  const iconBtn = hero
    ? "flex size-button items-center justify-center rounded-md transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
    : "flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark";
  const iconCls = `size-4 ${hero ? "text-textSecondary" : "text-textMuted"}`;
  const textBtn = hero
    ? "flex h-button flex-row items-center rounded-md px-2 py-1 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
    : "flex flex-row items-center gap-1 rounded-md p-2 transition-colors hover:bg-borderDark data-[state=open]:bg-borderDark sm:gap-2";
  const side = hero ? "bottom" : "top";

  return (
    <div
      data-chat-composer
      onFocus={() => setFocus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocus(false)}
      className={`relative box-border flex w-full flex-col items-start gap-3 border border-borderDark bg-card p-2.5 transition-shadow duration-300 ease-out ${
        hero ? "min-h-[106px] justify-between rounded-[18px]" : "justify-end rounded-panel"
      } ${focus || dictating ? "chatbox-focus" : "chatbox-idle"} ${hero ? "chatbox-glow" : "max-w-[672px]"} ${dictating ? "border-red-500/45!" : ""} ${className}`}
    >
      {files.length > 0 && (
        <div className="flex w-full flex-wrap gap-1.5 px-1">
          {files.map((f) => (
            <span
              key={f.key}
              className="flex h-7 max-w-60 animate-[nw-rise_240ms_var(--ease-smooth)_both] items-center gap-1.5 rounded-md border border-borderDark bg-panelBg pr-1 pl-2 text-label text-textPrimary"
            >
              {f.kind === "customer" ? (
                <span className={`size-3.5 shrink-0 rounded mesh-g${f.mesh}`} />
              ) : f.kind === "contract" ? (
                <FilePenLine className="size-3.5 shrink-0 text-textMuted" />
              ) : (
                <Paperclip className="size-3.5 shrink-0 text-textMuted" />
              )}
              <span className="truncate">{f.label}</span>
              <button
                type="button"
                aria-label={`Remove ${f.label}`}
                onClick={() => setFiles((x) => x.filter((y) => y.key !== f.key))}
                className="flex size-5 shrink-0 items-center justify-center rounded text-textMuted transition-colors hover:bg-appBg hover:text-textPrimary"
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className={`relative flex min-h-0 w-full grow flex-row items-start px-1 ${hero ? "pt-1" : "py-1"}`}>
        {!value && !dictating && (
          <span
            aria-hidden
            className={`pointer-events-none absolute top-1 right-1 left-1 overflow-hidden text-body text-textMuted ${hero ? "pl-1 leading-5.5 opacity-80" : "leading-7 opacity-50"}`}
          >
            <span key={ex} className="block animate-[ex-swap_600ms_var(--ease-smooth)_both]">
              Example: {examples[ex % examples.length]}
              {hero && (
                <kbd className="ml-2 inline-flex h-5 translate-y-[-1px] items-center rounded border border-borderDark px-1 align-middle font-sans text-micro text-textMuted">
                  Tab
                </kbd>
              )}
            </span>
          </span>
        )}
        <textarea
          ref={ta}
          rows={hero ? 2 : 1}
          aria-label="Message"
          value={value}
          placeholder={value || dictating ? "Ask anything about your customers, contracts or billing" : ""}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Tab" && !value && !e.shiftKey) {
              e.preventDefault();
              onChange(examples[ex % examples.length]);
            } else if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            } else if (e.key === "Escape" && dictating) setDictating(false);
          }}
          className={`field-sizing-content max-h-[200px] w-full resize-none overflow-y-auto bg-transparent text-body text-textPrimary outline-none placeholder:text-textMuted ${
            hero ? "min-h-toolbar pl-1 leading-5.5 placeholder:opacity-80" : "min-h-control leading-7 placeholder:opacity-50"
          }`}
        />
      </div>

      {dictating ? (
        <Dictation onCancel={() => setDictating(false)} onDone={() => setDictating(false)} />
      ) : (
        <div className="flex w-full shrink-0 animate-fade flex-row flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
          <div className={`flex flex-row items-center ${hero ? "gap-0.5 sm:gap-1" : "gap-1 sm:gap-2"}`}>
            <Popover open={menu === "add"} onOpenChange={(o) => setMenu(o ? "add" : null)}>
              <PopoverTrigger title="Add" aria-label="Add" className={iconBtn}>
                <Plus className={iconCls} />
              </PopoverTrigger>
              <PopoverContent side={side} align="start" sideOffset={8} className={`${MENU_BODY} w-72`}>
                <AddMenu
                  onUpload={() => upload.current?.click()}
                  onAttach={attach}
                  onMention={() => setMenu("at")}
                  onPrompt={put}
                />
              </PopoverContent>
            </Popover>
            <input
              ref={upload}
              type="file"
              hidden
              accept=".pdf,.csv,image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) attach({ key: `file:${f.name}`, label: f.name, kind: "file" });
                e.target.value = "";
              }}
            />
            <Popover open={menu === "at"} onOpenChange={(o) => setMenu(o ? "at" : null)}>
              <PopoverTrigger title="Mention" aria-label="Mention someone" className={iconBtn}>
                <AtSign className={iconCls} />
              </PopoverTrigger>
              <PopoverContent side={side} align="start" sideOffset={8} className={`${MENU_BODY} w-64`}>
                <MentionMenu onPick={(name) => put(`${value}${value && !value.endsWith(" ") ? " " : ""}@${name} `)} />
              </PopoverContent>
            </Popover>
            <div className={`mx-1 hidden w-hairline shrink-0 bg-borderDark sm:block ${hero ? "h-4" : "h-4.5"}`} />
            <Popover open={menu === "skills"} onOpenChange={(o) => setMenu(o ? "skills" : null)}>
              <PopoverTrigger title="Browse skills" className={`${textBtn} ${hero ? "gap-1.5" : ""}`}>
                <SquareCode className="size-4 shrink-0 text-textSecondary" />
                <span className={`hidden text-textSecondary sm:block ${hero ? "text-label" : "text-body"}`}>Skills</span>
              </PopoverTrigger>
              <PopoverContent side={side} align="start" sideOffset={8} className={`${MENU_BODY} w-72`}>
                <SkillsMenu onPick={put} />
              </PopoverContent>
            </Popover>
            <Popover open={menu === "fusion"} onOpenChange={(o) => setMenu(o ? "fusion" : null)}>
              <PopoverTrigger className={`${textBtn} ${hero ? "gap-2" : ""}`}>
                <span className="hidden shrink-0 flex-row items-center sm:flex">
                  {FUSION_MODELS.filter((m) => models.includes(m.name))
                    .slice(0, 3)
                    .map((m, i) => (
                      <span
                        key={m.name}
                        className={`size-4 rounded-full border-[1.5px] border-appBg mesh-g${m.mesh} ${i ? "-ml-1.5" : ""}`}
                        style={{ zIndex: 30 - i }}
                      />
                    ))}
                </span>
                <span className="sr-only">{models.join(", ")}</span>
                <span className={`text-caption leading-5 text-textSecondary ${hero ? "sm:text-label" : "sm:text-body"}`}>Model Fusion</span>
              </PopoverTrigger>
              <PopoverContent side={side} align="start" sideOffset={8} className={`${MENU_BODY} w-72`}>
                <FusionMenu models={models} setModels={setModels} />
              </PopoverContent>
            </Popover>
          </div>
          <div className="ml-auto flex shrink-0 flex-row items-center gap-2">
            <button
              type="button"
              title="Dictate"
              aria-label="Dictate"
              className={iconBtn}
              onClick={() => {
                setDictating(true);
                window.setTimeout(() => ta.current?.focus(), 0);
              }}
            >
              <Mic className="size-4 text-textMuted" />
            </button>
            <button
              type="button"
              title="Send"
              aria-label="Send message"
              data-send
              data-ready={ready}
              data-hero={hero || undefined}
              onClick={submit}
              className="flex size-control items-center justify-center rounded-md transition-[background-color,opacity] hover:opacity-90"
            >
              {hero ? (
                <Send className="size-4 shrink-0 -translate-x-px translate-y-px fill-current stroke-current" />
              ) : (
                <SendHorizontal className="size-4 shrink-0 fill-current stroke-current" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AddMenu({
  onUpload,
  onAttach,
  onMention,
  onPrompt,
}: {
  onUpload: () => void;
  onAttach: (a: Attachment) => void;
  onMention: () => void;
  onPrompt: (text: string) => void;
}) {
  const [view, setView] = useState<"main" | "attach">("main");
  const [q, setQ] = useState("");
  if (view === "attach") {
    const customers = ATTACH_CUSTOMERS.filter((c) => has(q, c.name, c.place));
    const contracts = ATTACH_CONTRACTS.filter((c) => has(q, c.name, c.customer));
    return (
      <>
        <div className={`${SEARCH_ROW} !px-1`}>
          <button
            type="button"
            aria-label="Back"
            onClick={() => setView("main")}
            className="flex size-6 shrink-0 items-center justify-center rounded text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <ChevronLeft className="size-4" />
          </button>
          <input
            autoFocus
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customers and contracts..."
            aria-label="Search customers and contracts"
            className={SEARCH_INPUT}
          />
        </div>
        {customers.length > 0 && <div className={`${MENU_LABEL} truncate`}>Customers</div>}
        {customers.map((c) => (
          <button key={c.name} type="button" role="menuitem" className={ROW} onClick={() => onAttach({ key: `c:${c.name}`, label: c.name, kind: "customer", mesh: c.mesh })}>
            <span className={`size-4 shrink-0 rounded mesh-g${c.mesh}`} />
            <span className="grow truncate text-textPrimary">{c.name}</span>
            <span className="shrink-0 truncate text-caption text-textMuted">{c.place}</span>
          </button>
        ))}
        {contracts.length > 0 && <div className={`${MENU_LABEL} truncate`}>Contracts</div>}
        {contracts.map((c, i) => (
          <button key={i} type="button" role="menuitem" className={ROW} onClick={() => onAttach({ key: `k:${i}`, label: c.name, kind: "contract" })}>
            <FilePenLine className="size-4 shrink-0 text-textMuted" />
            <span className="grow truncate">{c.name}</span>
            <span className="shrink-0 truncate text-caption text-textMuted">{c.customer}</span>
          </button>
        ))}
        {!customers.length && !contracts.length && <div className="px-2 py-6 text-center text-label text-textMuted">No matches</div>}
      </>
    );
  }
  return (
    <>
      <div className={`${MENU_LABEL} truncate`}>Add to message</div>
      <button type="button" role="menuitem" className={ROW} onClick={onUpload}>
        <Paperclip className="size-4 shrink-0 text-textMuted" />
        <span className="grow truncate">Upload a file</span>
        <span className="shrink-0 text-caption text-textMuted">PDF, CSV, image</span>
      </button>
      <button type="button" role="menuitem" className={ROW} onClick={() => setView("attach")}>
        <Building2 className="size-4 shrink-0 text-textMuted" />
        <span className="grow truncate">Attach a customer or contract</span>
        <ChevronRight className="size-3.5 shrink-0 text-textMuted" />
      </button>
      <button type="button" role="menuitem" className={ROW} onClick={onMention}>
        <AtSign className="size-4 shrink-0 text-textMuted" />
        <span className="grow truncate">Mention a teammate</span>
      </button>
      <div className={MENU_SEPARATOR} />
      <div className={`${MENU_LABEL} truncate`}>Ask the agent to</div>
      {ADD_PROMPTS.map((p) => {
        const Icon = ADD_ICONS[p.icon];
        return (
          <button key={p.label} type="button" role="menuitem" className={ROW} onClick={() => onPrompt(p.prompt)}>
            <Icon className="size-4 shrink-0 text-textMuted" />
            <span className="grow truncate">{p.label}</span>
          </button>
        );
      })}
    </>
  );
}

function MentionMenu({ onPick }: { onPick: (name: string) => void }) {
  const [q, setQ] = useState("");
  const agents = MENTION_AGENTS.filter((a) => has(q, a.name, a.role));
  const people = MENTION_PEOPLE.filter((p) => has(q, p.name, p.role));
  return (
    <>
      <div className={SEARCH_ROW}>
        <span className="shrink-0 text-body leading-none text-textMuted">@</span>
        <input
          autoFocus
          autoComplete="off"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search agents or people..."
          aria-label="Search agents or people"
          className={SEARCH_INPUT}
        />
      </div>
      <div className="flex w-full flex-col gap-0.5">
        {agents.length > 0 && <div className={`${MENU_LABEL} truncate`}>Agents</div>}
        {agents.map((a) => (
          <button key={a.name} type="button" role="menuitem" className={ROW} onClick={() => onPick(a.name)}>
            <AgentMark agent={a.name as AgentName} className="size-5 shrink-0" />
            <span className="truncate text-label leading-5 text-textPrimary">{a.name}</span>
            <span className="ml-auto truncate pl-2 text-caption leading-4 text-textMuted">{a.role}</span>
          </button>
        ))}
        {people.length > 0 && <div className={`${MENU_LABEL} truncate`}>People in Locally inc.</div>}
        {people.map((p) => (
          <button key={p.name} type="button" role="menuitem" className={ROW} onClick={() => onPick(p.name)}>
            <span className="size-5 shrink-0 rounded-full" style={avatarBg(p.avatar)} />
            <span className="truncate text-label leading-5 text-textPrimary">{p.name}</span>
            <span className="ml-auto truncate pl-2 text-caption leading-4 text-textMuted">{p.role}</span>
          </button>
        ))}
        {!agents.length && !people.length && <div className="px-2 py-6 text-center text-label text-textMuted">No matches</div>}
      </div>
    </>
  );
}

function SkillsMenu({ onPick }: { onPick: (text: string) => void }) {
  const [q, setQ] = useState("");
  const list = SKILLS.filter((s) => has(q, s.label, s.sub));
  return (
    <>
      <div className={SEARCH_ROW}>
        <Search className="size-4 shrink-0 text-textMuted" />
        <input
          autoFocus
          autoComplete="off"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search skills..."
          aria-label="Search skills"
          className={SEARCH_INPUT}
        />
      </div>
      <div className={`${MENU_LABEL} truncate`}>Skills</div>
      <div className="flex w-full flex-col gap-0.5">
        {list.map((s) => {
          const Icon = SKILL_ICONS[s.icon];
          return (
            <button key={s.label} type="button" role="menuitem" className={`${menuItemClass({ twoLine: true })} items-start`} onClick={() => onPick(s.prompt)}>
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-chip text-white" style={{ background: s.tile }}>
                <Icon className="size-3 stroke-2 text-white" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-label leading-5 text-textPrimary">{s.label}</span>
                <span className="truncate text-caption leading-4 text-textMuted">{s.sub}</span>
              </span>
            </button>
          );
        })}
        {!list.length && <div className="px-2 py-6 text-center text-label text-textMuted">No matches</div>}
      </div>
    </>
  );
}

function FusionMenu({ models, setModels }: { models: string[]; setModels: (m: string[]) => void }) {
  return (
    <>
      <div className="flex w-full shrink-0 flex-col gap-0.5 px-2.5 py-2">
        <span className="text-label leading-5 font-medium text-textPrimary">Model Fusion</span>
        <span className="text-caption leading-4 text-textMuted">Pick one or more models. Their answers are fused into one reply.</span>
      </div>
      <div className={MENU_SEPARATOR} />
      <div className="flex w-full flex-col gap-0.5">
        {FUSION_MODELS.map((m) => {
          const on = models.includes(m.name);
          return (
            <label key={m.name} className={menuItemClass({ twoLine: true })}>
              <input
                type="checkbox"
                className="crm-check shrink-0"
                checked={on}
                onChange={() => {
                  if (on && models.length === 1) return;
                  setModels(on ? models.filter((x) => x !== m.name) : FUSION_MODELS.map((x) => x.name).filter((x) => x === m.name || models.includes(x)));
                }}
              />
              <span className={`size-4 shrink-0 rounded-full mesh-g${m.mesh}`} />
              <span className="flex min-w-0 grow flex-col">
                <span className="truncate text-label leading-5 text-textPrimary">{m.name}</span>
                <span className="truncate text-caption leading-4 text-textMuted">{m.sub}</span>
              </span>
            </label>
          );
        })}
      </div>
      <div className={MENU_SEPARATOR} />
      <div className="flex h-8 w-full shrink-0 flex-row items-center justify-between gap-2 px-2.5 py-1">
        <span className="text-caption leading-4 text-textMuted">
          {models.length} model{models.length === 1 ? "" : "s"} selected
        </span>
        <button type="button" onClick={() => setModels(FUSION_DEFAULT)} className="text-caption leading-4 text-textSecondary transition-colors hover:text-textPrimary">
          Reset
        </button>
      </div>
    </>
  );
}

function Dictation({ onCancel, onDone }: { onCancel: () => void; onDone: () => void }) {
  const [secs, setSecs] = useState(0);
  const [bars, setBars] = useState<number[]>(() => Array.from({ length: 48 }, () => 20));
  useEffect(() => {
    const a = window.setInterval(() => setBars((b) => b.map(() => 15 + Math.random() * 85)), 120);
    const c = window.setInterval(() => setSecs((s) => s + 1), 1000);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", esc);
    return () => {
      window.clearInterval(a);
      window.clearInterval(c);
      window.removeEventListener("keydown", esc);
    };
  }, [onCancel]);
  return (
    <div aria-live="polite" className="flex h-button w-full shrink-0 animate-fade flex-row items-center gap-3">
      <span className="dictate-dot size-2 shrink-0 rounded-full bg-red-500" />
      <span className="shrink-0 text-label leading-5 text-textSecondary">Listening…</span>
      <div aria-hidden className="dictate-wave flex h-5 min-w-0 grow flex-row items-center gap-0.75 overflow-hidden">
        {bars.map((h, i) => (
          <span key={i} style={{ height: `${h}%` }} />
        ))}
      </div>
      <span className="shrink-0 text-caption leading-5 text-textMuted tabular-nums">
        {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
      </span>
      <button
        type="button"
        title="Cancel (Esc)"
        aria-label="Cancel dictation"
        onClick={onCancel}
        className="flex size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg"
      >
        <X className="size-4 text-textMuted" />
      </button>
      <button
        type="button"
        title="Done"
        aria-label="Finish dictation"
        onClick={onDone}
        className="flex size-control shrink-0 items-center justify-center rounded-md bg-brand transition-opacity hover:opacity-90"
      >
        <Check className="size-4 stroke-2 text-brandFg" />
      </button>
    </div>
  );
}
