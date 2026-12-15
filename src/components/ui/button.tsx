// Buttons. Each (variant, size) pair maps to the exact class string used in the reference.
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { cn } from "./cn";

export type ButtonVariant = "ghost" | "outline" | "primary" | "secondary" | "link" | "subtle";
export type ButtonSize = "control" | "button" | "lg";

type Parts = { root: string; icon: string; label: string };

/*
 * ghost     · control  toolbar action (Edit View, Export, Add Dashboard)       28px
 * ghost     · button   composer action (Skills)                                 30px
 * outline   · button   detail action with shadow (Email, Summarise)             30px
 * outline   · control  bordered toolbar action (Edit Cards)                     28px
 * primary   · control  black action with icon (Add Card, New lead)              28px
 * primary   · button   black submit (Add task)                                  30px
 * primary   · lg       settings confirm (border-brand)                          32px
 * secondary · lg       settings action (See plans, Add)                         32px
 * link                 panel link with arrow (Transactions →)                   28px
 * subtle               small caption action (+ Upsell lead)                     24px
 */
function parts(variant: ButtonVariant, size: ButtonSize | undefined, hasIcon: boolean, compact?: boolean): Parts {
  const icon16 = "size-4 shrink-0 text-textMuted";
  const label = "text-label leading-5 whitespace-nowrap text-textSecondary";
  switch (variant) {
    case "ghost":
      if (size === "button")
        return {
          root: "flex h-button flex-row items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg",
          icon: "size-4 shrink-0 text-textSecondary",
          label: "text-label text-textSecondary",
        };
      return {
        root: cn(
          "flex h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg",
          compact ? "pr-2 pl-1.5" : "pr-2.5 pl-2",
        ),
        icon: icon16,
        label,
      };
    case "outline":
      if (size === "control")
        return {
          root: "flex h-control items-center gap-1.5 rounded-md border px-2.5 text-label transition-colors border-borderDark bg-appBg text-textSecondary shadow-xs hover:bg-panelBg",
          icon: icon16,
          label: "whitespace-nowrap",
        };
      return {
        root: "flex h-button shrink-0 flex-row items-center gap-1.5 rounded-md border border-borderDark bg-appBg py-1 pr-2.5 pl-2 shadow-xs transition-colors hover:bg-panelBg",
        icon: icon16,
        label,
      };
    case "primary":
      if (size === "lg")
        return { root: "h-control-lg rounded-md border px-3 text-label transition-colors border-brand bg-brand text-brandFg", icon: "size-4 shrink-0", label: "" };
      return {
        root: cn(
          "flex shrink-0 flex-row items-center gap-1.5 rounded-md bg-brand px-3 text-label font-medium whitespace-nowrap text-brandFg shadow-xs transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40",
          hasIcon && "pr-3 pl-2.5",
          size === "button" ? "h-button" : "h-control",
        ),
        icon: "size-4 shrink-0",
        label: "",
      };
    case "secondary":
      return {
        root: "inline-flex h-control-lg items-center gap-1.5 rounded-md border border-borderDark bg-appBg px-3 text-label text-textPrimary transition-colors hover:bg-panelBg",
        icon: "size-4 shrink-0 text-textMuted",
        label: "",
      };
    case "link":
      return {
        root: "group flex h-control shrink-0 items-center gap-1 rounded-md px-2 text-caption text-textMuted transition-colors hover:bg-panelBg hover:text-textSecondary",
        icon: "size-3.5 transition-transform duration-(--motion-base) ease-smooth group-hover:translate-x-0.5",
        label: "",
      };
    case "subtle":
      return {
        root: "flex h-6 items-center gap-1 rounded-md px-1.5 text-caption text-textSecondary transition-colors hover:bg-panelBg hover:text-textPrimary",
        icon: "size-3.5",
        label: "",
      };
  }
}

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  /** ghost only: the tighter pr-2 pl-1.5 padding used in the page header. */
  compact?: boolean;
  /** Hide the label below `sm`, keeping the icon (Edit Cards, Add Dashboard). */
  hideLabelOnMobile?: boolean;
  children?: React.ReactNode;
  className?: string;
};

type ButtonProps = CommonProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;
type LinkProps = CommonProps & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children" | "href">;

function Inner({ p, variant, icon: Icon, children, hideLabelOnMobile }: { p: Parts; variant: ButtonVariant; icon?: LucideIcon; children?: React.ReactNode; hideLabelOnMobile?: boolean }) {
  if (variant === "link")
    return (
      <>
        {children}
        <ArrowRight className={p.icon} />
      </>
    );
  return (
    <>
      {Icon && <Icon className={p.icon} />}
      {children != null &&
        (p.label || hideLabelOnMobile ? <span className={cn(p.label, hideLabelOnMobile && "hidden sm:inline")}>{children}</span> : children)}
    </>
  );
}

/** One button for every text action. Pass `href` to render a Next link. */
export function Button(props: ButtonProps | LinkProps) {
  const { variant = "ghost", size, icon, compact, hideLabelOnMobile, children, className, ...rest } = props;
  const p = parts(variant, size, !!icon, compact);
  const inner = <Inner p={p} variant={variant} icon={icon} hideLabelOnMobile={hideLabelOnMobile}>{children}</Inner>;
  if ("href" in rest && rest.href) {
    const { href, ...a } = rest as LinkProps;
    return (
      <Link href={href} className={cn(p.root, className)} {...a}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" className={cn(p.root, className)} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
      {inner}
    </button>
  );
}

/* ── Icon-only buttons ─────────────────────────────────────────── */

export type IconButtonSize = "control" | "button" | "control-lg" | "7" | "5";
export type IconButtonVariant = "ghost" | "outline";

const ICON_BTN: Record<IconButtonVariant, Partial<Record<IconButtonSize, { root: string; icon: string }>>> = {
  ghost: {
    // Toolbar ⋯ (More options)
    control: {
      root: "flex size-control items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg",
      icon: "size-4 shrink-0",
    },
    // Composer + and @
    button: {
      root: "flex size-button items-center justify-center rounded-md transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg",
      icon: "size-4 text-textSecondary",
    },
    // Settings copy, drawer header actions
    "control-lg": {
      root: "flex size-control-lg items-center justify-center rounded-md p-2 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg",
      icon: "size-4 text-textMuted",
    },
    // Row and message actions
    "7": {
      root: "flex size-7 items-center justify-center rounded-md text-textMuted transition-colors hover:bg-panelBg hover:text-textPrimary data-[state=open]:bg-panelBg data-[state=open]:text-textPrimary",
      icon: "size-4",
    },
    // Tab options chevron (Overview ▾)
    "5": {
      root: "flex size-5 items-center justify-center rounded text-textMuted transition-colors hover:bg-sidebarActive hover:text-textPrimary",
      icon: "size-3.5",
    },
  },
  outline: {
    // Inline row action (Draft a reminder)
    control: {
      root: "flex size-control shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg shadow-xs transition-colors hover:bg-panelBg",
      icon: "size-3.5 text-textMuted",
    },
    // Settings swatch / colour trigger
    "control-lg": {
      root: "flex size-control-lg shrink-0 items-center justify-center rounded-md border border-borderDark bg-appBg hover:bg-panelBg",
      icon: "size-4 text-textMuted",
    },
  },
};

export function IconButton({
  icon: Icon,
  label,
  size = "control",
  variant = "ghost",
  className,
  iconClassName,
  children,
  ...rest
}: {
  icon?: LucideIcon;
  label: string;
  size?: IconButtonSize;
  variant?: IconButtonVariant;
  className?: string;
  iconClassName?: string;
  children?: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  const s = ICON_BTN[variant][size] ?? ICON_BTN.ghost.control!;
  return (
    <button type="button" aria-label={label} className={cn(s.root, className)} {...rest}>
      {Icon ? <Icon className={iconClassName ?? s.icon} /> : children}
    </button>
  );
}
