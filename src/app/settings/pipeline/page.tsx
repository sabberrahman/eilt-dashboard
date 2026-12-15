"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { SettingsScreen, SettingsSection } from "@/components/settings";
import { CommitInput, SmallButton, done } from "@/components/settings-b/bits";
import { StageList } from "@/components/settings-b/StageList";
import { LEAD_SOURCES, LEAD_STAGES, LOST_REASONS, type LeadStage } from "@/data/settings-b-pipeline";

export default function PipelineSettings() {
  const [stages, setStages] = useState(LEAD_STAGES);
  const [reasons, setReasons] = useState(LOST_REASONS);
  const [draft, setDraft] = useState("");
  const [sources, setSources] = useState(LEAD_SOURCES);

  const addReason = () => {
    const r = draft.trim();
    if (!r) return;
    if (!reasons.some((x) => x.toLowerCase() === r.toLowerCase())) {
      setReasons((all) => [...all, r]);
      done(`Added “${r}”`);
    }
    setDraft("");
  };

  return (
    <SettingsScreen
      title="Pipeline"
      intro="How leads move from first contact to a customer. Names and colours show on the Leads page, lead cards and ⌘K; probabilities weight the pipeline value."
    >
      <SettingsSection
        title="Stages"
        description="New → Qualified → Proposal → Negotiation, then Won or Lost. The order is fixed so conversions, the funnel and workflows keep working."
      >
        <StageList<LeadStage>
          id="lead-stages"
          stages={stages}
          nameWidth="sm:w-[240px]"
          showProbability
          onChange={(id, p) => setStages((all) => all.map((s) => (s.id === id ? { ...s, ...p } : s)))}
        />
      </SettingsSection>

      <SettingsSection id="setting-lost-reasons" title="Lost reasons" description="Asked for when a lead is marked lost, and used to group lost leads.">
        <ul className="flex flex-wrap gap-2 px-4 py-4 md:px-5">
          {reasons.map((r) => (
            <li key={r} className="flex h-7 items-center gap-1 rounded-full border border-borderDark bg-appBg pr-1 pl-3 text-label text-textPrimary">
              {r}
              <button
                type="button"
                aria-label={`Remove ${r}`}
                disabled={reasons.length <= 1}
                onClick={() => {
                  setReasons((all) => all.filter((x) => x !== r));
                  done(`Removed “${r}”`);
                }}
                className="flex size-5 items-center justify-center rounded-full text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary disabled:opacity-40"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 border-t border-borderDark px-4 py-3 md:px-5">
          <input
            aria-label="New lost reason"
            placeholder="Add a reason"
            maxLength={32}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addReason();
              }
            }}
            className="h-control-lg min-w-0 flex-1 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary outline-none placeholder:text-textMuted focus:border-textMuted"
          />
          <SmallButton icon={Plus} onClick={addReason}>
            Add
          </SmallButton>
        </div>
      </SettingsSection>

      <SettingsSection id="setting-lead-sources" title="Sources" description="Where leads come from. Rename them to match how your team talks.">
        <ul>
          {sources.map((s) => (
            <li key={s.id} className="flex items-center gap-3 border-t border-borderDark px-4 py-2 md:px-5">
              <CommitInput
                maxLength={28}
                aria-label={`Rename ${s.name}`}
                value={s.name}
                onCommit={(name) => setSources((all) => all.map((x) => (x.id === s.id ? { ...x, name } : x)))}
              />
              <span className="w-16 shrink-0 text-right text-caption text-textMuted tabular-nums">{s.count} leads</span>
            </li>
          ))}
        </ul>
      </SettingsSection>
    </SettingsScreen>
  );
}
