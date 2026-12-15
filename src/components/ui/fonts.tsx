// Caveat, the handwriting face (whiteboard "hand" text, sticky notes). Like the reference, it is
// exposed as the CSS variable --font-hand-family; the `font-hand` utility reads it.
//
// The variable exists on any element that carries `handFont.variable`. Once the root layout adds
// that class to <html> it is global; until then, wrap the area in <HandFont>.
import { Caveat } from "next/font/google";
import { cn } from "./cn";

export const handFont = Caveat({ subsets: ["latin"], variable: "--font-hand-family", display: "swap", preload: false });

/** Defines --font-hand-family for its children without adding a box (display: contents). */
export function HandFont({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn(handFont.variable, "contents", className)}>{children}</div>;
}
