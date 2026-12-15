// Settings › Billing: cards on file, invoice details and past bills.

export type Card = { id: string; brand: "Visa" | "Mastercard" | "Amex"; last4: string; expires: string };

/** Brand tiles: a coloured tile with the first letter (we never use their marks). */
export const BRAND_TILE: Record<Card["brand"], string> = {
  Visa: "#1434cb",
  Mastercard: "#252525",
  Amex: "#1f72cd",
};

export const CARDS: Card[] = [
  { id: "c1", brand: "Visa", last4: "0323", expires: "01/31" },
  { id: "c2", brand: "Mastercard", last4: "9686", expires: "09/30" },
  { id: "c3", brand: "Amex", last4: "1008", expires: "08/30" },
];

export const BILLING_EMAIL = "billing@locally.inc";
export const BILLING_ADDRESS = {
  line1: "548 Market St",
  city: "San Francisco",
  region: "CA",
  postcode: "94104",
  country: "United States",
};

export const BILLS: { id: string; date: string; amount: string }[] = [
  { id: "ACC-2026-10", date: "Oct 1, 2026", amount: "$1,440" },
  { id: "ACC-2025-10", date: "Oct 1, 2025", amount: "$1,152" },
  { id: "ACC-2024-10", date: "Oct 1, 2024", amount: "$720" },
];

export const NEXT_BILLING_DATE = "Oct 1, 2027";
