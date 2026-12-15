"use client";

// Status, Priority, Queue and Assignee in the ticket side panel: pick a new value from a menu.
import { useState } from "react";
import { UserRound } from "lucide-react";
import { cn } from "@/components/ui/cn";
import type { AsideValue } from "@/data/helpdesk-types";
import { TINT_TONES } from "@/components/ui/badge";
import { FieldMenu, type FieldOption } from "./FieldMenu";
import { PRIORITY_DOT, STATUS_TONE, avatarStyle } from "./TicketParts";

type FieldValue = Extract<AsideValue, { kind: "field" }>;

const dot = (cls: string) => <span className={cn("size-2 shrink-0 rounded-full", cls)} />;
const menuDot = (cls: string) => <span className={cn("size-2 rounded-full", cls)} />;
const av = (n: number | null) =>
  n ? (
    <span className="shrink-0 rounded-full" style={{ ...avatarStyle(n), width: 16, height: 16 }} />
  ) : (
    <span className="shrink-0 rounded-full border border-dashed border-textMuted/60" style={{ width: 16, height: 16 }} />
  );

const TEAM: [string, number | null][] = [
  ["Jane Moore", 26],
  ["Veronica Han", 17],
  ["John Harry", 12],
  ["Lily Sinh Katty", 19],
  ["Unassigned", null],
];

const OPTIONS: Record<string, FieldOption[]> = {
  Status: Object.keys(STATUS_TONE).map((s) => ({ value: s, label: s, icon: s === "Closed" ? undefined : menuDot(TINT_TONES[STATUS_TONE[s]].dot) })),
  Priority: Object.keys(PRIORITY_DOT).map((p) => ({ value: p, label: p, icon: menuDot(PRIORITY_DOT[p]) })),
  Queue: ["Support", "Billing", "Technical"].map((q) => ({ value: q, label: q })),
  Assignee: TEAM.map(([n, a]) => (a ? { value: n, label: n, icon: av(a) } : { value: n, label: n, icon: <UserRound />, separatorBefore: true })),
};

const WIDTH: Record<string, string> = { Status: "w-56", Priority: "w-48", Queue: "w-48", Assignee: "w-56" };

export function TicketField({ label, v, value: controlled, onChange }: { label: string; v: FieldValue; value?: string; onChange?: (v: string) => void }) {
  const [own, setOwn] = useState(v.text);
  const value = controlled ?? own;
  const setValue = onChange ?? setOwn;
  const opt = OPTIONS[label]?.find((o) => o.value === value);
  const display = (
    <>
      {v.dot && dot(label === "Status" ? TINT_TONES[STATUS_TONE[value] ?? "neutral"].dot : (PRIORITY_DOT[value] ?? v.dot))}
      {v.avatar !== undefined && av(value === v.text ? v.avatar ?? null : (TEAM.find(([n]) => n === value)?.[1] ?? null))}
      <span className={cn("truncate", value === "Unassigned" && "text-textMuted")}>{opt?.label ?? value}</span>
    </>
  );
  return <FieldMenu label={label} value={value} display={display} options={OPTIONS[label] ?? []} onChange={setValue} width={WIDTH[label]} />;
}
