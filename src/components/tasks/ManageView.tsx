"use client";

// "Edit View" drawer shell: a root menu of view settings, each opening a sub-page that slides in
// from the right (and back from the left). Shared by Tasks and Notes.
import { useEffect, useState } from "react";
import { ArrowLeft, Check, ChevronRight, X, type LucideIcon } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { Drawer } from "@/components/overlay";

const ROW =
  "flex w-full items-center gap-2.5 px-3 text-left transition-colors hover:bg-panelBg focus-visible:bg-panelBg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent";

export function MvGroup({ children, role, label }: { children: React.ReactNode; role?: "listbox"; label?: string }) {
  return (
    <ul role={role} aria-label={label} className="flex flex-col divide-y divide-borderDark overflow-hidden rounded-lg border border-borderDark">
      {children}
    </ul>
  );
}

/** Root row: icon, label, optional value and chevron. */
export function MvRow({
  icon: Icon,
  label,
  value,
  onClick,
  after,
  disabled,
}: {
  icon: LucideIcon;
  label: string;
  value?: string;
  onClick?: () => void;
  after?: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <li>
      <button type="button" onClick={onClick} disabled={disabled} className={cn(ROW, "h-10")}>
        <Icon className="size-4 shrink-0 text-textMuted" />
        {value !== undefined ? (
          <>
            <span className="shrink-0 text-label whitespace-nowrap text-textPrimary">{label}</span>
            <span className="min-w-0 flex-1 truncate text-right text-label text-textMuted">{value}</span>
            <ChevronRight className="size-4 shrink-0 text-textMuted" />
          </>
        ) : (
          <>
            <span className="min-w-0 flex-1 truncate text-label text-textPrimary">{label}</span>
            {after}
          </>
        )}
      </button>
    </li>
  );
}

export type MvOption<T extends string> = { value: T; label: string; sub?: string; icon?: LucideIcon };

/** A sub-page choice list with a check on the selected row. */
export function MvOptions<T extends string>({ options, value, onChange, label }: { options: MvOption<T>[]; value: T; onChange: (v: T) => void; label?: string }) {
  return (
    <MvGroup role="listbox" label={label}>
      {options.map((o) => {
        const on = o.value === value;
        const Icon = o.icon;
        return (
          <li key={o.value} role="option" aria-selected={on}>
            <button type="button" onClick={() => onChange(o.value)} className={cn(ROW, o.sub ? "h-auto min-h-10 py-2" : "h-10")}>
              {Icon && <Icon className="size-4 shrink-0 text-textMuted" />}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label text-textPrimary">{o.label}</span>
                {o.sub && <span className="truncate text-caption text-textMuted">{o.sub}</span>}
              </span>
              <Check className={cn("size-4 shrink-0 text-textPrimary transition-opacity duration-(--motion-base)", on ? "opacity-100" : "opacity-0")} />
            </button>
          </li>
        );
      })}
    </MvGroup>
  );
}

export function MvSection({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {label && <span className="px-1 text-tiny font-medium tracking-[0.04em] text-textMuted uppercase">{label}</span>}
      {children}
    </div>
  );
}

/** Direction switch row (disabled until a sort field is picked). */
export function MvSwitch({ label, sub, checked, disabled, onChange }: { label: string; sub?: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={cn("overflow-hidden rounded-lg border border-borderDark transition-opacity", disabled && "opacity-45")}>
      <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className={cn(ROW, "h-auto min-h-10 py-2")}>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-label text-textPrimary">{label}</span>
          {sub && <span className="truncate text-caption text-textMuted">{sub}</span>}
        </span>
        <span className={cn("relative h-4.5 w-8 shrink-0 rounded-full transition-colors duration-(--motion-base)", checked ? "bg-brand" : "bg-borderDark")}>
          <span className={cn("absolute top-0.5 left-0.5 size-3.5 rounded-full bg-appBg shadow-xs transition-transform duration-(--motion-base) ease-smooth", checked && "translate-x-3.5")} />
        </span>
      </button>
    </div>
  );
}

/** "✓ Copied" / "✓ Downloaded" flash at the end of a root row. */
export function Flash({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex animate-fade items-center gap-1 text-caption text-textMuted">
      <Check className="size-3.5" />
      {children}
    </span>
  );
}

/**
 * The drawer frame. `pages` maps a page key to its title and body; "root" is the menu.
 * `render(go)` draws the current page, `go(key)` navigates.
 */
export function ManageViewDrawer<K extends string>({
  open,
  onClose,
  titles,
  render,
  startPage,
}: {
  open: boolean;
  onClose: () => void;
  /** Open straight on a sub-page (a column header's "Filter column"). */
  startPage?: K;
  titles: Record<K, string>;
  render: (page: K | "root", go: (p: K | "root") => void) => React.ReactNode;
}) {
  const [page, setPage] = useState<K | "root">("root");
  const [dir, setDir] = useState<"forward" | "back">("forward");
  const go = (p: K | "root") => {
    setDir(p === "root" ? "back" : "forward");
    setPage(p);
  };
  useEffect(() => {
    if (open && startPage) {
      setDir("forward");
      setPage(startPage);
    }
  }, [open, startPage]);
  const close = () => {
    onClose();
    setTimeout(() => {
      setDir("forward");
      setPage("root");
    }, 300);
  };
  return (
    <Drawer
      open={open}
      onOpenChange={(o) => !o && close()}
      label="Manage View"
      width={400}
      minWidth={340}
      header={null}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="box-border flex h-tabbar w-full shrink-0 items-center gap-2 border-b border-borderDark py-2 pr-2 pl-2">
          {page !== "root" && (
            <button
              type="button"
              onClick={() => go("root")}
              className="flex h-control shrink-0 animate-fade items-center gap-1 rounded-md pr-2 pl-1.5 text-label text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary"
            >
              <ArrowLeft className="size-4 text-textMuted" />
              Back
            </button>
          )}
          <h2 key={page} className={cn("min-w-0 grow animate-fade truncate text-body leading-5 font-medium text-textPrimary", page === "root" && "pl-2")}>
            {page === "root" ? "Manage View:" : `Edit ${titles[page]}:`}
          </h2>
          <button type="button" aria-label="Close" onClick={close} className="flex size-control-lg shrink-0 items-center justify-center rounded-md transition-colors hover:bg-panelBg">
            <X className="size-4 text-textMuted" />
          </button>
        </div>
        <div key={page} className={cn("flex min-h-0 flex-1 flex-col", dir === "forward" ? "tk-mv-forward" : "tk-mv-back")}>
          {render(page, go)}
        </div>
      </div>
    </Drawer>
  );
}
