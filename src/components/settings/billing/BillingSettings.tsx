"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, CreditCard, FileText, MoreHorizontal, Star, Trash2 } from "lucide-react";
import { SettingRow, SettingsScreen, SettingsSection } from "@/components/settings";
import { Button, cn, Input, Switch, Textarea } from "@/components/ui";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/overlay";
import { BILLING_ADDRESS, BILLING_EMAIL, BILLS, BRAND_TILE, CARDS, NEXT_BILLING_DATE, type Card } from "@/data/settings-a-billing";
import { PLANS, SEATS } from "@/data/settings-a-plans";
import { notify } from "../plans/notify";
import { useSubscription } from "../plans/store";

const quiet = "h-control rounded-md px-2.5 text-label text-textSecondary hover:bg-panelBg";
const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Card brand: a coloured tile with the first letter. */
function BrandTile({ brand, small, className }: { brand: Card["brand"]; small?: boolean; className?: string }) {
  return (
    <span
      aria-label={brand}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[4px] font-medium text-white shadow-[0_0_0_1px_rgb(0_0_0/0.06)] select-none dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
        small ? "h-[18px] w-6 text-[9px]" : "h-6 w-8 text-micro",
        className,
      )}
      style={{ background: BRAND_TILE[brand] }}
    >
      {brand[0]}
    </span>
  );
}

function guessBrand(num: string): Card["brand"] {
  if (/^3[47]/.test(num)) return "Amex";
  if (/^(5[1-5]|2[2-7])/.test(num)) return "Mastercard";
  return "Visa";
}

function NewCard({ onAdd, onCancel }: { onAdd: (c: Card) => void; onCancel: () => void }) {
  const [num, setNum] = useState("");
  const [exp, setExp] = useState("");
  const digits = num.replace(/\D/g, "");
  const ok = digits.length >= 12 && /^\d{2}\/\d{2}$/.test(exp);
  return (
    <form
      className="flex flex-col gap-3 px-4 py-3.5 md:px-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onAdd({ id: `c${Date.now()}`, brand: guessBrand(digits), last4: digits.slice(-4), expires: exp });
      }}
    >
      <span className="flex items-center gap-2 text-body text-textPrimary">
        <CreditCard className="size-4 text-textMuted" />
        New card
      </span>
      <div className="flex flex-wrap gap-2">
        <div className="relative w-full sm:w-[260px]">
          <Input
            variant="settings"
            inputMode="numeric"
            placeholder="Card number"
            aria-label="Card number"
            value={num}
            onChange={(e) => setNum(e.target.value.replace(/[^\d ]/g, "").slice(0, 23))}
            className="pr-12 sm:w-full"
          />
          {digits.length >= 2 && (
            <span className="absolute top-1/2 right-2 -translate-y-1/2">
              <BrandTile brand={guessBrand(digits)} />
            </span>
          )}
        </div>
        <Input
          variant="settings"
          placeholder="MM/YY"
          aria-label="Expiry date"
          value={exp}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(0, 4);
            setExp(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
          }}
          className="w-[100px] sm:w-[100px]"
        />
        <Button variant="primary" type="submit" className="h-control-lg" disabled={!ok}>
          Add card
        </Button>
        <button type="button" onClick={onCancel} className="h-control-lg rounded-md px-2.5 text-label text-textSecondary hover:bg-panelBg">
          Cancel
        </button>
      </div>
      <span className="flex flex-wrap items-center gap-1.5 text-caption text-textMuted">
        <span className="flex gap-1">
          {(["Visa", "Mastercard", "Amex"] as const).map((b) => (
            <BrandTile key={b} brand={b} small className={cn("transition-opacity", digits.length >= 2 && guessBrand(digits) !== b ? "opacity-30" : "opacity-100")} />
          ))}
        </span>
        Demo only: card numbers aren&apos;t stored or sent anywhere.
      </span>
    </form>
  );
}

export function BillingSettings() {
  const router = useRouter();
  const sub = useSubscription();
  const plan = PLANS.find((p) => p.id === sub.plan) ?? PLANS[1];
  const yearly = sub.cycle === "yearly";
  const seat = plan.price?.[sub.cycle] ?? 0;
  const monthlySeat = plan.price?.monthly ?? 0;
  const total = yearly ? seat * SEATS * 12 : seat * SEATS;
  const saving = (monthlySeat - (plan.price?.yearly ?? 0)) * SEATS * 12;

  const [cards, setCards] = useState(CARDS);
  const [defaultId, setDefaultId] = useState(CARDS[0].id);
  const [adding, setAdding] = useState(false);
  const [emails, setEmails] = useState(true);
  const [address, setAddress] = useState(
    `${BILLING_ADDRESS.line1}, ${BILLING_ADDRESS.city}, ${BILLING_ADDRESS.region} ${BILLING_ADDRESS.postcode}, ${BILLING_ADDRESS.country}`,
  );
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <SettingsScreen title="Billing">
      <SettingsSection title="Upcoming bill">
        <Link href="/settings/plans" className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-panelBg/60 md:px-5">
          <span className="flex flex-col gap-1">
            <span className="text-title font-medium text-textPrimary tabular-nums">{money(total)}</span>
            <span className="text-label text-textMuted">
              Next {sub.cycle} billing date: {NEXT_BILLING_DATE}
            </span>
          </span>
          <ChevronRight className="size-4 text-textMuted" />
        </Link>
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-5">
          <span className="text-label text-textSecondary">
            {yearly ? `Yearly billing saves you ${money(saving)} compared with paying monthly.` : `Switch to yearly billing to save ${money(saving)} a year.`}
          </span>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Current subscription"
        action={
          <Button variant="secondary" size="lg" onClick={() => router.push("/settings/plans")}>
            Explore plans
          </Button>
        }
      >
        <SettingRow
          id="subscription"
          lead={<span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand text-label font-medium text-brandFg">{plan.name[0]}</span>}
          title={plan.name}
          description={
            <>
              {yearly ? "Yearly" : "Monthly"} · {SEATS} seats · {yearly && <s className="text-textMuted">${monthlySeat}</s>} ${seat} / seat / mo
            </>
          }
        >
          <span className="text-label text-textSecondary tabular-nums">
            {money(total)} / {yearly ? "yr" : "mo"}
          </span>
          <Button variant="secondary" size="lg" onClick={() => router.push("/settings/plans")}>
            Change plan
          </Button>
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        title="Payment methods"
        action={
          !adding && (
            <Button variant="secondary" size="lg" onClick={() => setAdding(true)}>
              Add card
            </Button>
          )
        }
      >
        {cards.map((c) => (
          <SettingRow
            key={c.id}
            layout="inline"
            lead={<BrandTile brand={c.brand} />}
            title={
              <>
                {c.brand}
                <span className="tabular-nums">···· {c.last4}</span>
                {c.id === defaultId && <span className="rounded-md bg-violet-50 px-1.5 text-caption text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">Default</span>}
              </>
            }
          >
            <span className="text-label text-textMuted tabular-nums">Expires {c.expires}</span>
            {c.id === defaultId ? (
              <span className="size-control-lg" />
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger aria-label={`More for card ending ${c.last4}`} className="flex size-control-lg items-center justify-center rounded-md hover:bg-panelBg">
                  <MoreHorizontal className="size-4 text-textMuted" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem
                    icon={<Star />}
                    onSelect={() => {
                      setDefaultId(c.id);
                      notify("Default card updated");
                    }}
                  >
                    Make default
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    icon={<Trash2 />}
                    destructive
                    onSelect={() => {
                      setCards((cs) => cs.filter((x) => x.id !== c.id));
                      notify("Card removed");
                    }}
                  >
                    Remove
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </SettingRow>
        ))}
        {adding && (
          <NewCard
            onCancel={() => setAdding(false)}
            onAdd={(c) => {
              setCards((cs) => [...cs, c]);
              setAdding(false);
              notify("Card added");
            }}
          />
        )}
      </SettingsSection>

      <SettingsSection title="Invoice information">
        <SettingRow id="invoice-emails" layout="inline" title="Email me new invoices">
          <Switch label="Email me new invoices" checked={emails} onChange={setEmails} />
        </SettingRow>
        <SettingRow id="billing-email" title="Billing email">
          <Input variant="settings" type="email" aria-label="Billing email" defaultValue={BILLING_EMAIL} />
        </SettingRow>
        {editing === null ? (
          <SettingRow id="billing-address" title="Billing address" description={address}>
            <Button variant="secondary" size="lg" onClick={() => setEditing(address)}>
              Edit
            </Button>
          </SettingRow>
        ) : (
          <SettingRow id="billing-address" layout="stack" title="Billing address">
            <div className="flex w-full flex-col gap-2">
              <Textarea rows={2} aria-label="Billing address" value={editing} onChange={(e) => setEditing(e.target.value)} className="placeholder:text-textMuted" />
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  onClick={() => {
                    setAddress(editing.trim() || address);
                    setEditing(null);
                    notify("Billing address saved");
                  }}
                >
                  Save
                </Button>
                <button type="button" onClick={() => setEditing(null)} className={quiet}>
                  Cancel
                </button>
              </div>
            </div>
          </SettingRow>
        )}
        <SettingRow id="invoice-memo" title="Invoice memo" description="Added to every invoice, e.g. a PO number or VAT ID.">
          <Input variant="settings" aria-label="Invoice memo" placeholder="PO-2026-118" />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Billing history">
        {BILLS.map((b) => (
          <SettingRow
            key={b.id}
            layout="inline"
            lead={
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-borderDark bg-appBg">
                <FileText className="size-4 text-textMuted" />
              </span>
            }
            title={b.id}
            description={b.date}
          >
            <span className="text-label text-textSecondary tabular-nums">{b.amount}</span>
            <span className="rounded-md bg-emerald-50 px-1.5 text-caption text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">Paid</span>
            <Button variant="secondary" size="lg" onClick={() => notify(`${b.id} opened`)}>
              View
            </Button>
          </SettingRow>
        ))}
      </SettingsSection>
    </SettingsScreen>
  );
}
