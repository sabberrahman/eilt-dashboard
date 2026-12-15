"use client";

// What a document looks like inside the preview window: paper pages, a sheet grid or a slide deck.
import { useEffect, useState } from "react";
import { cn } from "@/components/ui";
import {
  EXT_OF,
  KIND_OF,
  REVENUE_SHEET,
  USAGE_SHEET,
  pagesFor,
  slidesFor,
  type DocPage,
  type DocumentRow,
  type PageBlock,
  type Sheet,
} from "@/data/documents";

export function PreviewBody({ doc }: { doc: DocumentRow }) {
  const kind = KIND_OF[doc.type];
  if (kind === "sheet") return <SheetView sheet={doc.type === "CSV" ? USAGE_SHEET : REVENUE_SHEET} />;
  if (kind === "slides") return <SlidesView doc={doc} />;
  return <PagesView doc={doc} pages={pagesFor(doc)} />;
}

/* ── Paper pages (PDF, DOCX) ───────────────────────────────────── */

function Block({ b }: { b: PageBlock }) {
  if (b.kind === "h2") return <h2 className="text-[14px] font-medium text-neutral-900">{b.text}</h2>;
  if (b.kind === "p") return <p className="text-[12.5px] leading-[1.7] text-neutral-600">{b.text}</p>;
  return (
    <table className="mt-1 w-full border-collapse text-[12px]">
      <tbody>
        {[b.head, ...b.rows].map((r, ri) => (
          <tr key={ri} className="border-b border-neutral-200">
            {r.map((c, ci) => (
              <td key={ci} className={cn("py-1.5 pr-3", ri === 0 ? "font-medium text-neutral-900" : "text-neutral-600", ci > 0 && "text-right tabular-nums")}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PagesView({ doc, pages }: { doc: DocumentRow; pages: DocPage[] }) {
  const file = `${doc.title}.${EXT_OF[doc.type]}`;
  return (
    <div className="flex flex-col items-center gap-6 px-4 py-8 sm:px-8">
      {pages.map((pg, pi) => (
        <article key={pi} className="flex aspect-[8.5/11] w-full max-w-[760px] flex-col gap-6 bg-white px-[8%] py-[7%] text-neutral-800 shadow-md">
          {pg.title && (
            <header className="flex flex-col gap-3">
              {pg.chip && <span className="w-fit rounded-full border border-neutral-200 px-2.5 py-0.5 text-[11px] text-neutral-500">{pg.chip}</span>}
              <h1 className="text-[28px] leading-tight font-medium tracking-tight text-neutral-900">{pg.title}</h1>
            </header>
          )}
          {pg.sections.map((s, si) => (
            <section key={si} className="flex flex-col gap-2">
              {s.map((b, bi) => (
                <Block key={bi} b={b} />
              ))}
            </section>
          ))}
          <footer className="mt-auto flex justify-between text-[10px] text-neutral-400">
            <span>{file}</span>
            <span>
              Page {pi + 1} of {pages.length}
            </span>
          </footer>
        </article>
      ))}
    </div>
  );
}

/* ── Sheet grid (CSV, XLSX) ────────────────────────────────────── */

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function SheetView({ sheet }: { sheet: Sheet }) {
  const [tab, setTab] = useState(0);
  const cols = Array.from({ length: sheet.cols }, (_, i) => i);
  return (
    <div className="flex min-h-full flex-col bg-appBg">
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="border-collapse text-label">
          <thead>
            <tr>
              <th className="sticky top-0 left-0 z-20 h-7 w-10 border-r border-b border-borderDark bg-panelBg" />
              {cols.map((c) => (
                <th key={c} className="sticky top-0 z-10 h-7 min-w-32 border-r border-b border-borderDark bg-panelBg text-caption font-normal text-textMuted">
                  {LETTERS[c]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: sheet.rows }, (_, r) => (
              <tr key={r}>
                <td className="sticky left-0 h-8 w-10 border-r border-b border-borderDark bg-panelBg text-center text-caption text-textMuted tabular-nums">{r + 1}</td>
                {cols.map((c) => (
                  <td
                    key={c}
                    className={cn(
                      "h-8 border-r border-b border-borderDark px-2.5 whitespace-nowrap",
                      r === 0 ? "font-medium text-textPrimary" : "text-textSecondary",
                      r > 0 && c > 0 && "text-right tabular-nums",
                    )}
                  >
                    {sheet.data[r]?.[c]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sheet.tabs && (
        <div className="sticky bottom-0 flex h-9 shrink-0 items-center gap-1 border-t border-borderDark bg-panelBg px-2">
          {sheet.tabs.map((t, i) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(i)}
              className={cn("h-7 rounded-md px-3 text-caption transition-colors", i === tab ? "bg-appBg text-textPrimary shadow-xs" : "text-textMuted hover:text-textSecondary")}
            >
              {t}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Slides (PPTX) ─────────────────────────────────────────────── */

function SlidesView({ doc }: { doc: DocumentRow }) {
  const slides = slidesFor(doc);
  const [cur, setCur] = useState(0);
  const s = slides[cur];
  const n = slides.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") setCur((c) => (c + 1) % n);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") setCur((c) => (c - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n]);
  return (
    <div className="flex min-h-full">
      <ol className="hidden w-44 shrink-0 flex-col gap-3 overflow-y-auto border-r border-borderDark p-3 md:flex">
        {slides.map((t, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => setCur(i)}
              className={cn(
                "flex aspect-video w-full flex-col justify-center gap-1 rounded-md bg-white p-2.5 text-left shadow-sm ring-2 transition-[box-shadow]",
                i === cur ? "ring-textPrimary" : "ring-transparent hover:ring-borderDark",
              )}
            >
              <span className="truncate text-[9px] font-medium text-neutral-900">{t.title}</span>
              <span className="h-1 w-3/4 rounded bg-neutral-200" />
              <span className="h-1 w-1/2 rounded bg-neutral-200" />
            </button>
          </li>
        ))}
      </ol>
      <div className="flex min-w-0 flex-1 items-center justify-center p-6 sm:p-10">
        <div key={cur} className="flex aspect-video w-full max-w-[880px] animate-fade flex-col justify-center gap-6 bg-white px-[8%] text-neutral-900 shadow-md">
          <h1 className={cn("font-medium tracking-tight", s.cover ? "text-[34px]" : "text-[26px]")}>{s.title}</h1>
          <ul className="flex flex-col gap-2.5">
            {s.lines.map((l) => (
              <li key={l} className="flex items-center gap-3 text-[15px] text-neutral-600">
                {!s.cover && <span className="size-1.5 rounded-full bg-orange-400" />}
                {l}
              </li>
            ))}
          </ul>
          <span className="text-[11px] text-neutral-400">
            {cur + 1} / {slides.length}
          </span>
        </div>
      </div>
    </div>
  );
}
