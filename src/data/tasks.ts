// Tasks sample data (copied from the reference demo; the rebrand replaces it later).
// `due` is a day offset from TODAY (27 Oct 2026). Priority follows the due bucket.
import type { Mesh } from "@/components/ui/entity";

export const TODAY = new Date(2026, 9, 27);

export type TaskRef = { kind: "invoice" | "contract" | "customer"; label: string; mesh?: Mesh };

export type Task = {
  id: string;
  title: string;
  /** Second line on cards, also the chip tooltip in the table. */
  sub: string;
  href: string;
  ref: TaskRef;
  due: number;
  /** avatar-NN of the owner (see OWNERS). */
  owner: number;
  done?: boolean;
};

export const OWNERS: { n: number; name: string }[] = [
  { n: 3, name: "Jane Moore" },
  { n: 8, name: "Veronica Han" },
  { n: 12, name: "John Harry" },
  { n: 17, name: "Lily Sinh Katty" },
];

export const ME = 3;

export const ownerName = (n: number) => OWNERS.find((o) => o.n === n)?.name ?? "";

export const TASKS: Task[] = [
  { id: "TK-001", title: "Chase payment for INV-00006", sub: "Invoice INV-00006 · overdue", href: "/invoices?open=INV-00006", ref: { kind: "invoice", label: "INV-00006" }, due: -2, owner: 8 },
  { id: "TK-002", title: "Chase payment for INV-00007", sub: "Invoice INV-00007 · overdue", href: "/invoices?open=INV-00007", ref: { kind: "invoice", label: "INV-00007" }, due: 0, owner: 8 },
  { id: "TK-003", title: "Chase payment for INV-00008", sub: "Invoice INV-00008 · overdue", href: "/invoices?open=INV-00008", ref: { kind: "invoice", label: "INV-00008" }, due: 3, owner: 12 },
  { id: "TK-004", title: "Chase payment for INV-00010", sub: "Invoice INV-00010 · overdue", href: "/invoices?open=INV-00010", ref: { kind: "invoice", label: "INV-00010" }, due: -2, owner: 12 },
  { id: "TK-005", title: "Chase payment for INV-00016", sub: "Invoice INV-00016 · overdue", href: "/invoices?open=INV-00016", ref: { kind: "invoice", label: "INV-00016" }, due: 0, owner: 8 },
  { id: "TK-006", title: "Chase payment for INV-00029", sub: "Invoice INV-00029 · overdue", href: "/invoices?open=INV-00029", ref: { kind: "invoice", label: "INV-00029" }, due: 3, owner: 12 },
  { id: "TK-007", title: "Chase payment for INV-00038", sub: "Invoice INV-00038 · overdue", href: "/invoices?open=INV-00038", ref: { kind: "invoice", label: "INV-00038" }, due: -2, owner: 17 },
  { id: "TK-008", title: "Chase payment for INV-00056", sub: "Invoice INV-00056 · overdue", href: "/invoices?open=INV-00056", ref: { kind: "invoice", label: "INV-00056" }, due: 0, owner: 12 },
  { id: "TK-009", title: "Chase payment for INV-00059", sub: "Invoice INV-00059 · overdue", href: "/invoices?open=INV-00059", ref: { kind: "invoice", label: "INV-00059" }, due: 3, owner: 12 },
  { id: "TK-010", title: "Chase payment for INV-00084", sub: "Invoice INV-00084 · overdue", href: "/invoices?open=INV-00084", ref: { kind: "invoice", label: "INV-00084" }, due: -2, owner: 12 },
  { id: "TK-011", title: "Chase payment for INV-00086", sub: "Invoice INV-00086 · overdue", href: "/invoices?open=INV-00086", ref: { kind: "invoice", label: "INV-00086" }, due: 0, owner: 12 },
  { id: "TK-012", title: "Chase payment for INV-00112", sub: "Invoice INV-00112 · overdue", href: "/invoices?open=INV-00112", ref: { kind: "invoice", label: "INV-00112" }, due: 3, owner: 12 },
  { id: "TK-013", title: "Chase payment for INV-00126", sub: "Invoice INV-00126 · overdue", href: "/invoices?open=INV-00126", ref: { kind: "invoice", label: "INV-00126" }, due: -2, owner: 12 },
  { id: "TK-014", title: "Chase payment for INV-00148", sub: "Invoice INV-00148 · overdue", href: "/invoices?open=INV-00148", ref: { kind: "invoice", label: "INV-00148" }, due: 0, owner: 3 },
  { id: "TK-015", title: "Chase payment for INV-00150", sub: "Invoice INV-00150 · overdue", href: "/invoices?open=INV-00150", ref: { kind: "invoice", label: "INV-00150" }, due: 3, owner: 8 },
  { id: "TK-016", title: "Chase payment for INV-00176", sub: "Invoice INV-00176 · overdue", href: "/invoices?open=INV-00176", ref: { kind: "invoice", label: "INV-00176" }, due: -2, owner: 12 },
  { id: "TK-017", title: "Chase payment for INV-00179", sub: "Invoice INV-00179 · overdue", href: "/invoices?open=INV-00179", ref: { kind: "invoice", label: "INV-00179" }, due: 0, owner: 12 },
  { id: "TK-018", title: "Follow up on signature for CT-1005", sub: "Premium support add-on · sent", href: "/contracts/CT-1005", ref: { kind: "contract", label: "CT-1005" }, due: 3, owner: 12, done: true },
  { id: "TK-019", title: "Prepare renewal quote for CT-1012", sub: "Growth plan subscription · expiring", href: "/contracts/CT-1012", ref: { kind: "contract", label: "CT-1012" }, due: 4, owner: 3 },
  { id: "TK-020", title: "Follow up on signature for CT-1016", sub: "Workflow automation add-on · sent", href: "/contracts/CT-1016", ref: { kind: "contract", label: "CT-1016" }, due: 2, owner: 17 },
  { id: "TK-021", title: "Follow up on signature for CT-1019", sub: "Premium support add-on · sent", href: "/contracts/CT-1019", ref: { kind: "contract", label: "CT-1019" }, due: -1, owner: 8 },
  { id: "TK-022", title: "Prepare renewal quote for CT-1021", sub: "Scale plan subscription · expiring", href: "/contracts/CT-1021", ref: { kind: "contract", label: "CT-1021" }, due: 4, owner: 17 },
  { id: "TK-023", title: "Follow up on signature for CT-1024", sub: "Workflow automation add-on · sent", href: "/contracts/CT-1024", ref: { kind: "contract", label: "CT-1024" }, due: 4, owner: 3 },
  { id: "TK-024", title: "Prepare renewal quote for CT-1029", sub: "Scale plan subscription · expiring", href: "/contracts/CT-1029", ref: { kind: "contract", label: "CT-1029" }, due: 3, owner: 3 },
  { id: "TK-025", title: "Prepare renewal quote for CT-1031", sub: "Scale plan subscription · expiring", href: "/contracts/CT-1031", ref: { kind: "contract", label: "CT-1031" }, due: 5, owner: 12 },
  { id: "TK-026", title: "Follow up on signature for CT-1032", sub: "Premium support add-on · sent", href: "/contracts/CT-1032", ref: { kind: "contract", label: "CT-1032" }, due: 0, owner: 12 },
  { id: "TK-027", title: "Follow up on signature for CT-1035", sub: "Workflow automation add-on · sent", href: "/contracts/CT-1035", ref: { kind: "contract", label: "CT-1035" }, due: 3, owner: 3 },
  { id: "TK-028", title: "Prepare renewal quote for CT-1037", sub: "Growth plan subscription · expiring", href: "/contracts/CT-1037", ref: { kind: "contract", label: "CT-1037" }, due: 2, owner: 12 },
  { id: "TK-029", title: "Follow up on signature for CT-1051", sub: "Premium support add-on · sent", href: "/contracts/CT-1051", ref: { kind: "contract", label: "CT-1051" }, due: 1, owner: 17 },
  { id: "TK-030", title: "Prepare renewal quote for CT-1052", sub: "Growth plan subscription · expiring", href: "/contracts/CT-1052", ref: { kind: "contract", label: "CT-1052" }, due: 8, owner: 3 },
  { id: "TK-031", title: "Follow up on signature for CT-1053", sub: "Premium support add-on · sent", href: "/contracts/CT-1053", ref: { kind: "contract", label: "CT-1053" }, due: 3, owner: 3, done: true },
  { id: "TK-032", title: "Prepare renewal quote for CT-1054", sub: "Growth plan subscription · expiring", href: "/contracts/CT-1054", ref: { kind: "contract", label: "CT-1054" }, due: 10, owner: 8 },
  { id: "TK-033", title: "Follow up on signature for CT-1055", sub: "Workflow automation add-on · sent", href: "/contracts/CT-1055", ref: { kind: "contract", label: "CT-1055" }, due: -1, owner: 8 },
  { id: "TK-034", title: "Follow up on signature for CT-1058", sub: "Workflow automation add-on · sent", href: "/contracts/CT-1058", ref: { kind: "contract", label: "CT-1058" }, due: 2, owner: 17 },
  { id: "TK-035", title: "Follow up on signature for CT-1060", sub: "Premium support add-on · sent", href: "/contracts/CT-1060", ref: { kind: "contract", label: "CT-1060" }, due: 4, owner: 3 },
  { id: "TK-036", title: "Prepare renewal quote for CT-1063", sub: "Scale plan subscription · expiring", href: "/contracts/CT-1063", ref: { kind: "contract", label: "CT-1063" }, due: 10, owner: 17 },
  { id: "TK-037", title: "Schedule quarterly business review", sub: "Customer · Global Dynamics Corp", href: "/customers/0", ref: { kind: "customer", label: "Global Dynamics Corp", mesh: 3 }, due: 6, owner: 3 },
  { id: "TK-038", title: "Share adoption report with NexGen Solutions", sub: "Customer · NexGen Solutions", href: "/customers/4", ref: { kind: "customer", label: "NexGen Solutions", mesh: 6 }, due: -5, owner: 17, done: true },
  { id: "TK-039", title: "Schedule quarterly business review", sub: "Customer · Vertex Systems", href: "/customers/8", ref: { kind: "customer", label: "Vertex Systems", mesh: 3 }, due: 6, owner: 17 },
  { id: "TK-040", title: "Share adoption report with Hyperion Labs", sub: "Customer · Hyperion Labs", href: "/customers/12", ref: { kind: "customer", label: "Hyperion Labs", mesh: 5 }, due: -5, owner: 17, done: true },
  { id: "TK-041", title: "Schedule quarterly business review", sub: "Customer · Stratosphere Innovations", href: "/customers/16", ref: { kind: "customer", label: "Stratosphere Innovations", mesh: 6 }, due: 6, owner: 17 },
  { id: "TK-042", title: "Share adoption report with TerraTech Innovations", sub: "Customer · TerraTech Innovations", href: "/customers/20", ref: { kind: "customer", label: "TerraTech Innovations", mesh: 3 }, due: -5, owner: 17, done: true },
  { id: "TK-043", title: "Schedule quarterly business review", sub: "Customer · Dynamo Systems", href: "/customers/24", ref: { kind: "customer", label: "Dynamo Systems", mesh: 5 }, due: 6, owner: 17 },
  { id: "TK-044", title: "Share adoption report with Harbor Logistics", sub: "Customer · Harbor Logistics", href: "/customers/28", ref: { kind: "customer", label: "Harbor Logistics", mesh: 6 }, due: -5, owner: 17, done: true },
  { id: "TK-045", title: "Schedule quarterly business review", sub: "Customer · Savanna Payments", href: "/customers/32", ref: { kind: "customer", label: "Savanna Payments", mesh: 3 }, due: 6, owner: 17 },
  { id: "TK-046", title: "Share adoption report with Andes Fintech", sub: "Customer · Andes Fintech", href: "/customers/36", ref: { kind: "customer", label: "Andes Fintech", mesh: 5 }, due: -5, owner: 17, done: true },
  { id: "TK-047", title: "Schedule quarterly business review", sub: "Customer · Oasis Ventures", href: "/customers/40", ref: { kind: "customer", label: "Oasis Ventures", mesh: 6 }, due: 6, owner: 17 },
  { id: "TK-048", title: "Share adoption report with Straits Digital Labs", sub: "Customer · Straits Digital Labs", href: "/customers/44", ref: { kind: "customer", label: "Straits Digital Labs", mesh: 3 }, due: -5, owner: 17, done: true },
  { id: "TK-049", title: "Schedule quarterly business review", sub: "Customer · Vltava Interactive", href: "/customers/48", ref: { kind: "customer", label: "Vltava Interactive", mesh: 5 }, due: 6, owner: 17 },
];
