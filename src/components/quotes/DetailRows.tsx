"use client";

// Label / value rows in the left panel of a quote or contract.
import Link from "next/link";
import { Avatar } from "@/components/ui/entity";
import { cn } from "@/components/ui/cn";
import type { DetailRow, Part } from "@/data/quotes-types";
import { icon } from "./icons";
import { StatusChip } from "./Pills";

const CHIP =
  "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg";

function Value({ p, row }: { p: Part; row: string }) {
  switch (p.k) {
    case "chip": {
      const I = p.icon ? icon(p.icon) : null;
      return (
        <Link href={p.href} title={p.title} className={CHIP}>
          {I && <I className="size-3.5 shrink-0 text-textMuted" />}
          {p.mesh && <span className={`size-3.5 shrink-0 rounded-chip mesh-g${p.mesh}`} />}
          {p.av && <Avatar n={p.av} size={14} />}
          <span className="truncate">{p.text}</span>
        </Link>
      );
    }
    case "lines":
      if (p.plain) return <>{p.lines.join(" ")}</>;
      return (
        <span className="flex min-w-0 flex-col">
          {p.lines.map((l, i) => (
            <span key={i} className={i === 0 ? "truncate" : cn("truncate text-caption text-textMuted", row === "Signed by" && "tabular-nums")}>
              {l}
            </span>
          ))}
        </span>
      );
    case "num":
      return (
        <span className={p.tone === "amber" ? "text-label tabular-nums text-amber-600 dark:text-amber-400" : p.tone === "secondary" ? "text-label text-textSecondary tabular-nums" : "tabular-nums"}>
          {p.text}
          {p.sub && <> <span className="text-textMuted">{p.sub}</span></>}
        </span>
      );
    case "text":
      return p.capitalize ? <span className="capitalize">{p.text}</span> : <>{p.text}</>;
    case "date":
      return (
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {p.text}
          <span className={cn("text-caption whitespace-nowrap tabular-nums", p.amber ? "text-amber-700 dark:text-amber-400" : "text-textMuted")}>{p.sub}</span>
        </span>
      );
    case "person": {
      const who = (
        <span className="flex min-w-0 items-center gap-2">
          <Avatar n={p.av} className="bg-gradient-to-br" />
          <span className="truncate text-label text-textPrimary">{p.text}</span>
        </span>
      );
      return p.btn ? (
        <button type="button" className="-ml-1 rounded-md px-1 py-0.5 transition-colors hover:bg-kbdBg">
          {who}
        </button>
      ) : (
        who
      );
    }
    case "badge":
      return <StatusChip tone={p.tone} text={p.text} />;
  }
}

export function DetailRows({ rows, children }: { rows: DetailRow[]; children?: React.ReactNode }) {
  return (
    <div className="flex animate-fade-in flex-col gap-0.75 px-3 py-5">
      {rows.map((r) => {
        const I = icon(r.icon);
        return (
          <div key={r.label} className="flex min-h-9 flex-row items-center gap-2 rounded-md p-2 transition-colors hover:bg-panelBg">
            <div className="flex w-[120px] shrink-0 flex-row items-center gap-2">
              <I className="size-4 shrink-0 text-textMuted" />
              <span className="text-label leading-5 text-textMuted">{r.label}</span>
            </div>
            <div className="flex min-w-0 flex-1 items-center text-label leading-5 break-words text-textPrimary">
              {r.parts.map((p, i) => (
                <Value key={i} p={p} row={r.label} />
              ))}
            </div>
          </div>
        );
      })}
      {children}
    </div>
  );
}

/** Bordered action button in the left panel header (Open contract, Proposal page…). */
export function AsideButton({ iconName, label, primary, onClick, pressed, title }: { iconName: string; label: string; primary?: boolean; onClick?: () => void; pressed?: boolean; title?: string }) {
  const I = icon(iconName);
  if (primary)
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 pr-3 pl-2.5 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
      >
        <I className="size-4 shrink-0" />
        {label}
      </button>
    );
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      title={title}
      className="flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-appBg py-1 pr-2.5 pl-2 shadow-xs transition-colors hover:bg-panelBg"
    >
      <I
        className={cn(
          "size-4 shrink-0 text-textMuted",
          pressed !== undefined && "transition-[color,fill,transform] duration-(--motion-base) ease-smooth",
          pressed && "scale-110 fill-amber-400 text-amber-400",
        )}
      />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{label}</span>
    </button>
  );
}
