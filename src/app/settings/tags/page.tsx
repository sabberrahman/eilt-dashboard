"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { SettingsScreen, SettingsSection } from "@/components/settings";
import { cn } from "@/components/ui";
import { ColourPicker, CommitInput, done } from "@/components/settings-b/bits";
import { TAG } from "@/components/settings-b/tones";
import { CUSTOMER_TAGS, type CustomerTag } from "@/data/settings-b-tags";

export default function TagsSettings() {
  const [tags, setTags] = useState(CUSTOMER_TAGS);
  const patch = (id: string, p: Partial<CustomerTag>) => setTags((all) => all.map((t) => (t.id === id ? { ...t, ...p } : t)));

  return (
    <SettingsScreen title="Tags" intro="Tags group customers in the table, list and filters. Rename or recolour them here; hidden tags stay on records but aren't shown.">
      <SettingsSection title={`Customer tags · ${tags.length}`}>
        {/* The reference keeps the hairline on the first row too (its first:border-0 loses), so every row is 53px. */}
        <ul id="setting-tags" data-setting="tags">
          {tags.map((t) => (
            <li key={t.id} className={cn("flex items-center gap-3 border-t border-borderDark px-4 py-2.5 md:px-5", t.hidden && "opacity-60")}>
              <ColourPicker
                name={t.name}
                value={t.colour}
                onChange={(colour) => {
                  patch(t.id, { colour });
                  done(`${t.name} recoloured`);
                }}
              />
              <CommitInput
                maxLength={28}
                aria-label={`Rename ${t.name}`}
                value={t.name}
                onCommit={(name) => {
                  patch(t.id, { name });
                  done(`Renamed to ${name}`);
                }}
              />
              <span className={cn("hidden h-5 items-center rounded-chip border bg-panelBg px-1.5 text-micro sm:inline-flex", TAG[t.colour])}>{t.name}</span>
              <span className="w-24 text-right text-caption text-textMuted tabular-nums">{t.count} customers</span>
              <button
                type="button"
                aria-label={`${t.hidden ? "Show" : "Hide"} ${t.name}`}
                title={t.hidden ? "Show" : "Hide"}
                onClick={() => {
                  patch(t.id, { hidden: !t.hidden });
                  done(`${t.name} ${t.hidden ? "shown" : "hidden"}`);
                }}
                className="flex size-control-lg items-center justify-center rounded-md hover:bg-panelBg"
              >
                {t.hidden ? <EyeOff className="size-4 text-textMuted" /> : <Eye className="size-4 text-textMuted" />}
              </button>
            </li>
          ))}
        </ul>
      </SettingsSection>
    </SettingsScreen>
  );
}
