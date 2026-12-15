"use client";

// Settings · Security & permissions: sign-in rules, single sign-on, who can join, the role grid and signed-in devices.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, Laptop, Smartphone, Tablet, X, type LucideIcon } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Button, NativeCheckbox, PlanBadge, Switch } from "@/components/ui";
import { Select, toast } from "@/components/overlay";
import { ALLOWED_DOMAINS, PERMISSIONS, ROLES, SESSIONS, SESSION_TIMEOUTS, type Device } from "@/data/settings-a-security";

const done = (message: string) => toast({ icon: <CircleCheck />, message });

const DEVICE_ICON: Record<Device, LucideIcon> = { laptop: Laptop, phone: Smartphone, tablet: Tablet };

const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

/** Domain chips with a free-text field; Enter or comma adds a valid domain. */
function DomainField() {
  const [domains, setDomains] = useState(ALLOWED_DOMAINS);
  const [draft, setDraft] = useState("");
  const add = () => {
    const d = draft.trim().toLowerCase().replace(/^@/, "");
    if (!DOMAIN.test(d)) return;
    if (!domains.includes(d)) {
      setDomains([...domains, d]);
      done(`${d} added`);
    }
    setDraft("");
  };
  return (
    <div className="flex w-full flex-wrap items-center gap-1.5 rounded-md border border-borderDark bg-appBg p-1.5 focus-within:border-textMuted">
      {domains.map((d) => (
        <span key={d} className="inline-flex h-6 items-center gap-1 rounded bg-panelBg pr-1 pl-2 text-label text-textPrimary">
          {d}
          <button
            type="button"
            aria-label={`Remove ${d}`}
            onClick={() => setDomains(domains.filter((x) => x !== d))}
            className="flex size-4 items-center justify-center rounded hover:bg-appBg"
          >
            <X className="size-3 text-textMuted" />
          </button>
        </span>
      ))}
      <input
        aria-label="Add allowed domain"
        placeholder="Add a domain, e.g. company.com"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          }
        }}
        className="h-6 min-w-[180px] flex-1 bg-transparent px-1 text-label text-textPrimary outline-none placeholder:text-textMuted"
      />
    </div>
  );
}

function PermissionGrid() {
  return (
    <div id="setting-permissions" data-setting="permissions" className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-label">
        <thead>
          <tr className="border-b border-borderDark text-left text-textMuted">
            <th className="px-4 py-3 font-normal md:px-5">Permission</th>
            {ROLES.map((r) => (
              <th key={r} className="w-20 px-2 py-3 text-center font-normal">
                {r}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERMISSIONS.map((p) => (
            <tr key={p.label} className="border-b border-borderDark">
              <td className="px-4 py-3 text-textPrimary md:px-5">{p.label}</td>
              {ROLES.map((r) => (
                <td key={r} className="px-2 py-3 text-center">
                  <NativeCheckbox aria-label={`${r}: ${p.label}`} defaultChecked={p.roles.includes(r)} disabled={r === "Owner"} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SecuritySettings() {
  const router = useRouter();
  const [timeout, setTimeoutValue] = useState("7");
  const [sessions, setSessions] = useState(SESSIONS);

  return (
    <SettingsScreen title="Security & permissions">
      <SettingsSection title="Authentication">
        <SettingRow
          id="two-factor"
          layout="inline"
          title="Require two-factor authentication"
          description="Everyone must set up an authenticator app before their next sign-in."
        >
          <Switch label="Require two-factor authentication" onChange={(on) => done(on ? "Two-factor required for everyone" : "Two-factor is optional")} />
        </SettingRow>
        <SettingRow id="session-timeout" title="Sign people out after" description="Of inactivity, on every device.">
          <Select
            aria-label="Session timeout"
            value={timeout}
            onValueChange={(v) => {
              setTimeoutValue(v);
              done("Session timeout updated");
            }}
            options={SESSION_TIMEOUTS}
            className="sm:w-[220px]"
          />
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        title="Single sign-on"
        badge={<PlanBadge />}
        action={
          <Button variant="secondary" size="lg" onClick={() => router.push("/settings/plans")}>
            See plans
          </Button>
        }
        disabled
      >
        <SettingRow id="sso" title="SAML single sign-on" description="Sign in with Okta, Google Workspace or Microsoft Entra ID.">
          <Button variant="secondary" size="lg">
            Configure
          </Button>
        </SettingRow>
        <SettingRow title="SCIM provisioning" description="Add and remove people automatically from your identity provider.">
          <Button variant="secondary" size="lg">
            Configure
          </Button>
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Who can join">
        <SettingRow id="allowed-domains" layout="stack" title="Allowed email domains" description="People with these addresses can join with a link.">
          <DomainField />
        </SettingRow>
        <SettingRow id="invite-domains" layout="inline" title="Only invite people from these domains" description="Guests from other companies need an admin to add them.">
          <Switch label="Only invite people from these domains" />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Role permissions" description="Owners can always do everything.">
        <PermissionGrid />
      </SettingsSection>

      <SettingsSection title="Active sessions" description="Devices signed in to your account.">
        {sessions.map((s) => {
          const Icon = DEVICE_ICON[s.device];
          return (
            <SettingRow
              key={s.id}
              layout="inline"
              lead={
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg text-textSecondary [&_svg]:size-4">
                  <Icon />
                </span>
              }
              title={
                <>
                  {s.name}
                  {s.current && (
                    <span className="rounded-md bg-emerald-50 px-1.5 text-caption text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">This device</span>
                  )}
                </>
              }
              description={`${s.place} · ${s.seen}`}
            >
              {s.current ? undefined : (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    setSessions((list) => list.filter((x) => x.id !== s.id));
                    done(`Signed out ${s.name}`);
                  }}
                >
                  Sign out
                </Button>
              )}
            </SettingRow>
          );
        })}
      </SettingsSection>
    </SettingsScreen>
  );
}
