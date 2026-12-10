"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Calendar, ChevronRight, Compass } from "lucide-react";
import type { TourRoomId } from "@/components/three/RoomTour360";
import { RoomTourCanvas } from "@/components/three/RoomTourCanvas";
import type { Apartment, FloorData } from "@/types/building";

interface TourViewProps {
  floor: FloorData;
  apartment: Apartment;
  onBackToBuilding: () => void;
  onBackToFloor: () => void;
  onBackToApartment: () => void;
  onBookViewing: (apartment: Apartment) => void;
}

interface UnitTourTab {
  id: TourRoomId;
  label: string;
  dimensions: string;
}

function getUnitTourTabs(apartment: Apartment): UnitTourTab[] {
  const livingRoom = apartment.rooms.find((r) => r.kind === "living");
  const primaryBedroom = apartment.rooms.find((r) => r.kind === "bedroom");
  const balconyRoom = apartment.rooms.find((r) => r.kind === "balcony");

  const tabs: UnitTourTab[] = [
    {
      id: "living-kitchen",
      label: livingRoom?.name ?? "Living + Kitchen",
      dimensions: livingRoom?.dimensions ?? "",
    },
    {
      id: "master-bedroom",
      label: primaryBedroom?.name ?? "Master Bedroom",
      dimensions: primaryBedroom?.dimensions ?? "",
    },
  ];

  if (balconyRoom || apartment.balconies > 0) {
    tabs.push({
      id: "skyline-balcony",
      label: balconyRoom?.name ?? "Skyline Balcony",
      dimensions: balconyRoom?.dimensions ?? "",
    });
  }

  return tabs;
}

export function TourView({
  floor,
  apartment,
  onBackToBuilding,
  onBackToFloor,
  onBackToApartment,
  onBookViewing,
}: TourViewProps) {
  const [activeRoom, setActiveRoom] = useState<TourRoomId>("living-kitchen");
  const [hasInteracted, setHasInteracted] = useState(false);

  const unitTabs = useMemo(() => getUnitTourTabs(apartment), [apartment]);
  const activeTab =
    unitTabs.find((tab) => tab.id === activeRoom) ?? unitTabs[0];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[45] flex flex-col bg-[#0B0F17]"
    >
      {/* Full-Screen 360° Panorama Canvas */}
      <div className="relative flex-1">
        <RoomTourCanvas
          activeRoom={activeRoom}
          activeRoomLabel={activeTab?.label}
          onUserInteract={() => setHasInteracted(true)}
        />
      </div>

      {/* Top Glassmorphic Breadcrumb, Subtitle & Actions Bar */}
      <header className="fixed inset-x-0 top-0 z-20 border-b border-white/10 bg-[#0B0F17]/78 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToApartment}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-semibold text-gold transition-colors hover:bg-gold hover:text-[#0B0F17]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Apartment Plan</span>
            </button>

            <div className="flex flex-col">
              <nav
                aria-label="Tour Breadcrumb"
                className="hidden items-center gap-1.5 text-xs text-foreground/60 md:flex"
              >
                <button
                  type="button"
                  onClick={onBackToBuilding}
                  className="cursor-pointer transition-colors hover:text-gold"
                >
                  3D Building
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-foreground/40" />
                <button
                  type="button"
                  onClick={onBackToFloor}
                  className="cursor-pointer transition-colors hover:text-gold"
                >
                  {floor.name}
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-foreground/40" />
                <button
                  type="button"
                  onClick={onBackToApartment}
                  className="cursor-pointer transition-colors hover:text-gold"
                >
                  Unit {apartment.unitNumber}
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-foreground/40" />
                <span className="font-medium text-gold">360&deg; Tour</span>
              </nav>
              <p className="text-[11px] text-foreground/65">
                Unit {apartment.unitNumber} &bull; {apartment.type} &bull;{" "}
                <span className="text-gold">{activeTab?.label}</span>
                {activeTab?.dimensions ? ` (${activeTab.dimensions})` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBookViewing(apartment)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#0B0F17] shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all hover:bg-[#e3be47]"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Book a Viewing</span>
          </button>
        </div>
      </header>

      {/* Subtle Controls Hint (fades out once user starts dragging) */}
      <AnimatePresence>
        {!hasInteracted && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none fixed top-20 left-1/2 z-20 -translate-x-1/2"
          >
            <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#0B0F17]/78 px-4 py-2 text-xs text-foreground/85 shadow-xl backdrop-blur-xl">
              <Compass className="h-3.5 w-3.5 text-gold" />
              <span>Drag to look around 360&deg; &bull; Scroll to zoom</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Center Dynamic Room Switcher Tabs */}
      <div className="fixed bottom-6 left-1/2 z-20 max-w-[calc(100%-2rem)] -translate-x-1/2">
        <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-[#0B0F17]/82 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl">
          {unitTabs.map((tab) => {
            const isActive = activeRoom === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveRoom(tab.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold tracking-wider whitespace-nowrap transition-all sm:px-5 ${
                  isActive
                    ? "bg-gold text-[#0B0F17] shadow-[0_0_16px_rgba(212,175,55,0.4)]"
                    : "text-foreground/75 hover:bg-white/10 hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
