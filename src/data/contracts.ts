// Sample data copied from the reference demo (Contracts list). The rebrand replaces it later.
import type { Mesh } from "@/components/ui/entity";
import type { TintTone } from "@/components/ui/badge";

export type ContractStatus = "Draft" | "Awaiting signature" | "Active" | "Expiring" | "Ended";
export type ContractRow = {
  id: string;
  title: string;
  customer: string;
  mesh: Mesh;
  status: ContractStatus;
  tone: TintTone;
  /** Annual value in dollars. */
  value: number;
  /** Undefined until signed (shown as an em dash). */
  start?: string;
  renews?: string;
  /** "in 491 days" or "Not started". */
  due: string;
  /** Within 60 days of renewal: amber. */
  dueSoon?: boolean;
  billing: string;
  owner: string;
  ownerAv: number;
};

export const CONTRACTS: ContractRow[] = [
  {"id": "CT-1001", "title": "Scale plan subscription", "customer": "Global Dynamics Corp", "mesh": 3, "status": "Active", "tone": "green", "value": 47520, "start": "Mar 1, 2026", "renews": "Mar 1, 2028", "due": "in 491 days", "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1002", "title": "Scale plan subscription", "customer": "Heritage Manufacturing", "mesh": 2, "status": "Active", "tone": "green", "value": 49920, "start": "Aug 1, 2026", "renews": "Aug 1, 2027", "due": "in 278 days", "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1003", "title": "Starter plan subscription", "customer": "Summit Software Systems", "mesh": 3, "status": "Active", "tone": "green", "value": 1680, "start": "Mar 1, 2026", "renews": "Mar 1, 2027", "due": "in 125 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1004", "title": "Growth plan subscription", "customer": "Quantum Innovations", "mesh": 1, "status": "Active", "tone": "green", "value": 25560, "start": "Jul 1, 2026", "renews": "Jul 1, 2027", "due": "in 247 days", "billing": "monthly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1005", "title": "Premium support add-on", "customer": "Quantum Innovations", "mesh": 1, "status": "Awaiting signature", "tone": "blue", "value": 2160, "due": "Not started", "billing": "annual", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1006", "title": "Enterprise plan subscription", "customer": "NexGen Solutions", "mesh": 6, "status": "Active", "tone": "green", "value": 217800, "start": "Mar 1, 2026", "renews": "Mar 1, 2027", "due": "in 125 days", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1007", "title": "Scale plan subscription", "customer": "Synergy Tech", "mesh": 4, "status": "Active", "tone": "green", "value": 60480, "start": "Sep 1, 2026", "renews": "Sep 1, 2027", "due": "in 309 days", "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1008", "title": "Growth plan subscription", "customer": "Apex Dynamics", "mesh": 5, "status": "Active", "tone": "green", "value": 13680, "start": "Jan 1, 2026", "renews": "Jan 1, 2028", "due": "in 431 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1009", "title": "Growth plan subscription", "customer": "Fusion Networks", "mesh": 2, "status": "Active", "tone": "green", "value": 41400, "start": "May 1, 2026", "renews": "May 1, 2027", "due": "in 186 days", "billing": "quarterly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1010", "title": "Enterprise plan subscription", "customer": "Vertex Systems", "mesh": 3, "status": "Active", "tone": "green", "value": 155400, "start": "Aug 1, 2026", "renews": "Aug 1, 2028", "due": "in 644 days", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1011", "title": "Workflow automation add-on", "customer": "Vertex Systems", "mesh": 3, "status": "Draft", "tone": "neutral", "value": 7800, "due": "Not started", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1012", "title": "Growth plan subscription", "customer": "Cortex Technologies", "mesh": 1, "status": "Expiring", "tone": "amber", "value": 17640, "start": "Dec 1, 2025", "renews": "Dec 1, 2026", "due": "in 35 days", "dueSoon": true, "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1013", "title": "Starter plan subscription", "customer": "Pinnacle Software", "mesh": 6, "status": "Active", "tone": "green", "value": 1680, "start": "Aug 1, 2026", "renews": "Aug 1, 2028", "due": "in 644 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1014", "title": "Scale plan subscription", "customer": "Elevate Digital", "mesh": 4, "status": "Active", "tone": "green", "value": 38880, "start": "May 1, 2026", "renews": "May 1, 2028", "due": "in 552 days", "billing": "monthly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1015", "title": "Scale plan subscription", "customer": "Hyperion Labs", "mesh": 5, "status": "Active", "tone": "green", "value": 45120, "start": "Mar 1, 2026", "renews": "Mar 1, 2027", "due": "in 125 days", "billing": "monthly", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1016", "title": "Workflow automation add-on", "customer": "Hyperion Labs", "mesh": 5, "status": "Awaiting signature", "tone": "blue", "value": 2880, "due": "Not started", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1017", "title": "Growth plan subscription", "customer": "Nimbus Data Solutions", "mesh": 2, "status": "Active", "tone": "green", "value": 21960, "start": "Jun 1, 2025", "renews": "Jun 1, 2027", "due": "in 217 days", "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1018", "title": "Scale plan subscription", "customer": "Catalyst Cybernetics", "mesh": 3, "status": "Active", "tone": "green", "value": 93600, "start": "Mar 1, 2026", "renews": "Mar 1, 2028", "due": "in 491 days", "billing": "monthly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1019", "title": "Premium support add-on", "customer": "Catalyst Cybernetics", "mesh": 3, "status": "Awaiting signature", "tone": "blue", "value": 5880, "due": "Not started", "billing": "annual", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1020", "title": "Starter plan subscription", "customer": "InnovaTech Corp", "mesh": 1, "status": "Active", "tone": "green", "value": 1200, "start": "Apr 1, 2026", "renews": "Apr 1, 2027", "due": "in 156 days", "billing": "monthly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1021", "title": "Scale plan subscription", "customer": "Stratosphere Innovations", "mesh": 6, "status": "Expiring", "tone": "amber", "value": 70560, "start": "Nov 1, 2025", "renews": "Nov 1, 2026", "due": "in 5 days", "dueSoon": true, "billing": "quarterly", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1022", "title": "Workflow automation add-on", "customer": "Stratosphere Innovations", "mesh": 6, "status": "Draft", "tone": "neutral", "value": 4440, "due": "Not started", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1023", "title": "Growth plan subscription", "customer": "ByteWave Technologies", "mesh": 4, "status": "Active", "tone": "green", "value": 9720, "start": "Jul 1, 2026", "renews": "Jul 1, 2027", "due": "in 247 days", "billing": "monthly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1024", "title": "Workflow automation add-on", "customer": "ByteWave Technologies", "mesh": 4, "status": "Awaiting signature", "tone": "blue", "value": 840, "due": "Not started", "billing": "annual", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1025", "title": "Scale plan subscription", "customer": "Luminary Systems", "mesh": 5, "status": "Active", "tone": "green", "value": 97440, "start": "Jan 1, 2026", "renews": "Jan 1, 2027", "due": "in 66 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1026", "title": "Workflow automation add-on", "customer": "Luminary Systems", "mesh": 5, "status": "Draft", "tone": "neutral", "value": 6120, "due": "Not started", "billing": "annual", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1027", "title": "Scale plan subscription", "customer": "EchoWare Solutions", "mesh": 2, "status": "Active", "tone": "green", "value": 94080, "start": "Jul 1, 2025", "renews": "Jul 1, 2027", "due": "in 247 days", "billing": "monthly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1028", "title": "Growth plan subscription", "customer": "TerraTech Innovations", "mesh": 3, "status": "Active", "tone": "green", "value": 16560, "start": "May 1, 2026", "renews": "May 1, 2028", "due": "in 552 days", "billing": "quarterly", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1029", "title": "Scale plan subscription", "customer": "Vanguard Digital", "mesh": 1, "status": "Expiring", "tone": "amber", "value": 51360, "start": "Nov 1, 2025", "renews": "Nov 1, 2026", "due": "in 5 days", "dueSoon": true, "billing": "monthly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1030", "title": "Growth plan subscription", "customer": "Celestial Technologies", "mesh": 6, "status": "Active", "tone": "green", "value": 37080, "start": "Jul 1, 2026", "renews": "Jul 1, 2028", "due": "in 613 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1031", "title": "Scale plan subscription", "customer": "Matrix Networks", "mesh": 4, "status": "Expiring", "tone": "amber", "value": 97920, "start": "Nov 1, 2024", "renews": "Nov 1, 2026", "due": "in 5 days", "dueSoon": true, "billing": "quarterly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1032", "title": "Premium support add-on", "customer": "Matrix Networks", "mesh": 4, "status": "Awaiting signature", "tone": "blue", "value": 6120, "due": "Not started", "billing": "annual", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1033", "title": "Enterprise plan subscription", "customer": "Dynamo Systems", "mesh": 5, "status": "Active", "tone": "green", "value": 123600, "start": "May 1, 2026", "renews": "May 1, 2027", "due": "in 186 days", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1034", "title": "Growth plan subscription", "customer": "Northwind Analytics", "mesh": 2, "status": "Active", "tone": "green", "value": 20160, "start": "Aug 1, 2026", "renews": "Aug 1, 2028", "due": "in 644 days", "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1035", "title": "Workflow automation add-on", "customer": "Northwind Analytics", "mesh": 2, "status": "Awaiting signature", "tone": "blue", "value": 1680, "due": "Not started", "billing": "annual", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1036", "title": "Scale plan subscription", "customer": "Polaris Cloud", "mesh": 3, "status": "Active", "tone": "green", "value": 112320, "start": "Aug 1, 2026", "renews": "Aug 1, 2028", "due": "in 644 days", "billing": "monthly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1037", "title": "Growth plan subscription", "customer": "Fjord Robotics", "mesh": 1, "status": "Expiring", "tone": "amber", "value": 18720, "start": "Dec 1, 2025", "renews": "Dec 1, 2026", "due": "in 35 days", "dueSoon": true, "billing": "monthly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1038", "title": "Enterprise plan subscription", "customer": "Harbor Logistics", "mesh": 6, "status": "Active", "tone": "green", "value": 277200, "start": "Jan 1, 2025", "renews": "Jan 1, 2027", "due": "in 66 days", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1039", "title": "Scale plan subscription", "customer": "Emerald Health Tech", "mesh": 4, "status": "Active", "tone": "green", "value": 136800, "start": "Aug 1, 2026", "renews": "Aug 1, 2027", "due": "in 278 days", "billing": "monthly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1040", "title": "Growth plan subscription", "customer": "Alpine Secure", "mesh": 5, "status": "Active", "tone": "green", "value": 41040, "start": "May 1, 2026", "renews": "May 1, 2027", "due": "in 186 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1041", "title": "Growth plan subscription", "customer": "Vistula Software", "mesh": 2, "status": "Active", "tone": "green", "value": 21600, "start": "Apr 1, 2026", "renews": "Apr 1, 2027", "due": "in 156 days", "billing": "quarterly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1042", "title": "Starter plan subscription", "customer": "Savanna Payments", "mesh": 3, "status": "Active", "tone": "green", "value": 2400, "start": "Mar 1, 2026", "renews": "Mar 1, 2027", "due": "in 125 days", "billing": "monthly", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1043", "title": "Scale plan subscription", "customer": "Lotus Commerce", "mesh": 1, "status": "Active", "tone": "green", "value": 51840, "start": "May 1, 2026", "renews": "May 1, 2027", "due": "in 186 days", "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1044", "title": "Growth plan subscription", "customer": "Archipelago Labs", "mesh": 6, "status": "Active", "tone": "green", "value": 8640, "start": "Jun 1, 2026", "renews": "Jun 1, 2027", "due": "in 217 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1045", "title": "Starter plan subscription", "customer": "Kiwi Data Works", "mesh": 4, "status": "Active", "tone": "green", "value": 720, "start": "Jan 1, 2026", "renews": "Jan 1, 2027", "due": "in 66 days", "billing": "quarterly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1046", "title": "Growth plan subscription", "customer": "Andes Fintech", "mesh": 5, "status": "Active", "tone": "green", "value": 33120, "start": "Aug 1, 2026", "renews": "Aug 1, 2028", "due": "in 644 days", "billing": "quarterly", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1047", "title": "Scale plan subscription", "customer": "Cumbre Digital", "mesh": 2, "status": "Active", "tone": "green", "value": 65280, "start": "Jun 1, 2026", "renews": "Jun 1, 2028", "due": "in 583 days", "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1048", "title": "Enterprise plan subscription", "customer": "Bosphorus Systems", "mesh": 3, "status": "Active", "tone": "green", "value": 219600, "start": "Feb 1, 2026", "renews": "Feb 1, 2028", "due": "in 462 days", "billing": "annual", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1049", "title": "Growth plan subscription", "customer": "Negev AI", "mesh": 1, "status": "Active", "tone": "green", "value": 8640, "start": "Sep 1, 2026", "renews": "Sep 1, 2027", "due": "in 309 days", "billing": "quarterly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1050", "title": "Scale plan subscription", "customer": "Oasis Ventures", "mesh": 6, "status": "Active", "tone": "green", "value": 41760, "start": "Jan 1, 2026", "renews": "Jan 1, 2027", "due": "in 66 days", "billing": "quarterly", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1051", "title": "Premium support add-on", "customer": "Oasis Ventures", "mesh": 6, "status": "Awaiting signature", "tone": "blue", "value": 2640, "due": "Not started", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1052", "title": "Growth plan subscription", "customer": "Aurora Networks", "mesh": 4, "status": "Expiring", "tone": "amber", "value": 36360, "start": "Nov 1, 2025", "renews": "Nov 1, 2026", "due": "in 5 days", "dueSoon": true, "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1053", "title": "Premium support add-on", "customer": "Aurora Networks", "mesh": 4, "status": "Awaiting signature", "tone": "blue", "value": 3000, "due": "Not started", "billing": "annual", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1054", "title": "Growth plan subscription", "customer": "Danube Cloudworks", "mesh": 5, "status": "Expiring", "tone": "amber", "value": 17280, "start": "Nov 1, 2025", "renews": "Nov 1, 2026", "due": "in 5 days", "dueSoon": true, "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1055", "title": "Workflow automation add-on", "customer": "Danube Cloudworks", "mesh": 5, "status": "Awaiting signature", "tone": "blue", "value": 1440, "due": "Not started", "billing": "annual", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1056", "title": "Scale plan subscription", "customer": "Atomium Software", "mesh": 2, "status": "Active", "tone": "green", "value": 51360, "start": "Feb 1, 2026", "renews": "Feb 1, 2027", "due": "in 97 days", "billing": "monthly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1057", "title": "Enterprise plan subscription", "customer": "Straits Digital Labs", "mesh": 3, "status": "Active", "tone": "green", "value": 222000, "start": "Apr 1, 2025", "renews": "Apr 1, 2027", "due": "in 156 days", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1058", "title": "Workflow automation add-on", "customer": "Straits Digital Labs", "mesh": 3, "status": "Awaiting signature", "tone": "blue", "value": 11160, "due": "Not started", "billing": "annual", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1059", "title": "Starter plan subscription", "customer": "Inca Data Systems", "mesh": 1, "status": "Active", "tone": "green", "value": 960, "start": "Sep 1, 2026", "renews": "Sep 1, 2027", "due": "in 309 days", "billing": "quarterly", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1060", "title": "Premium support add-on", "customer": "Inca Data Systems", "mesh": 1, "status": "Awaiting signature", "tone": "blue", "value": 120, "due": "Not started", "billing": "annual", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1061", "title": "Growth plan subscription", "customer": "Atlas Commerce", "mesh": 6, "status": "Active", "tone": "green", "value": 9720, "start": "May 1, 2026", "renews": "May 1, 2028", "due": "in 552 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "CT-1062", "title": "Growth plan subscription", "customer": "Aegean Technologies", "mesh": 4, "status": "Active", "tone": "green", "value": 35280, "start": "Aug 1, 2026", "renews": "Aug 1, 2027", "due": "in 278 days", "billing": "quarterly", "owner": "John Harry", "ownerAv": 12},
  {"id": "CT-1063", "title": "Scale plan subscription", "customer": "Vltava Interactive", "mesh": 5, "status": "Expiring", "tone": "amber", "value": 118080, "start": "Nov 1, 2025", "renews": "Nov 1, 2026", "due": "in 5 days", "dueSoon": true, "billing": "monthly", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "CT-1064", "title": "Enterprise plan subscription", "customer": "Formosa Semiconductors", "mesh": 2, "status": "Active", "tone": "green", "value": 222000, "start": "Sep 1, 2026", "renews": "Sep 1, 2027", "due": "in 309 days", "billing": "annual", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "CT-1065", "title": "Growth plan subscription", "customer": "Thames Creative Studio", "mesh": 3, "status": "Active", "tone": "green", "value": 10800, "start": "Sep 1, 2026", "renews": "Sep 1, 2027", "due": "in 309 days", "billing": "quarterly", "owner": "Veronica Han", "ownerAv": 8},
];

export type ContractTab = { value: "all" | ContractStatus; label: string; count: number; dot?: string };
export const CONTRACT_TABS: ContractTab[] = [
  { value: "all", label: "All contracts", count: 65 },
  { value: "Active", label: "Active", count: 43, dot: "bg-green-500" },
  { value: "Expiring", label: "Expiring", count: 8, dot: "bg-amber-500" },
  { value: "Awaiting signature", label: "Awaiting signature", count: 11, dot: "bg-blue-500" },
  { value: "Draft", label: "Draft", count: 3, dot: "bg-textMuted" },
  { value: "Ended", label: "Ended", count: 0, dot: "bg-textMuted" },
];

export const CONTRACT_STATS = [
  { label: "Live contracts", value: "51", note: "$3,215,520 a year" },
  { label: "Renewing in 60 days", value: "$427,920", note: "8 contracts" },
  { label: "Awaiting signature", value: "11", note: "$37,920 a year" },
  { label: "Average contract", value: "$63,049", note: "Per year, live contracts" },
];

/** Board columns, left to right. Ended shows no total. */
export const CONTRACT_STAGES: { status: ContractStatus; dot: string; total?: string }[] = [
  { status: "Draft", dot: "bg-textMuted", total: "$18,360" },
  { status: "Awaiting signature", dot: "bg-blue-500", total: "$37,920" },
  { status: "Active", dot: "bg-green-500", total: "$2,787,600" },
  { status: "Expiring", dot: "bg-amber-500", total: "$427,920" },
  { status: "Ended", dot: "bg-textMuted" },
];
