// People, companies and links to records: avatars, mesh logos, stacks and entity chips.
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { avatarBg } from "./avatar";
import { cn } from "./cn";

export type Mesh = 1 | 2 | 3 | 4 | 5 | 6;
const MESH: Record<Mesh, string> = { 1: "mesh-g1", 2: "mesh-g2", 3: "mesh-g3", 4: "mesh-g4", 5: "mesh-g5", 6: "mesh-g6" };

/** Person avatar: gradient disc for avatar-NN. `size` in px (16 = size-4). */
export function Avatar({ n, size = 16, square, className, label }: { n: number; size?: number; square?: boolean; className?: string; label?: string }) {
  return (
    <span
      aria-label={label}
      className={cn("shrink-0", square ? "rounded" : "rounded-full", className)}
      style={{ ...avatarBg(n), width: size, height: size }}
    />
  );
}

/** Initials disc (audit log, people lists without a photo). */
export function InitialsAvatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full bg-panelBg text-micro font-medium text-textSecondary", className)}>
      {initials}
    </span>
  );
}

/** Company logo: a mesh tile with the chip radius. `size` in px. */
export function CompanyLogo({ mesh, size = 16, className, rounded = "rounded-chip" }: { mesh: Mesh; size?: number; className?: string; rounded?: string }) {
  return <span className={cn("shrink-0", rounded, MESH[mesh], className)} style={{ width: size, height: size }} />;
}

/** Third-party app mark: a coloured tile with the first letter (we never use their logos). */
export function AppTile({ name, color, size = "md", className }: { name: string; color: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const cls =
    size === "sm"
      ? "flex size-6 shrink-0 items-center justify-center rounded-chip text-micro font-medium text-white"
      : size === "md"
        ? "flex size-9 shrink-0 items-center justify-center rounded-md text-label font-medium text-white"
        : "flex size-10 shrink-0 items-center justify-center rounded-lg text-body font-medium text-white shadow-xs";
  return (
    <span aria-hidden className={cn(cls, className)} style={{ background: color }}>
      {name[0]}
    </span>
  );
}

/* ── Stacks ────────────────────────────────────────────────────── */

export type StackPerson = { n: number; name?: string };

/**
 * Overlapping avatars.
 * - `header`: 18px with a 1.5px page-coloured border (top bar viewers)
 * - `lg`: 24px with a 2px border (record headers)
 * - `table`: 20px with a 2px ring (Known by)
 */
export function AvatarStack({ people, variant = "table", className }: { people: StackPerson[]; variant?: "header" | "lg" | "table"; className?: string }) {
  if (variant === "table")
    return (
      <span className={cn("flex items-center", className)} aria-label={people.map((p) => p.name).filter(Boolean).join(", ") || undefined}>
        {people.map((p, i) => (
          <span key={i} className={cn("shrink-0 rounded-full ring-2 ring-appBg", i > 0 && "-ml-1.5")} style={{ ...avatarBg(p.n), width: 20, height: 20 }} />
        ))}
      </span>
    );
  const item =
    variant === "header"
      ? "relative size-4.5 shrink-0 rounded-full border-[1.5px] border-appBg bg-gradient-to-br outline-none focus-visible:ring-2 focus-visible:ring-textMuted/40"
      : "relative size-6 shrink-0 rounded-full border-2 border-appBg bg-gradient-to-br outline-none focus-visible:ring-2 focus-visible:ring-textMuted/40";
  const overlap = variant === "header" ? "-ml-1.5" : "-ml-2";
  return (
    <span className={cn("flex shrink-0 flex-row items-center", className)}>
      {people.map((p, i) => (
        <span key={i} aria-label={p.name} className={cn(item, i > 0 && overlap)} style={{ ...avatarBg(p.n), zIndex: 10 - i }} />
      ))}
    </span>
  );
}

/* ── Cells ─────────────────────────────────────────────────────── */

/** Avatar + name (owner cells, assignees). */
export function PersonCell({ n, name, className }: { n: number; name: React.ReactNode; className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2", className)}>
      <span className="size-4 shrink-0 rounded-full bg-gradient-to-br" style={avatarBg(n)} />
      <span className="truncate text-label text-textPrimary">{name}</span>
    </span>
  );
}

/** Mesh logo + company name, with an optional trailing chip (first column of record tables). */
export function CompanyCell({ mesh, name, after, className }: { mesh: Mesh; name: React.ReactNode; after?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <CompanyLogo mesh={mesh} size={16} />
      <span className="truncate text-label text-textPrimary">{name}</span>
      {after}
    </div>
  );
}

/* ── Entity chips ──────────────────────────────────────────────── */

type Lead = { icon?: LucideIcon; mesh?: Mesh; avatar?: number };

function LeadMark({ icon: Icon, mesh, avatar }: Lead) {
  if (Icon) return <Icon className="size-3.5 shrink-0 text-textMuted" />;
  if (mesh) return <span className={cn("size-3.5 shrink-0 rounded-chip", MESH[mesh])} />;
  if (avatar) return <span className="size-3.5 shrink-0 rounded-full" style={avatarBg(avatar)} />;
  return null;
}

/** Link to a record, 24px tall: company (mesh), person (avatar) or document (icon). */
export function EntityChip({ href, children, className, ...lead }: Lead & { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-1.5 text-caption text-textPrimary transition-colors hover:bg-panelBg",
        className,
      )}
    >
      <LeadMark {...lead} />
      <span className="truncate">{children}</span>
    </Link>
  );
}

/** Rounded 20px link to a record (related leads on a customer). */
export function EntityPill({ href, children, mesh = 2, className }: { href: string; children: React.ReactNode; mesh?: Mesh; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-5 max-w-full min-w-0 items-center gap-1.5 rounded-full border border-borderDark bg-appBg pr-2 pl-1 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary",
        className,
      )}
    >
      <span className={cn("shrink-0 rounded-chip", MESH[mesh])} style={{ width: 14, height: 14 }} />
      <span className="truncate">{children}</span>
    </Link>
  );
}
