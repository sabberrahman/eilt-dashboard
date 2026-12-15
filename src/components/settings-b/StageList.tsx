"use client";

// Fixed-order stage list shared by Pipeline (lead stages) and Contract stages:
// number, colour, name, description, then optional win probability, pill and count.
import { cn } from "@/components/ui/cn";
import { ColourPicker, CommitInput, INLINE_INPUT, StageTone, done } from "./bits";
import type { Colour } from "./tones";

export type StageItem = { id: string; name: string; colour: Colour; describe: string; probability?: number; count?: number; locked?: boolean };

export function StageList<T extends StageItem>({
  id,
  stages,
  onChange,
  nameWidth,
  showProbability,
  pillOnPhones,
}: {
  /** Quick-search anchor: id="setting-<id>" on the list. */
  id: string;
  stages: T[];
  onChange: (id: string, patch: Partial<T>) => void;
  /** sm:w-[240px] on Pipeline, sm:w-[260px] on Contract stages. */
  nameWidth: string;
  showProbability?: boolean;
  /** Contract stages keep the pill on small screens. */
  pillOnPhones?: boolean;
}) {
  return (
    // The reference keeps the hairline on the first row too (its first:border-0 loses).
    <ol id={`setting-${id}`} data-setting={id}>
      {stages.map((s, i) => (
        <li key={s.id} className="flex flex-col gap-2 border-t border-borderDark px-4 py-3 sm:flex-row sm:items-center md:px-5">
          <span className={cn("flex items-center gap-3", nameWidth)}>
            <span className="w-4 text-caption text-textMuted tabular-nums">{i + 1}</span>
            <ColourPicker
              name={s.name}
              value={s.colour}
              onChange={(colour) => {
                onChange(s.id, { colour } as Partial<T>);
                done(`${s.name} recoloured`);
              }}
            />
            <CommitInput
              maxLength={28}
              aria-label={`Rename ${s.name}`}
              value={s.name}
              onCommit={(name) => {
                onChange(s.id, { name } as Partial<T>);
                done(`Renamed to ${name}`);
              }}
            />
          </span>
          <span className="flex flex-1 items-center gap-3 sm:pl-2">
            {/* w-[228px] only sets the min-content width: the reference's Inter gives a 20-character input 228px, ours 236px. */}
            <CommitInput
              maxLength={28}
              aria-label={`Describe ${s.name}`}
              value={s.describe}
              allowEmpty
              onCommit={(describe) => onChange(s.id, { describe } as Partial<T>)}
              className={cn(INLINE_INPUT, "w-[228px]")}
            />
            {showProbability && <Probability stage={s} onCommit={(probability) => onChange(s.id, { probability } as Partial<T>)} />}
            <StageTone colour={s.colour} className={pillOnPhones ? "inline-flex" : "hidden md:inline-flex"}>
              {s.name}
            </StageTone>
            {s.count != null && <span className="w-14 shrink-0 text-right text-caption text-textMuted tabular-nums">{s.count} leads</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Win probability: 0–100 in steps of 5, saved on blur. Won and Lost are fixed. */
function Probability({ stage, onCommit }: { stage: StageItem; onCommit: (v: number) => void }) {
  return (
    <label className="flex shrink-0 items-center gap-1.5 text-caption text-textMuted">
      <input
        key={stage.probability}
        type="number"
        min={0}
        max={100}
        step={5}
        disabled={stage.locked}
        aria-label={`${stage.name} win probability`}
        defaultValue={stage.probability}
        onBlur={(e) => {
          const n = Math.round(Number(e.target.value));
          const v = Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : (stage.probability ?? 0);
          e.target.value = String(v);
          if (v !== stage.probability) onCommit(v);
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-control w-14 rounded-md border border-borderDark bg-appBg px-2 text-right text-label text-textPrimary tabular-nums outline-none focus:border-textMuted disabled:opacity-50"
      />
      %
    </label>
  );
}
