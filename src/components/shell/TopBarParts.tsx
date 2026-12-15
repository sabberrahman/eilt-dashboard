"use client";

// Interactive pieces of the top bar. TopBar itself stays server-safe and renders these.
import { useState } from "react";
import { ChevronDown, CircleQuestionMark, Code, Ellipsis, FileText, Globe, Link, Menu, Search, Settings2, Share, TextAlignStart, Users, X } from "lucide-react";
import NextLink from "next/link";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import { avatarBg } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import { MenuButton, MenuLabel, MenuSeparator, Popover, PopoverContent, PopoverTrigger } from "@/components/overlay/Popover";
import { toast } from "@/components/overlay/Toast";
import { Tooltip } from "@/components/overlay/Tooltip";
import { AGENT_ROLES } from "@/data/agent-chat";
import { useShell } from "./ShellContext";

const PEOPLE = [
  { n: 3, name: "Jane Moore", role: "Owner", sub: "Workspace admin" },
  { n: 8, name: "Veronica Han", role: "Admin", sub: "Sales lead" },
  { n: 12, name: "John Harry", role: "Member", sub: "Account manager" },
  { n: 17, name: "Lily Sinh Katty", role: "Member", sub: "Customer success" },
  { n: 21, name: "James Karen Baker", role: "Member", sub: "Finance" },
];

const QUICK_AGENTS: AgentName[] = ["Rune", "Aether", "Syntax", "Theo", "Clara"];

/** Split button: the left half opens Quick Chat as a popup, the chevron picks the agent. */
export function QuickChat() {
  const { openChat } = useShell();
  return (
    <div className="box-border hidden h-control shrink-0 flex-row items-center rounded-md border border-borderDark bg-appBg shadow-xs sm:flex">
      <button
        type="button"
        onClick={() => openChat()}
        className="flex h-full flex-row items-center gap-1.5 rounded-l-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg"
      >
        <AgentMark className="size-3.5 shrink-0" />
        <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Quick Chat</span>
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Quick Chat options"
          className="flex h-full flex-row items-center rounded-r-md border-l border-borderDark px-1.5 transition-colors outline-none hover:bg-panelBg data-[state=open]:bg-panelBg"
        >
          <ChevronDown className="size-3.5 stroke-2 text-textMuted" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>Quick chat with</DropdownMenuLabel>
          {QUICK_AGENTS.map((a) => (
            <DropdownMenuItem
              key={a}
              icon={<AgentMark agent={a} className="size-5 shrink-0" />}
              description={AGENT_ROLES[a]}
              onSelect={() => openChat(a)}
            >
              {a}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <NextLink href="/settings/ai-agents">
              <Settings2 className="size-4 text-textMuted" />
              Manage agents
            </NextLink>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Stacked avatars of people in the workspace, each with a name and role tooltip. `squeeze` hides it between md and xl (headers with a centre search). */
export function People({ squeeze = false }: { squeeze?: boolean }) {
  return (
    <div className={`hidden shrink-0 flex-row items-center px-1 sm:flex ${squeeze ? "md:hidden xl:flex" : ""}`} aria-label="People viewing">
      {PEOPLE.map((p, i) => (
        <Tooltip key={p.n} content={p.name} sub={`${p.role} · ${p.sub}`}>
          <span
            tabIndex={0}
            aria-label={`${p.name}, ${p.role}`}
            className={`relative size-4.5 shrink-0 rounded-full border-[1.5px] border-appBg outline-none focus-visible:ring-2 focus-visible:ring-textMuted/40 ${i ? "-ml-1.5" : ""}`}
            style={{ ...avatarBg(p.n), zIndex: 10 - i }}
          />
        </Tooltip>
      ))}
    </div>
  );
}

export function HelpButton() {
  const { setHelpOpen, helpOpen } = useShell();
  return (
    <button
      type="button"
      aria-label="Help"
      aria-expanded={helpOpen}
      onClick={() => setHelpOpen(!helpOpen)}
      className="hidden size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg md:flex"
    >
      <CircleQuestionMark className="size-4 shrink-0 text-textMuted" />
    </button>
  );
}

const SHARE_PEOPLE = [
  { n: 3, name: "Jane Moore", sub: "Workspace admin" },
  { n: 12, name: "John Harry", sub: "Account manager" },
  { n: 17, name: "Lily Sinh Katty", sub: "Customer success" },
];

/** "Share" header button with the share-as-link and export popover. */
export function ShareButton({ title = "Share chat", sub = "Send a link or export the conversation." }: { title?: string; sub?: string }) {
  const [mode, setMode] = useState<"people" | "anyone">("people");
  const [invited, setInvited] = useState([{ n: 8, name: "Veronica Han" }]);
  const [q, setQ] = useState("");
  const pick = SHARE_PEOPLE.filter((p) => !invited.some((i) => i.n === p.n) && p.name.toLowerCase().includes(q.toLowerCase()));
  const row = "flex h-8 w-full flex-row items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-panelBg";
  return (
    <Popover>
      <PopoverTrigger className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2 pl-1.5 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg sm:flex">
        <Share className="size-4 shrink-0 text-textMuted" />
        <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Share</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-80 max-w-[calc(100vw-16px)] flex-col items-stretch gap-0.5">
        <div className="flex w-full shrink-0 flex-col gap-0.5 px-2.5 py-2">
          <span className="text-label leading-5 font-medium text-textPrimary">{title}</span>
          <span className="text-caption leading-4 text-textMuted">{sub}</span>
        </div>
        <MenuLabel plain>Share as link:</MenuLabel>
        <MenuButton selected={mode === "people"} description="Only people you invite can open it" icon={<Users />} closeOnSelect={false} onClick={() => setMode("people")}>
          Specific people
        </MenuButton>
        <MenuButton selected={mode === "anyone"} description="Public, no sign-in needed" icon={<Globe />} closeOnSelect={false} onClick={() => setMode("anyone")}>
          Anyone with the link
        </MenuButton>
        {mode === "people" && (
          <div className="flex w-full animate-fade-in flex-col gap-2 px-2 pt-1 pb-2">
            <div className="flex min-h-8.5 w-full flex-row flex-wrap items-center gap-1.5 rounded-md border border-borderDark p-1.5">
              {invited.map((p) => (
                <span key={p.n} className="flex h-5.5 flex-row items-center gap-1.5 rounded-full bg-panelBg px-1">
                  <span className="size-3.5 shrink-0 rounded-full" style={avatarBg(p.n)} />
                  <span className="text-caption leading-none text-textPrimary">{p.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => setInvited((l) => l.filter((x) => x.n !== p.n))}
                    className="flex size-4 items-center justify-center rounded-full hover:bg-kbdBg"
                  >
                    <X className="size-3 text-textMuted" />
                  </button>
                </span>
              ))}
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                autoComplete="off"
                placeholder="Add more..."
                className="min-w-[80px] grow bg-transparent px-1 text-caption leading-5 text-textPrimary outline-none placeholder:text-textMuted"
              />
            </div>
            {pick.length > 0 && (
              <div className="flex w-full flex-col gap-0.5">
                {pick.map((p) => (
                  <button
                    key={p.n}
                    type="button"
                    onClick={() => {
                      setInvited((l) => [...l, { n: p.n, name: p.name }]);
                      setQ("");
                    }}
                    className="flex w-full flex-row items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-panelBg"
                  >
                    <span className="size-4 shrink-0 rounded-full" style={avatarBg(p.n)} />
                    <span className="text-caption leading-5 text-textPrimary">{p.name}</span>
                    <span className="ml-auto text-caption leading-4 text-textMuted">{p.sub}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="mt-2 flex w-full flex-row items-center gap-2 px-2 pb-2">
          <div className="flex h-8 min-w-0 grow flex-row items-center gap-2 rounded-md bg-panelBg px-2">
            <Link className="size-3.5 shrink-0 text-textMuted" />
            <span className="truncate text-caption leading-4 text-textSecondary">https://app.locally.inc/share/chat-8f3k2q</span>
          </div>
          <button
            type="button"
            onClick={() => toast({ icon: <Link />, message: mode === "people" ? "Link copied and invites sent" : "Link copied" })}
            className="box-border flex h-8 shrink-0 flex-row items-center rounded-md bg-brand px-3 shadow-xs transition-opacity hover:opacity-90"
          >
            <span className="text-caption leading-none text-brandFg">{mode === "people" ? "Copy & invite" : "Copy link"}</span>
          </button>
        </div>
        <MenuSeparator />
        <MenuLabel plain>Export as:</MenuLabel>
        {[
          { icon: FileText, label: "PDF", ext: ".pdf" },
          { icon: Code, label: "HTML", ext: ".html" },
          { icon: TextAlignStart, label: "Markdown", ext: ".md" },
        ].map((x) => (
          <button key={x.ext} type="button" onClick={() => toast({ icon: <x.icon />, message: `Exported as ${x.label}` })} className={row}>
            <x.icon className="size-4 shrink-0 text-textMuted" />
            <span className="grow text-label leading-5 text-textPrimary">{x.label}</span>
            <span className="text-caption leading-4 text-textMuted">{x.ext}</span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

const mBtn = "flex size-9 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg";

/** Phones: hamburger before the breadcrumb. */
export function MobileMenuButton() {
  const { setNavOpen } = useShell();
  return (
    <button type="button" aria-label="Open menu" onClick={() => setNavOpen(true)} className={`-ml-0.5 ${mBtn} md:hidden`}>
      <Menu className="size-5 text-textPrimary" />
    </button>
  );
}

/** Phones: Search, Quick Chat and a More menu (page items, then Help). */
export function MobileActions({ menu }: { menu?: React.ReactNode }) {
  const { setPaletteOpen, openChat, setHelpOpen } = useShell();
  return (
    <>
      <button type="button" aria-label="Search" title="Search" onClick={() => setPaletteOpen(true)} className={`${mBtn} sm:hidden`}>
        <Search className="size-4 text-textSecondary" />
      </button>
      <button type="button" aria-label="Quick Chat" title="Quick Chat" onClick={() => openChat()} className={`${mBtn} sm:hidden`}>
        <AgentMark className="size-4 shrink-0" />
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="More actions" className={`${mBtn} outline-none md:hidden`}>
          <Ellipsis className="size-5 stroke-2 text-textSecondary" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {menu}
          {menu && <DropdownMenuSeparator />}
          <DropdownMenuItem icon={<CircleQuestionMark />} onSelect={() => setHelpOpen(true)}>
            Help
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
