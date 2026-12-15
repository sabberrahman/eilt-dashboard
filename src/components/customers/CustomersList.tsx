"use client";

import Link from "next/link";
import { avatarBg } from "@/components/ui";
import type { CustomerRow } from "@/data/customers";
import { MESH } from "./tones";
import { GROWTH_TONE, TAG_TONE, growthTextCls } from "./cells";

export function RatingChip({ label }: { label: string }) {
  return <span className={`inline-flex h-4.25 items-center rounded-chip border px-1.5 text-micro leading-none ${GROWTH_TONE[label] ?? GROWTH_TONE.Normal}`}>{label}</span>;
}

const GROWTH_TITLE = {
  new: "No payments in the 6 months before, so nothing to compare",
  up: "Last 6 months vs the 6 before",
  down: "Last 6 months vs the 6 before",
} as const;

/** The "List View": one 56px row per customer with contact, owner and growth columns. */
export function CustomersList({ rows, onOpen }: { rows: CustomerRow[]; onOpen: (c: CustomerRow) => void }) {
  return (
    <div className="flex min-h-0 flex-1 animate-fade flex-col">
      <div role="region" aria-label="List View" className="min-h-0 flex-1 animate-fade overflow-y-auto">
        <div className="sticky top-0 z-10 flex h-9 items-center gap-3 border-b border-borderDark bg-appBg/90 px-4 text-caption text-textMuted backdrop-blur">
          <span className="grow">
            {rows.length} {rows.length === 1 ? "customer" : "customers"}
          </span>
          <span className="hidden w-[200px] lg:block">Primary contact</span>
          <span className="hidden w-[150px] md:block">Owner</span>
          <span className="w-[150px] text-right">Growth</span>
        </div>
        <ul className="flex flex-col">
          {rows.map((c) => (
            <li key={c.id} data-flip-id={c.id}>
              <div
                role="link"
                tabIndex={0}
                onClick={() => onOpen(c)}
                onKeyDown={(e) => e.key === "Enter" && onOpen(c)}
                className="crm-focus flex h-14 cursor-pointer items-center gap-3 border-b border-borderDark px-4 transition-colors hover:bg-panelBg"
              >
                <span className={`size-8 shrink-0 rounded-lg border border-borderDark ${MESH[c.mesh]}`} />
                <div className="flex min-w-0 grow flex-col gap-0.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-label leading-5 font-medium text-textPrimary">{c.name}</span>
                    <span className="hidden items-center gap-1 xl:flex">
                      {c.tags.slice(0, 2).map((t) => (
                        <span key={t} className={`inline-flex h-4.25 items-center rounded-chip border bg-panelBg px-1.5 text-micro leading-none ${TAG_TONE[t] ?? ""}`}>
                          {t}
                        </span>
                      ))}
                    </span>
                  </div>
                </div>
                <div className="hidden w-[200px] shrink-0 lg:block">
                  <Link
                    href={c.contact[3]}
                    title={c.contact[2]}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg"
                  >
                    <span className="size-3.5 shrink-0 rounded-full" style={avatarBg(c.contact[1])} />
                    <span className="truncate">{c.contact[0]}</span>
                  </Link>
                </div>
                <div className="hidden w-[150px] shrink-0 items-center gap-2 md:flex">
                  <span className="size-4 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(c.owner[1])} />
                  <span className="truncate text-label text-textSecondary">{c.owner[0]}</span>
                </div>
                <div className="flex w-[150px] shrink-0 items-center justify-end gap-2">
                  <span title={GROWTH_TITLE[c.growth.tone]} className={`text-label tabular-nums ${growthTextCls(c)}`}>
                    {c.growth.text}
                  </span>
                  <RatingChip label={c.growth.label} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
