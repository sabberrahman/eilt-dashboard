"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, Plus, TriangleAlert } from "lucide-react";
import { DangerButton, DangerZone, SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Button, Input, InputSuffix, PlanBadge, Swatch, Switch, avatarBg, cn } from "@/components/ui";
import { Select, toast } from "@/components/overlay";
import { BRAND_COLOURS, CURRENCIES, LOGO_COLOURS, MONTHS, PAYMENT_TERMS, PEOPLE, RENEWAL_WINDOWS } from "@/data/settings-a-general";

// The reference tints the chevron muted (shadcn trigger: [&_svg]:text-muted-foreground); SelectBox leaves it primary.
const SELECT_W = "sm:w-[220px] [&_svg]:text-textMuted";
const done = (message: string) => toast({ icon: <CircleCheck />, message });

/** Commits a text field on blur, with a toast when it changed. */
function useCommitted(initial: string, message: string) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const commit = () => {
    const v = value.trim();
    if (!v) return setValue(saved);
    if (v !== saved) {
      setSaved(v);
      done(message);
    }
    setValue(v);
  };
  return {
    saved,
    props: {
      value,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
      onBlur: commit,
      onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") e.currentTarget.blur();
      },
    },
  };
}

function DeleteWorkspace({ name }: { name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  return (
    <SettingRow
      id="delete-workspace"
      layout={confirming ? "stack" : "row"}
      title="Delete workspace"
      description="Permanently deletes every customer, contract, invoice and message. This can't be undone."
    >
      {confirming ? (
        <div className="flex w-full flex-col gap-2 rounded-lg border border-red-200 bg-red-50/60 p-3 dark:border-red-500/30 dark:bg-red-500/5">
          <p className="flex items-center gap-1.5 text-label text-red-700 dark:text-red-400">
            <TriangleAlert className="size-4" />
            Type <strong className="font-medium">{name}</strong> to confirm.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Input variant="settings" aria-label="Workspace name to confirm" value={typed} onChange={(e) => setTyped(e.target.value)} />
            <button
              type="button"
              disabled={typed.trim() !== name}
              onClick={() => {
                setConfirming(false);
                setTyped("");
                toast({ icon: <TriangleAlert />, message: "Deleting is turned off in the demo" });
              }}
              className="h-control-lg rounded-md bg-red-600 px-3 text-label font-medium text-white transition-opacity disabled:opacity-40"
            >
              Delete workspace
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
                setTyped("");
              }}
              className="h-control-lg rounded-md px-3 text-label text-textSecondary hover:bg-panelBg"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <DangerButton onClick={() => setConfirming(true)}>Delete workspace</DangerButton>
      )}
    </SettingRow>
  );
}

export function GeneralSettings() {
  const router = useRouter();
  const [logo, setLogo] = useState(LOGO_COLOURS[0]);
  const name = useCommitted("Locally inc.", "Workspace renamed");
  const slug = useCommitted("locally", "Workspace URL updated");
  const [currency, setCurrency] = useState("USD");
  const [fiscal, setFiscal] = useState("January");
  const [terms, setTerms] = useState("net30");
  const [renewal, setRenewal] = useState("60");
  const [owner, setOwner] = useState("jane");
  const [nextOwner, setNextOwner] = useState<string | undefined>("veronica");
  const ownerName = PEOPLE.find((p) => p.value === owner)?.label ?? "";

  return (
    <SettingsScreen title="Workspace settings">
      <SettingsSection title="General">
        <SettingRow id="logo" title="Logo" description="Shown in the workspace switcher and on shared links.">
          <div className="flex items-center gap-3">
            <div role="radiogroup" aria-label="Logo colour" className="flex gap-1.5">
              {LOGO_COLOURS.map((n) => (
                <Swatch key={n} shape="square" label="Logo colour" selected={n === logo}
                  style={avatarBg(n)}
                  onClick={() => {
                    if (n === logo) return;
                    setLogo(n);
                    done("Logo updated");
                  }}
                />
              ))}
            </div>
            <span className="flex size-10 items-center justify-center rounded-lg text-body font-medium text-white shadow-xs" style={avatarBg(logo)}>
              {(name.saved[0] ?? "L").toUpperCase()}
            </span>
          </div>
        </SettingRow>
        <SettingRow id="workspace-name" title="Workspace name">
          <Input id="workspace-name" variant="settings" aria-label="Workspace name" {...name.props} />
        </SettingRow>
        <SettingRow id="workspace-url" title="Workspace URL" description="Changing it breaks old links to this workspace.">
          <InputSuffix id="workspace-url" suffix=".poneglyph.app" aria-label="Workspace URL" {...slug.props} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Money & contracts" description="Defaults for new contracts and invoices.">
        <SettingRow id="currency" title="Currency">
          <Select aria-label="Currency" value={currency} onValueChange={setCurrency} options={CURRENCIES} className={SELECT_W} />
        </SettingRow>
        <SettingRow id="fiscal-year" title="Fiscal year starts in">
          <Select aria-label="Fiscal year start" value={fiscal} onValueChange={setFiscal} options={MONTHS.map((m) => ({ value: m, label: m }))} className={SELECT_W} />
        </SettingRow>
        <SettingRow id="payment-terms" title="Payment terms" description="When new invoices are due.">
          <Select aria-label="Payment terms" value={terms} onValueChange={setTerms} options={PAYMENT_TERMS} className={SELECT_W} />
        </SettingRow>
        <SettingRow id="renewal-window" title="Renewal window" description="How far ahead Home lists renewals and contracts turn amber.">
          <Select aria-label="Renewal window" value={renewal} onValueChange={setRenewal} options={RENEWAL_WINDOWS} className={SELECT_W} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        title="Custom branding"
        badge={<PlanBadge />}
        action={
          <Button variant="secondary" size="lg" onClick={() => router.push("/settings/plans")}>
            See plans
          </Button>
        }
        disabled
      >
        <SettingRow id="branding" layout="inline" title="Enable custom branding">
          <Switch label="Enable custom branding" />
        </SettingRow>
        <SettingRow title="Round logo" description="We recommend a 72 × 72 px PNG. Used in the app as your workspace avatar.">
          <Button variant="secondary" size="lg">
            Add
          </Button>
        </SettingRow>
        <SettingRow title="Rectangle logo" description="We recommend a 232 × 48 px PNG. Shown on emails, the sign-in screen and shared links.">
          <Button variant="secondary" size="lg">
            Add
          </Button>
        </SettingRow>
        <SettingRow title="Social media graphic" description="We recommend a 500 × 260 px PNG. The preview image when Poneglyph links are shared.">
          <Button variant="secondary" size="lg">
            Add
          </Button>
        </SettingRow>
        <SettingRow id="accent" title="Colour scheme">
          <div role="radiogroup" aria-label="Accent colour" className="flex flex-wrap items-center gap-1.5">
            {BRAND_COLOURS.map((c, i) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={i === 1}
                aria-label={c}
                className={cn("size-5 rounded-full ring-offset-2 ring-offset-card", i === 1 && "ring-2 ring-textPrimary")}
                style={{ backgroundColor: c }}
              />
            ))}
            <span className="flex size-5 items-center justify-center text-textMuted">
              <Plus className="size-3.5" />
            </span>
          </div>
        </SettingRow>
      </SettingsSection>

      <DangerZone>
        <SettingRow id="transfer" title="Transfer ownership" description={`${ownerName} is the owner. The new owner can manage billing and delete the workspace.`}>
          <Select
            key={owner}
            aria-label="New owner"
            value={nextOwner}
            onValueChange={setNextOwner}
            options={PEOPLE.filter((p) => p.value !== owner)}
            className="sm:w-[180px] [&_svg]:text-textMuted"
          />
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              if (!nextOwner) return;
              const who = PEOPLE.find((p) => p.value === nextOwner)?.label;
              setOwner(nextOwner);
              setNextOwner(undefined);
              done(`${who} is now the owner`);
            }}
          >
            Transfer
          </Button>
        </SettingRow>
        <DeleteWorkspace name={name.saved} />
      </DangerZone>
    </SettingsScreen>
  );
}
