"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, ChevronDown, ListFilter, Plus } from "lucide-react";
import { avatarBg, cn } from "@/components/ui";
import type { Activity, CustomerDetail } from "@/data/customers-detail-types";
import { MESH, text } from "../tones";

function TaskCard({ t }: { t: NonNullable<Extract<Activity["body"], { task: unknown }>>["task"] }) {
  const [done, setDone] = useState(t.checked);
  return (
    <div className="flex items-center gap-3 rounded-lg border border-borderDark bg-card px-3 py-2.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`Mark "${t.title}" done`}
        onClick={() => setDone((d) => !d)}
        className={cn(
          "flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-colors",
          done ? "border-brand bg-brand" : "border-borderDark hover:border-textMuted",
        )}
      >
        {done && (
          <svg viewBox="0 0 10 10" fill="none" className="size-2.5 text-brandFg" aria-hidden>
            <path d="M2 5.2 4.2 7.4 8 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <span className={cn("min-w-0 flex-1 truncate text-label", done ? "text-textMuted line-through" : "text-textPrimary")}>{t.title}</span>
      <span className="hidden items-center gap-1.5 text-caption text-textSecondary sm:flex">
        {t.av ? <span className="flex shrink-0 rounded-full" style={{ width: 14, height: 14, ...avatarBg(t.av) }} /> : null}
        {t.who}
      </span>
      <span className={cn("flex shrink-0 items-center gap-1 text-caption", text(t.due[1]))}>
        <CalendarClock className="size-3.5" />
        {t.due[0]}
      </span>
    </div>
  );
}

function Item({ a }: { a: Activity }) {
  return (
    <li className="relative flex flex-col gap-2 pb-4 last:pb-0">
      {a.line && <span className="absolute top-6 bottom-0 left-[9.5px] w-px bg-borderDark" />}
      <div className="flex min-h-6 items-center gap-2">
        <span className="relative z-[1] flex size-5 shrink-0 items-center justify-center bg-appBg">
          {a.who?.av ? (
            <span className="flex shrink-0 rounded-full" style={{ width: 20, height: 20, ...avatarBg(a.who.av) }} />
          ) : (
            <span className={cn("size-4 rounded-chip", MESH[a.who?.mesh ?? 4])} />
          )}
        </span>
        <p className="min-w-0 flex-1 truncate text-label leading-5">
          {a.p.map((s, i) => {
            const sp = i ? " " : "";
            if (s[0] === "link")
              return (
                <span key={i}>
                  {sp}
                  <Link
                    href={s[2] ?? "#"}
                    className="text-textPrimary underline decoration-borderDark underline-offset-4 transition-colors hover:decoration-textMuted"
                  >
                    {s[1]}
                  </Link>
                </span>
              );
            return (
              <span key={i} className={s[0] === "b" ? "text-textPrimary" : "text-textMuted"}>
                {sp}
                {s[1]}
              </span>
            );
          })}
        </p>
        <span className="shrink-0 text-caption text-textMuted tabular-nums">
          {a.time[1] ? <span className={text(a.time[1])}>{a.time[0]}</span> : a.time[0]}
        </span>
      </div>
      {a.body && (
        <div className="pl-7">
          {"task" in a.body ? (
            <TaskCard t={a.body.task} />
          ) : (
            <div className="flex flex-col gap-1 rounded-lg border border-borderDark bg-card px-4 py-3">
              <p className="text-label leading-5 whitespace-pre-line text-textSecondary">{a.body.note}</p>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export function ActivitiesTab({ c }: { c: CustomerDetail }) {
  return (
    <div className="flex animate-fade-in flex-col gap-7 p-5">
      <div className="flex items-center gap-2">
        <h3 className="grow text-body leading-6 font-medium text-textPrimary">Activity</h3>
        <button
          type="button"
          className="flex h-control items-center gap-1.5 rounded-md border border-borderDark bg-appBg pr-2.5 pl-2 text-label text-textSecondary shadow-xs transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
        >
          <ListFilter className="size-4 text-textMuted" />
          Filters
        </button>
        <div className="flex h-control items-center rounded-md border border-borderDark bg-appBg shadow-xs">
          <button type="button" className="flex h-full items-center gap-1.5 rounded-l-md pr-2.5 pl-2 text-label text-textPrimary transition-colors hover:bg-panelBg">
            <Plus className="size-4 text-textMuted" />
            Log activity
          </button>
          <button
            type="button"
            aria-label="Choose what to log"
            className="flex h-full items-center rounded-r-md border-l border-borderDark px-1.5 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg"
          >
            <ChevronDown className="size-3.5 text-textMuted" />
          </button>
        </div>
      </div>
      {c.activities.map((s) => (
        <section key={s.label} aria-label={s.label} className="flex flex-col gap-3">
          <h4 className={cn("text-label leading-5 font-medium", s.tone === "amber" ? "text-amber-700 dark:text-amber-400" : "text-textPrimary")}>{s.label}</h4>
          <ol className="flex flex-col">
            {s.items.map((a, i) => (
              <Item key={i} a={a} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
