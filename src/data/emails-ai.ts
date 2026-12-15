// Rune's summaries, drafted replies and reply recipients for each thread (copied from the reference).
export type ThreadSummary = { intro: string; bullets: { who: string; text: string }[]; next: string | null };
export type Recipient = { name: string; email: string; avatar: number };

export const SUMMARIES: Record<string, ThreadSummary> = {
  "EM-001": {
    "intro": "4 emails with John Harry (Pinnacle Software).",
    "bullets": [
      {
        "who": "You:",
        "text": "Keep the Starter plan for 12 more months at today's price."
      },
      {
        "who": "John:",
        "text": "Option 2 looks closer to what we need, but our legal counsel Marta will want to see the 24-month terms before the meeting."
      },
      {
        "who": "You:",
        "text": "Seats can go up at any time and are prorated; they can come down once, at the 12-month mark."
      },
      {
        "who": "John:",
        "text": "We'll come to tomorrow's call ready to agree on 14 seats and a signing date."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-009": {
    "intro": "1 email with Veronica Han (Matrix Networks).",
    "bullets": [
      {
        "who": "Veronica:",
        "text": "We'd like to renew, but we need INV-00112 sorted first; I believe it was paid twice in August."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-013": {
    "intro": "2 emails with Oliver Okafor (NexGen Solutions).",
    "bullets": [
      {
        "who": "Oliver:",
        "text": "Is there anything I should prepare?"
      },
      {
        "who": "You:",
        "text": "Have an Okta admin on the call and the list of people who need access."
      }
    ],
    "next": "waiting on Oliver to reply."
  },
  "EM-026": {
    "intro": "1 email with Priya Raman.",
    "bullets": [
      {
        "who": "Priya:",
        "text": "We're a 60-person team at Northpeak Labs looking to replace our CRM in Q1."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-016": {
    "intro": "1 email with Mei Lindqvist (Hyperion Labs).",
    "bullets": [
      {
        "who": "Mei:",
        "text": "We're excited to get started."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-004": {
    "intro": "2 emails with John Harry (Summit Software Systems).",
    "bullets": [
      {
        "who": "You:",
        "text": "You can pay both from the link in the original invoices."
      },
      {
        "who": "John:",
        "text": "Our card expired and the payments bounced."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-005": {
    "intro": "1 email with Sarah Silva (Quantum Innovations).",
    "bullets": [
      {
        "who": "Sarah:",
        "text": "Could you reissue it with PO-4471?"
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-010": {
    "intro": "2 emails with Hana Haddad (Stratosphere Innovations).",
    "bullets": [
      {
        "who": "You:",
        "text": "Nothing changes except the new support hours."
      },
      {
        "who": "Hana:",
        "text": "Our legal team made two small changes to the liability section; the redlined copy is attached."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-015": {
    "intro": "1 email with Oliver Tanaka (ByteWave Technologies).",
    "bullets": [
      {
        "who": "Oliver:",
        "text": "Two questions: does it include Slack notifications, and can we try it for a month before committing?"
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-024": {
    "intro": "1 email with Priya Silva (Luminary Systems).",
    "bullets": [
      {
        "who": "Priya:",
        "text": "Hi Jane, quick note that INV-00072 ($24,360) is approved and will be paid before the 31st."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-023": {
    "intro": "2 emails with John Harry (Catalyst Cybernetics).",
    "bullets": [
      {
        "who": "John:",
        "text": "What does the premium support add-on include, and how quickly can it start?"
      },
      {
        "who": "You:",
        "text": "The contract (CT-1019) is ready; once it's signed it starts the same day."
      }
    ],
    "next": "waiting on John to reply."
  },
  "EM-011": {
    "intro": "2 emails with Amara Brennan (Cortex Technologies).",
    "bullets": [
      {
        "who": "Amara:",
        "text": "Could you send a short summary of what we used this year?"
      },
      {
        "who": "You:",
        "text": "I'll put together a one-page usage summary by Thursday."
      }
    ],
    "next": "waiting on Amara to reply."
  },
  "EM-006": {
    "intro": "1 email with Tomás Lindqvist (Apex Dynamics).",
    "bullets": [
      {
        "who": "Tomás:",
        "text": "INV-00016 will be paid on November 15, and we'd like future invoices to be due on the 15th as well."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-017": {
    "intro": "2 emails with Oliver Whitfield (Dynamo Systems).",
    "bullets": [
      {
        "who": "Oliver:",
        "text": "What would that do to our Enterprise pricing?"
      },
      {
        "who": "You:",
        "text": "Let's go through the exact numbers at Thursday's pricing call."
      }
    ],
    "next": "waiting on Oliver to reply."
  },
  "EM-025": {
    "intro": "2 emails with Veronica Han.",
    "bullets": [
      {
        "who": "Veronica:",
        "text": "Can you take Matrix?"
      },
      {
        "who": "You:",
        "text": "I'll check the double payment on INV-00112 today."
      }
    ],
    "next": "waiting on Veronica to reply."
  },
  "EM-022": {
    "intro": "2 emails with Sarah Silva (Alpine Secure).",
    "bullets": [
      {
        "who": "Sarah:",
        "text": "Hello Jane,"
      },
      {
        "who": "You:",
        "text": "Hi Sarah, completed questionnaire attached, along with our latest penetration test summary."
      }
    ],
    "next": "waiting on Sarah to reply."
  },
  "EM-027": {
    "intro": "1 email with Dev Anand.",
    "bullets": [
      {
        "who": "Dev:",
        "text": "Could we book a demo, and do you support single sign-on?"
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-021": {
    "intro": "3 emails with Veronica Han (Heritage Manufacturing).",
    "bullets": [
      {
        "who": "You:",
        "text": "Could we book 30 minutes to see how it's going and what you'd like to get out of the next quarter?"
      },
      {
        "who": "Veronica:",
        "text": "The team loves the dashboards, but the weekly export to our ERP is still manual."
      },
      {
        "who": "You:",
        "text": "Thursday at 11 it is."
      }
    ],
    "next": "waiting on Veronica to reply."
  },
  "EM-008": {
    "intro": "3 emails with John Harry (EchoWare Solutions).",
    "bullets": [
      {
        "who": "You:",
        "text": "I've attached a statement."
      },
      {
        "who": "John:",
        "text": "Could we pay the July invoice now and the August one at the end of November?"
      },
      {
        "who": "You:",
        "text": "I'll note it on the account."
      }
    ],
    "next": "waiting on John to reply."
  },
  "EM-002": {
    "intro": "1 email with John Harry (Pinnacle Software).",
    "bullets": [
      {
        "who": "You:",
        "text": "Here's the plan for tomorrow at 10:20 (Google Meet link in the invite):"
      }
    ],
    "next": "waiting on John to reply."
  },
  "EM-014": {
    "intro": "1 email with Lucas Kim (Quantum Innovations).",
    "bullets": [
      {
        "who": "You:",
        "text": "Attached is the deck for today's quarterly business review: usage trends, the goals we set in July and the open support tickets. See you at 2pm."
      }
    ],
    "next": "waiting on Lucas to reply."
  },
  "EM-007": {
    "intro": "1 email with Lily Sinh Katty (Elevate Digital).",
    "bullets": [
      {
        "who": "You:",
        "text": "If it's already on its way, please ignore this."
      }
    ],
    "next": "waiting on Lily to reply."
  },
  "EM-019": {
    "intro": "1 email with Mei Novak (Polaris Cloud).",
    "bullets": [
      {
        "who": "You:",
        "text": "Please find INV-00117 ($9,360) for your Scale plan attached, due October 31."
      }
    ],
    "next": "waiting on Mei to reply."
  },
  "EM-003": {
    "intro": "2 emails with Lily Sinh Katty (Pinnacle Software).",
    "bullets": [
      {
        "who": "Lily:",
        "text": "• John is the decision maker; Marta Kowalska handles legal."
      },
      {
        "who": "You:",
        "text": "Super helpful, thank you Lily."
      }
    ],
    "next": "waiting on Lily to reply."
  },
  "EM-020": {
    "intro": "1 email with James Karen Baker (Global Dynamics Corp).",
    "bullets": [
      {
        "who": "You:",
        "text": "As discussed, I've attached the account review with the usage numbers and the three things we'll improve this quarter."
      }
    ],
    "next": "waiting on James to reply."
  },
  "EM-012": {
    "intro": "2 emails with Lily Sinh Katty (Fjord Robotics).",
    "bullets": [
      {
        "who": "You:",
        "text": "Before then, could you take a look at INV-00126 from August?"
      },
      {
        "who": "Lily:",
        "text": "Thanks Jane, we'll pay it with the next run and get back to you on the renewal after our board meeting."
      }
    ],
    "next": "waiting on your reply."
  },
  "EM-018": {
    "intro": "2 emails with Priya Silva (Synergy Tech).",
    "bullets": [
      {
        "who": "Priya:",
        "text": "The import went through without a hitch and the team is already using the dashboards every morning."
      },
      {
        "who": "You:",
        "text": "That's lovely to hear, Priya."
      }
    ],
    "next": "waiting on Priya to reply."
  }
};

export const DRAFTS: Record<string, string> = {
  "EM-001": "Hi John,\n\nThank you, that's great news. I'll have the updated contract with 14 seats ready for tomorrow's call, so we can agree on a signing date there.\n\nBest,\nJane",
  "EM-009": "Hi Veronica,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-013": "Hi Oliver,\n\nThanks, that's really helpful. We'll set it up together on the call.\n\nBest,\nJane",
  "EM-026": "Hi Priya,\n\nThanks for reaching out. I'd be glad to show you around. Would Tuesday or Wednesday next week at 10am work for a 30-minute demo?\n\nBest,\nJane",
  "EM-016": "Hi Mei,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-004": "Hi John,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-005": "Hi Sarah,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-010": "Hi Hana,\n\nThanks for getting back to me. I'll review the changes with our team and send the updated renewal paperwork by Thursday.\n\nBest,\nJane",
  "EM-015": "Hi Oliver,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-024": "Hi Priya,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-023": "Hi John,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-011": "Hi Amara,\n\nThanks for getting back to me. I'll review the changes with our team and send the updated renewal paperwork by Thursday.\n\nBest,\nJane",
  "EM-006": "Hi Tomás,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-017": "Hi Oliver,\n\nThank you, that's great news. I'll have the updated contract with 14 seats ready for tomorrow's call, so we can agree on a signing date there.\n\nBest,\nJane",
  "EM-025": "Hi Veronica,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-022": "Hi Sarah,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-027": "Hi Dev,\n\nThanks for reaching out. I'd be glad to show you around. Would Tuesday or Wednesday next week at 10am work for a 30-minute demo?\n\nBest,\nJane",
  "EM-021": "Hi Veronica,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-008": "Hi John,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-002": "Hi John,\n\nThank you, that's great news. I'll have the updated contract with 14 seats ready for tomorrow's call, so we can agree on a signing date there.\n\nBest,\nJane",
  "EM-014": "Hi Lucas,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-007": "Hi Lily,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-019": "Hi Mei,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-003": "Hi Lily,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-020": "Hi James,\n\nThanks for your email. I'll look into this and get back to you by the end of the week.\n\nBest,\nJane",
  "EM-012": "Hi Lily,\n\nThanks for the update. I've noted it on your account, and I'll send a fresh copy of the invoice with the details you need today.\n\nBest,\nJane",
  "EM-018": "Hi Priya,\n\nThanks, that's really helpful. We'll set it up together on the call.\n\nBest,\nJane"
};

/** Who "Reply" goes to on each thread. */
export const REPLY_TO: Record<string, Recipient> = {
  "EM-001": {
    "name": "John Harry",
    "email": "john.harry@summit.com",
    "avatar": 12
  },
  "EM-009": {
    "name": "Veronica Han",
    "email": "veronica.han@heritage.com",
    "avatar": 8
  },
  "EM-013": {
    "name": "Oliver Okafor",
    "email": "oliver.okafor@summit.com",
    "avatar": 6
  },
  "EM-026": {
    "name": "Priya Raman",
    "email": "priya@northpeak.io",
    "avatar": 22
  },
  "EM-016": {
    "name": "Mei Lindqvist",
    "email": "mei.lindqvist@summit.com",
    "avatar": 11
  },
  "EM-004": {
    "name": "John Harry",
    "email": "john.harry@summit.com",
    "avatar": 12
  },
  "EM-005": {
    "name": "Sarah Silva",
    "email": "sarah.silva@heritage.com",
    "avatar": 8
  },
  "EM-010": {
    "name": "Hana Haddad",
    "email": "hana.haddad@summit.com",
    "avatar": 25
  },
  "EM-015": {
    "name": "Oliver Tanaka",
    "email": "oliver.tanaka@heritage.com",
    "avatar": 7
  },
  "EM-024": {
    "name": "Priya Silva",
    "email": "priya.silva@summit.com",
    "avatar": 11
  },
  "EM-023": {
    "name": "John Harry",
    "email": "john.harry@summit.com",
    "avatar": 12
  },
  "EM-011": {
    "name": "Amara Brennan",
    "email": "amara.brennan@heritage.com",
    "avatar": 15
  },
  "EM-006": {
    "name": "Tomás Lindqvist",
    "email": "tomas.lindqvist@summit.com",
    "avatar": 5
  },
  "EM-017": {
    "name": "Oliver Whitfield",
    "email": "oliver.whitfield@summit.com",
    "avatar": 25
  },
  "EM-025": {
    "name": "Veronica Han",
    "email": "veronica@locally.inc",
    "avatar": 8
  },
  "EM-022": {
    "name": "Sarah Silva",
    "email": "sarah.silva@summit.com",
    "avatar": 8
  },
  "EM-027": {
    "name": "Dev Anand",
    "email": "dev@brightline.health",
    "avatar": 29
  },
  "EM-021": {
    "name": "Veronica Han",
    "email": "veronica.han@heritage.com",
    "avatar": 8
  },
  "EM-008": {
    "name": "John Harry",
    "email": "john.harry@heritage.com",
    "avatar": 12
  },
  "EM-002": {
    "name": "John Harry",
    "email": "john.harry@summit.com",
    "avatar": 12
  },
  "EM-014": {
    "name": "Lucas Kim",
    "email": "lucas.kim@heritage.com",
    "avatar": 21
  },
  "EM-007": {
    "name": "Lily Sinh Katty",
    "email": "lily.katty@heritage.com",
    "avatar": 17
  },
  "EM-019": {
    "name": "Mei Novak",
    "email": "mei.novak@summit.com",
    "avatar": 18
  },
  "EM-003": {
    "name": "Lily Sinh Katty",
    "email": "lily@locally.inc",
    "avatar": 17
  },
  "EM-020": {
    "name": "James Karen Baker",
    "email": "james.baker@dynamicscorp.com",
    "avatar": 21
  },
  "EM-012": {
    "name": "Lily Sinh Katty",
    "email": "lily.katty@heritage.com",
    "avatar": 17
  },
  "EM-018": {
    "name": "Priya Silva",
    "email": "priya.silva@heritage.com",
    "avatar": 11
  }
};

/** Extra people "Reply all" adds. */
export const REPLY_ALL_EXTRA: Record<string, Recipient[]> = {
  "EM-001": [{ name: "Marta Kowalska", email: "marta.kowalska@summit.com", avatar: 9 }],
  "EM-008": [{ name: "James Karen Baker", email: "james.baker@dynamicscorp.com", avatar: 21 }],
  "EM-002": [{ name: "Lily Sinh Katty", email: "lily@locally.inc", avatar: 17 }],
  "EM-014": [{ name: "Veronica Han", email: "veronica@locally.inc", avatar: 8 }],
};

/** Address book for the To field. */
export const CONTACTS: Recipient[] = [
  { name: "John Harry", email: "john.harry@summit.com", avatar: 12 },
  { name: "John Harry", email: "john.harry@heritage.com", avatar: 12 },
  { name: "Jonas Novak", email: "jonas.novak@summit.com", avatar: 23 },
  { name: "Jonas Tanaka", email: "jonas.tanaka@summit.com", avatar: 21 },
  { name: "Jonas Silva", email: "jonas.silva@heritage.com", avatar: 18 },
  { name: "John Harry", email: "john@locally.inc", avatar: 12 },
  { name: "Veronica Han", email: "veronica.han@heritage.com", avatar: 8 },
  { name: "Oliver Okafor", email: "oliver.okafor@summit.com", avatar: 6 },
  { name: "Priya Raman", email: "priya@northpeak.io", avatar: 22 },
  { name: "Mei Lindqvist", email: "mei.lindqvist@summit.com", avatar: 11 },
  { name: "Sarah Silva", email: "sarah.silva@heritage.com", avatar: 8 },
  { name: "Hana Haddad", email: "hana.haddad@summit.com", avatar: 25 },
  { name: "Oliver Tanaka", email: "oliver.tanaka@heritage.com", avatar: 7 },
  { name: "Priya Silva", email: "priya.silva@summit.com", avatar: 11 },
  { name: "Amara Brennan", email: "amara.brennan@heritage.com", avatar: 15 },
  { name: "Tomás Lindqvist", email: "tomas.lindqvist@summit.com", avatar: 5 },
  { name: "Oliver Whitfield", email: "oliver.whitfield@summit.com", avatar: 25 },
  { name: "Veronica Han", email: "veronica@locally.inc", avatar: 8 },
  { name: "Sarah Silva", email: "sarah.silva@summit.com", avatar: 8 },
  { name: "Dev Anand", email: "dev@brightline.health", avatar: 29 },
  { name: "Lucas Kim", email: "lucas.kim@heritage.com", avatar: 21 },
  { name: "Lily Sinh Katty", email: "lily.katty@heritage.com", avatar: 17 },
  { name: "Mei Novak", email: "mei.novak@summit.com", avatar: 18 },
  { name: "Lily Sinh Katty", email: "lily@locally.inc", avatar: 17 },
  { name: "James Karen Baker", email: "james.baker@dynamicscorp.com", avatar: 21 },
  { name: "Priya Silva", email: "priya.silva@heritage.com", avatar: 11 },
  { name: "Marta Kowalska", email: "marta.kowalska@summit.com", avatar: 9 },
];

/** Templates in the compose window ("Follow-up after a call" copied from the reference; the others follow its shape). */
export const TEMPLATES: { name: string; subject: string; body: (first: string) => string }[] = [
  {
    name: "Follow-up after a call",
    subject: "Following up on our call",
    body: (f) => `Hi ${f},\n\nThanks for your time today. As promised, here's a quick recap and the next steps we agreed on:\n\n• \n• \n\nLet me know if I missed anything.\n\nBest,\nJane`,
  },
  {
    name: "Invoice reminder",
    subject: "Friendly reminder: your invoice",
    body: (f) => `Hi ${f},\n\nJust a friendly reminder that the invoice below is now due. You can pay it from the link in the original email.\n\nLet me know if you have any questions.\n\nBest,\nJane`,
  },
  {
    name: "Renewal check-in",
    subject: "Your renewal",
    body: (f) => `Hi ${f},\n\nYour plan renews soon, so I wanted to check in. Is there anything you'd like to change before then?\n\nHappy to set up a short call.\n\nBest,\nJane`,
  },
  {
    name: "Meeting recap",
    subject: "Recap of today's meeting",
    body: (f) => `Hi ${f},\n\nThanks for today. Here's what we covered:\n\n• \n• \n\nNext steps:\n\n• \n\nBest,\nJane`,
  },
];

/** What "Draft with AI" writes in a new email (copied from the reference). */
export function COMPOSE_AI(first: string) {
  return `Hi ${first},\n\nI hope all is well with the team. I wanted to follow up on our next steps and make sure you have everything you need from us.\n\nIf it helps, I can set up a short call this week to go through any open questions together.\n\nBest,\nJane`;
}
