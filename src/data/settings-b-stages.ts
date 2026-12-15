// Settings › Contract stages: the fixed steps a contract moves through.
import type { Colour } from "@/components/settings-b/tones";

export type ContractStage = { id: string; name: string; colour: Colour; describe: string };

export const CONTRACT_STAGES: ContractStage[] = [
  { id: "draft", name: "Draft", colour: "gray", describe: "Being written, not sent yet" },
  { id: "awaiting", name: "Awaiting signature", colour: "blue", describe: "Sent to the signer" },
  { id: "active", name: "Active", colour: "green", describe: "Signed and running" },
  { id: "expiring", name: "Expiring", colour: "amber", describe: "Inside the renewal window" },
  { id: "ended", name: "Ended", colour: "gray", describe: "Finished or cancelled" },
];
