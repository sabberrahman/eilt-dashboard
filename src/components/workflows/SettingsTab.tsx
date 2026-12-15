"use client";

// Settings tab: description, owner, Rune's writing brief and the list of published versions.
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import type { Workflow } from "@/data/workflows";
import { FieldSelect } from "./fields";
import { updateWorkflow, type WfVersion } from "./store";

const TEXTAREA =
  "w-full rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textPrimary transition-colors outline-none placeholder:text-textMuted focus-within:border-textMuted focus:border-textMuted resize-none py-2 leading-5";
const PEOPLE = ["Jane Moore", "Veronica Han", "John Harry", "Lily Sinh Katty", "James Karen Baker"];

function Labelled({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption text-textSecondary">{label}</span>
      </div>
      {children}
      {help && <span className="text-caption text-textMuted">{help}</span>}
    </div>
  );
}

export function SettingsTab({
  wf,
  desc,
  setDesc,
  versions,
  onRestore,
}: {
  wf: Workflow;
  desc: string;
  setDesc: (v: string) => void;
  versions: WfVersion[];
  onRestore?: (n: number) => void;
}) {
  const [rune, setRune] = useState(wf.rune);
  const list: WfVersion[] = versions.length ? versions : wf.draft ? [] : [{ n: 1, meta: wf.version }];
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-6 md:px-6">
        <section className="flex flex-col gap-4">
          <h2 className="text-title font-medium text-textPrimary">Settings</h2>
          <Labelled label="Description">
            <textarea
              rows={3}
              aria-label="Description"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              onBlur={() => updateWorkflow(wf.id, { description: desc })}
              className={TEXTAREA}
            />
          </Labelled>
          <Labelled label="Owner" help="Gets the notifications when a run fails">
            <FieldSelect ariaLabel="Owner" value={wf.owner} options={PEOPLE} onChange={(owner) => updateWorkflow(wf.id, { owner })} />
          </Labelled>
          <Labelled label="How Rune writes" help="Used by email, note and AI steps that Rune writes">
            <textarea
              rows={3}
              aria-label="How Rune writes"
              placeholder="Short and specific. Use the customer's name and one clear ask."
              value={rune}
              onChange={(e) => setRune(e.target.value)}
              onBlur={() => updateWorkflow(wf.id, { rune })}
              className={TEXTAREA}
            />
          </Labelled>
        </section>
        <section className="flex flex-col gap-3">
          <div className="flex flex-col">
            <h3 className="text-label font-medium text-textPrimary">Versions</h3>
            <span className="text-caption text-textMuted">Each publish saves a version. Restore one to edit it as your draft.</span>
          </div>
          {list.length > 0 && (
            <ol className="overflow-hidden rounded-lg border border-borderDark">
              {list.map((v, i) => (
                <li key={v.n} className="flex items-center gap-3 border-b border-borderDark px-4 py-2.5 last:border-b-0">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-label text-textPrimary">
                      Version {v.n}
                      {i === 0 && <span className="ml-2 rounded-full bg-panelBg px-1.5 py-0.5 text-micro text-textSecondary">Published</span>}
                    </span>
                    <span className="text-caption text-textMuted">{v.meta}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onRestore?.(v.n)}
                    className="flex h-control items-center gap-1.5 rounded-md border border-borderDark px-2.5 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
                  >
                    <RotateCcw className="size-3.5" />
                    Restore
                  </button>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
