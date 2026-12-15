"use client";

import { useEffect, useState } from "react";
import { Check, CircleCheck } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { PreviewCard, Switch, cn } from "@/components/ui";
import { Select, toast } from "@/components/overlay";
import { useShell } from "@/components/shell/ShellContext";
import type { Density, Layout, Mode } from "@/components/shell/prefs";
import { ACCENTS, DATE_FORMATS, FONTS, PREVIEW_BARS } from "@/data/settings-a-preferences";

const CARD = "flex h-[76px] w-[120px] overflow-hidden rounded-lg border-2 transition-[border-color,box-shadow] duration-(--motion-base)";
const done = (message: string) => toast({ icon: <CircleCheck />, message });
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** A 120 × 76 picture card with its label under it (theme, density, layout). */
function Choice({ label, selected, onClick, children }: { label: string; selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={onClick} className="group flex flex-col items-center gap-1.5">
      <span className={cn(CARD, selected ? "border-brand shadow-sm" : "border-borderDark group-hover:border-textMuted/50")}>{children}</span>
      <span className={cn("text-label", selected ? "font-medium text-textPrimary" : "text-textMuted")}>{label}</span>
    </button>
  );
}

function Mini({ dark }: { dark?: boolean }) {
  return (
    <span className={cn("flex h-full flex-1 gap-1 p-1.5", dark ? "bg-neutral-900" : "bg-white")}>
      <span className={cn("w-5 rounded-sm", dark ? "bg-neutral-800" : "bg-neutral-100")} />
      <span className="flex flex-1 flex-col gap-1">
        <span className={cn("h-1.5 w-3/4 rounded-full", dark ? "bg-neutral-600" : "bg-neutral-300")} />
        <span className={cn("h-1.5 w-1/2 rounded-full", dark ? "bg-neutral-700" : "bg-neutral-200")} />
        <span className={cn("mt-auto h-4 rounded-sm border", dark ? "border-neutral-700 bg-neutral-800" : "border-neutral-200 bg-neutral-50")} />
      </span>
    </span>
  );
}

function Lines({ n }: { n: number }) {
  return (
    <span className="flex flex-col gap-1">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="h-1 rounded-full bg-textMuted/25" />
      ))}
    </span>
  );
}

function DensityMini({ compact }: { compact: boolean }) {
  return (
    <span className={cn("flex h-full w-full flex-col bg-card px-2 justify-center", compact ? "gap-1" : "gap-2")}>
      {Array.from({ length: compact ? 5 : 3 }, (_, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-textMuted/40" />
          <span className="h-1.5 flex-1 rounded-full bg-textMuted/25" />
        </span>
      ))}
    </span>
  );
}

function LayoutMini({ modern }: { modern: boolean }) {
  const page = (
    <>
      <span className="h-3 shrink-0 border-b border-borderDark" />
      <span className="flex flex-1 flex-col gap-1.5 p-1.5">
        <span className="h-1.5 w-1/2 rounded-full bg-textMuted/40" />
        <Lines n={4} />
      </span>
    </>
  );
  return (
    <span className={cn("flex h-full w-full bg-sidebarBg", modern && "py-1 pr-1")}>
      <span className={cn("flex w-7 shrink-0 flex-col gap-1.5 px-1.5 pt-2", !modern && "border-r border-borderDark")}>
        <span className="h-1.5 w-3/4 rounded-full bg-textMuted/40" />
        <Lines n={4} />
      </span>
      {modern ? (
        <span className="flex flex-1 flex-col bg-appBg overflow-hidden rounded-[4px] border-[0.5px] border-borderDark shadow-xs">{page}</span>
      ) : (
        <span className="flex flex-1 flex-col bg-appBg">{page}</span>
      )}
    </span>
  );
}

/** Sample card and chart painted in the theme colour. */
function AccentPreview() {
  return (
    <div className="flex w-full items-stretch gap-5 rounded-xl border border-borderDark bg-card p-4 shadow-xs">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-highlight" />
          <span className="text-label font-medium text-textPrimary">Renewal for Heritage</span>
        </div>
        <p className="text-caption leading-5 text-textSecondary">
          Contract <span className="rounded-sm bg-brandSoft px-0.5 text-textPrimary">CT-0042</span> renews in 30 days.{" "}
          <span className="text-brandText underline underline-offset-2">View contract</span>
        </p>
        <div className="mt-auto flex items-center gap-2">
          <span className="flex h-7 items-center rounded-md bg-brand px-2.5 text-caption text-brandFg shadow-xs">Send quote</span>
          <span className="flex h-7 items-center rounded-md border border-borderDark px-2.5 text-caption text-textSecondary">Later</span>
          <span className="ml-auto flex h-4 w-7 items-center rounded-full bg-brand p-0.5">
            <span className="ml-auto size-3 rounded-full bg-white shadow-sm" />
          </span>
        </div>
      </div>
      <div className="flex w-[40%] max-w-[280px] min-w-[148px] shrink-0 flex-col gap-2 rounded-lg bg-panelBg p-3">
        <span className="text-micro text-textMuted uppercase">Collected</span>
        <span className="text-label font-medium text-textPrimary tabular-nums">$84,200</span>
        <div className="mt-auto flex h-14 items-end gap-1">
          {PREVIEW_BARS.map((h, i) => (
            <span
              key={i}
              className="flex-1 rounded-t-[3px] transition-[background-color] duration-300"
              style={{ height: `${h}%`, background: i === 7 ? "var(--series-1)" : "color-mix(in oklab, var(--series-1) 35%, transparent)" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Shell prefs have no motion setting yet, so the page sets html[data-motion] itself and adds the one rule it needs.
function setReduceMotion(on: boolean) {
  const root = document.documentElement;
  if (!document.getElementById("reduce-motion-rule")) {
    const el = document.createElement("style");
    el.id = "reduce-motion-rule";
    el.textContent =
      "html[data-motion=reduce] *,html[data-motion=reduce] :before,html[data-motion=reduce] :after{transition-duration:.01ms!important;animation-duration:.01ms!important}";
    document.head.appendChild(el);
  }
  if (on) root.dataset.motion = "reduce";
  else delete root.dataset.motion;
}

export function PreferencesSettings() {
  const { prefs, setPrefs } = useShell();
  const [reduce, setReduce] = useState(false);
  const [dateFormat, setDateFormat] = useState("mdy-short");

  useEffect(() => {
    setReduce(document.documentElement.dataset.motion === "reduce");
  }, []);

  return (
    <SettingsScreen title="Preferences" intro="How Poneglyph looks and behaves for you on this device.">
      <SettingsSection title="Appearance">
        <SettingRow id="theme" layout="stack" title="Theme" description="System follows your device's light or dark setting.">
          <div role="radiogroup" aria-label="Theme" className="flex flex-wrap gap-3">
            {(["light", "dark", "system"] as Mode[]).map((m) => (
              <Choice
                key={m}
                label={cap(m)}
                selected={prefs.mode === m}
                onClick={() => {
                  if (prefs.mode === m) return;
                  setPrefs({ mode: m });
                  done("Theme updated");
                }}
              >
                <span className="flex h-full w-full">
                  {m !== "dark" && <Mini />}
                  {m !== "light" && <Mini dark />}
                </span>
              </Choice>
            ))}
          </div>
        </SettingRow>

        <SettingRow
          id="theme-colour"
          layout="stack"
          title="Theme colour"
          description="Colours primary buttons, links, selection, highlights and charts. Neutral keeps the classic ink look."
        >
          <div className="flex w-full flex-col gap-5">
            <div role="radiogroup" aria-label="Theme colour" className="flex flex-wrap gap-2">
              {ACCENTS.map((a) => {
                const sel = prefs.accent === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => {
                      if (sel) return;
                      setPrefs({ accent: a.id });
                      done(`${a.label} theme colour`);
                    }}
                    className="group flex w-12 flex-col items-center gap-1"
                  >
                    <span
                      className={cn(
                        "relative flex size-7 items-center justify-center rounded-[6px] transition-[box-shadow,transform] duration-(--motion-base) ease-smooth group-hover:scale-105",
                        sel && "ring-2 ring-offset-2 ring-offset-appBg",
                      )}
                      style={{ "--tw-ring-color": a.color } as React.CSSProperties}
                    >
                      <span className="absolute inset-0 rounded-[6px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" style={{ background: a.color }} />
                      <Check
                        className={cn(
                          "relative size-3.5 transition-[opacity,transform] duration-(--motion-base) ease-smooth",
                          a.id === "neutral" ? "text-appBg" : "text-white",
                          sel ? "scale-100 opacity-100" : "scale-50 opacity-0",
                        )}
                      />
                    </span>
                    <span className={cn("text-caption transition-colors", sel ? "font-medium text-textPrimary" : "text-textMuted group-hover:text-textSecondary")}>{a.label}</span>
                  </button>
                );
              })}
            </div>
            <AccentPreview />
          </div>
        </SettingRow>

        <SettingRow id="font" layout="stack" title="Font" description="The app's main font. Code and IDs keep a mono font so they stand out.">
          <div role="radiogroup" aria-label="Font" className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3">
            {FONTS.map((f) => (
              <PreviewCard
                key={f.id}
                selected={prefs.font === f.id}
                preview="Aa"
                previewStyle={{ fontFamily: f.family, fontSizeAdjust: "none", letterSpacing: "normal" }}
                title={f.label}
                description={f.kind}
                onClick={() => {
                  if (prefs.font === f.id) return;
                  setPrefs({ font: f.id });
                  done(`${f.label} font`);
                }}
              />
            ))}
          </div>
        </SettingRow>

        <SettingRow id="density" layout="stack" title="Density" description="Compact fits more rows on screen by tightening spacing across the app.">
          <div role="radiogroup" aria-label="Density" className="flex flex-wrap gap-3">
            {(["comfortable", "compact"] as Density[]).map((d) => (
              <Choice
                key={d}
                label={cap(d)}
                selected={prefs.density === d}
                onClick={() => {
                  if (prefs.density === d) return;
                  setPrefs({ density: d });
                  done(`${cap(d)} density on`);
                }}
              >
                <DensityMini compact={d === "compact"} />
              </Choice>
            ))}
          </div>
        </SettingRow>

        <SettingRow id="layout" layout="stack" title="Layout style" description="Modern floats the page on a rounded panel beside the sidebar. Phones always use Classic.">
          <div role="radiogroup" aria-label="Layout style" className="flex flex-wrap gap-3">
            {(["modern", "classic"] as Layout[]).map((l) => (
              <Choice
                key={l}
                label={cap(l)}
                selected={prefs.layout === l}
                onClick={() => {
                  if (prefs.layout === l) return;
                  setPrefs({ layout: l });
                  done(`${cap(l)} layout on`);
                }}
              >
                <LayoutMini modern={l === "modern"} />
              </Choice>
            ))}
          </div>
        </SettingRow>

        <SettingRow id="reduce-motion" layout="inline" title="Reduce motion" description="Turns off sliding and fading. Your device's setting is always respected.">
          <Switch
            label="Reduce motion"
            checked={reduce}
            onChange={(v) => {
              setReduce(v);
              setReduceMotion(v);
            }}
          />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Formats">
        <SettingRow
          id="date-format"
          title="Date format"
          description={
            <>
              Today shows as <span className="text-textSecondary">{DATE_FORMATS.find((d) => d.value === dateFormat)?.label}</span>
            </>
          }
        >
          <Select aria-label="Date format" value={dateFormat} onValueChange={setDateFormat} options={DATE_FORMATS} className="sm:w-[220px] [&_svg]:text-textMuted" />
        </SettingRow>
      </SettingsSection>
    </SettingsScreen>
  );
}
