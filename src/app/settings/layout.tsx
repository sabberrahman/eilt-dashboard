// Settings pages have no top bar: each page is one scrolling 820px column.
// AppShell swaps the app sidebar for SettingsSidebar on /settings/*.
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col">
      <div className="relative flex min-h-0 w-full flex-1 flex-col">{children}</div>
    </div>
  );
}
