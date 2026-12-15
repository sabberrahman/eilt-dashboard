// Status pills used across Quotes and Contracts, on the shared tint tones.
import { TINT_TONES, type TintTone } from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";

/** Rounded status pill with a dot: Viewed ×2, Accepted, Draft. */
export function StatusPill({ tone, text, extra, title, className }: { tone: TintTone; text: string; extra?: string; title?: string; className?: string }) {
  const t = TINT_TONES[tone];
  return (
    <span
      title={title}
      className={cn("inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border px-2 text-caption whitespace-nowrap transition-colors duration-300", t.body, className)}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", t.dot)} />
      {text}
      {extra && <span className="tabular-nums opacity-70">{extra}</span>}
    </span>
  );
}

/** Small square-cornered status chip with a dot: Active, Expiring, Awaiting signature. */
export function StatusChip({ tone, text, dot = true }: { tone: TintTone; text: string; dot?: boolean }) {
  const t = TINT_TONES[tone];
  return (
    <span className={cn("inline-flex h-4.25 shrink-0 items-center gap-1 rounded-chip border px-1.5 text-micro leading-none whitespace-nowrap", t.body)}>
      {dot && <span className={cn("size-1.5 rounded-full", t.dot)} />}
      {text}
    </span>
  );
}

/** Same chip without the dot or shrink-0, as used in tables of invoices and signer cards. */
export function PlainChip({ tone, text }: { tone: TintTone; text: string }) {
  return <span className={cn("inline-flex h-4.25 items-center rounded-chip border px-1.5 text-micro leading-none", TINT_TONES[tone].body)}>{text}</span>;
}

export function toTone(t?: string): TintTone {
  if (!t || t === "muted") return "neutral";
  return (t in TINT_TONES ? t : "neutral") as TintTone;
}
