"use client";

// App details drawer (612px): crumb, favourite, Ask AI, layout and more menus, then the hero
// and four tabs (Overview, Automation, Configuration, Resources).
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity, ArrowUpRight, BookOpen, Check, CodeXml, Ellipsis, FileText, Globe, LibraryBig, LifeBuoy, Link, Link2, Maximize2,
  MessagesSquare, PanelRight, Plus, Settings2, Star, Workflow, X, Zap,
} from "lucide-react";
import {
  Drawer, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, toast,
} from "@/components/overlay";
import { cn, UnderlineTabs } from "@/components/ui";
import { AgentMark } from "@/components/marks/AgentMark";
import { useShell } from "@/components/shell/ShellContext";
import { APP_TRIGGERS, type AppItem } from "@/data/apps";
import { AppLogo } from "./AppLogo";
import { ConnectButton } from "./ConnectButton";
import { createAppDraft } from "./templates";
import { agentsFor, setConnected, toggleFavorite, useAppsState } from "./store";
import type { WizardStart } from "./ConnectWizard";

type Tab = "overview" | "automation" | "configuration" | "resources";

const CAPS = "text-caption leading-5 font-medium text-textSecondary uppercase";
const CARD = "box-border flex w-full flex-row items-start gap-3 rounded-lg border border-borderDark bg-card p-3.5 shadow-xs";
const STEP_BTN =
  "inline-flex h-button items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg";
const ICON_BTN = "flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg";

function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function AppDetails({
  app,
  open,
  onOpenChange,
  onConnect,
}: {
  app: AppItem | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** Open the connect wizard at a step. */
  onConnect: (app: AppItem, start?: WizardStart) => void;
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [full, setFull] = useState(false);
  const [shownId, setShownId] = useState<string | null>(null);
  const s = useAppsState();
  const { openChat } = useShell();
  const router = useRouter();

  // A different app starts on Overview.
  if (app && app.id !== shownId) {
    setShownId(app.id);
    setTab("overview");
  }

  const close = () => onOpenChange(false);
  const connected = !!app && s.connected.has(app.id);
  const fav = !!app && s.favorites.has(app.id);
  const host = app ? app.url.split("/")[0].trim() : "";
  const web = host.includes(" ") ? "#" : `https://${host}`;

  const askAI = () => {
    if (!app) return;
    openChat("Rune", { mode: "drawer", title: `Ask about ${app.name}` });
  };

  const header = app && (
    <div className="box-border flex h-tabbar w-full shrink-0 flex-row items-center border-b border-borderDark bg-appBg p-2">
      <div className="flex h-control-lg grow flex-row items-center gap-2 overflow-hidden rounded-md p-2">
        <span className="hidden text-body leading-5 whitespace-nowrap text-textMuted sm:inline">Applications</span>
        <span className="hidden text-body leading-5 text-textMuted sm:inline">/</span>
        <span className="truncate text-body leading-5 font-medium whitespace-nowrap text-textPrimary">{app.name}</span>
      </div>
      <div className="flex h-control-lg shrink-0 flex-row items-center gap-2">
        <button
          type="button"
          aria-pressed={fav}
          title={fav ? "Remove from favorites" : "Add to favorites"}
          onClick={() => toggleFavorite(app.id)}
          className="flex h-control-lg shrink-0 flex-row items-center gap-2 rounded-md py-2 pr-2.5 pl-2 transition-colors hover:bg-panelBg"
        >
          <Star
            className={cn(
              "size-4 shrink-0 transition-[color,fill,transform] duration-(--motion-base) ease-smooth",
              fav ? "scale-110 fill-amber-400 text-amber-500" : "text-textMuted",
            )}
          />
          <span className="hidden text-body leading-5 whitespace-nowrap text-textMuted sm:inline">{fav ? "Favorited" : "Favorite"}</span>
        </button>
        <button
          type="button"
          title={`Ask AI about ${app.name}`}
          onClick={askAI}
          className="flex h-control-lg flex-row items-center gap-2 rounded-md py-2 pr-2.5 pl-2 transition-colors hover:bg-panelBg"
        >
          <AgentMark className="size-4 shrink-0" />
          <span className="hidden text-body leading-5 text-textMuted sm:inline">Ask AI</span>
        </button>
      </div>
      <div className="mx-1 hidden h-4.5 w-hairline shrink-0 bg-borderDark sm:block" />
      <div className="ml-1 flex h-control-lg shrink-0 flex-row items-center gap-1">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Change layout" title="Change layout" className={cn(ICON_BTN, "hidden md:flex")}>
              <PanelRight className="size-4 text-textSecondary" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Layout</DropdownMenuLabel>
            <DropdownMenuItem icon={<PanelRight />} selected={!full} className={!full ? "text-textPrimary" : undefined} onSelect={() => setFull(false)}>
              Drawer
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Maximize2 />} selected={full} className={full ? "text-textPrimary" : undefined} onSelect={() => setFull(true)}>
              Full screen
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="More options" className={cn(ICON_BTN, "flex")}>
              <Ellipsis className="size-4 stroke-2 text-textSecondary" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem asChild>
              <a href={web} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5">
                <BookOpen className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">Learn More</span>
                <ArrowUpRight className="size-3.5 shrink-0 text-textMuted" />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem
              icon={<Link2 />}
              onSelect={() => {
                navigator.clipboard?.writeText(`${location.origin}/apps?app=${app.id}`).catch(() => {});
                toast({ icon: <Link2 />, message: "Link to app copied" });
              }}
            >
              Copy Link to App
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <button type="button" aria-label="Close" onClick={close} className={cn(ICON_BTN, "flex")}>
          <X className="size-4 text-textMuted" />
        </button>
      </div>
    </div>
  );

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      label={app ? `${app.name} details` : "App details"}
      width={612}
      minWidth={480}
      header={header ?? null}
      className={full ? "!w-full" : undefined}
    >
      {app && (
        <>
          {/* Hero */}
          <div className="box-border flex w-full shrink-0 flex-col items-start gap-2 border-b border-borderDark bg-appBg px-3 pt-4 pb-7">
            <div className="flex w-full flex-col items-start justify-center gap-7 rounded-md px-2 py-3.5 md:flex-row">
              <div className="flex w-full flex-row items-center gap-5">
                <AppLogo app={app} size="lg" />
                <div className="flex min-w-0 grow flex-col items-start gap-0.5">
                  <h2 className="line-clamp-2 w-full text-heading-sm leading-6.5 font-medium text-textPrimary sm:truncate sm:text-heading sm:leading-7">{app.heading}</h2>
                  <div className="flex flex-row items-center gap-2">
                    <Link className="size-4 shrink-0 text-textSecondary" />
                    <span className="truncate text-body leading-5 text-textMuted">{app.url}</span>
                  </div>
                </div>
                <ConnectButton size="lg" connected={connected} onConnect={() => onConnect(app)} onDisconnect={() => setConnected(app.id, false)} />
              </div>
            </div>
            <div className="flex w-full flex-row flex-wrap items-start gap-2 px-2">
              {app.tags.map((t) => (
                <span key={t} className="box-border flex flex-row items-center gap-2 rounded-md border border-borderDark bg-appBg px-2 py-1.5 shadow-xs">
                  <span className="text-caption leading-3.5 text-textMuted">{t}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="box-border flex h-tabbar w-full shrink-0 flex-col items-start border-b border-borderDark bg-appBg px-3">
            <UnderlineTabs<Tab>
              value={tab}
              onChange={setTab}
              items={[
                { value: "overview", label: "Overview", icon: FileText },
                { value: "automation", label: "Automation", icon: Workflow },
                { value: "configuration", label: "Configuration", icon: Settings2 },
                { value: "resources", label: "Resources", icon: LibraryBig },
              ]}
            />
          </div>

          {tab === "overview" && (
            <div key="overview" className="flex animate-fade flex-col">
              <div className="box-border flex w-full shrink-0 flex-col items-start gap-4.5 border-b border-borderDark bg-appBg p-5">
                <span className={CAPS}>Details</span>
                {app.details.map((p) => (
                  <p key={p} className="text-caption leading-5 text-textMuted">
                    {p}
                  </p>
                ))}
              </div>
              <div className="flex w-full shrink-0 flex-col items-start gap-4.5 bg-appBg p-5">
                <span className={CAPS}>Features</span>
                <div className="flex w-full flex-col items-start gap-3.5">
                  {app.features.map((f) => (
                    <div key={f.title} className={cn(CARD, "cursor-pointer transition-colors hover:bg-kbdBg")}>
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center">
                        <f.icon className="size-5 stroke-2" style={{ color: f.color }} />
                      </span>
                      <div className="flex grow flex-col items-start gap-1">
                        <span className="text-body leading-5 text-textPrimary">{f.title}</span>
                        <p className="text-caption leading-5 text-textMuted">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "automation" && (
            <div key="automation" className="flex animate-fade flex-col gap-4.5 p-5">
              <div className="flex flex-col gap-1">
                <span className={CAPS}>Workflow templates</span>
                <p className="text-caption leading-5 text-textMuted">
                  Start from a ready-made workflow that runs with {app.name}. You can change every step before turning it on.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                {app.features.map((f, i) => (
                  <div key={f.title} className={CARD}>
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center">
                      <f.icon className="size-5 stroke-2" style={{ color: f.color }} />
                    </span>
                    <div className="flex min-w-0 grow flex-col gap-2">
                      <div className="flex flex-col gap-1">
                        <span className="text-body leading-5 text-textPrimary">{f.title}</span>
                        <p className="text-caption leading-5 text-textMuted">{f.desc}</p>
                      </div>
                      <span className="flex flex-wrap items-center gap-1.5 text-caption text-textSecondary">
                        <span className="inline-flex h-5.5 items-center gap-1 rounded-md border border-borderDark bg-appBg px-1.5">
                          <Zap className="size-3 text-amber-500" />
                          {APP_TRIGGERS[i % APP_TRIGGERS.length]}
                        </span>
                        <span className="font-[Arial,sans-serif] text-textMuted">→</span>
                        <span className="inline-flex h-5.5 items-center rounded-md border border-borderDark bg-appBg px-1.5">{app.name}</span>
                        <span className="font-[Arial,sans-serif] text-textMuted">→</span>
                        <span className="inline-flex h-5.5 items-center rounded-md border border-borderDark bg-appBg px-1.5">Notify team</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const made = createAppDraft(app, f, i);
                        close();
                        router.push(made.path);
                        toast({ icon: <Workflow />, message: `Created “${made.name}”` });
                      }}
                      className="flex h-button shrink-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-2.5 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg"
                    >
                      <Plus className="size-3.5 text-textMuted" />
                      Use
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "configuration" && (
            <Configuration
              app={app}
              host={host}
              connected={connected}
              agentNames={agentsFor(s, app.id)}
              onConnect={(start) => onConnect(app, start)}
              onAsk={askAI}
              onTemplates={() => setTab("automation")}
            />
          )}

          {tab === "resources" && (
            <div key="resources" className="flex animate-fade flex-col gap-4.5 p-5">
              <span className={CAPS}>Resources</span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { icon: Globe, label: "Website", sub: `Learn about ${app.brand ?? app.name}`, href: web },
                  { icon: BookOpen, label: "Documentation", sub: "Setup guide and how each function works", href: "#" },
                  { icon: CodeXml, label: "API reference", sub: "Endpoints, scopes and webhooks", href: "#" },
                  { icon: Activity, label: "Status", sub: "Check for outages and incidents", href: web === "#" ? "#" : `https://status.${host}` },
                  { icon: LifeBuoy, label: "Contact support", sub: `support@${host}`, href: web === "#" ? "#" : `mailto:support@${host}` },
                  { icon: MessagesSquare, label: "Community", sub: "Ask other teams how they use it", href: "#" },
                ].map((r) => (
                  <a key={r.label} href={r.href} target="_blank" rel="noopener noreferrer" className={cn(CARD, "group transition-colors hover:bg-kbdBg")}>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg">
                      <r.icon className="size-4 text-textSecondary" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-body leading-5 text-textPrimary">{r.label}</span>
                      <span className="truncate text-caption leading-5 text-textMuted">{r.sub}</span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-textMuted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </Drawer>
  );
}

function Configuration({
  app,
  host,
  connected,
  agentNames,
  onConnect,
  onAsk,
  onTemplates,
}: {
  app: AppItem;
  host: string;
  connected: boolean;
  agentNames: string[];
  onConnect: (start?: WizardStart) => void;
  onAsk: () => void;
  onTemplates: () => void;
}) {
  const steps: { title: string; done: boolean; desc: React.ReactNode; action?: React.ReactNode }[] = [
    {
      title: `Connect ${app.name}`,
      done: connected,
      desc: `Sign in at ${host} and approve the access Poneglyph asks for. You can disconnect at any time.`,
      action: <ConnectButton connected={connected} onConnect={() => onConnect(1)} onDisconnect={() => setConnected(app.id, false)} />,
    },
    {
      title: "Review what it can access",
      done: connected,
      desc: (
        <span className="flex flex-col gap-2">
          <span>Once connected, agents can use these functions:</span>
          <span className="flex flex-wrap gap-1.5">
            {app.features.map((f) => (
              <span key={f.title} className="inline-flex h-5.5 items-center rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textSecondary">
                {f.title}
              </span>
            ))}
          </span>
        </span>
      ),
      action: connected ? (
        <button type="button" onClick={() => onConnect(2)} className={STEP_BTN}>
          Review access
        </button>
      ) : undefined,
    },
    {
      title: "Choose which agents can use it",
      done: connected,
      desc: connected ? `${joinNames(agentNames)} can use it.` : "Rune can use it by default. Pick the others while you connect.",
      action: (
        <button type="button" onClick={() => onConnect(connected ? 3 : 1)} className={STEP_BTN}>
          Choose agents
        </button>
      ),
    },
    {
      title: "Try it in a chat",
      done: false,
      desc: `Ask Rune a question that needs ${app.name}, or ask about the app itself.`,
      action: (
        <button type="button" onClick={onAsk} className={STEP_BTN}>
          <AgentMark className="size-4 shrink-0" />
          Ask AI
        </button>
      ),
    },
    {
      title: "Automate it",
      done: false,
      desc: "Pick a ready-made workflow and adjust it to your process.",
      action: (
        <button type="button" onClick={onTemplates} className={STEP_BTN}>
          See templates
        </button>
      ),
    },
  ];

  return (
    <div key="configuration" className="flex animate-fade flex-col gap-4.5 p-5">
      <div className="flex flex-col gap-1">
        <span className={CAPS}>Set up {app.name}</span>
        <p className="text-caption leading-5 text-textMuted">{connected ? "Connected. " : ""}Five steps, about two minutes.</p>
      </div>
      <ol className="flex flex-col">
        {steps.map((st, i) => (
          <li key={st.title} className="relative flex gap-3.5 pb-6 last:pb-0">
            {i < steps.length - 1 && <span className="absolute top-7 bottom-1 left-[11px] w-px bg-borderDark" />}
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full border text-caption tabular-nums transition-colors",
                st.done ? "border-green-500 bg-green-500 text-white" : "border-borderDark bg-appBg text-textSecondary",
              )}
            >
              {st.done ? <Check className="size-3.5" /> : i + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
              <span className="text-body leading-5 text-textPrimary">{st.title}</span>
              <div className="text-caption leading-5 text-textMuted">{st.desc}</div>
              {st.action && <div className="pt-1">{st.action}</div>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
