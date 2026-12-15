import Link from "next/link";
import { RotateCcwClock, type LucideIcon } from "lucide-react";
import { HelpButton, MobileActions, MobileMenuButton, People, QuickChat, ShareButton } from "./TopBarParts";

export function Hairline({ className = "mx-1" }: { className?: string }) {
  return <div className={`${className} hidden h-4 w-hairline shrink-0 bg-borderDark sm:block`} />;
}

export { QuickChat, People, ShareButton } from "./TopBarParts";

export function HeaderButton({ icon: Icon, label, href }: { icon: LucideIcon; label: string; href?: string }) {
  const cls =
    "hidden h-control shrink-0 flex-row items-center gap-1.5 rounded-md py-1 pr-2 pl-1.5 transition-colors hover:bg-panelBg data-[state=open]:bg-panelBg sm:flex";
  const inner = (
    <>
      <Icon className="size-4 shrink-0 text-textMuted" />
      <span className="text-label leading-5 whitespace-nowrap text-textSecondary">{label}</span>
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" className={cls}>
      {inner}
    </button>
  );
}

export function MemoryShare() {
  return (
    <>
      <HeaderButton icon={RotateCcwClock} label="Memory" href="/memory" />
      <ShareButton />
    </>
  );
}

export function TopBar({
  icon,
  trail = [],
  title,
  center,
  actions,
  mobileMenu,
}: {
  icon: React.ReactNode;
  trail?: string[];
  title: string;
  center?: React.ReactNode;
  actions?: React.ReactNode;
  /** Page items for the phone "More actions" menu (DropdownMenuItem elements); Help is always last. */
  mobileMenu?: React.ReactNode;
}) {
  return (
    <header className="relative box-border flex h-toolbar w-full shrink-0 flex-row items-center justify-between border-b border-borderDark bg-appBg px-2">
      <div className="flex min-w-0 items-center">
        <MobileMenuButton />
        <nav aria-label="Breadcrumb" className="flex min-w-0 animate-fade flex-row items-center gap-2 px-1.5">
          {icon}
          {trail.map((t) => (
            <span key={t} className="contents">
              <button
                type="button"
                className="hidden text-label leading-5 whitespace-nowrap text-textMuted transition-colors enabled:hover:text-textSecondary disabled:cursor-default sm:inline"
              >
                {t}
              </button>
              <span className="hidden text-label leading-5 text-textMuted sm:inline">/</span>
            </span>
          ))}
          <span className="truncate text-label leading-5 font-medium whitespace-nowrap text-textPrimary">{title}</span>
        </nav>
      </div>
      {center}
      {/* With a centre search, the right side stops growing below xl and the people stack hides between md and xl. */}
      <div className={`flex flex-row items-center justify-end gap-1.5 overflow-x-auto ${center ? "shrink-0 xl:grow" : "grow"}`}>
        <QuickChat />
        {actions}
        <Hairline className={center ? "mx-1 md:hidden xl:block" : "mx-1"} />
        <People squeeze={!!center} />
        <Hairline />
        <HelpButton />
        <MobileActions menu={mobileMenu} />
      </div>
    </header>
  );
}
