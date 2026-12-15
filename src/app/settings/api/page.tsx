"use client";

import { useState } from "react";
import { Copy, KeyRound, Plus, Webhook as WebhookIcon } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Button, Input, Switch, cn } from "@/components/ui";
import { Select } from "@/components/overlay";
import { CancelButton, IconTile, RowChip, SmallButton, done, selectW } from "@/components/settings-b/bits";
import { ACCESS, API_KEYS, EVENTS, NEW_KEY_CREATED, QUICK_START, WEBHOOKS, newSecret, type ApiKey, type Webhook } from "@/data/settings-b-api";

let seq = 3;
const accessLabel = (a: ApiKey["access"]) => ACCESS.find((x) => x.value === a)!.label;

function KeyForm({ onCreate, onCancel }: { onCreate: (name: string, access: ApiKey["access"]) => void; onCancel: () => void }) {
  const [name, setName] = useState("");
  const [access, setAccess] = useState<ApiKey["access"]>("read");
  return (
    <form
      className="flex animate-fade flex-wrap items-center gap-2 bg-panelBg/40 px-4 py-3.5 md:px-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onCreate(name.trim(), access);
      }}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
    >
      <Input variant="settings" autoFocus placeholder="Key name, e.g. Zapier" aria-label="Key name" value={name} onChange={(e) => setName(e.target.value)} className="sm:w-[240px]" />
      <Select aria-label="Access" value={access} options={ACCESS} onValueChange={(v) => setAccess(v as ApiKey["access"])} className={selectW("sm:w-[160px]")} />
      <Button variant="primary" type="submit" className="h-control-lg" disabled={!name.trim()}>
        Create
      </Button>
      <CancelButton lg onClick={onCancel} />
    </form>
  );
}

function ApiKeys() {
  const [keys, setKeys] = useState(API_KEYS);
  const [creating, setCreating] = useState(false);
  // The key just made: its full secret shows once under its row.
  const [fresh, setFresh] = useState<{ id: string; secret: string } | null>(null);

  return (
    <SettingsSection
      id="setting-api-keys"
      title="API keys"
      description="Each key works with the access you choose."
      action={
        creating ? undefined : (
          <Button variant="primary" size="control" icon={Plus} onClick={() => setCreating(true)}>
            Create key
          </Button>
        )
      }
    >
      {creating && (
        <KeyForm
          onCancel={() => setCreating(false)}
          onCreate={(name, access) => {
            const id = `k${seq++}`;
            const secret = newSecret();
            setKeys((all) => [...all, { id, name, access, prefix: secret.slice(0, 13), created: NEW_KEY_CREATED }]);
            setFresh({ id, secret });
            setCreating(false);
          }}
        />
      )}
      {keys.map((k) => (
        <div key={k.id} className="flex flex-col">
          <SettingRow
            layout="inline"
            lead={<IconTile icon={KeyRound} />}
            title={
              <>
                {k.name}
                <RowChip>{accessLabel(k.access)}</RowChip>
              </>
            }
            description={`${k.prefix}•••• · created ${k.created} · ${k.lastUsed ? `last used ${k.lastUsed}` : "never used"}`}
          >
            <SmallButton
              onClick={() => {
                setKeys((all) => all.filter((x) => x.id !== k.id));
                if (fresh?.id === k.id) setFresh(null);
                done(`${k.name} revoked`);
              }}
            >
              Revoke
            </SmallButton>
          </SettingRow>
          {fresh?.id === k.id && (
            <div className="mx-4 mb-3.5 flex animate-fade flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-3 md:mx-5 dark:border-amber-500/30 dark:bg-amber-500/5">
              <span className="text-label text-amber-800 dark:text-amber-300">Copy this key now. You won&apos;t see it again.</span>
              <div className="flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-md bg-appBg px-2 py-1.5 text-caption text-textPrimary select-all">{fresh.secret}</code>
                <SmallButton icon={Copy} mutedIcon onClick={() => void navigator.clipboard?.writeText(fresh.secret).catch(() => {})}>
                  Copy
                </SmallButton>
              </div>
            </div>
          )}
        </div>
      ))}
    </SettingsSection>
  );
}

function EndpointForm({ onAdd, onCancel }: { onAdd: (url: string, events: string[]) => void; onCancel: () => void }) {
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<string[]>(["contract.signed"]);
  const ok = /^https?:\/\/\S+\.\S+/.test(url.trim()) && events.length > 0;
  return (
    <form
      className="flex animate-fade flex-col gap-3 bg-panelBg/40 px-4 py-3.5 md:px-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onAdd(url.trim(), events);
      }}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
    >
      <Input variant="settings" autoFocus type="url" placeholder="https://example.com/hooks/accordion" aria-label="Endpoint URL" value={url} onChange={(e) => setUrl(e.target.value)} className="sm:w-full" />
      <div role="group" aria-label="Events" className="flex flex-wrap gap-1.5">
        {EVENTS.map((ev) => {
          const on = events.includes(ev);
          return (
            <button
              key={ev}
              type="button"
              aria-pressed={on}
              onClick={() => setEvents((all) => (on ? all.filter((x) => x !== ev) : EVENTS.filter((x) => x === ev || all.includes(x))))}
              className={cn("h-control rounded-md border px-2.5 font-mono text-caption transition-colors", on ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg")}
            >
              {ev}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <Button variant="primary" size="control" type="submit" disabled={!ok}>
          Add endpoint
        </Button>
        <CancelButton onClick={onCancel} />
      </div>
    </form>
  );
}

function Webhooks() {
  const [hooks, setHooks] = useState(WEBHOOKS);
  const [adding, setAdding] = useState(false);
  return (
    <SettingsSection
      id="setting-webhooks"
      title="Webhooks"
      description="We POST JSON to your URL when these things happen."
      action={adding ? undefined : <SmallButton onClick={() => setAdding(true)}>Add endpoint</SmallButton>}
    >
      {hooks.map((h: Webhook) => (
        <SettingRow key={h.id} layout="inline" lead={<IconTile icon={WebhookIcon} />} title={<span className="truncate">{h.url}</span>} description={h.events.join(" · ")}>
          <Switch label={`${h.url} on`} checked={h.on} onChange={(on) => setHooks((all) => all.map((x) => (x.id === h.id ? { ...x, on } : x)))} />
          <SmallButton>Send test</SmallButton>
        </SettingRow>
      ))}
      {adding && (
        <EndpointForm
          onCancel={() => setAdding(false)}
          onAdd={(url, events) => {
            setHooks((all) => [...all, { id: `w${seq++}`, url, events, on: true }]);
            setAdding(false);
            done("Endpoint added");
          }}
        />
      )}
    </SettingsSection>
  );
}

export default function ApiSettings() {
  return (
    <SettingsScreen title="API" intro="Read and write customers, contracts, invoices and tasks from your own code. Keys act on behalf of the workspace.">
      <ApiKeys />
      <Webhooks />
      <SettingsSection title="Quick start">
        <div className="flex flex-col gap-2 px-4 py-3.5 md:px-5">
          <span className="text-label text-textMuted">List your customers</span>
          <pre className="overflow-x-auto rounded-md bg-panelBg p-3 text-caption leading-5 text-textPrimary">{QUICK_START}</pre>
        </div>
      </SettingsSection>
    </SettingsScreen>
  );
}
