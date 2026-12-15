// Icons whose drawing changed in our newer lucide-react: these are the shapes the reference renders.
import { createLucideIcon } from "lucide-react";

export const CalendarClock = createLucideIcon("calendar-clock", [
  ["path", { d: "M16 14v2.2l1.6 1", key: "a" }],
  ["path", { d: "M16 2v3", key: "b" }],
  ["path", { d: "M21 7.338V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2.338", key: "c" }],
  ["path", { d: "M3 9h5.859", key: "d" }],
  ["path", { d: "M8 2v3", key: "e" }],
  ["circle", { cx: "16", cy: "16", r: "6", key: "f" }],
]);

export const ClipboardCopy = createLucideIcon("clipboard-copy", [
  ["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "a" }],
  ["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2", key: "b" }],
  ["path", { d: "M16 4h2a2 2 0 0 1 2 2v4", key: "c" }],
  ["path", { d: "M21 14H11", key: "d" }],
  ["path", { d: "m15 10-4 4 4 4", key: "e" }],
]);

export const Send = createLucideIcon("send", [
  ["path", { d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z", key: "a" }],
  ["path", { d: "m21.854 2.147-10.94 10.939", key: "b" }],
]);
