"use client";

import { useState } from "react";
import Link from "next/link";
import { BellRing, Eye, FilePenLine, Link2, Send, Layers, PanelRightClose, PanelRightOpen, Pencil, RotateCcwClock } from "lucide-react";
import { DetailTabs } from "@/components/ui/tabs";
import { cn } from "@/components/ui/cn";
import type { QuoteDetail as Q } from "@/data/quotes-types";
import { AsideButton, DetailRows } from "./DetailRows";
import { icon } from "./icons";
import { StatusPill } from "./Pills";
import { CustomizePanel } from "./CustomizePanel";
import { DEFAULT_OPTIONS, QuotePaper, ZoomBar, type PaperOptions } from "./QuotePaper";
import { RecordTopBar } from "./RecordTopBar";
import { QUOTE_WORKFLOWS, WorkflowMenuItems } from "@/components/contracts/ContractMenus";
import { notify } from "./Toast";

function History({ items }: { items: Q["history"] }) {
  return (
    <ol className="flex animate-fade-in flex-col gap-0 px-5 py-5">
      {items.map((h, i) => {
        const I = icon(h.icon);
        return (
          <li key={i} className="relative flex gap-3 pb-5 last:pb-0">
            {i < items.length - 1 && <span aria-hidden className="absolute top-7 bottom-1 left-[13px] w-px bg-borderDark" />}
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-borderDark bg-card">
              <I className="size-3.5 text-textMuted" />
            </span>
            <span className="flex min-w-0 flex-col pt-0.5">
              <span className="text-label text-textPrimary">{h.text}</span>
              <span className="text-caption text-textMuted tabular-nums">{h.when}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const EDIT_TAB = "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors";

export function QuoteDetail({ q, prev, next }: { q: Q; prev?: string; next?: string }) {
  const [tab, setTab] = useState<"details" | "history">("details");
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [panel, setPanel] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [opts, setOpts] = useState<PaperOptions>(DEFAULT_OPTIONS);
  const draft = !!q.paper.editable;
  const editing = draft && mode === "edit";

  const onAction = (label: string) => {
    if (label === "Copy link") {
      navigator.clipboard?.writeText(location.href).catch(() => {});
      notify(<Link2 />, "Link copied");
    } else if (label === "Preview") setMode("preview");
    else if (label === "Send quote") notify(<Send />, `${q.id} sent to ${q.paper.preparedFor.person}`);
    else if (label === "Remind") notify(<BellRing />, `Reminder sent to ${q.paper.preparedFor.person}`);
  };

  return (
    <>
      <RecordTopBar
        icon={FilePenLine}
        list="Quotes"
        listHref="/quotes"
        noun="quote"
        title={q.id}
        prev={prev}
        next={next}
        workflowTitle="Run a workflow on this quote"
        workflows={<WorkflowMenuItems label="Run on this quote" items={QUOTE_WORKFLOWS} />}
      />
      <div className="flex min-h-0 w-full flex-1 animate-fade-in flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <aside className="flex w-full shrink-0 flex-col border-b border-borderDark lg:w-[var(--aside-w,391px)] lg:overflow-y-auto lg:border-r lg:border-b-0">
          <div className="flex flex-col gap-5 border-b border-borderDark p-5 pb-6">
            <span aria-hidden className="flex size-[48px] shrink-0 items-center justify-center rounded-lg border border-borderDark bg-panelBg">
              <FilePenLine className="size-5 text-textMuted" />
            </span>
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <h1 className="text-title leading-6 font-medium text-textPrimary">{q.title}</h1>
                <span className="flex flex-wrap items-center gap-2 text-label text-textMuted tabular-nums">
                  {q.id}
                  <StatusPill tone={q.tone} text={q.status} title={q.statusTitle} />
                </span>
              </div>
              <div className="flex flex-row flex-wrap items-center gap-2">
                {q.actions.map((a) => (
                  <AsideButton key={a.label} iconName={a.icon} label={a.label} primary={a.primary} onClick={() => onAction(a.label)} />
                ))}
              </div>
            </div>
          </div>
          <DetailTabs
            label="Quote"
            value={tab}
            onChange={setTab}
            items={[
              { value: "details", label: "Details", icon: Layers },
              { value: "history", label: "History", icon: RotateCcwClock, count: q.historyCount },
            ]}
          />
          {tab === "details" ? (
            <DetailRows rows={q.rows}>
              {q.versions && (
                <div className="mt-4 flex flex-col gap-2 px-2">
                  <span className="text-caption text-textMuted">Versions</span>
                  <ul className="flex flex-col overflow-hidden rounded-lg border border-borderDark bg-card">
                    {q.versions.map((v) => (
                      <li key={v.href} className="border-b border-borderDark last:border-b-0">
                        <Link
                          href={v.href}
                          aria-current={v.current ? "page" : undefined}
                          className={cn("flex items-center gap-2 px-3 py-2 text-label transition-colors hover:bg-panelBg", v.current && "bg-panelBg")}
                        >
                          <span className="w-8 text-textMuted tabular-nums">{v.v}</span>
                          <StatusPill tone={v.tone} text={v.status} title={v.title} />
                          <span className="ml-auto text-textSecondary tabular-nums">{v.total}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {q.footer && (
                <div className="mt-4 flex flex-wrap gap-1 px-2">
                  {q.footer.map((a) => {
                    const I = icon(a.icon);
                    const danger = a.icon === "trash";
                    return (
                      <button
                        key={a.label}
                        type="button"
                        className={cn(
                          "flex h-control items-center gap-1.5 rounded-md px-2 text-label text-textMuted transition-colors hover:bg-panelBg",
                          danger ? "hover:text-red-600 dark:hover:text-red-400" : "hover:text-textPrimary",
                        )}
                      >
                        <I className="size-3.5" />
                        {a.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </DetailRows>
          ) : (
            <History items={q.history} />
          )}
        </aside>
        <div className="relative hidden w-0 shrink-0 lg:block">
          <div role="separator" aria-orientation="vertical" aria-label="Resize profile panel" tabIndex={0} title="Drag to resize · double-click to reset" className="absolute inset-y-0 -left-1 z-20 w-2 cursor-ew-resize transition-colors outline-none hover:bg-textMuted/20 focus-visible:bg-textMuted/20" />
        </div>
        <section className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
          <div className="flex h-toolbar shrink-0 items-center gap-3 border-b border-borderDark px-4">
            {draft ? (
              <>
                <div role="tablist" aria-label="Quote" className="flex min-w-0 items-center gap-2 overflow-x-auto">
                  {(
                    [
                      ["edit", Pencil, "Edit"],
                      ["preview", Eye, "Preview"],
                    ] as const
                  ).map(([v, I, l]) => (
                    <button
                      key={v}
                      type="button"
                      role="tab"
                      aria-selected={mode === v}
                      onClick={() => setMode(v)}
                      className={cn(EDIT_TAB, mode === v ? "border-borderDark bg-panelBg text-textPrimary" : "border-transparent text-textSecondary hover:bg-panelBg")}
                    >
                      <I className="size-4 shrink-0 text-textMuted" />
                      <span className="text-label leading-5 whitespace-nowrap">{l}</span>
                    </button>
                  ))}
                </div>
                <span className="ml-auto hidden truncate text-caption text-textMuted sm:block">Changes save as you type</span>
                <button
                  type="button"
                  aria-pressed={panel}
                  aria-label={panel ? "Hide customize panel" : "Show customize panel"}
                  title={panel ? "Hide Customize" : "Show Customize"}
                  onClick={() => setPanel((p) => !p)}
                  className="-mr-1 hidden size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary md:flex"
                >
                  {panel ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
                </button>
              </>
            ) : (
              <>
                <span className="min-w-0 flex-1 truncate text-label text-textSecondary">{q.banner.text}</span>
                {q.banner.action && (
                  <button type="button" className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
                    {(() => {
                      const I = icon(q.banner.action.icon);
                      return <I className="size-4 shrink-0 text-textMuted" />;
                    })()}
                    <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{q.banner.action.label}</span>
                  </button>
                )}
              </>
            )}
          </div>
          <div className="flex min-h-0 flex-1">
            <div className="relative min-h-0 min-w-0 flex-1">
              <div className="size-full overflow-auto bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)] [background-size:18px_18px] px-6 py-8 sm:px-16">
                <QuotePaper q={q} editable={editing} opts={opts} zoom={zoom} />
              </div>
              <ZoomBar zoom={zoom} onZoom={setZoom} />
            </div>
            {draft && <CustomizePanel open={panel && mode === "edit"} opts={opts} onChange={setOpts} />}
          </div>
        </section>
      </div>
    </>
  );
}
