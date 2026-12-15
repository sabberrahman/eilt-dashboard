// Settings › Tags: customer tags with their colour and how many customers carry each.
import type { Colour } from "@/components/settings-b/tones";

export type CustomerTag = { id: string; name: string; colour: Colour; count: number; hidden?: boolean };

export const CUSTOMER_TAGS: CustomerTag[] = [
  { id: "b2b", name: "B2B", colour: "green", count: 25 },
  { id: "b2c", name: "B2C", colour: "blue", count: 25 },
  { id: "animation", name: "Animation", colour: "blue", count: 25 },
  { id: "education", name: "Education", colour: "red", count: 50 },
  { id: "enterprise", name: "Enterprise", colour: "orange", count: 25 },
  { id: "pre-seed", name: "Pre-seed", colour: "pink", count: 13 },
  { id: "seed", name: "Seed", colour: "pink", count: 12 },
];
