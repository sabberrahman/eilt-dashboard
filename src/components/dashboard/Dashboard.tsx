"use client";

// Dashboard (route /home): dashboard tabs, the card grid, Edit Cards mode and the Add card drawer.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Copy, GripVertical, LayoutDashboard, Pencil, Plus, RotateCcw, SquarePen, Trash2 } from "lucide-react";
import { cn } from "@/components/ui";
import { CARD_BY_ID, DEFAULT_DASHBOARDS, type CardDef, type Dashboard as Dash, type Placed } from "@/data/dashboard";
import { renderCard } from "./cards";
import { AddCardDrawer } from "./AddCardDrawer";
import { EmptyArt } from "./EmptyArt";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/overlay";

/* ── sizes ────────────────────────────────────────────────────── */

type Size = [number, number];

const METRIC_SIZES: Size[] = [[2, 2], [3, 2], [4, 2], [6, 2]];
const CHART_SIZES: Size[] = [[4, 4], [6, 4], [8, 4], [12, 4], [6, 6], [8, 6]];
const AGE_SIZES: Size[] = [[4, 2], [6, 2], [8, 2], [12, 2], ...CHART_SIZES];
const LIST_SIZES: Size[] = [[4, 4], [4, 6], [6, 4], [6, 6], [8, 4], [12, 4]];

function sizesFor(card: string): Size[] {
  if (card === "receivables") return AGE_SIZES;
  const k = CARD_BY_ID[card]?.kind;
  return k === "metric" ? METRIC_SIZES : k === "list" ? LIST_SIZES : CHART_SIZES;
}

/** Spans for the 12, 6 and 2 column grids. */
const spans = (w: number, h: number) =>
  ({ "--w": w, "--w6": Math.max(1, Math.round(w / 2)), "--w2": w >= 4 ? 2 : 1, "--h": h }) as React.CSSProperties;

let uidSeq = 0;
const newUid = () => `card-${Date.now().toString(36)}-${uidSeq++}`;

const clone = (list: Dash[]) => list.map((d) => ({ ...d, cards: d.cards.map((c) => ({ ...c })) }));

/* ── size menu icon ───────────────────────────────────────────── */

function SizeGlyph({ w, h }: { w: number; h: number }) {
  return (
    <span className="grid h-3.5 w-6 shrink-0 grid-rows-6 gap-px rounded-[3px] border border-borderDark p-px" style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))" }}>
      <span className="rounded-[1px] bg-textMuted" style={{ gridArea: `span ${h} / span ${w}` }} />
    </span>
  );
}

/* ── one grid cell ────────────────────────────────────────────── */

type Preview = { uid: string; w: number; h: number } | null;

function Cell({
  placed,
  editing,
  preview,
  flash,
  dragging,
  onPreview,
  onResize,
  onRemove,
  onDuplicate,
  onFlashEnd,
  onGrip,
  onEdge,
}: {
  placed: Placed;
  editing: boolean;
  preview: Preview;
  flash: boolean;
  dragging: boolean;
  onPreview: (p: Preview) => void;
  onResize: (w: number, h: number) => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onFlashEnd: () => void;
  onGrip: (e: React.PointerEvent) => void;
  onEdge: (e: React.PointerEvent, axis: "x" | "y" | "xy") => void;
}) {
  const def = CARD_BY_ID[placed.card];
  const pv = preview && preview.uid === placed.uid ? preview : null;
  const w = pv?.w ?? placed.w;
  const h = pv?.h ?? placed.h;
  const title = def?.title ?? placed.card;
  return (
    <div
      data-flip-id={placed.uid}
      data-card={placed.card}
      className={cn("dash-cell relative rounded-lg transition-opacity duration-(--motion-base)", flash && "card-flash", dragging && "opacity-60")}
      style={spans(w, h)}
      onAnimationEnd={(e) => {
        if (flash && e.target === e.currentTarget && e.animationName === "card-flash") onFlashEnd();
      }}
    >
      <div className={cn("size-full", editing && "pointer-events-none select-none")} inert={editing}>
        {renderCard(placed.card)}
      </div>
      {editing && (
        <div className="absolute inset-0 animate-fade rounded-lg border border-dashed border-textMuted/50 bg-appBg/30 transition-[background-color,border-color] duration-(--motion-base) dark:bg-appBg/20">
          <div
            title="Drag to resize"
            aria-hidden
            onPointerDown={(e) => onEdge(e, "x")}
            className="group/edge absolute top-3 -right-1.5 bottom-3 hidden w-3 cursor-ew-resize items-center justify-center md:flex"
          >
            <span className="h-8 w-1 rounded-full bg-textMuted/40 transition-[background-color,height] group-hover/edge:h-12 group-hover/edge:bg-highlight" />
          </div>
          <div
            title="Drag to resize"
            aria-hidden
            onPointerDown={(e) => onEdge(e, "y")}
            className="group/edge absolute right-3 -bottom-1.5 left-3 hidden h-3 cursor-ns-resize items-center justify-center md:flex"
          >
            <span className="h-1 w-8 rounded-full bg-textMuted/40 transition-[background-color,width] group-hover/edge:w-12 group-hover/edge:bg-highlight" />
          </div>
          <div
            title="Drag to resize"
            aria-hidden
            onPointerDown={(e) => onEdge(e, "xy")}
            className="absolute -right-1.5 -bottom-1.5 z-10 hidden size-4 cursor-nwse-resize items-end justify-end md:flex"
          >
            <span className="size-2.5 rounded-sm border-r-2 border-b-2 border-textMuted/60 transition-colors hover:border-highlight" />
          </div>
          <div className="absolute top-2 right-2 flex items-center gap-0.5 rounded-md border border-borderDark bg-appBg p-0.5 shadow-sm">
            <button
              type="button"
              aria-label={`Move ${title}`}
              aria-roledescription="draggable card"
              title="Drag to move"
              onPointerDown={onGrip}
              className="crm-focus flex size-7 cursor-grab touch-none items-center justify-center rounded text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary active:cursor-grabbing"
            >
              <GripVertical className="size-4" />
            </button>
            <DropdownMenu onOpenChange={(o) => !o && onPreview(null)}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={`Size of ${title}: ${placed.w}×${placed.h}`}
                  className="flex h-7 items-center gap-0.5 rounded px-1.5 text-caption text-textSecondary tabular-nums transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg"
                >
                  {w}×{h}
                  <ChevronDown className="size-3.5 text-textMuted" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={6} className="w-56">
                <DropdownMenuLabel>Columns × rows</DropdownMenuLabel>
                {sizesFor(placed.card).map(([sw, sh]) => (
                  <DropdownMenuItem
                    key={`${sw}x${sh}`}
                    icon={<SizeGlyph w={sw} h={sh} />}
                    selected={sw === w && sh === h}
                    onSelect={() => onResize(sw, sh)}
                    onPointerEnter={() => onPreview({ uid: placed.uid, w: sw, h: sh })}
                    onFocus={() => onPreview({ uid: placed.uid, w: sw, h: sh })}
                  >
                    <span className="tabular-nums">
                      {sw}×{sh}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <button
              type="button"
              aria-label={`Duplicate ${title}`}
              title="Duplicate"
              onClick={onDuplicate}
              className="flex size-7 items-center justify-center rounded text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <Copy className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Remove ${title}`}
              title="Remove"
              onClick={onRemove}
              className="flex size-7 items-center justify-center rounded text-textMuted transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
          {pv && (
            <span className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 animate-fade rounded-md bg-textPrimary px-2 py-1 text-caption font-medium text-appBg tabular-nums shadow-lg">
              {w}×{h}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* ── FLIP: cells glide to their new place when the layout changes ── */

function useFlip(grid: React.RefObject<HTMLDivElement | null>, key: string) {
  const rects = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    const el = grid.current;
    if (!el) return;
    const next = new Map<string, DOMRect>();
    el.querySelectorAll<HTMLElement>("[data-flip-id]").forEach((c) => {
      const id = c.dataset.flipId!;
      const r = c.getBoundingClientRect();
      next.set(id, r);
      const old = rects.current.get(id);
      if (!old) return;
      const dx = old.left - r.left;
      const dy = old.top - r.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      c.style.transition = "none";
      c.style.transform = `translate(${dx}px, ${dy}px)`;
      void c.offsetWidth;
      c.style.transition = "transform var(--motion-panel) var(--ease-smooth), opacity var(--motion-base)";
      c.style.transform = "";
    });
    rects.current = next;
  }, [grid, key]);
}

/* ── tabs ─────────────────────────────────────────────────────── */

function RenameInput({ value, onDone }: { value: string; onDone: (v: string | null) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [v, setV] = useState(value);
  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  return (
    <input
      ref={ref}
      aria-label="Dashboard name"
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => onDone(v)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onDone(v);
        if (e.key === "Escape") onDone(null);
      }}
      className="h-control w-[180px] shrink-0 rounded-md border border-textMuted bg-appBg px-2 text-label text-textPrimary outline-none"
    />
  );
}

/* ── page ─────────────────────────────────────────────────────── */

const STORE = "poneglyph.dashboards.v1";

export function Dashboard() {
  const [dashes, setDashes] = useState<Dash[]>(() => clone(DEFAULT_DASHBOARDS));
  const [active, setActive] = useState("overview");
  const [editing, setEditing] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // Keep edits across reloads, like the reference.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const saved = JSON.parse(raw) as { dashes: Dash[]; active: string };
        if (Array.isArray(saved.dashes) && saved.dashes.length) {
          setDashes(saved.dashes);
          if (saved.dashes.some((d) => d.id === saved.active)) setActive(saved.active);
        }
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORE, JSON.stringify({ dashes, active }));
  }, [loaded, dashes, active]);

  const dash = dashes.find((d) => d.id === active) ?? dashes[0];
  const onPage = useMemo(() => new Set(dash?.cards.map((c) => c.card)), [dash]);
  const layoutKey = `${dash?.id}|${dash?.cards.map((c) => `${c.uid}:${c.w}x${c.h}`).join(",")}|${preview ? `${preview.uid}${preview.w}${preview.h}` : ""}`;
  useFlip(grid, layoutKey);

  const update = useCallback(
    (fn: (cards: Placed[]) => Placed[]) => setDashes((ds) => ds.map((d) => (d.id === active ? { ...d, cards: fn(d.cards) } : d))),
    [active],
  );

  // The ring clears when its animation ends, so a slow first paint can't cut it short.
  const flashCard = (uid: string) => {
    setFlash(uid);
    window.setTimeout(() => setFlash((f) => (f === uid ? null : f)), 4000);
  };

  const addCard = (c: CardDef) => {
    const uid = newUid();
    update((cards) => [...cards, { uid, card: c.id, w: c.w, h: c.h }]);
    flashCard(uid);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => scroller.current?.querySelector(`[data-flip-id="${uid}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" })),
    );
  };

  const duplicateCard = (uid: string) => {
    const nu = newUid();
    update((cards) => {
      const i = cards.findIndex((c) => c.uid === uid);
      const copy = { ...cards[i], uid: nu };
      return [...cards.slice(0, i + 1), copy, ...cards.slice(i + 1)];
    });
    flashCard(nu);
  };

  /* dashboards */
  const addDashboard = () => {
    const id = `dash-${Date.now().toString(36)}`;
    setDashes((ds) => [...ds, { id, name: "Untitled dashboard", cards: [] }]);
    setActive(id);
    setRenaming(id);
  };
  const duplicateDashboard = () => {
    const id = `dash-${Date.now().toString(36)}`;
    setDashes((ds) => {
      const i = ds.findIndex((d) => d.id === active);
      const copy: Dash = { id, name: `${ds[i].name} copy`, cards: ds[i].cards.map((c) => ({ ...c, uid: newUid() })) };
      return [...ds.slice(0, i + 1), copy, ...ds.slice(i + 1)];
    });
    setActive(id);
  };
  const deleteDashboard = () => {
    setDashes((ds) => {
      if (ds.length < 2) return ds;
      const i = ds.findIndex((d) => d.id === active);
      const rest = ds.filter((d) => d.id !== active);
      setActive(rest[Math.max(0, i - 1)].id);
      return rest;
    });
  };
  const resetAll = () => {
    setDashes(clone(DEFAULT_DASHBOARDS));
    setActive("overview");
    setEditing(false);
  };
  const rename = (id: string, v: string | null) => {
    setRenaming(null);
    const name = v?.trim();
    if (name) setDashes((ds) => ds.map((d) => (d.id === id ? { ...d, name } : d)));
  };

  /* drag to move: live reorder under the pointer */
  const startMove = (uid: string) => (e: React.PointerEvent) => {
    e.preventDefault();
    setDrag(uid);
    const move = (ev: PointerEvent) => {
      const over = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-flip-id]");
      const target = over?.dataset.flipId;
      if (!target || target === uid) return;
      update((cards) => {
        const from = cards.findIndex((c) => c.uid === uid);
        const to = cards.findIndex((c) => c.uid === target);
        if (from < 0 || to < 0) return cards;
        const next = cards.slice();
        const [m] = next.splice(from, 1);
        next.splice(to, 0, m);
        return next;
      });
    };
    const up = () => {
      setDrag(null);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  /* drag an edge to resize: snaps to the card's allowed sizes */
  const startResize = (p: Placed) => (e: React.PointerEvent, axis: "x" | "y" | "xy") => {
    e.preventDefault();
    e.stopPropagation();
    const g = grid.current;
    if (!g) return;
    const cols = getComputedStyle(g).gridTemplateColumns.split(" ").length;
    const colUnit = (g.clientWidth + 16) / cols;
    const scale = 12 / cols;
    const x0 = e.clientX;
    const y0 = e.clientY;
    const options = sizesFor(p.card);
    let pick: Size = [p.w, p.h];
    const move = (ev: PointerEvent) => {
      const tw = axis === "y" ? p.w : p.w + ((ev.clientX - x0) / colUnit) * scale;
      const th = axis === "x" ? p.h : p.h + (ev.clientY - y0) / 80;
      let best = options[0];
      let bd = Infinity;
      for (const o of options) {
        const dist = Math.abs(o[0] - tw) + Math.abs(o[1] - th) * 1.5 + (axis === "x" && o[1] !== p.h ? 100 : 0) + (axis === "y" && o[0] !== p.w ? 100 : 0);
        if (dist < bd) {
          bd = dist;
          best = o;
        }
      }
      pick = best;
      setPreview({ uid: p.uid, w: best[0], h: best[1] });
    };
    const up = () => {
      setPreview(null);
      update((cards) => cards.map((c) => (c.uid === p.uid ? { ...c, w: pick[0], h: pick[1] } : c)));
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  if (!dash) return null;
  const empty = dash.cards.length === 0;

  return (
    <>
      <h1 className="sr-only">Home</h1>
      <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-3 border-b border-borderDark bg-appBg px-2">
        <div role="tablist" aria-label="Dashboards" className="flex min-w-0 grow items-center gap-1 overflow-x-auto py-1">
          {dashes.map((d) => {
            const on = d.id === active;
            if (renaming === d.id) return <RenameInput key={d.id} value={d.name} onDone={(v) => rename(d.id, v)} />;
            return (
              <div key={d.id} data-reorder-id={d.id} className={cn("flex h-control shrink-0 items-center rounded-md transition-colors", on ? "bg-panelBg" : "hover:bg-panelBg")}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  title={on ? "Double-click to rename" : undefined}
                  onClick={() => {
                    if (!on) {
                      setActive(d.id);
                      setPreview(null);
                    }
                  }}
                  onDoubleClick={() => on && setRenaming(d.id)}
                  className={cn("flex h-full items-center gap-2 pl-2", on ? "pr-1" : "pr-2.5")}
                >
                  <LayoutDashboard className="size-4 shrink-0 text-textMuted" />
                  <span className={cn("text-label leading-5 whitespace-nowrap", on ? "font-medium text-textPrimary" : "text-textSecondary")}>{d.name}</span>
                </button>
                {on && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={`${d.name} options`}
                        className="mr-1 flex size-5 items-center justify-center rounded text-textMuted transition-colors hover:bg-sidebarActive hover:text-textPrimary"
                      >
                        <ChevronDown className="size-3.5" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent sideOffset={6} className="w-56" onCloseAutoFocus={(e) => renaming && e.preventDefault()}>
                      <DropdownMenuItem icon={<SquarePen className="size-4 text-textMuted" />} onSelect={() => setRenaming(d.id)}>
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem icon={<Copy className="size-4 text-textMuted" />} onSelect={duplicateDashboard}>
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem icon={<RotateCcw className="size-4 text-textMuted" />} onSelect={resetAll}>
                        Reset all dashboards
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem icon={<Trash2 className="size-4" />} destructive disabled={dashes.length < 2} onSelect={deleteDashboard}>
                        Delete dashboard
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            );
          })}
          <div className="mx-1.5 hidden h-4 w-hairline shrink-0 bg-borderDark sm:block" />
          <button type="button" onClick={addDashboard} className="flex h-control shrink-0 items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
            <Plus className="size-4 shrink-0 text-textMuted" />
            <span className="hidden text-label leading-5 whitespace-nowrap text-textSecondary sm:inline">Add Dashboard</span>
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
              type="button"
              aria-pressed={editing}
              onClick={() => {
                setEditing((v) => !v);
                setPreview(null);
              }}
              className={cn(
                "flex h-control items-center gap-1.5 rounded-md border px-2.5 text-label transition-colors",
                editing ? "border-textPrimary bg-panelBg text-textPrimary" : "border-borderDark bg-appBg text-textSecondary shadow-xs hover:bg-panelBg",
              )}
            >
              {editing ? <Check className="size-4 shrink-0" /> : <Pencil className="size-4 shrink-0 text-textMuted" />}
              <span className="hidden whitespace-nowrap sm:inline">{editing ? "Done" : "Edit Cards"}</span>
            </button>
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
          >
            <Plus className="size-4 shrink-0" />
            Add Card
          </button>
        </div>
      </div>
      {editing && !empty && (
        <div className="flex shrink-0 animate-fade items-center gap-2 border-b border-borderDark bg-panelBg/50 px-4 py-2 text-caption text-textMuted">
          <span className="truncate">Drag a card by its handle to move it, or drag its right or bottom edge to resize it. Hover a size in the toolbar to preview it.</span>
        </div>
      )}
      <div key={dash.id} ref={scroller} className="min-h-0 flex-1 animate-fade overflow-y-auto">
        {empty ? (
          <div className="flex min-h-full flex-1 animate-fade-in flex-col items-center justify-center px-6 py-16 text-center whitespace-normal">
            <EmptyArt variant="dashboard" />
            <h2 className="text-subtitle leading-5.5 font-medium text-textPrimary">{dash.name} is empty</h2>
            <p className="mt-2 max-w-[340px] text-label leading-5 text-textMuted">Add metrics, charts and lists, then drag them into the layout you want.</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setDrawer(true)}
                className="crm-focus flex h-control-lg items-center gap-1.5 rounded-md bg-brand px-3.5 text-label font-medium text-brandFg transition-opacity hover:opacity-90"
              >
                <Plus className="size-4" />
                Add Card
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 md:p-6">
            <div ref={grid} className="dash-grid">
              {dash.cards.map((c) => (
                <Cell
                  key={c.uid}
                  placed={c}
                  editing={editing}
                  preview={preview}
                  flash={flash === c.uid}
                  dragging={drag === c.uid}
                  onPreview={setPreview}
                  onResize={(w, h) => {
                    setPreview(null);
                    update((cards) => cards.map((x) => (x.uid === c.uid ? { ...x, w, h } : x)));
                  }}
                  onRemove={() => update((cards) => cards.filter((x) => x.uid !== c.uid))}
                  onDuplicate={() => duplicateCard(c.uid)}
                  onFlashEnd={() => setFlash((f) => (f === c.uid ? null : f))}
                  onGrip={startMove(c.uid)}
                  onEdge={startResize(c)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <AddCardDrawer open={drawer} onClose={() => setDrawer(false)} target={dash.name} onPage={onPage} onAdd={addCard} />
    </>
  );
}
