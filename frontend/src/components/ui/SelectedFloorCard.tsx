"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Layers } from "lucide-react";
import type { FloorData } from "@/types/building";

interface SelectedFloorCardProps {
  floor: FloorData;
  onViewFloorPlan: () => void;
}

export function SelectedFloorCard({
  floor,
  onViewFloorPlan,
}: SelectedFloorCardProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={floor.level}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="fixed right-4 bottom-4 left-4 z-20 rounded-2xl border border-gold/35 bg-[#0B0F17]/80 p-5 shadow-2xl shadow-black/60 backdrop-blur-xl md:right-[20.5rem] md:bottom-6 md:left-auto md:w-80"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
              <Layers className="h-3 w-3" />
              <span>Selected Residence Level</span>
            </div>
            <h2 className="mt-1.5 text-lg font-medium tracking-tight text-foreground">
              {floor.name}
            </h2>
          </div>
          <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[11px] font-medium text-gold">
            {floor.availableUnits} Available
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between border-y border-white/10 py-2.5 text-xs">
          <span className="text-foreground/60">
            {floor.availableUnits} of {floor.totalUnits} residences open
          </span>
          <span className="font-medium text-foreground">
            From {floor.startingPrice}
          </span>
        </div>

        <button
          type="button"
          onClick={onViewFloorPlan}
          className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0F17] shadow-[0_0_20px_rgba(212,175,55,0.25)] transition-all hover:bg-[#e3be47] hover:shadow-[0_0_25px_rgba(212,175,55,0.4)]"
        >
          <span>View Floor Plan</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
