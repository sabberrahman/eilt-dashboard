import {
  Monitor, Inbox, MessageSquareMore, Mail, Video, SquareCheck, SquareText, Presentation, Target, Users,
  FilePenLine, StickyNoteCheck, Waypoints, LifeBuoy, FileText, Network, Receipt, Archive, ArrowLeftRight,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon | "agent"; count?: number; kbd?: string[] };
export type NavGroup = { label: string; items: NavItem[] };

export const MAIN: NavItem[] = [
  { label: "Agents", href: "/", icon: "agent", kbd: ["⌘", "Y"] },
  { label: "Dashboard", href: "/home", icon: Monitor },
  { label: "Inbox", href: "/inbox", icon: Inbox, count: 39 },
  { label: "Messages", href: "/messages", icon: MessageSquareMore, count: 17 },
];

export const GROUPS: NavGroup[] = [
  {
    label: "Your Space",
    items: [
      { label: "Emails", href: "/emails", icon: Mail, count: 6 },
      { label: "Meetings", href: "/meetings", icon: Video },
      { label: "Tasks", href: "/tasks", icon: SquareCheck, count: 15 },
      { label: "Notes", href: "/notes", icon: SquareText },
      { label: "Whiteboards", href: "/whiteboards", icon: Presentation },
    ],
  },
  {
    label: "Company",
    items: [
      { label: "Leads", href: "/leads", icon: Target, count: 8 },
      { label: "Customers", href: "/customers", icon: Users },
      { label: "Quotes", href: "/quotes", icon: FilePenLine },
      { label: "Contracts", href: "/contracts", icon: StickyNoteCheck },
      { label: "Network", href: "/network", icon: Waypoints },
      { label: "Helpdesk", href: "/helpdesk", icon: LifeBuoy },
      { label: "Documents", href: "/documents", icon: FileText },
      { label: "Workflows", href: "/workflows", icon: Network },
    ],
  },
  {
    label: "Finance",
    items: [
      { label: "Invoices", href: "/invoices", icon: Receipt, count: 17 },
      { label: "Balances", href: "/balances", icon: Archive },
      { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
    ],
  },
];
