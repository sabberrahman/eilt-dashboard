// Settings › Plans: the three plans, per-seat prices and the comparison table.

export type PlanId = "free" | "pro" | "enterprise";
export type Cycle = "monthly" | "yearly";

export type Plan = {
  id: PlanId;
  name: string;
  blurb: string;
  /** $ per seat per month, by billing cycle. Undefined = "Custom". */
  price?: Record<Cycle, number>;
  features: string[];
  /** Free tier seat cap. */
  seatCap?: number;
};

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    blurb: "For trying Poneglyph with a small team",
    price: { monthly: 0, yearly: 0 },
    features: ["500 AI credits", "Up to 3 seats", "Customers and contracts", "1 workflow", "Community support"],
    seatCap: 3,
  },
  {
    id: "pro",
    name: "Pro",
    blurb: "For revenue teams that run on automation",
    price: { monthly: 29, yearly: 24 },
    features: ["20,000 AI credits", "Unlimited seats", "Finance and messages", "Unlimited workflows", "All agents and Model Fusion", "Audit log (90 days)"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    blurb: "For companies that need control and scale",
    features: ["Custom AI credits", "Everything in Pro", "SSO and SCIM", "Custom branding", "Unlimited audit log, dedicated support"],
  },
];

/** true = included, false = not included, string = the value. */
export const COMPARE: { feature: string; free: string | boolean; pro: string | boolean; enterprise: string | boolean }[] = [
  { feature: "Seats", free: "Up to 3", pro: "Unlimited", enterprise: "Unlimited" },
  { feature: "AI credits a month", free: "500", pro: "20,000", enterprise: "Custom" },
  { feature: "Workflows", free: "1", pro: "Unlimited", enterprise: "Unlimited" },
  { feature: "Finance & messages", free: false, pro: true, enterprise: true },
  { feature: "Model Fusion", free: false, pro: true, enterprise: true },
  { feature: "Audit log", free: false, pro: "90 days", enterprise: "Unlimited" },
  { feature: "SSO and custom branding", free: false, pro: false, enterprise: true },
];

/** Paid seats on the subscription. */
export const SEATS = 6;
