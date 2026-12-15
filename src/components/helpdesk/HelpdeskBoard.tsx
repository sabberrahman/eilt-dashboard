"use client";

// Board layout: a column per status (closed tickets sit under Solved), a card per ticket.
import { useRouter } from "next/navigation";
import type { Ticket } from "@/data/helpdesk-types";
import { cn } from "@/components/ui/cn";
import { TINT_TONES } from "@/components/ui/badge";
import { PriorityDot, STATUS_TONE, TargetText } from "./TicketParts";
import { AGENTS, AgentAvatar } from "./HelpdeskFilter";

const COLUMNS = ["New", "Open", "Pending", "On hold", "Solved"];
const column = (s: string) => (s === "Closed" ? "Solved" : s);

type Column = { name: string; head: React.ReactNode; items: Ticket[] };

export function HelpdeskBoard({ tickets, by = "status" }: { tickets: Ticket[]; by?: "status" | "assignee" }) {
  const router = useRouter();
  const columns: Column[] =
    by === "status"
      ? COLUMNS.map((s) => ({ name: s, head: <span className={cn("size-1.5 shrink-0 rounded-full", TINT_TONES[STATUS_TONE[s]].dot)} />, items: tickets.filter((t) => column(t.status) === s) }))
      : [AGENTS[AGENTS.length - 1], ...AGENTS.slice(0, -1)].map(([n, a]) => ({ name: n, head: <AgentAvatar n={a} name={n} />, items: tickets.filter((t) => (t.assignee ?? "Unassigned") === n) }));
  return (
    <div role="region" aria-label="Tickets board" className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 gap-4 overflow-auto px-5 pt-4 pb-6">
        {columns.map(({ name: s, head, items }) => {
          return (
            <section
              key={s}
              aria-label={`${s}, ${items.length} tickets`}
              className="flex h-fit min-h-[160px] w-[288px] shrink-0 flex-col gap-2.5 rounded-xl bg-panelBg p-2.5 transition-[box-shadow,background-color] duration-(--motion-base)"
            >
              <header className="flex items-center gap-2 px-1.5 py-1">
                {head}
                <span className="truncate text-label font-medium text-textPrimary">{s}</span>
                <span className="text-caption text-textMuted tabular-nums">{items.length}</span>
              </header>
              {items.length === 0 ? (
                <div className="flex min-h-16 flex-1 items-center justify-center rounded-lg border border-dashed border-borderDark text-caption text-textMuted">Drop here</div>
              ) : (
                items.map((t) => (
                  <div
                    key={t.id}
                    role="button"
                    tabIndex={0}
                    data-flip-id={t.id}
                    onClick={() => router.push(`/helpdesk/${t.id}`)}
                    onKeyDown={(e) => e.key === "Enter" && router.push(`/helpdesk/${t.id}`)}
                    className="crm-focus rounded-lg transition-opacity duration-(--motion-base) outline-none"
                  >
                    <div className="flex cursor-grab flex-col gap-2.5 rounded-lg border border-borderDark bg-card p-3.5 shadow-xs transition-[border-color,box-shadow,transform] duration-(--motion-base) hover:-translate-y-px hover:border-textMuted/40 hover:shadow-sm active:cursor-grabbing">
                      <span className="flex items-center gap-2 text-caption text-textMuted tabular-nums">
                        <PriorityDot priority={t.priority} />
                        {t.id}
                        <span className="ml-auto">{t.updated}</span>
                      </span>
                      <span className="line-clamp-2 text-label text-textPrimary">{t.subject}</span>
                      <span className="flex min-w-0 items-center gap-2 text-caption">
                        <span className={cn("size-4 shrink-0 rounded-chip", t.mesh ? `mesh-g${t.mesh}` : "bg-panelBg")} />
                        <span className="truncate text-label text-textPrimary">{t.customer}</span>
                      </span>
                      <span className="flex items-center justify-between gap-2">
                        <TargetText target={t.target} />
                        <AgentAvatar n={t.assignee ? t.assigneeAvatar : null} name={t.assignee ?? "Unassigned"} size={18} />
                      </span>
                    </div>
                  </div>
                ))
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

