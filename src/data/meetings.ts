// Sample meetings for the Meetings page (copied from the reference).
import type { AgentName } from "@/components/marks/AgentMark";
import type { Mesh } from "@/components/ui/entity";

export type MeetingColor = "emerald" | "blue" | "violet";
export type Meeting = {
  id: string;
  title: string;
  /** yyyy-mm-dd */
  date: string;
  /** 24h "HH:MM" */
  start: string;
  end: string;
  color: MeetingColor;
  platform: "Google Meet" | "Zoom" | "Microsoft Teams";
  link: string;
  customer: { name: string; href: string; mesh: Mesh };
  people: { avatar: number; name: string; role: string }[];
  agent: AgentName | null;
  agenda: string;
};

export const MEETINGS: Meeting[] = [
  {
    "id": "MT-001",
    "title": "Health check",
    "date": "2026-10-15",
    "start": "14:30",
    "end": "15:00",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt120-acc-ord",
    "customer": {
      "name": "Vistula Software",
      "href": "/customers/31",
      "mesh": 2
    },
    "people": [
      {
        "avatar": 17,
        "name": "Veronica Han",
        "role": "Founder & CEO · Vistula Software"
      },
      {
        "avatar": 17,
        "name": "Lily Sinh Katty",
        "role": "Your team"
      }
    ],
    "agent": "Clara",
    "agenda": ""
  },
  {
    "id": "MT-002",
    "title": "Monthly check-in",
    "date": "2026-10-19",
    "start": "10:30",
    "end": "11:00",
    "color": "violet",
    "platform": "Microsoft Teams",
    "link": "teams.microsoft.com/l/meetup-join/mt-117",
    "customer": {
      "name": "Quantum Innovations",
      "href": "/customers/3",
      "mesh": 1
    },
    "people": [
      {
        "avatar": 19,
        "name": "Lily Sinh Katty",
        "role": "Founder & CEO · Quantum Innovations"
      },
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Your team"
      }
    ],
    "agent": null,
    "agenda": ""
  },
  {
    "id": "MT-003",
    "title": "Kickoff retro",
    "date": "2026-10-21",
    "start": "11:00",
    "end": "11:30",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt115-acc-ord",
    "customer": {
      "name": "NexGen Solutions",
      "href": "/customers/4",
      "mesh": 6
    },
    "people": [
      {
        "avatar": 17,
        "name": "Veronica Han",
        "role": "Founder & CEO · NexGen Solutions"
      },
      {
        "avatar": 17,
        "name": "Lily Sinh Katty",
        "role": "Your team"
      }
    ],
    "agent": "Clara",
    "agenda": ""
  },
  {
    "id": "MT-004",
    "title": "Discovery call",
    "date": "2026-10-22",
    "start": "15:00",
    "end": "15:45",
    "color": "blue",
    "platform": "Zoom",
    "link": "zoom.us/j/8000918604",
    "customer": {
      "name": "Dynamo Systems",
      "href": "/customers/24",
      "mesh": 5
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · Dynamo Systems"
      },
      {
        "avatar": 25,
        "name": "Oliver Whitfield",
        "role": "IT Lead · Dynamo Systems"
      },
      {
        "avatar": 8,
        "name": "Veronica Han",
        "role": "Your team"
      }
    ],
    "agent": "Rune",
    "agenda": ""
  },
  {
    "id": "MT-005",
    "title": "Implementation sync",
    "date": "2026-10-26",
    "start": "10:00",
    "end": "10:30",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt108-acc-ord",
    "customer": {
      "name": "Pinnacle Software",
      "href": "/customers/10",
      "mesh": 6
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · Pinnacle Software"
      },
      {
        "avatar": 17,
        "name": "Lily Sinh Katty",
        "role": "Your team"
      }
    ],
    "agent": null,
    "agenda": ""
  },
  {
    "id": "MT-006",
    "title": "Product demo",
    "date": "2026-10-26",
    "start": "16:00",
    "end": "16:45",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt107-acc-ord",
    "customer": {
      "name": "Bosphorus Systems",
      "href": "/customers/38",
      "mesh": 3
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · Bosphorus Systems"
      },
      {
        "avatar": 12,
        "name": "Priya Lindqvist",
        "role": "VP of Sales · Bosphorus Systems"
      },
      {
        "avatar": 3,
        "name": "Jane Moore",
        "role": "Your team"
      }
    ],
    "agent": "Rune",
    "agenda": ""
  },
  {
    "id": "MT-007",
    "title": "Onboarding kickoff",
    "date": "2026-10-27",
    "start": "09:30",
    "end": "10:15",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt103-acc-ord",
    "customer": {
      "name": "NexGen Solutions",
      "href": "/customers/4",
      "mesh": 6
    },
    "people": [
      {
        "avatar": 17,
        "name": "Veronica Han",
        "role": "Founder & CEO · NexGen Solutions"
      },
      {
        "avatar": 17,
        "name": "Lily Sinh Katty",
        "role": "Your team"
      }
    ],
    "agent": "Clara",
    "agenda": "Introductions, rollout timeline, admin setup and data import plan."
  },
  {
    "id": "MT-008",
    "title": "Quarterly business review",
    "date": "2026-10-27",
    "start": "14:00",
    "end": "15:00",
    "color": "blue",
    "platform": "Zoom",
    "link": "zoom.us/j/8000807738",
    "customer": {
      "name": "Quantum Innovations",
      "href": "/customers/3",
      "mesh": 1
    },
    "people": [
      {
        "avatar": 19,
        "name": "Lily Sinh Katty",
        "role": "Founder & CEO · Quantum Innovations"
      },
      {
        "avatar": 8,
        "name": "Veronica Han",
        "role": "Your team"
      }
    ],
    "agent": "Rune",
    "agenda": "Usage trends, goals for next quarter and open support tickets."
  },
  {
    "id": "MT-009",
    "title": "Contract extension meeting",
    "date": "2026-10-28",
    "start": "10:20",
    "end": "11:00",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt101-acc-ord",
    "customer": {
      "name": "Pinnacle Software",
      "href": "/customers/10",
      "mesh": 6
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · Pinnacle Software"
      },
      {
        "avatar": 3,
        "name": "Jane Moore",
        "role": "Your team"
      }
    ],
    "agent": "Rune",
    "agenda": "Walk through the two extension options, confirm seat count for 2027 and agree on a signing date."
  },
  {
    "id": "MT-010",
    "title": "Support escalation",
    "date": "2026-10-28",
    "start": "15:00",
    "end": "15:30",
    "color": "violet",
    "platform": "Microsoft Teams",
    "link": "teams.microsoft.com/l/meetup-join/mt-110",
    "customer": {
      "name": "Dynamo Systems",
      "href": "/customers/24",
      "mesh": 5
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · Dynamo Systems"
      },
      {
        "avatar": 25,
        "name": "Oliver Whitfield",
        "role": "IT Lead · Dynamo Systems"
      },
      {
        "avatar": 17,
        "name": "Lily Sinh Katty",
        "role": "Your team"
      }
    ],
    "agent": "Clara",
    "agenda": ""
  },
  {
    "id": "MT-011",
    "title": "Renewal check-in",
    "date": "2026-10-29",
    "start": "11:00",
    "end": "11:30",
    "color": "violet",
    "platform": "Microsoft Teams",
    "link": "teams.microsoft.com/l/meetup-join/mt-104",
    "customer": {
      "name": "ByteWave Technologies",
      "href": "/customers/17",
      "mesh": 4
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · ByteWave Technologies"
      },
      {
        "avatar": 7,
        "name": "Oliver Tanaka",
        "role": "IT Lead · ByteWave Technologies"
      },
      {
        "avatar": 3,
        "name": "Jane Moore",
        "role": "Your team"
      }
    ],
    "agent": null,
    "agenda": ""
  },
  {
    "id": "MT-012",
    "title": "Pricing discussion",
    "date": "2026-10-29",
    "start": "15:30",
    "end": "16:15",
    "color": "blue",
    "platform": "Zoom",
    "link": "zoom.us/j/8000831495",
    "customer": {
      "name": "Dynamo Systems",
      "href": "/customers/24",
      "mesh": 5
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · Dynamo Systems"
      },
      {
        "avatar": 8,
        "name": "Veronica Han",
        "role": "Your team"
      }
    ],
    "agent": "Theo",
    "agenda": ""
  },
  {
    "id": "MT-013",
    "title": "Security review",
    "date": "2026-10-30",
    "start": "13:00",
    "end": "14:00",
    "color": "violet",
    "platform": "Microsoft Teams",
    "link": "teams.microsoft.com/l/meetup-join/mt-106",
    "customer": {
      "name": "Vistula Software",
      "href": "/customers/31",
      "mesh": 2
    },
    "people": [
      {
        "avatar": 17,
        "name": "Veronica Han",
        "role": "Founder & CEO · Vistula Software"
      },
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Your team"
      }
    ],
    "agent": "Rune",
    "agenda": ""
  },
  {
    "id": "MT-014",
    "title": "Expansion planning",
    "date": "2026-10-31",
    "start": "10:00",
    "end": "11:00",
    "color": "blue",
    "platform": "Zoom",
    "link": "zoom.us/j/8000863171",
    "customer": {
      "name": "Quantum Innovations",
      "href": "/customers/3",
      "mesh": 1
    },
    "people": [
      {
        "avatar": 19,
        "name": "Lily Sinh Katty",
        "role": "Founder & CEO · Quantum Innovations"
      },
      {
        "avatar": 8,
        "name": "Veronica Han",
        "role": "Your team"
      }
    ],
    "agent": "Aether",
    "agenda": ""
  },
  {
    "id": "MT-015",
    "title": "Executive sponsor call",
    "date": "2026-11-03",
    "start": "09:00",
    "end": "09:30",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt111-acc-ord",
    "customer": {
      "name": "NexGen Solutions",
      "href": "/customers/4",
      "mesh": 6
    },
    "people": [
      {
        "avatar": 17,
        "name": "Veronica Han",
        "role": "Founder & CEO · NexGen Solutions"
      },
      {
        "avatar": 3,
        "name": "Jane Moore",
        "role": "Your team"
      }
    ],
    "agent": "Rune",
    "agenda": ""
  },
  {
    "id": "MT-016",
    "title": "Data migration review",
    "date": "2026-11-04",
    "start": "13:30",
    "end": "14:30",
    "color": "blue",
    "platform": "Zoom",
    "link": "zoom.us/j/8000886928",
    "customer": {
      "name": "ByteWave Technologies",
      "href": "/customers/17",
      "mesh": 4
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · ByteWave Technologies"
      },
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Your team"
      }
    ],
    "agent": "Rune",
    "agenda": ""
  },
  {
    "id": "MT-017",
    "title": "Training session",
    "date": "2026-11-05",
    "start": "11:00",
    "end": "12:30",
    "color": "violet",
    "platform": "Microsoft Teams",
    "link": "teams.microsoft.com/l/meetup-join/mt-113",
    "customer": {
      "name": "Vistula Software",
      "href": "/customers/31",
      "mesh": 2
    },
    "people": [
      {
        "avatar": 17,
        "name": "Veronica Han",
        "role": "Founder & CEO · Vistula Software"
      },
      {
        "avatar": 11,
        "name": "Mei Lindqvist",
        "role": "Head of Operations · Vistula Software"
      },
      {
        "avatar": 17,
        "name": "Lily Sinh Katty",
        "role": "Your team"
      }
    ],
    "agent": null,
    "agenda": ""
  },
  {
    "id": "MT-018",
    "title": "Renewal negotiation",
    "date": "2026-11-06",
    "start": "14:00",
    "end": "14:45",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt114-acc-ord",
    "customer": {
      "name": "Bosphorus Systems",
      "href": "/customers/38",
      "mesh": 3
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · Bosphorus Systems"
      },
      {
        "avatar": 8,
        "name": "Veronica Han",
        "role": "Your team"
      }
    ],
    "agent": "Theo",
    "agenda": ""
  },
  {
    "id": "MT-019",
    "title": "Roadmap preview",
    "date": "2026-11-10",
    "start": "16:00",
    "end": "16:45",
    "color": "blue",
    "platform": "Zoom",
    "link": "zoom.us/j/8000934442",
    "customer": {
      "name": "Pinnacle Software",
      "href": "/customers/10",
      "mesh": 6
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · Pinnacle Software"
      },
      {
        "avatar": 3,
        "name": "Jane Moore",
        "role": "Your team"
      }
    ],
    "agent": "Aether",
    "agenda": ""
  },
  {
    "id": "MT-020",
    "title": "Contract signing",
    "date": "2026-11-12",
    "start": "10:00",
    "end": "10:30",
    "color": "emerald",
    "platform": "Google Meet",
    "link": "meet.google.com/mt119-acc-ord",
    "customer": {
      "name": "ByteWave Technologies",
      "href": "/customers/17",
      "mesh": 4
    },
    "people": [
      {
        "avatar": 12,
        "name": "John Harry",
        "role": "Founder & CEO · ByteWave Technologies"
      },
      {
        "avatar": 7,
        "name": "Oliver Tanaka",
        "role": "IT Lead · ByteWave Technologies"
      },
      {
        "avatar": 8,
        "name": "Veronica Han",
        "role": "Your team"
      }
    ],
    "agent": null,
    "agenda": ""
  }
];

/** Customers offered by "Schedule a meeting", in the reference's order. */
export const MEETING_CUSTOMERS: Meeting["customer"][] = [
  { name: "Global Dynamics Corp", href: "/customers/0", mesh: 3 },
  { name: "Heritage Manufacturing", href: "/customers/1", mesh: 2 },
  { name: "Summit Software Systems", href: "/customers/2", mesh: 3 },
  { name: "Quantum Innovations", href: "/customers/3", mesh: 1 },
  { name: "NexGen Solutions", href: "/customers/4", mesh: 6 },
  { name: "Synergy Tech", href: "/customers/5", mesh: 4 },
  { name: "Apex Dynamics", href: "/customers/6", mesh: 5 },
  { name: "Fusion Networks", href: "/customers/7", mesh: 2 },
  { name: "Vertex Systems", href: "/customers/8", mesh: 3 },
  { name: "Cortex Technologies", href: "/customers/9", mesh: 1 },
  { name: "Pinnacle Software", href: "/customers/10", mesh: 6 },
  { name: "Elevate Digital", href: "/customers/11", mesh: 4 },
  { name: "Hyperion Labs", href: "/customers/12", mesh: 5 },
  { name: "Nimbus Data Solutions", href: "/customers/13", mesh: 2 },
  { name: "Catalyst Cybernetics", href: "/customers/14", mesh: 3 },
  { name: "InnovaTech Corp", href: "/customers/15", mesh: 1 },
  { name: "Stratosphere Innovations", href: "/customers/16", mesh: 6 },
  { name: "ByteWave Technologies", href: "/customers/17", mesh: 4 },
  { name: "Luminary Systems", href: "/customers/18", mesh: 5 },
  { name: "EchoWare Solutions", href: "/customers/19", mesh: 2 },
  { name: "TerraTech Innovations", href: "/customers/20", mesh: 3 },
  { name: "Vanguard Digital", href: "/customers/21", mesh: 1 },
  { name: "Celestial Technologies", href: "/customers/22", mesh: 6 },
  { name: "Matrix Networks", href: "/customers/23", mesh: 4 },
  { name: "Dynamo Systems", href: "/customers/24", mesh: 5 },
  { name: "Northwind Analytics", href: "/customers/25", mesh: 2 },
  { name: "Polaris Cloud", href: "/customers/26", mesh: 3 },
  { name: "Fjord Robotics", href: "/customers/27", mesh: 1 },
  { name: "Harbor Logistics", href: "/customers/28", mesh: 6 },
  { name: "Emerald Health Tech", href: "/customers/29", mesh: 4 },
  { name: "Alpine Secure", href: "/customers/30", mesh: 5 },
  { name: "Vistula Software", href: "/customers/31", mesh: 2 },
  { name: "Savanna Payments", href: "/customers/32", mesh: 3 },
  { name: "Lotus Commerce", href: "/customers/33", mesh: 1 },
  { name: "Archipelago Labs", href: "/customers/34", mesh: 6 },
  { name: "Kiwi Data Works", href: "/customers/35", mesh: 4 },
  { name: "Andes Fintech", href: "/customers/36", mesh: 5 },
  { name: "Cumbre Digital", href: "/customers/37", mesh: 2 },
  { name: "Bosphorus Systems", href: "/customers/38", mesh: 3 },
  { name: "Negev AI", href: "/customers/39", mesh: 1 },
  { name: "Oasis Ventures", href: "/customers/40", mesh: 6 },
  { name: "Aurora Networks", href: "/customers/41", mesh: 4 },
  { name: "Danube Cloudworks", href: "/customers/42", mesh: 5 },
  { name: "Atomium Software", href: "/customers/43", mesh: 2 },
  { name: "Straits Digital Labs", href: "/customers/44", mesh: 3 },
  { name: "Inca Data Systems", href: "/customers/45", mesh: 1 },
  { name: "Atlas Commerce", href: "/customers/46", mesh: 6 },
  { name: "Aegean Technologies", href: "/customers/47", mesh: 4 },
  { name: "Vltava Interactive", href: "/customers/48", mesh: 5 },
  { name: "Formosa Semiconductors", href: "/customers/49", mesh: 2 },
  { name: "Thames Creative Studio", href: "/customers/50", mesh: 3 },
];

/** Your team, as offered on the "Who's joining?" step. */
export const MEETING_TEAM = [
  { avatar: 3, name: "Jane Moore" },
  { avatar: 8, name: "Veronica Han" },
  { avatar: 12, name: "John Harry" },
  { avatar: 17, name: "Lily Sinh Katty" },
];

/** The customer contact offered on the "Who's joining?" step. */
export function customerContact(customer: string) {
  const met = MEETINGS.find((m) => m.customer.name === customer)?.people.find((p) => !p.role.startsWith("Your team"));
  const name = met?.name ?? "John Harry";
  const avatar = met?.avatar ?? 12;
  const role = met ? met.role.split(" · ")[0] : "Founder & CEO";
  const email = `${name.split(" ")[0].toLowerCase()}.${name.split(" ").slice(-1)[0].toLowerCase()}@${customer.split(" ")[0].toLowerCase()}.com`;
  return { name, avatar, role, email };
}
