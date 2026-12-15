"use client";

import { Dialog as D } from "radix-ui";
import {
  Command,
  Ellipsis,
  FilePenLine,
  LifeBuoy,
  Link,
  Receipt,
  SquareCheck,
  Store,
  Target,
  Trash2,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AgentMark, type AgentName } from "@/components/marks/AgentMark";
import { cn } from "@/components/ui/cn";
import { FILTERS, GUIDE, INDEX, RECENT, type PaletteRow } from "@/data/command-palette";
import { KBD } from "./classes";
import { toast } from "./Toast";

const KIND_ICON: Record<string, React.ReactNode> = {
  contract: <FilePenLine className="size-4 text-textSecondary" />,
  quote: <FilePenLine className="size-4 text-textSecondary" />,
  task: <SquareCheck className="size-4 text-textSecondary" />,
  invoice: <Receipt className="size-4 text-textSecondary" />,
  lead: <Target className="size-4 text-textSecondary" />,
  person: <UserRound className="size-4 text-textSecondary" />,
  ticket: <LifeBuoy className="size-4 text-textSecondary" />,
};
const FILTER_ICON: Record<string, React.ReactNode> = {
  store: <Store className="size-4 text-textMuted" />,
  target: <Target className="size-4 text-textMuted" />,
  quote: <FilePenLine className="size-4 text-textMuted" />,
  ticket: <LifeBuoy className="size-4 text-textMuted" />,
  contract: <FilePenLine className="size-4 text-textMuted" />,
};

function RowIcon({ row }: { row: PaletteRow }) {
  if (row.mesh) return <span className={`size-6 rounded-md mesh-g${row.mesh}`} />;
  if (row.tile)
    return (
      <span className="flex size-6 items-center justify-center rounded-md text-caption font-medium text-white" style={{ background: row.tile }}>
        {row.title[0]}
      </span>
    );
  return KIND_ICON[row.kind] ?? null;
}

const ROW =
  "group/row flex h-15 cursor-pointer items-center gap-3.5 rounded-xl px-2.5 transition-colors duration-(--motion-fast) select-none data-[selected=true]:bg-panelBg";
const ICON_BOX = "flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-panelBg";
const ROW_ACTION =
  "flex size-control-lg items-center justify-center rounded-md border border-borderDark bg-appBg shadow-xs transition-colors hover:bg-panelBg focus-visible:ring-2 focus-visible:ring-textMuted/30 focus-visible:outline-none";

/**
 * ⌘K palette: 700px panel 10vh from the top, filter chips, numbered rows,
 * row actions on the highlighted row, an "Ask Rune" fallback and a guide
 * on "/". Keys: ↑ ↓ move, Return opens, Tab reaches actions, ⌘1–9 opens a
 * numbered row, Esc closes.
 */
export function CommandPalette({ open, onOpenChange, agent = "Rune" }: { open: boolean; onOpenChange: (o: boolean) => void; agent?: AgentName }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [chips, setChips] = useState<string[]>([]);
  const [sel, setSel] = useState(0);
  const [guide, setGuide] = useState(false);
  // Opened over a dialog or sheet (⌘K from inside one): rise above it instead of opening behind.
  const [over, setOver] = useState(false);
  useLayoutEffect(() => {
    if (open) setOver(!!document.querySelector("[data-slot=dialog-content], [data-slot=sheet-content]"));
  }, [open]);
  const [recent, setRecent] = useState(RECENT);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setQ("");
      setChips([]);
      setGuide(false);
      setSel(0);
    }
  }, [open]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    let r = s ? INDEX.filter((x) => `${x.title} ${x.detail} ${x.section}`.toLowerCase().includes(s)) : recent;
    if (chips.length) r = (s ? r : INDEX).filter((x) => chips.includes(x.section));
    return r.slice(0, 9);
  }, [q, chips, recent]);
  const ask = q.trim().length > 0;
  const total = rows.length + (ask ? 1 : 0);

  useEffect(() => setSel(0), [q, chips]);
  useEffect(() => {
    list.current?.querySelector(`[data-index="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const go = (i: number) => {
    if (i < rows.length) {
      onOpenChange(false);
      router.push(rows[i].href);
    } else if (ask) {
      onOpenChange(false);
      router.push(`/?ask=${encodeURIComponent(q.trim())}`);
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => (s + 1) % Math.max(total, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => (s - 1 + Math.max(total, 1)) % Math.max(total, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(sel);
    } else if (e.key === "/" && !q) {
      e.preventDefault();
      setGuide((g) => !g);
    } else if ((e.metaKey || e.ctrlKey) && /^[1-9]$/.test(e.key)) {
      e.preventDefault();
      go(Number(e.key) - 1);
    } else if (e.key === "Tab" && !e.shiftKey) {
      const first = list.current?.querySelector<HTMLButtonElement>(`[data-index="${sel}"] [data-row-action]`);
      if (first) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const label = guide ? "Guide" : q.trim() || chips.length ? "Best matches:" : "Recent results:";

  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay data-over={over || undefined} className="fixed inset-0 z-[80] data-[over]:z-[100] duration-(--motion-base) data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <D.Content
          aria-label="Search anything or enter a command"
          aria-describedby={undefined}
          data-over={over || undefined}
          className="fixed top-[10vh] left-1/2 z-[81] data-[over]:z-[101] flex max-h-[min(640px,82vh)] w-[min(700px,calc(100vw-24px))] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-borderDark bg-appBg shadow-[0_24px_80px_-16px_rgba(0,0,0,0.35)] outline-none duration-(--motion-base) ease-smooth data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.98] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]"
        >
          <D.Title className="sr-only">Search anything or enter a command</D.Title>
          <div className="flex max-h-[inherit] min-h-0 flex-1 flex-col" onKeyDown={onKey}>
            <div className="flex h-14 shrink-0 items-center gap-3 border-b border-borderDark px-5">
              <Command className="size-4.5 shrink-0 text-textMuted" />
              <input
                autoFocus
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setGuide(false);
                }}
                placeholder="Search anything or enter a command"
                role="combobox"
                aria-expanded
                aria-autocomplete="list"
                autoComplete="off"
                spellCheck={false}
                className="h-full min-w-0 flex-1 bg-transparent text-title text-textPrimary outline-none placeholder:text-textMuted"
              />
              <kbd className={cn(KBD, "hidden sm:flex")}>Return</kbd>
            </div>
            <div role="group" aria-label="Search in" className="flex shrink-0 items-center gap-2 overflow-x-auto px-5 pt-3.5 pb-1">
              {FILTERS.map((f) => {
                const on = chips.includes(f.key);
                return (
                  <span key={f.key} className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setChips((c) => (on ? c.filter((x) => x !== f.key) : [...c, f.key]))}
                      className={cn(
                        "flex h-button shrink-0 animate-fade items-center gap-1.5 rounded-md border px-2.5 text-label shadow-xs transition-colors duration-(--motion-fast)",
                        on ? "border-textPrimary/40 bg-panelBg text-textPrimary" : "border-borderDark bg-appBg text-textSecondary hover:bg-panelBg",
                      )}
                    >
                      {FILTER_ICON[f.icon]}
                      {f.key}
                    </button>
                  </span>
                );
              })}
              <button
                type="button"
                aria-label="More filters"
                className="ml-auto flex size-button shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg shadow-xs transition-colors hover:bg-panelBg"
              >
                <Ellipsis className="size-4 text-textMuted" />
              </button>
            </div>
            <p className="shrink-0 px-5 pt-3 pb-1.5 text-label text-textMuted">{label}</p>
            <div
              ref={list}
              role="listbox"
              aria-label="Suggestions"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_bottom,black_calc(100%-40px),transparent)] px-3 pb-6"
            >
              {guide ? (
                <ul className="flex animate-fade flex-col gap-1 px-2.5 pb-2">
                  {GUIDE.map((g) => (
                    <li key={g.key} className="flex items-center gap-4 rounded-lg py-2">
                      <kbd className={cn(KBD, "min-w-20 normal-case")}>{g.key === "Ask Rune" ? `Ask ${agent}` : g.key}</kbd>
                      <span className="text-label text-textSecondary">{g.key === "Ask Rune" ? `Anything that isn't a record goes to ${agent} as a question` : g.text}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  {rows.map((r, i) => (
                    <div
                      key={r.id}
                      role="option"
                      aria-selected={sel === i}
                      data-selected={sel === i}
                      data-index={i}
                      data-value={r.id}
                      onMouseMove={() => sel !== i && setSel(i)}
                      onClick={(e) => !(e.target as HTMLElement).closest("[data-row-action]") && go(i)}
                      className={ROW}
                    >
                      <span className={ICON_BOX}>
                        <RowIcon row={r} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-body leading-5 text-textPrimary">{r.title}</span>
                        <span className="flex min-w-0 items-center gap-1.5 text-label leading-5 text-textMuted">
                          <span className="shrink-0">{r.section}</span>
                          <span aria-hidden>•</span>
                          {r.dot && <span className={`size-2 shrink-0 rounded-full ${r.dot}`} />}
                          <span className="truncate">{r.detail}</span>
                        </span>
                      </span>
                      <span className="hidden shrink-0 items-center gap-1.5 sm:group-data-[selected=true]/row:flex sm:group-data-[selected=true]/row:animate-fade">
                        <button
                          type="button"
                          data-row-action
                          aria-label="Copy link"
                          title="Copy link"
                          onClick={() => {
                            navigator.clipboard?.writeText(location.origin + r.href).catch(() => {});
                            toast({ icon: <Link />, message: "Link copied" });
                          }}
                          className={ROW_ACTION}
                        >
                          <Link className="size-4 text-textSecondary" />
                        </button>
                        {!q && (
                          <button
                            type="button"
                            data-row-action
                            aria-label="Remove from recent"
                            title="Remove from recent"
                            onClick={() => setRecent((rs) => rs.filter((x) => x.id !== r.id))}
                            className={ROW_ACTION}
                          >
                            <Trash2 className="size-4 text-textSecondary" />
                          </button>
                        )}
                        <button
                          type="button"
                          data-row-action
                          onClick={() => go(i)}
                          className="flex h-control-lg items-center rounded-md bg-brand px-3.5 text-label font-medium text-brandFg shadow-xs transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-textMuted/40 focus-visible:outline-none"
                        >
                          Select
                        </button>
                      </span>
                      <kbd className={cn(KBD, "hidden sm:flex")}>{i + 1}</kbd>
                    </div>
                  ))}
                  {ask && (
                    <div
                      role="option"
                      aria-selected={sel === rows.length}
                      data-selected={sel === rows.length}
                      data-index={rows.length}
                      data-value="ask-agent"
                      onMouseMove={() => sel !== rows.length && setSel(rows.length)}
                      onClick={() => go(rows.length)}
                      className={ROW.replace("group/row ", "")}
                    >
                      <span className={ICON_BOX}>
                        <AgentMark agent={agent} className="size-4 shrink-0" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate text-body leading-5 text-textPrimary">
                          Ask {agent}: “ {q.trim()} ”
                        </span>
                        <span className="text-label leading-5 text-textMuted">Agent • answers from your records</span>
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="hidden h-12 shrink-0 items-center gap-5 border-t border-borderDark px-5 text-label text-textSecondary sm:flex">
              <span className="flex items-center gap-1.5">
                <kbd className={cn(KBD, "flex")}>↑</kbd>
                <kbd className={cn(KBD, "flex")}>↓</kbd>
                <span className="ml-1">Navigate</span>
              </span>
              <span className="flex items-center gap-2">
                <kbd className={cn(KBD, "flex")}>Return</kbd>
                Open
              </span>
              <span className="flex items-center gap-2">
                <kbd className={cn(KBD, "flex")}>Tab</kbd>
                Actions
              </span>
              <button type="button" onClick={() => setGuide((g) => !g)} className="flex items-center gap-2 transition-colors hover:text-textPrimary">
                <kbd className={cn(KBD, "flex")}>/</kbd>
                Guide
              </button>
              <button type="button" onClick={() => onOpenChange(false)} className="ml-auto flex items-center gap-2 transition-colors hover:text-textPrimary">
                <kbd className={cn(KBD, "flex")}>Esc</kbd>
                Close
              </button>
            </div>
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
