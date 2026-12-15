// Settings navigation: the four groups in the settings sidebar, in the reference's order.
import {
  Bell, Blocks, Bot, Braces, CreditCard, FilePenLine, Gauge, Import, Kanban, LayoutGrid, LifeBuoy, Mail, PanelLeft,
  Settings, ShieldCheck, SlidersHorizontal, Sparkles, SquarePen, Tag, Target, Trash, UserRound, Users, type LucideIcon,
} from "lucide-react";
import { FileClockIcon } from "@/components/settings/icons";

type Icon = LucideIcon | ((props: { className?: string }) => React.ReactElement);

export type SettingsLink = {
  label: string;
  href: string;
  icon: Icon;
  /** Leaves settings (Workflows, App Library): shows ↗ on hover. */
  external?: boolean;
};

export type SettingsGroup = { label: string; items: SettingsLink[] };

export const SETTINGS_GROUPS: SettingsGroup[] = [
  {
    label: "My Settings",
    items: [
      { label: "Profile", href: "/settings/profile", icon: UserRound },
      { label: "Preferences", href: "/settings/preferences", icon: SlidersHorizontal },
      { label: "Notifications", href: "/settings/notifications", icon: Bell },
    ],
  },
  {
    label: "Admin",
    items: [
      { label: "General", href: "/settings/general", icon: Settings },
      { label: "People", href: "/settings/people", icon: Users },
      { label: "Plans", href: "/settings/plans", icon: Sparkles },
      { label: "Billing", href: "/settings/billing", icon: CreditCard },
      { label: "AI Usage", href: "/settings/ai-usage", icon: Gauge },
      { label: "Security & Permissions", href: "/settings/security", icon: ShieldCheck },
      { label: "Audit Log", href: "/settings/audit-log", icon: FileClockIcon },
      { label: "Trash", href: "/settings/trash", icon: Trash },
    ],
  },
  {
    label: "Features",
    items: [
      { label: "Sidebar", href: "/settings/sidebar", icon: PanelLeft },
      { label: "Custom Fields", href: "/settings/custom-fields", icon: SquarePen },
      { label: "Tags", href: "/settings/tags", icon: Tag },
      { label: "Pipeline", href: "/settings/pipeline", icon: Target },
      { label: "Quotes", href: "/settings/quotes", icon: FilePenLine },
      { label: "Helpdesk", href: "/settings/helpdesk", icon: LifeBuoy },
      { label: "Contract Stages", href: "/settings/contract-stages", icon: Kanban },
      { label: "Workflows", href: "/workflows", icon: Blocks, external: true },
      { label: "AI Agents", href: "/settings/ai-agents", icon: Bot },
    ],
  },
  {
    label: "Integrations",
    items: [
      { label: "App Library", href: "/apps", icon: LayoutGrid, external: true },
      { label: "Imports / Exports", href: "/settings/imports", icon: Import },
      { label: "API", href: "/settings/api", icon: Braces },
      { label: "Email", href: "/settings/email", icon: Mail },
    ],
  },
];

export const SETTINGS_LINKS = SETTINGS_GROUPS.flatMap((g) => g.items);
