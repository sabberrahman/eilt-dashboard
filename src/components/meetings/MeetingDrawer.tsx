"use client";

import Link from "next/link";
import { Clock, Copy, FileText, Plus, Sparkles, Trash2, Video } from "lucide-react";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import { Drawer } from "@/components/overlay";
import { Switch, avatarBg, cn } from "@/components/ui";
import type { Meeting } from "@/data/meetings";
import { DOT, PlatformTile } from "./parts";
import { clock, longDate, toMin } from "./time";

export type MeetingState = Meeting & { switches: [boolean, boolean, boolean]; notes: string[] };

export const AGENTS: AgentName[] = ["Rune", "Aether", "Syntax", "Theo", "Clara"];
export const SWITCHES = [
  { label: "Summarize the call", hint: "A short recap on the customer's timeline" },
  { label: "Capture action items", hint: "Turns next steps into tasks with owners" },
  { label: "Assist live", hint: "Answers questions with account data during the call" },
];

const LABEL = "text-caption text-textMuted";

export function MeetingDrawer({
  open,
  meeting,
  past,
  onClose,
  onChange,
  onCopy,
  onCancel,
}: {
  open: boolean;
  meeting: MeetingState | null;
  past: boolean;
  onClose: () => void;
  onChange: (patch: Partial<MeetingState>) => void;
  onCopy: () => void;
  onCancel: () => void;
}) {
  const m = meeting;
  return (
    <Drawer open={open && !!m} onOpenChange={(o) => !o && onClose()} label="Meeting" icon={<Video />} width={480} minWidth={400}>
      {m && (
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", DOT[m.color])} />
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="text-title leading-6 font-medium text-textPrimary">{m.title}</h2>
              <span className="flex items-center gap-1.5 text-label text-textSecondary tabular-nums">
                <Clock className="size-3.5 text-textMuted" />
                {longDate(m.date)} · {clock(toMin(m.start))} – {clock(toMin(m.end))}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-borderDark p-3">
            <PlatformTile platform={m.platform} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-label text-textPrimary">{m.platform}</span>
              <span className="truncate text-caption text-textMuted">{m.link}</span>
            </span>
            <button type="button" aria-label="Copy link" title="Copy link" onClick={onCopy} className="flex size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary">
              <Copy className="size-4" />
            </button>
            {!past && (
              <a
                href={`https://${m.link}`}
                target="_blank"
                rel="noreferrer"
                className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90"
              >
                <Video className="size-4 shrink-0" />
                Join
              </a>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <span className={LABEL}>Customer</span>
            <Link href={m.customer.href} className="flex w-fit items-center gap-2 text-label text-textPrimary hover:underline hover:underline-offset-2">
              <span className={`size-5 rounded-md mesh-g${m.customer.mesh}`} />
              {m.customer.name}
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className={LABEL}>{m.people.length} people</span>
            <ul className="flex flex-col gap-2.5">
              {m.people.map((p) => (
                <li key={p.name} className="flex items-center gap-2.5">
                  <span className="size-7 rounded-full" style={avatarBg(p.avatar)} />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-label text-textPrimary">{p.name}</span>
                    <span className="truncate text-caption text-textMuted">{p.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <span className={LABEL}>AI assistant</span>
            <div className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
              <div className="flex flex-wrap gap-1.5 border-b border-borderDark p-3 last:border-b-0">
                {([null, ...AGENTS] as (AgentName | null)[]).map((a) => {
                  const on = m.agent === a;
                  return (
                    <button
                      key={a ?? "none"}
                      type="button"
                      aria-pressed={on}
                      onClick={() => onChange({ agent: a, switches: [true, true, false] })}
                      className={cn(
                        "flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-caption transition-colors",
                        on ? "border-brand bg-brand text-brandFg" : "border-borderDark text-textSecondary hover:bg-panelBg",
                      )}
                    >
                      {a && <AgentMark agent={a} className="size-3.5 shrink-0" />}
                      {a ?? "None"}
                    </button>
                  );
                })}
              </div>
              {m.agent ? (
                SWITCHES.map((s, i) => (
                  <div key={s.label} className="flex items-center gap-3 border-b border-borderDark px-3 py-2.5 last:border-b-0">
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-label text-textPrimary">{s.label}</span>
                      <span className="text-caption text-textMuted">{s.hint}</span>
                    </span>
                    <Switch
                      label={s.label}
                      checked={m.switches[i]}
                      onChange={(v) => onChange({ switches: m.switches.map((x, j) => (j === i ? v : x)) as MeetingState["switches"] })}
                    />
                  </div>
                ))
              ) : (
                <p className="px-3 py-3 text-caption text-textMuted">Add an agent to get a summary and action items after the call.</p>
              )}
            </div>
          </div>

          {past && m.agent && (
            <div className="flex flex-col gap-3 rounded-lg border border-borderDark bg-panelBg/40 p-4">
              <span className="flex items-center gap-2 text-label font-medium text-textPrimary">
                <AgentMark agent={m.agent} className="size-4 shrink-0" />
                Summary by {m.agent}
              </span>
              <p className="text-label leading-5 text-textSecondary">
                {m.customer.name} confirmed their priorities for the next quarter. The team agreed to follow up with a revised proposal and to loop in finance before the renewal date.
              </p>
              <ul className="flex flex-col gap-1.5">
                {[`Send the updated proposal to ${m.customer.name}`, "Book a follow-up for next week", "Share the call notes with the account team"].map((t) => (
                  <li key={t} className="flex items-start gap-2 text-label text-textSecondary">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-textMuted" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <span className="flex items-center justify-between">
              <span className={LABEL}>Notes</span>
              <button
                type="button"
                onClick={() => onChange({ notes: [...m.notes, "Untitled note"] })}
                className="flex h-6 items-center gap-1 rounded-md px-1.5 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
              >
                <Plus className="size-3.5" />
                Add note
              </button>
            </span>
            {(past && m.agent) || m.notes.length ? (
              <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
                {past && m.agent && <NoteRow icon={<Sparkles className="size-4 shrink-0 text-textMuted" />} title={`${m.title} · notes`} by={m.agent} />}
                {m.notes.map((n, i) => (
                  <NoteRow key={i} icon={<FileText className="size-4 shrink-0 text-textMuted" />} title={n} by="Jane Moore" />
                ))}
              </ul>
            ) : (
              <p className="text-caption text-textMuted">{m.agent ? `${m.agent} saves its notes here after the call.` : "Notes from this call collect here and in Notes."}</p>
            )}
          </div>

          <label className="flex flex-col gap-2">
            <span className={LABEL}>Agenda</span>
            <textarea
              rows={3}
              value={m.agenda}
              onChange={(e) => onChange({ agenda: e.target.value })}
              placeholder="What do you want to cover?"
              className="resize-none rounded-md border border-borderDark bg-appBg px-3 py-2 text-label leading-5 text-textPrimary outline-none placeholder:text-textMuted focus:border-textMuted"
            />
          </label>

          <button
            type="button"
            onClick={onCancel}
            className="flex h-control w-fit items-center gap-1.5 rounded-md px-2 text-label text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            <Trash2 className="size-4" />
            Cancel meeting
          </button>
        </div>
      )}
    </Drawer>
  );
}

function NoteRow({ icon, title, by }: { icon: React.ReactNode; title: string; by: string }) {
  return (
    <li className="border-b border-borderDark last:border-b-0">
      <Link href="/notes" className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-panelBg/60">
        {icon}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-label text-textPrimary">{title}</span>
          <span className="truncate text-caption text-textMuted">{by}</span>
        </span>
      </Link>
    </li>
  );
}
