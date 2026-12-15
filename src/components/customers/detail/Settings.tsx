"use client";

import { useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { SettingsPanel, SettingsRow, SettingsSection, Switch, cn } from "@/components/ui";
import { Select } from "@/components/overlay";
import type { CustomerDetail } from "@/data/customers-detail-types";
import { MESH } from "../tones";

const NOTIFY: [string, string][] = [
  ["Messages and replies", "When someone at the company writes to you or your team."],
  ["Payments and invoices", "When an invoice is paid, fails or goes overdue."],
  ["Contracts and renewals", "Signatures, upcoming renewals and plan changes."],
  ["Tasks", "When a task on this customer is assigned to you or due."],
];

const DELIVER = ["Inbox and email", "Inbox only", "Email only"];

export function CustomerSettings({ c }: { c: CustomerDetail }) {
  const s = c.settings;
  const [name, setName] = useState(s.name ?? c.name);
  // Paragraphs keep their blank line (the crawl flattened it to a space in settings.about).
  const [about, setAbout] = useState(c.about.length ? c.about.join("\n\n") : (s.about ?? ""));
  const [sw, setSw] = useState(s.switches.length ? s.switches : [true, true, true, false]);
  const [deliver, setDeliver] = useState(s.deliver ?? DELIVER[0]);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[760px] animate-fade-in flex-col gap-10 px-4 pt-8 pb-24 md:px-8">
        <SettingsSection title="General">
          <SettingsRow title="Avatar" description="Shown on lists, records and messages for this customer.">
            <div className="flex flex-wrap items-center gap-1.5">
              <label className="flex h-control-lg cursor-pointer items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary shadow-xs transition-colors hover:bg-panelBg">
                <Upload className="size-4 text-textMuted" />
                Upload
                <input type="file" accept="image/*" className="sr-only" />
              </label>
            </div>
            <span className="relative">
              <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl text-title font-medium text-white/90 shadow-xs", MESH[c.mesh])} />
            </span>
          </SettingsRow>
          <SettingsRow title="Display name" description="How this customer appears across Poneglyph. Their legal name stays on contracts.">
            <input
              aria-label="Display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-control-lg w-full rounded-md border border-borderDark bg-appBg px-2.5 text-body text-textPrimary transition-colors outline-none placeholder:text-textMuted focus:border-textMuted sm:w-[300px]"
            />
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="About the company">
          <div className="px-4 py-4 md:px-5">
            <div className="flex w-full flex-col gap-3">
              <textarea
                aria-label="About the company"
                rows={5}
                maxLength={1200}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="w-full resize-y rounded-md border border-borderDark bg-appBg px-3 py-2.5 text-body leading-6 text-textPrimary transition-colors outline-none placeholder:text-textMuted focus:border-textMuted"
              />
              <div className="flex items-center gap-2">
                <span className="text-caption text-textMuted tabular-nums">{about.length}/1200 · Leave a blank line between paragraphs</span>
              </div>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="Notifications">
          {NOTIFY.map(([t, d], i) => (
            <SettingsRow key={t} title={t} description={d} inline>
              <Switch label={t} checked={sw[i]} onChange={(v) => setSw((a) => a.map((x, j) => (j === i ? v : x)))} />
            </SettingsRow>
          ))}
          <SettingsRow title="Deliver to" description="Where these notifications go.">
            <Select aria-label="Deliver to" value={deliver} onValueChange={setDeliver} options={DELIVER.map((d) => ({ value: d, label: d }))} />
          </SettingsRow>
        </SettingsSection>

        <section aria-label="Danger zone" className="flex flex-col gap-3">
          <h2 className="text-body font-medium text-textPrimary">Danger zone</h2>
          <SettingsPanel className="border-red-200 dark:border-red-500/30">
            <SettingsRow title="Delete customer" description="Removes the customer with its contacts, notes and files. Contracts and invoices stay in your records.">
              <button
                type="button"
                className="inline-flex h-control-lg items-center gap-1.5 rounded-md border border-red-200 bg-appBg px-3 text-label text-red-600 transition-colors hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <Trash2 className="size-4" />
                Delete customer
              </button>
            </SettingsRow>
          </SettingsPanel>
        </section>
      </div>
    </div>
  );
}
