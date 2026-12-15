"use client";

// The whiteboard dialogs: the shared Dialog with the reference's 20px padding and compact header.
import { X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/overlay/Dialog";

export function WbDialog({
  open,
  onOpenChange,
  width,
  title,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  width: number;
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 p-5" style={{ width: `min(${width}px, calc(100vw - 32px))`, maxHeight: "min(640px, calc(100dvh - 48px))" }}>
        <div className={`flex justify-between gap-4 ${description ? "items-start" : "items-center"}`}>
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-title leading-7 font-medium text-textPrimary">{title}</DialogTitle>
            {description && <DialogDescription className="text-label text-textMuted">{description}</DialogDescription>}
          </div>
          <DialogClose
            aria-label="Close"
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary"
          >
            <X className="size-4" />
          </DialogClose>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
