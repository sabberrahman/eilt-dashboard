"use client";

// Board objects as DOM, placed in world coordinates inside the camera layer.
import { memo, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, CircleUser, FilePenLine, Lock, SquareCheck, Store } from "lucide-react";
import { avatarBg } from "@/components/ui/avatar";
import { paint, drawPath } from "./BoardSvg";
import { DEFAULT_SIZE, handSize, type TextFormat, type WbObject, type WbRecord } from "./model";

type TextKind = "sticky" | "text" | "shape";

export function textCss(o: TextFormat, kind: TextKind): React.CSSProperties {
  const base = o.size ?? DEFAULT_SIZE[kind];
  const css: React.CSSProperties = {
    fontSize: `${o.hand ? handSize(base) : base}px`,
    lineHeight: kind === "text" ? 1.35 : 1.3,
    textAlign: o.align ?? (kind === "shape" ? "center" : "left"),
    // A sticky's `color` is its paper; its ink never changes.
    color: kind === "sticky" ? "var(--sticky-ink)" : (o.color ?? (kind === "text" ? "var(--ac-text-primary)" : "var(--sticky-ink)")),
    fontWeight: o.bold ? 440 : 400,
  };
  if (o.italic) css.fontStyle = "italic";
  const deco = [o.underline && "underline", o.strike && "line-through"].filter(Boolean).join(" ");
  if (deco) css.textDecorationLine = deco;
  if (o.hand) css.fontFamily = "var(--font-hand-family, cursive)";
  return css;
}

export function listText(text: string, list?: "bullet" | "number") {
  if (!list || !text) return text;
  return text
    .split("\n")
    .map((l, i) => (list === "bullet" ? `• ${l}` : `${i + 1}. ${l}`))
    .join("\n");
}

const STATUS_TONE: Record<string, string> = {
  Active: "border-green-200 bg-green-50 text-green-600",
  Expiring: "border-amber-200 bg-amber-50 text-amber-700",
  "Awaiting signature": "border-blue-200 bg-blue-50 text-blue-600",
  Draft: "border-borderDark bg-panelBg text-textMuted",
};

const LABEL = { customer: "Customer", contact: "Contact", contract: "Contract", task: "Task" } as const;

function RecordCard({ o }: { o: WbRecord }) {
  const Icon = { customer: Store, contact: CircleUser, contract: FilePenLine, task: SquareCheck }[o.kind];
  return (
    <>
      <div className="flex items-center gap-1.5 text-caption text-textMuted">
        <Icon className="size-3.5" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{LABEL[o.kind]}</span>
        {o.status && <span className={`shrink-0 rounded-full border px-2 py-0.5 text-caption whitespace-nowrap ${STATUS_TONE[o.status] ?? STATUS_TONE.Draft}`}>{o.status}</span>}
        {o.href && (
          <Link
            data-rec-action="true"
            href={o.href}
            aria-label={`Open ${o.title}`}
            title="Open"
            className="-my-1 -mr-1.5 flex size-6 items-center justify-center rounded-md text-textMuted opacity-0 transition-opacity group-hover/rec:opacity-100 hover:bg-panelBg hover:text-textPrimary focus-visible:opacity-100"
          >
            <ArrowUpRight className="size-3.5" />
          </Link>
        )}
      </div>
      <div className="flex min-h-0 items-start gap-2.5">
        {o.kind === "customer" && <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg font-medium text-white/90 mesh-g${o.mesh ?? 1}`} />}
        {o.kind === "contact" && <span className="size-7 shrink-0 rounded-full" style={avatarBg(o.avatar ?? 1)} />}
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="line-clamp-2 text-[15px] leading-5 font-medium text-textPrimary">{o.title}</span>
          <span className="truncate text-caption text-textMuted">{o.sub}</span>
        </div>
      </div>
    </>
  );
}

function Editor({ value, css, className, onDone, autoHeight }: { value: string; css: React.CSSProperties; className: string; onDone: (v: string, h?: number) => void; autoHeight?: boolean }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const done = useRef(false);
  useLayoutEffect(() => {
    const t = ref.current;
    if (!t) return;
    t.focus();
    t.setSelectionRange(t.value.length, t.value.length);
    if (autoHeight) t.style.height = `${t.scrollHeight}px`;
  }, [autoHeight]);
  const finish = () => {
    if (done.current || !ref.current) return;
    done.current = true;
    onDone(ref.current.value, autoHeight ? ref.current.scrollHeight : undefined);
  };
  return (
    <textarea
      ref={ref}
      aria-label="Edit text"
      spellCheck
      defaultValue={value}
      className={className}
      style={css}
      onInput={(e) => {
        if (autoHeight) {
          const t = e.currentTarget;
          t.style.height = "auto";
          t.style.height = `${t.scrollHeight}px`;
        }
      }}
      onBlur={finish}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) {
          e.preventDefault();
          finish();
        }
      }}
    />
  );
}

function LockBadge() {
  return (
    <span className="pointer-events-none absolute -top-1.5 -right-1.5 flex size-3.5 items-center justify-center rounded-full border border-borderDark bg-appBg text-textMuted">
      <Lock className="size-2" strokeWidth={2.5} />
    </span>
  );
}

const STICKY_SHADOW = "shadow-[0_1px_2px_rgba(0,0,0,0.08),0_6px_14px_-6px_rgba(0,0,0,0.18)]";

export const ObjectView = memo(function ObjectView({
  o,
  editing,
  onEditDone,
}: {
  o: WbObject;
  editing: boolean;
  onEditDone: (id: string, text: string, h?: number) => void;
}) {
  const box: React.CSSProperties = { left: o.x, top: o.y, width: o.w, height: o.h, zIndex: o.z };
  if (o.rot) box.transform = `rotate(${o.rot}deg)`;
  const done = (v: string, h?: number) => onEditDone(o.id, v, h);

  switch (o.type) {
    case "frame":
      return (
        <div
          data-obj={o.id}
          role="img"
          aria-label={`Section: ${o.title}`}
          className="wb-obj wb-frame absolute rounded-xl border border-borderDark bg-card"
          style={box}
        >
          {o.fill && <span className="pointer-events-none absolute inset-0 rounded-xl opacity-35" style={{ background: paint(o.fill) }} />}
          {editing ? (
            <input
              autoFocus
              aria-label="Section name"
              defaultValue={o.title}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={(e) => done(e.currentTarget.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
              }}
              className="absolute bottom-full left-0 mb-1.5 h-7 max-w-full rounded-md border border-textMuted bg-appBg px-1 text-[15px] text-textPrimary outline-none"
            />
          ) : (
            <span data-frame-title={o.id} className="absolute bottom-full left-0 mb-1.5 flex h-7 max-w-full items-center truncate rounded-md px-1 text-[15px] text-textSecondary">
              {o.title}
            </span>
          )}
          {o.locked && <LockBadge />}
        </div>
      );
    case "text":
      return (
        <div data-obj={o.id} role="img" aria-label={o.text ? `Text: ${o.text.slice(0, 60)}` : "Text"} className="wb-obj absolute" style={box}>
          {editing ? (
            <Editor
              value={o.text}
              css={textCss(o, "text")}
              autoHeight
              className="block w-full resize-none overflow-hidden border-0 bg-transparent p-0 outline-none placeholder:text-textMuted"
              onDone={done}
            />
          ) : (
            <p className="break-words whitespace-pre-wrap" style={textCss(o, "text")}>
              {listText(o.text, o.list)}
            </p>
          )}
          {o.locked && <LockBadge />}
        </div>
      );
    case "sticky":
      return (
        <div
          data-obj={o.id}
          role="img"
          aria-label={o.text ? `Sticky note: ${o.text.slice(0, 60)}` : "Sticky note"}
          className={`wb-obj absolute flex flex-col rounded-[4px] p-3.5 ${STICKY_SHADOW}`}
          style={{ ...box, background: `var(--sticky-${o.color})` }}
        >
          {editing ? (
            <Editor
              value={o.text}
              css={textCss(o, "sticky")}
              className="block h-full w-full resize-none overflow-hidden border-0 bg-transparent p-0 outline-none placeholder:text-black/35"
              onDone={done}
            />
          ) : (
            <p className="min-h-0 overflow-hidden break-words whitespace-pre-wrap" style={textCss(o, "sticky")}>
              {listText(o.text, o.list)}
            </p>
          )}
          {o.locked && <LockBadge />}
        </div>
      );
    case "shape": {
      const fill = paint(o.fill);
      const stroke = paint(o.stroke);
      const sw = stroke === "transparent" ? 0 : 2;
      const common = { fill, stroke, strokeWidth: sw, vectorEffect: "non-scaling-stroke" as const };
      const name = { rect: "Rectangle", rounded: "Rounded rectangle", ellipse: "Ellipse", diamond: "Diamond" }[o.shape];
      return (
        <div data-obj={o.id} role="img" aria-label={o.text ? `${name}: ${o.text}` : name} className="wb-obj absolute" style={box}>
          <svg className="absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${o.w} ${o.h}`} preserveAspectRatio="none" aria-hidden="true">
            {o.shape === "ellipse" ? (
              <ellipse cx={o.w / 2} cy={o.h / 2} rx={o.w / 2} ry={o.h / 2} {...common} />
            ) : o.shape === "diamond" ? (
              <polygon points={`${o.w / 2},0 ${o.w},${o.h / 2} ${o.w / 2},${o.h} 0,${o.h / 2}`} {...common} />
            ) : (
              <rect x={0} y={0} width={o.w} height={o.h} rx={o.shape === "rounded" ? 16 : 2} {...common} />
            )}
          </svg>
          <div className="absolute inset-3 flex items-center justify-center">
            {editing ? (
              <Editor
                value={o.text}
                css={textCss(o, "shape")}
                autoHeight
                className="block max-h-full w-full resize-none overflow-hidden border-0 bg-transparent p-0 outline-none"
                onDone={done}
              />
            ) : (
              <p className="w-full overflow-hidden break-words whitespace-pre-wrap" style={textCss(o, "shape")}>
                {listText(o.text, o.list)}
              </p>
            )}
          </div>
          {o.locked && <LockBadge />}
        </div>
      );
    }
    case "record":
      return (
        <div
          data-obj={o.id}
          role="img"
          aria-label={`${LABEL[o.kind]}: ${o.title}`}
          className="wb-obj group/rec absolute flex flex-col gap-2 overflow-hidden rounded-xl border border-borderDark bg-card p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_20px_-10px_rgba(0,0,0,0.18)]"
          style={box}
        >
          <RecordCard o={o} />
          {o.locked && <LockBadge />}
        </div>
      );
    case "draw":
      return (
        <svg
          data-obj={o.id}
          role="img"
          aria-label="Drawing"
          className="wb-obj pointer-events-none absolute overflow-visible"
          viewBox={`0 0 ${o.w} ${o.h}`}
          width={o.w}
          height={o.h}
          style={box}
        >
          <path d={drawPath(o.points)} fill="none" stroke={o.color} strokeWidth={o.width} strokeLinecap="round" strokeLinejoin="round" />
          <path d={drawPath(o.points)} fill="none" stroke="transparent" strokeWidth={14} strokeLinecap="round" pointerEvents="stroke" />
        </svg>
      );
    case "image":
      return (
        <div data-obj={o.id} role="img" aria-label="Image" className="wb-obj absolute overflow-hidden rounded-[4px]" style={box}>
          <img src={o.src} alt="" draggable={false} className="size-full object-cover" />
          {o.locked && <LockBadge />}
        </div>
      );
  }
});
