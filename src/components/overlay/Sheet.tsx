"use client";

import { Dialog as D } from "radix-ui";
import { forwardRef } from "react";
import { cn } from "@/components/ui/cn";
import { RaisedLayer } from "./layer";

export const Sheet = D.Root;
export const SheetTrigger = D.Trigger;
export const SheetClose = D.Close;

const SIDES = {
  left: "inset-y-0 left-0 h-full data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left w-[min(84vw,300px)]",
  right: "inset-y-0 right-0 h-full data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right w-[min(84vw,300px)]",
  bottom: "inset-x-0 bottom-0 h-auto max-h-[calc(100dvh-40px)] rounded-t-2xl data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
  top: "inset-x-0 top-0 h-auto data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
} as const;

export type SheetContentProps = React.ComponentPropsWithoutRef<typeof D.Content> & {
  side?: keyof typeof SIDES;
  /** Screen-reader title (the reference's mobile nav uses "Navigation"). */
  title: string;
  description?: string;
};

/**
 * Full-height sheet over the whole app (the phone navigation drawer):
 * slides in over 0.3s, out over 0.2s, clear backdrop, 48px soft shadow.
 */
export const SheetContent = forwardRef<HTMLDivElement, SheetContentProps>(function SheetContent(
  { side = "left", title, description, className, children, ...rest },
  ref,
) {
  return (
    <D.Portal>
      <D.Overlay
        data-slot="sheet-overlay"
        className="fixed inset-0 z-50 bg-transparent duration-(--motion-panel) data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
      />
      <D.Content
        ref={ref}
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 flex flex-col gap-0 border-r-0 bg-sidebarBg p-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-[0_0_48px_rgba(0,0,0,0.22)] transition ease-smooth outline-none data-[state=closed]:animate-out data-[state=closed]:duration-(--motion-base) data-[state=open]:animate-in data-[state=open]:duration-(--motion-panel)",
          SIDES[side],
          className,
        )}
        {...rest}
      >
        <D.Title className="sr-only">{title}</D.Title>
        <D.Description className="sr-only">{description ?? title}</D.Description>
        <RaisedLayer>{children}</RaisedLayer>
      </D.Content>
    </D.Portal>
  );
});
