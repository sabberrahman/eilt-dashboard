"use client";

// The 264px settings sidebar that replaces the app sidebar on /settings/*:
// Back to app, "All settings", quick search ("/" focuses it) and the grouped page links.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CornerDownLeft,
  LogOut,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useShell } from "@/components/shell/ShellContext";
import { SETTINGS_GROUPS, type SettingsLink } from "@/data/settings-a-nav";
import { searchSettings, type SearchHit } from "@/data/settings-a-search";
import { flashSetting } from "./flash";

const DEFAULT_W = 264;
const MIN_W = 220;
const MAX_W = 420;

function NavLink({ item, active }: { item: SettingsLink; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-control items-center gap-2 rounded-md pr-2 pl-1.5 transition-colors",
        active ? "bg-sidebarActive" : "hover:bg-sidebarActive",
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0",
          active ? "text-textPrimary" : "text-textMuted",
        )}
      />
      <span
        className={cn(
          "grow truncate text-label leading-5",
          active ? "font-medium text-textPrimary" : "text-textSecondary",
        )}
      >
        {item.label}
      </span>
      {item.external && (
        <ArrowUpRight className="size-3.5 text-textMuted opacity-0 transition-opacity group-hover:opacity-100" />
      )}
    </Link>
  );
}

/** "Open Profile" with the matched part in medium weight. */
function Marked({ hit }: { hit: SearchHit }) {
  const { text, mark } = hit;
  if (!mark) return <span className="truncate">{text}</span>;
  return (
    <span className="truncate">
      {text.slice(0, mark[0])}
      <mark className="bg-transparent font-medium text-textPrimary">
        {text.slice(mark[0], mark[1])}
      </mark>
      {text.slice(mark[1])}
    </span>
  );
}

export function SettingsSidebar() {
  const path = usePathname();
  const router = useRouter();
  const { setPaletteOpen } = useShell();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(DEFAULT_W);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const q = query.trim();
  const groups = useMemo(() => (q ? searchSettings(q) : []), [q]);
  const hits = useMemo(() => groups.flatMap((g) => g.hits), [groups]);

  // "/" focuses the search from anywhere outside a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (
        t instanceof HTMLElement &&
        (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      )
        return;
      e.preventDefault();
      input.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Keep the chosen option in view.
  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = useCallback(
    (hit: SearchHit) => {
      setQuery("");
      setActive(0);
      router.push(hit.href);
      const hash = hit.href.split("#")[1];
      if (hash) flashSetting(hash);
    },
    [router],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, hits.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      const hit = hits[active];
      if (hit) {
        e.preventDefault();
        go(hit);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setQuery("");
      setActive(0);
      e.currentTarget.blur();
    }
  };

  // Drag the right edge to resize (220–420px); double-click resets.
  const startResize = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const x0 = e.clientX;
    const w0 = width;
    const move = (ev: PointerEvent) =>
      setWidth(Math.min(MAX_W, Math.max(MIN_W, w0 + ev.clientX - x0)));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.cursor = "";
    };
    document.body.style.cursor = "ew-resize";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  let n = -1;

  // AppShell's SidebarSlot wraps this in the "hidden h-full md:flex" box.
  return (
    <aside
      aria-label="Settings"
      className="app-sidebar relative flex h-full w-full flex-col bg-sidebarBg md:shrink-0 md:border-r md:border-borderDark"
      style={{ width }}
    >
      <div
        title="Drag to resize · double-click to reset"
        aria-hidden
        onPointerDown={startResize}
        onDoubleClick={() => setWidth(DEFAULT_W)}
        className="absolute top-0 -right-px z-50 h-full w-1.5 cursor-ew-resize transition-colors hover:bg-textMuted/20"
      />

      <div className="flex flex-col gap-3 px-3 pt-3 pb-5">
        <Link
          href="/home"
          className="flex h-control w-fit items-center gap-1.5 rounded-md pr-2 pl-1.5 text-label text-textSecondary transition-colors hover:bg-sidebarActive"
        >
          <ArrowLeft className="size-4 text-textMuted" />
          Back to app
        </Link>
        <h1 className="px-1.5 pb-1.5 text-heading-sm leading-6 font-medium text-textPrimary">
          All settings
        </h1>
        <label className="flex h-control-lg items-center gap-2 rounded-md border border-borderDark bg-appBg px-2 transition-colors focus-within:border-textMuted">
          <Search className="size-4 shrink-0 text-textMuted" />
          <input
            ref={input}
            id="settings-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Quick search"
            aria-label="Search settings"
            role="combobox"
            aria-expanded={!!q}
            aria-controls="settings-search-results"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
              className="flex size-5 items-center justify-center rounded hover:bg-panelBg"
            >
              <X className="size-3.5 text-textMuted" />
            </button>
          ) : (
            <span className="flex size-4 items-center justify-center rounded border border-borderDark text-micro text-textMuted">
              /
            </span>
          )}
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {q ? (
          <div
            ref={list}
            id="settings-search-results"
            role="listbox"
            key={hits.length ? "hits" : "none"}
            className="flex animate-fade flex-col gap-3 pt-1"
          >
            {hits.length ? (
              groups.map((g) => {
                const Icon = g.icon;
                return (
                  <div key={g.label} className="flex flex-col gap-0.5">
                    <span className="flex items-center gap-1.5 px-1.5 pb-0.5 text-caption text-textMuted">
                      <Icon className="size-3.5" />
                      {g.label}
                    </span>
                    {g.hits.map((h) => {
                      n += 1;
                      const i = n;
                      const on = i === active;
                      return (
                        <button
                          key={h.key}
                          type="button"
                          role="option"
                          aria-selected={on}
                          onMouseMove={() => setActive(i)}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => go(h)}
                          className={cn(
                            "flex h-control w-full items-center justify-between gap-2 rounded-md pr-2 pl-6 text-left text-label transition-colors",
                            on
                              ? "bg-sidebarActive text-textPrimary"
                              : "text-textSecondary",
                          )}
                        >
                          <Marked hit={h} />
                          {on && (
                            <CornerDownLeft className="size-3.5 shrink-0 text-textMuted" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col gap-2 px-1.5 py-6 text-center">
                <p className="text-label text-textSecondary">
                  No settings match “{q}”
                </p>
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  className="mx-auto text-caption text-textMuted underline underline-offset-2 hover:text-textSecondary"
                >
                  Search customers, contracts and more with ⌘K
                </button>
              </div>
            )}
          </div>
        ) : (
          <nav
            aria-label="Settings sections"
            className="flex flex-col gap-4 pt-1"
          >
            {SETTINGS_GROUPS.map((g) => (
              <div key={g.label} className="flex flex-col gap-0.5">
                <span className="px-1.5 pb-2 text-caption text-textMuted">
                  {g.label}
                </span>
                {g.items.map((it) => (
                  <NavLink
                    key={it.href}
                    item={it}
                    active={path === it.href || path.startsWith(it.href + "/")}
                  />
                ))}
              </div>
            ))}
          </nav>
        )}
      </div>

      <div className="border-t border-borderDark p-3">
        <button
          type="button"
          className="flex h-control w-full items-center gap-2 rounded-md px-1.5 text-label text-textSecondary transition-colors hover:bg-sidebarActive"
        >
          <LogOut className="size-4 text-textMuted" />
          Log out
        </button>
      </div>
    </aside>
  );
}
