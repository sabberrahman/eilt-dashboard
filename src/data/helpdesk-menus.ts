// Menu rows on the Helpdesk and Network record pages (sample workflows).
export type WorkflowItem = { icon: string; title: string; sub: string };
export type WorkflowMenu = { label: string; items: WorkflowItem[] };

export const TICKET_WORKFLOWS: WorkflowMenu = {
  label: "Run on this ticket",
  items: [
    { icon: "timer", title: "Escalate Enterprise tickets about to breach", sub: "Ticket is due soon or late" },
    { icon: "file-plus-corner", title: "Route billing tickets to Finance", sub: "Record created" },
  ],
};

export const PERSON_WORKFLOWS: WorkflowMenu = {
  label: "Run on this contact",
  items: [{ icon: "snowflake", title: "Warm up cold relationships", sub: "Relationship goes cold" }],
};
