"use client";

// Search box centred in the page header (Tasks, Notes). ⌘F / Ctrl+F focuses it.
import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

export function PageSearch({ value, onChange, placeholder, scope }: { value: string; onChange: (v: string) => void; placeholder: string; scope: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <div className="hidden min-w-40 flex-1 justify-center px-3 md:flex xl:pointer-events-none xl:absolute xl:inset-0 xl:items-center xl:px-0">
      <label className="flex h-control w-full max-w-[420px] min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-sidebarBg px-2 transition-colors focus-within:border-textMuted xl:pointer-events-auto xl:w-[min(420px,34%)]">
        <Search className="size-3.5 shrink-0 text-textMuted" />
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onChange("")}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-keyshortcuts="Meta+F Control+F"
          data-page-search={scope}
          className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
        />
        {value ? (
          <button type="button" aria-label="Clear search" onClick={() => (onChange(""), ref.current?.focus())}>
            <X className="size-3.5 text-textMuted" />
          </button>
        ) : (
          <span className="hidden shrink-0 items-center gap-0.5 sm:flex">
            <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">⌘</span>
            <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">F</span>
          </span>
        )}
      </label>
    </div>
  );
}
