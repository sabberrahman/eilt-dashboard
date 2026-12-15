"use client";

import { useMemo, useRef, useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight, CircleCheck, Copy, Plus, Trash2, Undo2, Video } from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { toast } from "@/components/overlay";
import { TopBar } from "@/components/shell/TopBar";
import { cn } from "@/components/ui";
import { MEETINGS } from "@/data/meetings";
import { MeetingDrawer, type MeetingState } from "./MeetingDrawer";
import { MonthGrid } from "./MonthGrid";
import { NewMeetingDialog, type NewMeeting } from "./NewMeetingDialog";
import { MiniCalendar, meetingLink } from "./parts";
import { NOW_MIN, TODAY, addDays, addMonths, clock, month, monthStart, rangeLabel, shortDate, toHHMM, toMin, weekStart, year } from "./time";
import { WeekGrid } from "./WeekGrid";

type View = "week" | "month";
const ICON_BTN = "flex size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary";
const ASIDE_W = 280;

let created = 200;

export function MeetingsView() {
  const nowMin = NOW_MIN;
  const [meetings, setMeetings] = useState<MeetingState[]>(() =>
    MEETINGS.map((m) => ({ ...m, switches: [true, true, false] as [boolean, boolean, boolean], notes: [] })),
  );
  const [view, setView] = useState<View>("week");
  const [selected, setSelected] = useState(TODAY);
  const [miniShown, setMiniShown] = useState(monthStart(TODAY));
  const [openId, setOpenId] = useState<string | null>(null);
  const [lastId, setLastId] = useState<string | null>(null);
  const [wizard, setWizard] = useState<{ key: number; date: string; start: number } | null>(null);
  const [asideW, setAsideW] = useState(ASIDE_W);
  const resize = useRef<{ x: number; w: number } | null>(null);

  const isPast = (m: MeetingState) => m.date < TODAY || (m.date === TODAY && toMin(m.end) <= nowMin);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart(selected), i)), [selected]);
  const dated = useMemo(() => new Set(meetings.map((m) => m.date)), [meetings]);
  const upNext = meetings
    .filter((m) => m.date > TODAY || (m.date === TODAY && toMin(m.end) > nowMin))
    .sort((a, b) => a.date.localeCompare(b.date) || toMin(a.start) - toMin(b.start))
    .slice(0, 4);
  const current = meetings.find((m) => m.id === lastId) ?? null;

  const go = (d: string) => {
    setSelected(d);
    setMiniShown(monthStart(d));
  };
  const open = (id: string) => {
    setLastId(id);
    setOpenId(id);
  };
  const patch = (id: string, p: Partial<MeetingState>) => setMeetings((all) => all.map((m) => (m.id === id ? { ...m, ...p } : m)));

  const move = (id: string, date: string, start: number) => {
    const before = meetings.find((m) => m.id === id);
    if (!before) return;
    const dur = toMin(before.end) - toMin(before.start);
    patch(id, { date, start: toHHMM(start), end: toHHMM(start + dur) });
    toast({
      icon: <CircleCheck />,
      message: `Moved to ${shortDate(date)}, ${clock(start)}`,
      action: { label: "Undo", icon: <Undo2 />, onClick: () => patch(id, { date: before.date, start: before.start, end: before.end }) },
    });
  };

  const cancel = (m: MeetingState) => {
    const at = meetings.findIndex((x) => x.id === m.id);
    setOpenId(null);
    setMeetings((all) => all.filter((x) => x.id !== m.id));
    toast({
      icon: <Trash2 />,
      message: `${m.title} cancelled`,
      action: { label: "Undo", icon: <Undo2 />, onClick: () => setMeetings((all) => [...all.slice(0, at), m, ...all.slice(at)]) },
    });
  };

  const create = (n: NewMeeting, switches: [boolean, boolean, boolean]) => {
    const k = created++;
    const m: MeetingState = { ...n, id: `MT-${k}`, link: meetingLink(n.platform, k), switches, notes: [] };
    setMeetings((all) => [...all, m]);
    setWizard(null);
    go(m.date);
    setView("week");
    open(m.id);
    toast({ icon: <CalendarPlus />, message: `${m.title} · ${shortDate(m.date)}, ${clock(toMin(m.start))}` });
  };

  return (
    <>
      <TopBar icon={<Video className="size-4 shrink-0 text-textMuted" />} title="Meetings" />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col">
        <div className="box-border flex h-toolbar w-full shrink-0 items-center justify-between gap-3 border-b border-borderDark bg-appBg px-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <button type="button" onClick={() => go(TODAY)} className="h-control rounded-md border border-borderDark px-2.5 text-label text-textPrimary shadow-xs transition-colors hover:bg-panelBg">
              Today
            </button>
            <button type="button" aria-label="Previous" onClick={() => go(view === "week" ? addDays(selected, -7) : addMonths(selected, -1))} className={ICON_BTN}>
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" aria-label="Next" onClick={() => go(view === "week" ? addDays(selected, 7) : addMonths(selected, 1))} className={ICON_BTN}>
              <ChevronRight className="size-4" />
            </button>
            <span key={`${view}-${days[0]}`} className="ml-1 animate-fade truncate text-body font-medium text-textPrimary">
              {view === "week" ? rangeLabel(days[0]) : `${month(selected)} ${year(selected)}`}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <div role="tablist" aria-label="Calendar view" className="flex h-control rounded-md border border-borderDark p-0.5">
              {(["week", "month"] as View[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={cn("rounded px-2.5 text-label capitalize transition-colors", view === v ? "bg-panelBg text-textPrimary" : "text-textMuted hover:text-textSecondary")}
                >
                  {v}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setWizard({ key: Date.now(), date: TODAY, start: 600 })}
              className="hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 sm:flex"
            >
              <Plus className="size-4 shrink-0" />
              New meeting
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <div key={view} className="flex min-h-0 min-w-0 flex-1 animate-fade flex-col">
              {view === "week" ? (
                <WeekGrid
                  days={days}
                  meetings={meetings}
                  nowMin={nowMin}
                  isPast={isPast}
                  onOpen={open}
                  onMove={move}
                  onSlot={(date, start) => setWizard({ key: Date.now(), date, start })}
                />
              ) : (
                <MonthGrid
                  shown={selected}
                  meetings={meetings}
                  onOpen={open}
                  onDay={(d) => {
                    go(d);
                    setView("week");
                  }}
                />
              )}
            </div>
          </div>

          <aside className="relative hidden shrink-0 border-l border-borderDark xl:flex" style={{ width: asideW }}>
            <div
              aria-hidden
              title="Drag to resize · double-click to reset"
              onDoubleClick={() => setAsideW(ASIDE_W)}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                resize.current = { x: e.clientX, w: asideW };
              }}
              onPointerMove={(e) => resize.current && setAsideW(Math.min(420, Math.max(240, resize.current.w - (e.clientX - resize.current.x))))}
              onPointerUp={() => (resize.current = null)}
              className="group/edge absolute top-0 -left-1 z-20 flex h-full w-2 cursor-ew-resize justify-center"
            >
              <span className="h-full w-px transition-colors group-hover/edge:bg-textMuted/50" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
              <MiniCalendar shown={miniShown} onShown={setMiniShown} selected={selected} onSelect={go} hasMeetings={(d) => dated.has(d)} />
              <div className="flex flex-col gap-2.5">
                <span className="px-1 text-caption text-textMuted">Up next</span>
                {upNext.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => open(m.id)}
                    style={{ animationDelay: `${i * 50}ms` }}
                    className="flex animate-[nw-rise_400ms_var(--ease-smooth)_both] gap-3 rounded-lg border border-borderDark bg-card p-3 text-left shadow-xs transition-[border-color,box-shadow] hover:border-textMuted/40 hover:shadow-sm"
                  >
                    <span className={cn("mt-1 w-1 shrink-0 self-stretch rounded-full", { emerald: "bg-emerald-500", blue: "bg-blue-500", violet: "bg-violet-500" }[m.color])} />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-label font-medium text-textPrimary">{m.title}</span>
                      <span className="text-caption text-textMuted tabular-nums">
                        {m.date === TODAY ? "Today" : shortDate(m.date)} · {clock(toMin(m.start))}
                      </span>
                      <span className="flex items-center gap-1.5 text-caption text-textSecondary">
                        <span className={`size-3.5 rounded mesh-g${m.customer.mesh}`} />
                        <span className="truncate">{m.customer.name}</span>
                        {m.agent && <AgentMark agent={m.agent} className="ml-auto size-3.5 shrink-0" />}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <MeetingDrawer
        open={!!openId}
        meeting={current}
        past={!!current && isPast(current)}
        onClose={() => setOpenId(null)}
        onChange={(p) => current && patch(current.id, p)}
        onCopy={() => {
          if (current) navigator.clipboard?.writeText(`https://${current.link}`).catch(() => {});
          toast({ icon: <Copy />, message: "Meeting link copied" });
        }}
        onCancel={() => current && cancel(current)}
      />

      {wizard && <NewMeetingDialog key={wizard.key} seed={wizard} meetings={meetings} onClose={() => setWizard(null)} onCreate={create} />}
    </>
  );
}
