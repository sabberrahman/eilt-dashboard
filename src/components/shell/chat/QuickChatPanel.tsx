"use client";

// Quick Chat: the agent conversation in a panel over the main area. Four layouts, as measured:
// popup 500 wide, 16px from the top, main height − 32, centred, draggable by its header and resizable
// from every edge; drawer 612 wide on the right with a resize edge; full fills main; min is the header
// alone, 420 wide, 16px from the bottom-right. Open/close fade 0.2s (popup/full/min scale from 95%),
// the drawer slides 0.3s. Switching layout fades the old one out for 100ms, then fades the new one in.
import { useCallback, useEffect, useRef, useState } from "react";
import { AppWindow, Check, Maximize, Minimize2, PanelRight, Star, X } from "lucide-react";
import { AgentMark } from "@/components/marks/AgentMark";
import { ComposeDialog, type ComposeSeed } from "@/components/emails/ComposeDialog";
import { Popover, PopoverContent, PopoverTrigger, MenuButton, MenuLabel } from "@/components/overlay/Popover";
import { toast } from "@/components/overlay/Toast";
import { FOLLOW_UPS, HOME_EXAMPLES, QUARTERLY_CHAT, REPLAY_SUGGESTIONS, titleFor, type ChatCard } from "@/data/agent-chat";
import { useShell, type ChatMode } from "../ShellContext";
import { ChatComposer } from "./ChatComposer";
import { ChatThread, readyTurn, useAgentChat } from "./ChatThread";

export const CHAT_LAYOUTS: { mode: ChatMode; label: string; icon: typeof PanelRight }[] = [
  { mode: "drawer", label: "Side Drawer", icon: PanelRight },
  { mode: "full", label: "Full Page", icon: Maximize },
  { mode: "popup", label: "Pop Up", icon: AppWindow },
  { mode: "min", label: "Minimize", icon: Minimize2 },
];

const POPUP_W = 500;
const DRAWER_W = 612;
type Box = { left: number; top: number; width: number; height: number };
type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
const HANDLES: { edge: Edge; cls: string }[] = [
  { edge: "n", cls: "inset-x-3 top-0 h-1.5 cursor-ns-resize" },
  { edge: "s", cls: "inset-x-3 bottom-0 h-1.5 cursor-ns-resize" },
  { edge: "w", cls: "inset-y-3 left-0 w-1.5 cursor-ew-resize" },
  { edge: "e", cls: "inset-y-3 right-0 w-1.5 cursor-ew-resize" },
  { edge: "nw", cls: "top-0 left-0 size-3 cursor-nwse-resize" },
  { edge: "ne", cls: "top-0 right-0 size-3 cursor-nesw-resize" },
  { edge: "sw", cls: "bottom-0 left-0 size-3 cursor-nesw-resize" },
  { edge: "se", cls: "right-0 bottom-0 size-3 cursor-nwse-resize" },
];

const headBtn = "flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-panelBg";

export function QuickChatPanel() {
  const { chat, setChat } = useShell();
  const convo = useAgentChat();
  const [text, setText] = useState("");
  const [fav, setFav] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>();
  // Replayed conversations show their suggestions from the start, as the reference does.
  const [early, setEarly] = useState(false);
  const [seed, setSeed] = useState<ComposeSeed | null>(null);
  // What is drawn: lags `chat.mode` by 100ms while switching so the old layout can fade out.
  const [mode, setMode] = useState<ChatMode>("drawer");
  const [visible, setVisible] = useState(false);
  const [box, setBox] = useState<Box | null>(null);
  const [drawerW, setDrawerW] = useState(DRAWER_W);
  const [dragging, setDragging] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const handled = useRef(0);
  // Bumped on every open so the composer's examples restart from the first line.
  const [opened, setOpened] = useState(0);
  useEffect(() => {
    if (chat.open) setOpened((n) => n + 1);
  }, [chat.open]);

  // Open, close and switch layout.
  useEffect(() => {
    if (!chat.open) {
      setVisible(false);
      return;
    }
    if (visible && mode !== chat.mode) {
      setVisible(false);
      const t = window.setTimeout(() => {
        setMode(chat.mode);
        requestAnimationFrame(() => setVisible(true));
      }, 100);
      return () => window.clearTimeout(t);
    }
    setMode(chat.mode);
    const r = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat.open, chat.mode]);

  // Conversations handed over from the Agents page or a saved chat.
  useEffect(() => {
    const h = chat.handoff;
    if (!h || h.key === handled.current) return;
    handled.current = h.key;
    setText("");
    setSuggestions(undefined);
    setEarly(false);
    if (h.replay) {
      setFav(false);
      convo.replay(h.replay, chat.agent);
      setSuggestions(h.replay.suggestions ?? REPLAY_SUGGESTIONS);
      setEarly(true);
    } else if (h.preset === "quarterly") {
      convo.adopt(QUARTERLY_CHAT.turns.map((t) => readyTurn(t.user, chat.agent, t.script, t.reasoning)));
      setSuggestions(QUARTERLY_CHAT.suggestions);
    } else if (h.turns) {
      convo.adopt(h.turns);
    } else {
      convo.reset();
      setFav(false);
      if (h.prompt) convo.send(h.prompt, chat.agent);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat.handoff]);

  const send = (q: string) => {
    if (!q.trim() || convo.busy) return;
    if (!convo.turns.length && !chat.title) setChat({ title: titleFor(q) });
    setSuggestions(undefined);
    convo.send(q.trim(), chat.agent);
    setText("");
  };

  const close = () => setChat({ open: false });
  const switchTo = (m: ChatMode) => setChat({ mode: m });

  // Popup geometry: centred in main, 16px from the top and bottom.
  const host = () => ref.current?.parentElement?.getBoundingClientRect();
  const popupBox = (): Box => {
    const r = host();
    const w = r?.width ?? 1200;
    const h = r?.height ?? 800;
    return box ?? { left: Math.round((w - POPUP_W) / 2), top: 16, width: POPUP_W, height: h - 32 };
  };

  const drag = useCallback(
    (e: React.PointerEvent, edge: Edge | "move") => {
      if (e.button !== 0) return;
      const start = popupBox();
      const x0 = e.clientX;
      const y0 = e.clientY;
      const r = host();
      const W = r?.width ?? 1200;
      const H = r?.height ?? 800;
      e.preventDefault();
      setDragging(true);
      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - x0;
        const dy = ev.clientY - y0;
        const b = { ...start };
        if (edge === "move") {
          b.left = Math.min(Math.max(start.left + dx, 8 - start.width + 120), W - 120);
          b.top = Math.min(Math.max(start.top + dy, 0), H - 48);
        } else {
          if (edge.includes("e")) b.width = Math.max(360, start.width + dx);
          if (edge.includes("s")) b.height = Math.max(320, start.height + dy);
          if (edge.includes("w")) {
            b.width = Math.max(360, start.width - dx);
            b.left = start.left + start.width - b.width;
          }
          if (edge.includes("n")) {
            b.height = Math.max(320, start.height - dy);
            b.top = start.top + start.height - b.height;
          }
        }
        setBox(b);
      };
      const up = () => {
        setDragging(false);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [box],
  );

  const resizeDrawer = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const x0 = e.clientX;
    const w0 = drawerW;
    const max = (host()?.width ?? 1400) - 80;
    e.preventDefault();
    setDragging(true);
    const move = (ev: PointerEvent) => setDrawerW(Math.min(max, Math.max(420, w0 + x0 - ev.clientX)));
    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const openDraft = (c: Extract<ChatCard, { kind: "draft" }>) =>
    setSeed({ to: [{ name: c.to, email: c.email, avatar: c.avatar }], subject: c.subject, body: c.body, company: c.company });

  const pb = popupBox();
  const style: React.CSSProperties =
    mode === "popup"
      ? { top: pb.top, height: pb.height, width: pb.width, left: pb.left }
      : mode === "drawer"
        ? { height: "100%", width: drawerW, right: 0, top: 0, maxWidth: "100vw" }
        : mode === "full"
          ? { height: "100%", width: "100%", inset: 0 }
          : { height: "auto", width: "min(420px, 100% - 32px)", right: 16, bottom: 16 };

  const frame =
    mode === "drawer"
      ? `border-l border-borderDark drawer-shadow transition-[translate,opacity] duration-300 ease-smooth ${visible ? "" : "translate-x-full opacity-0"}`
      : `${mode === "full" ? "" : "rounded-popover border border-borderDark shadow-2xl"} ${mode === "popup" ? "overflow-hidden" : ""} transition-[opacity,scale] duration-200 ease-out ${
          visible ? "" : "scale-95 opacity-0"
        }`;
  const title = chat.title ?? "New chat";

  return (
    <>
      <div
        ref={ref}
        role="dialog"
        aria-modal={false}
        aria-label={title}
        aria-hidden={!visible}
        inert={!visible}
        data-mode={mode}
        data-open={visible}
        data-dragging={dragging}
        style={style}
        className={`chat-panel bottom-sheet absolute z-50 flex flex-col bg-appBg ${frame} ${visible ? "" : "pointer-events-none"} ${dragging ? "select-none" : ""}`}
      >
        {mode === "popup" &&
          HANDLES.map((h) => <div key={h.edge} aria-hidden onPointerDown={(e) => drag(e, h.edge)} className={`absolute z-50 touch-none ${h.cls}`} />)}
        {mode === "drawer" && (
          <div
            aria-hidden
            title="Drag to resize · double-click to reset"
            onPointerDown={resizeDrawer}
            onDoubleClick={() => setDrawerW(DRAWER_W)}
            className="absolute top-0 left-0 z-50 -ml-1 hidden h-full w-2 cursor-ew-resize transition-colors hover:bg-textMuted/20 md:block"
          />
        )}

        <div
          data-chat-header
          onPointerDown={(e) => mode === "popup" && !(e.target as HTMLElement).closest("button") && drag(e, "move")}
          onClick={(e) => mode === "min" && !(e.target as HTMLElement).closest("button") && switchTo("popup")}
          className="box-border flex h-tabbar w-full shrink-0 flex-row items-center border-b border-borderDark bg-appBg p-2"
        >
          <div className="flex h-control-lg grow flex-row items-center gap-2 overflow-hidden rounded-md p-2">
            <span className="hidden text-body leading-5 whitespace-nowrap text-textMuted sm:inline">Agent</span>
            <span className="hidden text-body leading-5 text-textMuted sm:inline">/</span>
            <span className="hidden text-body leading-5 whitespace-nowrap text-textMuted sm:inline">{chat.agent}</span>
            <span className="hidden text-body leading-5 text-textMuted sm:inline">/</span>
            <span className="truncate text-body leading-5 font-medium whitespace-nowrap text-textPrimary">{title}</span>
          </div>
          <button
            type="button"
            aria-pressed={fav}
            title={fav ? "Remove from favorites" : "Add to favorites"}
            onClick={() => setFav((f) => !f)}
            className="flex h-control-lg shrink-0 flex-row items-center gap-2 rounded-md py-2 pr-2.5 pl-2 transition-colors hover:bg-panelBg"
          >
            <Star
              className={`size-4 shrink-0 transition-[color,fill,transform] duration-(--motion-base) ease-smooth ${fav ? "scale-110 fill-amber-400 text-amber-400" : "text-textMuted"}`}
            />
            <span className="hidden text-body leading-5 whitespace-nowrap text-textMuted sm:inline">Favorite</span>
          </button>
          <div className="mx-1 hidden h-4.5 w-hairline shrink-0 bg-borderDark sm:block" />
          <div className="relative ml-1 flex h-control-lg shrink-0 flex-row items-center gap-1">
            <Popover>
              <PopoverTrigger aria-label="Switch layout" className={`${headBtn} data-[state=open]:bg-panelBg`}>
                <AppWindow className="size-4 text-textSecondary" />
              </PopoverTrigger>
              <PopoverContent align="end" sideOffset={6} className="w-56">
                <MenuLabel>Switch layout</MenuLabel>
                <div className="flex w-full flex-col">
                  {CHAT_LAYOUTS.map((l) => (
                    <MenuButton
                      key={l.mode}
                      icon={<l.icon />}
                      selected={mode === l.mode}
                      onClick={() => mode !== l.mode && switchTo(l.mode)}
                      className="h-8 whitespace-nowrap"
                    >
                      {l.label}
                    </MenuButton>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <button type="button" aria-label="Close chat" onClick={close} className={headBtn}>
              <X className="size-4 text-textMuted" />
            </button>
          </div>
        </div>

        {mode !== "min" && (
          <>
            <ChatThread
              panel
              turns={convo.turns}
              onRegenerate={convo.regenerate}
              onOpenDraft={openDraft}
              onChoice={send}
              suggestions={suggestions}
              suggestionsEarly={early}
              empty={
                <div className="flex flex-1 animate-fade-in flex-col items-center justify-center gap-2 px-6 text-center">
                  <AgentMark agent={chat.agent} className="size-6 shrink-0" />
                  <p className="font-serif text-heading leading-7 text-textPrimary">New chat with {chat.agent}</p>
                  <p className="max-w-[320px] text-caption leading-4.5 text-textMuted">Ask anything about your customers, contracts or reports.</p>
                </div>
              }
            />
            <div className="flex w-full shrink-0 flex-col items-center gap-2.5 bg-appBg p-4">
              <ChatComposer
                key={opened}
                variant="dock"
                value={text}
                onChange={setText}
                onSend={send}
                examples={convo.turns.length ? FOLLOW_UPS : HOME_EXAMPLES}
                disabled={convo.busy}
              />
            </div>
          </>
        )}
      </div>
      {seed && (
        <ComposeDialog
          seed={seed}
          onClose={() => setSeed(null)}
          onDiscard={() => setSeed(null)}
          onSend={(to) => {
            setSeed(null);
            toast({ icon: <Check />, message: `Email sent to ${to[0]?.name ?? "contact"}` });
          }}
        />
      )}
    </>
  );
}
