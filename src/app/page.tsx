"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AppWindow, Bot, Check, CirclePlus, Ellipsis, FastForward, Gauge, Link2, Mail, Maximize2, MessageCircleText,
  MessageSquare, MessageSquarePlus, PenLine, Plus, Power, RefreshCw, Search, Settings2, Star, Trash2,
} from "lucide-react";
import { TopBar, MemoryShare } from "@/components/shell/TopBar";
import { useShell } from "@/components/shell/ShellContext";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import { HeroMark } from "@/components/marks/HeroMark";
import { ChatThread, useAgentChat } from "@/components/shell/chat/ChatThread";
import { ChatComposer } from "@/components/shell/chat/ChatComposer";
import { AgentSettingsDrawer } from "@/components/shell/chat/AgentSettingsDrawer";
import { AddAgentDialog } from "@/components/shell/chat/AddAgentDialog";
import { ComposeDialog, type ComposeSeed } from "@/components/emails/ComposeDialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, toast,
} from "@/components/overlay";
import { FOLLOW_UPS, HOME_EXAMPLES, titleFor, type ChatCard } from "@/data/agent-chat";
import { CHAT_LAYOUTS } from "@/components/shell/chat/QuickChatPanel";
import { APPS, type AppItem } from "@/data/apps";
import { AppDetails } from "@/components/apps/AppDetails";
import { AppLogo } from "@/components/apps/AppLogo";
import { ConnectWizard, type WizardStart } from "@/components/apps/ConnectWizard";
import { agentsFor, useAppsState } from "@/components/apps/store";

const AGENTS: AgentName[] = ["Rune", "Aether", "Syntax", "Theo", "Clara"];

const CHIPS = [
  { icon: MessageSquare, label: "Message someone" },
  { icon: FastForward, label: "Summarise contract" },
  { icon: Mail, label: "Email customer" },
  { icon: CirclePlus, label: "Add note" },
];

const CHATS: { agents: AgentName[]; text: string; vis?: string }[] = [
  { agents: ["Rune"], text: "Generate a quarterly sales report for Acme Corp" },
  { agents: ["Rune", "Theo"], text: "Analyze customer feedback trends for Q2" },
  { agents: ["Rune", "Aether", "Syntax", "Theo", "Clara"], text: "Create follow up reminders for overdue invoices", vis: "sm:hidden lg:flex" },
  { agents: ["Rune", "Aether", "Clara"], text: "Identify top 5 leads from last month’s campaign", vis: "sm:hidden lg:flex" },
  { agents: ["Rune", "Theo"], text: "Prepare weekly sync agenda for the Design team", vis: "hidden 3xl:flex" },
];

const SUGGESTED: { id: string; tag?: string; text: string; vis?: string }[] = [
  { id: "stripe", tag: "Essential", text: "Manage your payments seamlessly with Stripe MCP. This platform allows you to handle transactions, track revenue, and analyse payouts." },
  { id: "slack", text: "Connect with your team effortlessly using Slack. This messaging app enables real time communication, file sharing, and collaboration." },
  { id: "gcal", text: "Organize your schedule efficiently with Google Calendar. Sync your events, set reminders, and share your calendar with others.", vis: "sm:hidden lg:flex" },
  { id: "notion", tag: "Workspace", text: "Connect Notion to organize your documents, projects, and notes alongside your CRM agents.", vis: "hidden 3xl:flex" },
  { id: "excel", tag: "Essential", text: "Create and analyze spreadsheets with Microsoft Excel. Utilize powerful formulas, pivot tables, and data visualization tools.", vis: "sm:hidden lg:flex" },
];

const cardCls =
  "box-border flex w-[78%] max-w-[300px] shrink-0 snap-start cursor-pointer flex-col gap-3 rounded-lg border border-borderDark bg-card p-3 text-left shadow-xs transition-[box-shadow,border-color] hover:border-textMuted/40 hover:shadow-sm sm:w-full sm:max-w-none";
const barBtn = "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2 pl-1.5 transition-colors hover:bg-panelBg";
const iconBtn =
  "flex size-control shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg";

function SectionHead({ title, first, second }: { title: string; first: React.ReactNode; second: React.ReactNode }) {
  return (
    <div className="flex w-full flex-row flex-wrap items-center gap-1 sm:flex-nowrap">
      <h2 className="grow pl-0.5 text-label leading-5 font-normal text-textPrimary">{title}</h2>
      {first}
      <div className="h-4 w-hairline shrink-0 bg-borderDark" />
      {second}
    </div>
  );
}

function GhostButton({ icon: Icon, label, hideLabel, onClick }: { icon: typeof Plus; label: string; hideLabel?: boolean; onClick?: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-panelBg">
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className={`text-label leading-5 text-textSecondary ${hideLabel ? "hidden sm:inline" : ""}`}>{label}</span>
    </button>
  );
}

function MoreMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="More options" title="More" className={iconBtn}>
        <Ellipsis className="size-4 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem icon={<Bot />} asChild>
          <Link href="/settings/ai-agents">
            <Bot />
            Manage agents
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem icon={<Gauge />} asChild>
          <Link href="/settings/ai-usage">
            <Gauge />
            AI usage
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function AgentsPage() {
  const { openChat } = useShell();
  const router = useRouter();
  const [agent, setAgent] = useState<AgentName>("Rune");
  const [text, setText] = useState("");
  const chat = useAgentChat();
  const [title, setTitle] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [fav, setFav] = useState(false);
  const [compose, setCompose] = useState<ComposeSeed | null>(null);
  const [settings, setSettings] = useState(false);
  const [adding, setAdding] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const asked = useRef(false);
  // Suggested applications open the App Library's details drawer in place, as in the reference.
  const apps = useAppsState();
  const [detail, setDetail] = useState<AppItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [wizard, setWizard] = useState<{ app: AppItem; start: WizardStart; run: number } | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const connect = (app: AppItem, start: WizardStart = 1) => {
    setWizard((w) => ({ app, start, run: (w?.run ?? 0) + 1 }));
    setWizardOpen(true);
  };
  const inChat = chat.turns.length > 0;

  const send = (t: string) => {
    if (!inChat) {
      setTitle(titleFor(t));
      setFav(false);
    }
    chat.send(t, agent);
  };
  const startOver = () => {
    chat.reset();
    setText("");
    setRenaming(false);
  };

  // ⌘K "Ask Rune: …" lands here as ?ask= and sends; other pages link here with ?prompt=, which only fills the composer.
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("ask");
    const prompt = params.get("prompt");
    if (q) {
      window.history.replaceState(null, "", "/");
      setTitle(titleFor(q));
      chat.send(q, "Rune");
    } else if (prompt) {
      // Prefill only, never send; the address goes back to / and the box takes focus, as in the reference.
      window.history.replaceState(null, "", "/");
      setText(prompt);
      setPrefilled(true);
    }
  }, [chat]);

  const openDraft = (c: Extract<ChatCard, { kind: "draft" }>) =>
    setCompose({ to: [{ name: c.to, email: c.email, avatar: c.avatar }], subject: c.subject, body: c.body, company: c.company });

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <>
      <TopBar icon={<AgentMark agent={agent} />} trail={["Agent"]} title={inChat ? agent : `Ask ${agent}`} actions={<MemoryShare />} />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="z-40 box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between border-b border-borderDark bg-appBg px-2">
          {inChat ? (
            <div key="chat" className="flex min-w-0 grow animate-fade-in flex-row items-center gap-1 pl-1.5">
              <MessageCircleText className="size-4 shrink-0 text-textMuted" />
              {renaming ? (
                <input
                  autoFocus
                  aria-label="Chat name"
                  defaultValue={title}
                  onFocus={(e) => e.currentTarget.select()}
                  onBlur={(e) => {
                    setTitle(e.currentTarget.value.trim() || title);
                    setRenaming(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                    if (e.key === "Escape") setRenaming(false);
                  }}
                  className="ml-1 h-control w-72 max-w-full min-w-0 rounded-md border border-borderDark bg-appBg px-2 text-label font-medium text-textPrimary outline-none focus:border-textMuted"
                />
              ) : (
                <button
                  type="button"
                  title="Rename chat"
                  onClick={() => setRenaming(true)}
                  className="ml-0.5 h-control max-w-[420px] min-w-0 truncate rounded-md px-1.5 text-label font-medium text-textPrimary transition-colors hover:bg-panelBg"
                >
                  {title}
                </button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger aria-label="Chat options" className={iconBtn}>
                  <Ellipsis className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem icon={<PenLine />} onSelect={() => setRenaming(true)}>
                    Rename chat
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    icon={<Link2 />}
                    onSelect={() => {
                      navigator.clipboard?.writeText(window.location.href).catch(() => {});
                      toast({ icon: <Link2 />, message: "Link copied" });
                    }}
                  >
                    Copy link
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem icon={<Trash2 />} destructive onSelect={startOver}>
                    Delete chat
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <button
                type="button"
                aria-pressed={fav}
                aria-label={fav ? "Remove from favorites" : "Add to favorites"}
                title={fav ? "Remove from favorites" : "Add to favorites"}
                onClick={() => setFav(!fav)}
                className="flex size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg"
              >
                <Star className={`size-4 transition-colors ${fav ? "fill-amber-400 text-amber-400" : "text-textMuted"}`} />
              </button>
            </div>
          ) : (
            <div role="tablist" aria-label="Agents" className="flex min-w-0 grow flex-row items-center gap-1 overflow-x-auto py-1">
              {AGENTS.map((a) => {
                const tab = (
                  <button
                    key={a}
                    type="button"
                    role="tab"
                    aria-selected={a === agent}
                    onClick={a === agent ? undefined : () => setAgent(a)}
                    className={`flex h-control shrink-0 flex-row items-center gap-2 rounded-md py-1 pr-2.5 pl-2 transition-colors data-[state=open]:bg-panelBg ${
                      a === agent ? "bg-panelBg" : "hover:bg-panelBg"
                    }`}
                  >
                    <AgentMark agent={a} />
                    <span className={`text-label leading-5 whitespace-nowrap ${a === agent ? "font-medium text-textPrimary" : "text-textSecondary"}`}>{a}</span>
                  </button>
                );
                if (a !== agent) return tab;
                // The active tab opens the agent's menu, as in the reference.
                return (
                  <DropdownMenu key={a}>
                    <DropdownMenuTrigger asChild>{tab}</DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-56">
                      <DropdownMenuItem icon={<MessageSquarePlus />} onSelect={startOver}>
                        New chat with {a}
                      </DropdownMenuItem>
                      <DropdownMenuItem icon={<Settings2 />} onSelect={() => setSettings(true)}>
                        Agent settings
                      </DropdownMenuItem>
                      <DropdownMenuItem icon={<Bot />} asChild>
                        <Link href="/settings/ai-agents">
                          <Bot />
                          Manage agents
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem icon={<Power />} onSelect={() => toast({ icon: <Power />, message: `${a} turned off` })}>
                        Turn off
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })}
              <div className="mx-1.5 hidden h-4 w-hairline shrink-0 bg-borderDark sm:block" />
              <button type="button" onClick={() => setAdding(true)} className={barBtn}>
                <Plus className="size-4 shrink-0 text-textMuted" />
                <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Add Agent</span>
              </button>
            </div>
          )}
          <div className="ml-4 hidden shrink-0 flex-row items-center justify-end gap-1 md:flex">
            <button type="button" onClick={startOver} className={barBtn}>
              <RefreshCw className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Start from scratch</span>
            </button>
            {inChat && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Switch layout"
                  title="Switch layout"
                  className="flex size-control-lg items-center justify-center rounded-md transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
                >
                  <AppWindow className="size-4 text-textSecondary" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="!text-caption !font-normal !leading-[18px]">Switch layout</DropdownMenuLabel>
                  {CHAT_LAYOUTS.map((l) => (
                    <DropdownMenuItem
                      key={l.mode}
                      icon={<l.icon />}
                      onSelect={() => {
                        if (l.mode === "full") return;
                        openChat(agent, { mode: l.mode, title, handoff: { turns: chat.turns } });
                        startOver();
                      }}
                    >
                      <span className="min-w-0 flex-1 truncate">{l.label}</span>
                      {l.mode === "full" && <Check className="size-4 text-textPrimary" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <button type="button" onClick={() => setSettings(true)} className={barBtn}>
              <Settings2 className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Settings</span>
            </button>
            <div className="mx-1 h-4 w-hairline shrink-0 bg-borderDark" />
            <MoreMenu />
          </div>
        </div>

        {inChat ? (
          <div key="thread" className="flex h-full w-full flex-1 animate-fade-in flex-col overflow-hidden bg-appBg">
            <ChatThread turns={chat.turns} onRegenerate={chat.regenerate} onOpenDraft={openDraft} onChoice={send} />
            <div className="relative flex w-full shrink-0 flex-col items-center gap-2.5 bg-appBg p-4">
              <ChatComposer variant="dock" value={text} onChange={setText} onSend={send} examples={FOLLOW_UPS} disabled={chat.busy} focusOnFill />
            </div>
          </div>
        ) : (
          <div key="home" className="flex min-h-0 w-full flex-1 animate-fade-in flex-col overflow-y-auto">
            <div className="flex min-h-full w-full flex-col justify-between gap-12 px-4 pt-8 pb-6 md:gap-16 md:px-8.5 md:pt-[68px]">
              <div className="mx-auto flex w-full max-w-[672px] flex-col items-center gap-9">
                <div className="flex w-full flex-col items-center gap-3">
                  <span className="mb-3 flex animate-[nw-pop_500ms_var(--ease-smooth)_both] md:mb-5">
                    <HeroMark className="size-9 shrink-0 animate-[nw-spin_24s_linear_infinite] motion-reduce:animate-none md:size-11" />
                  </span>
                  <h1 suppressHydrationWarning className="text-center font-serif text-display-sm leading-[1.2] font-normal text-textPrimary md:text-display">
                    {greet}, Jane
                  </h1>
                  <p key={agent} className="animate-fade text-center text-caption leading-4 text-textMuted">
                    I’m {agent}, where should we start today?
                  </p>
                </div>

                <div className="relative flex w-full flex-col items-center gap-6">
                  <ChatComposer variant="hero" value={text} onChange={setText} onSend={send} examples={HOME_EXAMPLES} focusOnFill={prefilled} />
                  <div className="flex w-full flex-row flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 sm:pb-0 md:flex-wrap md:justify-center md:overflow-visible">
                    {CHIPS.map(({ icon: Icon, label }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => send(label)}
                        className="box-border flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-card py-1 pr-2.5 pl-2 shadow-xs transition-colors hover:bg-panelBg"
                      >
                        <Icon className="size-4 shrink-0 text-textMuted" />
                        <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex w-full flex-col items-start gap-7">
                <section className="flex w-full flex-col gap-3">
                  <SectionHead title="Previous chats" first={<GhostButton icon={RefreshCw} label="Refresh" />} second={<GhostButton icon={Maximize2} label="Expand" onClick={() => router.push("/memory")} />} />
                  <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:w-full sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 3xl:grid-cols-5">
                    {CHATS.map((c, i) => (
                      <button
                        key={c.text}
                        type="button"
                        onClick={() =>
                          openChat(c.agents[0], i === 0 ? { mode: "drawer", title: "Quarterly sales report", handoff: { preset: "quarterly" } } : { mode: "drawer", title: titleFor(c.text), handoff: { prompt: c.text } })
                        }
                        className={`${cardCls} ${c.vis ?? ""}`}
                      >
                        <span className="flex w-full flex-row items-center gap-1.5">
                          {c.agents.map((a) => (
                            <AgentMark key={a} agent={a} />
                          ))}
                        </span>
                        <span className="truncate text-caption leading-4 text-textSecondary">{c.text}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="flex w-full flex-col gap-3">
                  <SectionHead title="Suggested applications" first={<GhostButton icon={Search} label="Search" hideLabel onClick={() => { sessionStorage.setItem("focus-page-search", "apps"); router.push("/apps"); }} />} second={<GhostButton icon={Maximize2} label="Expand" onClick={() => router.push("/apps")} />} />
                  <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:w-full sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 3xl:grid-cols-5">
                    {SUGGESTED.map((a) => {
                      const app = APPS.find((x) => x.id === a.id);
                      if (!app) return null;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setDetail(app);
                            setDetailOpen(true);
                          }}
                          className={`${cardCls} ${a.vis ?? ""}`}
                        >
                          <span className="flex w-full flex-row items-center gap-2.5">
                            <AppLogo app={app} />
                            <span className="grow truncate text-label leading-5 font-medium text-textPrimary">{app.name}</span>
                            {a.tag && (
                              <span className="box-border flex h-4.5 shrink-0 items-center rounded-full border border-borderDark bg-appBg px-2 text-micro leading-none text-textSecondary">
                                {a.tag}
                              </span>
                            )}
                          </span>
                          <span className="line-clamp-2 text-caption leading-4 text-textMuted">{a.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </div>

      <AppDetails app={detail} open={detailOpen} onOpenChange={setDetailOpen} onConnect={connect} />
      <ConnectWizard
        app={wizard?.app ?? null}
        start={wizard?.start}
        runId={wizard?.run}
        initialAgents={wizard ? agentsFor(apps, wizard.app.id) : undefined}
        open={wizardOpen}
        onOpenChange={setWizardOpen}
      />
      <AgentSettingsDrawer agent={agent} open={settings} onOpenChange={setSettings} />
      <AddAgentDialog open={adding} onOpenChange={setAdding} />
      {compose && (
        <ComposeDialog
          seed={compose}
          onClose={() => setCompose(null)}
          onDiscard={() => setCompose(null)}
          onSend={(to) => {
            setCompose(null);
            toast({ icon: <Mail />, message: `Email sent to ${to[0]?.name ?? "recipient"}` });
          }}
        />
      )}
    </>
  );
}
