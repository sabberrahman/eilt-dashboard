"use client";

import { useEffect, useState } from "react";
import { BellOff, Check, ChevronDown, CircleCheck, Inbox, Mail, Monitor, Settings2 } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Switch, cn } from "@/components/ui";
import { AppLogo } from "@/components/apps/AppLogo";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, Select, toast } from "@/components/overlay";
import { APPS } from "@/data/apps";
import {
  CHANNELS,
  HALF_HOURS,
  OFF,
  PRESETS,
  UPDATE_TYPES,
  type ChannelId,
  type ChannelState,
  type PresetId,
  type UpdateType,
} from "@/data/settings-a-notifications";

const done = (message: string) => toast({ icon: <CircleCheck />, message });
const TIMES = HALF_HOURS.map((t) => ({ value: t, label: t }));
const SELECT = "[&_svg]:text-textMuted";
const SLACK = APPS.find((a) => a.id === "slack")!;

const ICONS: Record<Exclude<ChannelId, "slack">, React.ComponentType> = { inbox: Inbox, email: Mail, browser: Monitor };

/** Update types a channel delivers right now. */
function delivered(s: ChannelState): UpdateType[] {
  if (s.preset === "off") return [];
  if (s.preset === "custom") return s.custom;
  return PRESETS.find((p) => p.id === s.preset)!.types!;
}

function summary(s: ChannelState) {
  if (s.preset === "off") return `${OFF.label} · ${OFF.description}`;
  if (s.preset === "custom") return `Custom · ${s.custom.length} of ${UPDATE_TYPES.length} update types`;
  const p = PRESETS.find((x) => x.id === s.preset)!;
  return `${p.label} · ${p.description}`;
}

function Lead({ id }: { id: ChannelId }) {
  if (id === "slack") return <AppLogo app={SLACK} size="sm" />;
  const Icon = ICONS[id];
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg text-textSecondary [&_svg]:size-4">
      <Icon />
    </span>
  );
}

function PresetMenu({ label, state, onPick }: { label: string; state: ChannelState; onPick: (p: PresetId) => void }) {
  const current = state.preset === "off" ? OFF.menuLabel : PRESETS.find((p) => p.id === state.preset)!.label;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${label} notifications`}
          className="flex h-control-lg w-full items-center justify-between gap-2 rounded-md border border-borderDark bg-appBg px-2.5 text-body text-textPrimary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg sm:w-[200px]"
        >
          {current}
          <ChevronDown className="size-4 text-textMuted" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        {PRESETS.map((p) => (
          <DropdownMenuItem key={p.id} asChild className="min-h-10 py-1.5 items-start justify-between" onSelect={() => onPick(p.id)}>
            <div>
              <span className="flex flex-col gap-0.5">
                <span className="text-body text-textPrimary">{p.label}</span>
                <span className="text-caption text-textMuted">{p.description}</span>
              </span>
              {state.preset === p.id && <Check className="mt-0.5 size-4 shrink-0 text-textPrimary" />}
            </div>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<BellOff className="size-4 text-textMuted" />} selected={state.preset === "off"} onSelect={() => onPick("off")}>
          {OFF.menuLabel}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Channel({
  id,
  label,
  test,
  state,
  onChange,
  smart,
  onSmart,
}: {
  id: ChannelId;
  label: string;
  test: boolean;
  state: ChannelState;
  onChange: (s: ChannelState) => void;
  smart: boolean;
  onSmart: (v: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const custom = state.preset === "custom";
  const expanded = custom && open;
  const inboxCount = delivered(state).reduce((n, t) => n + UPDATE_TYPES.find((u) => u.id === t)!.inboxCount, 0);

  const pick = (preset: PresetId) => {
    onChange({ ...state, preset });
    setOpen(preset === "custom");
    done(`${label}: ${preset === "off" ? OFF.label : PRESETS.find((p) => p.id === preset)!.label}`);
  };

  return (
    <section id={`setting-${id}`} data-setting={id} aria-label={`${label} notifications`} className="scroll-mt-24 rounded-panel border border-borderDark bg-card shadow-xs">
      <SettingRow
        lead={<Lead id={id} />}
        title={
          <>
            {label}
            {test && state.preset !== "off" && (
              <button
                type="button"
                onClick={() => done(`Test notification sent to ${label}`)}
                className="inline-flex h-6 items-center rounded-md border border-borderDark bg-appBg px-2 text-caption text-textSecondary transition-colors hover:bg-panelBg"
              >
                Send test notification
              </button>
            )}
          </>
        }
        description={summary(state)}
      >
        {custom && (
          <button
            type="button"
            aria-label={`Choose ${label} updates`}
            aria-expanded={expanded}
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "flex size-control-lg items-center justify-center rounded-md border border-borderDark transition-colors hover:bg-panelBg",
              expanded ? "bg-panelBg" : "bg-appBg",
            )}
          >
            <Settings2 className="size-4 text-textSecondary" />
          </button>
        )}
        <PresetMenu label={label} state={state} onPick={pick} />
      </SettingRow>

      {id === "inbox" && (
        <p className="-mt-1.5 px-4 pb-3.5 pl-16 text-caption text-textMuted md:px-5 md:pl-17">
          Your Inbox shows {inboxCount ? `${inboxCount} updates` : "nothing right now"} with this setting.
        </p>
      )}

      {id === "browser" && (
        <div className="border-t border-borderDark">
          <SettingRow layout="inline" title="Smart notifications" description="Don't send browser notifications while I'm active in Poneglyph.">
            <Switch label="Smart notifications" checked={smart} onChange={onSmart} />
          </SettingRow>
        </div>
      )}

      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-(--motion-base) ease-smooth",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        inert={!expanded}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="divide-y divide-borderDark border-t border-borderDark">
            {UPDATE_TYPES.map((t) => (
              <SettingRow key={t.id} layout="inline" className="pl-16 md:pl-17" title={t.label} description={t.description}>
                <Switch
                  label={`${label}: ${t.label}`}
                  checked={state.custom.includes(t.id)}
                  onChange={(on) =>
                    onChange({
                      ...state,
                      custom: on ? UPDATE_TYPES.map((u) => u.id).filter((u) => u === t.id || state.custom.includes(u)) : state.custom.filter((u) => u !== t.id),
                    })
                  }
                />
              </SettingRow>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

type Stored = {
  channels: Record<ChannelId, ChannelState>;
  smart: boolean;
  daily: boolean;
  dailyAt: string;
  quiet: boolean;
  quietFrom: string;
  quietTo: string;
};

const INITIAL: Stored = {
  channels: Object.fromEntries(CHANNELS.map((c) => [c.id, c.initial])) as Record<ChannelId, ChannelState>,
  smart: false,
  daily: true,
  dailyAt: "08:00",
  quiet: false,
  quietFrom: "19:00",
  quietTo: "08:00",
};
const KEY = "poneglyph.settings.notifications";

/** Choices are kept in this browser, as on the reference (they survive a reload). */
function useStored() {
  const [v, setV] = useState<Stored>(INITIAL);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setV({ ...INITIAL, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(v));
  }, [v, ready]);
  return [v, (patch: Partial<Stored>) => setV((cur) => ({ ...cur, ...patch }))] as const;
}

export function NotificationsSettings() {
  const [v, set] = useStored();
  const { channels, daily, dailyAt, quiet, quietFrom, quietTo } = v;

  return (
    <SettingsScreen
      title="Notifications"
      intro="Choose where you hear about replies, payments, renewals and tasks. Presets keep it simple; Custom lets you pick."
    >
      <div className="flex flex-col gap-3">
        {CHANNELS.map((c) => (
          <Channel
            key={c.id}
            id={c.id}
            label={c.label}
            test={c.test}
            state={channels[c.id]}
            onChange={(s) => set({ channels: { ...channels, [c.id]: s } })}
            smart={v.smart}
            onSmart={(smart) => set({ smart })}
          />
        ))}
      </div>

      <SettingsSection title="General settings">
        <SettingRow id="daily-summary" title="Daily summary" description="A morning email with renewals, overdue money and tasks due today.">
          {daily && <Select aria-label="Daily summary time" value={dailyAt} onValueChange={(dailyAt) => set({ dailyAt })} options={TIMES} className={cn("w-[110px]", SELECT)} />}
          <Switch label="Daily summary" checked={daily} onChange={(daily) => set({ daily })} />
        </SettingRow>
        <SettingRow id="quiet-hours" title="Quiet hours" description="Pause email, browser and Slack notifications overnight. Your Inbox still collects them.">
          {quiet && (
            <div className="flex items-center gap-2">
              <Select aria-label="Quiet hours start" value={quietFrom} onValueChange={(quietFrom) => set({ quietFrom })} options={TIMES} className={cn("w-24", SELECT)} />
              <span className="text-label text-textMuted">to</span>
              <Select aria-label="Quiet hours end" value={quietTo} onValueChange={(quietTo) => set({ quietTo })} options={TIMES} className={cn("w-24", SELECT)} />
            </div>
          )}
          <Switch label="Quiet hours" checked={quiet} onChange={(quiet) => set({ quiet })} />
        </SettingRow>
      </SettingsSection>
    </SettingsScreen>
  );
}
