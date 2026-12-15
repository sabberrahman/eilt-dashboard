// Memory: past agent conversations, grouped by when they happened. Sample data from the reference.
import type { AgentName } from "@/components/marks/AgentMark";

export type Conversation = { id: string; agents: AgentName[]; title: string; summary: string; messages: number; time: string };
export type ConversationGroup = { label: string; items: Conversation[] };

export const MEMORY_AGENTS: AgentName[] = ["Rune", "Aether", "Syntax", "Theo", "Clara"];

export const MEMORY: ConversationGroup[] = [
  {
    label: "Today",
    items: [
      { id: "c1", agents: ["Rune"], title: "Generate a quarterly sales report for Acme Corp", summary: "I found 2 companies named Acme. Which one do you prefer?", messages: 6, time: "9:12 AM" },
      { id: "c2", agents: ["Rune", "Theo"], title: "Analyze customer feedback trends for Q2", summary: "Onboarding speed came up in 38% of comments, up from 22% in Q1.", messages: 9, time: "7:40 AM" },
    ],
  },
  {
    label: "Yesterday",
    items: [
      { id: "c3", agents: ["Rune", "Aether", "Syntax", "Theo", "Clara"], title: "Create follow up reminders for overdue invoices", summary: "Created 8 reminder tasks, one per overdue invoice, owned by each account owner.", messages: 12, time: "4:05 PM" },
      { id: "c4", agents: ["Rune", "Aether", "Clara"], title: "Identify top 5 leads from last month’s campaign", summary: "Top lead is Hyperion Labs: 4 visits to pricing and a demo request.", messages: 7, time: "11:20 AM" },
    ],
  },
  {
    label: "Previous 7 days",
    items: [
      { id: "c5", agents: ["Rune", "Clara"], title: "Prepare weekly sync agenda for the Design team", summary: "Agenda drafted: launch review, icon set handoff, Q4 hiring.", messages: 4, time: "Oct 24" },
      { id: "c6", agents: ["Rune"], title: "Summarise the CT-1021 renewal terms", summary: "Renews Nov 1 at $70,560 a year, auto-renew off, 5% escalation clause.", messages: 3, time: "Oct 23" },
      { id: "c7", agents: ["Rune"], title: "Draft a payment reminder for INV-00006", summary: "Here’s a friendly reminder you can send to Summit Software Systems.", messages: 5, time: "Oct 22" },
      { id: "c8", agents: ["Rune", "Theo"], title: "Which customers are most at risk of churning?", summary: "Three accounts stand out: low usage, overdue invoices and no renewal reply.", messages: 8, time: "Oct 21" },
    ],
  },
  {
    label: "Earlier this month",
    items: [
      { id: "c9", agents: ["Clara"], title: "Write release notes for the October update", summary: "Release notes ready: workflows, App Library and a faster ⌘K.", messages: 6, time: "Oct 14" },
      { id: "c10", agents: ["Rune", "Syntax"], title: "Compare Stripe payouts with September invoices", summary: "All 31 payouts match an invoice except two partial ACH transfers.", messages: 10, time: "Oct 9" },
      { id: "c11", agents: ["Rune", "Aether"], title: "Plan the kick-off call with Vanguard Digital", summary: "Proposed agenda, attendees and three questions to ask on the call.", messages: 5, time: "Oct 3" },
    ],
  },
  {
    label: "September 2026",
    items: [
      { id: "c12", agents: ["Rune", "Syntax"], title: "Forecast Q4 collections", summary: "Expect about $940K in Q4 if overdue invoices are collected by mid-November.", messages: 11, time: "Sep 28" },
      { id: "c13", agents: ["Aether"], title: "Clean up duplicate contacts at Fjord Robotics", summary: "Merged 4 duplicates and kept the most recent email for each person.", messages: 4, time: "Sep 19" },
      { id: "c14", agents: ["Clara", "Rune"], title: "Draft onboarding email sequence for new customers", summary: "Three emails over two weeks: welcome, first workflow, check-in.", messages: 7, time: "Sep 8" },
    ],
  },
  {
    label: "August 2026",
    items: [
      { id: "c15", agents: ["Rune"], title: "Why did August collections spike?", summary: "Five annual renewals were paid upfront in the same week.", messages: 3, time: "Aug 29" },
    ],
  },
];
