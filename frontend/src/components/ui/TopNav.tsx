"use client";

import { Calendar } from "lucide-react";
import type { NavModalType } from "@/types/building";

interface TopNavProps {
  onOpenModal: (modal: Exclude<NavModalType, null>) => void;
}

export function TopNav({ onOpenModal }: TopNavProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0B0F17]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 sm:px-8">
        {/* Brand Mark */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/40 bg-gold/10">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-gold"
              aria-hidden="true"
            >
              <path
                d="M4 20V7L10 4V20M14 20V9L20 6V20M2 20H22"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-[0.22em] text-foreground uppercase">
              Aurelia
            </span>
            <span className="text-[10px] tracking-[0.34em] text-gold uppercase">
              Residences
            </span>
          </div>
        </div>

        {/* Navigation Links & CTA */}
        <nav className="flex items-center gap-3 sm:gap-7">
          <button
            type="button"
            onClick={() => onOpenModal("about")}
            className="hidden cursor-pointer text-xs font-medium uppercase tracking-[0.2em] text-foreground/75 transition-colors hover:text-gold sm:inline-block"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onOpenModal("contact")}
            className="hidden cursor-pointer text-xs font-medium uppercase tracking-[0.2em] text-foreground/75 transition-colors hover:text-gold sm:inline-block"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => onOpenModal("booking")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#0B0F17] shadow-[0_0_20px_rgba(212,175,55,0.28)] transition-all hover:bg-[#e3be47] hover:shadow-[0_0_26px_rgba(212,175,55,0.45)]"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Book a Viewing</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
