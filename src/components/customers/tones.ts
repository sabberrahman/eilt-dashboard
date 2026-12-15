// Literal class strings per colour family, so Tailwind sees every one.
import {
  Anchor, Building2, CalendarDays, File, FileArchive, FileImage, FilePenLine, FileSpreadsheet, FileText, LifeBuoy, Link, Mail, MapPin,
  Presentation, Receipt, Target, User, Users, type LucideIcon,
} from "lucide-react";
import type { Tone } from "@/data/customers-detail-types";

/** Tinted chip / pill: background, border and text. */
export const TINT: Record<string, string> = {
  green: "bg-green-50 border-green-200 text-green-600 dark:bg-green-500/10 dark:border-green-500/30 dark:text-green-400",
  blue: "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-400",
  red: "bg-red-50 border-red-200 text-red-600 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-400",
  amber: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-400",
  violet: "bg-violet-50 border-violet-200 text-violet-600 dark:bg-violet-500/10 dark:border-violet-500/30 dark:text-violet-300",
  orange: "bg-orange-50 border-orange-200 text-orange-600 dark:bg-orange-500/10 dark:border-orange-500/30 dark:text-orange-400",
};
export const tint = (t: Tone) => (t && TINT[t]) || "border-borderDark text-textMuted";

/** Solid dot inside a chip or next to a priority. */
export const DOT: Record<string, string> = {
  green: "bg-green-500",
  blue: "bg-blue-500",
  red: "bg-red-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  orange: "bg-orange-500",
  emerald: "bg-emerald-500",
  sky: "bg-sky-500",
  muted: "bg-textMuted",
};
export const dot = (t: Tone) => (t && DOT[t]) || "bg-textMuted";

/** Borderless soft pill (relationship strength). */
export const SOFT: Record<string, string> = {
  emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  sky: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

/** Text colour for a tone. */
export const TEXT: Record<string, string> = {
  red: "text-red-600 dark:text-red-400",
  amber: "text-amber-700 dark:text-amber-400",
  green: "text-green-600 dark:text-green-400",
  blue: "text-blue-600 dark:text-blue-400",
  secondary: "text-textSecondary",
  muted: "text-textMuted",
  primary: "text-textPrimary",
};
export const text = (t: Tone, fallback = "text-textMuted") => (t && TEXT[t]) || fallback;

/** File-type icon colours in the documents grid. */
export const DOC_TONE: Record<string, string> = {
  red: "text-red-500",
  blue: "text-blue-500",
  green: "text-green-600 dark:text-green-500",
  orange: "text-orange-500",
};

export const ICONS: Record<string, LucideIcon> = {
  "building-complex": Building2,
  "building-2": Building2,
  mail: Mail,
  link: Link,
  "map-pin": MapPin,
  "calendar-days": CalendarDays,
  user: User,
  anchor: Anchor,
  users: Users,
  "file-text": FileText,
  "file-spreadsheet": FileSpreadsheet,
  "file-image": FileImage,
  "file-archive": FileArchive,
  presentation: Presentation,
  receipt: Receipt,
  "file-pen-line": FilePenLine,
  "life-buoy": LifeBuoy,
  target: Target,
};
export const icon = (name: string | null | undefined): LucideIcon => (name && ICONS[name]) || File;

export const MESH = ["", "mesh-g1", "mesh-g2", "mesh-g3", "mesh-g4", "mesh-g5", "mesh-g6"];
