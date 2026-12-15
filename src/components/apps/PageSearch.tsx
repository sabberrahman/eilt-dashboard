"use client";

// Centred header search ("Search apps", "Search conversations"). ⌘F / Ctrl+F focuses it;
// once there is text the ⌘ F hint gives way to a clear button. Memory uses it too.
import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

export function PageSearch({ value, onChange, placeholder, id }: { value: string; onChange: (v: string) => void; placeholder: string; id: string }) {
  const ref = useRef<HTMLInputElement>(null);

  // Arriving from a "Search" button elsewhere (the Agents home) focuses the box, with the URL left clean.
  useEffect(() => {
    if (sessionStorage.getItem("focus-page-search") === id) {
      sessionStorage.removeItem("focus-page-search");
      ref.current?.focus();
    }
  }, [id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        ref.current?.focus();
        ref.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="hidden min-w-40 flex-1 justify-center px-3 md:flex xl:pointer-events-none xl:absolute xl:inset-0 xl:items-center xl:px-0">
      <label className="flex h-control w-full max-w-[420px] min-w-0 items-center gap-1.5 rounded-md border border-borderDark bg-sidebarBg px-2 transition-colors focus-within:border-textMuted xl:pointer-events-auto xl:w-[min(420px,34%)]">
        <Search className="size-3.5 shrink-0 text-textMuted" />
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              if (value) onChange("");
              else e.currentTarget.blur();
            }
          }}
          data-page-search={id}
          aria-label={placeholder}
          placeholder={placeholder}
          aria-keyshortcuts="Meta+F Control+F"
          className="min-w-0 flex-1 bg-transparent text-label text-textPrimary outline-none placeholder:text-textMuted"
        />
        {value ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              onChange("");
              ref.current?.focus();
            }}
          >
            <X className="size-3.5 text-textMuted" />
          </button>
        ) : (
          <span className="hidden shrink-0 items-center gap-0.5 sm:flex" aria-hidden>
            <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">⌘</span>
            <span className="flex size-4 items-center justify-center rounded bg-kbdBg text-micro leading-none font-medium text-textMuted">F</span>
          </span>
        )}
      </label>
    </div>
  );
}
