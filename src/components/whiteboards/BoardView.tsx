"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutTemplate, RotateCw } from "lucide-react";
import { toast } from "@/components/overlay/Toast";
import { TEMPLATES } from "@/data/whiteboards-templates";
import type { CatalogRecord } from "@/data/whiteboards-records";
import { BoardShapes, BoardThumb } from "./BoardSvg";
import { ObjectView } from "./BoardObjects";
import { BoardHeader, type HeaderActions } from "./BoardHeader";
import { Cursors } from "./Cursors";
import { AddRecordDialog, LinkCustomerDialog, ShortcutsDialog, TaskDialog } from "./Dialogs";
import { FormatBar, type FormatActions } from "./FormatBar";
import { Minimap } from "./Minimap";
import { TemplatesDialog, boardFromTemplate } from "./TemplatesDialog";
import { PEN_COLORS, Toolbar, type Tool, type ZoomActions } from "./Toolbar";
import { createBoard, deleteBoard, saveContent, updateBoard, useFavorite } from "./store";
import {
  anchorPoint, autoSides, bounds, connectorPath, fitCamera, intersects, NEW_SIZE, pad, uid,
  type Board, type Camera, type Rect, type ShapeKind, type Side, type WbConnector, type WbObject,
} from "./model";

type Doc = { objects: WbObject[]; connectors: WbConnector[] };
type Pt = [number, number];
type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

type Drag =
  | { kind: "pan"; sx: number; sy: number; cam: Camera }
  | { kind: "move"; ids: string[]; start: Pt; orig: Map<string, WbObject>; snap: Doc; moved: boolean; sx: number; sy: number }
  | { kind: "resize"; handle: Handle; box: Rect; orig: Map<string, WbObject>; start: Pt; snap: Doc }
  | { kind: "rotate"; id: string; c: Pt; snap: Doc }
  | { kind: "marquee"; sx: number; sy: number; base: string[] }
  | { kind: "create"; tool: "shape"; start: Pt; id: string | null; snap: Doc; sx: number; sy: number }
  | { kind: "draw"; pts: Pt[] }
  | { kind: "connect"; from: string; side?: Side; start: Pt }
  | { kind: "erase"; snap: Doc; changed: boolean };

type Preview =
  | { kind: "marquee"; x: number; y: number; w: number; h: number }
  | { kind: "draw"; pts: Pt[] }
  | { kind: "connect"; a: Pt; b: Pt };

const ZMIN = 0.1;
const ZMAX = 4;
const clampZ = (s: number) => Math.min(ZMAX, Math.max(ZMIN, s));
const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const HANDLE_POS: Record<Handle, [string, string, string]> = {
  nw: ["0px", "0px", "cursor-nwse-resize"], n: ["50%", "0px", "cursor-ns-resize"], ne: ["100%", "0px", "cursor-nesw-resize"],
  e: ["100%", "50%", "cursor-ew-resize"], se: ["100%", "100%", "cursor-nwse-resize"], s: ["50%", "100%", "cursor-ns-resize"],
  sw: ["0px", "100%", "cursor-nesw-resize"], w: ["0px", "50%", "cursor-ew-resize"],
};
const STARTERS = ["account-plan", "customer-journey-map", "swot-analysis"];
const CURSOR_START: Record<string, Pt[]> = { "WB-1001": [[210, 180], [114, 278]] };

const isTextObj = (o: WbObject) => o.type === "sticky" || o.type === "text" || o.type === "shape";
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

function cssVars(svg: string) {
  const cs = getComputedStyle(document.documentElement);
  return svg.replace(/var\((--[\w-]+)\)/g, (_, v: string) => cs.getPropertyValue(v).trim() || "#000");
}

/** The dot grid thins out as you zoom out, like theirs: 20 units from 80%, 40 from 40%, 80 below. */
const gridStep = (s: number) => (s < 0.4 ? 80 : s < 0.8 ? 40 : 20);

export function BoardView({ board }: { board: Board }) {
  const router = useRouter();
  const canvasRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const exportRef = useRef<SVGSVGElement>(null);

  /* ── document + history ── */
  const [doc, setDocState] = useState<Doc>(() => ({ objects: board.objects, connectors: board.connectors }));
  const docRef = useRef(doc);
  const hist = useRef<{ past: Doc[]; future: Doc[] }>({ past: [], future: [] });
  const [, setHistTick] = useState(0);
  const dirty = useRef(false);
  const apply = useCallback((next: Doc, record = true, base?: Doc) => {
    if (record) {
      hist.current.past.push(base ?? docRef.current);
      if (hist.current.past.length > 200) hist.current.past.shift();
      hist.current.future = [];
      setHistTick((t) => t + 1);
    }
    docRef.current = next;
    dirty.current = true;
    setDocState(next);
  }, []);
  const setObjects = (fn: (objs: WbObject[]) => WbObject[], record = true) => apply({ ...docRef.current, objects: fn(docRef.current.objects) }, record);

  useEffect(() => {
    if (!dirty.current) return;
    const t = window.setTimeout(() => saveContent(board.id, doc.objects, doc.connectors), 300);
    return () => clearTimeout(t);
  }, [doc, board.id]);

  /* ── camera ── */
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [cam, setCamState] = useState<Camera | null>(null);
  const camRef = useRef<Camera>({ x: 0, y: 0, s: 1 });
  const setCam = useCallback((c: Camera) => {
    camRef.current = c;
    setCamState(c);
  }, []);
  useLayoutEffect(() => {
    const el = canvasRef.current!;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
      return r;
    };
    const r = measure();
    setCam(fitCamera(bounds(docRef.current.objects), r.width, r.height));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [setCam]);

  const zoomAt = useCallback(
    (s: number, px?: number, py?: number) => {
      const c = camRef.current;
      const r = canvasRef.current!.getBoundingClientRect();
      const x = px ?? r.width / 2;
      const y = py ?? r.height / 2;
      const ns = clampZ(s);
      const f = ns / c.s;
      setCam({ x: x - (x - c.x) * f, y: y - (y - c.y) * f, s: ns });
    },
    [setCam],
  );

  /* ── ui state ── */
  const [tool, setToolState] = useState<Tool>("select");
  const toolRef = useRef(tool);
  const setTool = (t: Tool) => {
    toolRef.current = t;
    setToolState(t);
  };
  const [shapeKind, setShapeKind] = useState<ShapeKind>("rect");
  const [pen, setPen] = useState({ color: PEN_COLORS[0].value, width: 4 });
  const [sel, setSelState] = useState<string[]>([]);
  const selRef = useRef(sel);
  const setSel = (s: string[]) => {
    selRef.current = s;
    setSelState(s);
  };
  const [selConn, setSelConn] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [minimap, setMinimap] = useState(true);
  const [cursorsOn, setCursorsOn] = useState(true);
  const [dlg, setDlg] = useState<null | "record" | "task" | "shortcuts" | "templates" | "customer">(null);
  const [favorite, toggleFavorite] = useFavorite(board.id);
  const space = useRef(false);
  const [spaceDown, setSpaceDown] = useState(false);
  const drag = useRef<Drag | null>(null);
  const clip = useRef<WbObject[]>([]);

  const objs = doc.objects;
  const byId = useMemo(() => new Map(objs.map((o) => [o.id, o])), [objs]);
  const selObjs = useMemo(() => sel.map((id) => byId.get(id)).filter(Boolean) as WbObject[], [sel, byId]);

  /* ── geometry helpers ── */
  const screenPt = (e: { clientX: number; clientY: number }): Pt => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const toWorld = ([x, y]: Pt): Pt => {
    const c = camRef.current;
    return [(x - c.x) / c.s, (y - c.y) / c.s];
  };
  const topZ = () => Math.max(99999, ...docRef.current.objects.map((o) => o.z)) + 1;
  const viewCenter = (): Pt => toWorld([size.w / 2, (size.h - 80) / 2]);
  /** A selection plus everything a selected section holds and every member of a selected group. */
  const expand = (ids: string[]) => {
    const all = docRef.current.objects;
    const out = new Set(ids);
    for (const id of ids) {
      const o = all.find((x) => x.id === id);
      if (o?.group) all.filter((x) => x.group === o.group).forEach((x) => out.add(x.id));
    }
    return [...out];
  };
  const withChildren = (ids: string[]) => {
    const all = docRef.current.objects;
    const out = new Set(ids);
    for (const id of ids) {
      const f = all.find((x) => x.id === id);
      if (f?.type === "frame") all.filter((x) => x.id !== f.id && inside(x, f)).forEach((x) => out.add(x.id));
    }
    return [...out].filter((id) => !all.find((x) => x.id === id)?.locked);
  };

  /* ── commands ── */
  const fit = () => {
    const r = canvasRef.current!.getBoundingClientRect();
    setCam(fitCamera(bounds(docRef.current.objects), r.width, r.height));
  };
  const zoomToSelection = () => {
    const s = docRef.current.objects.filter((o) => selRef.current.includes(o.id));
    if (!s.length) return;
    const r = canvasRef.current!.getBoundingClientRect();
    setCam(fitCamera(bounds(s), r.width, r.height, ZMAX));
  };
  const zoom: ZoomActions = {
    zoomIn: () => zoomAt(camRef.current.s * 1.2),
    zoomOut: () => zoomAt(camRef.current.s / 1.2),
    fit,
    toSelection: zoomToSelection,
    set: (s) => zoomAt(s),
  };
  const undo = () => {
    const p = hist.current.past.pop();
    if (!p) return;
    hist.current.future.push(docRef.current);
    apply(p, false);
    setHistTick((t) => t + 1);
    setSel(selRef.current.filter((id) => p.objects.some((o) => o.id === id)));
    setEditing(null);
  };
  const redo = () => {
    const n = hist.current.future.pop();
    if (!n) return;
    hist.current.past.push(docRef.current);
    apply(n, false);
    setHistTick((t) => t + 1);
  };
  const removeSelection = () => {
    const ids = new Set(selRef.current.filter((id) => !byId.get(id)?.locked));
    if (selConn) {
      apply({ ...docRef.current, connectors: docRef.current.connectors.filter((c) => c.id !== selConn) });
      setSelConn(null);
      return;
    }
    if (!ids.size) return;
    apply({
      objects: docRef.current.objects.filter((o) => !ids.has(o.id)),
      connectors: docRef.current.connectors.filter((c) => !ids.has(c.from) && !ids.has(c.to)),
    });
    setSel([]);
  };
  const pasteObjects = (src: WbObject[], dx = 24, dy = 24) => {
    if (!src.length) return;
    let z = topZ();
    const map = new Map<string, string>();
    const copies = src.map((o) => {
      const id = uid("o");
      map.set(o.id, id);
      return { ...o, id, x: o.x + dx, y: o.y + dy, z: o.type === "frame" ? o.z : z++, locked: false } as WbObject;
    });
    const conns = docRef.current.connectors
      .filter((c) => map.has(c.from) && map.has(c.to))
      .map((c) => ({ ...c, id: uid("c"), from: map.get(c.from)!, to: map.get(c.to)! }));
    apply({ objects: [...docRef.current.objects, ...copies], connectors: [...docRef.current.connectors, ...conns] });
    setSel(copies.map((c) => c.id));
  };
  const duplicate = () => pasteObjects(docRef.current.objects.filter((o) => selRef.current.includes(o.id)));
  const patchSel = (p: Partial<WbObject> | ((o: WbObject) => Partial<WbObject>)) => {
    const ids = new Set(selRef.current);
    setObjects((all) => all.map((o) => (ids.has(o.id) ? ({ ...o, ...(typeof p === "function" ? p(o) : p) } as WbObject) : o)));
  };
  const layer = (op: "front" | "forward" | "backward" | "back") => {
    const ids = new Set(selRef.current);
    setObjects((all) => {
      const sorted = [...all].sort((a, b) => a.z - b.z);
      const zs = sorted.map((o) => o.z);
      if (op === "front" || op === "back") {
        const moving = sorted.filter((o) => ids.has(o.id));
        const rest = sorted.filter((o) => !ids.has(o.id));
        const next = op === "front" ? [...rest, ...moving] : [...moving, ...rest];
        const zmap = new Map(next.map((o, i) => [o.id, zs[i]]));
        return all.map((o) => ({ ...o, z: zmap.get(o.id)! }));
      }
      const arr = [...sorted];
      const step = op === "forward" ? 1 : -1;
      const order = op === "forward" ? [...arr.keys()].reverse() : [...arr.keys()];
      for (const i of order) {
        const j = i + step;
        if (ids.has(arr[i].id) && j >= 0 && j < arr.length && !ids.has(arr[j].id)) [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      const zmap = new Map(arr.map((o, i) => [o.id, zs[i]]));
      return all.map((o) => ({ ...o, z: zmap.get(o.id)! }));
    });
  };
  const toggleLock = () => {
    const lock = !selObjs.every((o) => o.locked);
    patchSel({ locked: lock });
  };
  const alignObjects = (op: "left" | "center" | "right" | "top" | "middle" | "bottom") => {
    const b = bounds(selObjs);
    patchSel((o) => {
      if (op === "left") return { x: b.x };
      if (op === "center") return { x: b.x + b.w / 2 - o.w / 2 };
      if (op === "right") return { x: b.x + b.w - o.w };
      if (op === "top") return { y: b.y };
      if (op === "middle") return { y: b.y + b.h / 2 - o.h / 2 };
      return { y: b.y + b.h - o.h };
    });
  };
  const distribute = (axis: "x" | "y") => {
    const s = [...selObjs].sort((a, b) => a[axis] - b[axis]);
    if (s.length < 3) return;
    const dim = axis === "x" ? "w" : "h";
    const total = s.reduce((n, o) => n + o[dim], 0);
    const span = s[s.length - 1][axis] + s[s.length - 1][dim] - s[0][axis];
    const gap = (span - total) / (s.length - 1);
    let cur = s[0][axis];
    const pos = new Map<string, number>();
    for (const o of s) {
      pos.set(o.id, cur);
      cur += o[dim] + gap;
    }
    patchSel((o) => ({ [axis]: pos.get(o.id) ?? o[axis] }));
  };
  const group = (on = true) => {
    const g = on ? uid("g") : undefined;
    patchSel({ group: g });
  };
  const fmt: FormatActions = { patch: patchSel, layer, toggleLock, duplicate, remove: removeSelection, task: () => setDlg("task"), alignObjects, distribute, group: () => group(true) };

  const addObject = (o: WbObject, edit = false) => {
    apply({ ...docRef.current, objects: [...docRef.current.objects, o] });
    setSel([o.id]);
    setSelConn(null);
    if (edit) setEditing(o.id);
  };
  const onEditDone = useCallback(
    (id: string, text: string, h?: number) => {
      setEditing(null);
      const o = docRef.current.objects.find((x) => x.id === id);
      if (!o) return;
      if (o.type === "frame") {
        if (text.trim() && text !== o.title) apply({ ...docRef.current, objects: docRef.current.objects.map((x) => (x.id === id ? { ...x, title: text.trim() } : x)) });
        return;
      }
      if (o.type === "text" && !text.trim()) {
        apply({ ...docRef.current, objects: docRef.current.objects.filter((x) => x.id !== id) });
        setSel([]);
        return;
      }
      if (!("text" in o) || (o.text === text && (h === undefined || h === o.h))) return;
      apply({
        ...docRef.current,
        objects: docRef.current.objects.map((x) => (x.id === id ? ({ ...x, text, ...(h !== undefined && x.type === "text" ? { h } : null) } as WbObject) : x)),
      });
    },
    [apply],
  );

  const addRecord = (r: CatalogRecord) => {
    const [cx, cy] = viewCenter();
    const parts = r.sub.split(" · ");
    const sub = r.kind === "contract" ? `${parts[0]} · ${parts[1]} a year` : r.sub;
    const href = r.kind === "contract" ? `/contracts/${parts[0]}` : "/customers";
    addObject({ type: "record", id: uid("o"), x: cx - 130, y: cy - 62, w: 260, h: 124, z: topZ(), kind: r.kind === "task" ? "task" : r.kind, title: r.title, sub, href, mesh: r.mesh, avatar: r.avatar });
  };
  const addImage = (f: File) => {
    const src = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 480 / img.naturalWidth, 480 / img.naturalHeight);
      const w = img.naturalWidth * k;
      const h = img.naturalHeight * k;
      const [cx, cy] = viewCenter();
      addObject({ type: "image", id: uid("o"), x: cx - w / 2, y: cy - h / 2, w, h, z: topZ(), src });
    };
    img.src = src;
  };

  /* ── pointer ── */
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button === 2) return;
    const t = e.target as HTMLElement;
    if (t.closest("textarea, input, a[data-rec-action], [data-ui]")) return;
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur?.();
    canvasRef.current!.setPointerCapture(e.pointerId);
    const sp = screenPt(e);
    const wp = toWorld(sp);
    const tl = toolRef.current;

    if (e.button === 1 || tl === "hand" || space.current) {
      drag.current = { kind: "pan", sx: e.clientX, sy: e.clientY, cam: camRef.current };
      return;
    }
    const objEl = t.closest("[data-obj]");
    const hitId = objEl?.getAttribute("data-obj") ?? null;
    const hit = hitId ? docRef.current.objects.find((o) => o.id === hitId) : undefined;

    if (tl === "sticky") {
      addObject({ type: "sticky", id: uid("o"), x: wp[0] - 100, y: wp[1] - 100, w: 200, h: 200, z: topZ(), color: "yellow", text: "", size: NEW_SIZE.sticky }, true);
      setTool("select");
      return;
    }
    if (tl === "text") {
      addObject({ type: "text", id: uid("o"), x: wp[0], y: wp[1] - 16, w: 240, h: 32, z: topZ(), text: "", size: NEW_SIZE.text }, true);
      setTool("select");
      return;
    }
    if (tl === "section") {
      const minZ = Math.min(0, ...docRef.current.objects.map((o) => o.z));
      addObject({ type: "frame", id: uid("o"), x: wp[0] - 320, y: wp[1] - 210, w: 640, h: 420, z: minZ - 1, title: "Section" });
      setTool("select");
      return;
    }
    if (tl === "shape") {
      drag.current = { kind: "create", tool: "shape", start: wp, id: null, snap: docRef.current, sx: sp[0], sy: sp[1] };
      return;
    }
    if (tl === "draw") {
      drag.current = { kind: "draw", pts: [wp] };
      setPreview({ kind: "draw", pts: [wp] });
      return;
    }
    if (tl === "eraser") {
      drag.current = { kind: "erase", snap: docRef.current, changed: false };
      eraseAt(wp);
      return;
    }
    if (tl === "connector") {
      const anchor = t.closest("[data-anchor]")?.getAttribute("data-anchor");
      if (anchor) {
        const [id, side] = anchor.split(":") as [string, Side];
        const o = docRef.current.objects.find((x) => x.id === id)!;
        const a = anchorPoint(o, side);
        drag.current = { kind: "connect", from: id, side, start: a };
        setPreview({ kind: "connect", a, b: wp });
      } else if (hit) {
        drag.current = { kind: "connect", from: hit.id, start: wp };
        setPreview({ kind: "connect", a: wp, b: wp });
      }
      return;
    }

    // select tool
    const handle = t.closest("[data-handle]")?.getAttribute("data-handle");
    if (handle && selRef.current.length) {
      const s = docRef.current.objects.filter((o) => selRef.current.includes(o.id));
      const snap = docRef.current;
      if (handle === "rotate" && s.length === 1) {
        const o = s[0];
        drag.current = { kind: "rotate", id: o.id, c: [o.x + o.w / 2, o.y + o.h / 2], snap };
      } else {
        drag.current = { kind: "resize", handle: handle as Handle, box: bounds(s), orig: new Map(s.map((o) => [o.id, o])), start: wp, snap };
      }
      return;
    }
    const connId = t.closest("[data-conn]")?.getAttribute("data-conn");
    if (connId) {
      setSel([]);
      setSelConn(connId);
      return;
    }
    setSelConn(null);
    const titleId = t.closest("[data-frame-title]")?.getAttribute("data-frame-title");
    const id = titleId ?? (hit && hit.type !== "frame" ? hit.id : null);
    if (id) {
      let next = selRef.current;
      if (e.shiftKey) {
        const grp = expand([id]);
        next = next.includes(id) ? next.filter((x) => !grp.includes(x)) : [...next, ...grp];
        setSel(next);
        return;
      }
      if (!next.includes(id)) next = expand([id]);
      setSel(next);
      drag.current = {
        kind: "move",
        ids: withChildren(next),
        start: wp,
        orig: new Map(docRef.current.objects.map((o) => [o.id, o])),
        snap: docRef.current,
        moved: false,
        sx: sp[0],
        sy: sp[1],
      };
      return;
    }
    if (!e.shiftKey) setSel([]);
    drag.current = { kind: "marquee", sx: sp[0], sy: sp[1], base: e.shiftKey ? selRef.current : [] };
  };

  const eraseAt = (wp: Pt) => {
    const d = drag.current;
    if (d?.kind !== "erase") return;
    const r = 6 / camRef.current.s;
    const gone = docRef.current.objects.filter(
      (o) => o.type === "draw" && !o.locked && o.points.some(([x, y]) => Math.hypot(o.x + x - wp[0], o.y + y - wp[1]) <= o.width / 2 + r),
    );
    if (!gone.length) return;
    const ids = new Set(gone.map((o) => o.id));
    d.changed = true;
    apply({ ...docRef.current, objects: docRef.current.objects.filter((o) => !ids.has(o.id)) }, false);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const sp = screenPt(e);
    const wp = toWorld(sp);
    if (!d) {
      if (toolRef.current === "connector") {
        const el = (e.target as HTMLElement).closest("[data-obj], [data-anchor]");
        const id = el?.getAttribute("data-obj") ?? el?.getAttribute("data-anchor")?.split(":")[0] ?? null;
        if (id !== hover) setHover(id);
      }
      return;
    }
    switch (d.kind) {
      case "pan":
        setCam({ ...d.cam, x: d.cam.x + e.clientX - d.sx, y: d.cam.y + e.clientY - d.sy });
        break;
      case "move": {
        if (!d.moved && Math.hypot(sp[0] - d.sx, sp[1] - d.sy) < 3) return;
        d.moved = true;
        const dx = wp[0] - d.start[0];
        const dy = wp[1] - d.start[1];
        const ids = new Set(d.ids);
        apply({ ...docRef.current, objects: docRef.current.objects.map((o) => (ids.has(o.id) ? ({ ...o, x: d.orig.get(o.id)!.x + dx, y: d.orig.get(o.id)!.y + dy } as WbObject) : o)) }, false);
        break;
      }
      case "resize": {
        const { box, handle } = d;
        let [x0, y0, x1, y1] = [box.x, box.y, box.x + box.w, box.y + box.h];
        const dx = wp[0] - d.start[0];
        const dy = wp[1] - d.start[1];
        if (handle.includes("w")) x0 = Math.min(x1 - 20, x0 + dx);
        if (handle.includes("e")) x1 = Math.max(x0 + 20, x1 + dx);
        if (handle.includes("n")) y0 = Math.min(y1 - 20, y0 + dy);
        if (handle.includes("s")) y1 = Math.max(y0 + 20, y1 + dy);
        if (e.shiftKey && handle.length === 2) {
          const k = Math.max((x1 - x0) / box.w, (y1 - y0) / box.h);
          if (handle.includes("w")) x0 = x1 - box.w * k;
          else x1 = x0 + box.w * k;
          if (handle.includes("n")) y0 = y1 - box.h * k;
          else y1 = y0 + box.h * k;
        }
        const kx = (x1 - x0) / box.w;
        const ky = (y1 - y0) / box.h;
        apply(
          {
            ...docRef.current,
            objects: docRef.current.objects.map((o) => {
              const g = d.orig.get(o.id);
              if (!g) return o;
              const n = { ...g, x: x0 + (g.x - box.x) * kx, y: y0 + (g.y - box.y) * ky, w: g.w * kx, h: g.h * ky } as WbObject;
              if (n.type === "draw" && g.type === "draw") n.points = g.points.map(([px, py]) => [px * kx, py * ky]);
              return n;
            }),
          },
          false,
        );
        break;
      }
      case "rotate": {
        let deg = (Math.atan2(wp[1] - d.c[1], wp[0] - d.c[0]) * 180) / Math.PI + 90;
        if (e.shiftKey) deg = Math.round(deg / 15) * 15;
        deg = ((deg % 360) + 360) % 360;
        apply({ ...docRef.current, objects: docRef.current.objects.map((o) => (o.id === d.id ? { ...o, rot: deg } : o)) }, false);
        break;
      }
      case "marquee": {
        const x = Math.min(d.sx, sp[0]);
        const y = Math.min(d.sy, sp[1]);
        const w = Math.abs(sp[0] - d.sx);
        const h = Math.abs(sp[1] - d.sy);
        setPreview({ kind: "marquee", x, y, w, h });
        const c = camRef.current;
        const wr: Rect = { x: (x - c.x) / c.s, y: (y - c.y) / c.s, w: w / c.s, h: h / c.s };
        const hits = docRef.current.objects.filter((o) => (o.type === "frame" ? inside(o, wr) : intersects(o, wr))).map((o) => o.id);
        setSel(expand([...new Set([...d.base, ...hits])]));
        break;
      }
      case "create": {
        if (Math.hypot(sp[0] - d.sx, sp[1] - d.sy) < 4) return;
        const r: Rect = { x: Math.min(d.start[0], wp[0]), y: Math.min(d.start[1], wp[1]), w: Math.abs(wp[0] - d.start[0]), h: Math.abs(wp[1] - d.start[1]) };
        if (!d.id) {
          d.id = uid("o");
          const o: WbObject = { type: "shape", id: d.id, ...r, z: topZ(), shape: shapeKind, fill: "blue", stroke: "none", text: "", size: NEW_SIZE.shape };
          apply({ ...docRef.current, objects: [...docRef.current.objects, o] }, false);
        } else {
          apply({ ...docRef.current, objects: docRef.current.objects.map((o) => (o.id === d.id ? { ...o, ...r } : o)) }, false);
        }
        break;
      }
      case "draw": {
        const last = d.pts[d.pts.length - 1];
        if (Math.hypot(wp[0] - last[0], wp[1] - last[1]) * camRef.current.s < 2) return;
        d.pts.push(wp);
        setPreview({ kind: "draw", pts: [...d.pts] });
        break;
      }
      case "connect":
        setPreview({ kind: "connect", a: d.start, b: wp });
        {
          const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-obj]");
          setHover(el?.getAttribute("data-obj") ?? null);
        }
        break;
      case "erase":
        eraseAt(wp);
        break;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const wp = toWorld(screenPt(e));
    switch (d.kind) {
      case "move":
        if (d.moved) apply(docRef.current, true, d.snap);
        break;
      case "resize":
      case "rotate":
        if (docRef.current !== d.snap) apply(docRef.current, true, d.snap);
        break;
      case "marquee":
        setPreview(null);
        break;
      case "create":
        if (!d.id) {
          const o: WbObject = { type: "shape", id: uid("o"), x: wp[0] - 90, y: wp[1] - 60, w: 180, h: 120, z: topZ(), shape: shapeKind, fill: "blue", stroke: "none", text: "", size: NEW_SIZE.shape };
          apply({ ...d.snap, objects: [...d.snap.objects, o] }, true, d.snap);
          setSel([o.id]);
        } else {
          apply(docRef.current, true, d.snap);
          setSel([d.id]);
        }
        setTool("select");
        break;
      case "draw": {
        setPreview(null);
        if (d.pts.length < 2) break;
        const b = bounds(d.pts.map(([x, y]) => ({ x, y, w: 0, h: 0 })));
        const o: WbObject = {
          type: "draw", id: uid("o"), x: b.x, y: b.y, w: Math.max(b.w, 1), h: Math.max(b.h, 1), z: topZ(),
          points: d.pts.map(([x, y]) => [x - b.x, y - b.y]), color: pen.color, width: pen.width,
        };
        apply({ ...docRef.current, objects: [...docRef.current.objects, o] });
        break;
      }
      case "connect": {
        setPreview(null);
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-obj]");
        const to = el?.getAttribute("data-obj");
        if (to && to !== d.from) {
          const a = docRef.current.objects.find((o) => o.id === d.from)!;
          const b = docRef.current.objects.find((o) => o.id === to)!;
          const [fs, ts] = autoSides(a, b);
          const c: WbConnector = { id: uid("c"), from: d.from, to, fromSide: d.side ?? fs, toSide: ts, curve: true };
          apply({ ...docRef.current, connectors: [...docRef.current.connectors, c] });
          setSel([]);
          setSelConn(c.id);
          setTool("select");
        }
        break;
      }
      case "erase":
        if (d.changed) apply(docRef.current, true, d.snap);
        break;
    }
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    if (toolRef.current !== "select") return;
    // The canvas holds pointer capture, so the event's own target is the canvas: look under the pointer instead.
    const t = (document.elementFromPoint(e.clientX, e.clientY) ?? e.target) as HTMLElement;
    const title = t.closest("[data-frame-title]")?.getAttribute("data-frame-title");
    if (title) {
      setEditing(title);
      return;
    }
    const id = t.closest("[data-obj]")?.getAttribute("data-obj");
    const o = id ? docRef.current.objects.find((x) => x.id === id) : undefined;
    if (!o || o.locked) return;
    if (o.type === "record" && o.href) router.push(o.href);
    else if (isTextObj(o)) {
      setSel([o.id]);
      setEditing(o.id);
    }
  };

  /* ── wheel: scroll pans, ⌘/ctrl + scroll or pinch zooms ── */
  useEffect(() => {
    const el = canvasRef.current!;
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-ui]")) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const r = el.getBoundingClientRect();
        zoomAt(camRef.current.s * Math.exp(-e.deltaY * 0.0025), e.clientX - r.left, e.clientY - r.top);
      } else {
        const c = camRef.current;
        setCam({ ...c, x: c.x - e.deltaX, y: c.y - e.deltaY });
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, setCam]);

  /* ── keyboard ── */
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("input, textarea, select, [contenteditable=true], [role=dialog], [role=menu]") || dlg) return;
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    if (e.key === " ") {
      space.current = true;
      setSpaceDown(true);
      e.preventDefault();
      return;
    }
    if (mod) {
      const run: Record<string, () => void> = {
        z: () => (e.shiftKey ? redo() : undo()),
        y: redo,
        d: duplicate,
        a: () => setSel(docRef.current.objects.map((o) => o.id)),
        b: () => selObjs.some(isTextObj) && patchSel((o) => ({ bold: !("bold" in o && o.bold) })),
        i: () => selObjs.some(isTextObj) && patchSel((o) => ({ italic: !("italic" in o && o.italic) })),
        u: () => selObjs.some(isTextObj) && patchSel((o) => ({ underline: !("underline" in o && o.underline) })),
        x: () => {
          if (e.shiftKey) patchSel((o) => ({ strike: !("strike" in o && o.strike) }));
          else {
            clip.current = selObjs;
            removeSelection();
          }
        },
        l: () => e.shiftKey && toggleLock(),
        c: () => (clip.current = selObjs),
        v: () => pasteObjects(clip.current),
        g: () => group(!e.shiftKey),
        "]": () => layer(e.shiftKey ? "front" : "forward"),
        "}": () => layer("front"),
        "[": () => layer(e.shiftKey ? "back" : "backward"),
        "{": () => layer("back"),
        "=": zoom.zoomIn,
        "+": zoom.zoomIn,
        "-": zoom.zoomOut,
        "0": fit,
      };
      if (run[k]) {
        e.preventDefault();
        run[k]();
      }
      return;
    }
    if (e.altKey) {
      const m: Record<string, () => void> = {
        KeyA: () => alignObjects("left"), KeyD: () => alignObjects("right"), KeyW: () => alignObjects("top"), KeyS: () => alignObjects("bottom"),
        KeyH: () => (e.shiftKey ? distribute("x") : alignObjects("center")), KeyV: () => (e.shiftKey ? distribute("y") : alignObjects("middle")),
      };
      if (m[e.code] && sel.length > 1) {
        e.preventDefault();
        m[e.code]();
      }
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      removeSelection();
      return;
    }
    if (e.key === "Escape") {
      setSel([]);
      setSelConn(null);
      if (toolRef.current !== "draw") setTool("select");
      return;
    }
    if (e.key === "Enter" && sel.length === 1 && selObjs[0] && isTextObj(selObjs[0]) && !selObjs[0].locked) {
      e.preventDefault();
      setEditing(sel[0]);
      return;
    }
    if (e.key.startsWith("Arrow") && sel.length) {
      e.preventDefault();
      const n = e.shiftKey ? 10 : 1;
      const [dx, dy] = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[e.key] ?? [0, 0];
      const ids = new Set(withChildren(sel));
      setObjects((all) => all.map((o) => (ids.has(o.id) ? { ...o, x: o.x + dx, y: o.y + dy } : o)));
      return;
    }
    if (e.key === "?") return setDlg("shortcuts");
    if (e.shiftKey && e.code === "Digit1") return fit();
    if (e.shiftKey && e.code === "Digit2") return zoomToSelection();
    const tools: Record<string, Tool> = { v: "select", h: "hand", n: "sticky", t: "text", r: "shape", a: "connector", d: "draw", e: "eraser", f: "section" };
    if (tools[k] && !e.shiftKey) setTool(tools[k]);
    else if (k === "c" && !e.shiftKey) setDlg("record");
  };
  useEffect(() => {
    const down = (e: KeyboardEvent) => keyRef.current(e);
    const up = (e: KeyboardEvent) => {
      if (e.key === " ") {
        space.current = false;
        setSpaceDown(false);
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  /* ── export ── */
  const [exporting, setExporting] = useState<null | { what: "board" | "selection"; fmt: "png" | "svg" }>(null);
  useEffect(() => {
    if (!exporting || !exportRef.current) return;
    const svg = cssVars(new XMLSerializer().serializeToString(exportRef.current));
    const name = board.name.replace(/[^\w-]+/g, "-").toLowerCase();
    const save = (blob: Blob, ext: string) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${name}.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    if (exporting.fmt === "svg") save(new Blob([svg], { type: "image/svg+xml" }), "svg");
    else {
      const vb = exportRef.current.viewBox.baseVal;
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = vb.width * 2;
        c.height = vb.height * 2;
        const g = c.getContext("2d")!;
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => b && save(b, "png"));
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }
    setExporting(null);
  }, [exporting, board.name]);

  const header: HeaderActions = {
    rename: (name) => updateBoard(board.id, { name }),
    toggleFavorite,
    copyLink: () => {
      navigator.clipboard?.writeText(window.location.href);
      toast("Link copied");
    },
    duplicate: () => {
      const b = createBoard({ name: `${board.name} copy`, customer: board.customer, objects: docRef.current.objects, connectors: docRef.current.connectors });
      router.push(`/whiteboards/${b.id}`);
    },
    changeCustomer: () => setDlg("customer"),
    exportAs: (what, f) => setExporting({ what, fmt: f }),
    templates: () => setDlg("templates"),
    toggleCursors: () => setCursorsOn((v) => !v),
    shortcuts: () => setDlg("shortcuts"),
    remove: () => {
      deleteBoard(board.id);
      router.push("/whiteboards");
    },
    fullscreen: () => {
      const el = wrapRef.current;
      if (document.fullscreenElement) document.exitFullscreen();
      else el?.requestFullscreen?.();
    },
    close: () => router.push("/whiteboards"),
  };

  const applyTemplate = (b: Partial<Board>) => {
    apply({ objects: b.objects ?? [], connectors: b.connectors ?? [] });
    if (board.name === "Untitled board") updateBoard(board.id, { name: b.name ?? board.name, ...(b.customer ? { customer: b.customer } : null) });
    setSel([]);
    requestAnimationFrame(fit);
  };

  /* ── render ── */
  const c = cam ?? { x: 0, y: 0, s: 1 };
  const content = bounds(objs);
  const sorted = useMemo(() => [...objs].sort((a, b) => a.z - b.z), [objs]);
  const selBox = selObjs.length ? bounds(selObjs) : null;
  const single = selObjs.length === 1 ? selObjs[0] : null;
  const others = useMemo(() => board.people.filter((p) => p.name !== board.owner.name), [board.people, board.owner.name]);
  const cursorArea = useMemo(() => (objs.length ? content : { x: -300, y: -200, w: 600, h: 400 }), [objs.length, content.x, content.y, content.w, content.h]);
  const canvasCursor = spaceDown || tool === "hand" ? (drag.current?.kind === "pan" ? "cursor-grabbing" : "cursor-grab") : tool === "select" ? "cursor-default" : "cursor-crosshair";
  const hoverObj = tool === "connector" && hover ? byId.get(hover) : undefined;
  const exportObjs = exporting?.what === "selection" ? selObjs : objs;
  const exportVb = pad(bounds(exportObjs), 40);

  return (
    <div ref={wrapRef} className="flex min-h-0 w-full flex-1 flex-col bg-appBg">
      <BoardHeader board={board} favorite={favorite} cursors={cursorsOn} hasSelection={sel.length > 0} a={header} nameRef={nameRef} />
      <div className="@container/board relative flex min-h-0 flex-1 flex-col">
        <div
          ref={canvasRef}
          className={`wb-canvas relative min-h-0 flex-1 touch-none overflow-hidden bg-appBg bg-[radial-gradient(circle,var(--ac-border)_1.1px,transparent_1.3px)] outline-none select-none ${canvasCursor}`}
          style={{ backgroundSize: `${gridStep(c.s) * c.s}px ${gridStep(c.s) * c.s}px`, backgroundPosition: `${c.x}px ${c.y}px` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => !drag.current && setHover(null)}
          onDoubleClick={onDoubleClick}
        >
          {cam && (
            <div className="absolute top-0 left-0 origin-top-left" style={{ transform: `translate(${c.x}px, ${c.y}px) scale(${c.s})` }}>
              {sorted.map((o) => (
                <ObjectView key={o.id} o={o} editing={editing === o.id} onEditDone={onEditDone} />
              ))}
              <svg className="pointer-events-none absolute top-0 left-0 overflow-visible" width="1" height="1" style={{ zIndex: 99999 }} aria-hidden="true">
                {doc.connectors.map((cn) => {
                  const a = byId.get(cn.from);
                  const b = byId.get(cn.to);
                  if (!a || !b) return null;
                  const { d, head } = connectorPath(cn, a, b);
                  const on = selConn === cn.id;
                  const ink = on ? "var(--ac-text-primary)" : "var(--ac-text-muted)";
                  return (
                    <g key={cn.id}>
                      {on && <path d={d} fill="none" stroke="var(--ac-highlight)" strokeOpacity={0.35} strokeWidth={6 / c.s + 2} strokeLinecap="round" strokeLinejoin="round" />}
                      <path d={d} fill="none" stroke={ink} strokeWidth={2} strokeDasharray={cn.dashed ? "8 6" : undefined} strokeLinecap="round" strokeLinejoin="round" />
                      <path d={head} fill={ink} />
                      <path data-conn={cn.id} d={d} fill="none" stroke="transparent" strokeWidth={14 / c.s} pointerEvents={tool === "connector" ? "none" : "stroke"} />
                    </g>
                  );
                })}
                {preview?.kind === "connect" && (
                  <path d={`M${preview.a[0]} ${preview.a[1]} L${preview.b[0]} ${preview.b[1]}`} fill="none" stroke="var(--ac-text-primary)" strokeWidth={2.5 / c.s} strokeLinecap="round" />
                )}
                {preview?.kind === "draw" && (
                  <path d={drawPreview(preview.pts)} fill="none" stroke={pen.color} strokeWidth={pen.width} strokeLinecap="round" strokeLinejoin="round" />
                )}
              </svg>
            </div>
          )}

          {/* selection, in screen space */}
          {cam && selBox && !editing && (
            <div
              className="pointer-events-none absolute transition-[left,top,width,height] duration-75"
              style={{
                left: selBox.x * c.s + c.x,
                top: selBox.y * c.s + c.y,
                width: selBox.w * c.s,
                height: selBox.h * c.s,
                ...(single?.rot ? { transform: `rotate(${single.rot}deg)` } : null),
              }}
            >
              {single?.locked ? (
                <div className="absolute -inset-px rounded-[3px] border-[1.5px] border-dashed border-textMuted" />
              ) : (
                <>
                  <div className="absolute -inset-px rounded-[3px] border-[1.5px] border-[var(--ac-highlight)]" />
                  {!single &&
                    selObjs.map((o) => (
                      <div
                        key={o.id}
                        className="absolute rounded-[2px] border border-[var(--ac-highlight)]/50"
                        style={{ left: (o.x - selBox.x) * c.s, top: (o.y - selBox.y) * c.s, width: o.w * c.s, height: o.h * c.s }}
                      />
                    ))}
                  {(single ? (single.type === "text" ? (["e", "w"] as Handle[]) : HANDLES) : (["nw", "ne", "se", "sw"] as Handle[])).map((h) => (
                    <span
                      key={h}
                      data-handle={h}
                      role="presentation"
                      className={`pointer-events-auto absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-[2px] border-[1.5px] border-[var(--ac-highlight)] bg-white ${HANDLE_POS[h][2]}`}
                      style={{ left: HANDLE_POS[h][0], top: HANDLE_POS[h][1] }}
                    />
                  ))}
                  {single && single.type !== "frame" && (
                    <span
                      data-handle="rotate"
                      role="presentation"
                      title="Rotate (hold Shift to snap)"
                      className="pointer-events-auto absolute -top-7 left-1/2 flex size-5 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-borderDark bg-appBg text-textSecondary shadow-xs"
                    >
                      <RotateCw className="size-3" />
                    </span>
                  )}
                </>
              )}
            </div>
          )}

          {cam && hoverObj && hoverObj.type !== "draw" && (
            <>
              <div
                className="pointer-events-none absolute rounded-[4px] border border-[var(--ac-highlight)]/60"
                style={{ left: hoverObj.x * c.s + c.x - 2, top: hoverObj.y * c.s + c.y - 2, width: hoverObj.w * c.s + 4, height: hoverObj.h * c.s + 4 }}
              />
              {(["top", "right", "bottom", "left"] as Side[]).map((side) => {
                const [x, y] = anchorPoint(hoverObj, side);
                return (
                  <span
                    key={side}
                    data-anchor={`${hoverObj.id}:${side}`}
                    role="presentation"
                    className="absolute size-3 -translate-x-1/2 -translate-y-1/2 cursor-crosshair rounded-full border-2 border-[var(--ac-highlight)] bg-white transition-transform hover:scale-125"
                    style={{ left: x * c.s + c.x, top: y * c.s + c.y }}
                  />
                );
              })}
            </>
          )}

          {preview?.kind === "marquee" && (
            <div
              className="pointer-events-none absolute rounded-sm border border-[var(--ac-highlight)] bg-[var(--ac-highlight)]/8"
              style={{ left: preview.x, top: preview.y, width: preview.w, height: preview.h }}
            />
          )}
        </div>

        {cam && cursorsOn && others.length > 0 && <Cursors people={others} cam={c} area={cursorArea} start={CURSOR_START[board.id]} />}

        {cam && objs.length === 0 && (
          <div className="pointer-events-none absolute inset-x-0 top-[16%] flex justify-center px-6">
            <div data-ui="true" className="pointer-events-auto flex w-full max-w-[600px] animate-fade-in flex-col items-center gap-4 text-center">
              <div className="flex flex-col gap-1.5">
                <span className="text-body text-textPrimary">Start with a template</span>
                <span className="text-label text-textMuted">Or press N for a sticky note, R for a shape or F for a section, then click the board.</span>
              </div>
              <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
                {STARTERS.map((id) => TEMPLATES.find((t) => t.id === id)!).map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => applyTemplate(boardFromTemplate(t))}
                      className="group flex w-full flex-col overflow-hidden rounded-xl border border-borderDark bg-card text-left shadow-xs transition-[border-color,box-shadow] duration-(--motion-base) hover:border-textMuted/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-textMuted/40 focus-visible:outline-none"
                    >
                      <BoardThumb board={t} className="hidden aspect-[16/10] border-b border-borderDark sm:block" />
                      <span className="px-3 py-2.5 text-label text-textPrimary">{t.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setDlg("templates")}
                className="flex h-control items-center gap-1.5 rounded-md px-2 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
              >
                <LayoutTemplate className="size-4" />
                Browse all {TEMPLATES.length} templates
              </button>
            </div>
          </div>
        )}

        {cam && minimap && objs.length > 0 && (
          <Minimap
            objects={objs}
            connectors={doc.connectors}
            cam={c}
            size={size}
            onCenter={(x, y) => setCam({ ...camRef.current, x: size.w / 2 - x * camRef.current.s, y: size.h / 2 - y * camRef.current.s })}
          />
        )}

        <div className="@container pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center gap-2 px-3 [&>*]:pointer-events-auto">
          {!editing && tool === "select" && <FormatBar objs={selObjs} a={fmt} />}
          <Toolbar
            tool={tool}
            setTool={(t) => {
              setTool(t);
              if (t !== "select") setSelConn(null);
            }}
            shapeKind={shapeKind}
            setShapeKind={setShapeKind}
            pen={pen}
            setPen={setPen}
            canUndo={hist.current.past.length > 0}
            canRedo={hist.current.future.length > 0}
            undo={undo}
            redo={redo}
            scale={c.s}
            zoom={zoom}
            hasSelection={sel.length > 0}
            minimap={minimap}
            toggleMinimap={() => setMinimap((v) => !v)}
            onImage={addImage}
            onRecord={() => setDlg("record")}
          />
        </div>
      </div>

      {exporting && (
        <svg ref={exportRef} xmlns="http://www.w3.org/2000/svg" className="hidden" viewBox={`${exportVb.x} ${exportVb.y} ${exportVb.w} ${exportVb.h}`} width={exportVb.w} height={exportVb.h}>
          <BoardShapes objects={exportObjs} connectors={doc.connectors.filter((cn) => exportObjs.some((o) => o.id === cn.from) && exportObjs.some((o) => o.id === cn.to))} />
        </svg>
      )}

      <AddRecordDialog open={dlg === "record"} onOpenChange={(v) => setDlg(v ? "record" : null)} customer={board.customer?.name} onPick={addRecord} />
      <TaskDialog
        open={dlg === "task"}
        onOpenChange={(v) => setDlg(v ? "task" : null)}
        text={single && single.type === "sticky" ? single.text : ""}
        customer={board.customer?.name ?? null}
        onCreate={({ title, customer, due }) => {
          if (!single) return;
          const o: WbObject = {
            type: "record", id: single.id, x: single.x, y: single.y, w: 260, h: 124, z: single.z, kind: "task", title,
            sub: [`Due ${due.toLowerCase()}`, customer].filter(Boolean).join(" · "), href: "/tasks",
          };
          setObjects((all) => all.map((x) => (x.id === single.id ? o : x)));
        }}
      />
      <ShortcutsDialog open={dlg === "shortcuts"} onOpenChange={(v) => setDlg(v ? "shortcuts" : null)} />
      <LinkCustomerDialog
        open={dlg === "customer"}
        onOpenChange={(v) => setDlg(v ? "customer" : null)}
        customer={board.customer?.name ?? null}
        onLink={(cu) => updateBoard(board.id, { customer: cu })}
      />
      <TemplatesDialog open={dlg === "templates"} onOpenChange={(v) => setDlg(v ? "templates" : null)} onUse={applyTemplate} />
    </div>
  );
}

function drawPreview(pts: Pt[]) {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
}
