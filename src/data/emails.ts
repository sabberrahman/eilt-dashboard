// Sample mail for the Emails page (copied from the reference, "Accordee" written as "Poneglyph").
import type { Mesh } from "@/components/ui/entity";

export type Folder = "inbox" | "sent" | "drafts" | "archive";
export type Attachment = { name: string; meta: string };
export type Message = {
  from: string;
  avatar: number;
  email: string;
  to: string;
  date: string;
  short: string;
  body: string;
  attachments?: Attachment[];
  quote?: string;
};
export type Email = {
  id: string;
  folder: Folder;
  group: string;
  listName: string;
  avatar: number;
  time: string;
  subject: string;
  preview: string;
  count?: number;
  starred?: boolean;
  attachment?: boolean;
  unread?: boolean;
  companyChip?: { name: string; mesh: Mesh };
  lead?: { label: string; status: "Qualified" | "Proposal"; href: string; mesh: Mesh };
  company?: { name: string; href: string; mesh: Mesh };
  people?: { avatars: number[]; text: string };
  replyAll?: boolean;
  messages?: Message[];
  draft?: { badge: string; to: string; body: string };
};

export const EMAILS: Email[] = [
  {
    "id": "EM-001",
    "folder": "inbox",
    "group": "Today",
    "listName": "John Harry",
    "avatar": 12,
    "time": "8:12 AM",
    "subject": "Contract extension: two options for 2027",
    "preview": "Marta has gone through the terms and is happy with them. We'll come to tomorrow's call ready to agree on 14 seats and a signing date. See you at 10:20.",
    "count": 4,
    "starred": true,
    "attachment": true,
    "unread": true,
    "companyChip": {
      "name": "Pinnacle Software",
      "mesh": 6
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Pinnacle Software",
      "href": "/customers/10",
      "mesh": 6
    },
    "people": {
      "avatars": [
        12,
        9,
        3
      ],
      "text": "John Harry, Marta Kowalska, You"
    },
    "replyAll": true,
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to John Harry",
        "date": "Thu, Oct 22, 4:20 PM",
        "short": "Thu",
        "body": "Hi John,\n\nAs promised, here are the two ways we could extend CT-1013 past next August:\n\n1. Keep the Starter plan for 12 more months at today's price.\n2. Move to Growth for 24 months, with the extra workflow seats included and 10% off the second year.\n\nThe PDF has the numbers side by side. Happy to walk through it on Wednesday's call.\n\nBest,\nJane",
        "attachments": [
          {
            "name": "Pinnacle-extension-options.pdf",
            "meta": "PDF · 412 KB"
          }
        ]
      },
      {
        "from": "John Harry",
        "avatar": 12,
        "email": "john.harry@summit.com",
        "to": "to me, cc Marta Kowalska",
        "date": "Fri, Oct 23, 9:05 AM",
        "short": "Fri",
        "body": "Thanks Jane, this is clear. Option 2 looks closer to what we need, but our legal counsel Marta will want to see the 24-month terms before the meeting. I've copied her here.\n\nCould you also confirm whether the seat count can change mid-term?\n\nJohn",
        "quote": "On Thu, Oct 22, Jane Moore wrote:\nHi John,\nAs promised, here are the two ways we could extend CT-1013 past next August:\n1. Keep the Starter plan for 12 more months at today's price.\n2. Move to Growth for 24 months, with the extra workflow seats included and 10% off the second year."
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to John Harry",
        "date": "Sat, Oct 24, 11:40 AM",
        "short": "Sat",
        "body": "Of course. Seats can go up at any time and are prorated; they can come down once, at the 12-month mark. I'll send the full terms to Marta today.\n\nJane",
        "quote": "On Fri, Oct 23, John Harry wrote:\nThanks Jane, this is clear. Option 2 looks closer to what we need, but our legal counsel Marta will want to see the 24-month terms before the meeting. I've copied her here.\nCould you also confirm whether the seat count can change mid-term?\nJohn"
      },
      {
        "from": "John Harry",
        "avatar": 12,
        "email": "john.harry@summit.com",
        "to": "to me",
        "date": "Tue, Oct 27, 8:12 AM",
        "short": "8:12 AM",
        "body": "Morning Jane, Marta has gone through the terms and is happy with them. We'll come to tomorrow's call ready to agree on 14 seats and a signing date. See you at 10:20.\n\nJohn",
        "quote": "On Sat, Oct 24, Jane Moore wrote:\nOf course. Seats can go up at any time and are prorated; they can come down once, at the 12-month mark. I'll send the full terms to Marta today.\nJane"
      }
    ]
  },
  {
    "id": "EM-009",
    "folder": "inbox",
    "group": "Today",
    "listName": "Veronica Han",
    "avatar": 8,
    "time": "7:55 AM",
    "subject": "Renewal before November 1",
    "preview": "Our Scale plan ends on November 1 and I haven't seen the renewal paperwork yet. We'd like to renew, but we need INV-00112 sorted first; I believe it was paid twice in August. Can you check?",
    "unread": true,
    "companyChip": {
      "name": "Matrix Networks",
      "mesh": 4
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "Matrix Networks",
      "href": "/customers/23",
      "mesh": 4
    },
    "people": {
      "avatars": [
        8,
        3
      ],
      "text": "Veronica Han, You"
    },
    "messages": [
      {
        "from": "Veronica Han",
        "avatar": 8,
        "email": "veronica.han@heritage.com",
        "to": "to me",
        "date": "Tue, Oct 27, 7:55 AM",
        "short": "7:55 AM",
        "body": "Hi Jane,\n\nOur Scale plan ends on November 1 and I haven't seen the renewal paperwork yet. We'd like to renew, but we need INV-00112 sorted first; I believe it was paid twice in August. Can you check?\n\nVeronica"
      }
    ]
  },
  {
    "id": "EM-013",
    "folder": "inbox",
    "group": "Today",
    "listName": "Oliver Okafor",
    "avatar": 6,
    "time": "7:30 AM",
    "subject": "SSO setup before the kickoff",
    "preview": "Good idea, Oliver. Have an Okta admin on the call and the list of people who need access. We'll do the rest together.",
    "count": 2,
    "companyChip": {
      "name": "NexGen Solutions",
      "mesh": 6
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "NexGen Solutions",
      "href": "/customers/4",
      "mesh": 6
    },
    "people": {
      "avatars": [
        6,
        3
      ],
      "text": "Oliver Okafor, You"
    },
    "messages": [
      {
        "from": "Oliver Okafor",
        "avatar": 6,
        "email": "oliver.okafor@summit.com",
        "to": "to me",
        "date": "Tue, Oct 27, 6:50 AM",
        "short": "6:50 AM",
        "body": "Hi Jane,\n\nBefore today's 9:30 kickoff: we use Okta, and I'd like to set up single sign-on during the call if possible. Is there anything I should prepare?\n\nOliver"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Oliver Okafor",
        "date": "Tue, Oct 27, 7:30 AM",
        "short": "7:30 AM",
        "body": "Good idea, Oliver. Have an Okta admin on the call and the list of people who need access. We'll do the rest together.\n\nJane",
        "quote": "On Tue, Oct 27, Oliver Okafor wrote:\nHi Jane,\nBefore today's 9:30 kickoff: we use Okta, and I'd like to set up single sign-on during the call if possible. Is there anything I should prepare?\nOliver"
      }
    ]
  },
  {
    "id": "EM-026",
    "folder": "inbox",
    "group": "Yesterday",
    "listName": "Priya Raman",
    "avatar": 22,
    "time": "Yesterday",
    "subject": "Intro: Poneglyph for Northpeak Labs?",
    "preview": "Lucas Kim at Quantum suggested I reach out. We're a 60-person team at Northpeak Labs looking to replace our CRM in Q1. Would you have 30 minutes next week for a demo?",
    "unread": true,
    "people": {
      "avatars": [
        22,
        3
      ],
      "text": "Priya Raman, You"
    },
    "messages": [
      {
        "from": "Priya Raman",
        "avatar": 22,
        "email": "priya@northpeak.io",
        "to": "to me",
        "date": "Mon, Oct 26, 7:05 PM",
        "short": "Yesterday",
        "body": "Hi Jane,\n\nLucas Kim at Quantum suggested I reach out. We're a 60-person team at Northpeak Labs looking to replace our CRM in Q1. Would you have 30 minutes next week for a demo?\n\nPriya Raman\nHead of Operations, Northpeak Labs"
      }
    ]
  },
  {
    "id": "EM-016",
    "folder": "inbox",
    "group": "Yesterday",
    "listName": "Mei Lindqvist",
    "avatar": 11,
    "time": "Yesterday",
    "subject": "Signed: workflow automation add-on",
    "preview": "Signed copy attached. We're excited to get started. Who should we talk to about setting up the first workflows?",
    "attachment": true,
    "unread": true,
    "companyChip": {
      "name": "Hyperion Labs",
      "mesh": 5
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Hyperion Labs",
      "href": "/customers/12",
      "mesh": 5
    },
    "people": {
      "avatars": [
        11,
        3
      ],
      "text": "Mei Lindqvist, You"
    },
    "messages": [
      {
        "from": "Mei Lindqvist",
        "avatar": 11,
        "email": "mei.lindqvist@summit.com",
        "to": "to me",
        "date": "Mon, Oct 26, 6:20 PM",
        "short": "Yesterday",
        "body": "Hi Jane,\n\nSigned copy attached. We're excited to get started. Who should we talk to about setting up the first workflows?\n\nMei",
        "attachments": [
          {
            "name": "CT-1016-signed.pdf",
            "meta": "PDF · 220 KB"
          }
        ]
      }
    ]
  },
  {
    "id": "EM-004",
    "folder": "inbox",
    "group": "Yesterday",
    "listName": "John Harry",
    "avatar": 12,
    "time": "Yesterday",
    "subject": "Payment reminder: INV-00007",
    "preview": "Sorry about this. Our card expired and the payments bounced. I've updated it and our finance team will pay both on Friday.",
    "count": 2,
    "unread": true,
    "companyChip": {
      "name": "Summit Software Systems",
      "mesh": 3
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Summit Software Systems",
      "href": "/customers/2",
      "mesh": 3
    },
    "people": {
      "avatars": [
        12,
        3
      ],
      "text": "John Harry, You"
    },
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to John Harry",
        "date": "Tue, Oct 20, 10:00 AM",
        "short": "Oct 20",
        "body": "Hi John,\n\nA friendly reminder that INV-00007 ($420) was due on October 1 and INV-00006 from July is still open too. You can pay both from the link in the original invoices.\n\nLet me know if anything's holding them up.\n\nJane"
      },
      {
        "from": "John Harry",
        "avatar": 12,
        "email": "john.harry@summit.com",
        "to": "to me",
        "date": "Mon, Oct 26, 3:32 PM",
        "short": "Yesterday",
        "body": "Hi Jane, sorry about this. Our card expired and the payments bounced. I've updated it and our finance team will pay both on Friday.\n\nJohn",
        "quote": "On Tue, Oct 20, Jane Moore wrote:\nHi John,\nA friendly reminder that INV-00007 ($420) was due on October 1 and INV-00006 from July is still open too. You can pay both from the link in the original invoices.\nLet me know if anything's holding them up.\nJane"
      }
    ]
  },
  {
    "id": "EM-005",
    "folder": "inbox",
    "group": "Yesterday",
    "listName": "Sarah Silva",
    "avatar": 8,
    "time": "Yesterday",
    "subject": "Question on invoice INV-00010",
    "preview": "Our accounts team can't release payment for INV-00010 without a purchase order number on the invoice. Could you reissue it with PO-4471? The PO is attached.",
    "attachment": true,
    "companyChip": {
      "name": "Quantum Innovations",
      "mesh": 1
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "Quantum Innovations",
      "href": "/customers/3",
      "mesh": 1
    },
    "people": {
      "avatars": [
        8,
        3
      ],
      "text": "Sarah Silva, You"
    },
    "messages": [
      {
        "from": "Sarah Silva",
        "avatar": 8,
        "email": "sarah.silva@heritage.com",
        "to": "to me",
        "date": "Mon, Oct 26, 1:15 PM",
        "short": "Yesterday",
        "body": "Hello Jane,\n\nOur accounts team can't release payment for INV-00010 without a purchase order number on the invoice. Could you reissue it with PO-4471? The PO is attached.\n\nThanks,\nSarah",
        "attachments": [
          {
            "name": "PO-4471.pdf",
            "meta": "PDF · 96 KB"
          }
        ]
      }
    ]
  },
  {
    "id": "EM-010",
    "folder": "inbox",
    "group": "Yesterday",
    "listName": "Hana Haddad",
    "avatar": 25,
    "time": "Yesterday",
    "subject": "Renewal paperwork with our redlines",
    "preview": "Thanks Jane. Our legal team made two small changes to the liability section; the redlined copy is attached. If those are fine we can sign this week.",
    "count": 2,
    "attachment": true,
    "companyChip": {
      "name": "Stratosphere Innovations",
      "mesh": 6
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Stratosphere Innovations",
      "href": "/customers/16",
      "mesh": 6
    },
    "people": {
      "avatars": [
        25,
        3
      ],
      "text": "Hana Haddad, You"
    },
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Hana Haddad",
        "date": "Sun, Oct 25, 2:20 PM",
        "short": "Sun",
        "body": "Hi Hana,\n\nAttached is the renewal for your Scale plan (CT-1021), which ends on November 1. Nothing changes except the new support hours.\n\nJane"
      },
      {
        "from": "Hana Haddad",
        "avatar": 25,
        "email": "hana.haddad@summit.com",
        "to": "to me",
        "date": "Mon, Oct 26, 10:05 AM",
        "short": "Yesterday",
        "body": "Thanks Jane. Our legal team made two small changes to the liability section; the redlined copy is attached. If those are fine we can sign this week.\n\nHana",
        "attachments": [
          {
            "name": "Stratosphere-renewal-redlines.docx",
            "meta": "DOCX · 64 KB"
          }
        ],
        "quote": "On Sun, Oct 25, Jane Moore wrote:\nHi Hana,\nAttached is the renewal for your Scale plan (CT-1021), which ends on November 1. Nothing changes except the new support hours.\nJane"
      }
    ]
  },
  {
    "id": "EM-015",
    "folder": "inbox",
    "group": "This week",
    "listName": "Oliver Tanaka",
    "avatar": 7,
    "time": "Sun",
    "subject": "Questions about the workflow automation add-on",
    "preview": "We're looking at the add-on (CT-1024). Two questions: does it include Slack notifications, and can we try it for a month before committing?",
    "companyChip": {
      "name": "ByteWave Technologies",
      "mesh": 4
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "ByteWave Technologies",
      "href": "/customers/17",
      "mesh": 4
    },
    "people": {
      "avatars": [
        7,
        3
      ],
      "text": "Oliver Tanaka, You"
    },
    "messages": [
      {
        "from": "Oliver Tanaka",
        "avatar": 7,
        "email": "oliver.tanaka@heritage.com",
        "to": "to me",
        "date": "Sun, Oct 25, 4:10 PM",
        "short": "Sun",
        "body": "Hi Jane,\n\nWe're looking at the add-on (CT-1024). Two questions: does it include Slack notifications, and can we try it for a month before committing?\n\nOliver"
      }
    ]
  },
  {
    "id": "EM-024",
    "folder": "inbox",
    "group": "This week",
    "listName": "Priya Silva",
    "avatar": 11,
    "time": "Sun",
    "subject": "INV-00072 approved for payment",
    "preview": "Quick note that INV-00072 ($24,360) is approved and will be paid before the 31st.",
    "companyChip": {
      "name": "Luminary Systems",
      "mesh": 5
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Luminary Systems",
      "href": "/customers/18",
      "mesh": 5
    },
    "people": {
      "avatars": [
        11,
        3
      ],
      "text": "Priya Silva, You"
    },
    "messages": [
      {
        "from": "Priya Silva",
        "avatar": 11,
        "email": "priya.silva@summit.com",
        "to": "to me",
        "date": "Sun, Oct 25, 11:15 AM",
        "short": "Sun",
        "body": "Hi Jane, quick note that INV-00072 ($24,360) is approved and will be paid before the 31st.\n\nPriya"
      }
    ]
  },
  {
    "id": "EM-023",
    "folder": "inbox",
    "group": "This week",
    "listName": "John Harry",
    "avatar": 12,
    "time": "Sat",
    "subject": "Premium support add-on",
    "preview": "Premium support gives you a named engineer and a one-hour response time, around the clock. The contract (CT-1019) is ready; once it's signed it starts the same day.",
    "count": 2,
    "companyChip": {
      "name": "Catalyst Cybernetics",
      "mesh": 3
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Catalyst Cybernetics",
      "href": "/customers/14",
      "mesh": 3
    },
    "people": {
      "avatars": [
        12,
        3
      ],
      "text": "John Harry, You"
    },
    "messages": [
      {
        "from": "John Harry",
        "avatar": 12,
        "email": "john.harry@summit.com",
        "to": "to me",
        "date": "Sat, Oct 24, 1:05 PM",
        "short": "Sat",
        "body": "Hi Jane,\n\nWe've had two outages on our side this month and would like faster answers from your team. What does the premium support add-on include, and how quickly can it start?"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to John Harry",
        "date": "Sat, Oct 24, 3:45 PM",
        "short": "Sat",
        "body": "Hi John, premium support gives you a named engineer and a one-hour response time, around the clock. The contract (CT-1019) is ready; once it's signed it starts the same day.\n\nJane",
        "quote": "On Sat, Oct 24, John Harry wrote:\nHi Jane,\nWe've had two outages on our side this month and would like faster answers from your team. What does the premium support add-on include, and how quickly can it start?"
      }
    ]
  },
  {
    "id": "EM-011",
    "folder": "inbox",
    "group": "This week",
    "listName": "Amara Brennan",
    "avatar": 15,
    "time": "Sat",
    "subject": "Budget approval for the renewal",
    "preview": "Happy to, Amara. I'll put together a one-page usage summary by Thursday.",
    "count": 2,
    "companyChip": {
      "name": "Cortex Technologies",
      "mesh": 1
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "Cortex Technologies",
      "href": "/customers/9",
      "mesh": 1
    },
    "people": {
      "avatars": [
        15,
        3
      ],
      "text": "Amara Brennan, You"
    },
    "messages": [
      {
        "from": "Amara Brennan",
        "avatar": 15,
        "email": "amara.brennan@heritage.com",
        "to": "to me",
        "date": "Fri, Oct 23, 12:30 PM",
        "short": "Fri",
        "body": "Hello Jane,\n\nThe renewal for our Growth plan (ends December 1) is in this quarter's budget review. Could you send a short summary of what we used this year? It would help me get it approved.\n\nAmara"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Amara Brennan",
        "date": "Sat, Oct 24, 9:15 AM",
        "short": "Sat",
        "body": "Happy to, Amara. I'll put together a one-page usage summary by Thursday.\n\nJane",
        "quote": "On Fri, Oct 23, Amara Brennan wrote:\nHello Jane,\nThe renewal for our Growth plan (ends December 1) is in this quarter's budget review. Could you send a short summary of what we used this year? It would help me get it approved.\nAmara"
      }
    ]
  },
  {
    "id": "EM-006",
    "folder": "inbox",
    "group": "This week",
    "listName": "Tomás Lindqvist",
    "avatar": 5,
    "time": "Sat",
    "subject": "Our payment run has moved",
    "preview": "Heads-up that our payment run has moved from the 1st to the 15th of each month. INV-00016 will be paid on November 15, and we'd like future invoices to be due on the 15th as well.",
    "unread": true,
    "companyChip": {
      "name": "Apex Dynamics",
      "mesh": 5
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Apex Dynamics",
      "href": "/customers/6",
      "mesh": 5
    },
    "people": {
      "avatars": [
        5,
        3
      ],
      "text": "Tomás Lindqvist, You"
    },
    "messages": [
      {
        "from": "Tomás Lindqvist",
        "avatar": 5,
        "email": "tomas.lindqvist@summit.com",
        "to": "to me",
        "date": "Sat, Oct 24, 8:45 AM",
        "short": "Sat",
        "body": "Hi Jane,\n\nHeads-up that our payment run has moved from the 1st to the 15th of each month. INV-00016 will be paid on November 15, and we'd like future invoices to be due on the 15th as well.\n\nBest,\nTomás"
      }
    ]
  },
  {
    "id": "EM-017",
    "folder": "inbox",
    "group": "This week",
    "listName": "Oliver Whitfield",
    "avatar": 25,
    "time": "Fri",
    "subject": "Pricing for 40 more seats",
    "preview": "At 40 more seats you'd move into our next volume tier, which brings the per-seat price down by about 12%. Let's go through the exact numbers at Thursday's pricing call.",
    "count": 2,
    "starred": true,
    "companyChip": {
      "name": "Dynamo Systems",
      "mesh": 5
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Dynamo Systems",
      "href": "/customers/24",
      "mesh": 5
    },
    "people": {
      "avatars": [
        25,
        3
      ],
      "text": "Oliver Whitfield, You"
    },
    "messages": [
      {
        "from": "Oliver Whitfield",
        "avatar": 25,
        "email": "oliver.whitfield@summit.com",
        "to": "to me",
        "date": "Thu, Oct 22, 11:25 AM",
        "short": "Thu",
        "body": "Hi Jane,\n\nWe're adding a second team in January, about 40 people. What would that do to our Enterprise pricing? A rough number is fine for now.\n\nOliver"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Oliver Whitfield",
        "date": "Fri, Oct 23, 10:00 AM",
        "short": "Fri",
        "body": "Hi Oliver, at 40 more seats you'd move into our next volume tier, which brings the per-seat price down by about 12%. Let's go through the exact numbers at Thursday's pricing call.\n\nJane",
        "quote": "On Thu, Oct 22, Oliver Whitfield wrote:\nHi Jane,\nWe're adding a second team in January, about 40 people. What would that do to our Enterprise pricing? A rough number is fine for now.\nOliver"
      }
    ]
  },
  {
    "id": "EM-025",
    "folder": "inbox",
    "group": "This week",
    "listName": "Veronica Han",
    "avatar": 8,
    "time": "Fri",
    "subject": "Weekly pipeline: renewals at risk",
    "preview": "On it. I'll check the double payment on INV-00112 today.",
    "count": 2,
    "people": {
      "avatars": [
        8,
        3
      ],
      "text": "Veronica Han, You"
    },
    "messages": [
      {
        "from": "Veronica Han",
        "avatar": 8,
        "email": "veronica@locally.inc",
        "to": "to me",
        "date": "Fri, Oct 23, 8:30 AM",
        "short": "Fri",
        "body": "Morning Jane,\n\nThree renewals in November need attention: Matrix Networks (open invoice), Stratosphere Innovations (legal redlines) and Vanguard Digital (no reply yet). Can you take Matrix?\n\nVeronica"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Veronica Han",
        "date": "Fri, Oct 23, 9:10 AM",
        "short": "Fri",
        "body": "On it. I'll check the double payment on INV-00112 today.",
        "quote": "On Fri, Oct 23, Veronica Han wrote:\nMorning Jane,\nThree renewals in November need attention: Matrix Networks (open invoice), Stratosphere Innovations (legal redlines) and Vanguard Digital (no reply yet). Can you take Matrix?\nVeronica"
      }
    ]
  },
  {
    "id": "EM-022",
    "folder": "inbox",
    "group": "This week",
    "listName": "Sarah Silva",
    "avatar": 8,
    "time": "Thu",
    "subject": "Security questionnaire",
    "preview": "Completed questionnaire attached, along with our latest penetration test summary.",
    "count": 2,
    "attachment": true,
    "companyChip": {
      "name": "Alpine Secure",
      "mesh": 5
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Alpine Secure",
      "href": "/customers/30",
      "mesh": 5
    },
    "people": {
      "avatars": [
        8,
        3
      ],
      "text": "Sarah Silva, You"
    },
    "messages": [
      {
        "from": "Sarah Silva",
        "avatar": 8,
        "email": "sarah.silva@summit.com",
        "to": "to me",
        "date": "Fri, Oct 16, 9:40 AM",
        "short": "Oct 16",
        "body": "Hello Jane,\n\nAs part of our vendor review, could you fill in the attached security questionnaire by the end of the month?\n\nSarah",
        "attachments": [
          {
            "name": "Vendor-security-questionnaire.xlsx",
            "meta": "XLSX · 188 KB"
          }
        ]
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Sarah Silva",
        "date": "Thu, Oct 22, 5:30 PM",
        "short": "Thu",
        "body": "Hi Sarah, completed questionnaire attached, along with our latest penetration test summary.\n\nJane",
        "attachments": [
          {
            "name": "Poneglyph-security-answers.xlsx",
            "meta": "XLSX · 204 KB"
          },
          {
            "name": "Pentest-summary-2026.pdf",
            "meta": "PDF · 310 KB"
          }
        ],
        "quote": "On Fri, Oct 16, Sarah Silva wrote:\nHello Jane,\nAs part of our vendor review, could you fill in the attached security questionnaire by the end of the month?\nSarah"
      }
    ]
  },
  {
    "id": "EM-027",
    "folder": "inbox",
    "group": "This week",
    "listName": "Dev Anand",
    "avatar": 29,
    "time": "Wed",
    "subject": "Demo request from Brightline Health",
    "preview": "We run a network of clinics and are evaluating CRMs for our partnerships team (about 15 people). Could we book a demo, and do you support single sign-on?",
    "people": {
      "avatars": [
        29,
        3
      ],
      "text": "Dev Anand, You"
    },
    "messages": [
      {
        "from": "Dev Anand",
        "avatar": 29,
        "email": "dev@brightline.health",
        "to": "to me",
        "date": "Wed, Oct 21, 1:40 PM",
        "short": "Wed",
        "body": "Hello,\n\nWe run a network of clinics and are evaluating CRMs for our partnerships team (about 15 people). Could we book a demo, and do you support single sign-on?\n\nDev Anand\nBrightline Health"
      }
    ]
  },
  {
    "id": "EM-021",
    "folder": "inbox",
    "group": "October",
    "listName": "Veronica Han",
    "avatar": 8,
    "time": "Oct 20",
    "subject": "Quarterly check-in",
    "preview": "Thursday at 11 it is. I'll bring someone who can show you the workflow that automates the export.",
    "count": 3,
    "companyChip": {
      "name": "Heritage Manufacturing",
      "mesh": 2
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "Heritage Manufacturing",
      "href": "/customers/1",
      "mesh": 2
    },
    "people": {
      "avatars": [
        8,
        3
      ],
      "text": "Veronica Han, You"
    },
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Veronica Han",
        "date": "Mon, Oct 19, 10:10 AM",
        "short": "Oct 19",
        "body": "Hi Veronica,\n\nIt's been three months since the Scale plan went live. Could we book 30 minutes to see how it's going and what you'd like to get out of the next quarter?\n\nJane"
      },
      {
        "from": "Veronica Han",
        "avatar": 8,
        "email": "veronica.han@heritage.com",
        "to": "to me",
        "date": "Tue, Oct 20, 2:55 PM",
        "short": "Oct 20",
        "body": "Hi Jane, good timing. The team loves the dashboards, but the weekly export to our ERP is still manual. Thursday at 11 works for me.",
        "quote": "On Mon, Oct 19, Jane Moore wrote:\nHi Veronica,\nIt's been three months since the Scale plan went live. Could we book 30 minutes to see how it's going and what you'd like to get out of the next quarter?\nJane"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Veronica Han",
        "date": "Tue, Oct 20, 3:20 PM",
        "short": "Oct 20",
        "body": "Thursday at 11 it is. I'll bring someone who can show you the workflow that automates the export.",
        "quote": "On Tue, Oct 20, Veronica Han wrote:\nHi Jane, good timing. The team loves the dashboards, but the weekly export to our ERP is still manual. Thursday at 11 works for me."
      }
    ]
  },
  {
    "id": "EM-008",
    "folder": "inbox",
    "group": "October",
    "listName": "John Harry",
    "avatar": 12,
    "time": "Oct 18",
    "subject": "Outstanding balance for EchoWare Solutions",
    "preview": "That works. I'll note it on the account. Thanks for being upfront, John.",
    "count": 3,
    "attachment": true,
    "companyChip": {
      "name": "EchoWare Solutions",
      "mesh": 2
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "EchoWare Solutions",
      "href": "/customers/19",
      "mesh": 2
    },
    "people": {
      "avatars": [
        12,
        21,
        3
      ],
      "text": "John Harry, James Karen Baker, You"
    },
    "replyAll": true,
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to John Harry",
        "date": "Thu, Oct 15, 11:00 AM",
        "short": "Oct 15",
        "body": "Hi John,\n\nWe now have two overdue invoices on your account: INV-00084 (July) and INV-00086 (August), $7,840 each. I've attached a statement. Could we set up a call to agree on a plan?\n\nJane",
        "attachments": [
          {
            "name": "Statement-EchoWare-Oct.pdf",
            "meta": "PDF · 128 KB"
          }
        ]
      },
      {
        "from": "John Harry",
        "avatar": 12,
        "email": "john.harry@heritage.com",
        "to": "to me",
        "date": "Sat, Oct 17, 4:40 PM",
        "short": "Oct 17",
        "body": "Hi Jane, it's been a tight quarter for us. Could we pay the July invoice now and the August one at the end of November?",
        "quote": "On Thu, Oct 15, Jane Moore wrote:\nHi John,\nWe now have two overdue invoices on your account: INV-00084 (July) and INV-00086 (August), $7,840 each. I've attached a statement. Could we set up a call to agree on a plan?\nJane"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to John Harry, cc James Karen Baker",
        "date": "Sun, Oct 18, 9:10 AM",
        "short": "Oct 18",
        "body": "That works. I'll note it on the account. Thanks for being upfront, John.",
        "quote": "On Sat, Oct 17, John Harry wrote:\nHi Jane, it's been a tight quarter for us. Could we pay the July invoice now and the August one at the end of November?"
      }
    ]
  },
  {
    "id": "EM-002",
    "folder": "sent",
    "group": "Today",
    "listName": "To John Harry",
    "avatar": 12,
    "time": "9:40 AM",
    "subject": "Agenda for tomorrow's contract extension meeting",
    "preview": "Here's the plan for tomorrow at 10:20 (Google Meet link in the invite):",
    "companyChip": {
      "name": "Pinnacle Software",
      "mesh": 6
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Pinnacle Software",
      "href": "/customers/10",
      "mesh": 6
    },
    "people": {
      "avatars": [
        12,
        17,
        3
      ],
      "text": "John Harry, Lily Sinh Katty, You"
    },
    "replyAll": true,
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to John Harry, cc Lily Sinh Katty",
        "date": "Tue, Oct 27, 9:40 AM",
        "short": "9:40 AM",
        "body": "Hi John,\n\nHere's the plan for tomorrow at 10:20 (Google Meet link in the invite):\n\n• The two extension options and what changes for your team\n• Seat count for 2027 (we've pencilled in 14)\n• A signing date that works for Marta\n\nRune will join to take notes, so we'll all get the same summary afterwards.\n\nJane"
      }
    ]
  },
  {
    "id": "EM-014",
    "folder": "sent",
    "group": "Yesterday",
    "listName": "To Lucas Kim",
    "avatar": 21,
    "time": "Yesterday",
    "subject": "QBR deck for this afternoon",
    "preview": "Attached is the deck for today's quarterly business review: usage trends, the goals we set in July and the open support tickets. See you at 2pm.",
    "attachment": true,
    "companyChip": {
      "name": "Quantum Innovations",
      "mesh": 1
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "Quantum Innovations",
      "href": "/customers/3",
      "mesh": 1
    },
    "people": {
      "avatars": [
        21,
        8,
        3
      ],
      "text": "Lucas Kim, Veronica Han, You"
    },
    "replyAll": true,
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Lucas Kim, cc Veronica Han",
        "date": "Mon, Oct 26, 5:45 PM",
        "short": "Yesterday",
        "body": "Hi Lucas,\n\nAttached is the deck for today's quarterly business review: usage trends, the goals we set in July and the open support tickets. See you at 2pm.\n\nJane",
        "attachments": [
          {
            "name": "Quantum-QBR-Q3.pptx",
            "meta": "PPTX · 2.4 MB"
          }
        ]
      }
    ]
  },
  {
    "id": "EM-007",
    "folder": "sent",
    "group": "This week",
    "listName": "To Lily Sinh Katty",
    "avatar": 17,
    "time": "Wed",
    "subject": "Friendly reminder: INV-00029",
    "preview": "Just a nudge that INV-00029 ($3,240) was due on August 31. If it's already on its way, please ignore this. Otherwise, the payment link is in the invoice email.",
    "companyChip": {
      "name": "Elevate Digital",
      "mesh": 4
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "Elevate Digital",
      "href": "/customers/11",
      "mesh": 4
    },
    "people": {
      "avatars": [
        17,
        3
      ],
      "text": "Lily Sinh Katty, You"
    },
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Lily Sinh Katty",
        "date": "Wed, Oct 21, 9:30 AM",
        "short": "Wed",
        "body": "Hi Lily,\n\nJust a nudge that INV-00029 ($3,240) was due on August 31. If it's already on its way, please ignore this. Otherwise, the payment link is in the invoice email.\n\nThanks,\nJane"
      }
    ]
  },
  {
    "id": "EM-019",
    "folder": "sent",
    "group": "October",
    "listName": "To Mei Novak",
    "avatar": 18,
    "time": "Oct 1",
    "subject": "Invoice INV-00117 for October",
    "preview": "Please find INV-00117 ($9,360) for your Scale plan attached, due October 31.",
    "attachment": true,
    "companyChip": {
      "name": "Polaris Cloud",
      "mesh": 3
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Qualified",
      "href": "/leads/LD-1024",
      "mesh": 6
    },
    "company": {
      "name": "Polaris Cloud",
      "href": "/customers/26",
      "mesh": 3
    },
    "people": {
      "avatars": [
        18,
        3
      ],
      "text": "Mei Novak, You"
    },
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Mei Novak",
        "date": "Thu, Oct 1, 8:00 AM",
        "short": "Oct 1",
        "body": "Hi Mei,\n\nPlease find INV-00117 ($9,360) for your Scale plan attached, due October 31.\n\nThanks,\nJane",
        "attachments": [
          {
            "name": "INV-00117.pdf",
            "meta": "PDF · 84 KB"
          }
        ]
      }
    ]
  },
  {
    "id": "EM-028",
    "folder": "drafts",
    "group": "Today",
    "listName": "Draft to John Harry",
    "avatar": 12,
    "time": "10:15 AM",
    "subject": "Pinnacle extension: proposed terms",
    "preview": "Following up on today's call, here are the terms we agreed on:",
    "companyChip": {
      "name": "Pinnacle Software",
      "mesh": 6
    },
    "draft": {
      "badge": "Draft · 10:15 AM",
      "to": "John Harry",
      "body": "Hi John and Marta,\n\nFollowing up on today's call, here are the terms we agreed on:\n\n• Growth plan, 24 months from August 1, 2027\n• 14 seats, prorated if you add more\n• 10% off the second year\n\nI'll send the contract for signature once you confirm.\n\nJane"
    }
  },
  {
    "id": "EM-030",
    "folder": "drafts",
    "group": "Today",
    "listName": "Draft to Tomás Lindqvist",
    "avatar": 5,
    "time": "9:55 AM",
    "subject": "Re: Your payment run",
    "preview": "Thanks for letting me know. I've noted November 15 for INV-00016 and asked our finance team to move your future due dates to the 15th.",
    "companyChip": {
      "name": "Apex Dynamics",
      "mesh": 5
    },
    "draft": {
      "badge": "Draft · 9:55 AM",
      "to": "Tomás Lindqvist",
      "body": "Hi Tomás,\n\nThanks for letting me know. I've noted November 15 for INV-00016 and asked our finance team to move your future due dates to the 15th.\n\nJane"
    }
  },
  {
    "id": "EM-029",
    "folder": "drafts",
    "group": "Yesterday",
    "listName": "Draft to John Harry",
    "avatar": 12,
    "time": "Yesterday",
    "subject": "Renewal proposal for Vanguard Digital",
    "preview": "Your Scale plan renews on November 1. I'd like to propose…",
    "companyChip": {
      "name": "Vanguard Digital",
      "mesh": 1
    },
    "draft": {
      "badge": "Draft · Yesterday",
      "to": "John Harry",
      "body": "Hi John,\n\nYour Scale plan renews on November 1. I'd like to propose…"
    }
  },
  {
    "id": "EM-031",
    "folder": "drafts",
    "group": "This week",
    "listName": "Draft to Lily Sinh Katty",
    "avatar": 17,
    "time": "Sun",
    "subject": "Follow-up from the board meeting",
    "preview": "Hope the board meeting went well. Any news on the renewal?",
    "companyChip": {
      "name": "Fjord Robotics",
      "mesh": 1
    },
    "draft": {
      "badge": "Draft · Sun",
      "to": "Lily Sinh Katty",
      "body": "Hi Lily,\n\nHope the board meeting went well. Any news on the renewal?"
    }
  },
  {
    "id": "EM-003",
    "folder": "archive",
    "group": "October",
    "listName": "Lily Sinh Katty",
    "avatar": 17,
    "time": "Oct 18",
    "subject": "Handover notes: Pinnacle Software",
    "preview": "Super helpful, thank you Lily. I'll loop you into the meeting.",
    "count": 2,
    "companyChip": {
      "name": "Pinnacle Software",
      "mesh": 6
    },
    "company": {
      "name": "Pinnacle Software",
      "href": "/customers/10",
      "mesh": 6
    },
    "people": {
      "avatars": [
        17,
        3
      ],
      "text": "Lily Sinh Katty, You"
    },
    "messages": [
      {
        "from": "Lily Sinh Katty",
        "avatar": 17,
        "email": "lily@locally.inc",
        "to": "to me",
        "date": "Sun, Oct 18, 5:10 PM",
        "short": "Oct 18",
        "body": "Jane, quick handover before you take the extension conversation:\n\n• They're on Starter (CT-1013) with 8 seats and use workflows daily.\n• John is the decision maker; Marta Kowalska handles legal.\n• Last QBR they asked about the Growth plan's automation limits.\n\nLily"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Lily Sinh Katty",
        "date": "Sun, Oct 18, 6:02 PM",
        "short": "Oct 18",
        "body": "Super helpful, thank you Lily. I'll loop you into the meeting.",
        "quote": "On Sun, Oct 18, Lily Sinh Katty wrote:\nJane, quick handover before you take the extension conversation:\n• They're on Starter (CT-1013) with 8 seats and use workflows daily.\n• John is the decision maker; Marta Kowalska handles legal.\n• Last QBR they asked about the Growth plan's automation limits."
      }
    ]
  },
  {
    "id": "EM-020",
    "folder": "archive",
    "group": "October",
    "listName": "To James Karen Baker",
    "avatar": 21,
    "time": "Oct 6",
    "subject": "Your account review",
    "preview": "Thanks for the time yesterday. As discussed, I've attached the account review with the usage numbers and the three things we'll improve this quarter.",
    "attachment": true,
    "companyChip": {
      "name": "Global Dynamics Corp",
      "mesh": 3
    },
    "company": {
      "name": "Global Dynamics Corp",
      "href": "/customers/0",
      "mesh": 3
    },
    "people": {
      "avatars": [
        21,
        3
      ],
      "text": "James Karen Baker, You"
    },
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to James Karen Baker",
        "date": "Tue, Oct 6, 10:30 AM",
        "short": "Oct 6",
        "body": "Hello,\n\nThanks for the time yesterday. As discussed, I've attached the account review with the usage numbers and the three things we'll improve this quarter.\n\nJane",
        "attachments": [
          {
            "name": "Global-Dynamics-account-review.pdf",
            "meta": "PDF · 356 KB"
          }
        ]
      }
    ]
  },
  {
    "id": "EM-012",
    "folder": "archive",
    "group": "September",
    "listName": "Lily Sinh Katty",
    "avatar": 17,
    "time": "Sep 19",
    "subject": "Renewal and the open invoice",
    "preview": "Thanks Jane, we'll pay it with the next run and get back to you on the renewal after our board meeting.",
    "count": 2,
    "companyChip": {
      "name": "Fjord Robotics",
      "mesh": 1
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "Fjord Robotics",
      "href": "/customers/27",
      "mesh": 1
    },
    "people": {
      "avatars": [
        17,
        3
      ],
      "text": "Lily Sinh Katty, You"
    },
    "messages": [
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Lily Sinh Katty",
        "date": "Thu, Sep 17, 10:30 AM",
        "short": "Sep 17",
        "body": "Hi Lily,\n\nYour Growth plan comes up for renewal on December 1. Before then, could you take a look at INV-00126 from August?\n\nJane"
      },
      {
        "from": "Lily Sinh Katty",
        "avatar": 17,
        "email": "lily.katty@heritage.com",
        "to": "to me",
        "date": "Sat, Sep 19, 3:00 PM",
        "short": "Sep 19",
        "body": "Thanks Jane, we'll pay it with the next run and get back to you on the renewal after our board meeting.",
        "quote": "On Thu, Sep 17, Jane Moore wrote:\nHi Lily,\nYour Growth plan comes up for renewal on December 1. Before then, could you take a look at INV-00126 from August?\nJane"
      }
    ]
  },
  {
    "id": "EM-018",
    "folder": "archive",
    "group": "August",
    "listName": "Priya Silva",
    "avatar": 11,
    "time": "Aug 19",
    "subject": "Thanks for a smooth onboarding",
    "preview": "That's lovely to hear, Priya. Thank you for being so organised!",
    "count": 2,
    "companyChip": {
      "name": "Synergy Tech",
      "mesh": 4
    },
    "lead": {
      "label": "Upsell lead",
      "status": "Proposal",
      "href": "/leads/LD-1025",
      "mesh": 4
    },
    "company": {
      "name": "Synergy Tech",
      "href": "/customers/5",
      "mesh": 4
    },
    "people": {
      "avatars": [
        11,
        3
      ],
      "text": "Priya Silva, You"
    },
    "messages": [
      {
        "from": "Priya Silva",
        "avatar": 11,
        "email": "priya.silva@heritage.com",
        "to": "to me",
        "date": "Tue, Aug 18, 2:00 PM",
        "short": "Aug 18",
        "body": "Jane, a quick note to say thank you. The import went through without a hitch and the team is already using the dashboards every morning.\n\nPriya"
      },
      {
        "from": "You",
        "avatar": 3,
        "email": "jane@locally.inc",
        "to": "to Priya Silva",
        "date": "Wed, Aug 19, 9:00 AM",
        "short": "Aug 19",
        "body": "That's lovely to hear, Priya. Thank you for being so organised!",
        "quote": "On Tue, Aug 18, Priya Silva wrote:\nJane, a quick note to say thank you. The import went through without a hitch and the team is already using the dashboards every morning.\nPriya"
      }
    ]
  }
];
