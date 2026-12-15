"use client";

import { Check } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from "@/components/overlay/Dialog";
import { DEFAULT_PREFS, type Accent, type Density, type Font, type Layout, type Mode } from "./prefs";
import { useShell } from "./ShellContext";

const CARD = "flex h-[76px] w-[120px] overflow-hidden rounded-lg border-2 transition-[border-color,box-shadow] duration-(--motion-base)";
const on = "border-brand shadow-sm";
const off = "border-borderDark group-hover:border-textMuted/50";

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="flex items-baseline gap-2 text-label leading-5 font-medium text-textPrimary">
        {title}
        {note && <span className="font-normal text-textMuted">{note}</span>}
      </h3>
      {children}
    </section>
  );
}

function Choice({ label, selected, onClick, children }: { label: string; selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={onClick} className="group flex flex-col items-center gap-1.5">
      <span className={cn(CARD, selected ? on : off)}>{children}</span>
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
        <span className="flex flex-1 flex-col overflow-hidden rounded-[4px] border-[0.5px] border-borderDark bg-appBg shadow-xs">{page}</span>
      ) : (
        <span className="flex flex-1 flex-col bg-appBg">{page}</span>
      )}
    </span>
  );
}

const ACCENTS: { id: Accent; label: string; color: string }[] = [
  { id: "neutral", label: "Neutral", color: "var(--ac-text-primary)" },
  { id: "blue", label: "Blue", color: "#2563eb" },
  { id: "violet", label: "Violet", color: "#7c3aed" },
  { id: "rose", label: "Rose", color: "#e11d48" },
  { id: "orange", label: "Orange", color: "#ea580c" },
  { id: "green", label: "Green", color: "#16a34a" },
  { id: "teal", label: "Teal", color: "#0d9488" },
];

const FONTS: { id: Font; label: string; kind: string; family: string }[] = [
  { id: "inter", label: "Inter", kind: "Sans serif", family: "var(--font-inter-family)" },
  { id: "geist", label: "Geist", kind: "Sans serif", family: "var(--font-geist-family)" },
  { id: "geist-mono", label: "Geist Mono", kind: "Mono", family: "var(--font-geist-mono-family)" },
  { id: "jetbrains-mono", label: "JetBrains Mono", kind: "Mono", family: "var(--font-jetbrains-mono-family)" },
  { id: "source-serif", label: "Source Serif 4", kind: "Serif", family: "var(--font-source-serif-family)" },
  { id: "literata", label: "Literata", kind: "Serif", family: "var(--font-literata-family)" },
];

/** Sidebar → Themes. Every change applies at once and is saved. */
export function ThemesDialog() {
  const { themesOpen, setThemesOpen, prefs, setPrefs, resetPrefs } = useShell();
  const isDefault = (["mode", "accent", "font", "density", "layout"] as const).every((k) => prefs[k] === DEFAULT_PREFS[k]);

  return (
    <Dialog open={themesOpen} onOpenChange={setThemesOpen}>
      <DialogContent size="sm">
        <DialogHeader title="Themes" description="Changes apply straight away." />
        <DialogBody>
          <Section title="Appearance">
            <div role="radiogroup" aria-label="Appearance" className="flex flex-wrap gap-3">
              {(["light", "dark", "system"] as Mode[]).map((m) => (
                <Choice key={m} label={m[0].toUpperCase() + m.slice(1)} selected={prefs.mode === m} onClick={() => setPrefs({ mode: m })}>
                  <span className="flex h-full w-full">
                    {m !== "dark" && <Mini />}
                    {m !== "light" && <Mini dark />}
                  </span>
                </Choice>
              ))}
            </div>
          </Section>

          <Section title="Theme colour">
            <div className="flex w-full flex-col gap-5">
              <div role="radiogroup" aria-label="Theme colour" className="flex flex-wrap gap-2">
                {ACCENTS.map((a) => {
                  const sel = prefs.accent === a.id;
                  return (
                    <button key={a.id} type="button" role="radio" aria-checked={sel} onClick={() => setPrefs({ accent: a.id })} className="group flex w-12 flex-col items-center gap-1">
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
                      <span className={cn("text-caption transition-colors", sel ? "font-medium text-textPrimary" : "text-textMuted group-hover:text-textSecondary")}>
                        {a.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Section>

          <Section title="Density">
            <div role="radiogroup" aria-label="Density" className="flex flex-wrap gap-3">
              {(["comfortable", "compact"] as Density[]).map((d) => (
                <Choice key={d} label={d[0].toUpperCase() + d.slice(1)} selected={prefs.density === d} onClick={() => setPrefs({ density: d })}>
                  <span className={cn("flex h-full w-full flex-col justify-center bg-card px-2", d === "compact" ? "gap-1" : "gap-2")}>
                    {Array.from({ length: d === "compact" ? 5 : 3 }, (_, i) => (
                      <span key={i} className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full bg-textMuted/40" />
                        <span className="h-1.5 flex-1 rounded-full bg-textMuted/25" />
                      </span>
                    ))}
                  </span>
                </Choice>
              ))}
            </div>
          </Section>

          <Section title="Layout style" note="Phones always use Classic.">
            <div role="radiogroup" aria-label="Layout style" className="flex flex-wrap gap-3">
              {(["modern", "classic"] as Layout[]).map((l) => (
                <Choice key={l} label={l[0].toUpperCase() + l.slice(1)} selected={prefs.layout === l} onClick={() => setPrefs({ layout: l })}>
                  <LayoutMini modern={l === "modern"} />
                </Choice>
              ))}
            </div>
          </Section>

          <Section title="Font">
            <div role="radiogroup" aria-label="Font" className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3">
              {FONTS.map((f) => {
                const sel = prefs.font === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    onClick={() => setPrefs({ font: f.id })}
                    className={cn(
                      "flex min-w-0 flex-col items-start gap-2 rounded-lg border-2 bg-appBg px-3 pt-2.5 pb-2 text-left transition-[border-color,box-shadow] duration-(--motion-base)",
                      sel ? "border-brand shadow-sm" : "border-borderDark hover:border-textMuted/50",
                    )}
                  >
                    <span aria-hidden className="text-display-sm leading-none text-textPrimary" style={{ fontFamily: f.family, fontSizeAdjust: "none", letterSpacing: "normal" }}>
                      Aa
                    </span>
                    <span className="flex w-full min-w-0 flex-col">
                      <span className={cn("truncate text-label leading-5", sel ? "font-medium text-textPrimary" : "text-textSecondary")}>{f.label}</span>
                      <span className="truncate text-caption text-textMuted">{f.kind}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Section>
        </DialogBody>
        <DialogFooter>
          <button
            type="button"
            disabled={isDefault}
            onClick={resetPrefs}
            className="h-button rounded-md px-2 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary disabled:pointer-events-none disabled:opacity-40"
          >
            Reset to defaults
          </button>
          <button
            type="button"
            onClick={() => setThemesOpen(false)}
            className="flex h-button items-center rounded-md bg-brand px-3 text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90"
          >
            Done
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
