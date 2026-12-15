"use client";

import Link from "next/link";
import { FilePenLine, LifeBuoy, Plus } from "lucide-react";
import { cn } from "@/components/ui";
import type { Chip, CustomerDetail, RecordCard } from "@/data/customers-detail-types";
import { dot, text, tint } from "../tones";
import { EmptyState, QuotesArt, TicketsArt } from "./Empty";

export function SectionHead({ title, sub, action, children }: { title: string; sub?: string | null; action?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-row flex-wrap items-center gap-1">
      <h3 className="grow px-1 text-label leading-5 text-textPrimary">
        {title}
        {sub && <span className="text-textMuted"> {sub}</span>}
      </h3>
      {children}
      {action && (
        <button type="button" className="flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2.5 pl-2 transition-colors hover:bg-panelBg">
          <Plus className="size-4 shrink-0 text-textMuted" />
          <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{action}</span>
        </button>
      )}
    </div>
  );
}

export function ChipTag({ chip }: { chip: Chip }) {
  if (chip.pill)
    return (
      <span
        title={chip.title ?? undefined}
        className={cn("ml-auto inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border px-2 text-caption whitespace-nowrap transition-colors duration-(--motion-base)", tint(chip.tone))}
      >
        <span className={cn("size-1.5 shrink-0 rounded-full", dot(chip.tone))} />
        {chip.text}
      </span>
    );
  return (
    <span className={cn("ml-auto inline-flex h-4.25 shrink-0 items-center gap-1 rounded-chip border px-1.5 text-micro leading-none whitespace-nowrap", tint(chip.tone))}>
      <span className={cn("size-1.5 rounded-full", dot(chip.tone))} />
      {chip.text}
    </span>
  );
}

function RecordCards({ items, label }: { items: RecordCard[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-col gap-2.5">
      {items.map((it) => (
        <li key={it.href}>
          <Link href={it.href} className="crm-focus flex flex-col gap-3 rounded-lg border border-borderDark bg-card p-3.5 transition-colors hover:bg-panelBg">
            <div className="flex min-w-0 items-center gap-2">
              <FilePenLine className="size-4 shrink-0 text-textMuted" />
              <span className="truncate text-label leading-5 font-medium text-textPrimary">{it.title}</span>
              {it.chip && <ChipTag chip={it.chip} />}
            </div>
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5">
              <span className="text-caption text-textMuted tabular-nums">{it.meta}</span>
              {it.amount && (
                <span className="text-label leading-5 text-textPrimary tabular-nums">
                  {it.amount}
                  {it.unit && <span className="text-caption text-textMuted"> {it.unit}</span>}
                </span>
              )}
            </div>
            {it.foot && (
              <div className="flex items-center justify-between gap-3 border-t border-borderDark pt-2.5">
                {it.foot.map(([t, tone], i) => (
                  <span key={i} className={cn("text-caption", i ? "whitespace-nowrap tabular-nums" : "", text(tone))}>
                    {t}
                  </span>
                ))}
              </div>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ContractsTab({ c }: { c: CustomerDetail }) {
  const k = c.contracts;
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <SectionHead title={k.head?.title ?? "0 contracts"} sub={k.head?.sub} action="New contract" />
      {k.items?.length ? <RecordCards items={k.items} label="Contracts" /> : null}
    </div>
  );
}

export function QuotesTab({ c }: { c: CustomerDetail }) {
  const k = c.quotes;
  if (!k.items?.length)
    return (
      <EmptyState
        art={<QuotesArt m={k.empty?.meshes ?? [c.mesh]} />}
        title={k.empty?.title ?? "No quotes yet"}
        text={k.empty?.text ?? ""}
        action={k.empty?.button ?? "New quote"}
      />
    );
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <SectionHead title={k.head?.title ?? ""} sub={k.head?.sub} action="New quote" />
      <RecordCards items={k.items} label="Quotes" />
    </div>
  );
}

export function TicketsTab({ c }: { c: CustomerDetail }) {
  const k = c.tickets;
  if (!k.items?.length)
    return (
      <EmptyState
        art={<TicketsArt m={k.empty?.meshes ?? []} />}
        title={k.empty?.title ?? "No tickets"}
        text={k.empty?.text ?? ""}
        action={k.empty?.button ?? "New ticket"}
      />
    );
  return (
    <div className="flex animate-fade-in flex-col gap-3.5 p-4">
      <SectionHead title={k.head?.title ?? ""} sub={k.head?.sub} action="New ticket" />
      <ul aria-label="Tickets" className="flex flex-col gap-2.5">
        {k.items.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              className={cn("crm-focus flex flex-col gap-2.5 rounded-lg border border-borderDark bg-card p-3.5 transition-colors hover:bg-panelBg", t.dim && "opacity-80")}
            >
              <div className="flex min-w-0 items-center gap-2">
                <LifeBuoy className="size-4 shrink-0 text-textMuted" />
                <span className="truncate text-label leading-5 font-medium text-textPrimary">{t.title}</span>
                <ChipTag chip={t.chip} />
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-textMuted tabular-nums">
                {t.meta.map((m, i) => {
                  if (m.kind === "prio")
                    return (
                      <span key={i} title={m.title} className="inline-flex shrink-0 items-center gap-1.5 text-caption">
                        <span className={cn("size-2 shrink-0 rounded-full transition-colors duration-(--motion-base)", dot(m.dot))} />
                        <span className="text-textSecondary">{m.text}</span>
                      </span>
                    );
                  if (m.kind === "sla")
                    return (
                      <span
                        key={i}
                        title={m.title}
                        className={cn("inline-flex shrink-0 items-center gap-1.5 text-caption whitespace-nowrap tabular-nums transition-colors duration-(--motion-base)", text(m.tone))}
                      >
                        {m.text}
                      </span>
                    );
                  if (m.kind === "age")
                    return (
                      <span key={i} className="ml-auto">
                        {m.text}
                      </span>
                    );
                  return <span key={i}>{m.text}</span>;
                })}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
