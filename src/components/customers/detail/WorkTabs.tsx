"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Download, ListFilter, Paperclip, Plus, SquarePen, Star } from "lucide-react";
import { avatarBg, cn } from "@/components/ui";
import type { BoardItem, BoardShape, CustomerDetail, TaskItem } from "@/data/customers-detail-types";
import { DOC_TONE, MESH, icon, text } from "../tones";
import { BoardsArt, EmailsArt, EmptyState, TasksArt } from "./Empty";
import { SectionHead } from "./RecordTabs";

/* ── Emails ── */

export function EmailsTab({ c }: { c: CustomerDetail }) {
  const k = c.emails;
  return (
    <div className="flex animate-fade-in flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <h3 className="grow px-1 text-label leading-5 text-textPrimary">{k.head?.title}</h3>
        <button
          type="button"
          className="flex h-control shrink-0 items-center gap-1.5 rounded-md bg-brand px-2.5 text-label whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90"
        >
          <SquarePen className="size-3.5" />
          New email
        </button>
      </div>
      {k.items?.length ? (
        <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark">
          {k.items.map((e) => (
            <li key={e.href} className="border-b border-borderDark last:border-b-0">
              <Link href={e.href} className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-panelBg">
                <span className="block shrink-0 rounded-full" style={{ width: 28, height: 28, ...(e.av ? avatarBg(e.av) : {}) }} />
                <span className="flex min-w-0 grow flex-col gap-0.5">
                  <span className="flex items-center gap-2">
                    <span className={cn("truncate text-label", e.unread ? "font-medium text-textPrimary" : "text-textSecondary")}>{e.name}</span>
                    {e.dot && <span aria-label="Unread" className="size-2 shrink-0 rounded-full bg-highlight" />}
                    <span className="ml-auto flex shrink-0 items-center gap-1.5 text-caption text-textMuted">
                      {e.clip && <Paperclip className="size-3" aria-label="Has files" />}
                      {e.sent && <span>{e.sent}</span>}
                      {e.when}
                    </span>
                  </span>
                  <span className="truncate text-label text-textPrimary">{e.subject}</span>
                  <span className="truncate text-caption text-textMuted">{e.preview}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          art={<EmailsArt m={k.empty?.meshes ?? [c.mesh]} />}
          title={k.empty?.title ?? "No emails yet"}
          text={k.empty?.text ?? ""}
          action={k.empty?.button ?? "Write the first one"}
          actionIcon={null}
        />
      )}
    </div>
  );
}

/* ── Tasks ── */

function TaskRow({ t, onToggle }: { t: TaskItem; onToggle: () => void }) {
  const Icon = icon(t.link?.icon);
  return (
    <li className={cn("flex min-h-11 items-center gap-3 border-b border-borderDark px-4 py-2 transition-opacity duration-(--motion-base)", t.done && "opacity-60")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={t.done}
        aria-label={`Mark "${t.title}" ${t.done ? "not done" : "done"}`}
        onClick={onToggle}
        className={cn(
          "crm-focus flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-[background-color,border-color] duration-(--motion-base) ease-smooth",
          t.done ? "border-brand bg-brand" : "border-textMuted/60 bg-card hover:border-textSecondary",
        )}
      >
        <svg viewBox="0 0 10 10" fill="none" className="size-2.5 text-brandFg" aria-hidden>
          <path
            d="M2 5.2 4.2 7.4 8 3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className="transition-[stroke-dashoffset] duration-(--motion-enter) ease-smooth"
            style={{ strokeDasharray: 1, strokeDashoffset: t.done ? 0 : 1 }}
          />
        </svg>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
        <span className={cn("min-w-0 truncate text-label leading-5 transition-colors duration-(--motion-base)", t.done ? "text-textMuted line-through" : "text-textPrimary")}>
          {t.title}
        </span>
        {t.link && (
          <span className="flex min-w-0 shrink-0">
            <Link
              href={t.link.href ?? "#"}
              title={t.link.title ?? undefined}
              className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg"
            >
              {t.link.mesh ? <span className={cn("size-3.5 shrink-0 rounded-chip", MESH[t.link.mesh])} /> : <Icon className="size-3.5 shrink-0 text-textMuted" />}
              <span className="truncate">{t.link.text}</span>
            </Link>
          </span>
        )}
      </div>
      {t.due && <span className={cn("shrink-0 text-caption whitespace-nowrap tabular-nums", text(t.due[1], "text-textSecondary"))}>{t.due[0]}</span>}
      {t.av ? <span title={t.who ?? undefined} className="size-5 shrink-0 rounded-full" style={avatarBg(t.av)} /> : null}
    </li>
  );
}

export function TasksTab({ c }: { c: CustomerDetail }) {
  const k = c.tasks;
  const [showDone, setShowDone] = useState(false);
  const [state, setState] = useState<Record<string, boolean>>({});
  const all = (showDone && k.all ? k.all : k.items).map((t) => ({ ...t, done: state[t.id] ?? t.done }));
  const doneCount = k.showDone?.match(/\d+/)?.[0];
  return (
    <div className="flex animate-fade-in flex-col gap-3 p-4">
      <SectionHead title={k.head?.title ?? ""} action="New task">
        {k.showDone && (
          <button
            type="button"
            aria-pressed={showDone}
            onClick={() => setShowDone((s) => !s)}
            className={cn("flex h-control items-center rounded-md px-2.5 text-label transition-colors hover:bg-panelBg", showDone ? "bg-panelBg text-textPrimary" : "text-textSecondary")}
          >
            {showDone ? "Hide done" : `Show done (${doneCount})`}
          </button>
        )}
      </SectionHead>
      {all.length ? (
        <div className="overflow-hidden rounded-lg border border-borderDark bg-card [&_li:last-child]:border-b-0">
          <div className="flex flex-col">
            <ul>
              {all.map((t) => (
                <TaskRow key={t.id} t={t} onToggle={() => setState((s) => ({ ...s, [t.id]: !t.done }))} />
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div>
          <EmptyState
            art={<TasksArt m={k.empty?.meshes ?? []} />}
            title={k.empty?.title ?? "No tasks yet"}
            text={k.empty?.text ?? ""}
            action={k.empty?.button ?? "New task"}
          />
        </div>
      )}
    </div>
  );
}

/* ── Documents ── */

function GhostTool({ icon: Icon, label }: { icon: typeof Plus; label: string }) {
  return (
    <button type="button" className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{label}</span>
    </button>
  );
}

export function DocumentsTab({ c }: { c: CustomerDetail }) {
  const k = c.documents;
  const [fav, setFav] = useState<Record<number, boolean>>({});
  return (
    <div className="flex animate-fade-in flex-col gap-5 p-4">
      <div className="flex flex-row flex-wrap items-center gap-1">
        <h3 className="grow px-1 text-label leading-5 text-textPrimary">{k.head?.title}</h3>
        <GhostTool icon={ArrowUpDown} label="Sort" />
        <GhostTool icon={ListFilter} label="Filter" />
        <div className="mx-1 h-4 w-hairline shrink-0 bg-borderDark" />
        <button
          type="button"
          aria-label="Download all"
          title="Download all"
          className="flex size-control shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg"
        >
          <Download className="size-4 shrink-0 text-textMuted" />
        </button>
        <div className="mx-1 h-4 w-hairline shrink-0 bg-borderDark" />
        <GhostTool icon={Plus} label="Add" />
      </div>
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {k.items.map((d, i) => {
          const Icon = icon(d.icon);
          const card = (
            <button
              type="button"
              className={cn(
                "crm-focus flex w-full flex-col items-start gap-4 rounded-lg border border-borderDark bg-card px-4.5 py-3.5 text-left transition-colors hover:bg-panelBg",
                !d.star && "animate-fade",
              )}
            >
              <Icon className={cn("size-5 shrink-0", (d.tone && DOC_TONE[d.tone]) || "text-textMuted")} />
              <span className="flex w-full min-w-0 flex-col gap-1.5">
                <span className="truncate text-label leading-5 text-textPrimary">{d.name}</span>
                <span className="truncate text-label leading-5 text-textMuted">{d.meta}</span>
              </span>
            </button>
          );
          if (!d.star) return <span key={i} className="contents">{card}</span>;
          return (
            <div key={i} className="group relative animate-fade">
              {card}
              <button
                type="button"
                aria-label={fav[i] ? "Remove from favorites" : "Add to favorites"}
                title={fav[i] ? "Remove from favorites" : "Add to favorites"}
                aria-pressed={!!fav[i]}
                onClick={() => setFav((f) => ({ ...f, [i]: !f[i] }))}
                className={cn(
                  "absolute top-2.5 right-2.5 flex size-7 shrink-0 items-center justify-center rounded-md transition-[opacity,background-color] hover:bg-panelBg focus-visible:opacity-100",
                  fav[i] ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                )}
              >
                <Star
                  className={cn(
                    "size-4 shrink-0 transition-[color,fill,transform] duration-(--motion-base) ease-smooth",
                    fav[i] ? "scale-110 fill-amber-400 text-amber-400" : "text-textMuted",
                  )}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Boards ── */

function Shape({ s }: { s: BoardShape }) {
  if (s.t === "rect") return <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={s.fill} stroke={s.stroke} strokeWidth={s.stroke ? 1.5 : undefined} fillOpacity={s.op} />;
  if (s.t === "ellipse") return <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={s.fill} stroke={s.stroke} strokeWidth={s.stroke ? 1.5 : undefined} />;
  if (s.t === "path") return <path d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.w ?? 1.5} />;
  return (
    <text x={s.x} fontFamily="Inter, ui-sans-serif, system-ui, sans-serif" fontSize={s.size} fontWeight={s.weight} fill={s.fill} textAnchor={s.anchor as "start" | "middle" | "end" | undefined}>
      {s.lines.map(([y, t], i) => (
        <tspan key={i} x={s.x} y={y}>
          {t}
        </tspan>
      ))}
    </text>
  );
}

function BoardCard({ b }: { b: BoardItem }) {
  return (
    <li>
      <Link
        href={b.href}
        className="group flex flex-col overflow-hidden rounded-xl border border-borderDark bg-card shadow-xs transition-[box-shadow,border-color] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-textMuted/40 focus-visible:outline-none"
      >
        <div className="relative aspect-[16/9] overflow-hidden border-b border-borderDark bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)] [background-size:12px_12px] [&_svg]:size-full">
          <div className="absolute inset-3">
            <svg viewBox={b.vb ?? "0 0 100 56"} preserveAspectRatio="xMidYMid meet" aria-hidden>
              {b.shapes.map((s, i) => (
                <Shape key={i} s={s} />
              ))}
            </svg>
          </div>
        </div>
        <span className="flex items-center gap-2 p-3">
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-label text-textPrimary">{b.title}</span>
            <span className="truncate text-caption text-textMuted">{b.when}</span>
          </span>
          {b.av ? <span aria-label={`Owner ${b.owner}`} title={b.owner ?? undefined} className="size-5 shrink-0 rounded-full" style={avatarBg(b.av)} /> : null}
        </span>
      </Link>
    </li>
  );
}

export function BoardsTab({ c }: { c: CustomerDetail }) {
  const k = c.boards;
  if (!k.items?.length)
    return (
      <EmptyState
        art={<BoardsArt m={k.empty?.meshes ?? [c.mesh]} />}
        title={k.empty?.title ?? "No boards yet"}
        text={k.empty?.text ?? ""}
        action={k.empty?.button ?? "New board for this customer"}
      />
    );
  return (
    <div className="flex animate-fade-in flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <h3 className="grow px-1 text-label leading-5 text-textPrimary">{k.head?.title}</h3>
        <button
          type="button"
          className="flex h-control items-center gap-1.5 rounded-md border border-borderDark px-2.5 text-label text-textPrimary transition-colors hover:bg-panelBg"
        >
          <Plus className="size-4 text-textMuted" />
          New board
        </button>
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {k.items.map((b) => (
          <BoardCard key={b.href} b={b} />
        ))}
      </ul>
    </div>
  );
}
