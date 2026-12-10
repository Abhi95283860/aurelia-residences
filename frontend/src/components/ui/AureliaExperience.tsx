"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Moon, Sun, Sunset } from "lucide-react";
import { BuildingCanvas } from "@/components/three/BuildingCanvas";
import { AboutModal } from "@/components/ui/AboutModal";
import { ApartmentView } from "@/components/ui/ApartmentView";
import { BookViewingModal } from "@/components/ui/BookViewingModal";
import { FloorPicker } from "@/components/ui/FloorPicker";
import { FloorView } from "@/components/ui/FloorView";
import { HeroOverlay } from "@/components/ui/HeroOverlay";
import { SelectedFloorCard } from "@/components/ui/SelectedFloorCard";
import { TopNav } from "@/components/ui/TopNav";
import { TourView } from "@/components/ui/TourView";
import {
  BUILDING_FLOORS,
  DEFAULT_SELECTED_LEVEL,
} from "@/data/buildingData";
import type {
  Apartment,
  LightingMode,
  NavModalType,
  ViewMode,
} from "@/types/building";

const LIGHTING_OPTIONS: Array<{
  id: LightingMode;
  label: string;
  Icon: typeof Sun;
}> = [
  { id: "day", label: "Day", Icon: Sun },
  { id: "sunset", label: "Sunset", Icon: Sunset },
  { id: "night", label: "Night", Icon: Moon },
];

export function AureliaExperience() {
  const [selectedLevel, setSelectedLevel] = useState<number>(
    DEFAULT_SELECTED_LEVEL
  );
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);
  const [lightingMode, setLightingMode] = useState<LightingMode>("night");
  const [selectedApartment, setSelectedApartment] =
    useState<Apartment | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("building");
  const [activeModal, setActiveModal] = useState<NavModalType>(null);
  const [bookingUnit, setBookingUnit] = useState<Apartment | null>(null);

  const selectedFloor =
    BUILDING_FLOORS.find((floor) => floor.level === selectedLevel) ??
    BUILDING_FLOORS[0];

  const handleOpenTopNavModal = (modal: Exclude<NavModalType, null>) => {
    if (
      modal === "booking" &&
      (viewMode === "apartment" || viewMode === "tour") &&
      selectedApartment
    ) {
      setBookingUnit(selectedApartment);
    } else {
      setBookingUnit(null);
    }
    setActiveModal(modal);
  };

  const handleOpenApartment = (apartment: Apartment) => {
    setSelectedApartment(apartment);
    setViewMode("apartment");
  };

  const handleBookFromApartment = (apartment: Apartment) => {
    setBookingUnit(apartment);
    setActiveModal("booking");
  };

  const handleBackToBuilding = () => {
    setSelectedApartment(null);
    setViewMode("building");
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden text-foreground select-none">
      {/* Full-Screen Interactive 3D Building Canvas */}
      <div className="absolute inset-0">
        <BuildingCanvas
          floors={BUILDING_FLOORS}
          selectedLevel={selectedLevel}
          hoveredLevel={hoveredLevel}
          lightingMode={lightingMode}
          onSelectFloor={setSelectedLevel}
          onHoverFloor={setHoveredLevel}
          showLabels={viewMode === "building" && activeModal === null}
        />
      </div>

      {/* Top Navigation */}
      <TopNav onOpenModal={handleOpenTopNavModal} />

      {/* 3D Building Mode Overlays */}
      {viewMode === "building" && (
        <>
          {/* Day / Sunset / Night Lighting Toggle (top-left below navbar) */}
          <div
            role="group"
            aria-label="Scene lighting mode"
            className="fixed top-20 left-4 z-20 flex items-center gap-1 rounded-full border border-white/15 bg-[#0B0F17]/75 p-1 shadow-xl shadow-black/40 backdrop-blur-xl sm:left-6"
          >
            {LIGHTING_OPTIONS.map(({ id, label, Icon }) => {
              const isActive = lightingMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLightingMode(id)}
                  aria-pressed={isActive}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition-all ${
                    isActive
                      ? "bg-gold text-[#0B0F17] shadow-[0_0_14px_rgba(212,175,55,0.45)]"
                      : "text-foreground/75 hover:bg-white/10 hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <HeroOverlay />
          <FloorPicker
            floors={BUILDING_FLOORS}
            selectedLevel={selectedLevel}
            hoveredLevel={hoveredLevel}
            onSelectFloor={setSelectedLevel}
            onHoverFloor={setHoveredLevel}
          />
          {selectedFloor && (
            <SelectedFloorCard
              floor={selectedFloor}
              onViewFloorPlan={() => setViewMode("floor")}
            />
          )}
        </>
      )}

      {/* Interactive Floor View (viewMode === 'floor') */}
      <AnimatePresence>
        {viewMode === "floor" && selectedFloor && (
          <FloorView
            key={selectedFloor.level}
            floor={selectedFloor}
            allFloors={BUILDING_FLOORS}
            onChangeFloor={(level) => {
              setSelectedLevel(level);
              setSelectedApartment(null);
            }}
            onBackToBuilding={handleBackToBuilding}
            onOpenApartment={handleOpenApartment}
          />
        )}
      </AnimatePresence>

      {/* Detailed Apartment Architectural Plan (viewMode === 'apartment') */}
      <AnimatePresence>
        {viewMode === "apartment" && selectedFloor && selectedApartment && (
          <ApartmentView
            key={selectedApartment.id}
            floor={selectedFloor}
            apartment={selectedApartment}
            onBackToBuilding={handleBackToBuilding}
            onBackToFloor={() => setViewMode("floor")}
            onStartTour={() => setViewMode("tour")}
            onBookViewing={handleBookFromApartment}
          />
        )}
      </AnimatePresence>

      {/* 360° Interactive Room Tour (viewMode === 'tour') */}
      <AnimatePresence>
        {viewMode === "tour" && selectedFloor && selectedApartment && (
          <TourView
            floor={selectedFloor}
            apartment={selectedApartment}
            onBackToBuilding={handleBackToBuilding}
            onBackToFloor={() => setViewMode("floor")}
            onBackToApartment={() => setViewMode("apartment")}
            onBookViewing={handleBookFromApartment}
          />
        )}
      </AnimatePresence>

      {/* About & Book a Viewing Modals */}
      <AnimatePresence>
        {activeModal === "about" && (
          <AboutModal
            onClose={() => setActiveModal(null)}
            onBookViewing={() => handleOpenTopNavModal("booking")}
          />
        )}
        {(activeModal === "booking" || activeModal === "contact") && (
          <BookViewingModal
            mode={activeModal}
            prefilledFloor={selectedFloor}
            prefilledUnit={bookingUnit}
            onClose={() => setActiveModal(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
