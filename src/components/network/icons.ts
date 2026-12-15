// Lucide icons named in the Network and Helpdesk sample data, by their lucide slug.
import {
  AtSign, Building2, Calendar, CalendarClock, CircleDollarSign, CircleDot, CircleUser, Clock, FileText, FilePenLine, Flag, FolderInput, Hash,
  Layers, LifeBuoy, Link2, Lock, Mail, MapPin, MessageSquare, MessageSquareMore, MessageSquareReply, NotebookPen, Phone, Receipt, SquareCheck,
  SquarePen, Snowflake, FilePlusCorner, Star, Tag, Timer, UserRound, Video, Workflow, Zap, Flame, CircleCheck, ArrowRightLeft, Users, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "at-sign": AtSign,
  "square-pen": SquarePen,
  snowflake: Snowflake,
  "file-plus-corner": FilePlusCorner,
  "building-complex": Building2,
  "building-2": Building2,
  calendar: Calendar,
  "calendar-clock": CalendarClock,
  "circle-dollar-sign": CircleDollarSign,
  "circle-dot": CircleDot,
  "circle-user": CircleUser,
  "circle-check": CircleCheck,
  clock: Clock,
  "file-text": FileText,
  "file-pen-line": FilePenLine,
  flag: Flag,
  flame: Flame,
  "folder-input": FolderInput,
  hash: Hash,
  layers: Layers,
  "life-buoy": LifeBuoy,
  link: Link2,
  lock: Lock,
  mail: Mail,
  "map-pin": MapPin,
  "message-square": MessageSquare,
  "message-square-more": MessageSquareMore,
  "message-square-reply": MessageSquareReply,
  "notebook-pen": NotebookPen,
  phone: Phone,
  receipt: Receipt,
  "square-check": SquareCheck,
  star: Star,
  tag: Tag,
  timer: Timer,
  "user-round": UserRound,
  users: Users,
  video: Video,
  workflow: Workflow,
  zap: Zap,
  "arrow-right-left": ArrowRightLeft,
};

export function iconFor(name: string | null | undefined): LucideIcon {
  return (name && ICONS[name]) || CircleDot;
}
