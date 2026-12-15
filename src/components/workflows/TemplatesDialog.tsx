"use client";

// "Workflow templates": categories on the left, a searchable grid of ready-made workflows on the right.
// Picking one shows its flow and details; "Use template" opens it as a draft in the builder.
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LayoutTemplate, Search, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/overlay";
import { TEMPLATES, TEMPLATE_CATEGORIES, type WfTemplate } from "@/data/workflows-library";
import { VerticalFlow } from "./canvas";
import { draftFromTemplate } from "./drafts";
import { ToneTile } from "./icons";
import { layout, toCanvasNode } from "./model";
import { createDraft } from "./store";

/** Opens a template as a new draft and returns its builder path. */
export function openTemplate(t: WfTemplate) {
  return `/workflows/${createDraft(draftFromTemplate(t))}`;
}

function Preview({ t, onBack, onUse }: { t: WfTemplate; onBack: () => void; onUse: () => void }) {
  const lay = useMemo(() => layout(draftFromTemplate(t).steps, "y"), [t]);
  return (
    <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto md:grid-cols-[1fr_300px]">
      <div className="flex min-w-0 flex-col gap-3">
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 self-start rounded-md px-1 text-label text-textSecondary transition-colors hover:text-textPrimary">
          <ArrowLeft className="size-4" />
          All templates
        </button>
        <div className="flex h-[min(460px,calc(100dvh-280px))] min-h-64 animate-fade-in flex-col overflow-hidden rounded-xl border border-borderDark bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1px,transparent_1.2px)] bg-[size:18px_18px]">
          <div className="min-h-0 flex-1 overflow-auto">
            <VerticalFlow
              nodes={lay.nodes.map((f, i) => toCanvasNode(f, i))}
              edges={lay.edges}
              labels={lay.labels}
              width={lay.width}
              height={lay.height}
              tails={lay.tails}
            />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4 md:pt-9">
        <div className="flex flex-col gap-1">
          <span className="flex items-center gap-1.5 text-caption text-textMuted">
            <LayoutTemplate className="size-3.5" />
            {t.category}
          </span>
          <h3 className="text-title leading-7 font-medium text-textPrimary">{t.title}</h3>
          <p className="text-label text-textSecondary">{t.desc}</p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-caption text-textMuted">When to use it</span>
          <p className="text-label text-textPrimary">{t.when}</p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-caption text-textMuted">Starts when</span>
          <p className="text-label text-textPrimary">{t.starts}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-caption text-textMuted">Steps</span>
          <ul className="flex flex-wrap gap-1.5">
            {t.steps.map(([title], i) => (
              <li key={i} className="rounded-full border border-borderDark px-2.5 py-0.5 text-caption text-textSecondary">
                {title}
              </li>
            ))}
          </ul>
        </div>
        <button type="button" onClick={onUse} className="mt-auto h-control-lg rounded-lg bg-brand px-3.5 text-label font-medium text-brandFg">
          Use template
        </button>
      </div>
    </div>
  );
}

export function TemplatesDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const [cat, setCat] = useState<string>("All");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<WfTemplate | null>(null);
  const cats = ["All", ...TEMPLATE_CATEGORIES];
  const count = (c: string) => (c === "All" ? TEMPLATES.length : TEMPLATES.filter((t) => t.category === c).length);
  const shown = TEMPLATES.filter(
    (t) => (cat === "All" || t.category === cat) && (!q || `${t.title} ${t.desc}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setPicked(null);
      }}
    >
      <DialogContent
        size="md"
        className="gap-4 p-5"
        style={{ width: "min(1040px, calc(100vw - 32px))", maxHeight: "min(640px, calc(100dvh - 48px))" }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-title leading-7 font-medium text-textPrimary">Workflow templates</DialogTitle>
            <DialogDescription className="text-label text-textMuted">
              Ready-made workflows. Each opens as a draft you can change before you publish it.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close"
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </DialogClose>
        </div>
        {picked ? (
          <Preview t={picked} onBack={() => setPicked(null)} onUse={() => router.push(openTemplate(picked))} />
        ) : (
        <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-[180px_1fr]">
          <nav aria-label="Categories" className="flex gap-1 overflow-x-auto md:flex-col">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className="flex h-control-lg shrink-0 items-center gap-2 rounded-lg px-2.5 text-left text-label whitespace-nowrap text-textSecondary transition-colors hover:bg-panelBg aria-pressed:bg-panelBg aria-pressed:text-textPrimary"
              >
                <span className="flex-1">{c}</span>
                <span className="text-caption text-textMuted tabular-nums">{count(c)}</span>
              </button>
            ))}
          </nav>
          <div className="flex min-h-0 flex-col gap-3">
            <label className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-borderDark px-3 focus-within:border-textMuted">
              <Search className="size-4 shrink-0 text-textMuted" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search templates"
                aria-label="Search templates"
                className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
              />
            </label>
            <ul className="-mx-1 grid min-h-0 grid-cols-1 gap-3 overflow-y-auto px-1 pb-1 sm:grid-cols-2 md:h-[min(500px,calc(100dvh-260px))] lg:grid-cols-3">
              {shown.map((t) => (
                <li key={t.title}>
                  <button
                    type="button"
                    onClick={() => setPicked(t)}
                    className="group flex h-full w-full flex-col gap-3 rounded-xl border border-borderDark bg-card p-3.5 text-left transition-[border-color,box-shadow] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-textMuted/40 focus-visible:outline-none"
                  >
                    <span className="flex items-center gap-1">
                      <ToneTile tone="blue" icon={t.trigger} />
                      <span className="mx-0.5 h-px w-3 bg-borderDark" />
                      {t.steps.map(([title, icon, tone], i) => (
                        <span key={i} className="flex" title={title}>
                          <ToneTile tone={tone} icon={icon} />
                        </span>
                      ))}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-label text-textPrimary">{t.title}</span>
                      <span className="line-clamp-3 text-caption leading-4.5 text-textMuted">{t.desc}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
