"use client";

import { useRef } from "react";
import {
  ArrowRight, ChevronDown, Circle, Diamond, Eraser, Frame, Hand, IdCard, ImagePlus, Map as MapIcon, Minus, Pencil, Plus, RectangleHorizontal, Redo2, Search, Square, StickyNote, Type, Undo2,
} from "lucide-react";
import { MousePointer2 } from "./icons";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/overlay/DropdownMenu";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/overlay/Popover";
import type { ShapeKind } from "./model";

export type Tool = "select" | "hand" | "sticky" | "text" | "shape" | "connector" | "draw" | "eraser" | "section";

export const PEN_COLORS = [
  { name: "Ink", value: "var(--ac-text-primary)" },
  { name: "Gray", value: "var(--ac-text-muted)" },
  { name: "Blue", value: "var(--series-1)" },
  { name: "Green", value: "var(--series-3)" },
  { name: "Orange", value: "var(--series-2)" },
  { name: "Red", value: "rgb(229, 72, 77)" },
  { name: "Violet", value: "rgb(142, 78, 198)" },
];
export const PEN_WIDTHS = [2, 4, 8];

const SHAPES: { kind: ShapeKind; label: string; Icon: typeof Square }[] = [
  { kind: "rect", label: "Rectangle", Icon: Square },
  { kind: "rounded", label: "Rounded rectangle", Icon: RectangleHorizontal },
  { kind: "ellipse", label: "Ellipse", Icon: Circle },
  { kind: "diamond", label: "Diamond", Icon: Diamond },
];
export const SHAPE_ICON = Object.fromEntries(SHAPES.map((s) => [s.kind, s.Icon])) as Record<ShapeKind, typeof Square>;
export const SHAPE_LABELS = SHAPES;

const TB = "shrink-0 items-center justify-center rounded-lg border transition-colors";
const on = (a: boolean) => (a ? "border-brand bg-brand text-brandFg" : "border-transparent text-textSecondary hover:bg-panelBg");
const DIS = "disabled:pointer-events-none disabled:opacity-40";

function ToolButton({
  active, label, keys, onClick, children, className = "", disabled, pressed = true,
}: {
  active?: boolean; label: string; keys?: string; onClick: () => void; children: React.ReactNode; className?: string; disabled?: boolean; pressed?: boolean;
}) {
  const hidden = className.includes("hidden");
  return (
    <button
      type="button"
      aria-pressed={pressed ? !!active : undefined}
      aria-label={label}
      aria-keyshortcuts={keys}
      title={keys ? `${label} · ${keys}` : label}
      disabled={disabled}
      onClick={onClick}
      className={`${hidden ? "" : "flex "}size-control-lg ${TB} ${on(!!active)} ${DIS} ${className}`}
    >
      {children}
    </button>
  );
}

export type ZoomActions = { zoomIn: () => void; zoomOut: () => void; fit: () => void; toSelection: () => void; set: (s: number) => void };

export function Toolbar({
  tool, setTool, shapeKind, setShapeKind, pen, setPen, canUndo, canRedo, undo, redo, scale, zoom, hasSelection, minimap, toggleMinimap, onImage, onRecord,
}: {
  tool: Tool;
  setTool: (t: Tool) => void;
  shapeKind: ShapeKind;
  setShapeKind: (k: ShapeKind) => void;
  pen: { color: string; width: number };
  setPen: (p: { color: string; width: number }) => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  scale: number;
  zoom: ZoomActions;
  hasSelection: boolean;
  minimap: boolean;
  toggleMinimap: () => void;
  onImage: (f: File) => void;
  onRecord: () => void;
}) {
  const file = useRef<HTMLInputElement>(null);
  const ShapeIcon = SHAPE_ICON[shapeKind];
  const pct = Math.round(scale * 100);
  return (
    <div data-ui="true" role="toolbar" aria-label="Board tools" className="flex max-w-[calc(100%-24px)] items-center gap-1 overflow-x-auto rounded-xl border border-borderDark bg-appBg p-1.5 shadow-lg">
      <ToolButton active={tool === "select"} label="Select" keys="V" onClick={() => setTool("select")} className="@max-[30rem]:size-8">
        <MousePointer2 className="size-4" />
      </ToolButton>
      <ToolButton active={tool === "hand"} label="Hand" keys="H" onClick={() => setTool("hand")} className="@max-[30rem]:size-8">
        <Hand className="size-4" />
      </ToolButton>
      <ToolButton active={tool === "sticky"} label="Sticky note" keys="N" onClick={() => setTool("sticky")} className="@max-[30rem]:size-8">
        <StickyNote className="size-4" />
      </ToolButton>
      <ToolButton active={tool === "text"} label="Text" keys="T" onClick={() => setTool("text")} className="@max-[30rem]:size-8">
        <Type className="size-4" />
      </ToolButton>
      <div className="flex shrink-0 items-center">
        <ToolButton active={tool === "shape"} label="Shape" keys="R" onClick={() => setTool("shape")} className="@max-[30rem]:size-8">
          <ShapeIcon className="size-4" />
        </ToolButton>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button type="button" aria-label="Choose a shape" className="flex h-control-lg w-4 items-center justify-center rounded-md text-textMuted hover:bg-panelBg">
              <ChevronDown className="size-3" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="center" sideOffset={10} className="w-56" data-ui="true">
            {SHAPES.map(({ kind, label, Icon }) => (
              <DropdownMenuItem
                key={kind}
               
                icon={<Icon />}
                onSelect={() => {
                  setShapeKind(kind);
                  setTool("shape");
                }}
              >
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ToolButton active={tool === "connector"} label="Connector" keys="A" onClick={() => setTool("connector")} className="@max-[30rem]:size-8">
        <ArrowRight className="size-4" />
      </ToolButton>
      <Popover open={tool === "draw"}>
        <PopoverAnchor asChild>
          <span className="hidden @[30rem]:flex">
            <ToolButton active={tool === "draw"} label="Draw" keys="D" onClick={() => setTool(tool === "draw" ? "select" : "draw")}>
              <Pencil className="size-4" />
            </ToolButton>
          </span>
        </PopoverAnchor>
        <PopoverContent
          side="top"
          sideOffset={70}
          data-ui="true"
          role="dialog"
          aria-label="Pen"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          className="flex !w-auto items-center gap-1.5 !rounded-xl !p-1.5"
        >
          {PEN_COLORS.map((c) => (
            <button
              key={c.name}
              type="button"
              aria-label={`Pen colour ${c.name}`}
              aria-pressed={pen.color === c.value}
              onClick={() => setPen({ ...pen, color: c.value })}
              className="flex size-7 items-center justify-center rounded-md hover:bg-panelBg aria-pressed:bg-panelBg"
            >
              <span className="size-4 rounded-full" style={{ background: c.value }} />
            </button>
          ))}
          <span className="mx-0.5 h-5 w-hairline shrink-0 bg-borderDark" />
          {PEN_WIDTHS.map((w) => (
            <button
              key={w}
              type="button"
              aria-label={`Pen width ${w}`}
              aria-pressed={pen.width === w}
              onClick={() => setPen({ ...pen, width: w })}
              className="flex size-7 items-center justify-center rounded-md hover:bg-panelBg aria-pressed:bg-panelBg"
            >
              <span className="w-4 rounded-full bg-textPrimary" style={{ height: `${w * 0.6}px` }} />
            </button>
          ))}
        </PopoverContent>
      </Popover>
      <ToolButton active={tool === "eraser"} label="Eraser" keys="E" onClick={() => setTool("eraser")} className="hidden @max-[30rem]:size-8 @[38rem]:flex">
        <Eraser className="size-4" />
      </ToolButton>
      <ToolButton active={tool === "section"} label="Section" keys="F" onClick={() => setTool("section")} className="hidden @max-[30rem]:size-8 @[30rem]:flex">
        <Frame className="size-4" />
      </ToolButton>
      <ToolButton pressed={false} label="Image" onClick={() => file.current?.click()} className="hidden @[38rem]:flex">
        <ImagePlus className="size-4" />
      </ToolButton>
      <ToolButton pressed={false} label="Add a record" keys="C" onClick={onRecord} className="hidden @max-[30rem]:size-8 @[30rem]:flex">
        <IdCard className="size-4" />
      </ToolButton>
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        aria-label="Upload an image"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImage(f);
          e.target.value = "";
        }}
      />
      <span className="mx-0.5 h-5 w-hairline shrink-0 bg-borderDark" />
      <ToolButton pressed={false} label="Undo" keys="⌘Z" onClick={undo} disabled={!canUndo} className="@max-[30rem]:size-8">
        <Undo2 className="size-4" />
      </ToolButton>
      <ToolButton pressed={false} label="Redo" keys="⇧⌘Z" onClick={redo} disabled={!canRedo} className="hidden @max-[30rem]:size-8 @[38rem]:flex">
        <Redo2 className="size-4" />
      </ToolButton>
      <span className="mx-0.5 h-5 w-hairline shrink-0 bg-borderDark" />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Zoom, ${pct}%`}
            className="flex h-control-lg shrink-0 items-center gap-1.5 rounded-lg border border-borderDark bg-appBg px-2.5 text-label text-textPrimary transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg @max-[30rem]:h-8 @max-[30rem]:gap-0.5 @max-[30rem]:px-1.5"
          >
            <span className="w-10 text-left tabular-nums">{pct}%</span>
            <ChevronDown className="size-4 text-textMuted" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={7} className="w-52" data-ui="true">
          <DropdownMenuItem icon={<Plus />} shortcut="⌘+" onSelect={zoom.zoomIn}>
            Zoom in
          </DropdownMenuItem>
          <DropdownMenuItem icon={<Minus />} shortcut="⌘−" onSelect={zoom.zoomOut}>
            Zoom out
          </DropdownMenuItem>
          <DropdownMenuItem icon={<Search />} shortcut="⌘0" onSelect={zoom.fit}>
            Zoom to fit
          </DropdownMenuItem>
          <DropdownMenuItem icon={<span className="size-4" />} shortcut="⇧2" disabled={!hasSelection} onSelect={zoom.toSelection}>
            Zoom to selection
          </DropdownMenuItem>
          <DropdownMenuItem icon={<MapIcon />} onSelect={toggleMinimap}>
            {minimap ? "Hide mini-map" : "Show mini-map"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {[0.5, 1, 1.5, 2].map((z) => (
            <DropdownMenuItem key={z} icon={<span className="size-4" />} onSelect={() => zoom.set(z)}>
              {z * 100}%
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
