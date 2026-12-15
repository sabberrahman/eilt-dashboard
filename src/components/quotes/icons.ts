// Icon names used in the Quotes and Contracts sample data, mapped to lucide components.
import {
  ArrowUpDown, BadgeCheck, BellRing, CalendarClock, CalendarDays, ChartColumn, CircleCheck, CircleDollarSign, CircleDot, CircleUser, CircleX,
  Clock, Copy, Download, Eye, FilePenLine, FilePlusCorner, FileSpreadsheet, FileText, Layers, LifeBuoy, ListOrdered, Mail, PanelRightClose,
  PenLine, Pencil, Presentation, Receipt, Repeat, RotateCcwClock, ScrollText, Send, Sparkles, SquareCheck, Star, Store, Target, Trash, Users,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "arrow-up-down": ArrowUpDown, "badge-check": BadgeCheck, "bell-ring": BellRing, "calendar-clock": CalendarClock, "calendar-days": CalendarDays,
  "chart-column": ChartColumn, "circle-check": CircleCheck, "circle-dollar-sign": CircleDollarSign, "circle-dot": CircleDot, "circle-user": CircleUser,
  "circle-x": CircleX, clock: Clock, copy: Copy, download: Download, eye: Eye, "file-pen-line": FilePenLine, "file-plus-corner": FilePlusCorner,
  "file-spreadsheet": FileSpreadsheet, "file-text": FileText, layers: Layers, "life-buoy": LifeBuoy, "list-ordered": ListOrdered, mail: Mail,
  "panel-right-close": PanelRightClose, "pen-line": PenLine, pencil: Pencil, presentation: Presentation, receipt: Receipt, repeat: Repeat,
  "rotate-ccw-clock": RotateCcwClock, "scroll-text": ScrollText, send: Send, sparkles: Sparkles, "square-check": SquareCheck, star: Star,
  store: Store, target: Target, trash: Trash, users: Users,
};

export function icon(name: string): LucideIcon {
  return ICONS[name] ?? CircleDot;
}
