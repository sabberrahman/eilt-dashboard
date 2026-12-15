"use client";

import { useState } from "react";
import { BadgeCheck, ArrowRight, X } from "lucide-react";

export function PromoBanner() {
  const [open, setOpen] = useState(true);
  return (
    <div
      className={`group/banner grid shrink-0 transition-[grid-template-rows] duration-300 ease-smooth ${
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="promo-banner relative flex h-9 items-center justify-center px-12 text-white">
          <a
            href="#"
            className="group/promo absolute inset-0 flex min-w-0 items-center justify-center gap-2 px-12 text-label leading-5 focus-visible:outline-none"
          >
            <BadgeCheck className="size-4 shrink-0" />
            <span className="min-w-0 truncate leading-5">
              <span className="hidden sm:inline">You’re exploring the Poneglyph codebase, running on sample data.</span>
              <span className="sm:hidden">A code demo on sample data</span>
            </span>
            <span className="shrink-0 bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat leading-5 font-medium transition-[background-size] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/promo:bg-[length:100%_1px] group-focus-visible/promo:bg-[length:100%_1px]">
              Get the code
            </span>
            <ArrowRight className="size-4 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/promo:translate-x-1" />
          </a>
          <button
            type="button"
            aria-label="Dismiss banner"
            onClick={() => setOpen(false)}
            className="absolute right-3 z-10 flex size-6 items-center justify-center rounded-md bg-white/15 text-white transition-colors hover:bg-white/25"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
