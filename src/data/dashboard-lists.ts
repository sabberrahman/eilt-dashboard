// Sample data for the Dashboard list cards, copied from the reference demo.

export const RENEWALS = [
  { href: "/contracts/CT-1021", mesh: 6, name: "Stratosphere Innovations", id: "CT-1021", amount: "$70,560", status: "Expiring" },
  { href: "/contracts/CT-1029", mesh: 1, name: "Vanguard Digital", id: "CT-1029", amount: "$51,360", status: "Expiring" },
  { href: "/contracts/CT-1031", mesh: 4, name: "Matrix Networks", id: "CT-1031", amount: "$97,920", status: "Expiring" },
  { href: "/contracts/CT-1052", mesh: 4, name: "Aurora Networks", id: "CT-1052", amount: "$36,360", status: "Expiring" },
  { href: "/contracts/CT-1054", mesh: 5, name: "Danube Cloudworks", id: "CT-1054", amount: "$17,280", status: "Expiring" },
  { href: "/contracts/CT-1063", mesh: 5, name: "Vltava Interactive", id: "CT-1063", amount: "$118,080", status: "Expiring" },
  { href: "/contracts/CT-1012", mesh: 1, name: "Cortex Technologies", id: "CT-1012", amount: "$17,640", status: "Expiring" },
  { href: "/contracts/CT-1037", mesh: 1, name: "Fjord Robotics", id: "CT-1037", amount: "$18,720", status: "Expiring" },
  { href: "/contracts/CT-1025", mesh: 5, name: "Luminary Systems", id: "CT-1025", amount: "$97,440", status: "Active" },
  { href: "/contracts/CT-1038", mesh: 6, name: "Harbor Logistics", id: "CT-1038", amount: "$277,200", status: "Active" },
  { href: "/contracts/CT-1045", mesh: 4, name: "Kiwi Data Works", id: "CT-1045", amount: "$720", status: "Active" },
  { href: "/contracts/CT-1050", mesh: 6, name: "Oasis Ventures", id: "CT-1050", amount: "$41,760", status: "Active" },
] as const;

export const OVERDUE_INVOICES = [
  { href: "/contracts/CT-1003#invoices", mesh: 3, name: "Summit Software Systems", id: "INV-00006", amount: "$420", late: "118 days late" },
  { href: "/contracts/CT-1020#invoices", mesh: 1, name: "InnovaTech Corp", id: "INV-00056", amount: "$100", late: "118 days late" },
  { href: "/contracts/CT-1027#invoices", mesh: 2, name: "EchoWare Solutions", id: "INV-00084", amount: "$7,840", late: "118 days late" },
  { href: "/contracts/CT-1056#invoices", mesh: 2, name: "Atomium Software", id: "INV-00176", amount: "$4,280", late: "118 days late" },
  { href: "/contracts/CT-1004#invoices", mesh: 1, name: "Quantum Innovations", id: "INV-00008", amount: "$2,130", late: "88 days late" },
  { href: "/contracts/CT-1008#invoices", mesh: 5, name: "Apex Dynamics", id: "INV-00016", amount: "$3,420", late: "88 days late" },
  { href: "/contracts/CT-1014#invoices", mesh: 4, name: "Elevate Digital", id: "INV-00029", amount: "$3,240", late: "57 days late" },
  { href: "/contracts/CT-1027#invoices", mesh: 2, name: "EchoWare Solutions", id: "INV-00086", amount: "$7,840", late: "57 days late" },
  { href: "/contracts/CT-1031#invoices", mesh: 4, name: "Matrix Networks", id: "INV-00112", amount: "$24,480", late: "57 days late" },
  { href: "/contracts/CT-1037#invoices", mesh: 1, name: "Fjord Robotics", id: "INV-00126", amount: "$1,560", late: "57 days late" },
  { href: "/contracts/CT-1043#invoices", mesh: 1, name: "Lotus Commerce", id: "INV-00148", amount: "$12,960", late: "57 days late" },
  { href: "/contracts/CT-1003#invoices", mesh: 3, name: "Summit Software Systems", id: "INV-00007", amount: "$420", late: "26 days late" },
  { href: "/contracts/CT-1004#invoices", mesh: 1, name: "Quantum Innovations", id: "INV-00010", amount: "$2,130", late: "26 days late" },
  { href: "/contracts/CT-1015#invoices", mesh: 5, name: "Hyperion Labs", id: "INV-00038", amount: "$3,760", late: "26 days late" },
  { href: "/contracts/CT-1020#invoices", mesh: 1, name: "InnovaTech Corp", id: "INV-00059", amount: "$100", late: "26 days late" },
  { href: "/contracts/CT-1044#invoices", mesh: 6, name: "Archipelago Labs", id: "INV-00150", amount: "$2,160", late: "26 days late" },
  { href: "/contracts/CT-1056#invoices", mesh: 2, name: "Atomium Software", id: "INV-00179", amount: "$4,280", late: "26 days late" },
] as const;

export const ACTIVITY = [
  { href: "/helpdesk/TK-1160", title: "TK-1160 assigned to you", sub: "Can we pay this invoice in two parts? \u00b7 Luminary Systems", time: "10:25 AM" },
  { href: "/helpdesk/TK-1159", title: "Reply TK-1159 within 3m", sub: "How do we add a new teammate? \u00b7 Dynamo Systems \u00b7 unassigned", time: "10:00 AM" },
  { href: "/helpdesk/TK-1155", title: "TK-1155 missed its first reply target", sub: "Two-factor codes not arriving \u00b7 Straits Digital Labs", time: "10:00 AM" },
  { href: "/helpdesk/TK-1137", title: "TK-1137 missed its resolution target", sub: "Can we pay this invoice in two parts? \u00b7 Hyperion Labs", time: "9:18 AM" },
  { href: "/contracts/CT-1037", title: "CT-1037 renews in 35 days", sub: "Growth plan subscription with Fjord Robotics \u2013 $18,720 a year.", time: "9:00 AM" },
  { href: "/helpdesk/TK-1155", title: "TK-1155 assigned to you", sub: "Two-factor codes not arriving \u00b7 Straits Digital Labs", time: "8:00 AM" },
  { href: "/customers/23#tasks", title: "Due today: Follow up on signature for CT-1032", sub: "Matrix Networks \u00b7 owner John Harry", time: "8:00 AM" },
  { href: "/customers/43#tasks", title: "Due today: Chase payment for INV-00179", sub: "Atomium Software \u00b7 owner John Harry", time: "8:00 AM" },
  { href: "/customers/33#tasks", title: "Due today: Chase payment for INV-00148", sub: "Lotus Commerce \u00b7 owner Jane Moore", time: "8:00 AM" },
  { href: "/customers/19#tasks", title: "Due today: Chase payment for INV-00086", sub: "EchoWare Solutions \u00b7 owner John Harry", time: "8:00 AM" },
  { href: "/customers/15#tasks", title: "Due today: Chase payment for INV-00056", sub: "InnovaTech Corp \u00b7 owner John Harry", time: "8:00 AM" },
  { href: "/customers/6#tasks", title: "Due today: Chase payment for INV-00016", sub: "Apex Dynamics \u00b7 owner Veronica Han", time: "8:00 AM" },
  { href: "/customers/2#tasks", title: "Due today: Chase payment for INV-00007", sub: "Summit Software Systems \u00b7 owner Veronica Han", time: "8:00 AM" },
  { href: "/contracts/CT-1043#invoices", title: "INV-00148 is 57 days overdue", sub: "Lotus Commerce owes $12,960 on this invoice.", time: "8:00 AM" },
  { href: "/contracts/CT-1037#invoices", title: "INV-00126 is 57 days overdue", sub: "Fjord Robotics owes $1,560 on this invoice.", time: "8:00 AM" },
  { href: "/contracts/CT-1031#invoices", title: "INV-00112 is 57 days overdue", sub: "Matrix Networks owes $24,480 on this invoice.", time: "8:00 AM" },
  { href: "/contracts/CT-1027#invoices", title: "INV-00086 is 57 days overdue", sub: "EchoWare Solutions owes $7,840 on this invoice.", time: "8:00 AM" },
  { href: "/contracts/CT-1014#invoices", title: "INV-00029 is 57 days overdue", sub: "Elevate Digital owes $3,240 on this invoice.", time: "8:00 AM" },
  { href: "/leads/LD-1003", title: "Gone quiet: Crescent Hotels", sub: "No activity for 15 days \u00b7 New \u00b7 $184,200 a year \u00b7 Lily Sinh Katty", time: "7:00 AM" },
  { href: "/leads/LD-1009", title: "Gone quiet: Indigo Learning", sub: "No activity for 14 days \u00b7 Qualified \u00b7 $69,120 a year \u00b7 John Harry", time: "7:00 AM" },
] as const;

export const TOP_CUSTOMERS = [
  { href: "/customers/28", mesh: 6, name: "Harbor Logistics", amount: "$277,200" },
  { href: "/customers/44", mesh: 3, name: "Straits Digital Labs", amount: "$222,000" },
  { href: "/customers/49", mesh: 2, name: "Formosa Semiconductors", amount: "$222,000" },
  { href: "/customers/38", mesh: 3, name: "Bosphorus Systems", amount: "$219,600" },
  { href: "/customers/4", mesh: 6, name: "NexGen Solutions", amount: "$217,800" },
  { href: "/customers/8", mesh: 3, name: "Vertex Systems", amount: "$155,400" },
  { href: "/customers/29", mesh: 4, name: "Emerald Health Tech", amount: "$136,800" },
  { href: "/customers/24", mesh: 5, name: "Dynamo Systems", amount: "$123,600" },
  { href: "/customers/48", mesh: 5, name: "Vltava Interactive", amount: "$118,080" },
  { href: "/customers/26", mesh: 3, name: "Polaris Cloud", amount: "$112,320" },
  { href: "/customers/23", mesh: 4, name: "Matrix Networks", amount: "$97,920" },
  { href: "/customers/18", mesh: 5, name: "Luminary Systems", amount: "$97,440" },
] as const;

export const DUE_NOW = [
  { title: "Chase payment for INV-00006", due: "2 days late", tone: "red", avatar: 8, person: "Veronica Han" },
  { title: "Chase payment for INV-00010", due: "2 days late", tone: "red", avatar: 12, person: "John Harry" },
  { title: "Chase payment for INV-00038", due: "2 days late", tone: "red", avatar: 17, person: "Lily Sinh Katty" },
  { title: "Chase payment for INV-00084", due: "2 days late", tone: "red", avatar: 12, person: "John Harry" },
  { title: "Chase payment for INV-00126", due: "2 days late", tone: "red", avatar: 12, person: "John Harry" },
  { title: "Chase payment for INV-00176", due: "2 days late", tone: "red", avatar: 12, person: "John Harry" },
  { title: "Follow up on signature for CT-1019", due: "Yesterday", tone: "red", avatar: 8, person: "Veronica Han" },
  { title: "Follow up on signature for CT-1055", due: "Yesterday", tone: "red", avatar: 8, person: "Veronica Han" },
  { title: "Chase payment for INV-00007", due: "Today", tone: "amber", avatar: 8, person: "Veronica Han" },
  { title: "Chase payment for INV-00016", due: "Today", tone: "amber", avatar: 8, person: "Veronica Han" },
  { title: "Chase payment for INV-00056", due: "Today", tone: "amber", avatar: 12, person: "John Harry" },
  { title: "Chase payment for INV-00086", due: "Today", tone: "amber", avatar: 12, person: "John Harry" },
  { title: "Chase payment for INV-00148", due: "Today", tone: "amber", avatar: 3, person: "Jane Moore" },
  { title: "Chase payment for INV-00179", due: "Today", tone: "amber", avatar: 12, person: "John Harry" },
  { title: "Follow up on signature for CT-1032", due: "Today", tone: "amber", avatar: 12, person: "John Harry" },
];

export const WORKFLOW_RUNS = [
  { href: "/workflows/WF-ticket-escalate", ok: true, title: "Escalate Enterprise tickets about to breach", sub: "3 steps did something \u00b7 1 matches", time: "10:00 AM" },
  { href: "/workflows/WF-ticket-billing", ok: true, title: "Route billing tickets to Finance", sub: "2 steps did something \u00b7 1 matches", time: "10:00 AM" },
  { href: "/workflows/WF-renewal-qbr", ok: false, title: "Book renewal QBRs", sub: "Nothing new to do", time: "9:00 AM" },
  { href: "/workflows/WF-overdue-30", ok: true, title: "Escalate 30-day overdue", sub: "2 steps did something \u00b7 2 matches", time: "9:00 AM" },
  { href: "/workflows/WF-renewal-90", ok: false, title: "Enterprise renewal plan", sub: "Nothing new to do", time: "9:00 AM" },
  { href: "/workflows/WF-ticket-escalate", ok: false, title: "Escalate Enterprise tickets about to breach", sub: "Nothing new to do", time: "9:00 AM" },
  { href: "/workflows/WF-quote-expiring", ok: true, title: "Nudge quotes before they end", sub: "2 steps did something \u00b7 2 matches", time: "9:00 AM" },
  { href: "/workflows/WF-lead-quiet", ok: true, title: "Chase quiet leads", sub: "2 steps did something \u00b7 3 matches", time: "9:00 AM" },
  { href: "/workflows/WF-relationship-cold", ok: true, title: "Warm up cold relationships", sub: "2 steps did something \u00b7 2 matches", time: "9:00 AM" },
  { href: "/workflows/WF-renewals", ok: true, title: "Renewal reminders", sub: "1 step did something \u00b7 8 matches", time: "9:00 AM" },
  { href: "/workflows/WF-overdue-note", ok: false, title: "Log overdue on the account", sub: "Nothing new to do", time: "8:00 AM" },
  { href: "/workflows/WF-renewal-30-alert", ok: true, title: "Last-month renewal alert", sub: "1 step did something \u00b7 2 matches", time: "8:00 AM" },
] as const;

export const CLOSING_SOON = [
  { href: "/leads/LD-1023", mesh: 5, name: "Wildflower Bakery", amount: "$960", date: "Oct 31, 2026", stage: "Negotiation" },
  { href: "/leads/LD-1022", mesh: 3, name: "Vantage Clinics", amount: "$25,560", date: "Nov 2, 2026", stage: "Negotiation" },
  { href: "/leads/LD-1019", mesh: 4, name: "Sparrow Logistics", amount: "$111,360", date: "Nov 3, 2026", stage: "Negotiation" },
  { href: "/leads/LD-1020", mesh: 2, name: "Tidal Apparel", amount: "$18,000", date: "Nov 12, 2026", stage: "Negotiation" },
  { href: "/leads/LD-1015", mesh: 6, name: "Opal Architects", amount: "$20,160", date: "Nov 12, 2026", stage: "Proposal" },
  { href: "/leads/LD-1018", mesh: 1, name: "Redwood Capital", amount: "$27,360", date: "Nov 14, 2026", stage: "Proposal" },
  { href: "/leads/LD-1021", mesh: 6, name: "Umbra Security", amount: "$9,000", date: "Nov 14, 2026", stage: "Negotiation" },
  { href: "/leads/LD-1016", mesh: 3, name: "Prism Analytics", amount: "$10,440", date: "Nov 17, 2026", stage: "Proposal" },
  { href: "/leads/LD-1025", mesh: 4, name: "Synergy Tech", amount: "$19,200", date: "Nov 20, 2026", stage: "Proposal" },
  { href: "/leads/LD-1014", mesh: 2, name: "Nimbus Weather", amount: "$960", date: "Nov 24, 2026", stage: "Proposal" },
] as const;

export const QUOTES_ENDING = [
  { href: "/quotes/QT-1052", name: "Sparrow Logistics", id: "QT-1052", amount: "$108,167", left: "3 days left" },
  { href: "/quotes/QT-1054", name: "Wildflower Bakery", id: "QT-1054", amount: "$960", left: "5 days left" },
] as const;

export const BUSIEST_CUSTOMERS = [
  { href: "/customers/3#tickets", mesh: 1, name: "Quantum Innovations", width: 100, count: 7, open: "4 open" },
  { href: "/customers/43#tickets", mesh: 2, name: "Atomium Software", width: 85.7143, count: 6, open: "3 open" },
  { href: "/customers/26#tickets", mesh: 3, name: "Polaris Cloud", width: 71.4286, count: 5, open: "3 open" },
  { href: "/customers/44#tickets", mesh: 3, name: "Straits Digital Labs", width: 71.4286, count: 5, open: "2 open" },
  { href: "/customers/38#tickets", mesh: 3, name: "Bosphorus Systems", width: 71.4286, count: 5, open: "3 open" },
  { href: "/customers/28#tickets", mesh: 6, name: "Harbor Logistics", width: 71.4286, count: 5, open: "3 open" },
  { href: "/customers/8#tickets", mesh: 3, name: "Vertex Systems", width: 57.1429, count: 4, open: "2 open" },
  { href: "/customers/24#tickets", mesh: 5, name: "Dynamo Systems", width: 42.8571, count: 3, open: "3 open" },
] as const;

export const KEY_RELATIONSHIPS = [
  { href: "/network/ct-10-1", avatar: 12, name: "John Harry", mesh: 6, line: "Pinnacle Software \u00b7 Last emailed today", strength: "Strong" },
  { href: "/network/ct-38-2", avatar: 12, name: "Priya Lindqvist", mesh: 3, line: "Bosphorus Systems \u00b7 Last met yesterday", strength: "Strong" },
  { href: "/network/ct-43-2", avatar: 18, name: "Jonas Silva", mesh: 2, line: "Atomium Software \u00b7 Last messaged 11 days ago", strength: "Strong" },
  { href: "/network/ct-2-1", avatar: 12, name: "John Harry", mesh: 3, line: "Summit Software Systems \u00b7 Last emailed yesterday", strength: "Strong" },
  { href: "/network/ct-4-1", avatar: 17, name: "Veronica Han", mesh: 6, line: "NexGen Solutions \u00b7 Last met today", strength: "Strong" },
  { href: "/network/ct-19-1", avatar: 12, name: "John Harry", mesh: 2, line: "EchoWare Solutions \u00b7 Last messaged 5 days ago", strength: "Strong" },
  { href: "/network/ct-26-2", avatar: 18, name: "Mei Novak", mesh: 3, line: "Polaris Cloud \u00b7 Last messaged 2 weeks ago", strength: "Strong" },
  { href: "/network/ct-12-2", avatar: 11, name: "Mei Lindqvist", mesh: 5, line: "Hyperion Labs \u00b7 Last emailed yesterday", strength: "Strong" },
] as const;

export const GOING_COLD = [
  { href: "/network/ct-35-1", avatar: 12, name: "John Harry", mesh: 4, line: "Kiwi Data Works \u00b7 Last noted 6 weeks ago", strength: "Weak" },
  { href: "/network/ct-30-1", avatar: 19, name: "Lily Sinh Katty", mesh: 5, line: "Alpine Secure \u00b7 Last noted 5 weeks ago", strength: "Weak" },
  { href: "/network/ct-43-1", avatar: 17, name: "Veronica Han", mesh: 2, line: "Atomium Software \u00b7 Last task 3 weeks ago", strength: "Weak" },
  { href: "/network/ct-33-1", avatar: 19, name: "Lily Sinh Katty", mesh: 1, line: "Lotus Commerce \u00b7 Last task 3 weeks ago", strength: "Weak" },
  { href: "/network/ct-41-2", avatar: 25, name: "Priya Brennan", mesh: 4, line: "Aurora Networks \u00b7 Last messaged 3 weeks ago", strength: "Good" },
  { href: "/network/ct-48-3", avatar: 10, name: "Sarah Kim", mesh: 5, line: "Vltava Interactive \u00b7 Last messaged 2 weeks ago", strength: "Good" },
  { href: "/network/ct-34-1", avatar: 17, name: "Veronica Han", mesh: 6, line: "Archipelago Labs \u00b7 Last messaged 2 weeks ago", strength: "Good" },
  { href: "/network/ct-13-2", avatar: 13, name: "Mei Silva", mesh: 2, line: "Nimbus Data Solutions \u00b7 Last messaged 2 weeks ago", strength: "Good" },
  { href: "/network/ct-50-1", avatar: 12, name: "John Harry", mesh: 3, line: "Thames Creative Studio \u00b7 Last messaged 2 weeks ago", strength: "Good" },
  { href: "/network/ct-5-2", avatar: 11, name: "Priya Silva", mesh: 4, line: "Synergy Tech \u00b7 Last messaged 2 weeks ago", strength: "Good" },
] as const;

export const UPCOMING_INVOICES = [
  { href: "/contracts/CT-1002#invoices", mesh: 2, name: "Heritage Manufacturing", id: "CT-1002", date: "Nov 1, 2026", amount: "$12,480" },
  { href: "/contracts/CT-1004#invoices", mesh: 1, name: "Quantum Innovations", id: "CT-1004", date: "Nov 1, 2026", amount: "$2,130" },
  { href: "/contracts/CT-1009#invoices", mesh: 2, name: "Fusion Networks", id: "CT-1009", date: "Nov 1, 2026", amount: "$10,350" },
  { href: "/contracts/CT-1013#invoices", mesh: 6, name: "Pinnacle Software", id: "CT-1013", date: "Nov 1, 2026", amount: "$420" },
  { href: "/contracts/CT-1014#invoices", mesh: 4, name: "Elevate Digital", id: "CT-1014", date: "Nov 1, 2026", amount: "$3,240" },
  { href: "/contracts/CT-1015#invoices", mesh: 5, name: "Hyperion Labs", id: "CT-1015", date: "Nov 1, 2026", amount: "$3,760" },
  { href: "/contracts/CT-1018#invoices", mesh: 3, name: "Catalyst Cybernetics", id: "CT-1018", date: "Nov 1, 2026", amount: "$7,800" },
  { href: "/contracts/CT-1020#invoices", mesh: 1, name: "InnovaTech Corp", id: "CT-1020", date: "Nov 1, 2026", amount: "$100" },
  { href: "/contracts/CT-1023#invoices", mesh: 4, name: "ByteWave Technologies", id: "CT-1023", date: "Nov 1, 2026", amount: "$810" },
  { href: "/contracts/CT-1027#invoices", mesh: 2, name: "EchoWare Solutions", id: "CT-1027", date: "Nov 1, 2026", amount: "$7,840" },
  { href: "/contracts/CT-1028#invoices", mesh: 3, name: "TerraTech Innovations", id: "CT-1028", date: "Nov 1, 2026", amount: "$4,140" },
  { href: "/contracts/CT-1034#invoices", mesh: 2, name: "Northwind Analytics", id: "CT-1034", date: "Nov 1, 2026", amount: "$5,040" },
  { href: "/contracts/CT-1036#invoices", mesh: 3, name: "Polaris Cloud", id: "CT-1036", date: "Nov 1, 2026", amount: "$9,360" },
  { href: "/contracts/CT-1037#invoices", mesh: 1, name: "Fjord Robotics", id: "CT-1037", date: "Nov 1, 2026", amount: "$1,560" },
  { href: "/contracts/CT-1039#invoices", mesh: 4, name: "Emerald Health Tech", id: "CT-1039", date: "Nov 1, 2026", amount: "$11,400" },
  { href: "/contracts/CT-1040#invoices", mesh: 5, name: "Alpine Secure", id: "CT-1040", date: "Nov 1, 2026", amount: "$10,260" },
  { href: "/contracts/CT-1042#invoices", mesh: 3, name: "Savanna Payments", id: "CT-1042", date: "Nov 1, 2026", amount: "$200" },
  { href: "/contracts/CT-1043#invoices", mesh: 1, name: "Lotus Commerce", id: "CT-1043", date: "Nov 1, 2026", amount: "$12,960" },
  { href: "/contracts/CT-1046#invoices", mesh: 5, name: "Andes Fintech", id: "CT-1046", date: "Nov 1, 2026", amount: "$8,280" },
  { href: "/contracts/CT-1056#invoices", mesh: 2, name: "Atomium Software", id: "CT-1056", date: "Nov 1, 2026", amount: "$4,280" },
  { href: "/contracts/CT-1061#invoices", mesh: 6, name: "Atlas Commerce", id: "CT-1061", date: "Nov 1, 2026", amount: "$2,430" },
  { href: "/contracts/CT-1062#invoices", mesh: 4, name: "Aegean Technologies", id: "CT-1062", date: "Nov 1, 2026", amount: "$8,820" },
  { href: "/contracts/CT-1001#invoices", mesh: 3, name: "Global Dynamics Corp", id: "CT-1001", date: "Dec 1, 2026", amount: "$11,880" },
  { href: "/contracts/CT-1003#invoices", mesh: 3, name: "Summit Software Systems", id: "CT-1003", date: "Dec 1, 2026", amount: "$420" },
  { href: "/contracts/CT-1007#invoices", mesh: 4, name: "Synergy Tech", id: "CT-1007", date: "Dec 1, 2026", amount: "$15,120" },
  { href: "/contracts/CT-1017#invoices", mesh: 2, name: "Nimbus Data Solutions", id: "CT-1017", date: "Dec 1, 2026", amount: "$5,490" },
  { href: "/contracts/CT-1044#invoices", mesh: 6, name: "Archipelago Labs", id: "CT-1044", date: "Dec 1, 2026", amount: "$2,160" },
  { href: "/contracts/CT-1047#invoices", mesh: 2, name: "Cumbre Digital", id: "CT-1047", date: "Dec 1, 2026", amount: "$16,320" },
  { href: "/contracts/CT-1049#invoices", mesh: 1, name: "Negev AI", id: "CT-1049", date: "Dec 1, 2026", amount: "$2,160" },
  { href: "/contracts/CT-1059#invoices", mesh: 1, name: "Inca Data Systems", id: "CT-1059", date: "Dec 1, 2026", amount: "$240" },
  { href: "/contracts/CT-1065#invoices", mesh: 3, name: "Thames Creative Studio", id: "CT-1065", date: "Dec 1, 2026", amount: "$2,700" },
] as const;

const CHECK_IN = { subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!" };

export const LATEST_MESSAGES = [
  { name: "Heritage Manufacturing", ...CHECK_IN, time: "5:00 AM", unread: true },
  { name: "Formosa Semiconductors", ...CHECK_IN, time: "Yesterday", unread: true },
  { name: "Alpine Secure", ...CHECK_IN, time: "Yesterday", unread: true },
  { name: "Bosphorus Systems", ...CHECK_IN, time: "Yesterday", unread: true },
  { name: "Summit Software Systems", ...CHECK_IN, time: "Yesterday", unread: true },
  { name: "Cumbre Digital", ...CHECK_IN, time: "Yesterday", unread: true },
  { name: "NexGen Solutions", ...CHECK_IN, time: "Sun", unread: true },
  { name: "Savanna Payments", ...CHECK_IN, time: "Sun", unread: true },
  { name: "TerraTech Innovations", ...CHECK_IN, time: "Sun", unread: true },
  { name: "Pinnacle Software", ...CHECK_IN, time: "Sat", unread: true },
  { name: "Inca Data Systems", ...CHECK_IN, time: "Sat", unread: true },
  { name: "Celestial Technologies", ...CHECK_IN, time: "Sat", unread: true },
  { name: "Cortex Technologies", ...CHECK_IN, time: "Sat", unread: true },
  { name: "Elevate Digital", subject: "Invoice INV-00029", preview: "Appreciate it. I'll keep an eye out and resend the PDF if they need it.", time: "Fri", unread: false },
  { name: "Harbor Logistics", ...CHECK_IN, time: "Fri", unread: true },
];
