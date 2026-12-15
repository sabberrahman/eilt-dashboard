"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AgentName } from "@/components/marks/AgentMark";
import type { Turn } from "./chat/ChatThread";
import type { ChatReplay } from "@/data/agent-chat";
import { CommandPalette } from "@/components/overlay/CommandPalette";
import { Toaster } from "@/components/overlay/Toast";
import { TooltipProvider } from "@/components/overlay/Tooltip";
import { applyPrefs, DEFAULT_PREFS, readPrefs, writePrefs, type Prefs } from "./prefs";

export type ChatMode = "popup" | "drawer" | "full" | "min";
export type QuickChatState = {
  open: boolean;
  agent: AgentName;
  mode: ChatMode;
  title?: string;
  /** A conversation handed to the panel: turns from the Agents page (Switch layout), a saved chat, a prompt to ask, or nothing (new chat). */
  handoff?: ChatHandoff;
};
/** What the drawer opens with: saved turns, the quarterly preset, a prompt to send, or a saved conversation to replay. */
export type ChatHandoff = { key: number; turns?: Turn[]; preset?: "quarterly"; prompt?: string; replay?: ChatReplay };
type OpenOpts = { mode?: ChatMode; title?: string; handoff?: Omit<ChatHandoff, "key"> };

type Shell = {
  prefs: Prefs;
  setPrefs: (patch: Partial<Prefs>) => void;
  resetPrefs: () => void;
  paletteOpen: boolean;
  setPaletteOpen: (o: boolean) => void;
  themesOpen: boolean;
  setThemesOpen: (o: boolean) => void;
  helpOpen: boolean;
  setHelpOpen: (o: boolean) => void;
  navOpen: boolean;
  setNavOpen: (o: boolean) => void;
  chat: QuickChatState;
  openChat: (agent?: AgentName, opts?: OpenOpts) => void;
  setChat: (patch: Partial<QuickChatState>) => void;
};

const Ctx = createContext<Shell | null>(null);

export function useShell() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useShell outside ShellProvider");
  return s;
}

/** G then <letter> shortcuts, as the reference's nav tooltips list them. */
const G_KEYS: Record<string, string> = {
  h: "/home", i: "/inbox", l: "/emails", e: "/meetings", t: "/tasks", n: "/notes", v: "/whiteboards",
  p: "/leads", c: "/customers", q: "/quotes", o: "/contracts", r: "/network", s: "/helpdesk", d: "/documents", w: "/workflows",
  f: "/invoices", b: "/balances", x: "/transactions", a: "/apps",
};
export const G_SHORTCUTS = Object.fromEntries(Object.entries(G_KEYS).map(([k, href]) => [href, k.toUpperCase()]));

export function ShellProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [prefs, setPrefsState] = useState<Prefs>(DEFAULT_PREFS);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [themesOpen, setThemesOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [chat, setChatState] = useState<QuickChatState>({ open: false, agent: "Rune", mode: "popup" });

  useEffect(() => setPrefsState(readPrefs()), []);

  const setPrefs = useCallback((patch: Partial<Prefs>) => {
    setPrefsState((p) => {
      const next = { ...p, ...patch };
      writePrefs(next);
      applyPrefs(next, "mode" in patch);
      return next;
    });
  }, []);
  const resetPrefs = useCallback(() => {
    setPrefsState((p) => {
      const next = { ...DEFAULT_PREFS, sidebarCollapsed: p.sidebarCollapsed, sidebarWidth: p.sidebarWidth };
      writePrefs(next);
      applyPrefs(next, true);
      return next;
    });
  }, []);

  // Follow the OS while in System mode.
  useEffect(() => {
    if (prefs.mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => applyPrefs(prefs, true);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [prefs]);

  // Every open starts a conversation: the one handed over, or a new chat (as the header button does).
  const openChat = useCallback((agent?: AgentName, opts?: OpenOpts) => {
    setChatState((c) => ({
      open: true,
      agent: agent ?? c.agent,
      mode: opts?.mode ?? "popup",
      title: opts?.title,
      handoff: { ...(opts?.handoff ?? {}), key: (c.handoff?.key ?? 0) + 1 },
    }));
  }, []);
  const setChat = useCallback((patch: Partial<QuickChatState>) => setChatState((c) => ({ ...c, ...patch })), []);

  // Global keys: ⌘K palette, ⌘Y agents, G then a letter to jump.
  useEffect(() => {
    let g = 0;
    const typing = (t: EventTarget | null) =>
      t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        return;
      }
      if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "y") {
        e.preventDefault();
        router.push("/");
        return;
      }
      if (mod || e.altKey || typing(e.target)) return;
      if (e.key.toLowerCase() === "g") {
        g = Date.now();
        return;
      }
      if (g && Date.now() - g < 1200) {
        const href = G_KEYS[e.key.toLowerCase()];
        g = 0;
        if (href) {
          e.preventDefault();
          router.push(href);
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);

  const value = useMemo(
    () => ({
      prefs,
      setPrefs,
      resetPrefs,
      paletteOpen,
      setPaletteOpen,
      themesOpen,
      setThemesOpen,
      helpOpen,
      setHelpOpen,
      navOpen,
      setNavOpen,
      chat,
      openChat,
      setChat,
    }),
    [prefs, setPrefs, resetPrefs, paletteOpen, themesOpen, helpOpen, navOpen, chat, openChat, setChat],
  );

  return (
    <Ctx.Provider value={value}>
      <TooltipProvider>
        {children}
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        <Toaster />
      </TooltipProvider>
    </Ctx.Provider>
  );
}
