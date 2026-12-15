"use client";

// Thin wrapper over the shared toast so page code can say notify(icon, "Exported 66 quotes").
import { toast } from "@/components/overlay";

export function notify(icon: React.ReactNode, message: string) {
  toast({ icon, message });
}
