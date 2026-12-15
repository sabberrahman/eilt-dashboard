"use client";

import {
  ArrowUpRight, Bug, ChevronRight, CirclePlay, Lightbulb, Megaphone, MessagesSquare, MonitorPlay, Search, Sparkles, Type, UsersRound, X,
  type LucideIcon,
} from "lucide-react";
import { Drawer } from "@/components/overlay/Drawer";
import { useShell } from "./ShellContext";

const RESOURCES: [LucideIcon, string][] = [
  [CirclePlay, "Demo"],
  [Type, "Glossary"],
  [UsersRound, "Community"],
  [Sparkles, "New features"],
  [MonitorPlay, "Webinars"],
];

const LINK = "group flex h-control-lg w-full items-center gap-3 rounded-md px-2 text-left transition-colors hover:bg-panelBg";
const LABEL = "min-w-0 flex-1 truncate text-body text-textSecondary group-hover:text-textPrimary";

function Row({ icon: Icon, label, external }: { icon: LucideIcon; label: string; external?: boolean }) {
  const inner = (
    <>
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className={LABEL}>{label}</span>
      {external ? (
        <ArrowUpRight className="size-4 shrink-0 text-textMuted transition-transform duration-(--motion-fast) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      ) : (
        <ChevronRight className="size-4 shrink-0 text-textMuted transition-transform duration-(--motion-fast) group-hover:translate-x-0.5" />
      )}
    </>
  );
  return external ? (
    <a href="#" className={LINK}>
      {inner}
    </a>
  ) : (
    <button type="button" className={LINK}>
      {inner}
    </button>
  );
}

/** Header "?" → Help, a 420px drawer with a soft colour wash. */
export function HelpDrawer() {
  const { helpOpen, setHelpOpen } = useShell();
  return (
    <Drawer open={helpOpen} onOpenChange={setHelpOpen} label="Help" width={420} minWidth={360} header={null} bodyClassName="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-56 opacity-70 dark:opacity-35"
        style={{
          background:
            "radial-gradient(60% 90% at 12% 0%, #fb7185aa, transparent 70%), radial-gradient(55% 80% at 50% -10%, #d946efaa, transparent 70%), radial-gradient(60% 90% at 92% 0%, #60a5faaa, transparent 70%)",
        }}
      />
      <div className="relative flex items-center justify-between px-4 pt-3">
        <span />
        <button
          type="button"
          aria-label="Close help"
          onClick={() => setHelpOpen(false)}
          className="flex size-control-lg items-center justify-center rounded-full bg-appBg/50 text-textSecondary backdrop-blur transition-colors hover:bg-appBg/80 hover:text-textPrimary"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="relative flex animate-fade flex-col">
        <div className="flex flex-col gap-7 px-4 pt-6 pb-6">
          <h2 className="px-1 font-serif text-display-sm leading-[1.15] font-normal text-textPrimary">
            Hi Jane,
            <br />
            How can we help?
          </h2>
          <div className="flex flex-col gap-3">
            <label className="flex h-control-lg items-center gap-2 rounded-lg border border-borderDark bg-appBg/90 px-3 shadow-xs backdrop-blur transition-colors focus-within:border-textMuted">
              <Search className="size-4 shrink-0 text-textMuted" />
              <input
                type="search"
                placeholder="Search for help"
                aria-label="Search help articles"
                className="min-w-0 flex-1 bg-transparent text-body text-textPrimary outline-none placeholder:text-textMuted"
              />
            </label>
            <button
              type="button"
              className="group flex items-center gap-3 rounded-lg border border-borderDark bg-card p-3 text-left shadow-xs transition-[border-color,box-shadow] hover:border-textMuted/40 hover:shadow-sm"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300">
                <MessagesSquare className="size-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-body text-textPrimary">Send us a message</span>
                <span className="flex items-center gap-1.5 text-caption text-textMuted">
                  <span className="size-1.5 shrink-0 rounded-full bg-green-500" />
                  We typically reply in 5 minutes or less
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-textMuted transition-transform duration-(--motion-fast) group-hover:translate-x-0.5" />
            </button>
          </div>
          <section className="flex flex-col gap-1">
            <h3 className="px-1 pb-1.5 text-caption text-textMuted">More resources</h3>
            {RESOURCES.map(([icon, label]) => (
              <Row key={label} icon={icon} label={label} external />
            ))}
          </section>
          <section className="flex flex-col gap-1">
            <h3 className="px-1 pb-1.5 text-caption text-textMuted">Contact us</h3>
            <Row icon={Lightbulb} label="Request a feature" external />
            <Row icon={Megaphone} label="Marketing & sponsorships" />
            <Row icon={Bug} label="Report a bug" />
          </section>
          <div className="flex items-center justify-between gap-3 border-t border-borderDark px-1 pt-4 text-caption text-textMuted">
            <a href="#" className="flex items-center gap-1.5 transition-colors hover:text-textSecondary">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-green-500/50" />
                <span className="relative size-2 rounded-full bg-green-500" />
              </span>
              All systems operational
            </a>
            <span>Poneglyph v 3.1.0</span>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
