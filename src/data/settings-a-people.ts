// Settings › People: workspace members, the pending invite and the four roles.

export type Role = "Owner" | "Admin" | "Member" | "Guest";

export type Member = {
  id: string;
  name?: string;
  email: string;
  /** avatar-NN */
  avatar?: number;
  title?: string;
  role: Role;
  /** "4:10 PM", "Oct 21" — shown as "Active 4:10 PM". */
  active?: string;
  /** Pending invites: when it was sent ("Oct 25"). */
  invited?: string;
};

export const MEMBERS: Member[] = [
  { id: "jane", name: "Jane Moore", email: "jane@locally.inc", avatar: 3, title: "Workspace admin", role: "Owner", active: "4:10 PM" },
  { id: "veronica", name: "Veronica Han", email: "veronica@locally.inc", avatar: 8, title: "Sales lead", role: "Admin", active: "2:10 PM" },
  { id: "john", name: "John Harry", email: "john@locally.inc", avatar: 12, title: "Account manager", role: "Member", active: "12:10 PM" },
  { id: "lily", name: "Lily Sinh Katty", email: "lily@locally.inc", avatar: 17, title: "Customer success", role: "Member", active: "10:10 AM" },
  { id: "james", name: "James Karen Baker", email: "james@locally.inc", avatar: 21, title: "Finance", role: "Member", active: "8:10 AM" },
  { id: "priya", name: "Priya Lindqvist", email: "priya@northwind.studio", avatar: 26, title: "Agency partner", role: "Guest", active: "Oct 21" },
  { id: "marco", email: "marco@locally.inc", role: "Member", invited: "Oct 25" },
];

export const ROLES: { role: Role; text: string }[] = [
  { role: "Owner", text: "Full access, including billing and deleting the workspace" },
  { role: "Admin", text: "Manage people, settings and integrations" },
  { role: "Member", text: "Work with customers, contracts, money and tasks" },
  { role: "Guest", text: "View the records shared with them" },
];

/** Roles you can give someone (the owner is changed in General › Transfer ownership). */
export const ASSIGNABLE: Role[] = ["Admin", "Member", "Guest"];
