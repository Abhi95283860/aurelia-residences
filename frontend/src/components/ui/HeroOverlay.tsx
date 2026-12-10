"use client";

import { motion } from "framer-motion";
import { Compass } from "lucide-react";

export function HeroOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="pointer-events-none fixed top-36 left-4 z-20 max-w-xs rounded-2xl border border-white/10 bg-[#0B0F17]/70 p-4 backdrop-blur-xl md:top-auto md:bottom-6 md:left-6 md:max-w-sm md:p-6"
    >
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.34em] text-gold">
        Private Sky Collection
      </p>
      <h1 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">
        Aurelia Residences
      </h1>
      <p className="mt-1.5 text-sm font-light text-foreground/75">
        Sculpted Living Above the Skyline
      </p>
      <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-[11px] tracking-wider text-foreground/55">
        <Compass className="h-3.5 w-3.5 text-gold/80" />
        <span>Drag to orbit &bull; Scroll to zoom</span>
      </div>
    </motion.div>
  );
}
