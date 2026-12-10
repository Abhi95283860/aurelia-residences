"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  Calendar,
  Compass,
  ShieldCheck,
  Sparkles,
  Waves,
  X,
} from "lucide-react";

interface AboutModalProps {
  onClose: () => void;
  onBookViewing: () => void;
}

const HIGHLIGHTS = [
  {
    icon: Building2,
    title: "Twin Sculpted Towers",
    description:
      "Twelve residential levels across Tower A and Tower B, crowned by two full-wing sky penthouses with sculpted setbacks.",
  },
  {
    icon: Waves,
    title: "Podium Infinity Pool & Gardens",
    description:
      "Landscaped podium terrace featuring an illuminated infinity pool, travertine walkways, and curated evergreen courtyards.",
  },
  {
    icon: Sparkles,
    title: "Curated Interior Craftsmanship",
    description:
      "Book-matched Calacatta Gold marble islands, acoustic triple-glazed curtain walls, and European white oak millwork.",
  },
  {
    icon: ShieldCheck,
    title: "24/7 White-Glove Concierge",
    description:
      "Private lift-lobby access, bespoke valet arrival, and dedicated resident advisory services.",
  },
];

export function AboutModal({ onClose, onBookViewing }: AboutModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        className="relative my-auto w-full max-w-2xl rounded-3xl border border-gold/35 bg-[#0F1521]/95 p-6 shadow-2xl shadow-black/70 backdrop-blur-2xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 cursor-pointer rounded-full p-2 text-foreground/60 transition-colors hover:bg-white/10 hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="border-b border-white/10 pb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-gold">
            Architectural Vision
          </p>
          <h3
            id="about-modal-title"
            className="mt-1.5 text-2xl font-light text-foreground sm:text-3xl"
          >
            Aurelia Residences
          </h3>
          <p className="mt-1 flex items-center gap-2 text-sm text-gold/90">
            <Compass className="h-4 w-4" />
            <span>Sculpted Living Above the Skyline</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-foreground/70">
            Designed as an architectural sanctuary above the metropolitan
            skyline, Aurelia Residences unites sculptural glass-and-concrete
            geometry with serene private terraces, panoramic corner layouts, and
            resort-caliber podium amenities.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-[#0B0F17]/75 p-4"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-gold">
                  <Icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-foreground/65">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-white/15 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-foreground/80 transition-colors hover:border-white/30 hover:text-foreground"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onBookViewing}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0F17] shadow-[0_0_20px_rgba(212,175,55,0.28)] transition-all hover:bg-[#e3be47]"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Book a Viewing</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
