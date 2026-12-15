// Settings › Helpdesk: queues, reply and solve targets by plan, business hours, saved replies.
export const QUEUES = ["Support", "Billing", "Technical"];

export const FIRST_REPLY = ["1 business hour", "2 business hours", "4 business hours", "8 business hours", "24 business hours"];
export const SOLVED = ["4 business hours", "8 business hours", "16 business hours", "24 business hours", "40 business hours", "8 business days"];

export const TARGETS: { plan: string; reply: string; solved: string }[] = [
  { plan: "Starter", reply: "24 business hours", solved: "8 business days" },
  { plan: "Growth", reply: "8 business hours", solved: "40 business hours" },
  { plan: "Scale", reply: "4 business hours", solved: "24 business hours" },
  { plan: "Enterprise", reply: "1 business hour", solved: "8 business hours" },
  { plan: "Custom", reply: "1 business hour", solved: "8 business hours" },
];

const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;
export const OPENS = Array.from({ length: 20 }, (_, i) => hh(i));
export const CLOSES = Array.from({ length: 20 }, (_, i) => hh(i + 4));
export const HOURS = { opens: "09:00", closes: "18:00" };

export const DAYS: { day: string; on: boolean }[] = [
  { day: "Mon", on: true },
  { day: "Tue", on: true },
  { day: "Wed", on: true },
  { day: "Thu", on: true },
  { day: "Fri", on: true },
  { day: "Sat", on: false },
  { day: "Sun", on: false },
];

export type SavedReply = { id: string; title: string; body: string };

export const SAVED_REPLIES: SavedReply[] = [
  {
    id: "r1",
    title: "Looking into it",
    body: "Hi {first},\n\nThanks for reaching out. I'm looking into this now and will get back to you as soon as I know more.\n\nBest,\n{me}",
  },
  {
    id: "r2",
    title: "Password reset",
    body: 'Hi {first},\n\nYou can reset your password from the sign-in page with "Forgot password". The link is valid for 30 minutes. If the email doesn\'t arrive, check your spam folder or reply here and I\'ll send it again.\n\nBest,\n{me}',
  },
  {
    id: "r3",
    title: "Invoice copy",
    body: "Hi {first},\n\nI've attached a copy of the invoice. You can also download every invoice from Settings › Billing. Let me know if anything on it looks wrong.\n\nBest,\n{me}",
  },
  {
    id: "r4",
    title: "Checking it's solved",
    body: "Hi {first},\n\nThe fix is live on your workspace. Could you check it works for you? I'll close this ticket in a few days if we don't hear back.\n\nBest,\n{me}",
  },
];

export const SUPPORT_ADDRESS = "support@locally.inc";
