// App logos as our own marks: a coloured tile with the first letter. "boxed" apps sit on a white
// box (the reference draws their logo on white), built-in apps show a lucide icon in that box.
import { AppTile, cn } from "@/components/ui";
import type { AppItem } from "@/data/apps";

type Size = "sm" | "md" | "lg";

const BOX: Record<Size, string> = {
  sm: "size-6 rounded-chip p-[3px]",
  md: "size-9 rounded-md p-[5px]",
  lg: "size-15 rounded-popover p-2.5 shadow-md",
};
const ICON: Record<Size, string> = { sm: "size-3.5", md: "size-5", lg: "size-7" };

/** Letter tile of any size (fills its parent when no size class is given). */
function Letter({ app, className }: { app: AppItem; className: string }) {
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center font-medium text-white", className)} style={{ background: app.color }}>
      {app.name[0]}
    </span>
  );
}

export function AppLogo({ app, size = "md", className }: { app: AppItem; size?: Size; className?: string }) {
  if (app.logo === "tile") {
    if (size === "lg") return <Letter app={app} className={cn("size-15 rounded-xl text-[26px] leading-none", className)} />;
    return <AppTile name={app.name} color={app.color} size={size} className={className} />;
  }
  const box = cn(
    "flex shrink-0 items-center justify-center border border-borderDark bg-white dark:bg-card",
    BOX[size],
    typeof app.logo === "object" && "p-0 text-textPrimary",
    className,
  );
  if (typeof app.logo === "object") {
    const Icon = app.logo.icon;
    return (
      <span className={box}>
        <Icon className={ICON[size]} />
      </span>
    );
  }
  return (
    <span className={box}>
      <Letter
        app={app}
        className={cn("size-full", size === "sm" ? "rounded-[3px] text-[9px]" : size === "md" ? "rounded-[5px] text-tiny" : "rounded-lg text-heading")}
      />
    </span>
  );
}
