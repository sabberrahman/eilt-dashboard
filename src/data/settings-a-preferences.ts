// Preferences sample data: the same choices as the Themes dialog, plus date formats.
import type { Accent, Font } from "@/components/shell/prefs";

export const ACCENTS: { id: Accent; label: string; color: string }[] = [
  { id: "neutral", label: "Neutral", color: "var(--ac-text-primary)" },
  { id: "blue", label: "Blue", color: "#2563eb" },
  { id: "violet", label: "Violet", color: "#7c3aed" },
  { id: "rose", label: "Rose", color: "#e11d48" },
  { id: "orange", label: "Orange", color: "#ea580c" },
  { id: "green", label: "Green", color: "#16a34a" },
  { id: "teal", label: "Teal", color: "#0d9488" },
];

export const FONTS: { id: Font; label: string; kind: string; family: string }[] = [
  { id: "inter", label: "Inter", kind: "Sans serif", family: "var(--font-inter-family)" },
  { id: "geist", label: "Geist", kind: "Sans serif", family: "var(--font-geist-family)" },
  { id: "geist-mono", label: "Geist Mono", kind: "Mono", family: "var(--font-geist-mono-family)" },
  { id: "jetbrains-mono", label: "JetBrains Mono", kind: "Mono", family: "var(--font-jetbrains-mono-family)" },
  { id: "source-serif", label: "Source Serif 4", kind: "Serif", family: "var(--font-source-serif-family)" },
  { id: "literata", label: "Literata", kind: "Serif", family: "var(--font-literata-family)" },
];

/** "Today" in the sample data is 27 Oct 2026. */
export const DATE_FORMATS = [
  { value: "mdy-short", label: "Oct 27, 2026" },
  { value: "dmy-short", label: "27 Oct 2026" },
  { value: "iso", label: "2026-10-27" },
  { value: "mdy-numeric", label: "10/27/2026" },
];

/** Bar heights (%) of the "Collected" sample chart in the theme colour preview. */
export const PREVIEW_BARS = [38, 62, 48, 80, 56, 72, 64, 92, 70];
