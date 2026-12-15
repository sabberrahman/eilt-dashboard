"use client";

// Memory: every past conversation with the agents, grouped by when it happened.
// Filter by agent, search titles and summaries, star a conversation, open it in the chat drawer.
import { useMemo, useState } from "react";
import Link from "next/link";
import { MessageSquare, RotateCcwClock, Star } from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { useShell } from "@/components/shell/ShellContext";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import { cn } from "@/components/ui";
import { PageSearch } from "@/components/apps/PageSearch";
import { ChatArt, EmptyState } from "@/components/apps/EmptyState";
import { MEMORY, MEMORY_AGENTS, type Conversation } from "@/data/memory";
import { MEMORY_REPLAYS } from "@/data/memory-replays";
import { QUARTERLY_CHAT } from "@/data/agent-chat";

const ALL = MEMORY.flatMap((g) => g.items);

/** The header's Memory link, shown as the current page. */
function MemoryLink() {
  return (
    <Link
      href="/memory"
      aria-current="page"
      className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-panelBg py-1 pr-2 pl-1.5 transition-colors hover:bg-panelBg sm:flex"
    >
      <RotateCcwClock className="size-4 shrink-0 text-textMuted" />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Memory</span>
    </Link>
  );
}

function Row({ c, fav, onOpen, onStar }: { c: Conversation; fav: boolean; onOpen: () => void; onStar: () => void }) {
  return (
    <li className="group flex items-center border-b border-borderDark pr-2 transition-colors hover:bg-panelBg/60">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-4 py-3.5 pl-4 text-left">
        <span className="flex w-[88px] shrink-0 items-center gap-1">
          {c.agents.map((a) => (
            <AgentMark key={a} agent={a} className="size-4 shrink-0" />
          ))}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="truncate text-label font-medium text-textPrimary">{c.title}</span>
          <span className="truncate text-caption text-textMuted">{c.summary}</span>
        </span>
        <span className="hidden shrink-0 items-center gap-1 text-caption text-textMuted tabular-nums sm:flex">
          <MessageSquare className="size-3.5" />
          {c.messages}
        </span>
        <span className="w-16 shrink-0 text-right text-caption text-textMuted tabular-nums">{c.time}</span>
      </button>
      <button
        type="button"
        aria-pressed={fav}
        aria-label={fav ? "Remove from favorites" : "Add to favorites"}
        title={fav ? "Remove from favorites" : "Add to favorites"}
        onClick={onStar}
        className={cn(
          "ml-2 flex size-7 shrink-0 items-center justify-center rounded-md transition-[opacity,background-color] hover:bg-panelBg",
          fav ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
        )}
      >
        <Star
          className={cn(
            "size-4 shrink-0 transition-[color,fill,transform] duration-(--motion-base) ease-smooth",
            fav ? "scale-110 fill-amber-400 text-amber-500" : "text-textMuted",
          )}
        />
      </button>
    </li>
  );
}

// The Acme report opens the saved two-turn conversation; every other row replays its title and summary.
const handoffFor = (c: Conversation) =>
  QUARTERLY_CHAT.turns[0].user.startsWith(c.title)
    ? { preset: "quarterly" as const }
    : { replay: { prompt: c.title, answer: c.summary, ...MEMORY_REPLAYS[c.title] } };

export function MemoryView() {
  const { openChat } = useShell();
  const [agent, setAgent] = useState<AgentName | "All">("All");
  const [query, setQuery] = useState("");
  const [favs, setFavs] = useState<Set<string>>(new Set());

  const counts = useMemo(() => {
    const m = new Map<string, number>([["All", ALL.length]]);
    for (const a of MEMORY_AGENTS) m.set(a, ALL.filter((c) => c.agents.includes(a)).length);
    return m;
  }, []);

  const q = query.trim().toLowerCase();
  const groups = MEMORY.map((g) => ({
    ...g,
    items: g.items.filter((c) => (agent === "All" || c.agents.includes(agent)) && (!q || c.title.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q))),
  })).filter((g) => g.items.length);

  const toggleFav = (id: string) =>
    setFavs((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <>
      <TopBar
        icon={<RotateCcwClock className="size-4 shrink-0 text-textMuted" />}
        title="Memory"
        center={<PageSearch id="memory" value={query} onChange={setQuery} placeholder="Search conversations" />}
        actions={<MemoryLink />}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-3 border-b border-borderDark bg-appBg px-2">
          <div role="group" aria-label="Agent" className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {(["All", ...MEMORY_AGENTS] as const).map((a) => {
              const on = agent === a;
              return (
                <button
                  key={a}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAgent(a)}
                  className={cn(
                    "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors",
                    on ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg",
                  )}
                >
                  {a !== "All" && <AgentMark agent={a} className="size-4 shrink-0" />}
                  <span className="text-label leading-5 whitespace-nowrap">{a}</span>
                  <span className="text-caption text-textMuted tabular-nums">{counts.get(a)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div key={agent} className="min-h-0 flex-1 animate-fade overflow-y-auto">
          {groups.length === 0 ? (
            <EmptyState
              art={<ChatArt />}
              badge="0 conversations"
              title="Nothing matches"
              body="Try another word, or show every agent's conversations."
              action="Show all"
              actionIcon={<RotateCcwClock className="size-4" />}
              onAction={() => {
                setQuery("");
                setAgent("All");
              }}
            />
          ) : (
            <div className="flex w-full flex-col gap-8 p-4 md:p-6">
              {groups.map((g) => (
                <section key={g.label} aria-label={g.label} className="flex flex-col gap-3">
                  <h2 className="flex items-center justify-between gap-2 px-0.5 text-caption text-textMuted">
                    <span>{g.label}</span>
                    <span className="tabular-nums">{g.items.length}</span>
                  </h2>
                  <ul className="overflow-hidden rounded-lg border border-borderDark bg-card shadow-xs">
                    {g.items.map((c) => (
                      <Row
                        key={c.id}
                        c={c}
                        fav={favs.has(c.id)}
                        onStar={() => toggleFav(c.id)}
                        onOpen={() => openChat(c.agents[0], { mode: "drawer", title: c.title, handoff: handoffFor(c) })}
                      />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
