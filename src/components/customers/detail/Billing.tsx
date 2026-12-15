"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FilePenLine } from "lucide-react";
import { cn } from "@/components/ui";
import type { Chip, CustomerDetail } from "@/data/customers-detail-types";
import { text, tint } from "../tones";

/** Payment brand tile: our own coloured letter tile in place of the brand's logo. */
const BRAND: Record<string, [string, string]> = {
  Visa: ["#1a1f71", "V"],
  Mastercard: ["#eb001b", "M"],
  Stripe: ["#635bff", "S"],
  PayPal: ["#003087", "P"],
  "Amazon Pay": ["#ff9900", "A"],
  "Apple Pay": ["#111111", "A"],
  Amex: ["#2e77bc", "A"],
  Wise: ["#163300", "W"],
  Revolut: ["#191c1f", "R"],
};

function BrandTile({ brand }: { brand: string | null }) {
  const [bg, l] = (brand && BRAND[brand]) || ["#71717a", (brand ?? "?")[0]];
  return (
    <span
      aria-label={brand ?? undefined}
      className="flex h-[18px] w-6 shrink-0 items-center justify-center rounded-[4px] text-[9px] leading-none font-semibold text-white shadow-[0_0_0_1px_rgb(0_0_0/0.06)] select-none dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]"
      style={{ background: bg }}
    >
      {l}
    </span>
  );
}

function StatusChip({ chip }: { chip: Chip | null }) {
  if (!chip) return null;
  return (
    <span
      className={cn(
        "inline-flex h-4.25 shrink-0 items-center rounded-chip border px-1.5 text-micro leading-none whitespace-nowrap",
        chip.tone === "muted" ? "border-borderDark bg-panelBg text-textMuted" : tint(chip.tone),
      )}
    >
      {chip.text}
    </span>
  );
}

const TH = "h-9 px-3 text-left text-caption font-normal text-textMuted";
const THR = "h-9 px-3 text-caption font-normal text-textMuted text-right";
const TD = "h-10 px-3 text-label text-textPrimary";

function BalanceByAge({ c }: { c: CustomerDetail }) {
  const b = c.billing;
  const [hover, setHover] = useState<number | null>(null);
  const total = b.segments.reduce((s, x) => s + x[0], 0);
  let acc = 0;
  const mids = b.segments.map(([w]) => {
    const m = acc + w / 2;
    acc += w;
    return (m / (total || 1)) * 100;
  });
  const seg = hover != null ? b.segments[hover] : null;
  const [segLabel, segValue] = seg?.[2]?.split(": ") ?? ["", ""];
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-borderDark bg-card p-3">
      <span className="text-label leading-5 text-textMuted">Balance by age</span>
      <div className="flex flex-col gap-3">
        <div className="relative">
          <div role="img" aria-label={b.ageLabel} className="flex h-3 w-full gap-0.5 overflow-hidden rounded-chip">
            {b.segments.length ? (
              b.segments.map(([w, age, label], i) => (
                <span
                  key={i}
                  tabIndex={0}
                  aria-label={label ?? undefined}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className={cn(
                    "h-full min-w-1 transition-opacity duration-(--motion-fast) outline-none first:rounded-l-chip last:rounded-r-chip",
                    hover != null && hover !== i && "opacity-40",
                  )}
                  style={{ width: `${w}%`, background: `var(--age-${age})` }}
                />
              ))
            ) : (
              <span className="h-full w-full rounded-chip bg-panelBg" />
            )}
          </div>
          <div
            role="tooltip"
            className={cn(
              "pointer-events-none absolute bottom-full z-10 mb-2 flex w-40 -translate-x-1/2 flex-col gap-0.5 rounded-lg border border-borderDark bg-appBg px-2.5 py-2 shadow-xl transition-opacity duration-(--motion-fast) ease-smooth",
              seg ? "opacity-100" : "opacity-0",
            )}
            style={{ left: `clamp(80px, ${hover != null ? mids[hover] : 0}%, 100% - 80px)` }}
          >
            {seg && (
              <>
                <span className="flex items-center gap-1.5 text-caption text-textMuted">
                  <span className="size-2 shrink-0 rounded-[2px]" style={{ background: `var(--age-${seg[1]})` }} />
                  {segLabel}
                </span>
                <span className="text-label font-medium text-textPrimary tabular-nums">{segValue}</span>
              </>
            )}
          </div>
        </div>
        <ul aria-label="Age buckets" className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-5">
          {b.buckets.map(([label, value], i) => {
            const on = hover == null || b.segments[hover]?.[1] === i + 1;
            return (
              <li key={label} className={cn("flex min-w-0 flex-col gap-0.5 transition-opacity duration-(--motion-fast)", !on && "opacity-40")}>
                <span className="flex items-center gap-1.5 text-caption text-textMuted">
                  <span className="size-2 shrink-0 rounded-[2px]" style={{ background: `var(--age-${i + 1})` }} />
                  <span className="truncate">{label}</span>
                </span>
                <span className="text-label text-textPrimary tabular-nums">{value}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function BillingTab({ c }: { c: CustomerDetail }) {
  const b = c.billing;
  return (
    <div className="flex animate-fade-in flex-col gap-5 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {b.metrics.map(([label, value, tone, cap]) => (
          <div key={label} className="flex min-w-0 flex-col gap-2 rounded-lg border border-borderDark bg-card p-3">
            <span className="truncate text-label leading-5 text-textMuted">{label}</span>
            <span className={cn("text-metric leading-8 tabular-nums", text(tone, "text-textPrimary"))}>{value}</span>
            <span className="truncate text-caption text-textMuted">{cap}</span>
          </div>
        ))}
      </div>
      <BalanceByAge c={c} />
      {b.invHead && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-row flex-wrap items-center gap-1">
            <h3 className="grow px-1 text-label leading-5 text-textPrimary">{b.invHead}</h3>
            {b.invLink && (
              <Link href={b.invLink} className="flex h-7 items-center gap-1.5 rounded-md px-2 text-caption text-textSecondary transition-colors hover:bg-panelBg">
                Open in Invoices
                <ArrowUpRight className="size-3.5 text-textMuted" />
              </Link>
            )}
          </div>
          <div className="overflow-x-auto rounded-lg border border-borderDark bg-card">
            <table className="w-full border-collapse" style={{ minWidth: 620 }}>
              <thead>
                <tr className="border-b border-borderDark">
                  <th className={TH}>Invoice</th>
                  <th className={TH}>Contract</th>
                  <th className={TH}>Issued</th>
                  <th className={TH}>Due</th>
                  <th className={THR}>Amount</th>
                  <th className={THR}>Status</th>
                </tr>
              </thead>
              <tbody>
                {b.invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-borderDark last:border-0">
                    <td className={cn(TD, "tabular-nums")}>
                      {inv.href ? (
                        <Link href={inv.href} className="hover:underline">
                          {inv.id}
                        </Link>
                      ) : (
                        inv.id
                      )}
                    </td>
                    <td className={TD}>
                      {inv.contract && typeof inv.contract === "object" ? (
                        <Link
                          href={inv.contract.href ?? "#"}
                          title={inv.contract.title ?? undefined}
                          className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg"
                        >
                          <FilePenLine className="size-3.5 shrink-0 text-textMuted" />
                          <span className="truncate">{inv.contract.id}</span>
                        </Link>
                      ) : (
                        inv.contract
                      )}
                    </td>
                    <td className={cn(TD, "tabular-nums")}>{inv.issued}</td>
                    <td className={cn(TD, "tabular-nums")}>
                      {inv.due}
                      {inv.late && <span className="ml-1.5 text-caption text-textMuted">{inv.late}</span>}
                    </td>
                    <td className={cn(TD, "text-right tabular-nums")}>{inv.amount}</td>
                    <td className={cn(TD, "text-right")}>
                      <StatusChip chip={inv.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {b.txHead && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-row flex-wrap items-center gap-1">
            <h3 className="grow px-1 text-label leading-5 text-textPrimary">{b.txHead}</h3>
          </div>
          <div className="overflow-x-auto rounded-lg border border-borderDark bg-card">
            <table className="w-full border-collapse" style={{ minWidth: 620 }}>
              <thead>
                <tr className="border-b border-borderDark">
                  <th className={TH}>Transaction</th>
                  <th className={TH}>Date</th>
                  <th className={TH}>Invoice</th>
                  <th className={TH}>Method</th>
                  <th className={THR}>Amount</th>
                  <th className={THR}>Status</th>
                </tr>
              </thead>
              <tbody>
                {b.tx.map((t) => (
                  <tr key={t.id} className="border-b border-borderDark last:border-0">
                    <td className={cn(TD, "tabular-nums")}>{t.id}</td>
                    <td className={cn(TD, "tabular-nums")}>{t.date}</td>
                    <td className={cn(TD, "tabular-nums")}>{t.invoice}</td>
                    <td className={TD}>
                      <span className="flex items-center gap-2" title={t.method.title ?? undefined}>
                        <BrandTile brand={t.method.brand} />
                        <span className="truncate tabular-nums">{t.method.text}</span>
                      </span>
                    </td>
                    <td className={cn(TD, "text-right tabular-nums")}>{t.amount}</td>
                    <td className={cn(TD, "text-right")}>
                      <StatusChip chip={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
