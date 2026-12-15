"use client";

import {
  AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignHorizontalDistributeCenter, AlignStartHorizontal,
  AlignStartVertical, AlignVerticalDistributeCenter, Bold, BringToFront, ChevronDown, Copy, Group, Italic, Layers, List, ListOrdered, Lock, LockOpen, SendToBack,
  SquareCheck, Strikethrough, TextAlignCenter, TextAlignEnd, TextAlignStart, Trash2, Underline,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import { Popover, PopoverContent, PopoverTrigger, PopoverClose } from "@/components/overlay/Popover";
import { SHAPE_ICON, SHAPE_LABELS } from "./Toolbar";
import { SIZE_STEPS, STICKY_COLORS, DEFAULT_SIZE, type Align, type SizeStep, type TextFormat, type WbObject } from "./model";

const BTN =
  "flex h-control shrink-0 items-center justify-center gap-1 rounded-md px-1.5 text-label text-textSecondary transition-colors hover:bg-panelBg aria-pressed:bg-panelBg aria-pressed:text-textPrimary data-[state=open]:bg-panelBg disabled:pointer-events-none disabled:opacity-40";
const SEP = <span className="mx-0.5 h-5 w-hairline shrink-0 bg-borderDark" />;

const COLOR_NAMES: Record<string, string> = {
  yellow: "Yellow", orange: "Orange", red: "Red", pink: "Pink", violet: "Violet", blue: "Blue",
  cyan: "Sky", teal: "Mint", green: "Green", lime: "Lime", gray: "Gray", white: "White",
};
const INKS = [
  { name: "Ink", value: "var(--ac-text-primary)" },
  { name: "Gray", value: "var(--ac-text-muted)" },
  { name: "Blue", value: "var(--series-1)" },
  { name: "Green", value: "var(--series-3)" },
  { name: "Orange", value: "var(--series-2)" },
  { name: "Red", value: "rgb(229, 72, 77)" },
  { name: "Violet", value: "rgb(142, 78, 198)" },
];
const NONE_BG = "bg-[linear-gradient(135deg,transparent_45%,#e5484d_45%,#e5484d_55%,transparent_55%)]";

type Swatch = { name: string; value: string; css?: string };
const STICKY_SWATCHES: Swatch[] = STICKY_COLORS.map((c) => ({ name: COLOR_NAMES[c], value: c, css: `var(--sticky-${c})` }));

function Dot({ css, none }: { css?: string; none?: boolean }) {
  return <span className={`size-4 rounded-full border border-black/10 dark:border-white/15 ${none ? NONE_BG : ""}`} style={none ? undefined : { background: css }} />;
}

function ColorPicker({ label, value, swatches, onPick }: { label: string; value: string; swatches: Swatch[]; onPick: (v: string) => void }) {
  const cur = swatches.find((s) => s.value === value);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" aria-label={label} title={label} className={BTN}>
          <Dot css={cur?.css ?? value} none={value === "none"} />
          <ChevronDown className="size-3 text-textMuted" />
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" sideOffset={10} data-ui="true" onOpenAutoFocus={(e) => e.preventDefault()} className="!w-auto !rounded-xl !p-2">
        <div role="radiogroup" aria-label={label} className="grid grid-cols-6 gap-1">
          {swatches.map((s) => {
            const checked = s.value === value;
            return (
              <PopoverClose asChild key={s.name}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  aria-label={s.name}
                  title={s.name}
                  onClick={() => onPick(s.value)}
                  className={`flex size-8 items-center justify-center rounded-md transition-colors hover:bg-panelBg ${checked ? "bg-panelBg" : ""}`}
                >
                  <span
                    className={`size-5 rounded-full border border-black/10 ${s.value === "none" ? NONE_BG : ""} ${checked ? "ring-2 ring-[var(--ac-highlight)] ring-offset-1 ring-offset-appBg" : ""}`}
                    style={s.value === "none" ? undefined : { background: s.css ?? s.value }}
                  />
                </button>
              </PopoverClose>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

const ALIGN_ICON = { left: TextAlignStart, center: TextAlignCenter, right: TextAlignEnd } as const;

export type FormatActions = {
  patch: (p: Partial<WbObject> | ((o: WbObject) => Partial<WbObject>)) => void;
  layer: (op: "front" | "forward" | "backward" | "back") => void;
  toggleLock: () => void;
  duplicate: () => void;
  remove: () => void;
  task: () => void;
  alignObjects: (op: "left" | "center" | "right" | "top" | "middle" | "bottom") => void;
  distribute: (axis: "x" | "y") => void;
  group: () => void;
};

type TextObj = Extract<WbObject, { type: "sticky" | "text" | "shape" }>;
const isText = (o: WbObject): o is TextObj => o.type === "sticky" || o.type === "text" || o.type === "shape";

function TextControls({ objs, a }: { objs: TextObj[]; a: FormatActions }) {
  const first = objs[0];
  const sizeOf = (o: TextObj) => o.size ?? DEFAULT_SIZE[o.type];
  const align: Align = first.align ?? (first.type === "shape" ? "center" : "left");
  const AlignIcon = ALIGN_ICON[align];
  const all = (k: keyof TextFormat) => objs.every((o) => !!o[k]);
  const flag = (k: "bold" | "italic" | "underline" | "strike", label: string, keys: string, Icon: typeof Bold) => (
    <button type="button" aria-label={label} title={`${label} · ${keys}`} aria-pressed={all(k)} onClick={() => a.patch({ [k]: !all(k) } as Partial<WbObject>)} className={`${BTN} w-8`}>
      <Icon className="size-4" />
    </button>
  );
  const list = (v: "bullet" | "number", label: string, Icon: typeof List) => {
    const pressed = objs.every((o) => o.list === v);
    return (
      <button type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={() => a.patch({ list: pressed ? undefined : v } as Partial<WbObject>)} className={`${BTN} w-8`}>
        <Icon className="size-4" />
      </button>
    );
  };
  return (
    <>
      <div role="group" aria-label="Text size" className="flex shrink-0 items-center">
        {(Object.keys(SIZE_STEPS) as SizeStep[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-label={`Text size ${k}`}
            aria-pressed={objs.every((o) => sizeOf(o) === SIZE_STEPS[k])}
            onClick={() => a.patch({ size: SIZE_STEPS[k] } as Partial<WbObject>)}
            className="flex h-control w-7 shrink-0 items-center justify-center gap-1 rounded-md px-1.5 text-caption text-textSecondary transition-colors hover:bg-panelBg aria-pressed:bg-panelBg aria-pressed:text-textPrimary data-[state=open]:bg-panelBg disabled:pointer-events-none disabled:opacity-40"
          >
            {k}
          </button>
        ))}
      </div>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label="Text alignment" title="Text alignment" className={BTN}>
            <AlignIcon className="size-4" />
            <ChevronDown className="size-3 text-textMuted" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-40" data-ui="true">
          {(["left", "center", "right"] as Align[]).map((v) => {
            const I = ALIGN_ICON[v];
            return (
              <DropdownMenuItem key={v} icon={<I />} onSelect={() => a.patch({ align: v } as Partial<WbObject>)}>
                <span className="capitalize">{v}</span>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {SEP}
      <div role="group" aria-label="Text style" className="flex shrink-0 items-center gap-0.5">
        {flag("bold", "Bold", "⌘B", Bold)}
        {flag("italic", "Italic", "⌘I", Italic)}
        {flag("underline", "Underline", "⌘U", Underline)}
        {flag("strike", "Strikethrough", "⇧⌘X", Strikethrough)}
        {list("bullet", "Bulleted list", List)}
        {list("number", "Numbered list", ListOrdered)}
      </div>
    </>
  );
}

function Tail({ a, locked }: { a: FormatActions; locked: boolean }) {
  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label="Layer order" title="Layer order" className={`${BTN} w-8`}>
            <Layers className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-56" data-ui="true">
          <DropdownMenuItem icon={<BringToFront />} shortcut="⇧⌘]" onSelect={() => a.layer("front")}>
            Bring to front
          </DropdownMenuItem>
          <DropdownMenuItem icon={<span className="size-4" />} shortcut="⌘]" onSelect={() => a.layer("forward")}>
            Bring forward
          </DropdownMenuItem>
          <DropdownMenuItem icon={<span className="size-4" />} shortcut="⌘[" onSelect={() => a.layer("backward")}>
            Send backward
          </DropdownMenuItem>
          <DropdownMenuItem icon={<SendToBack />} shortcut="⇧⌘[" onSelect={() => a.layer("back")}>
            Send to back
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" aria-label={locked ? "Unlock" : "Lock"} aria-pressed={locked} title={`${locked ? "Unlock" : "Lock"} · ⇧⌘L`} onClick={a.toggleLock} className={`${BTN} w-8`}>
        {locked ? <Lock className="size-4" /> : <LockOpen className="size-4" />}
      </button>
      <button type="button" aria-label="Duplicate" title="Duplicate · ⌘D" onClick={a.duplicate} className={`${BTN} w-8`}>
        <Copy className="size-4" />
      </button>
      <button type="button" aria-label="Delete" title="Delete · ⌫" disabled={locked} onClick={a.remove} className={`${BTN} w-8 hover:text-red-600 dark:hover:text-red-400`}>
        <Trash2 className="size-4" />
      </button>
    </>
  );
}

export function FormatBar({ objs, a }: { objs: WbObject[]; a: FormatActions }) {
  if (!objs.length) return null;
  const one = objs.length === 1 ? objs[0] : null;
  const locked = objs.every((o) => o.locked);
  const texts = objs.filter(isText);
  const allText = texts.length === objs.length;
  let head: React.ReactNode = null;

  if (one?.type === "sticky") {
    head = (
      <>
        <ColorPicker label="Sticky colour" value={one.color} swatches={STICKY_SWATCHES} onPick={(v) => a.patch({ color: v } as Partial<WbObject>)} />
        {SEP}
      </>
    );
  } else if (one?.type === "text") {
    head = (
      <>
        <ColorPicker label="Text colour" value={one.color ?? "var(--ac-text-primary)"} swatches={INKS} onPick={(v) => a.patch({ color: v } as Partial<WbObject>)} />
        {SEP}
      </>
    );
  } else if (one?.type === "shape") {
    const ShapeIcon = SHAPE_ICON[one.shape];
    head = (
      <>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Shape" title="Shape" className={BTN}>
              <ShapeIcon className="size-4" />
              <ChevronDown className="size-3 text-textMuted" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-56" data-ui="true">
            {SHAPE_LABELS.map(({ kind, label, Icon }) => (
              <DropdownMenuItem key={kind} icon={<Icon />} onSelect={() => a.patch({ shape: kind } as Partial<WbObject>)}>
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <ColorPicker label="Fill" value={one.fill} swatches={[...STICKY_SWATCHES, { name: "No fill", value: "none" }]} onPick={(v) => a.patch({ fill: v } as Partial<WbObject>)} />
        <ColorPicker label="Outline" value={one.stroke} swatches={[...INKS, { name: "No outline", value: "none" }]} onPick={(v) => a.patch({ stroke: v } as Partial<WbObject>)} />
        {SEP}
      </>
    );
  } else if (one?.type === "frame") {
    head = (
      <>
        <ColorPicker label="Section colour" value={one.fill ?? "white"} swatches={STICKY_SWATCHES} onPick={(v) => a.patch({ fill: v } as Partial<WbObject>)} />
        {SEP}
      </>
    );
  } else {
    head = SEP;
  }

  return (
    <div
      data-ui="true"
      role="toolbar"
      aria-label="Format selection"
      className="flex max-w-[calc(100%-24px)] animate-fade items-center gap-0.5 overflow-x-auto rounded-xl border border-borderDark bg-appBg p-1 shadow-lg"
    >
      {head}
      {allText && (
        <>
          <TextControls objs={texts} a={a} />
          {one?.type === "sticky" && (
            <>
              {!one.locked && (
              <button type="button" aria-label="Turn into a task" title="Turn into a task" onClick={a.task} className={`${BTN.replace(" px-1.5", "")} px-2`}>
                <SquareCheck className="size-4" />
                <span className="hidden @[48rem]:inline">Task</span>
              </button>
              )}
              <button
                type="button"
                aria-label="Handwritten font"
                title="Handwritten font"
                aria-pressed={!!one.hand}
                onClick={() => a.patch({ hand: !one.hand } as Partial<WbObject>)}
                className="flex h-control shrink-0 items-center justify-center gap-1 rounded-md px-2 text-[17px] leading-none text-textSecondary transition-colors hover:bg-panelBg aria-pressed:bg-panelBg aria-pressed:text-textPrimary data-[state=open]:bg-panelBg disabled:pointer-events-none disabled:opacity-40"
                style={{ fontFamily: "var(--font-hand-family, cursive)" }}
              >
                Aa
              </button>
            </>
          )}
          {SEP}
        </>
      )}
      {!one && (
        <>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="Align objects" title="Align objects" className={BTN}>
                <AlignStartVertical className="size-4" />
                <ChevronDown className="size-3 text-textMuted" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-64" data-ui="true">
              <DropdownMenuItem icon={<AlignStartVertical />} shortcut="⌥A" onSelect={() => a.alignObjects("left")}>Align left</DropdownMenuItem>
              <DropdownMenuItem icon={<AlignCenterVertical />} shortcut="⌥H" onSelect={() => a.alignObjects("center")}>Align centre</DropdownMenuItem>
              <DropdownMenuItem icon={<AlignEndVertical />} shortcut="⌥D" onSelect={() => a.alignObjects("right")}>Align right</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<AlignStartHorizontal />} shortcut="⌥W" onSelect={() => a.alignObjects("top")}>Align top</DropdownMenuItem>
              <DropdownMenuItem icon={<AlignCenterHorizontal />} shortcut="⌥V" onSelect={() => a.alignObjects("middle")}>Align middle</DropdownMenuItem>
              <DropdownMenuItem icon={<AlignEndHorizontal />} shortcut="⌥S" onSelect={() => a.alignObjects("bottom")}>Align bottom</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={<AlignHorizontalDistributeCenter />} shortcut="⌥⇧H" onSelect={() => a.distribute("x")}>Distribute across</DropdownMenuItem>
              <DropdownMenuItem icon={<AlignVerticalDistributeCenter />} shortcut="⌥⇧V" onSelect={() => a.distribute("y")}>Distribute down</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" aria-label="Group" title="Group · ⌘G" onClick={a.group} className={`${BTN} w-8`}>
            <Group className="size-4" />
          </button>
        </>
      )}
      <Tail a={a} locked={locked} />
    </div>
  );
}
