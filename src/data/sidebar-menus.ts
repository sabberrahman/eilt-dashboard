// Sample data for the sidebar menus: workspaces, signed-in accounts, statuses.

export const WORKSPACES: { name: string; avatar: number }[] = [
  { name: "Locally inc.", avatar: 1 },
  { name: "Horizon Sol.", avatar: 4 },
  { name: "Innovative Tech", avatar: 9 },
  { name: "Pinnacle", avatar: 13 },
  { name: "Frontier Corp.", avatar: 20 },
];

export const ACCOUNTS: { name: string; sub: string; avatar: number }[] = [
  { name: "Jane Moore", sub: "jane@locally.inc", avatar: 3 },
  { name: "Jane Moore", sub: "Acme Studio · jane@acme-studio.com", avatar: 5 },
  { name: "Jane Moore", sub: "Personal · jane.moore@gmail.com", avatar: 10 },
  { name: "Veronica Han", sub: "Locally inc. · veronica@locally.io", avatar: 14 },
  { name: "John Harry", sub: "Northwind · john@northwind.co", avatar: 19 },
];

export const STATUSES = [
  { name: "Online", dot: "bg-emerald-500" },
  { name: "Away", dot: "bg-amber-400" },
  { name: "Do not disturb", dot: "bg-red-500" },
] as const;
