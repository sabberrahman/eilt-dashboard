"use client";

// "<Agent> settings" drawer from the Agents toolbar. Built-in agents keep their name and colour.
import { useEffect, useState } from "react";
import { Check, Settings2 } from "lucide-react";
import { AGENT_PALETTES, AgentMark, conicFor, type AgentName } from "@/components/marks/AgentMark";
import { Drawer, DrawerFooter } from "@/components/overlay/Drawer";
import { toast } from "@/components/overlay/Toast";
import { AGENT_CONTEXT, AGENT_MODELS, AGENT_ROLES, AGENT_SKILLS, AGENT_TONES } from "@/data/agent-chat";

const LABEL = "text-tiny font-medium tracking-[0.04em] text-textMuted uppercase";
const FIELD =
  "w-full min-w-0 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary outline-none transition-colors placeholder:text-textMuted focus:border-textMuted dark:[color-scheme:dark] disabled:opacity-60";
const PILL_ON = "border-brand bg-brand text-brandFg";
const PILL_OFF = "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg";
const BOX_ON = "border-brand bg-brand text-brandFg";
const BOX_OFF = "border-textMuted/60";

export function AgentSettingsDrawer({ agent, open, onOpenChange }: { agent: AgentName; open: boolean; onOpenChange: (o: boolean) => void }) {
  const builtIn = agent in AGENT_ROLES;
  const [model, setModel] = useState("Auto");
  const [skills, setSkills] = useState<string[]>(AGENT_SKILLS);
  const [context, setContext] = useState<string[]>(AGENT_CONTEXT.map((c) => c.name));
  const [tone, setTone] = useState("Friendly");

  useEffect(() => {
    if (!open) return;
    setModel("Auto");
    setSkills(AGENT_SKILLS);
    setContext(AGENT_CONTEXT.map((c) => c.name));
    setTone("Friendly");
  }, [open, agent]);

  const toggle = (list: string[], set: (l: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      label={`${agent} settings`}
      icon={<Settings2 />}
      width={500}
      minWidth={420}
      footer={
        <DrawerFooter hint={builtIn ? "Built-in agents keep their name and colour" : undefined}>
          <button type="button" onClick={() => onOpenChange(false)} className="h-control rounded-md px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              toast({ icon: <Check />, message: `${agent} settings saved` });
            }}
            className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90"
          >
            Save changes
          </button>
        </DrawerFooter>
      }
      bodyClassName="gap-7 px-4 py-5"
    >
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-3 rounded-lg border border-borderDark bg-panelBg/50 p-3 dark:bg-white/4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg">
            <AgentMark agent={agent} className="size-7" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-body font-medium text-textPrimary">{agent}</span>
            <span className="truncate text-caption text-textMuted">{AGENT_ROLES[agent] ?? ""}</span>
          </span>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className={LABEL}>Name</span>
          <input key={agent} defaultValue={agent} disabled={builtIn} placeholder="e.g. Nova" className={`h-control-lg ${FIELD}`} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={LABEL}>Role</span>
          <input key={agent + "r"} defaultValue={AGENT_ROLES[agent] ?? ""} disabled={builtIn} placeholder="e.g. Renewals & upsell" className={`h-control-lg ${FIELD}`} />
        </label>
        <div className="flex flex-col gap-1.5">
          <span className={LABEL}>Colour</span>
          <div role="radiogroup" aria-label="Colour" className="flex flex-wrap gap-1.5">
            {(Object.keys(AGENT_PALETTES) as AgentName[]).map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={p === agent}
                aria-label={p}
                title={p}
                disabled={builtIn}
                className={`flex size-8 items-center justify-center rounded-md border transition-colors disabled:pointer-events-none disabled:opacity-40 ${
                  p === agent ? "border-textPrimary bg-panelBg" : "border-borderDark bg-appBg hover:bg-panelBg"
                }`}
              >
                <span className="size-4 rounded-full" style={{ background: conicFor(p) }} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <span className={LABEL}>Model</span>
        <div role="radiogroup" aria-label="Model" className="grid grid-cols-2 gap-2">
          {AGENT_MODELS.map((m) => (
            <button
              key={m.name}
              type="button"
              role="radio"
              aria-checked={model === m.name}
              onClick={() => setModel(m.name)}
              className={`flex flex-col gap-0.5 rounded-lg border p-2.5 text-left transition-colors ${
                model === m.name ? "border-textPrimary bg-panelBg" : "border-borderDark bg-appBg hover:bg-panelBg"
              }`}
            >
              <span className="flex items-center justify-between gap-2 text-label text-textPrimary">
                {m.name}
                {model === m.name && <Check className="size-3.5 shrink-0" />}
              </span>
              <span className="text-caption leading-4 text-textMuted">{m.sub}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <span className="flex items-baseline justify-between">
          <span className={LABEL}>Skills</span>
          <span className="text-caption text-textMuted">{skills.length} on</span>
        </span>
        <div className="flex flex-wrap gap-1.5">
          {AGENT_SKILLS.map((s) => {
            const on = skills.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(skills, setSkills, s)}
                className={`inline-flex h-6.5 items-center rounded-md border px-2.5 text-caption transition-colors ${on ? `${PILL_ON} gap-1` : PILL_OFF}`}
              >
                {on && <Check className="size-3" />}
                {s}
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <span className={LABEL}>Context</span>
        <span className="text-caption text-textMuted">What it can read in the workspace</span>
        <div className="grid grid-cols-2 gap-1.5">
          {AGENT_CONTEXT.map((c) => {
            const on = context.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggle(context, setContext, c.name)}
                className="flex items-center gap-2 rounded-md border border-borderDark bg-appBg px-2.5 py-2 text-left text-label text-textSecondary transition-colors hover:bg-panelBg"
              >
                <span className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${on ? BOX_ON : BOX_OFF}`}>
                  {on && <Check className="size-3" />}
                </span>
                <span className="truncate">{c.name}</span>
              </button>
            );
          })}
        </div>
        <textarea
          rows={3}
          placeholder="Anything it should always know, e.g. our pricing rules or who owns which region."
          className={`${FIELD} h-auto resize-none py-2 leading-5`}
        />
      </section>

      <section className="flex flex-col gap-2">
        <span className={LABEL}>Tone</span>
        <div role="radiogroup" aria-label="Tone" className="flex gap-1.5">
          {AGENT_TONES.map((t) => (
            <button
              key={t.name}
              type="button"
              role="radio"
              aria-checked={tone === t.name}
              onClick={() => setTone(t.name)}
              className={`inline-flex h-6.5 items-center rounded-md border px-2.5 text-caption transition-colors ${tone === t.name ? PILL_ON : PILL_OFF}`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <label className="mt-2 flex flex-col gap-1.5">
          <span className={LABEL}>Instructions</span>
          <textarea
            rows={4}
            placeholder="How it should work and write, e.g. “Lead with the number that changed. Never send without asking.”"
            className={`${FIELD} h-auto resize-none py-2 leading-5`}
          />
        </label>
      </section>
    </Drawer>
  );
}
