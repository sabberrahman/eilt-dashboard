"use client";

// The app sidebar. Desktop: resizable 208–500px (starts at 196), collapses to a 56px icon rail with
// tooltips that show the G-key shortcuts; both persist in preferences. Phones: the same sidebar in
// a left sheet, opened from the top bar's menu button.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight, Bell, ChevronsUpDown, CircleEllipsis, CircleQuestionMark, Ellipsis, Keyboard, LayoutGrid, LogOut, Moon, Palette,
  PanelLeft, Plus, Repeat, Search, Settings, UserPlus, UserRound, X, Zap,
} from "lucide-react";
import { MAIN, GROUPS, type NavItem } from "@/data/nav";
import { ACCOUNTS, STATUSES, WORKSPACES } from "@/data/sidebar-menus";
import { useUnreadCounts } from "@/components/inbox/store";
import { AgentMark } from "@/components/marks/AgentMark";
import { avatarBg } from "@/components/ui/avatar";
import { MenuButton, MenuLabel, MenuSeparator, Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/overlay/Popover";
import { Sheet, SheetContent } from "@/components/overlay/Sheet";
import { Tooltip } from "@/components/overlay/Tooltip";
import { G_SHORTCUTS, useShell } from "./ShellContext";

const MIN_W = 208;
const MAX_W = 500;
const RAIL_W = 56;

const FADE_BASE = "transition-opacity ease-smooth";
const fade = (c: boolean) => `${FADE_BASE} ${c ? "pointer-events-none opacity-0 duration-(--motion-fast)" : "opacity-100 delay-100 duration-(--motion-base)"}`;
const fit = (c: boolean, open = "ml-0 w-full pl-1.5 pr-2") => (c ? "ml-1.5 w-7 shrink-0 grow-0 pr-1.5 pl-1.5" : open);
const ROW =
  "flex h-control flex-row items-center gap-2 overflow-hidden rounded-md py-1.5 transition-[width,margin,padding,background-color] duration-(--motion-panel) ease-smooth hover:bg-sidebarActive";
const MENU_W = "w-(--sidebar-menu-w) min-w-56";

function Kbd({ keys, outlined }: { keys: string[]; outlined?: boolean }) {
  return (
    <span aria-hidden className="flex shrink-0 flex-row items-center gap-0.5">
      {keys.map((k) => (
        <span
          key={k}
          className={`box-border flex size-4 items-center justify-center rounded text-micro leading-none font-medium text-textMuted ${
            outlined ? "border border-borderDark bg-appBg" : "bg-kbdBg"
          }`}
        >
          {k}
        </span>
      ))}
    </span>
  );
}

const keysFor = (item: NavItem) => item.kbd ?? (G_SHORTCUTS[item.href] ? ["G", G_SHORTCUTS[item.href]] : undefined);

function Row({ item, active, c }: { item: NavItem; active: boolean; c: boolean }) {
  const Icon = item.icon;
  // Inbox and Messages counts are live: reading a conversation lowers them, as in the reference.
  const unread = useUnreadCounts();
  const count = item.href === "/inbox" ? unread.inbox : item.href === "/messages" ? unread.messages : item.count;
  return (
    <Tooltip content={item.label} keys={keysFor(item)} side="right" sideOffset={10} disabled={!c}>
      <Link href={item.href} aria-current={active ? "page" : undefined} className={`${ROW} ${fit(c)} ${active ? "bg-sidebarActive" : ""}`}>
        {Icon === "agent" ? <AgentMark /> : <Icon className="size-4 shrink-0 text-textMuted" />}
        <span className={`grow truncate text-left text-label leading-5 whitespace-nowrap ${active ? "font-medium text-textPrimary" : "text-textSecondary"} ${fade(c)}`}>
          {item.label}
        </span>
        {(item.kbd || !!count) && (
          <span className={`shrink-0 ${fade(c)}`}>
            {item.kbd ? (
              <Kbd keys={item.kbd} outlined />
            ) : (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-kbdBg px-1 text-micro leading-none font-medium text-textSecondary tabular-nums">
                {count}
              </span>
            )}
          </span>
        )}
      </Link>
    </Tooltip>
  );
}

function Group({ label, items, path, c }: { label: string; items: NavItem[]; path: string; c: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={`flex w-full flex-col items-start ${c ? "gap-1.5" : "gap-2"}`} role="group" aria-label={label}>
      <div className="relative flex h-4 w-full items-center">
        <span aria-hidden className={`absolute left-3 h-px w-4 bg-borderDark transition-opacity duration-(--motion-base) ${c ? "opacity-100" : "opacity-0"}`} />
        <button
          type="button"
          aria-expanded={open}
          tabIndex={c ? -1 : undefined}
          onClick={() => setOpen((o) => !o)}
          className={`group flex w-full flex-row items-center px-1.5 ${fade(c)}`}
        >
          <span className="truncate text-caption leading-4 text-textMuted transition-colors group-hover:text-textSecondary">{label}</span>
          <svg viewBox="0 0 24 24" fill="currentColor" className={`size-3.5 shrink-0 text-textMuted transition-transform duration-(--motion-base) ${open ? "" : "-rotate-90"}`}>
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
      </div>
      <div className={`grid w-full transition-[grid-template-rows,opacity] duration-(--motion-base) ease-smooth ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="flex min-h-0 flex-col items-start gap-0.5 overflow-hidden">
          {items.map((it) => (
            <Row key={it.href} item={it} active={isActive(path, it.href)} c={c} />
          ))}
        </div>
      </div>
    </div>
  );
}

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

function DarkSwitch() {
  const { prefs, setPrefs } = useShell();
  const on = prefs.mode === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Dark mode"
      onClick={() => setPrefs({ mode: on ? "light" : "dark" })}
      className={`crm-focus relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base) ease-smooth ${on ? "bg-brand" : "bg-kbdBg"}`}
    >
      <span className={`absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth ${on ? "translate-x-3.5" : ""}`} />
    </button>
  );
}

/** Sidebar contents. `c` = collapsed rail; `onToggle` collapses (desktop) or closes the sheet (phones). */
function SidebarBody({ c, mobile, onToggle }: { c: boolean; mobile?: boolean; onToggle: () => void }) {
  const path = usePathname();
  const router = useRouter();
  const { setPaletteOpen, setThemesOpen, setHelpOpen } = useShell();
  const [cta, setCta] = useState(true);
  const [ws, setWs] = useState(WORKSPACES[0].name);
  const [acct, setAcct] = useState(0);
  const [status, setStatus] = useState<(typeof STATUSES)[number]["name"]>("Online");
  const [menu, setMenu] = useState<null | "more" | "me" | "accounts">(null);
  const toggle = (m: typeof menu) => (o: boolean) => setMenu(o ? m : null);
  const go = (href: string) => {
    setMenu(null);
    router.push(href);
  };
  const wsItem = WORKSPACES.find((w) => w.name === ws)!;
  const dot = STATUSES.find((s) => s.name === status)!.dot;

  return (
    <>
      <div className="relative flex h-toolbar w-full shrink-0 flex-row items-center gap-1 px-2">
        <div
          aria-hidden={c || undefined}
          inert={c || undefined}
          className={`flex min-w-0 overflow-hidden transition-[max-width,opacity] duration-(--motion-panel) ease-smooth ${c ? "max-w-0 opacity-0" : "max-w-[480px] grow opacity-100"}`}
        >
          <Popover>
            <PopoverTrigger className="flex min-w-0 grow cursor-pointer flex-row items-center gap-2 overflow-hidden rounded-md px-1.5 py-1.5 transition-colors hover:bg-sidebarActive data-[state=open]:bg-sidebarActive">
              <span className="size-4 shrink-0 rounded" style={avatarBg(wsItem.avatar)} />
              <span className="grow truncate text-left text-label leading-5 font-medium text-textPrimary">{ws}</span>
              <ChevronsUpDown className="size-3.5 shrink-0 stroke-2 text-textMuted" />
            </PopoverTrigger>
            <PopoverContent side="bottom" align="start" sideOffset={12} alignOffset={4} className={MENU_W}>
              <MenuLabel>Switch workspace</MenuLabel>
              {WORKSPACES.map((w) => (
                <MenuButton key={w.name} selected={ws === w.name} onClick={() => setWs(w.name)} icon={<span className="size-4 shrink-0 rounded" style={avatarBg(w.avatar)} />}>
                  {w.name}
                </MenuButton>
              ))}
              <MenuSeparator />
              <MenuButton icon={<Plus />}>New Workspace</MenuButton>
              <MenuButton icon={<Settings />} onClick={() => router.push("/settings/general")}>
                Workspace settings
              </MenuButton>
              <MenuButton icon={<LogOut />}>Sign Out</MenuButton>
            </PopoverContent>
          </Popover>
        </div>
        <button
          type="button"
          title="Toggle sidebar"
          aria-label={mobile ? "Close menu" : c ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggle}
          className={`flex size-control shrink-0 items-center justify-center rounded-md transition-[margin,background-color] duration-(--motion-panel) ease-smooth hover:bg-sidebarActive ${c ? "ml-0.5" : "ml-0"}`}
        >
          <PanelLeft className="size-4 text-textMuted" />
        </button>
      </div>

      <div className="w-full shrink-0 px-2 pt-1.5">
        <Tooltip content="Search" keys={["⌘", "K"]} side="right" sideOffset={10} disabled={!c}>
          <button
            type="button"
            title={c ? undefined : "Search (⌘K)"}
            onClick={() => setPaletteOpen(true)}
            className={`box-border flex h-control flex-row items-center gap-2 overflow-hidden rounded-md border py-1 transition-[width,margin,padding,background-color,border-color] duration-(--motion-panel) ease-smooth ${
              c ? `${fit(c)} border-transparent bg-transparent hover:bg-panelBg` : "ml-0 w-full cursor-text border-borderDark bg-appBg pr-1.5 pl-1.5"
            }`}
          >
            <Search className="size-4 shrink-0 text-textMuted" />
            <span className={`grow truncate text-left text-label leading-5 text-textMuted ${fade(c)}`}>Search</span>
            <span className={fade(c)}>
              <Kbd keys={["⌘", "K"]} />
            </span>
          </button>
        </Tooltip>
      </div>

      <div className="flex min-h-0 w-full grow flex-col items-start justify-between gap-5 px-2 pt-4 pb-2">
        <div className="-mx-1 flex min-h-0 w-[calc(100%+0.5rem)] flex-1 flex-col items-start gap-4 overflow-x-hidden overflow-y-auto px-1 pb-1 [mask-image:linear-gradient(to_bottom,black_calc(100%-48px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:shrink-0">
          <nav aria-label="Main" className="flex w-full flex-col items-start gap-0.5">
            {MAIN.map((it) => (
              <Row key={it.href} item={it} active={isActive(path, it.href)} c={c} />
            ))}
          </nav>
          {GROUPS.map((g) => (
            <Group key={g.label} label={g.label} items={g.items} path={path} c={c} />
          ))}
        </div>

        <div className="flex w-full shrink-0 flex-col items-start gap-4">
          <div className="flex w-full flex-col items-start gap-0.5">
            <Row item={{ label: "App Library", href: "/apps", icon: LayoutGrid }} active={isActive(path, "/apps")} c={c} />
            <button
              type="button"
              title={c ? "Themes" : undefined}
              aria-haspopup="dialog"
              onClick={() => setThemesOpen(true)}
              className={`${ROW} ${fit(c)} data-[state=open]:bg-sidebarActive`}
            >
              <Palette className="size-4 shrink-0 text-textMuted" />
              <span className={`grow truncate text-left text-label leading-5 whitespace-nowrap text-textSecondary ${fade(c)}`}>Themes</span>
            </button>
            <Row item={{ label: "Settings", href: "/settings/general", icon: Settings }} active={path.startsWith("/settings")} c={c} />
            <Popover open={menu === "more"} onOpenChange={toggle("more")}>
              <PopoverAnchor asChild>
                <div className="w-full">
                  <PopoverTrigger title={c ? "More" : undefined} className={`${ROW} ${fit(c)} data-[state=open]:bg-sidebarActive`}>
                    <CircleEllipsis className="size-4 shrink-0 text-textMuted" />
                    <span className={`grow truncate text-left text-label leading-5 whitespace-nowrap text-textSecondary ${fade(c)}`}>More</span>
                  </PopoverTrigger>
                </div>
              </PopoverAnchor>
              <PopoverContent side="top" align="start" sideOffset={10} alignOffset={4} className={MENU_W}>
                <div className="flex w-full animate-fade flex-col">
                  <MenuLabel>More</MenuLabel>
                  <div className="flex w-full flex-col">
                    <MenuButton icon={<PanelLeft />} onClick={() => go("/settings/sidebar")}>
                      Edit Sidebar
                    </MenuButton>
                    <MenuButton icon={<CircleQuestionMark />} onClick={() => setHelpOpen(true)}>
                      Get Help
                    </MenuButton>
                    <MenuButton icon={<UserPlus />} onClick={() => go("/settings/people")}>
                      Invite Users
                    </MenuButton>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <div
              className={`group/gt relative grid transition-[grid-template-rows,opacity,margin] duration-200 ease-smooth ${cta ? "mt-1 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"} ${
                c ? "w-auto" : "w-full"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <a
                  href="#"
                  className={`mesh-cta flex h-control flex-row items-center gap-1.5 overflow-hidden rounded-lg py-2 text-white shadow-[0_2px_8px_-3px_rgba(109,40,217,0.55)] transition-[width,margin,padding,box-shadow,filter] duration-(--motion-panel) ease-smooth hover:shadow-[0_4px_14px_-4px_rgba(109,40,217,0.7)] hover:brightness-105 ${fit(
                    c,
                    "ml-0 w-full pr-1.5 pl-1.5",
                  )}`}
                >
                  <span className="relative size-4 shrink-0">
                    <Zap className="absolute inset-0 size-4 transition-[opacity,transform] duration-150 group-hover/gt:scale-75 group-hover/gt:opacity-0" />
                  </span>
                  <span className={`grow truncate text-left text-body leading-5 font-medium tracking-[-0.005em] whitespace-nowrap [text-shadow:0_1px_2px_rgba(40,0,90,0.25)] ${fade(c)}`}>
                    Get the code
                  </span>
                  <span className={`flex shrink-0 ${fade(c)}`}>
                    <ArrowRight className="size-4" />
                  </span>
                </a>
                <button
                  type="button"
                  aria-label="Hide Get the code"
                  title="Hide for now"
                  onClick={() => setCta(false)}
                  className={`absolute top-1/2 flex size-5 -translate-y-1/2 scale-75 items-center justify-center rounded text-white opacity-0 transition-[opacity,transform,background-color] duration-150 group-hover/gt:scale-100 group-hover/gt:opacity-100 hover:bg-white/20 focus-visible:scale-100 focus-visible:opacity-100 ${
                    c ? "left-[10px]" : "left-[4px]"
                  }`}
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>
          </div>

          <Popover open={menu === "me" || menu === "accounts"} onOpenChange={(o) => !o && setMenu(null)}>
            <PopoverAnchor asChild>
              <div className="flex w-full shrink-0 flex-row items-center">
                <button
                  type="button"
                  title={c ? "Jane Moore" : undefined}
                  aria-haspopup="dialog"
                  aria-expanded={menu === "me"}
                  data-state={menu === "me" ? "open" : "closed"}
                  onClick={() => setMenu(menu === "me" ? null : "me")}
                  className={`flex min-w-0 flex-row items-center gap-2 overflow-hidden rounded-md transition-[width,margin,padding,height,background-color] duration-(--motion-panel) ease-smooth hover:bg-sidebarActive data-[state=open]:bg-sidebarActive ${
                    c ? "h-control ml-1.5 w-7 shrink-0 grow-0 pr-1.5 pl-1.5" : "ml-0 h-8 w-full grow pr-1.5 pl-1.5"
                  }`}
                >
                  <span className="relative size-4 shrink-0">
                    <span className="block size-4 shrink-0 rounded-full" style={avatarBg(ACCOUNTS[acct].avatar)} />
                    <span className={`absolute -right-px -bottom-px size-1.5 rounded-full ring-[1.5px] ring-sidebarBg ${dot}`} />
                  </span>
                  <span className={`truncate text-label leading-5 font-medium whitespace-nowrap text-textPrimary ${fade(c)}`}>{ACCOUNTS[acct].name}</span>
                </button>
                <div
                  className={`shrink-0 overflow-hidden transition-[max-width,opacity,margin] duration-(--motion-panel) ease-smooth ${c ? "ml-0 max-w-0 opacity-0" : "ml-1 max-w-control opacity-100"}`}
                >
                  <button
                    type="button"
                    aria-label="Account options"
                    aria-haspopup="dialog"
                    aria-expanded={menu === "accounts"}
                    data-state={menu === "accounts" ? "open" : "closed"}
                    tabIndex={c ? -1 : undefined}
                    onClick={() => setMenu(menu === "accounts" ? null : "accounts")}
                    className="flex size-control items-center justify-center rounded-md transition-colors hover:bg-sidebarActive data-[state=open]:bg-sidebarActive"
                  >
                    <Ellipsis className="size-4 stroke-2 text-textSecondary" />
                  </button>
                </div>
              </div>
            </PopoverAnchor>
            {menu === "accounts" ? (
              <PopoverContent side="top" align="end" sideOffset={10} className="w-64">
                <MenuLabel>Switch account</MenuLabel>
                {ACCOUNTS.map((a, i) => (
                  <MenuButton
                    key={a.sub}
                    selected={acct === i}
                    description={a.sub}
                    onClick={() => setAcct(i)}
                    icon={<span className="size-7 shrink-0 rounded-full" style={avatarBg(a.avatar)} />}
                  >
                    {a.name}
                  </MenuButton>
                ))}
                <MenuSeparator />
                <MenuButton icon={<Plus />}>Add New Account</MenuButton>
                <MenuButton icon={<LogOut />} destructive>
                  Log Out
                </MenuButton>
              </PopoverContent>
            ) : (
              <PopoverContent side="top" align="start" sideOffset={10} alignOffset={4} className={MENU_W}>
                <div className="flex w-full flex-row items-center justify-between gap-2 pr-1.5">
                  <MenuLabel>Signed in as</MenuLabel>
                  <span className="inline-flex h-4.5 shrink-0 items-center rounded-full border border-borderDark bg-appBg px-1.5 text-micro leading-none text-textSecondary">Admin</span>
                </div>
                <div className="mb-1 flex w-full flex-row items-center gap-2.5 rounded-md bg-panelBg px-2 py-1.5">
                  <span className="size-8 shrink-0 rounded-full" style={avatarBg(ACCOUNTS[acct].avatar)} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-body leading-5 font-medium text-textPrimary">{ACCOUNTS[acct].name}</span>
                    <span className="truncate text-caption leading-4 text-textMuted">{ACCOUNTS[acct].sub.split(" · ").pop()}</span>
                  </span>
                </div>
                <div role="radiogroup" aria-label="Status" className="flex w-full flex-col">
                  {STATUSES.map((s) => (
                    <MenuButton
                      key={s.name}
                      role="radio"
                      aria-checked={status === s.name}
                      selected={status === s.name}
                      closeOnSelect={false}
                      onClick={() => setStatus(s.name)}
                      icon={
                        <span className="flex size-4 shrink-0 items-center justify-center">
                          <span className={`size-2 rounded-full ${s.dot}`} />
                        </span>
                      }
                    >
                      {s.name}
                    </MenuButton>
                  ))}
                </div>
                <MenuSeparator />
                <div className="flex w-full flex-col">
                  <MenuButton icon={<UserRound />} onClick={() => go("/settings/profile")}>
                    Profile
                  </MenuButton>
                  <MenuButton icon={<Bell />} onClick={() => go("/settings/notifications")}>
                    Notifications
                  </MenuButton>
                  <MenuButton icon={<Settings />} onClick={() => go("/settings/general")}>
                    Settings
                  </MenuButton>
                  <MenuButton icon={<Keyboard />} shortcut="⌘K" onClick={() => setPaletteOpen(true)}>
                    Keyboard shortcuts
                  </MenuButton>
                  <MenuButton icon={<CircleQuestionMark />} onClick={() => setHelpOpen(true)}>
                    Help &amp; support
                  </MenuButton>
                  <div className="relative flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-label leading-5 text-textSecondary select-none [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-textMuted">
                    <Moon />
                    <span className="min-w-0 flex-1 truncate">Dark mode</span>
                    <DarkSwitch />
                  </div>
                </div>
                <MenuSeparator />
                <MenuButton icon={<Repeat />} closeOnSelect={false} onClick={() => setMenu("accounts")}>
                  Switch account
                </MenuButton>
                <MenuButton icon={<LogOut />}>Sign out</MenuButton>
              </PopoverContent>
            )}
          </Popover>
        </div>
      </div>
    </>
  );
}

export function Sidebar() {
  const { prefs, setPrefs, navOpen, setNavOpen } = useShell();
  const path = usePathname();
  const [drag, setDrag] = useState<number | null>(null);
  const c = prefs.sidebarCollapsed;
  const width = c ? RAIL_W : (drag ?? prefs.sidebarWidth);

  useEffect(() => setNavOpen(false), [path, setNavOpen]);

  const startResize = (e: React.PointerEvent) => {
    if (e.button !== 0 || c) return;
    e.preventDefault();
    const x0 = e.clientX;
    const w0 = prefs.sidebarWidth;
    let w = w0;
    const move = (ev: PointerEvent) => {
      w = Math.min(MAX_W, Math.max(MIN_W, w0 + ev.clientX - x0));
      setDrag(w);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.removeProperty("cursor");
      setPrefs({ sidebarWidth: w });
      setDrag(null);
    };
    document.body.style.cursor = "ew-resize";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <>
      <aside
        data-collapsed={c}
        className={`relative hidden h-full shrink-0 flex-col overflow-hidden border-r border-borderDark bg-sidebarBg app-sidebar md:flex ${
          drag === null ? "transition-[width] duration-(--motion-panel) ease-smooth" : ""
        }`}
        style={{ width, "--sidebar-menu-w": `${Math.max(224, width - 16)}px` } as React.CSSProperties}
      >
        {!c && <div aria-hidden onPointerDown={startResize} className="absolute top-0 right-0 z-50 h-full w-1.5 cursor-ew-resize transition-colors hover:bg-textMuted/20" />}
        <SidebarBody c={c} onToggle={() => setPrefs({ sidebarCollapsed: !c })} />
      </aside>
      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" title="Navigation" description="Workspace navigation" className="md:hidden">
          <aside
            data-collapsed={false}
            className="relative flex h-full w-full shrink-0 flex-col overflow-hidden bg-sidebarBg"
            style={{ "--sidebar-menu-w": "284px" } as React.CSSProperties}
          >
            <SidebarBody c={false} mobile onToggle={() => setNavOpen(false)} />
          </aside>
        </SheetContent>
      </Sheet>
    </>
  );
}
