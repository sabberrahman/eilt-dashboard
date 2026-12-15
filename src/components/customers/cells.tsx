// Cell renderers for the Customers table, list and board. Class strings follow the reference tree.
import { Link as LinkIcon } from "lucide-react";
import { avatarBg, cn } from "@/components/ui";
import type { CustomerRow } from "@/data/customers";
import { Flag } from "./Flag";

const MESH = ["", "mesh-g1", "mesh-g2", "mesh-g3", "mesh-g4", "mesh-g5", "mesh-g6"];
export const meshCls = (n: number) => MESH[n];

export const TAG_TONE: Record<string, string> = {
  B2B: "border-green-300 text-green-600 dark:border-green-500/40 dark:text-green-400",
  B2C: "border-blue-300 text-blue-600 dark:border-blue-500/40 dark:text-blue-400",
  Animation: "border-blue-300 text-blue-600 dark:border-blue-500/40 dark:text-blue-400",
  Education: "border-red-300 text-red-500 dark:border-red-500/40 dark:text-red-400",
  Enterprise: "border-orange-300 text-orange-500 dark:border-orange-500/40 dark:text-orange-400",
  "Pre-seed": "border-pink-300 text-pink-500 dark:border-pink-500/40 dark:text-pink-400",
  Seed: "border-pink-300 text-pink-500 dark:border-pink-500/40 dark:text-pink-400",
};

const PRESENCE_TONE: Record<string, string> = {
  LinkedIn: "border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-400/30 dark:bg-blue-500/10 dark:text-blue-300",
  Twitter: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-300",
  Facebook: "border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-400/30 dark:bg-indigo-500/10 dark:text-indigo-300",
  Instagram: "border-pink-200 bg-pink-50 text-pink-600 dark:border-pink-400/30 dark:bg-pink-500/10 dark:text-pink-300",
};

export const GROWTH_TONE: Record<string, string> = {
  Normal: "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-500/10 dark:border-blue-500/30 dark:text-blue-400",
  Good: "bg-green-50 border-green-200 text-green-600 dark:bg-green-500/10 dark:border-green-500/30 dark:text-green-400",
  Excellent: "bg-green-50 border-green-200 text-green-600 dark:bg-green-500/10 dark:border-green-500/30 dark:text-green-400",
  Bad: "bg-red-50 border-red-200 text-red-600 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-400",
  "Very Bad": "bg-red-50 border-red-200 text-red-600 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-400",
};

export function CompanyName({ c }: { c: CustomerRow }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className={cn("size-4 shrink-0 rounded-chip", meshCls(c.mesh))} />
      <span className="truncate text-label text-textPrimary">{c.name}</span>
    </div>
  );
}

export function LocationCell({ c }: { c: CustomerRow }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      {c.flag ? (
        <Flag country={c.flag} />
      ) : (
        <span aria-hidden className="text-label leading-none">
          🏳️
        </span>
      )}
      <span className="truncate text-label text-textPrimary">{c.location}</span>
    </div>
  );
}

export function Person({ p }: { p: [string, number] }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="size-4 shrink-0 rounded-full" style={avatarBg(p[1])} />
      <span className="truncate text-label text-textPrimary">{p[0]}</span>
    </div>
  );
}

export function WebsiteCell({ site }: { site: string }) {
  return (
    <a
      href={`https://${site}`}
      onClick={(e) => e.stopPropagation()}
      className="flex min-w-0 items-center gap-2.5 text-textMuted transition-colors hover:text-textPrimary"
    >
      <LinkIcon className="size-4 shrink-0" />
      <span className="truncate text-label">{site}</span>
    </a>
  );
}

export function TagChips({ tags }: { tags: string[] }) {
  return (
    <div className="flex items-center gap-1.5">
      {tags.map((t) => (
        <span key={t} className={cn("inline-flex h-4.25 items-center rounded-chip border bg-panelBg px-1.5 text-micro leading-none", TAG_TONE[t])}>
          {t}
        </span>
      ))}
    </div>
  );
}

export function Spark({ c, w = 52, hgt = 18, className = "shrink-0 overflow-visible" }: { c: CustomerRow; w?: number; hgt?: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${w} ${hgt}`} width={w} height={hgt} role="img" aria-label={c.growth.aria} className={className}>
      <path d={c.growth.spark} fill="none" className="stroke-textMuted/70" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={c.growth.dot[0]} cy={c.growth.dot[1]} r="2.5" fill="var(--series-1)" className="stroke-card" strokeWidth="1.5" />
    </svg>
  );
}

export function growthTextCls(c: CustomerRow) {
  return c.growth.tone === "new" ? "text-textSecondary" : c.growth.tone === "up" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400";
}

export function GrowthCell({ c }: { c: CustomerRow }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-2">
        <Spark c={c} />
        <span
          className={cn("text-label tabular-nums", growthTextCls(c))}
          title={c.growth.tone === "new" ? "No payments in the 6 months before, so nothing to compare" : "Last 6 months vs the 6 before"}
        >
          {c.growth.text}
        </span>
      </span>
      <span className={cn("inline-flex h-4.25 items-center rounded-chip border px-1.5 text-micro leading-none", GROWTH_TONE[c.growth.label])}>{c.growth.label}</span>
    </div>
  );
}

export function PresenceChips({ items }: { items: string[] }) {
  return (
    <div className="flex items-center gap-1.5">
      {items.map((t) => (
        <span key={t} className={cn("inline-flex h-5 items-center rounded-md border px-1.5 text-caption leading-none", PRESENCE_TONE[t])}>
          {t}
        </span>
      ))}
    </div>
  );
}

export function EmailCell({ email }: { email: string }) {
  return (
    <a
      href={`mailto:${email}`}
      onClick={(e) => e.stopPropagation()}
      className="truncate text-label text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300"
    >
      {email}
    </a>
  );
}
