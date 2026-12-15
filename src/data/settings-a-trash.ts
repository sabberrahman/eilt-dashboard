// Sample data for Settings · Trash: what was deleted, by whom, and how long it stays.
export type TrashKind = "task" | "contract" | "note" | "workflow" | "customer";

export type TrashItem = {
  id: string;
  kind: TrashKind;
  title: string;
  deletedBy: string;
  deletedOn: string;
  daysLeft: number;
};

export const KIND_LABEL: Record<TrashKind, string> = {
  task: "Task",
  contract: "Contract",
  note: "Note",
  workflow: "Workflow",
  customer: "Customer",
};

export const RETENTION = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];

export const TRASH: TrashItem[] = [
  { id: "t1", kind: "task", title: "Send Q3 usage report", deletedBy: "Lily Sinh Katty", deletedOn: "Oct 15", daysLeft: 19 },
  { id: "t2", kind: "contract", title: "CT-1071 · Pilot extension (draft)", deletedBy: "John Harry", deletedOn: "Oct 12", daysLeft: 16 },
  { id: "t3", kind: "note", title: "Call notes – Fjord Robotics pricing", deletedBy: "Veronica Han", deletedOn: "Oct 8", daysLeft: 12 },
  { id: "t4", kind: "workflow", title: "Old renewal nudge (v1)", deletedBy: "Jane Moore", deletedOn: "Oct 3", daysLeft: 7 },
  { id: "t5", kind: "customer", title: "Test Company Ltd", deletedBy: "Jane Moore", deletedOn: "Sep 30", daysLeft: 4 },
];
