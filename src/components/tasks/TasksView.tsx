"use client";

// The Tasks page: status tabs, owner and layout toggles, then Cards, Kanban or Table.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown, CircleArrowDown, Group, Kanban, LayoutGrid, Link2, List, ListFilter, Plus, Rows3, Settings2, SquareCheck,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { FilterTabs } from "@/components/ui/tabs";
import { cn } from "@/components/ui/cn";
import { ME, OWNERS, TASKS, ownerName, type Task } from "@/data/tasks";
import { BUCKETS, DROP_DUE, bucketOf, byDoneDate, byDue, byId, dueText, inStatus, type Bucket, type Status } from "./logic";
import { TaskCard, TaskRow, type TaskActions } from "./TaskCard";
import { Board, type Column } from "./Board";
import { NewTaskDrawer } from "./NewTaskDrawer";
import { ManageViewDrawer, MvGroup, MvOptions, MvRow, MvSection, MvSwitch, Flash } from "./ManageView";
import { EmptySearch } from "./EmptySearch";
import { PageSearch } from "./PageSearch";
import { useFlip } from "./useFlip";

type Layout = "cards" | "kanban" | "table";
type SortKey = "default" | "due" | "title" | "owner" | "created";

const STATUSES: { value: Status; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "due", label: "Due now" },
  { value: "upcoming", label: "Upcoming" },
  { value: "done", label: "Done" },
];

const LAYOUTS: { value: Layout; label: string; icon: typeof LayoutGrid; aria: string }[] = [
  { value: "cards", label: "Cards", icon: LayoutGrid, aria: "Cards view" },
  { value: "kanban", label: "Kanban", icon: Kanban, aria: "Kanban view" },
  { value: "table", label: "Table", icon: List, aria: "Table view" },
];

const SORTS: { value: SortKey; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "due", label: "Due date" },
  { value: "title", label: "Title" },
  { value: "owner", label: "Owner" },
  { value: "created", label: "Created" },
];

/** Columns a status shows on the board (Done always last). */
const BOARD_BUCKETS: Record<Status, Bucket[]> = {
  open: ["overdue", "today", "week", "later"],
  due: ["overdue", "today"],
  upcoming: ["week", "later"],
  done: [],
};

const LEAVE_MS = 750;
const VIEW_KEY = "poneglyph:views:tasks";

const SEG = "rounded px-2.5 text-caption transition-colors";
const SEG_ON = "bg-panelBg text-textPrimary";
const SEG_OFF = "text-textMuted hover:text-textSecondary";

function matches(t: Task, q: string) {
  if (!q) return true;
  const s = q.toLowerCase();
  return [t.title, t.sub, t.ref.label, ownerName(t.owner)].some((v) => v.toLowerCase().includes(s));
}

export function TasksView() {
  const [tasks, setTasks] = useState<Task[]>(TASKS);
  const [status, setStatus] = useState<Status>("open");
  const [mine, setMine] = useState(false);
  const [layout, setLayout] = useState<Layout>("cards");
  const [boardGroup, setBoardGroup] = useState<"due" | "owner">("due");
  const [grouped, setGrouped] = useState(true);
  const [sort, setSort] = useState<SortKey>("default");
  const [desc, setDesc] = useState(false);
  const [q, setQ] = useState("");
  const [leaving, setLeaving] = useState<Set<string>>(() => new Set());
  const [drawer, setDrawer] = useState<null | "new" | "view">(null);
  const [flash, setFlash] = useState<null | "copy" | "export">(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  // The view (layout, grouping, sort) is remembered per browser, like the reference.
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(VIEW_KEY) ?? "null");
      if (v) {
        if (LAYOUTS.some((l) => l.value === v.layout)) setLayout(v.layout);
        if (typeof v.grouped === "boolean") setGrouped(v.grouped);
        if (SORTS.some((x) => x.value === v.sort)) setSort(v.sort);
        if (typeof v.desc === "boolean") setDesc(v.desc);
      }
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (restored) localStorage.setItem(VIEW_KEY, JSON.stringify({ layout, grouped, sort, desc }));
  }, [restored, layout, grouped, sort, desc]);

  const pool = useMemo(() => tasks.filter((t) => (!mine || t.owner === ME) && matches(t, q)), [tasks, mine, q]);
  const counts = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s.value, pool.filter((t) => inStatus(t, s.value)).length])) as Record<Status, number>, [pool]);

  const order = useCallback(
    (list: Task[]) => {
      const base = status === "done" ? byDoneDate : byDue;
      const cmp = (a: Task, b: Task) => {
        if (sort === "title") return a.title.localeCompare(b.title) || base(a, b);
        if (sort === "owner") return ownerName(a.owner).localeCompare(ownerName(b.owner)) || base(a, b);
        if (sort === "created") return byId(a, b);
        if (sort === "due") return byDue(a, b);
        return base(a, b);
      };
      const sorted = [...list].sort((a, b) => (desc && sort !== "default" ? -cmp(a, b) : cmp(a, b)));
      // Tasks that were just ticked (or unticked) sink to the end of their group before they leave.
      return [...sorted.filter((t) => !leaving.has(t.id)), ...sorted.filter((t) => leaving.has(t.id))];
    },
    [status, sort, desc, leaving],
  );

  const visible = useMemo(() => pool.filter((t) => inStatus(t, status) || leaving.has(t.id)), [pool, status, leaving]);

  const sections = useMemo(() => {
    if (status === "done" || !grouped) return [{ key: "all", label: "", tasks: order(visible) }];
    return BUCKETS.map((b) => ({ key: b.key, label: b.section, tasks: order(visible.filter((t) => bucketOf(t.due) === b.key)) })).filter((s) => s.tasks.length);
  }, [visible, status, grouped, order]);

  const columns = useMemo<Column[]>(() => {
    const inView = pool.filter((t) => inStatus(t, status));
    if (boardGroup === "owner") {
      return OWNERS.map((o) => ({ key: `owner:${o.n}`, name: o.name, avatar: o.n, tasks: inView.filter((t) => t.owner === o.n).sort(byId) }));
    }
    const open = pool.filter((t) => !t.done && inStatus(t, status === "done" ? "open" : status));
    return [
      ...BOARD_BUCKETS[status].map((k) => {
        const b = BUCKETS.find((x) => x.key === k)!;
        return { key: k, name: b.column, dot: b.dot, tasks: open.filter((t) => bucketOf(t.due) === k).sort(byId) };
      }),
      { key: "done", name: "Done", dot: "bg-green-500", tasks: pool.filter((t) => t.done).sort(byId) },
    ];
  }, [pool, status, boardGroup]);

  const update = (id: string, patch: Partial<Task>) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const actions: TaskActions = {
    toggle: (id) => {
      const t = tasks.find((x) => x.id === id);
      if (!t) return;
      update(id, { done: !t.done });
      setLeaving((s) => new Set(s).add(id));
      later(
        () =>
          setLeaving((s) => {
            const n = new Set(s);
            n.delete(id);
            return n;
          }),
        LEAVE_MS,
      );
    },
    move: (id, due) => update(id, { due, done: false }),
  };

  const onDrop = useCallback((id: string, key: string) => {
    if (key.startsWith("owner:")) return update(id, { owner: Number(key.slice(6)) });
    if (key === "done") return update(id, { done: true });
    update(id, { done: false, due: DROP_DUE[key as Bucket] });
  }, []);

  const scroller = useRef<HTMLDivElement>(null);
  useFlip(scroller, sections.map((s) => s.key + ":" + s.tasks.map((t) => t.id).join(",")).join("|"), `${layout}|${status}|${mine}|${grouped}|${sort}|${desc}|${q}`);

  const ping = (f: "copy" | "export") => {
    setFlash(f);
    later(() => setFlash((x) => (x === f ? null : x)), 2000);
  };

  const exportCsv = () => {
    const rows = [["ID", "Task", "Linked to", "Due", "Owner"], ...visible.map((t) => [t.id, t.title, t.sub, dueText(t), ownerName(t.owner)])];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "tasks.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    ping("export");
  };

  const nextId = `TK-${String(tasks.reduce((m, t) => Math.max(m, Number(t.id.slice(3))), 0) + 1).padStart(3, "0")}`;
  const empty = q && visible.length === 0 && layout !== "kanban";
  const statusLabel = STATUSES.find((s) => s.value === status)!.label;

  return (
    <>
      <TopBar
        icon={<SquareCheck className="size-4 shrink-0 text-textMuted" />}
        title="Tasks"
        center={<PageSearch value={q} onChange={setQ} placeholder="Search tasks" scope="tasks" />}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-4 border-b border-borderDark bg-appBg px-2">
          <FilterTabs
            label="Task status"
            value={status}
            onChange={setStatus}
            items={STATUSES.map((s) => ({ value: s.value, label: s.label, count: counts[s.value] }))}
          />
          <div className="flex shrink-0 items-center gap-2">
            <div role="group" aria-label="Owner" className="hidden h-control rounded-md border border-borderDark p-0.5 sm:flex">
              {[false, true].map((m) => (
                <button key={String(m)} type="button" aria-pressed={mine === m} onClick={() => setMine(m)} className={cn(SEG, mine === m ? SEG_ON : SEG_OFF)}>
                  {m ? "Mine" : "Everyone"}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Layout" className="flex h-control rounded-md border border-borderDark p-0.5">
              {LAYOUTS.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  aria-label={l.aria}
                  title={l.aria}
                  aria-pressed={layout === l.value}
                  onClick={() => setLayout(l.value)}
                  className={cn("flex w-7 items-center justify-center rounded transition-colors", layout === l.value ? SEG_ON : SEG_OFF)}
                >
                  <l.icon className="size-3.5" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setDrawer(drawer === "view" ? null : "view")}
              className="hidden h-control shrink-0 cursor-pointer flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg md:flex"
            >
              <Settings2 className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 whitespace-nowrap text-textSecondary">Edit View</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawer("new")}
              className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40 md:flex"
            >
              <Plus className="size-4 shrink-0" />
              New task
            </button>
          </div>
        </div>

        {layout === "kanban" ? (
          <Board key={`${status}|${mine}`} columns={columns} groupBy={boardGroup} onGroupBy={setBoardGroup} onDrop={onDrop} actions={actions} leaving={new Set()} />
        ) : (
          <div ref={scroller} key={layout} className="min-h-0 flex-1 animate-fade overflow-y-auto">
            {empty ? (
              <EmptySearch title="No tasks match" text="Try a word from the task, an owner or a company." onClear={() => setQ("")} />
            ) : layout === "cards" ? (
              <div className="flex flex-col gap-8 p-4 md:p-6">
                {sections.map((s) =>
                  s.label ? (
                    <section key={s.key} aria-label={s.label} className="flex flex-col gap-3">
                      <h3 className="flex items-center gap-2 px-0.5 text-caption text-textMuted">
                        <span className={cn(s.key === "overdue" && "text-red-600 dark:text-red-400")}>{s.label}</span>
                        <span className="tabular-nums">{s.tasks.length}</span>
                      </h3>
                      <CardGrid tasks={s.tasks} actions={actions} leaving={leaving} />
                    </section>
                  ) : (
                    <CardGrid key={s.key} tasks={s.tasks} actions={actions} leaving={leaving} />
                  ),
                )}
              </div>
            ) : (
              <div className="flex flex-col">
                {sections.map((s) =>
                  s.label ? (
                    <section key={s.key} aria-label={s.label}>
                      <h3 className="sticky top-0 z-10 flex h-8 items-center gap-2 border-b border-borderDark bg-appBg/90 px-4 text-caption text-textMuted backdrop-blur">
                        <span className={cn(s.key === "overdue" && "text-red-600 dark:text-red-400")}>{s.label}</span>
                        <span className="tabular-nums">{s.tasks.length}</span>
                      </h3>
                      <ul>
                        {s.tasks.map((t) => (
                          <TaskRow key={t.id} task={t} actions={actions} leaving={leaving.has(t.id)} />
                        ))}
                      </ul>
                    </section>
                  ) : (
                    <ul key={s.key}>
                      {s.tasks.map((t) => (
                        <TaskRow key={t.id} task={t} actions={actions} leaving={leaving.has(t.id)} />
                      ))}
                    </ul>
                  ),
                )}
              </div>
            )}
          </div>
        )}

        <NewTaskDrawer
          open={drawer === "new"}
          onClose={() => setDrawer(null)}
          nextId={nextId}
          onAdd={(t) => setTasks((ts) => [...ts, t])}
        />
        <ManageViewDrawer
          open={drawer === "view"}
          onClose={() => setDrawer(null)}
          titles={{ layout: "Layout", filter: "Filter", sort: "Sort", group: "Group" }}
          render={(page, go) => {
            if (page === "root")
              return (
                <div className="flex flex-col gap-3 overflow-y-auto p-3">
                  <MvGroup>
                    <MvRow icon={Rows3} label="Layout" value={LAYOUTS.find((l) => l.value === layout)!.label} onClick={() => go("layout")} />
                    <MvRow
                      icon={Link2}
                      label="Copy Link"
                      onClick={() => {
                        navigator.clipboard?.writeText(location.href).catch(() => {});
                        ping("copy");
                      }}
                      after={flash === "copy" && <Flash>Copied</Flash>}
                    />
                  </MvGroup>
                  <MvGroup>
                    <MvRow icon={ListFilter} label="Filter" value={statusLabel} onClick={() => go("filter")} />
                    <MvRow icon={ArrowUpDown} label="Sort" value={sort === "default" ? "None" : `${SORTS.find((s) => s.value === sort)!.label} ${desc ? "↓" : "↑"}`} onClick={() => go("sort")} />
                    <MvRow icon={Group} label="Group" value={grouped ? "Due date" : "None"} onClick={() => go("group")} />
                  </MvGroup>
                  <MvGroup>
                    <MvRow icon={CircleArrowDown} label="Export Table" onClick={exportCsv} after={flash === "export" && <Flash>Downloaded</Flash>} />
                  </MvGroup>
                </div>
              );
            if (page === "layout")
              return (
                <div className="overflow-y-auto p-3">
                  <MvSection>
                    <MvOptions options={LAYOUTS.map((l) => ({ value: l.value, label: l.label, icon: l.icon }))} value={layout} onChange={setLayout} />
                  </MvSection>
                </div>
              );
            if (page === "group")
              return (
                <div className="overflow-y-auto p-3">
                  <MvSection>
                    <MvOptions
                      options={[
                        { value: "due", label: "Due date", sub: "Overdue, today, this week, later" },
                        { value: "none", label: "None" },
                      ]}
                      value={grouped ? "due" : "none"}
                      onChange={(v) => setGrouped(v === "due")}
                    />
                  </MvSection>
                </div>
              );
            if (page === "filter")
              return (
                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
                  <MvSection label="Status">
                    <MvOptions
                      label="Status"
                      options={STATUSES.map((s) => ({ value: s.value, label: s.label, sub: `${counts[s.value]} tasks` }))}
                      value={status}
                      onChange={setStatus}
                    />
                  </MvSection>
                  <MvSection label="Owner">
                    <MvOptions
                      label="Owner"
                      options={[
                        { value: "everyone", label: "Everyone" },
                        { value: "mine", label: "Mine", sub: ownerName(ME) },
                      ]}
                      value={mine ? "mine" : "everyone"}
                      onChange={(v) => setMine(v === "mine")}
                    />
                  </MvSection>
                </div>
              );
            return (
              <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
                <MvSection label="Sort by">
                  <MvOptions label="Sort by" options={SORTS} value={sort} onChange={setSort} />
                </MvSection>
                <MvSection label="Direction">
                  <MvSwitch
                    label="Descending"
                    sub={sort === "default" ? "Pick a field to sort by first" : "Largest or latest first"}
                    checked={desc}
                    disabled={sort === "default"}
                    onChange={setDesc}
                  />
                </MvSection>
              </div>
            );
          }}
        />
      </div>
    </>
  );
}

function CardGrid({ tasks, actions, leaving }: { tasks: Task[]; actions: TaskActions; leaving: Set<string> }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {tasks.map((t) => (
        <TaskCard key={t.id} task={t} actions={actions} leaving={leaving.has(t.id)} />
      ))}
    </ul>
  );
}
