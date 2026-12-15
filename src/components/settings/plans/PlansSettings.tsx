"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { SettingsScreen, SettingsSection } from "@/components/settings";
import { Button, cn } from "@/components/ui";
import { COMPARE, PLANS, SEATS, type Cycle, type Plan } from "@/data/settings-a-plans";
import { notify } from "./notify";
import { setSubscription, useSubscription } from "./store";

const CYCLES: Cycle[] = ["monthly", "yearly"];
const quiet = "h-control rounded-md px-2.5 text-label text-textSecondary hover:bg-appBg";

function Note({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-2 rounded-lg bg-panelBg p-3">{children}</div>;
}

function PlanCard({ plan, cycle }: { plan: Plan; cycle: Cycle }) {
  const sub = useSubscription();
  const [open, setOpen] = useState(false);
  const current = sub.plan === plan.id && sub.cycle === cycle;
  const price = plan.price?.[cycle];

  let action: React.ReactNode;
  if (plan.id === "free")
    action = open ? (
      <Note>
        <span className="text-label text-textPrimary">Free allows up to {plan.seatCap} seats</span>
        <span className="text-caption text-textMuted">
          You have {SEATS}. Remove {SEATS - (plan.seatCap ?? 0)} in People, or make them guests, then try again.
        </span>
        <button type="button" onClick={() => setOpen(false)} className={cn(quiet, "w-fit")}>
          OK
        </button>
      </Note>
    ) : (
      <Button variant="secondary" size="lg" className="justify-center" onClick={() => setOpen(true)}>
        Downgrade
      </Button>
    );
  else if (plan.id === "enterprise")
    action = (
      <Button variant="secondary" size="lg" className="justify-center" onClick={() => notify("Our sales team will email you within a day")}>
        Contact sales
      </Button>
    );
  else if (current)
    action = (
      <Button variant="secondary" size="lg" className="justify-center opacity-60" disabled>
        Current plan
      </Button>
    );
  else
    action = open ? (
      <Note>
        <span className="text-label text-textPrimary">
          {cycle === "monthly" ? `${SEATS} seats × $${price} = $${(price ?? 0) * SEATS} a month` : `${SEATS} seats × $${price} × 12 = $${((price ?? 0) * SEATS * 12).toLocaleString("en-US")} a year`}
        </span>
        <span className="text-caption text-textMuted">Takes effect at the end of this billing period.</span>
        <div className="flex gap-2">
          <Button
            variant="primary"
            onClick={() => {
              setSubscription({ plan: plan.id, cycle });
              setOpen(false);
              notify(`You're on ${plan.name} (${cycle})`);
            }}
          >
            Confirm
          </Button>
          <button type="button" onClick={() => setOpen(false)} className={quiet}>
            Cancel
          </button>
        </div>
      </Note>
    ) : (
      <Button variant="primary" className="h-control-lg justify-center" onClick={() => setOpen(true)}>
        Switch to {cycle}
      </Button>
    );

  return (
    <section
      aria-label={`${plan.name} plan`}
      className={cn(
        "flex flex-col gap-4 rounded-panel border bg-card p-4 transition-[border-color,box-shadow]",
        current ? "border-textPrimary shadow-sm" : "border-borderDark shadow-xs",
      )}
    >
      <div className="flex flex-col gap-1">
        <span className="flex items-center gap-2 text-body font-medium text-textPrimary">
          {plan.name}
          {current && <span className="rounded-md bg-panelBg px-1.5 text-caption font-normal text-textSecondary">Current</span>}
        </span>
        <span className="min-h-10 text-label text-textMuted">{plan.blurb}</span>
      </div>
      <div className="flex items-baseline gap-1">
        {price === undefined ? (
          <span className="text-metric font-medium text-textPrimary">Custom</span>
        ) : (
          <>
            <span className="text-metric font-medium text-textPrimary tabular-nums">${price}</span>
            <span className="text-label text-textMuted">/ seat / mo</span>
          </>
        )}
      </div>
      <ul className="flex flex-1 flex-col gap-2">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-label text-textSecondary">
            <Check className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
            {f}
          </li>
        ))}
      </ul>
      {action}
    </section>
  );
}

function Cell({ v }: { v: string | boolean }) {
  if (v === true) return <Check aria-label="Included" className="size-4 text-emerald-500" />;
  if (v === false)
    return (
      <span aria-label="Not included" className="text-textMuted">
        —
      </span>
    );
  return v;
}

export function PlansSettings() {
  const sub = useSubscription();
  const [cycle, setCycle] = useState<Cycle>(sub.cycle);
  const currentName = PLANS.find((p) => p.id === sub.plan)?.name;

  return (
    <SettingsScreen title="Plans" intro="Prices are per seat. Guests are always free.">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Billing cycle" className="flex h-control-lg rounded-md border border-borderDark p-0.5">
          {CYCLES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cycle === c}
              onClick={() => setCycle(c)}
              className={cn(
                "flex items-center gap-1.5 rounded px-3 text-label capitalize transition-colors",
                cycle === c ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary",
              )}
            >
              {c}
              {c === "yearly" && <span className="rounded bg-emerald-50 px-1 text-micro text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">Save 17%</span>}
            </button>
          ))}
        </div>
        <span className="text-label text-textMuted">
          {SEATS} seats · you&apos;re on {currentName}, billed {sub.cycle}
        </span>
      </div>

      <div id="setting-plan" data-setting="plan" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PLANS.map((p) => (
          <PlanCard key={`${p.id}-${cycle}`} plan={p} cycle={cycle} />
        ))}
      </div>

      <SettingsSection title="Compare plans">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-label">
            <thead>
              <tr className="border-b border-borderDark text-left">
                <th className="px-4 py-3 font-normal text-textMuted md:px-5">Feature</th>
                {PLANS.map((p) => (
                  <th key={p.id} className={cn("px-3 py-3 font-medium", p.id === sub.plan ? "text-textPrimary" : "text-textSecondary")}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((r) => (
                <tr key={r.feature} className="border-b border-borderDark last:border-0">
                  <td className="px-4 py-3 text-textPrimary md:px-5">{r.feature}</td>
                  <td className="px-3 py-3 text-textSecondary">
                    <Cell v={r.free} />
                  </td>
                  <td className="px-3 py-3 text-textSecondary">
                    <Cell v={r.pro} />
                  </td>
                  <td className="px-3 py-3 text-textSecondary">
                    <Cell v={r.enterprise} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SettingsSection>
    </SettingsScreen>
  );
}
