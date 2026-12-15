"use client";

// Kanban of contracts by status. Cards drag between columns to change status.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/entity";
import { cn } from "@/components/ui/cn";
import { CONTRACT_STAGES, type ContractRow } from "@/data/contracts";

const money = (n: number) => "$" + n.toLocaleString("en-US");

export function ContractsBoard({ rows, onMove }: { rows: ContractRow[]; onMove: (id: string, status: ContractRow["status"]) => void }) {
  const router = useRouter();
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);

  return (
    <div role="region" aria-label="Contracts board" className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center px-6">
        <span className="truncate text-caption text-textMuted">Drag a card to change its status</span>
      </div>
      <div className="flex min-h-0 flex-1 gap-5 overflow-auto px-6 pt-1 pb-6">
        {CONTRACT_STAGES.map((st) => {
          const cards = rows.filter((r) => r.status === st.status);
          const total = st.total && cards.length ? "$" + cards.reduce((a, c) => a + c.value, 0).toLocaleString("en-US") : st.total;
          return (
            <section
              key={st.status}
              aria-label={`${st.status}, ${cards.length} contracts`}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(st.status);
              }}
              onDragLeave={() => setOver((o) => (o === st.status ? null : o))}
              onDrop={() => {
                if (drag) onMove(drag, st.status);
                setDrag(null);
                setOver(null);
              }}
              className={cn(
                "flex h-fit min-h-[160px] w-[300px] shrink-0 flex-col gap-2.5 rounded-xl bg-panelBg p-2.5 transition-[box-shadow,background-color] duration-(--motion-base)",
                over === st.status && drag && "ring-2 ring-textMuted/30",
              )}
            >
              <header className="flex h-9 items-center gap-2 px-1.5">
                <span className={cn("size-1.5 shrink-0 rounded-full", st.dot)} />
                <span className="truncate text-label font-medium text-textPrimary">{st.status}</span>
                <span className="text-caption text-textMuted tabular-nums">{cards.length}</span>
                {cards.length > 0 && <span className="ml-auto text-caption text-textMuted tabular-nums">{total}</span>}
              </header>
              {cards.length === 0 ? (
                <div className="flex min-h-16 flex-1 items-center justify-center rounded-lg border border-dashed border-borderDark text-caption text-textMuted">Drop here</div>
              ) : (
                cards.map((c) => (
                  <div
                    key={c.id}
                    data-flip-id={c.id}
                    role="button"
                    tabIndex={0}
                    aria-roledescription="draggable contract card"
                    draggable
                    onDragStart={() => setDrag(c.id)}
                    onDragEnd={() => {
                      setDrag(null);
                      setOver(null);
                    }}
                    onClick={() => router.push(`/contracts/${c.id}`)}
                    onKeyDown={(e) => e.key === "Enter" && router.push(`/contracts/${c.id}`)}
                    className={cn("crm-focus rounded-lg transition-opacity outline-none", drag === c.id && "opacity-40")}
                  >
                    <div className="flex cursor-grab flex-col gap-3 rounded-lg border border-borderDark bg-card p-4 shadow-xs transition-[border-color,box-shadow] hover:border-textMuted/40 hover:shadow-sm active:cursor-grabbing">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="min-w-0 flex-1 truncate text-label font-medium text-textPrimary">{c.title}</span>
                        <span className="shrink-0 text-caption text-textMuted tabular-nums">{c.id}</span>
                      </div>
                      <span className="flex min-w-0 items-center gap-2">
                        <span className={`size-4 shrink-0 rounded-chip mesh-g${c.mesh}`} />
                        <span className="truncate text-caption text-textSecondary">{c.customer}</span>
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-caption text-textPrimary tabular-nums">
                          {money(c.value)} <span className="text-textMuted">/ yr</span>
                        </span>
                        <span className={cn("text-caption whitespace-nowrap tabular-nums", c.dueSoon ? "text-amber-700 dark:text-amber-400" : "text-textMuted")}>{c.due}</span>
                      </div>
                      <span className="flex min-w-0 items-center gap-1.5">
                        <Avatar n={c.ownerAv} className="bg-gradient-to-br" />
                        <span className="truncate text-caption text-textSecondary">{c.owner}</span>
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
