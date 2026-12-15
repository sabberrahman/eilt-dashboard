// Sample data copied from the reference demo (Quotes list). The rebrand replaces it later.
import type { Mesh } from "@/components/ui/entity";
import type { TintTone } from "@/components/ui/badge";

export type QuoteStatus = "Draft" | "Sent" | "Viewed" | "Accepted" | "Declined" | "Expired";
export type QuoteRow = {
  id: string;
  /** 2 when the row is a revised version (QT-1060 · v2). */
  version?: number;
  href: string;
  title: string;
  customer: string;
  mesh: Mesh;
  status: QuoteStatus;
  tone: TintTone;
  /** Times the customer opened it (shown as × 2). */
  views?: number;
  total: number;
  /** Undefined while it is a draft ("Not sent"). */
  sent?: string;
  valid: string;
  /** Valid-until shown as days left, in amber. */
  validSoon?: boolean;
  owner: string;
  ownerAv: number;
};

export const QUOTES: QuoteRow[] = [
  {"id": "QT-1060", "version": 2, "href": "/quotes/QT-1060-v2", "title": "Scale plan for Apex Dynamics", "customer": "Apex Dynamics", "mesh": 5, "status": "Viewed", "tone": "violet", "total": 9576, "sent": "Oct 30, 2026", "valid": "Nov 29, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1058", "version": 2, "href": "/quotes/QT-1058-v2", "title": "Growth plan for Umbra Security", "customer": "Umbra Security", "mesh": 6, "status": "Viewed", "tone": "violet", "total": 9576, "sent": "Oct 27, 2026", "valid": "Nov 26, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1055", "version": 2, "href": "/quotes/QT-1055-v2", "title": "Growth plan for Tidal Apparel", "customer": "Tidal Apparel", "mesh": 2, "status": "Viewed", "tone": "violet", "total": 21185, "sent": "Oct 16, 2026", "valid": "Nov 15, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1054", "href": "/quotes/QT-1054", "title": "Starter plan for Wildflower Bakery", "customer": "Wildflower Bakery", "mesh": 5, "status": "Viewed", "tone": "violet", "views": 2, "total": 960, "sent": "Oct 8, 2026", "valid": "5 days left", "validSoon": true, "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1053", "href": "/quotes/QT-1053", "title": "Growth plan for Vantage Clinics", "customer": "Vantage Clinics", "mesh": 3, "status": "Viewed", "tone": "violet", "views": 2, "total": 28060, "sent": "Oct 8, 2026", "valid": "Nov 7, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1052", "href": "/quotes/QT-1052", "title": "Scale plan for Sparrow Logistics", "customer": "Sparrow Logistics", "mesh": 4, "status": "Viewed", "tone": "violet", "views": 2, "total": 108167, "sent": "Oct 6, 2026", "valid": "3 days left", "validSoon": true, "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1063", "href": "/quotes/QT-1063", "title": "Scale plan for Quarry Construction", "customer": "Quarry Construction", "mesh": 5, "status": "Sent", "tone": "blue", "total": 68740, "sent": "Oct 25, 2026", "valid": "Nov 24, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1062", "href": "/quotes/QT-1062", "title": "Growth plan for Redwood Capital", "customer": "Redwood Capital", "mesh": 1, "status": "Sent", "tone": "blue", "total": 29860, "sent": "Oct 25, 2026", "valid": "Nov 24, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1061", "href": "/quotes/QT-1061", "title": "Growth plan for Prism Analytics", "customer": "Prism Analytics", "mesh": 3, "status": "Sent", "tone": "blue", "total": 10440, "sent": "Oct 24, 2026", "valid": "Nov 23, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1059", "href": "/quotes/QT-1059", "title": "Starter plan for Nimbus Weather", "customer": "Nimbus Weather", "mesh": 2, "status": "Sent", "tone": "blue", "total": 960, "sent": "Oct 23, 2026", "valid": "Nov 22, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1057", "href": "/quotes/QT-1057", "title": "Growth plan for Opal Architects", "customer": "Opal Architects", "mesh": 6, "status": "Sent", "tone": "blue", "total": 22660, "sent": "Oct 20, 2026", "valid": "Nov 19, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1056", "href": "/quotes/QT-1056", "title": "Enterprise plan for Synergy Tech", "customer": "Synergy Tech", "mesh": 4, "status": "Sent", "tone": "blue", "total": 19200, "sent": "Oct 17, 2026", "valid": "Nov 16, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1066", "href": "/quotes/QT-1066", "title": "Enterprise plan for NexGen Solutions", "customer": "NexGen Solutions", "mesh": 6, "status": "Draft", "tone": "neutral", "total": 73300, "valid": "Nov 26, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1065", "href": "/quotes/QT-1065", "title": "Growth plan for Juniper Legal", "customer": "Juniper Legal", "mesh": 3, "status": "Draft", "tone": "neutral", "total": 7920, "valid": "Nov 25, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1064", "href": "/quotes/QT-1064", "title": "Growth plan for Kite Mobility", "customer": "Kite Mobility", "mesh": 5, "status": "Draft", "tone": "neutral", "total": 17980, "valid": "Nov 24, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1047", "href": "/quotes/QT-1047", "title": "Growth plan for Negev AI", "customer": "Negev AI", "mesh": 1, "status": "Accepted", "tone": "green", "total": 8640, "sent": "Aug 14, 2026", "valid": "Sep 13, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1046", "href": "/quotes/QT-1046", "title": "Enterprise plan for Formosa Semiconductors", "customer": "Formosa Semiconductors", "mesh": 2, "status": "Accepted", "tone": "green", "total": 222000, "sent": "Aug 12, 2026", "valid": "Sep 11, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1050", "href": "/quotes/QT-1050", "title": "Starter plan for Inca Data Systems", "customer": "Inca Data Systems", "mesh": 1, "status": "Accepted", "tone": "green", "total": 960, "sent": "Aug 18, 2026", "valid": "Sep 17, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1049", "href": "/quotes/QT-1049", "title": "Scale plan for Synergy Tech", "customer": "Synergy Tech", "mesh": 4, "status": "Accepted", "tone": "green", "total": 60480, "sent": "Aug 17, 2026", "valid": "Sep 16, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1048", "href": "/quotes/QT-1048", "title": "Growth plan for Thames Creative Studio", "customer": "Thames Creative Studio", "mesh": 3, "status": "Accepted", "tone": "green", "total": 10800, "sent": "Aug 17, 2026", "valid": "Sep 16, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1045", "href": "/quotes/QT-1045", "title": "Growth plan for Andes Fintech", "customer": "Andes Fintech", "mesh": 5, "status": "Accepted", "tone": "green", "total": 66240, "sent": "Jul 23, 2026", "valid": "Aug 22, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1043", "href": "/quotes/QT-1043", "title": "Enterprise plan for Vertex Systems", "customer": "Vertex Systems", "mesh": 3, "status": "Accepted", "tone": "green", "total": 310800, "sent": "Jul 16, 2026", "valid": "Aug 15, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1044", "href": "/quotes/QT-1044", "title": "Growth plan for Aegean Technologies", "customer": "Aegean Technologies", "mesh": 4, "status": "Accepted", "tone": "green", "total": 35280, "sent": "Jul 17, 2026", "valid": "Aug 16, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1041", "href": "/quotes/QT-1041", "title": "Scale plan for Emerald Health Tech", "customer": "Emerald Health Tech", "mesh": 4, "status": "Accepted", "tone": "green", "total": 136800, "sent": "Jul 12, 2026", "valid": "Aug 11, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1039", "href": "/quotes/QT-1039", "title": "Starter plan for Pinnacle Software", "customer": "Pinnacle Software", "mesh": 6, "status": "Accepted", "tone": "green", "total": 3360, "sent": "Jul 10, 2026", "valid": "Aug 9, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1040", "href": "/quotes/QT-1040", "title": "Scale plan for Polaris Cloud", "customer": "Polaris Cloud", "mesh": 3, "status": "Accepted", "tone": "green", "total": 224640, "sent": "Jul 11, 2026", "valid": "Aug 10, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1038", "href": "/quotes/QT-1038", "title": "Growth plan for Northwind Analytics", "customer": "Northwind Analytics", "mesh": 2, "status": "Accepted", "tone": "green", "total": 40320, "sent": "Jul 9, 2026", "valid": "Aug 8, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1042", "href": "/quotes/QT-1042", "title": "Scale plan for Heritage Manufacturing", "customer": "Heritage Manufacturing", "mesh": 2, "status": "Accepted", "tone": "green", "total": 49920, "sent": "Jul 15, 2026", "valid": "Aug 14, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1036", "href": "/quotes/QT-1036", "title": "Growth plan for ByteWave Technologies", "customer": "ByteWave Technologies", "mesh": 4, "status": "Accepted", "tone": "green", "total": 9720, "sent": "Jun 20, 2026", "valid": "Jul 20, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1035", "href": "/quotes/QT-1035", "title": "Growth plan for Celestial Technologies", "customer": "Celestial Technologies", "mesh": 6, "status": "Accepted", "tone": "green", "total": 74160, "sent": "Jun 16, 2026", "valid": "Jul 16, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1034", "href": "/quotes/QT-1034", "title": "Growth plan for Quantum Innovations", "customer": "Quantum Innovations", "mesh": 1, "status": "Accepted", "tone": "green", "total": 25560, "sent": "Jun 12, 2026", "valid": "Jul 12, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1032", "href": "/quotes/QT-1032", "title": "Growth plan for Archipelago Labs", "customer": "Archipelago Labs", "mesh": 6, "status": "Accepted", "tone": "green", "total": 8640, "sent": "May 18, 2026", "valid": "Jun 17, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1031", "href": "/quotes/QT-1031", "title": "Scale plan for Cumbre Digital", "customer": "Cumbre Digital", "mesh": 2, "status": "Accepted", "tone": "green", "total": 130560, "sent": "May 11, 2026", "valid": "Jun 10, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1028", "href": "/quotes/QT-1028", "title": "Growth plan for Atlas Commerce", "customer": "Atlas Commerce", "mesh": 6, "status": "Accepted", "tone": "green", "total": 19440, "sent": "Apr 17, 2026", "valid": "May 17, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1023", "href": "/quotes/QT-1023", "title": "Growth plan for Alpine Secure", "customer": "Alpine Secure", "mesh": 5, "status": "Accepted", "tone": "green", "total": 41040, "sent": "Apr 12, 2026", "valid": "May 12, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1027", "href": "/quotes/QT-1027", "title": "Growth plan for TerraTech Innovations", "customer": "TerraTech Innovations", "mesh": 3, "status": "Accepted", "tone": "green", "total": 33120, "sent": "Apr 16, 2026", "valid": "May 16, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1026", "href": "/quotes/QT-1026", "title": "Growth plan for Fusion Networks", "customer": "Fusion Networks", "mesh": 2, "status": "Accepted", "tone": "green", "total": 41400, "sent": "Apr 16, 2026", "valid": "May 16, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1025", "href": "/quotes/QT-1025", "title": "Enterprise plan for Dynamo Systems", "customer": "Dynamo Systems", "mesh": 5, "status": "Accepted", "tone": "green", "total": 123600, "sent": "Apr 16, 2026", "valid": "May 16, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1022", "href": "/quotes/QT-1022", "title": "Scale plan for Elevate Digital", "customer": "Elevate Digital", "mesh": 4, "status": "Accepted", "tone": "green", "total": 77760, "sent": "Apr 10, 2026", "valid": "May 10, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1024", "href": "/quotes/QT-1024", "title": "Scale plan for Lotus Commerce", "customer": "Lotus Commerce", "mesh": 1, "status": "Accepted", "tone": "green", "total": 51840, "sent": "Apr 15, 2026", "valid": "May 15, 2026", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1020", "href": "/quotes/QT-1020", "title": "Growth plan for Vistula Software", "customer": "Vistula Software", "mesh": 2, "status": "Accepted", "tone": "green", "total": 21600, "sent": "Mar 19, 2026", "valid": "Apr 18, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1019", "href": "/quotes/QT-1019", "title": "Starter plan for InnovaTech Corp", "customer": "InnovaTech Corp", "mesh": 1, "status": "Accepted", "tone": "green", "total": 1200, "sent": "Mar 16, 2026", "valid": "Apr 15, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1016", "href": "/quotes/QT-1016", "title": "Scale plan for Hyperion Labs", "customer": "Hyperion Labs", "mesh": 5, "status": "Accepted", "tone": "green", "total": 45120, "sent": "Feb 14, 2026", "valid": "Mar 16, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1018", "href": "/quotes/QT-1018", "title": "Starter plan for Summit Software Systems", "customer": "Summit Software Systems", "mesh": 3, "status": "Accepted", "tone": "green", "total": 1680, "sent": "Feb 19, 2026", "valid": "Mar 21, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1017", "href": "/quotes/QT-1017", "title": "Starter plan for Savanna Payments", "customer": "Savanna Payments", "mesh": 3, "status": "Accepted", "tone": "green", "total": 2400, "sent": "Feb 18, 2026", "valid": "Mar 20, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1015", "href": "/quotes/QT-1015", "title": "Enterprise plan for NexGen Solutions", "customer": "NexGen Solutions", "mesh": 6, "status": "Accepted", "tone": "green", "total": 217800, "sent": "Feb 6, 2026", "valid": "Mar 8, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1014", "href": "/quotes/QT-1014", "title": "Scale plan for Catalyst Cybernetics", "customer": "Catalyst Cybernetics", "mesh": 3, "status": "Accepted", "tone": "green", "total": 187200, "sent": "Feb 5, 2026", "valid": "Mar 7, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1013", "href": "/quotes/QT-1013", "title": "Enterprise plan for Bosphorus Systems", "customer": "Bosphorus Systems", "mesh": 3, "status": "Accepted", "tone": "green", "total": 439200, "sent": "Jan 22, 2026", "valid": "Feb 21, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1012", "href": "/quotes/QT-1012", "title": "Scale plan for Atomium Software", "customer": "Atomium Software", "mesh": 2, "status": "Accepted", "tone": "green", "total": 51360, "sent": "Jan 20, 2026", "valid": "Feb 19, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1011", "href": "/quotes/QT-1011", "title": "Growth plan for Apex Dynamics", "customer": "Apex Dynamics", "mesh": 5, "status": "Accepted", "tone": "green", "total": 27360, "sent": "Dec 22, 2025", "valid": "Jan 21, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1010", "href": "/quotes/QT-1010", "title": "Scale plan for Luminary Systems", "customer": "Luminary Systems", "mesh": 5, "status": "Accepted", "tone": "green", "total": 97440, "sent": "Dec 21, 2025", "valid": "Jan 20, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1009", "href": "/quotes/QT-1009", "title": "Starter plan for Kiwi Data Works", "customer": "Kiwi Data Works", "mesh": 4, "status": "Accepted", "tone": "green", "total": 720, "sent": "Dec 9, 2025", "valid": "Jan 8, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1008", "href": "/quotes/QT-1008", "title": "Scale plan for Oasis Ventures", "customer": "Oasis Ventures", "mesh": 6, "status": "Accepted", "tone": "green", "total": 41760, "sent": "Dec 9, 2025", "valid": "Jan 8, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1007", "href": "/quotes/QT-1007", "title": "Growth plan for Cortex Technologies", "customer": "Cortex Technologies", "mesh": 1, "status": "Accepted", "tone": "green", "total": 17640, "sent": "Nov 20, 2025", "valid": "Dec 20, 2025", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1006", "href": "/quotes/QT-1006", "title": "Growth plan for Fjord Robotics", "customer": "Fjord Robotics", "mesh": 1, "status": "Accepted", "tone": "green", "total": 18720, "sent": "Nov 8, 2025", "valid": "Dec 8, 2025", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1005", "href": "/quotes/QT-1005", "title": "Growth plan for Danube Cloudworks", "customer": "Danube Cloudworks", "mesh": 5, "status": "Accepted", "tone": "green", "total": 17280, "sent": "Oct 18, 2025", "valid": "Nov 17, 2025", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1001", "href": "/quotes/QT-1001", "title": "Scale plan for Stratosphere Innovations", "customer": "Stratosphere Innovations", "mesh": 6, "status": "Accepted", "tone": "green", "total": 70560, "sent": "Oct 13, 2025", "valid": "Nov 12, 2025", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1002", "href": "/quotes/QT-1002", "title": "Scale plan for Vltava Interactive", "customer": "Vltava Interactive", "mesh": 5, "status": "Accepted", "tone": "green", "total": 118080, "sent": "Oct 13, 2025", "valid": "Nov 12, 2025", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1003", "href": "/quotes/QT-1003", "title": "Growth plan for Aurora Networks", "customer": "Aurora Networks", "mesh": 4, "status": "Accepted", "tone": "green", "total": 36360, "sent": "Oct 14, 2025", "valid": "Nov 13, 2025", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1004", "href": "/quotes/QT-1004", "title": "Scale plan for Vanguard Digital", "customer": "Vanguard Digital", "mesh": 1, "status": "Accepted", "tone": "green", "total": 51360, "sent": "Oct 14, 2025", "valid": "Nov 13, 2025", "owner": "Jane Moore", "ownerAv": 3},
  {"id": "QT-1051", "href": "/quotes/QT-1051", "title": "Scale plan for Meridian Health Group", "customer": "Meridian Health Group", "mesh": 1, "status": "Declined", "tone": "red", "total": 116831, "sent": "Sep 8, 2026", "valid": "Oct 8, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1037", "href": "/quotes/QT-1037", "title": "Scale plan for Tundra Logistics", "customer": "Tundra Logistics", "mesh": 6, "status": "Declined", "tone": "red", "total": 141700, "sent": "Jul 1, 2026", "valid": "Jul 31, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1030", "href": "/quotes/QT-1030", "title": "Growth plan for Ironclad Security", "customer": "Ironclad Security", "mesh": 1, "status": "Declined", "tone": "red", "total": 16900, "sent": "Apr 27, 2026", "valid": "May 27, 2026", "owner": "Lily Sinh Katty", "ownerAv": 17},
  {"id": "QT-1021", "href": "/quotes/QT-1021", "title": "Scale plan for Lumen Retail", "customer": "Lumen Retail", "mesh": 4, "status": "Declined", "tone": "red", "total": 81263, "sent": "Apr 3, 2026", "valid": "May 3, 2026", "owner": "Veronica Han", "ownerAv": 8},
  {"id": "QT-1033", "href": "/quotes/QT-1033", "title": "Growth plan for Coral Reef Media", "customer": "Coral Reef Media", "mesh": 3, "status": "Expired", "tone": "amber", "total": 17980, "sent": "May 20, 2026", "valid": "Jun 19, 2026", "owner": "John Harry", "ownerAv": 12},
  {"id": "QT-1029", "href": "/quotes/QT-1029", "title": "Growth plan for Pinegrove Schools", "customer": "Pinegrove Schools", "mesh": 5, "status": "Expired", "tone": "amber", "total": 43180, "sent": "Apr 24, 2026", "valid": "May 24, 2026", "owner": "Jane Moore", "ownerAv": 3},
];

export type QuoteTab = { value: "all" | "draft" | "sent" | "accepted" | "declined" | "expired"; label: string; count: number; title: string; match: QuoteStatus[] };
export const QUOTE_TABS: QuoteTab[] = [
  { value: "all", label: "All", count: 66, title: "Every quote", match: [] },
  { value: "draft", label: "Drafts", count: 3, title: "Being written, not sent yet", match: ["Draft"] },
  { value: "sent", label: "Sent", count: 12, title: "With the customer: sent or viewed", match: ["Sent", "Viewed"] },
  { value: "accepted", label: "Accepted", count: 45, title: "Signed by the customer", match: ["Accepted"] },
  { value: "declined", label: "Declined", count: 4, title: "The customer said no", match: ["Declined"] },
  { value: "expired", label: "Expired", count: 2, title: "Not answered before the valid-until date", match: ["Expired"] },
];

export const QUOTE_STATS = [
  { label: "Open quotes", value: "$329,384", note: "12 waiting for an answer" },
  { label: "Accepted, 90 days", value: "$302,880", note: "5 signed" },
  { label: "Acceptance rate", value: "83%", note: "Accepted out of answered, 90 days" },
  { label: "Time to accept", value: "8 days", note: "From sent to signed, on average" },
];

/** Owners in the Filter menu (their avatar numbers differ from the table's). */
export const QUOTE_OWNERS = [
  { name: "Jane Moore", av: 26 },
  { name: "Veronica Han", av: 17 },
  { name: "John Harry", av: 12 },
  { name: "Lily Sinh Katty", av: 19 },
];
