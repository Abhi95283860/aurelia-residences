"use client";

import { motion } from "framer-motion";
import { Building2 } from "lucide-react";
import type { FloorData } from "@/types/building";

interface FloorPickerProps {
  floors: FloorData[];
  selectedLevel: number;
  hoveredLevel: number | null;
  onSelectFloor: (level: number) => void;
  onHoverFloor: (level: number | null) => void;
}

export function FloorPicker({
  floors,
  selectedLevel,
  hoveredLevel,
  onSelectFloor,
  onHoverFloor,
}: FloorPickerProps) {
  // List top to bottom: Level 12 — Penthouse down to Level 1
  const orderedFloors = [...floors].sort((a, b) => b.level - a.level);

  return (
    <>
      {/* Mobile Compact Horizontal Floor Strip */}
      <div className="fixed inset-x-4 bottom-[13rem] z-20 flex gap-2 overflow-x-auto rounded-xl border border-white/10 bg-[#0B0F17]/80 p-2 backdrop-blur-xl md:hidden">
        {orderedFloors.map((floor) => {
          const isSelected = selectedLevel === floor.level;
          return (
            <button
              key={floor.level}
              type="button"
              onClick={() => onSelectFloor(floor.level)}
              className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                isSelected
                  ? "border-gold bg-gold/20 text-gold"
                  : "border-white/10 bg-white/5 text-foreground/80"
              }`}
            >
              L{floor.level}
            </button>
          );
        })}
      </div>

      {/* Desktop Right Glassmorphic Sidebar */}
      <motion.aside
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        aria-label="Floor Picker"
        className="fixed top-20 right-6 bottom-6 z-20 hidden w-72 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0B0F17]/75 shadow-2xl shadow-black/50 backdrop-blur-xl md:flex"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gold" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground">
              Select Level
            </span>
          </div>
          <span className="text-[11px] font-medium text-foreground/50">
            12 Floors
          </span>
        </div>

        {/* Scrollable Levels */}
        <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
          {orderedFloors.map((floor) => {
            const isSelected = selectedLevel === floor.level;
            const isHovered = hoveredLevel === floor.level;
            const isPenthouse = floor.level === 12;

            return (
              <button
                key={floor.level}
                type="button"
                onClick={() => onSelectFloor(floor.level)}
                onMouseEnter={() => onHoverFloor(floor.level)}
                onMouseLeave={() => onHoverFloor(null)}
                className={`group flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                  isSelected
                    ? "border-gold/70 bg-gold/15 shadow-[0_0_18px_rgba(212,175,55,0.18)]"
                    : isHovered
                      ? "border-gold/40 bg-white/10"
                      : "border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.06]"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                        isSelected
                          ? "bg-gold shadow-[0_0_8px_#D4AF37]"
                          : isHovered
                            ? "bg-gold/70"
                            : "bg-foreground/25"
                      }`}
                    />
                    <span
                      className={`truncate text-xs font-medium tracking-wide ${
                        isSelected
                          ? "text-gold"
                          : isPenthouse
                            ? "text-foreground"
                            : "text-foreground/90"
                      }`}
                    >
                      {floor.name}
                    </span>
                  </div>
                  <p className="mt-0.5 pl-4 text-[11px] text-foreground/50">
                    From {floor.startingPrice}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    isSelected
                      ? "bg-gold/25 text-gold"
                      : "bg-white/5 text-foreground/65"
                  }`}
                >
                  {floor.availableUnits}/{floor.totalUnits} avail
                </span>
              </button>
            );
          })}
        </div>
      </motion.aside>
    </>
  );
}
