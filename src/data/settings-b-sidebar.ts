// Settings › Sidebar: which pages the app sidebar shows, in which order, and the preview counts.
import {
  Archive,
  ArrowLeftRight,
  FilePenLine,
  FileText,
  Inbox,
  LifeBuoy,
  Mail,
  MessageSquareMore,
  Monitor,
  Network,
  Presentation,
  Receipt,
  SquareCheck,
  SquareText,
  StickyNoteCheck,
  Target,
  Users,
  Video,
  Waypoints,
  type LucideIcon,
} from "lucide-react";

export type SidebarPage = { id: string; label: string; icon: LucideIcon; on: boolean; count?: number };
export type SidebarGroup = { id: string; name: string; pages: SidebarPage[] };

export const TOP_PAGES: SidebarPage[] = [
  { id: "home", label: "Dashboard", icon: Monitor, on: true },
  { id: "inbox", label: "Inbox", icon: Inbox, on: true, count: 30 },
  { id: "messages", label: "Messages", icon: MessageSquareMore, on: true, count: 17 },
];

export const GROUPS: SidebarGroup[] = [
  {
    id: "space",
    name: "Your Space",
    pages: [
      { id: "emails", label: "Emails", icon: Mail, on: true },
      { id: "meetings", label: "Meetings", icon: Video, on: true },
      { id: "tasks", label: "Tasks", icon: SquareCheck, on: true, count: 15 },
      { id: "notes", label: "Notes", icon: SquareText, on: true },
      { id: "whiteboards", label: "Whiteboards", icon: Presentation, on: true },
    ],
  },
  {
    id: "company",
    name: "Company",
    pages: [
      { id: "leads", label: "Leads", icon: Target, on: true, count: 6 },
      { id: "customers", label: "Customers", icon: Users, on: true },
      { id: "quotes", label: "Quotes", icon: FilePenLine, on: true },
      { id: "contracts", label: "Contracts", icon: StickyNoteCheck, on: true },
      { id: "network", label: "Network", icon: Waypoints, on: true },
      { id: "helpdesk", label: "Helpdesk", icon: LifeBuoy, on: true },
      { id: "documents", label: "Documents", icon: FileText, on: true },
      { id: "workflows", label: "Workflows", icon: Network, on: true },
    ],
  },
  {
    id: "finance",
    name: "Finance",
    pages: [
      { id: "invoices", label: "Invoices", icon: Receipt, on: true, count: 17 },
      { id: "balances", label: "Balances", icon: Archive, on: true },
      { id: "transactions", label: "Transactions", icon: ArrowLeftRight, on: true },
    ],
  },
];
