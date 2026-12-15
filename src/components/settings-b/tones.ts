// The eight colours a tag or stage can take, and how each one paints a dot, a stage pill and a tag chip.
// Whole class literals so Tailwind sees every one.

export type Colour = "gray" | "blue" | "green" | "amber" | "red" | "pink" | "violet" | "orange";

/** Picker order, as in the reference grid (four by two). */
export const COLOURS: Colour[] = ["gray", "blue", "green", "amber", "red", "pink", "violet", "orange"];

export const DOT: Record<Colour, string> = {
  gray: "bg-textMuted",
  blue: "bg-blue-500",
  green: "bg-green-500",
  amber: "bg-amber-500",
  red: "bg-red-500",
  pink: "bg-pink-500",
  violet: "bg-violet-500",
  orange: "bg-orange-500",
};

/** Tinted stage pill body (lead and contract stages). Gray is the neutral pill. */
export const PILL: Record<Colour, string> = {
  gray: "bg-panelBg border-borderDark text-textMuted",
  blue: "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-400",
  green: "bg-green-50 border-green-200 text-green-600 dark:bg-green-500/10 dark:border-green-500/30 dark:text-green-400",
  amber: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-400",
  red: "bg-red-50 border-red-200 text-red-600 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-400",
  pink: "bg-pink-50 border-pink-200 text-pink-600 dark:bg-pink-500/10 dark:border-pink-500/30 dark:text-pink-400",
  violet: "bg-violet-50 border-violet-200 text-violet-600 dark:bg-violet-500/10 dark:border-violet-500/30 dark:text-violet-300",
  orange: "bg-orange-50 border-orange-200 text-orange-600 dark:bg-orange-500/10 dark:border-orange-500/30 dark:text-orange-400",
};

/** Customer tag chip: panel fill, coloured border and text. */
export const TAG: Record<Colour, string> = {
  gray: "border-borderDark text-textMuted",
  blue: "border-blue-300 text-blue-600 dark:border-blue-500/40 dark:text-blue-400",
  green: "border-green-300 text-green-600 dark:border-green-500/40 dark:text-green-400",
  amber: "border-amber-300 text-amber-700 dark:border-amber-500/40 dark:text-amber-400",
  red: "border-red-300 text-red-500 dark:border-red-500/40 dark:text-red-400",
  pink: "border-pink-300 text-pink-500 dark:border-pink-500/40 dark:text-pink-400",
  violet: "border-violet-300 text-violet-600 dark:border-violet-500/40 dark:text-violet-400",
  orange: "border-orange-300 text-orange-500 dark:border-orange-500/40 dark:text-orange-400",
};
