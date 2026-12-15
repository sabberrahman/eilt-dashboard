// Appearance preferences: stored in localStorage, applied as attributes on <html>.

export type Mode = "light" | "dark" | "system";
export type Accent = "neutral" | "blue" | "violet" | "rose" | "orange" | "green" | "teal";
export type Font = "inter" | "geist" | "geist-mono" | "jetbrains-mono" | "source-serif" | "literata";
export type Density = "comfortable" | "compact";
export type Layout = "modern" | "classic";

export type Prefs = {
  mode: Mode;
  accent: Accent;
  font: Font;
  density: Density;
  layout: Layout;
  sidebarCollapsed: boolean;
  sidebarWidth: number;
};

export const PREFS_KEY = "poneglyph:preferences";
export const DEFAULT_PREFS: Prefs = {
  mode: "light",
  accent: "neutral",
  font: "inter",
  density: "comfortable",
  layout: "modern",
  sidebarCollapsed: false,
  sidebarWidth: 196,
};

export function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writePrefs(p: Prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {}
}

export function isDark(mode: Mode) {
  return mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
}

/** Put the preferences on <html>. `fade` cross-fades colours for 0.4s. */
export function applyPrefs(p: Prefs, fade = false) {
  const h = document.documentElement;
  const dark = isDark(p.mode);
  const flip = h.classList.contains("dark") !== dark;
  if (fade && flip) {
    h.classList.add("theme-fading");
    window.setTimeout(() => h.classList.remove("theme-fading"), 450);
  }
  h.classList.toggle("dark", dark);
  h.style.colorScheme = dark ? "dark" : "light";
  h.dataset.accent = p.accent;
  h.dataset.font = p.font;
  h.dataset.density = p.density;
  h.dataset.layout = p.layout;
  h.style.setProperty("--sidebar-menu-w", `${Math.max(180, p.sidebarWidth - 4)}px`);
}

/** Inline script for <head>: applies saved prefs before first paint (no flash). */
export const PREFS_SCRIPT = `(function(){try{var d=${JSON.stringify(DEFAULT_PREFS)};var s=localStorage.getItem(${JSON.stringify(PREFS_KEY)});var p=s?Object.assign(d,JSON.parse(s)):d;var h=document.documentElement;var dk=p.mode==="dark"||(p.mode==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);if(dk)h.classList.add("dark");h.style.colorScheme=dk?"dark":"light";h.dataset.accent=p.accent;h.dataset.font=p.font;h.dataset.density=p.density;h.dataset.layout=p.layout;h.style.setProperty("--sidebar-menu-w",Math.max(180,p.sidebarWidth-4)+"px");}catch(e){}})();`;
