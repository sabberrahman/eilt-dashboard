import { extendTailwindMerge } from "tailwind-merge";

// Tailwind-aware class joiner: a later class overrides an earlier one of the same kind,
// so callers can pass className="w-[420px]" to resize a shared component.
// Taught our custom tokens (text-label, h-control, rounded-popover…), and font-size no longer
// drops leading-*: in Tailwind 4 a leading class still applies after a text-size class.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["micro", "tiny", "caption", "label", "body", "subtitle", "title", "heading-sm", "heading", "metric", "display-sm", "display"],
      spacing: ["hairline", "control", "button", "control-lg", "toolbar", "tabbar"],
      radius: ["chip", "popover", "panel"],
    },
  },
  override: { conflictingClassGroups: { "font-size": [] } },
});

export function cn(...parts: (string | false | null | undefined | 0)[]) {
  return twMerge(parts.filter(Boolean).join(" "));
}
