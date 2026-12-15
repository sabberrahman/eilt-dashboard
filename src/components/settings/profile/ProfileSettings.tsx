"use client";

import { useState } from "react";
import { BadgeCheck, CircleCheck } from "lucide-react";
import { SaveBar, SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Input, Swatch, avatarBg, cn } from "@/components/ui";
import { Select, toast } from "@/components/overlay";
import { AVATARS, HALF_HOURS, PROFILE, TIME_ZONES, WEEKDAYS, type Profile } from "@/data/settings-a-profile";

const MUTED_CHEVRON = "[&_svg]:text-textMuted";
const TIMES = HALF_HOURS.map((t) => ({ value: t, label: t }));
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ProfileSettings() {
  const [saved, setSaved] = useState<Profile>(PROFILE);
  const [p, setP] = useState<Profile>(PROFILE);
  const set = (patch: Partial<Profile>) => setP((cur) => ({ ...cur, ...patch }));
  const dirty = JSON.stringify(p) !== JSON.stringify(saved);
  const emailOk = EMAIL_RE.test(p.email);

  const text = (key: "name" | "title" | "email" | "phone") => ({
    value: p[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [key]: e.target.value }),
  });

  return (
    <SettingsScreen
      title="Profile"
      intro="How you appear to your team and customers, and when you're available."
      after={
        <SaveBar
          open={dirty}
          onDiscard={() => setP(saved)}
          onSave={() => {
            setSaved(p);
            toast({ icon: <CircleCheck />, message: "Profile saved" });
          }}
        />
      }
    >
      <SettingsSection title="Personal details">
        <SettingRow id="avatar" title="Avatar" description="Pick the picture next to your name.">
          <div className="flex items-center gap-3">
            <div role="radiogroup" aria-label="Avatar" className="flex gap-1.5">
              {AVATARS.map((n) => (
                <Swatch key={n} label="Avatar" selected={n === p.avatar} style={avatarBg(n)} onClick={() => set({ avatar: n })} />
              ))}
            </div>
            <span className="size-10 shrink-0 rounded-full shadow-xs" style={avatarBg(p.avatar)} />
          </div>
        </SettingRow>
        <SettingRow id="name" title="Full name">
          <Input variant="settings" aria-label="Full name" {...text("name")} />
        </SettingRow>
        <SettingRow id="title" title="Job title" description="Shown on emails Rune drafts for you.">
          <Input variant="settings" aria-label="Job title" {...text("title")} />
        </SettingRow>
        <SettingRow
          id="email"
          title={
            <>
              Email address
              <span className="inline-flex h-5 items-center gap-1 rounded-md bg-emerald-50 px-1.5 text-caption text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                <BadgeCheck className="size-3" />
                Verified
              </span>
            </>
          }
          description={emailOk ? "Used to sign in and for notifications." : "Enter a valid email address."}
        >
          <Input
            variant="settings"
            type="email"
            aria-label="Email address"
            aria-invalid={!emailOk}
            className={cn(!emailOk && "border-red-400 focus:border-red-500")}
            {...text("email")}
          />
        </SettingRow>
        <SettingRow id="phone" title="Phone number">
          <Input variant="settings" type="tel" aria-label="Phone number" {...text("phone")} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Availability" description="Rune suggests meeting times and holds reminders outside these hours.">
        <SettingRow id="timezone" title="Time zone">
          <Select aria-label="Time zone" value={p.timezone} onValueChange={(v) => set({ timezone: v })} options={TIME_ZONES} className={cn("sm:w-[300px]", MUTED_CHEVRON)} />
        </SettingRow>
        <SettingRow id="working-hours" title="Working hours">
          <div className="flex items-center gap-2">
            <Select aria-label="Start" value={p.start} onValueChange={(v) => set({ start: v })} options={TIMES} className={cn("w-[110px]", MUTED_CHEVRON)} />
            <span className="text-label text-textMuted">to</span>
            <Select aria-label="End" value={p.end} onValueChange={(v) => set({ end: v })} options={TIMES} className={cn("w-[110px]", MUTED_CHEVRON)} />
          </div>
        </SettingRow>
        <SettingRow id="working-days" title="Working days">
          <div role="group" aria-label="Working days" className="flex gap-1">
            {WEEKDAYS.map((d, i) => {
              const on = p.days.includes(i);
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set({ days: on ? p.days.filter((x) => x !== i) : [...p.days, i].sort() })}
                  className={cn(
                    "h-control w-10 rounded-md border text-caption transition-colors",
                    on ? "border-brand bg-brand text-brandFg" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg",
                  )}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </SettingRow>
      </SettingsSection>
    </SettingsScreen>
  );
}
