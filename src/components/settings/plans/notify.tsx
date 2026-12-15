import { CircleCheck } from "lucide-react";
import { toast } from "@/components/overlay";

/** The settings confirmation toast: check icon + message. */
export function notify(message: string) {
  toast({ icon: <CircleCheck />, message });
}
