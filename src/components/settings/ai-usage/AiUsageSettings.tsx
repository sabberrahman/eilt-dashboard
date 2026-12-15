"use client";

// Settings · AI usage: this month's credits, the daily chart, who and what spent them, and the limits.
import { useState } from "react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Switch, cn } from "@/components/ui";
import { Select } from "@/components/overlay";
import { AgentMark } from "@/components/marks/AgentMark";
import { ALERT_AT, BY_AGENT, BY_FEATURE, DAILY_CREDITS, INCLUDED_CREDITS, MONTH, OVERAGE } from "@/data/settings-a-ai-usage";

const SERIES = "var(--series-1)";
const fmt = (n: number) => n.toLocaleString("en-US");

const used = DAILY_CREDITS.reduce((a, b) => a + b, 0);
const remaining = Math.max(0, INCLUDED_CREDITS - used);
const projected = Math.round((used / DAILY_CREDITS.length) * MONTH.days);
const usedPct = Math.round((used / INCLUDED_CREDITS) * 100);

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg border border-borderDark bg-card p-3">
      <span className="truncate text-label leading-5 text-textMuted">{label}</span>
      <span className="text-metric leading-8 tabular-nums text-textPrimary">{value}</span>
      <span className="truncate text-caption text-textMuted">{note}</span>
    </div>
  );
}

/** Daily bars on a 0–1K scale. Clicking or focusing a bar dims the rest and shows its day. */
function DailyChart() {
  const [active, setActive] = useState<number | null>(null);
  const day = (i: number) => `${MONTH.short} ${i + 1}, ${MONTH.year}`;
  const last = DAILY_CREDITS.length;
  return (
    <div className="flex flex-col gap-2 px-4 pt-4 pb-3 md:px-5">
      <div className="relative flex h-40 gap-3">
        <div className="flex w-9 shrink-0 flex-col justify-between text-right text-micro text-textMuted tabular-nums">
          {["1K", "0.5K", "0"].map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {t}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <span className="absolute inset-x-0 h-px bg-borderDark" style={{ bottom: "0%" }} />
          <span className="absolute inset-x-0 h-px bg-borderDark/60" style={{ bottom: "50%" }} />
          <span className="absolute inset-x-0 h-px bg-borderDark/60" style={{ bottom: "100%" }} />
          <div className="absolute inset-0 flex items-end gap-[2px]" onMouseLeave={() => setActive(null)}>
            {DAILY_CREDITS.map((v, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${day(i)}: ${v} credits`}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="relative flex h-full flex-1 items-end justify-center outline-none"
              >
                <span
                  className={cn("w-full max-w-4 rounded-t-[3px] transition-opacity duration-(--motion-fast)", active === null || active === i ? "opacity-100" : "opacity-50")}
                  style={{ height: `${v / 10}%`, backgroundColor: SERIES }}
                />
                {active === i && (
                  <span className="pointer-events-none absolute bottom-full z-10 mb-1 flex flex-col items-center rounded-md border border-borderDark bg-appBg px-2 py-1 whitespace-nowrap shadow-lg">
                    <span className="text-caption text-textMuted">{day(i)}</span>
                    <span className="text-label font-medium text-textPrimary tabular-nums">{fmt(v)} credits</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex justify-between pl-12 text-micro text-textMuted">
        <span>{MONTH.short} 1</span>
        <span>{MONTH.short} 14</span>
        <span>
          {MONTH.short} {last}
        </span>
      </div>
      <table className="sr-only">
        <caption>AI credits per day</caption>
        <tbody>
          {DAILY_CREDITS.map((v, i) => (
            <tr key={i}>
              <td>{day(i)}</td>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AiUsageSettings() {
  const [overage, setOverage] = useState("pause");
  const agentMax = Math.max(...BY_AGENT.map((a) => a.credits));
  const featureMax = Math.max(...BY_FEATURE.map((f) => f.credits));

  return (
    <SettingsScreen title="AI usage" intro={`Credits used by agents, summaries, drafts and workflow runs this month. Resets on ${MONTH.resets}.`}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Used this month" value={fmt(used)} note={`of ${fmt(INCLUDED_CREDITS)} included`} />
        <Stat label="Remaining" value={fmt(remaining)} note={`${100 - usedPct}% left`} />
        <Stat label={`Projected by ${MONTH.short} ${MONTH.days}`} value={fmt(projected)} note={projected <= INCLUDED_CREDITS ? "Within your plan" : "Over your plan"} />
      </div>

      <section id="setting-allowance" data-setting="allowance" aria-label="Monthly allowance" className="flex scroll-mt-24 flex-col gap-2">
        <div className="flex items-center justify-between text-label">
          <span className="text-textPrimary">Monthly allowance</span>
          <span className="text-textMuted tabular-nums">{usedPct}% used</span>
        </div>
        <div className="relative h-2.5 overflow-hidden rounded-full bg-panelBg">
          <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${usedPct}%`, backgroundColor: SERIES }} />
          <span className="absolute inset-y-0 w-0.5 bg-textMuted/60" style={{ left: `${ALERT_AT * 100}%` }} />
        </div>
      </section>

      <SettingsSection title="Credits per day">
        <DailyChart />
      </SettingsSection>

      <SettingsSection title="By agent">
        {BY_AGENT.map((a) => (
          <div key={a.agent} className="flex items-center gap-3 px-4 py-3 md:px-5">
            <span className="flex w-28 shrink-0 items-center gap-2 text-body text-textPrimary">
              <AgentMark agent={a.agent} />
              {a.agent}
            </span>
            <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-panelBg">
              <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(a.credits / agentMax) * 100}%`, backgroundColor: SERIES }} />
            </span>
            <span className="w-24 text-right text-label text-textSecondary tabular-nums">
              {fmt(a.credits)} <span className="text-textMuted">({Math.round((a.credits / used) * 100)}%)</span>
            </span>
          </div>
        ))}
      </SettingsSection>

      <SettingsSection title="By feature">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] text-label">
            <thead>
              <tr className="border-b border-borderDark text-left text-textMuted">
                <th className="px-4 py-3 font-normal md:px-5">Feature</th>
                <th className="px-3 py-3 text-right font-normal">Runs</th>
                <th className="px-3 py-3 text-right font-normal">Credits</th>
                <th className="w-40 px-4 py-3 font-normal md:px-5">
                  <span className="sr-only">Share</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {BY_FEATURE.map((f) => (
                <tr key={f.feature} className="border-b border-borderDark">
                  <td className="px-4 py-3 text-textPrimary md:px-5">{f.feature}</td>
                  <td className="px-3 py-3 text-right text-textSecondary tabular-nums">{fmt(f.runs)}</td>
                  <td className="px-3 py-3 text-right text-textSecondary tabular-nums">{fmt(f.credits)}</td>
                  <td className="px-4 py-3 md:px-5">
                    <span className="block h-1.5 rounded-full bg-panelBg">
                      <span className="block h-full rounded-full" style={{ width: `${(f.credits / featureMax) * 100}%`, backgroundColor: SERIES }} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsSection>

      <SettingsSection title="Limits">
        <SettingRow id="ai-alert" layout="inline" title="Alert at 80%" description="Admins get an Inbox update and an email when 80% of credits are used.">
          <Switch label="Alert at 80%" defaultChecked />
        </SettingRow>
        <SettingRow id="ai-overage" title="When credits run out">
          <Select aria-label="When credits run out" value={overage} onValueChange={setOverage} options={OVERAGE} className="sm:w-[260px]" />
        </SettingRow>
      </SettingsSection>
    </SettingsScreen>
  );
}
