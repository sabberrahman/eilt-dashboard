"use client";

import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "@/components/ui/cn";
import { RaisedLayer } from "./layer";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

const MOTION =
  "duration-(--motion-panel) ease-smooth outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.98] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]";

const SIZES = {
  /** Themes: 480 wide, at most 70% of the viewport tall. */
  sm: "flex max-h-[min(695px,calc((100dvh-32px)*0.7))] w-[min(480px,calc(100vw-32px))] flex-col",
  md: "flex max-h-[calc(100dvh-32px)] w-[min(640px,calc(100vw-32px))] flex-col",
  /** Add Agent wizard: 1100 × 700, two panes from md up. */
  wizard:
    "grid h-[min(700px,calc(100vh-32px))] max-h-[calc(100dvh-32px)] w-[min(1100px,calc(100vw-32px))] grid-cols-1 flex-col md:grid-cols-[1.05fr_1fr]",
} as const;

export type DialogContentProps = React.ComponentPropsWithoutRef<typeof D.Content> & {
  size?: keyof typeof SIZES;
  /** "clear" leaves the page visible and clickable-looking (Themes); "veil" whitens it by half (wizard). */
  overlay?: "clear" | "veil";
};

/**
 * Centred panel, 16px radius, long soft shadow, 0.3s fade + zoom from 98%.
 * Escape and an outside click close it; focus is trapped inside.
 */
export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { size = "sm", overlay = "clear", className, children, ...rest },
  ref,
) {
  return (
    <D.Portal>
      <D.Overlay
        data-slot="dialog-overlay"
        className={cn(
          "fixed inset-0 z-[90]",
          overlay === "veil" &&
            "bg-appBg/50 duration-(--motion-base) data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
        )}
      />
      <D.Content
        ref={ref}
        data-slot="dialog-content"
        aria-describedby={undefined}
        className={cn(
          "fixed top-1/2 left-1/2 z-[91] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-borderDark bg-appBg shadow-[0_32px_100px_-24px_rgba(0,0,0,0.35)]",
          SIZES[size],
          MOTION,
          className,
        )}
        {...rest}
      >
        <RaisedLayer>{children}</RaisedLayer>
      </D.Content>
    </D.Portal>
  );
});

/** Title block with the round-cornered close button at the right (24px padding). */
export function DialogHeader({ title, description, close = true }: { title: React.ReactNode; description?: React.ReactNode; close?: boolean }) {
  return (
    <div className="flex shrink-0 items-start justify-between gap-4 px-6 pt-6">
      <div className="flex flex-col gap-1">
        <D.Title className="text-title leading-7 font-medium text-textPrimary">{title}</D.Title>
        {description && <D.Description className="text-label text-textMuted">{description}</D.Description>}
      </div>
      {close && (
        <D.Close
          aria-label="Close"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
        >
          <X className="size-4" />
        </D.Close>
      )}
    </div>
  );
}

export function DialogBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex min-h-0 flex-col gap-6 overflow-y-auto px-6 pt-5 pb-6", className)}>{children}</div>;
}

export function DialogFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex shrink-0 items-center justify-between gap-3 border-t border-borderDark px-6 py-4", className)}>{children}</div>;
}

export const DialogTitle = D.Title;
export const DialogDescription = D.Description;
