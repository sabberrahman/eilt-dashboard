"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Switch, cn } from "@/components/ui";
import { Select } from "@/components/overlay";
import { AgentMark } from "@/components/marks/AgentMark";
import { Collapse, SmallButton, done, selectW } from "@/components/settings-b/bits";
import { AGENTS, KEEP_FOR, MODELS, SOURCES, TONES, type AgentConfig, type Model, type Tone } from "@/data/settings-b-agents";

function AgentCard({ agent: a, open, onToggle, onChange }: { agent: AgentConfig; open: boolean; onToggle: () => void; onChange: (p: Partial<AgentConfig>) => void }) {
  const [instructions, setInstructions] = useState(a.instructions);
  const model = MODELS.find((m) => m.value === a.model)!;
  return (
    <section
      aria-label={a.name}
      id={`setting-agent-${a.name.toLowerCase()}`}
      data-setting={`agent-${a.name.toLowerCase()}`}
      className={cn("scroll-mt-24 rounded-panel border border-borderDark bg-card shadow-xs transition-opacity", !a.on && "opacity-70")}
    >
      <div className="flex items-center gap-3 px-4 py-3.5 md:px-5">
        <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg">
            <AgentMark agent={a.name} className="shrink-0 size-5" />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-2 text-body text-textPrimary">
              {a.name}
              {a.isDefault && <span className="rounded-md bg-panelBg px-1.5 text-caption text-textMuted">Default</span>}
            </span>
            <span className="truncate text-label text-textMuted">
              {a.role} · {model.short} · {a.reads.length} data sources
            </span>
          </span>
          <ChevronDown className={cn("ml-auto size-4 shrink-0 text-textMuted transition-transform duration-(--motion-base)", !open && "-rotate-90")} />
        </button>
        <Switch
          label={`${a.name} on`}
          checked={a.on}
          onChange={(on) => {
            if (a.isDefault) return done(`${a.name} is the default agent and stays on`);
            onChange({ on });
            done(`${a.name} is ${on ? "on" : "off"}`);
          }}
        />
      </div>
      <Collapse open={open} speed="base">
        <div className="divide-y divide-borderDark border-t border-borderDark">
          <SettingRow title="Model">
            <Select aria-label={`${a.name} model`} value={a.model} options={MODELS} onValueChange={(v) => onChange({ model: v as Model })} className={selectW("sm:w-[240px]")} />
          </SettingRow>
          <SettingRow title="Tone">
            <div role="group" aria-label={`${a.name} tone`} className="flex h-control-lg rounded-md border border-borderDark p-0.5">
              {TONES.map((t: Tone) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={a.tone === t}
                  onClick={() => onChange({ tone: t })}
                  className={cn("rounded px-3 text-label capitalize transition-colors", a.tone === t ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
                >
                  {t}
                </button>
              ))}
            </div>
          </SettingRow>
          <SettingRow layout="stack" title="Instructions" description="How this agent writes and what it should always or never do.">
            <textarea
              rows={3}
              aria-label={`${a.name} instructions`}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              onBlur={() => {
                if (instructions !== a.instructions) {
                  onChange({ instructions });
                  done("Instructions saved");
                }
              }}
              className="w-full resize-y rounded-md border border-borderDark bg-appBg p-2.5 text-body text-textPrimary outline-none focus:border-textMuted"
            />
          </SettingRow>
          <SettingRow layout="stack" title="Can read" description="Records this agent can use in answers.">
            <div className="flex flex-wrap gap-2">
              {SOURCES.map((s) => {
                const on = a.reads.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onChange({ reads: on ? a.reads.filter((x) => x !== s) : SOURCES.filter((x) => x === s || a.reads.includes(x)) })}
                    className={cn("h-control-lg rounded-md border px-3 text-label transition-colors", on ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg")}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </SettingRow>
        </div>
      </Collapse>
    </section>
  );
}

export default function AiAgentsSettings() {
  const [agents, setAgents] = useState(AGENTS);
  const [open, setOpen] = useState<string | null>("Rune");
  const [keep, setKeep] = useState("90");

  return (
    <SettingsScreen title="AI agents" intro="Agents answer from your records. Switch one off and it leaves the Agents page; Rune is the default and stays on.">
      <div id="setting-agents" className="flex flex-col gap-3">
        {agents.map((a) => (
          <AgentCard
            key={a.name}
            agent={a}
            open={open === a.name}
            onToggle={() => setOpen((o) => (o === a.name ? null : a.name))}
            onChange={(p) => setAgents((all) => all.map((x) => (x.name === a.name ? { ...x, ...p } : x)))}
          />
        ))}
      </div>
      <SettingsSection title="Memory" description="Saved conversations on the Memory page.">
        <SettingRow id="memory-days" title="Keep conversations for">
          <Select
            aria-label="Keep conversations for"
            value={keep}
            options={KEEP_FOR}
            onValueChange={(v) => {
              setKeep(v);
              done("Retention updated");
            }}
            className={selectW("sm:w-[220px]")}
          />
        </SettingRow>
        <SettingRow id="clear-memory" title="Clear conversation history" description="Deletes saved conversations for everyone in the workspace.">
          <SmallButton onClick={() => done("Demo workspace: history kept")}>Clear history</SmallButton>
        </SettingRow>
      </SettingsSection>
    </SettingsScreen>
  );
}
