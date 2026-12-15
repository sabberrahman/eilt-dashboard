"use client";

// Currency picker in the invoice customize panel, on the shared Select pieces.
import { Select as S } from "radix-ui";
import { ChevronDown } from "lucide-react";
import { SelectContent, SelectItem, SelectRoot } from "@/components/overlay/Select";

export const CURRENCIES: [string, string][] = [
  ["USD", "US dollar"],
  ["EUR", "Euro"],
  ["GBP", "British pound"],
  ["CAD", "Canadian dollar"],
  ["AUD", "Australian dollar"],
  ["NZD", "New Zealand dollar"],
  ["SGD", "Singapore dollar"],
  ["JPY", "Japanese yen"],
  ["CHF", "Swiss franc"],
  ["SEK", "Swedish krona"],
  ["INR", "Indian rupee"],
  ["BRL", "Brazilian real"],
];

function Value({ code }: { code: string }) {
  const name = CURRENCIES.find((c) => c[0] === code)?.[1];
  return (
    <>
      <span className="w-9 font-medium text-textPrimary tabular-nums">{code}</span>
      <span className="text-textMuted">{name}</span>
    </>
  );
}

export function CurrencySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <SelectRoot value={value} onValueChange={onChange}>
      <S.Trigger
        aria-label="Currency"
        className="flex h-9 w-full items-center justify-between gap-2 rounded-md border border-borderDark bg-transparent px-3 py-2 text-body whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-textMuted/30 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 *:data-[slot=select-value]:overflow-hidden"
      >
        <S.Value data-slot="select-value">
          <Value code={value} />
        </S.Value>
        <S.Icon asChild>
          <ChevronDown className="size-4 shrink-0 text-textMuted opacity-50" />
        </S.Icon>
      </S.Trigger>
      <SelectContent className="max-h-72" style={{ zIndex: 100 }}>
        {CURRENCIES.map(([code]) => (
          <SelectItem key={code} value={code}>
            <span className="flex items-center gap-2">
              <Value code={code} />
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </SelectRoot>
  );
}
