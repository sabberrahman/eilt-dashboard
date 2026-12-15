// Sample conversations for /messages (and the Inbox's message rows). Copied from the reference's sample data.

export type ThreadGroup = "Today" | "Yesterday" | "This week" | "October";

export type MessageFile =
  | { kind: "image"; name: string; title: string; bg: string }
  | { kind: "video"; name: string; title: string; bg: string; duration?: string }
  | { kind: "file"; name: string; meta: string; icon: "archive" | "file" | "audio" };

export type ChatMessage = {
  /** Avatar index for avatarBg(). */
  av: number;
  name: string;
  time: string;
  body: string;
  files?: MessageFile[];
  /** Internal note: only the team sees it. */
  note?: boolean;
};

export type DaySection = { label: string; msgs: ChatMessage[] };

export type Thread = {
  id: string;
  group: ThreadGroup;
  unread: boolean;
  av: number;
  mesh: number;
  name: string;
  /** How the intro and composer address them ("Veronica"). */
  first: string;
  role: string;
  email: string;
  company: string;
  customerHref: string;
  time: string;
  subject: string;
  preview: string;
  /** Second header chip: the contract or invoice the conversation is about. */
  record: { kind: "contract" | "invoice"; href: string; label: string; title: string };
  sections: DaySection[];
};

export const THREAD_GROUPS: ThreadGroup[] = ["Today", "Yesterday", "This week", "October"];

/** The demo's clock: messages sent now are stamped with this. */
export const NOW_LABEL = "5:00 PM";

/** Signed-in teammate (author of sent messages). */
export const ME = { name: "Jane Moore", av: 3 };

/** Teammates offered in the new-conversation dialog and the forward picker. */
export const TEAMMATES = [
  { name: "Veronica Han", av: 8 },
  { name: "John Harry", av: 12 },
  { name: "Lily Sinh Katty", av: 17 },
  { name: "James Karen Baker", av: 21 },
];

/** Reactions in the hover toolbar, then the full picker. */
export const QUICK_REACTIONS = ["👍", "❤️", "🎉"];
export const ALL_REACTIONS = ["👍", "❤️", "🎉", "👀", "✅", "🙏", "😂", "🔥", "💯", "🚀", "👏", "🤝", "💡", "😮", "😅", "📌", "⏰", "🙌"];

export const THREADS: Thread[] = [
  {
    id: "TH-0002", group: "Today", unread: true,
    av: 17, mesh: 2, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@heritage.com",
    company: "Heritage Manufacturing", customerHref: "/customers/1", time: "5:00 AM",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1002", label: "CT-1002", title: "Scale plan subscription · active" },
    sections: [
      { label: "Yesterday", msgs: [
        { av: 17, name: "Veronica Han", time: "8:41 AM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 3, name: "Jane Moore", time: "1:18 PM", body: "Of course, Veronica. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Today", msgs: [
        { av: 17, name: "Veronica Han", time: "5:00 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0067", group: "Yesterday", unread: true,
    av: 17, mesh: 2, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@heritage.com",
    company: "Formosa Semiconductors", customerHref: "/customers/49", time: "Yesterday",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1064", label: "CT-1064", title: "Enterprise plan subscription · active" },
    sections: [
      { label: "Sat, Oct 24", msgs: [
        { av: 17, name: "Veronica Han", time: "11:09 PM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Yesterday", msgs: [
        { av: 3, name: "Jane Moore", time: "3:38 AM", body: "Of course, Veronica. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 17, name: "Veronica Han", time: "9:11 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0042", group: "Yesterday", unread: true,
    av: 8, mesh: 5, name: "Sarah Silva", first: "Sarah", role: "Procurement Lead", email: "sarah.silva@summit.com",
    company: "Alpine Secure", customerHref: "/customers/30", time: "Yesterday",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1040", label: "CT-1040", title: "Growth plan subscription · active" },
    sections: [
      { label: "Sat, Oct 24", msgs: [
        { av: 8, name: "Sarah Silva", time: "7:42 PM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Yesterday", msgs: [
        { av: 8, name: "Veronica Han", time: "12:37 AM", body: "Of course, Sarah. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "file", name: "Data-export-Oct.zip", meta: "ZIP · 40.0 MB", icon: "archive" }] },
        { av: 8, name: "Sarah Silva", time: "6:26 PM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "image", name: "Team-offsite.jpg", title: "Team-offsite.jpg · JPG · 3.3 MB", bg: "avatar-21" }] },
      ] },
    ],
  },
  {
    id: "TH-0051", group: "Yesterday", unread: true,
    av: 12, mesh: 3, name: "Priya Lindqvist", first: "Priya", role: "VP of Sales", email: "priya.lindqvist@summit.com",
    company: "Bosphorus Systems", customerHref: "/customers/38", time: "Yesterday",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1048", label: "CT-1048", title: "Enterprise plan subscription · active" },
    sections: [
      { label: "Sat, Oct 24", msgs: [
        { av: 12, name: "Priya Lindqvist", time: "9:36 PM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Yesterday", msgs: [
        { av: 8, name: "Veronica Han", time: "12:42 AM", body: "Of course, Priya. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 12, name: "Priya Lindqvist", time: "11:20 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0004", group: "Yesterday", unread: true,
    av: 12, mesh: 3, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@summit.com",
    company: "Summit Software Systems", customerHref: "/customers/2", time: "Yesterday",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1003", label: "CT-1003", title: "Starter plan subscription · active" },
    sections: [
      { label: "Sun, Oct 25", msgs: [
        { av: 12, name: "John Harry", time: "12:30 AM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 8, name: "Veronica Han", time: "9:49 AM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "video", name: "Quarterly-kickoff.mp4", title: "Quarterly-kickoff.mp4 · MP4 · 12:05 · 125.9 MB", bg: "avatar-07", duration: "12:05" }] },
      ] },
      { label: "Yesterday", msgs: [
        { av: 12, name: "John Harry", time: "6:02 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0050", group: "Yesterday", unread: true,
    av: 17, mesh: 2, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@heritage.com",
    company: "Cumbre Digital", customerHref: "/customers/37", time: "Yesterday",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1047", label: "CT-1047", title: "Scale plan subscription · active" },
    sections: [
      { label: "Sun, Oct 25", msgs: [
        { av: 17, name: "Veronica Han", time: "6:01 PM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Yesterday", msgs: [
        { av: 3, name: "Jane Moore", time: "3:55 AM", body: "Of course, Veronica. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 17, name: "Veronica Han", time: "5:58 AM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "image", name: "Whiteboard-session.jpg", title: "Whiteboard-session.jpg · JPG · 2.8 MB", bg: "avatar-12" }] },
      ] },
    ],
  },
  {
    id: "TH-0007", group: "This week", unread: true,
    av: 6, mesh: 6, name: "Oliver Okafor", first: "Oliver", role: "IT Lead", email: "oliver.okafor@summit.com",
    company: "NexGen Solutions", customerHref: "/customers/4", time: "Sun",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1006", label: "CT-1006", title: "Enterprise plan subscription · active" },
    sections: [
      { label: "Sat, Oct 24", msgs: [
        { av: 6, name: "Oliver Okafor", time: "3:27 AM", body: "Hi Lily, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 17, name: "Lily Sinh Katty", time: "11:50 PM", body: "Of course, Oliver. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Sun, Oct 25", msgs: [
        { av: 6, name: "Oliver Okafor", time: "9:54 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0044", group: "This week", unread: true,
    av: 12, mesh: 3, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@summit.com",
    company: "Savanna Payments", customerHref: "/customers/32", time: "Sun",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1042", label: "CT-1042", title: "Starter plan subscription · active" },
    sections: [
      { label: "Sat, Oct 24", msgs: [
        { av: 12, name: "John Harry", time: "2:46 AM", body: "Hi Lily, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 17, name: "Lily Sinh Katty", time: "11:10 AM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Sun, Oct 25", msgs: [
        { av: 12, name: "John Harry", time: "9:19 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0030", group: "This week", unread: true,
    av: 17, mesh: 3, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@summit.com",
    company: "TerraTech Innovations", customerHref: "/customers/20", time: "Sun",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1028", label: "CT-1028", title: "Growth plan subscription · active" },
    sections: [
      { label: "Sat, Oct 24", msgs: [
        { av: 17, name: "Veronica Han", time: "12:01 AM", body: "Hi Lily, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Sun, Oct 25", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "1:16 AM", body: "Of course, Veronica. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 17, name: "Veronica Han", time: "8:48 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0015", group: "This week", unread: true,
    av: 12, mesh: 6, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@summit.com",
    company: "Pinnacle Software", customerHref: "/customers/10", time: "Sat",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1013", label: "CT-1013", title: "Starter plan subscription · active" },
    sections: [
      { label: "Fri, Oct 23", msgs: [
        { av: 12, name: "John Harry", time: "7:58 PM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "file", name: "Data-export-Oct.zip", meta: "ZIP · 40.0 MB", icon: "archive" }] },
      ] },
      { label: "Sat, Oct 24", msgs: [
        { av: 8, name: "Veronica Han", time: "1:12 AM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 12, name: "John Harry", time: "1:13 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0062", group: "This week", unread: true,
    av: 19, mesh: 1, name: "Lily Sinh Katty", first: "Lily", role: "Founder & CEO", email: "lily.katty@heritage.com",
    company: "Inca Data Systems", customerHref: "/customers/45", time: "Sat",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1059", label: "CT-1059", title: "Starter plan subscription · active" },
    sections: [
      { label: "Thu, Oct 22", msgs: [
        { av: 19, name: "Lily Sinh Katty", time: "6:15 PM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "image", name: "Product-mockup.png", title: "Product-mockup.png · PNG · 1.2 MB", bg: "mesh-g2" }] },
      ] },
      { label: "Fri, Oct 23", msgs: [
        { av: 3, name: "Jane Moore", time: "12:33 PM", body: "Of course, Lily. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Sat, Oct 24", msgs: [
        { av: 19, name: "Lily Sinh Katty", time: "4:55 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0033", group: "This week", unread: true,
    av: 4, mesh: 6, name: "Tomás Whitfield", first: "Tomás", role: "VP of Sales", email: "tomas.whitfield@summit.com",
    company: "Celestial Technologies", customerHref: "/customers/22", time: "Sat",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1030", label: "CT-1030", title: "Growth plan subscription · active" },
    sections: [
      { label: "Thu, Oct 22", msgs: [
        { av: 4, name: "Tomás Whitfield", time: "3:39 PM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Fri, Oct 23", msgs: [
        { av: 8, name: "Veronica Han", time: "9:06 PM", body: "Of course, Tomás. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "image", name: "Booth-setup.jpg", title: "Booth-setup.jpg · JPG · 2.1 MB", bg: "mesh-g6" }, { kind: "image", name: "Product-mockup.png", title: "Product-mockup.png · PNG · 1.2 MB", bg: "mesh-g2" }] },
      ] },
      { label: "Sat, Oct 24", msgs: [
        { av: 4, name: "Tomás Whitfield", time: "2:19 AM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "file", name: "Integration-config.json", meta: "JSON · 14 KB", icon: "file" }] },
      ] },
    ],
  },
  {
    id: "TH-0014", group: "This week", unread: true,
    av: 15, mesh: 1, name: "Amara Brennan", first: "Amara", role: "Finance Manager", email: "amara.brennan@heritage.com",
    company: "Cortex Technologies", customerHref: "/customers/9", time: "Sat",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1012", label: "CT-1012", title: "Growth plan subscription · expiring" },
    sections: [
      { label: "Thu, Oct 22", msgs: [
        { av: 15, name: "Amara Brennan", time: "9:35 PM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Fri, Oct 23", msgs: [
        { av: 3, name: "Jane Moore", time: "7:16 PM", body: "Of course, Amara. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "file", name: "Integration-config.json", meta: "JSON · 14 KB", icon: "file" }, { kind: "file", name: "Data-export-Oct.zip", meta: "ZIP · 40.0 MB", icon: "archive" }] },
      ] },
      { label: "Sat, Oct 24", msgs: [
        { av: 15, name: "Amara Brennan", time: "1:39 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0016", group: "This week", unread: false,
    av: 7, mesh: 4, name: "Oliver Tanaka", first: "Oliver", role: "IT Lead", email: "oliver.tanaka@heritage.com",
    company: "Elevate Digital", customerHref: "/customers/11", time: "Fri",
    subject: "Invoice INV-00029", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00029", label: "INV-00029", title: "Invoice INV-00029 · overdue" },
    sections: [
      { label: "Fri, Oct 23", msgs: [
        { av: 12, name: "John Harry", time: "2:53 AM", body: "Hi Oliver, a quick reminder that invoice INV-00029 for $3,240 was due on Aug 31, 2026. Could you let me know when we can expect payment?" },
        { av: 7, name: "Oliver Tanaka", time: "7:03 AM", body: "Thanks John, it's sitting with our finance team for approval. I've asked them to prioritise it this week.", files: [{ kind: "image", name: "Product-mockup.png", title: "Product-mockup.png · PNG · 1.2 MB", bg: "mesh-g2" }] },
        { av: 12, name: "John Harry", time: "6:55 PM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0040", group: "This week", unread: true,
    av: 21, mesh: 6, name: "Jonas Tanaka", first: "Jonas", role: "Procurement Lead", email: "jonas.tanaka@summit.com",
    company: "Harbor Logistics", customerHref: "/customers/28", time: "Fri",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1038", label: "CT-1038", title: "Enterprise plan subscription · active" },
    sections: [
      { label: "Thu, Oct 22", msgs: [
        { av: 21, name: "Jonas Tanaka", time: "10:13 AM", body: "Hi Lily, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Fri, Oct 23", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "5:41 AM", body: "Of course, Jonas. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 21, name: "Jonas Tanaka", time: "12:43 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0005", group: "This week", unread: false,
    av: 8, mesh: 1, name: "Sarah Silva", first: "Sarah", role: "Procurement Lead", email: "sarah.silva@heritage.com",
    company: "Quantum Innovations", customerHref: "/customers/3", time: "Fri",
    subject: "Invoice INV-00008", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00008", label: "INV-00008", title: "Invoice INV-00008 · overdue" },
    sections: [
      { label: "Wed, Oct 21", msgs: [
        { av: 12, name: "John Harry", time: "10:47 PM", body: "Hi Sarah, a quick reminder that invoice INV-00008 for $2,130 was due on Jul 31, 2026. Could you let me know when we can expect payment?" },
      ] },
      { label: "Thu, Oct 22", msgs: [
        { av: 8, name: "Sarah Silva", time: "8:47 PM", body: "Thanks John, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
      ] },
      { label: "Fri, Oct 23", msgs: [
        { av: 12, name: "John Harry", time: "6:02 AM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0011", group: "This week", unread: true,
    av: 12, mesh: 2, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@heritage.com",
    company: "Fusion Networks", customerHref: "/customers/7", time: "Fri",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1009", label: "CT-1009", title: "Growth plan subscription · active" },
    sections: [
      { label: "Wed, Oct 21", msgs: [
        { av: 12, name: "John Harry", time: "11:40 PM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Thu, Oct 22", msgs: [
        { av: 12, name: "John Harry", time: "3:10 AM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Fri, Oct 23", msgs: [
        { av: 12, name: "John Harry", time: "1:00 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0048", group: "This week", unread: true,
    av: 20, mesh: 4, name: "Daniel Novak", first: "Daniel", role: "IT Lead", email: "daniel.novak@heritage.com",
    company: "Kiwi Data Works", customerHref: "/customers/35", time: "Thu",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1045", label: "CT-1045", title: "Starter plan subscription · active" },
    sections: [
      { label: "Wed, Oct 21", msgs: [
        { av: 20, name: "Daniel Novak", time: "12:16 PM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Thu, Oct 22", msgs: [
        { av: 12, name: "John Harry", time: "6:36 AM", body: "Of course, Daniel. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 20, name: "Daniel Novak", time: "12:57 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0029", group: "This week", unread: true,
    av: 12, mesh: 2, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@heritage.com",
    company: "EchoWare Solutions", customerHref: "/customers/19", time: "Thu",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1027", label: "CT-1027", title: "Scale plan subscription · active" },
    sections: [
      { label: "Wed, Oct 21", msgs: [
        { av: 12, name: "John Harry", time: "12:27 AM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 12, name: "John Harry", time: "6:57 AM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "image", name: "Team-offsite.jpg", title: "Team-offsite.jpg · JPG · 3.3 MB", bg: "avatar-21" }] },
      ] },
      { label: "Thu, Oct 22", msgs: [
        { av: 12, name: "John Harry", time: "6:13 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0036", group: "This week", unread: false,
    av: 17, mesh: 2, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@heritage.com",
    company: "Northwind Analytics", customerHref: "/customers/25", time: "Wed",
    subject: "Workflow automation add-on – ready to sign", preview: "You: Hi Veronica, I've sent workflow automation add-on (CT-1035) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1035", label: "CT-1035", title: "Workflow automation add-on · sent" },
    sections: [
      { label: "Wed, Oct 21", msgs: [
        { av: 3, name: "Jane Moore", time: "9:06 AM", body: "Hi Veronica, I've sent workflow automation add-on (CT-1035) for signature. Shout if anything in the order form needs changing." },
      ] },
    ],
  },
  {
    id: "TH-0017", group: "October", unread: false,
    av: 7, mesh: 4, name: "Oliver Tanaka", first: "Oliver", role: "IT Lead", email: "oliver.tanaka@heritage.com",
    company: "Elevate Digital", customerHref: "/customers/11", time: "Tue",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1014", label: "CT-1014", title: "Scale plan subscription · active" },
    sections: [
      { label: "Mon, Oct 19", msgs: [
        { av: 7, name: "Oliver Tanaka", time: "6:54 AM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 12, name: "John Harry", time: "10:22 PM", body: "Of course, Oliver. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Tue, Oct 20", msgs: [
        { av: 7, name: "Oliver Tanaka", time: "5:53 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0026", group: "October", unread: false,
    av: 2, mesh: 4, name: "Tomás Okafor", first: "Tomás", role: "IT Lead", email: "tomas.okafor@heritage.com",
    company: "ByteWave Technologies", customerHref: "/customers/17", time: "Oct 20",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1023", label: "CT-1023", title: "Growth plan subscription · active" },
    sections: [
      { label: "Sun, Oct 18", msgs: [
        { av: 2, name: "Tomás Okafor", time: "10:24 AM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "file", name: "Logo-pack.zip", meta: "ZIP · 6.5 MB", icon: "archive" }] },
      ] },
      { label: "Mon, Oct 19", msgs: [
        { av: 3, name: "Jane Moore", time: "3:32 PM", body: "Of course, Tomás. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Tue, Oct 20", msgs: [
        { av: 2, name: "Tomás Okafor", time: "2:09 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0035", group: "October", unread: false,
    av: 25, mesh: 5, name: "Oliver Whitfield", first: "Oliver", role: "IT Lead", email: "oliver.whitfield@summit.com",
    company: "Dynamo Systems", customerHref: "/customers/24", time: "Oct 20",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1033", label: "CT-1033", title: "Enterprise plan subscription · active" },
    sections: [
      { label: "Mon, Oct 19", msgs: [
        { av: 25, name: "Oliver Whitfield", time: "6:43 AM", body: "Hi Lily, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "image", name: "Team-offsite.jpg", title: "Team-offsite.jpg · JPG · 3.3 MB", bg: "avatar-21" }, { kind: "file", name: "Data-export-Oct.zip", meta: "ZIP · 40.0 MB", icon: "archive" }] },
        { av: 17, name: "Lily Sinh Katty", time: "4:34 PM", body: "Of course, Oliver. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Tue, Oct 20", msgs: [
        { av: 25, name: "Oliver Whitfield", time: "7:43 AM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "video", name: "Bug-repro-recording.mov", title: "Bug-repro-recording.mov · MOV · 0:48 · 12.1 MB", bg: "mesh-g5", duration: "0:48" }] },
      ] },
    ],
  },
  {
    id: "TH-0009", group: "October", unread: false,
    av: 5, mesh: 5, name: "Tomás Lindqvist", first: "Tomás", role: "Procurement Lead", email: "tomas.lindqvist@summit.com",
    company: "Apex Dynamics", customerHref: "/customers/6", time: "Oct 20",
    subject: "Invoice INV-00016", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00016", label: "INV-00016", title: "Invoice INV-00016 · overdue" },
    sections: [
      { label: "Mon, Oct 19", msgs: [
        { av: 8, name: "Veronica Han", time: "5:51 AM", body: "Hi Tomás, a quick reminder that invoice INV-00016 for $3,420 was due on Jul 31, 2026. Could you let me know when we can expect payment?" },
        { av: 5, name: "Tomás Lindqvist", time: "5:23 PM", body: "Thanks Veronica, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
      ] },
      { label: "Tue, Oct 20", msgs: [
        { av: 8, name: "Veronica Han", time: "6:56 AM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0063", group: "October", unread: false,
    av: 17, mesh: 6, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@summit.com",
    company: "Atlas Commerce", customerHref: "/customers/46", time: "Oct 19",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1061", label: "CT-1061", title: "Growth plan subscription · active" },
    sections: [
      { label: "Mon, Oct 19", msgs: [
        { av: 17, name: "Veronica Han", time: "3:43 AM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "file", name: "Brand-assets.zip", meta: "ZIP · 22.3 MB", icon: "archive" }] },
        { av: 8, name: "Veronica Han", time: "7:59 AM", body: "Of course, Veronica. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 17, name: "Veronica Han", time: "10:37 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0039", group: "October", unread: false,
    av: 19, mesh: 1, name: "Lily Sinh Katty", first: "Lily", role: "Founder & CEO", email: "lily.katty@heritage.com",
    company: "Fjord Robotics", customerHref: "/customers/27", time: "Oct 19",
    subject: "Invoice INV-00126", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00126", label: "INV-00126", title: "Invoice INV-00126 · overdue" },
    sections: [
      { label: "Sun, Oct 18", msgs: [
        { av: 12, name: "John Harry", time: "2:22 AM", body: "Hi Lily, a quick reminder that invoice INV-00126 for $1,560 was due on Aug 31, 2026. Could you let me know when we can expect payment?" },
        { av: 19, name: "Lily Sinh Katty", time: "2:28 PM", body: "Thanks John, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
      ] },
      { label: "Mon, Oct 19", msgs: [
        { av: 12, name: "John Harry", time: "8:24 AM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0025", group: "October", unread: false,
    av: 7, mesh: 4, name: "Oliver Tanaka", first: "Oliver", role: "IT Lead", email: "oliver.tanaka@heritage.com",
    company: "ByteWave Technologies", customerHref: "/customers/17", time: "Oct 18",
    subject: "Workflow automation add-on – ready to sign", preview: "You: Hi Oliver, I've sent workflow automation add-on (CT-1024) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1024", label: "CT-1024", title: "Workflow automation add-on · sent" },
    sections: [
      { label: "Sun, Oct 18", msgs: [
        { av: 3, name: "Jane Moore", time: "7:33 PM", body: "Hi Oliver, I've sent workflow automation add-on (CT-1024) for signature. Shout if anything in the order form needs changing." },
      ] },
    ],
  },
  {
    id: "TH-0056", group: "October", unread: false,
    av: 10, mesh: 5, name: "Priya Haddad", first: "Priya", role: "IT Lead", email: "priya.haddad@summit.com",
    company: "Danube Cloudworks", customerHref: "/customers/42", time: "Oct 18",
    subject: "Renewal of growth plan subscription", preview: "We're growing the team next quarter, so probably more seats. Can you send pricing for 58 and 73?",
    record: { kind: "contract", href: "/contracts/CT-1054", label: "CT-1054", title: "Growth plan subscription · expiring" },
    sections: [
      { label: "Sat, Oct 17", msgs: [
        { av: 8, name: "Veronica Han", time: "3:47 PM", body: "Hi Priya, your Growth subscription (CT-1054) renews on Nov 1, 2026. Want to keep the same 48 seats, or adjust before we send the paperwork?" },
      ] },
      { label: "Sun, Oct 18", msgs: [
        { av: 10, name: "Priya Haddad", time: "12:36 AM", body: "We're growing the team next quarter, so probably more seats. Can you send pricing for 58 and 73?" },
      ] },
    ],
  },
  {
    id: "TH-0031", group: "October", unread: false,
    av: 12, mesh: 1, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@heritage.com",
    company: "Vanguard Digital", customerHref: "/customers/21", time: "Oct 17",
    subject: "Renewal of scale plan subscription", preview: "We're growing the team next quarter, so probably more seats. Can you send pricing for 117 and 132?",
    record: { kind: "contract", href: "/contracts/CT-1029", label: "CT-1029", title: "Scale plan subscription · expiring" },
    sections: [
      { label: "Fri, Oct 16", msgs: [
        { av: 3, name: "Jane Moore", time: "7:53 PM", body: "Hi John, your Scale subscription (CT-1029) renews on Nov 1, 2026. Want to keep the same 107 seats, or adjust before we send the paperwork?" },
      ] },
      { label: "Sat, Oct 17", msgs: [
        { av: 12, name: "John Harry", time: "6:56 AM", body: "We're growing the team next quarter, so probably more seats. Can you send pricing for 117 and 132?", files: [{ kind: "video", name: "Quarterly-kickoff.mp4", title: "Quarterly-kickoff.mp4 · MP4 · 12:05 · 125.9 MB", bg: "avatar-07", duration: "12:05" }, { kind: "image", name: "Dashboard-screenshot.png", title: "Dashboard-screenshot.png · PNG · 1.8 MB", bg: "mesh-g3" }] },
      ] },
    ],
  },
  {
    id: "TH-0018", group: "October", unread: false,
    av: 11, mesh: 5, name: "Mei Lindqvist", first: "Mei", role: "Head of Operations", email: "mei.lindqvist@summit.com",
    company: "Hyperion Labs", customerHref: "/customers/12", time: "Oct 17",
    subject: "Invoice INV-00038", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00038", label: "INV-00038", title: "Invoice INV-00038 · overdue" },
    sections: [
      { label: "Fri, Oct 16", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "10:23 AM", body: "Hi Mei, a quick reminder that invoice INV-00038 for $3,760 was due on Oct 1, 2026. Could you let me know when we can expect payment?" },
        { av: 11, name: "Mei Lindqvist", time: "3:27 PM", body: "Thanks Lily, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
      ] },
      { label: "Sat, Oct 17", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "12:40 AM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0003", group: "October", unread: false,
    av: 12, mesh: 3, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@summit.com",
    company: "Summit Software Systems", customerHref: "/customers/2", time: "Oct 16",
    subject: "Invoice INV-00006", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00006", label: "INV-00006", title: "Invoice INV-00006 · overdue" },
    sections: [
      { label: "Wed, Oct 14", msgs: [
        { av: 8, name: "Veronica Han", time: "11:50 AM", body: "Hi John, a quick reminder that invoice INV-00006 for $420 was due on Jul 1, 2026. Could you let me know when we can expect payment?" },
      ] },
      { label: "Thu, Oct 15", msgs: [
        { av: 12, name: "John Harry", time: "5:05 PM", body: "Thanks Veronica, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
      ] },
      { label: "Fri, Oct 16", msgs: [
        { av: 8, name: "Veronica Han", time: "7:28 PM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0023", group: "October", unread: false,
    av: 19, mesh: 1, name: "Lily Sinh Katty", first: "Lily", role: "Founder & CEO", email: "lily.katty@heritage.com",
    company: "InnovaTech Corp", customerHref: "/customers/15", time: "Oct 16",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1020", label: "CT-1020", title: "Starter plan subscription · active" },
    sections: [
      { label: "Thu, Oct 15", msgs: [
        { av: 19, name: "Lily Sinh Katty", time: "11:33 AM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 12, name: "John Harry", time: "10:01 PM", body: "Of course, Lily. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Fri, Oct 16", msgs: [
        { av: 19, name: "Lily Sinh Katty", time: "5:37 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0037", group: "October", unread: false,
    av: 17, mesh: 2, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@heritage.com",
    company: "Northwind Analytics", customerHref: "/customers/25", time: "Oct 16",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1034", label: "CT-1034", title: "Growth plan subscription · active" },
    sections: [
      { label: "Wed, Oct 14", msgs: [
        { av: 17, name: "Veronica Han", time: "7:37 PM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Thu, Oct 15", msgs: [
        { av: 3, name: "Jane Moore", time: "8:37 PM", body: "Of course, Veronica. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Fri, Oct 16", msgs: [
        { av: 17, name: "Veronica Han", time: "5:32 AM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "file", name: "Logo-pack.zip", meta: "ZIP · 6.5 MB", icon: "archive" }] },
      ] },
    ],
  },
  {
    id: "TH-0059", group: "October", unread: false,
    av: 18, mesh: 2, name: "Jonas Silva", first: "Jonas", role: "Head of Operations", email: "jonas.silva@heritage.com",
    company: "Atomium Software", customerHref: "/customers/43", time: "Oct 16",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1056", label: "CT-1056", title: "Scale plan subscription · active" },
    sections: [
      { label: "Thu, Oct 15", msgs: [
        { av: 18, name: "Jonas Silva", time: "11:23 AM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 12, name: "John Harry", time: "2:26 PM", body: "Of course, Jonas. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Fri, Oct 16", msgs: [
        { av: 18, name: "Jonas Silva", time: "1:49 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0020", group: "October", unread: false,
    av: 12, mesh: 3, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@summit.com",
    company: "Catalyst Cybernetics", customerHref: "/customers/14", time: "Oct 16",
    subject: "Premium support add-on – ready to sign", preview: "You: Hi John, I've sent premium support add-on (CT-1019) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1019", label: "CT-1019", title: "Premium support add-on · sent" },
    sections: [
      { label: "Fri, Oct 16", msgs: [
        { av: 8, name: "Veronica Han", time: "12:01 AM", body: "Hi John, I've sent premium support add-on (CT-1019) for signature. Shout if anything in the order form needs changing." },
      ] },
    ],
  },
  {
    id: "TH-0061", group: "October", unread: false,
    av: 19, mesh: 1, name: "Lily Sinh Katty", first: "Lily", role: "Founder & CEO", email: "lily.katty@heritage.com",
    company: "Inca Data Systems", customerHref: "/customers/45", time: "Oct 15",
    subject: "Premium support add-on – ready to sign", preview: "You: Hi Lily, I've sent premium support add-on (CT-1060) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1060", label: "CT-1060", title: "Premium support add-on · sent" },
    sections: [
      { label: "Thu, Oct 15", msgs: [
        { av: 3, name: "Jane Moore", time: "8:16 PM", body: "Hi Lily, I've sent premium support add-on (CT-1060) for signature. Shout if anything in the order form needs changing." },
      ] },
    ],
  },
  {
    id: "TH-0027", group: "October", unread: false,
    av: 11, mesh: 5, name: "Priya Silva", first: "Priya", role: "IT Lead", email: "priya.silva@summit.com",
    company: "Luminary Systems", customerHref: "/customers/18", time: "Oct 15",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1025", label: "CT-1025", title: "Scale plan subscription · active" },
    sections: [
      { label: "Tue, Oct 13", msgs: [
        { av: 11, name: "Priya Silva", time: "9:10 PM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Wed, Oct 14", msgs: [
        { av: 8, name: "Veronica Han", time: "11:30 AM", body: "Of course, Priya. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "video", name: "Quarterly-kickoff.mp4", title: "Quarterly-kickoff.mp4 · MP4 · 12:05 · 125.9 MB", bg: "avatar-07", duration: "12:05" }] },
      ] },
      { label: "Thu, Oct 15", msgs: [
        { av: 11, name: "Priya Silva", time: "6:19 PM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "file", name: "Homepage-redesign.fig", meta: "FIG · 7.7 MB", icon: "file" }, { kind: "file", name: "Integration-config.json", meta: "JSON · 14 KB", icon: "file" }] },
      ] },
    ],
  },
  {
    id: "TH-0013", group: "October", unread: false,
    av: 15, mesh: 1, name: "Lucas Lindqvist", first: "Lucas", role: "Finance Manager", email: "lucas.lindqvist@heritage.com",
    company: "Cortex Technologies", customerHref: "/customers/9", time: "Oct 15",
    subject: "Renewal of growth plan subscription", preview: "We're growing the team next quarter, so probably more seats. Can you send pricing for 59 and 74?",
    record: { kind: "contract", href: "/contracts/CT-1012", label: "CT-1012", title: "Growth plan subscription · expiring" },
    sections: [
      { label: "Wed, Oct 14", msgs: [
        { av: 3, name: "Jane Moore", time: "7:03 PM", body: "Hi Lucas, your Growth subscription (CT-1012) renews on Dec 1, 2026. Want to keep the same 49 seats, or adjust before we send the paperwork?" },
      ] },
      { label: "Thu, Oct 15", msgs: [
        { av: 15, name: "Lucas Lindqvist", time: "10:15 AM", body: "We're growing the team next quarter, so probably more seats. Can you send pricing for 59 and 74?" },
      ] },
    ],
  },
  {
    id: "TH-0041", group: "October", unread: false,
    av: 12, mesh: 4, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@heritage.com",
    company: "Emerald Health Tech", customerHref: "/customers/29", time: "Oct 15",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1039", label: "CT-1039", title: "Scale plan subscription · active" },
    sections: [
      { label: "Tue, Oct 13", msgs: [
        { av: 12, name: "John Harry", time: "5:00 PM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Wed, Oct 14", msgs: [
        { av: 3, name: "Jane Moore", time: "8:35 PM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Thu, Oct 15", msgs: [
        { av: 12, name: "John Harry", time: "5:40 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0024", group: "October", unread: false,
    av: 25, mesh: 6, name: "Hana Haddad", first: "Hana", role: "Procurement Lead", email: "hana.haddad@summit.com",
    company: "Stratosphere Innovations", customerHref: "/customers/16", time: "Oct 15",
    subject: "Renewal of scale plan subscription", preview: "We're growing the team next quarter, so probably more seats. Can you send pricing for 157 and 172?",
    record: { kind: "contract", href: "/contracts/CT-1021", label: "CT-1021", title: "Scale plan subscription · expiring" },
    sections: [
      { label: "Wed, Oct 14", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "7:48 PM", body: "Hi Hana, your Scale subscription (CT-1021) renews on Nov 1, 2026. Want to keep the same 147 seats, or adjust before we send the paperwork?" },
      ] },
      { label: "Thu, Oct 15", msgs: [
        { av: 25, name: "Hana Haddad", time: "5:27 AM", body: "We're growing the team next quarter, so probably more seats. Can you send pricing for 157 and 172?" },
      ] },
    ],
  },
  {
    id: "TH-0065", group: "October", unread: false,
    av: 13, mesh: 5, name: "Sarah Novak", first: "Sarah", role: "VP of Sales", email: "sarah.novak@summit.com",
    company: "Vltava Interactive", customerHref: "/customers/48", time: "Oct 15",
    subject: "Renewal of scale plan subscription", preview: "We're growing the team next quarter, so probably more seats. Can you send pricing for 256 and 271?",
    record: { kind: "contract", href: "/contracts/CT-1063", label: "CT-1063", title: "Scale plan subscription · expiring" },
    sections: [
      { label: "Tue, Oct 13", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "9:58 PM", body: "Hi Sarah, your Scale subscription (CT-1063) renews on Nov 1, 2026. Want to keep the same 246 seats, or adjust before we send the paperwork?" },
      ] },
      { label: "Thu, Oct 15", msgs: [
        { av: 13, name: "Sarah Novak", time: "12:28 AM", body: "We're growing the team next quarter, so probably more seats. Can you send pricing for 256 and 271?" },
      ] },
    ],
  },
  {
    id: "TH-0028", group: "October", unread: false,
    av: 12, mesh: 2, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@heritage.com",
    company: "EchoWare Solutions", customerHref: "/customers/19", time: "Oct 14",
    subject: "Invoice INV-00084", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00084", label: "INV-00084", title: "Invoice INV-00084 · overdue" },
    sections: [
      { label: "Mon, Oct 12", msgs: [
        { av: 12, name: "John Harry", time: "1:33 PM", body: "Hi John, a quick reminder that invoice INV-00084 for $7,840 was due on Jul 1, 2026. Could you let me know when we can expect payment?" },
      ] },
      { label: "Tue, Oct 13", msgs: [
        { av: 12, name: "John Harry", time: "11:07 AM", body: "Thanks John, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
      ] },
      { label: "Wed, Oct 14", msgs: [
        { av: 12, name: "John Harry", time: "6:44 AM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0034", group: "October", unread: false,
    av: 17, mesh: 4, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@heritage.com",
    company: "Matrix Networks", customerHref: "/customers/23", time: "Oct 13",
    subject: "Invoice INV-00112", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00112", label: "INV-00112", title: "Invoice INV-00112 · overdue" },
    sections: [
      { label: "Mon, Oct 12", msgs: [
        { av: 12, name: "John Harry", time: "10:08 PM", body: "Hi Veronica, a quick reminder that invoice INV-00112 for $24,480 was due on Aug 31, 2026. Could you let me know when we can expect payment?" },
      ] },
      { label: "Tue, Oct 13", msgs: [
        { av: 17, name: "Veronica Han", time: "4:40 PM", body: "Thanks John, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
        { av: 12, name: "John Harry", time: "7:53 PM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0008", group: "October", unread: false,
    av: 11, mesh: 4, name: "Priya Silva", first: "Priya", role: "Finance Manager", email: "priya.silva@heritage.com",
    company: "Synergy Tech", customerHref: "/customers/5", time: "Oct 13",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1007", label: "CT-1007", title: "Scale plan subscription · active" },
    sections: [
      { label: "Sun, Oct 11", msgs: [
        { av: 11, name: "Priya Silva", time: "5:30 AM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Mon, Oct 12", msgs: [
        { av: 3, name: "Jane Moore", time: "2:32 AM", body: "Of course, Priya. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Tue, Oct 13", msgs: [
        { av: 11, name: "Priya Silva", time: "9:40 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0053", group: "October", unread: false,
    av: 3, mesh: 6, name: "Amara Whitfield", first: "Amara", role: "Finance Manager", email: "amara.whitfield@summit.com",
    company: "Oasis Ventures", customerHref: "/customers/40", time: "Oct 12",
    subject: "Premium support add-on – ready to sign", preview: "You: Hi Amara, I've sent premium support add-on (CT-1051) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1051", label: "CT-1051", title: "Premium support add-on · sent" },
    sections: [
      { label: "Mon, Oct 12", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "11:59 PM", body: "Hi Amara, I've sent premium support add-on (CT-1051) for signature. Shout if anything in the order form needs changing.", files: [{ kind: "image", name: "Whiteboard-session.jpg", title: "Whiteboard-session.jpg · JPG · 2.8 MB", bg: "avatar-12" }] },
      ] },
    ],
  },
  {
    id: "TH-0068", group: "October", unread: false,
    av: 12, mesh: 3, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@summit.com",
    company: "Thames Creative Studio", customerHref: "/customers/50", time: "Oct 12",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1065", label: "CT-1065", title: "Growth plan subscription · active" },
    sections: [
      { label: "Sat, Oct 10", msgs: [
        { av: 12, name: "John Harry", time: "9:07 AM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Sun, Oct 11", msgs: [
        { av: 8, name: "Veronica Han", time: "3:18 PM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Mon, Oct 12", msgs: [
        { av: 12, name: "John Harry", time: "6:11 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0057", group: "October", unread: false,
    av: 10, mesh: 5, name: "Priya Haddad", first: "Priya", role: "IT Lead", email: "priya.haddad@summit.com",
    company: "Danube Cloudworks", customerHref: "/customers/42", time: "Oct 12",
    subject: "Workflow automation add-on – ready to sign", preview: "You: Hi Priya, I've sent workflow automation add-on (CT-1055) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1055", label: "CT-1055", title: "Workflow automation add-on · sent" },
    sections: [
      { label: "Mon, Oct 12", msgs: [
        { av: 8, name: "Veronica Han", time: "2:12 PM", body: "Hi Priya, I've sent workflow automation add-on (CT-1055) for signature. Shout if anything in the order form needs changing." },
      ] },
    ],
  },
  {
    id: "TH-0022", group: "October", unread: false,
    av: 19, mesh: 1, name: "Lily Sinh Katty", first: "Lily", role: "Founder & CEO", email: "lily.katty@heritage.com",
    company: "InnovaTech Corp", customerHref: "/customers/15", time: "Oct 12",
    subject: "Invoice INV-00056", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00056", label: "INV-00056", title: "Invoice INV-00056 · overdue" },
    sections: [
      { label: "Sun, Oct 11", msgs: [
        { av: 12, name: "John Harry", time: "3:36 AM", body: "Hi Lily, a quick reminder that invoice INV-00056 for $100 was due on Jul 1, 2026. Could you let me know when we can expect payment?" },
      ] },
      { label: "Mon, Oct 12", msgs: [
        { av: 19, name: "Lily Sinh Katty", time: "8:46 AM", body: "Thanks John, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
        { av: 12, name: "John Harry", time: "11:06 AM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0001", group: "October", unread: false,
    av: 22, mesh: 3, name: "James Karen Baker", first: "James", role: "Founder & CEO", email: "james.baker@dynamicscorp.com",
    company: "Global Dynamics Corp", customerHref: "/customers/0", time: "Oct 12",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1001", label: "CT-1001", title: "Scale plan subscription · active" },
    sections: [
      { label: "Sat, Oct 10", msgs: [
        { av: 22, name: "James Karen Baker", time: "9:10 PM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "video", name: "Onboarding-walkthrough.mp4", title: "Onboarding-walkthrough.mp4 · MP4 · 4:12 · 46.3 MB", bg: "mesh-g1", duration: "4:12" }, { kind: "file", name: "Brand-assets.zip", meta: "ZIP · 22.3 MB", icon: "archive" }] },
      ] },
      { label: "Sun, Oct 11", msgs: [
        { av: 3, name: "Jane Moore", time: "10:23 AM", body: "Of course, James. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "image", name: "Whiteboard-session.jpg", title: "Whiteboard-session.jpg · JPG · 2.8 MB", bg: "avatar-12" }, { kind: "file", name: "Homepage-redesign.fig", meta: "FIG · 7.7 MB", icon: "file" }] },
      ] },
      { label: "Mon, Oct 12", msgs: [
        { av: 22, name: "James Karen Baker", time: "2:07 AM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "image", name: "Team-offsite.jpg", title: "Team-offsite.jpg · JPG · 3.3 MB", bg: "avatar-21" }, { kind: "video", name: "Bug-repro-recording.mov", title: "Bug-repro-recording.mov · MOV · 0:48 · 12.1 MB", bg: "mesh-g5", duration: "0:48" }] },
      ] },
    ],
  },
  {
    id: "TH-0043", group: "October", unread: false,
    av: 11, mesh: 2, name: "Mei Lindqvist", first: "Mei", role: "Head of Operations", email: "mei.lindqvist@heritage.com",
    company: "Vistula Software", customerHref: "/customers/31", time: "Oct 11",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1041", label: "CT-1041", title: "Growth plan subscription · active" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 11, name: "Mei Lindqvist", time: "9:48 PM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Sun, Oct 11", msgs: [
        { av: 12, name: "John Harry", time: "2:15 AM", body: "Of course, Mei. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 11, name: "Mei Lindqvist", time: "7:23 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0019", group: "October", unread: false,
    av: 13, mesh: 2, name: "Mei Silva", first: "Mei", role: "Head of Operations", email: "mei.silva@heritage.com",
    company: "Nimbus Data Solutions", customerHref: "/customers/13", time: "Oct 11",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1017", label: "CT-1017", title: "Growth plan subscription · active" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 13, name: "Mei Silva", time: "7:44 PM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "file", name: "Integration-config.json", meta: "JSON · 14 KB", icon: "file" }] },
      ] },
      { label: "Sat, Oct 10", msgs: [
        { av: 3, name: "Jane Moore", time: "10:46 AM", body: "Of course, Mei. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Sun, Oct 11", msgs: [
        { av: 13, name: "Mei Silva", time: "12:04 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0047", group: "October", unread: false,
    av: 17, mesh: 6, name: "Veronica Han", first: "Veronica", role: "Founder & CEO", email: "veronica.han@summit.com",
    company: "Archipelago Labs", customerHref: "/customers/34", time: "Oct 10",
    subject: "Invoice INV-00150", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00150", label: "INV-00150", title: "Invoice INV-00150 · overdue" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 8, name: "Veronica Han", time: "9:25 AM", body: "Hi Veronica, a quick reminder that invoice INV-00150 for $2,160 was due on Oct 1, 2026. Could you let me know when we can expect payment?" },
      ] },
      { label: "Sat, Oct 10", msgs: [
        { av: 17, name: "Veronica Han", time: "3:48 AM", body: "Thanks Veronica, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
        { av: 8, name: "Veronica Han", time: "9:37 PM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0021", group: "October", unread: false,
    av: 12, mesh: 3, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@summit.com",
    company: "Catalyst Cybernetics", customerHref: "/customers/14", time: "Oct 10",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1018", label: "CT-1018", title: "Scale plan subscription · active" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 12, name: "John Harry", time: "1:44 AM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
        { av: 8, name: "Veronica Han", time: "2:07 PM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Sat, Oct 10", msgs: [
        { av: 12, name: "John Harry", time: "5:31 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0032", group: "October", unread: false,
    av: 12, mesh: 1, name: "John Harry", first: "John", role: "Founder & CEO", email: "john.harry@heritage.com",
    company: "Vanguard Digital", customerHref: "/customers/21", time: "Oct 10",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1029", label: "CT-1029", title: "Scale plan subscription · expiring" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 12, name: "John Harry", time: "9:34 AM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "image", name: "Product-mockup.png", title: "Product-mockup.png · PNG · 1.2 MB", bg: "mesh-g2" }, { kind: "file", name: "Brand-assets.zip", meta: "ZIP · 22.3 MB", icon: "archive" }] },
      ] },
      { label: "Sat, Oct 10", msgs: [
        { av: 3, name: "Jane Moore", time: "1:40 AM", body: "Of course, John. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "file", name: "Integration-config.json", meta: "JSON · 14 KB", icon: "file" }] },
        { av: 12, name: "John Harry", time: "1:34 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0038", group: "October", unread: false,
    av: 18, mesh: 3, name: "Mei Novak", first: "Mei", role: "VP of Sales", email: "mei.novak@summit.com",
    company: "Polaris Cloud", customerHref: "/customers/26", time: "Oct 10",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1036", label: "CT-1036", title: "Scale plan subscription · active" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 18, name: "Mei Novak", time: "8:50 AM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Sat, Oct 10", msgs: [
        { av: 8, name: "Veronica Han", time: "5:48 AM", body: "Of course, Mei. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 18, name: "Mei Novak", time: "12:52 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0058", group: "October", unread: false,
    av: 18, mesh: 2, name: "Jonas Silva", first: "Jonas", role: "Head of Operations", email: "jonas.silva@heritage.com",
    company: "Atomium Software", customerHref: "/customers/43", time: "Oct 10",
    subject: "Invoice INV-00176", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00176", label: "INV-00176", title: "Invoice INV-00176 · overdue" },
    sections: [
      { label: "Thu, Oct 8", msgs: [
        { av: 12, name: "John Harry", time: "2:22 PM", body: "Hi Jonas, a quick reminder that invoice INV-00176 for $4,280 was due on Jul 1, 2026. Could you let me know when we can expect payment?" },
      ] },
      { label: "Fri, Oct 9", msgs: [
        { av: 18, name: "Jonas Silva", time: "1:54 PM", body: "Thanks John, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
      ] },
      { label: "Sat, Oct 10", msgs: [
        { av: 12, name: "John Harry", time: "9:13 AM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0066", group: "October", unread: false,
    av: 10, mesh: 5, name: "Sarah Kim", first: "Sarah", role: "VP of Sales", email: "sarah.kim@summit.com",
    company: "Vltava Interactive", customerHref: "/customers/48", time: "Oct 10",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1063", label: "CT-1063", title: "Scale plan subscription · expiring" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 10, name: "Sarah Kim", time: "3:13 PM", body: "Hi Lily, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Sat, Oct 10", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "1:51 AM", body: "Of course, Sarah. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 10, name: "Sarah Kim", time: "4:49 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0052", group: "October", unread: false,
    av: 26, mesh: 1, name: "Oliver Lindqvist", first: "Oliver", role: "IT Lead", email: "oliver.lindqvist@heritage.com",
    company: "Negev AI", customerHref: "/customers/39", time: "Oct 10",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1049", label: "CT-1049", title: "Growth plan subscription · active" },
    sections: [
      { label: "Thu, Oct 8", msgs: [
        { av: 26, name: "Oliver Lindqvist", time: "6:25 PM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Fri, Oct 9", msgs: [
        { av: 12, name: "John Harry", time: "8:06 AM", body: "Of course, Oliver. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "image", name: "Whiteboard-session.jpg", title: "Whiteboard-session.jpg · JPG · 2.8 MB", bg: "avatar-12" }, { kind: "file", name: "Voicemail-follow-up.m4a", meta: "M4A · 1:20 · 1.2 MB", icon: "audio" }] },
      ] },
      { label: "Sat, Oct 10", msgs: [
        { av: 26, name: "Oliver Lindqvist", time: "4:26 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0006", group: "October", unread: false,
    av: 21, mesh: 1, name: "Lucas Kim", first: "Lucas", role: "VP of Sales", email: "lucas.kim@heritage.com",
    company: "Quantum Innovations", customerHref: "/customers/3", time: "Oct 10",
    subject: "Premium support add-on – ready to sign", preview: "You: Hi Lucas, I've sent premium support add-on (CT-1005) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1005", label: "CT-1005", title: "Premium support add-on · sent" },
    sections: [
      { label: "Sat, Oct 10", msgs: [
        { av: 12, name: "John Harry", time: "4:00 AM", body: "Hi Lucas, I've sent premium support add-on (CT-1005) for signature. Shout if anything in the order form needs changing.", files: [{ kind: "video", name: "Bug-repro-recording.mov", title: "Bug-repro-recording.mov · MOV · 0:48 · 12.1 MB", bg: "mesh-g5", duration: "0:48" }] },
      ] },
    ],
  },
  {
    id: "TH-0054", group: "October", unread: false,
    av: 25, mesh: 4, name: "Priya Brennan", first: "Priya", role: "Procurement Lead", email: "priya.brennan@heritage.com",
    company: "Aurora Networks", customerHref: "/customers/41", time: "Oct 9",
    subject: "Renewal of growth plan subscription", preview: "We're growing the team next quarter, so probably more seats. Can you send pricing for 111 and 126?",
    record: { kind: "contract", href: "/contracts/CT-1052", label: "CT-1052", title: "Growth plan subscription · expiring" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 3, name: "Jane Moore", time: "1:17 AM", body: "Hi Priya, your Growth subscription (CT-1052) renews on Nov 1, 2026. Want to keep the same 101 seats, or adjust before we send the paperwork?" },
        { av: 25, name: "Priya Brennan", time: "6:43 PM", body: "We're growing the team next quarter, so probably more seats. Can you send pricing for 111 and 126?" },
      ] },
    ],
  },
  {
    id: "TH-0010", group: "October", unread: false,
    av: 5, mesh: 5, name: "Tomás Lindqvist", first: "Tomás", role: "Procurement Lead", email: "tomas.lindqvist@summit.com",
    company: "Apex Dynamics", customerHref: "/customers/6", time: "Oct 9",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1008", label: "CT-1008", title: "Growth plan subscription · active" },
    sections: [
      { label: "Fri, Oct 9", msgs: [
        { av: 5, name: "Tomás Lindqvist", time: "12:09 AM", body: "Hi Veronica, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "image", name: "Whiteboard-session.jpg", title: "Whiteboard-session.jpg · JPG · 2.8 MB", bg: "avatar-12" }] },
        { av: 8, name: "Veronica Han", time: "2:23 AM", body: "Of course, Tomás. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 5, name: "Tomás Lindqvist", time: "8:24 AM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0045", group: "October", unread: false,
    av: 21, mesh: 1, name: "Lucas Kim", first: "Lucas", role: "IT Lead", email: "lucas.kim@heritage.com",
    company: "Lotus Commerce", customerHref: "/customers/33", time: "Oct 9",
    subject: "Invoice INV-00148", preview: "You: Appreciate it. I'll keep an eye out and resend the PDF if they need it.",
    record: { kind: "invoice", href: "/invoices?open=INV-00148", label: "INV-00148", title: "Invoice INV-00148 · overdue" },
    sections: [
      { label: "Wed, Oct 7", msgs: [
        { av: 3, name: "Jane Moore", time: "1:11 PM", body: "Hi Lucas, a quick reminder that invoice INV-00148 for $12,960 was due on Aug 31, 2026. Could you let me know when we can expect payment?" },
      ] },
      { label: "Thu, Oct 8", msgs: [
        { av: 21, name: "Lucas Kim", time: "3:39 AM", body: "Thanks Jane, it's sitting with our finance team for approval. I've asked them to prioritise it this week." },
      ] },
      { label: "Fri, Oct 9", msgs: [
        { av: 3, name: "Jane Moore", time: "1:02 AM", body: "Appreciate it. I'll keep an eye out and resend the PDF if they need it." },
      ] },
    ],
  },
  {
    id: "TH-0064", group: "October", unread: false,
    av: 2, mesh: 4, name: "Oliver Haddad", first: "Oliver", role: "IT Lead", email: "oliver.haddad@heritage.com",
    company: "Aegean Technologies", customerHref: "/customers/47", time: "Oct 8",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1062", label: "CT-1062", title: "Growth plan subscription · active" },
    sections: [
      { label: "Tue, Oct 6", msgs: [
        { av: 2, name: "Oliver Haddad", time: "7:59 AM", body: "Hi John, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Wed, Oct 7", msgs: [
        { av: 12, name: "John Harry", time: "3:52 PM", body: "Of course, Oliver. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
      ] },
      { label: "Thu, Oct 8", msgs: [
        { av: 2, name: "Oliver Haddad", time: "6:29 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0055", group: "October", unread: false,
    av: 26, mesh: 4, name: "Oliver Moreau", first: "Oliver", role: "VP of Sales", email: "oliver.moreau@heritage.com",
    company: "Aurora Networks", customerHref: "/customers/41", time: "Oct 8",
    subject: "Premium support add-on – ready to sign", preview: "You: Hi Oliver, I've sent premium support add-on (CT-1053) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1053", label: "CT-1053", title: "Premium support add-on · sent" },
    sections: [
      { label: "Thu, Oct 8", msgs: [
        { av: 3, name: "Jane Moore", time: "2:15 PM", body: "Hi Oliver, I've sent premium support add-on (CT-1053) for signature. Shout if anything in the order form needs changing.", files: [{ kind: "file", name: "Data-export-Oct.zip", meta: "ZIP · 40.0 MB", icon: "archive" }, { kind: "file", name: "Logo-pack.zip", meta: "ZIP · 6.5 MB", icon: "archive" }] },
      ] },
    ],
  },
  {
    id: "TH-0046", group: "October", unread: false,
    av: 21, mesh: 1, name: "Lucas Kim", first: "Lucas", role: "IT Lead", email: "lucas.kim@heritage.com",
    company: "Lotus Commerce", customerHref: "/customers/33", time: "Oct 7",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1043", label: "CT-1043", title: "Scale plan subscription · active" },
    sections: [
      { label: "Tue, Oct 6", msgs: [
        { av: 21, name: "Lucas Kim", time: "4:45 AM", body: "Hi Jane, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet.", files: [{ kind: "video", name: "Quarterly-kickoff.mp4", title: "Quarterly-kickoff.mp4 · MP4 · 12:05 · 125.9 MB", bg: "avatar-07", duration: "12:05" }, { kind: "file", name: "Logo-pack.zip", meta: "ZIP · 6.5 MB", icon: "archive" }] },
      ] },
      { label: "Wed, Oct 7", msgs: [
        { av: 3, name: "Jane Moore", time: "9:30 AM", body: "Of course, Lucas. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 21, name: "Lucas Kim", time: "5:42 PM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "image", name: "Whiteboard-session.jpg", title: "Whiteboard-session.jpg · JPG · 2.8 MB", bg: "avatar-12" }, { kind: "file", name: "Homepage-redesign.fig", meta: "FIG · 7.7 MB", icon: "file" }] },
      ] },
    ],
  },
  {
    id: "TH-0049", group: "October", unread: false,
    av: 18, mesh: 5, name: "Mei Novak", first: "Mei", role: "Finance Manager", email: "mei.novak@summit.com",
    company: "Andes Fintech", customerHref: "/customers/36", time: "Oct 7",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1046", label: "CT-1046", title: "Growth plan subscription · active" },
    sections: [
      { label: "Tue, Oct 6", msgs: [
        { av: 18, name: "Mei Novak", time: "11:47 AM", body: "Hi Lily, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Wed, Oct 7", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "3:51 AM", body: "Of course, Mei. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team." },
        { av: 18, name: "Mei Novak", time: "4:05 PM", body: "Thursday at 2pm is perfect. Thanks!", files: [{ kind: "image", name: "Booth-setup.jpg", title: "Booth-setup.jpg · JPG · 2.1 MB", bg: "mesh-g6" }] },
      ] },
    ],
  },
  {
    id: "TH-0012", group: "October", unread: false,
    av: 23, mesh: 3, name: "Jonas Novak", first: "Jonas", role: "IT Lead", email: "jonas.novak@summit.com",
    company: "Vertex Systems", customerHref: "/customers/8", time: "Oct 7",
    subject: "Quarterly check-in", preview: "Thursday at 2pm is perfect. Thanks!",
    record: { kind: "contract", href: "/contracts/CT-1010", label: "CT-1010", title: "Enterprise plan subscription · active" },
    sections: [
      { label: "Mon, Oct 5", msgs: [
        { av: 23, name: "Jonas Novak", time: "10:09 AM", body: "Hi Lily, could we find 30 minutes next week to go over adoption? A few teams aren't using the workflows yet." },
      ] },
      { label: "Tue, Oct 6", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "4:41 PM", body: "Of course, Jonas. Tuesday or Thursday afternoon both work on my side. I'll bring usage numbers per team.", files: [{ kind: "image", name: "Whiteboard-session.jpg", title: "Whiteboard-session.jpg · JPG · 2.8 MB", bg: "avatar-12" }, { kind: "file", name: "Homepage-redesign.fig", meta: "FIG · 7.7 MB", icon: "file" }] },
      ] },
      { label: "Wed, Oct 7", msgs: [
        { av: 23, name: "Jonas Novak", time: "1:51 PM", body: "Thursday at 2pm is perfect. Thanks!" },
      ] },
    ],
  },
  {
    id: "TH-0060", group: "October", unread: false,
    av: 20, mesh: 3, name: "Lucas Haddad", first: "Lucas", role: "IT Lead", email: "lucas.haddad@summit.com",
    company: "Straits Digital Labs", customerHref: "/customers/44", time: "Oct 7",
    subject: "Workflow automation add-on – ready to sign", preview: "You: Hi Lucas, I've sent workflow automation add-on (CT-1058) for signature. Shout if anything in the order form needs changing.",
    record: { kind: "contract", href: "/contracts/CT-1058", label: "CT-1058", title: "Workflow automation add-on · sent" },
    sections: [
      { label: "Wed, Oct 7", msgs: [
        { av: 17, name: "Lily Sinh Katty", time: "2:48 AM", body: "Hi Lucas, I've sent workflow automation add-on (CT-1058) for signature. Shout if anything in the order form needs changing." },
      ] },
    ],
  },
];
