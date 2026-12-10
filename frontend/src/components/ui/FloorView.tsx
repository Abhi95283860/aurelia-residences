"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Bath,
  BedDouble,
  ChevronDown,
  ChevronRight,
  Compass,
  Maximize2,
  Sun,
} from "lucide-react";
import type { Apartment, FloorData } from "@/types/building";

interface FloorViewProps {
  floor: FloorData;
  allFloors: FloorData[];
  onChangeFloor: (level: number) => void;
  onBackToBuilding: () => void;
  onOpenApartment: (apartment: Apartment) => void;
}

interface UnitSlotGeometry {
  x: number;
  y: number;
  w: number;
  h: number;
  balcony: { x: number; y: number; w: number; h: number };
  innerDividers: Array<{ x1: number; y1: number; x2: number; y2: number }>;
  wingLabel: string;
}

const STANDARD_SLOT_GEOMETRY: Record<string, UnitSlotGeometry> = {
  A1: {
    x: 70,
    y: 70,
    w: 245,
    h: 185,
    balcony: { x: 70, y: 42, w: 245, h: 28 },
    innerDividers: [
      { x1: 200, y1: 70, x2: 200, y2: 255 },
      { x1: 70, y1: 185, x2: 200, y2: 185 },
      { x1: 200, y1: 155, x2: 315, y2: 155 },
    ],
    wingLabel: "NW Wing",
  },
  A2: {
    x: 445,
    y: 70,
    w: 245,
    h: 185,
    balcony: { x: 445, y: 42, w: 245, h: 28 },
    innerDividers: [
      { x1: 560, y1: 70, x2: 560, y2: 255 },
      { x1: 445, y1: 185, x2: 560, y2: 185 },
      { x1: 560, y1: 165, x2: 690, y2: 165 },
    ],
    wingLabel: "NE Wing",
  },
  B1: {
    x: 70,
    y: 305,
    w: 245,
    h: 185,
    balcony: { x: 70, y: 490, w: 245, h: 28 },
    innerDividers: [
      { x1: 200, y1: 305, x2: 200, y2: 490 },
      { x1: 70, y1: 375, x2: 200, y2: 375 },
      { x1: 200, y1: 395, x2: 315, y2: 395 },
    ],
    wingLabel: "SW Wing",
  },
  B2: {
    x: 445,
    y: 305,
    w: 245,
    h: 185,
    balcony: { x: 445, y: 490, w: 245, h: 28 },
    innerDividers: [
      { x1: 560, y1: 305, x2: 560, y2: 490 },
      { x1: 445, y1: 375, x2: 560, y2: 375 },
      { x1: 560, y1: 390, x2: 690, y2: 390 },
    ],
    wingLabel: "SE Wing",
  },
};

const PENTHOUSE_SLOT_GEOMETRY: Record<string, UnitSlotGeometry> = {
  PH1: {
    x: 65,
    y: 75,
    w: 255,
    h: 410,
    balcony: { x: 35, y: 75, w: 30, h: 410 },
    innerDividers: [
      { x1: 65, y1: 235, x2: 320, y2: 235 },
      { x1: 195, y1: 235, x2: 195, y2: 485 },
      { x1: 65, y1: 365, x2: 195, y2: 365 },
    ],
    wingLabel: "West Penthouse Wing",
  },
  PH2: {
    x: 440,
    y: 75,
    w: 255,
    h: 410,
    balcony: { x: 695, y: 75, w: 30, h: 410 },
    innerDividers: [
      { x1: 440, y1: 235, x2: 695, y2: 235 },
      { x1: 565, y1: 235, x2: 565, y2: 485 },
      { x1: 565, y1: 365, x2: 695, y2: 365 },
    ],
    wingLabel: "East Penthouse Wing",
  },
};

export function FloorView({
  floor,
  allFloors,
  onChangeFloor,
  onBackToBuilding,
  onOpenApartment,
}: FloorViewProps) {
  const defaultUnit =
    floor.apartments.find((apt) => apt.available) ?? floor.apartments[0];
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    defaultUnit?.id ?? ""
  );
  const lastPointerTypeRef = useRef<string>("mouse");

  const activeApartment =
    floor.apartments.find((apt) => apt.id === selectedUnitId) ??
    defaultUnit ??
    floor.apartments[0];

  const slotMap =
    floor.level === 12 ? PENTHOUSE_SLOT_GEOMETRY : STANDARD_SLOT_GEOMETRY;
  const orderedFloors = [...allFloors].sort((a, b) => b.level - a.level);

  const handleUnitClick = (apt: Apartment) => {
    if (
      lastPointerTypeRef.current === "touch" &&
      activeApartment?.id !== apt.id
    ) {
      setSelectedUnitId(apt.id);
      return;
    }
    onOpenApartment(apt);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="fixed inset-0 z-30 flex flex-col overflow-y-auto bg-[#0B0F17]/95 pt-16 backdrop-blur-2xl"
    >
      {/* Top Breadcrumb & Floor Switcher Bar */}
      <div className="border-b border-white/10 bg-[#0B0F17]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToBuilding}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-foreground/90 transition-colors hover:border-gold/50 hover:text-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to 3D Building</span>
            </button>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-foreground/60"
            >
              <button
                type="button"
                onClick={onBackToBuilding}
                className="cursor-pointer transition-colors hover:text-gold"
              >
                3D Building
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-foreground/40" />
              <span className="font-medium text-gold">{floor.name}</span>
            </nav>
          </div>

          {/* Quick Floor Switcher Dropdown */}
          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] uppercase tracking-[0.2em] text-foreground/50 sm:inline">
              Switch Level
            </span>
            <div className="relative">
              <select
                aria-label="Select floor level"
                value={floor.level}
                onChange={(e) => onChangeFloor(Number(e.target.value))}
                className="cursor-pointer appearance-none rounded-xl border border-gold/35 bg-[#131926] py-2 pr-9 pl-4 text-xs font-medium text-foreground outline-none transition-colors hover:border-gold focus:border-gold"
              >
                {orderedFloors.map((item) => (
                  <option key={item.level} value={item.level}>
                    {item.name} ({item.availableUnits}/{item.totalUnits} avail)
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-gold" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Floor Plate Content */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-6 px-5 py-6 sm:px-8 lg:grid-cols-12 lg:items-center">
        {/* Left/Center Architectural SVG Floor Plate */}
        <div className="flex flex-col rounded-3xl border border-white/10 bg-[#101622]/90 p-4 shadow-2xl sm:p-6 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
                Architectural Floor Plate
              </p>
              <h2 className="mt-0.5 text-xl font-light text-foreground sm:text-2xl">
                {floor.name}
              </h2>
            </div>

            {/* Availability Legend */}
            <div className="flex items-center gap-4 text-[11px] text-foreground/70">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm border border-gold bg-gold/25 shadow-[0_0_8px_rgba(212,175,55,0.45)]" />
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm border border-slate-600 bg-slate-800/70" />
                Reserved / Sold
              </span>
            </div>
          </div>

          {/* Interactive SVG Plate */}
          <div className="relative w-full overflow-hidden rounded-2xl border border-white/5 bg-[#090D14] p-2 sm:p-4">
            <svg
              viewBox="0 0 760 560"
              className="h-auto w-full select-none"
              role="img"
              aria-label={`${floor.name} interactive architectural floor plate`}
            >
              <defs>
                <pattern
                  id="architectural-grid"
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 20 0 L 0 0 0 20"
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.06)"
                    strokeWidth="0.75"
                  />
                </pattern>
                <pattern
                  id="balcony-hatch"
                  width="8"
                  height="8"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="8"
                    stroke="rgba(212, 175, 55, 0.22)"
                    strokeWidth="1"
                  />
                </pattern>
                <filter
                  id="gold-glow"
                  x="-15%"
                  y="-15%"
                  width="130%"
                  height="130%"
                >
                  <feDropShadow
                    dx="0"
                    dy="0"
                    stdDeviation="5"
                    floodColor="#D4AF37"
                    floodOpacity="0.35"
                  />
                </filter>
              </defs>

              {/* Background Architectural Grid */}
              <rect width="760" height="560" fill="url(#architectural-grid)" />

              {/* Outer Structural Podium / Floor Outline */}
              <rect
                x="56"
                y="60"
                width="648"
                height="440"
                rx="6"
                fill="rgba(15, 23, 42, 0.35)"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="1.5"
              />

              {/* Central Sky Corridor */}
              <rect
                x="320"
                y="70"
                width="120"
                height="420"
                fill="#121927"
                stroke="rgba(148, 163, 184, 0.22)"
                strokeWidth="1"
              />

              {/* Central Elevator & Stairwell Core */}
              <g>
                <rect
                  x="336"
                  y="195"
                  width="88"
                  height="170"
                  rx="4"
                  fill="#0B0F17"
                  stroke="rgba(212, 175, 55, 0.35)"
                  strokeWidth="1.2"
                />
                {/* Elevator Shafts */}
                <rect
                  x="346"
                  y="208"
                  width="30"
                  height="32"
                  fill="#172030"
                  stroke="rgba(148, 163, 184, 0.35)"
                  strokeWidth="1"
                />
                <line
                  x1="346"
                  y1="208"
                  x2="376"
                  y2="240"
                  stroke="rgba(148, 163, 184, 0.25)"
                  strokeWidth="0.8"
                />
                <line
                  x1="376"
                  y1="208"
                  x2="346"
                  y2="240"
                  stroke="rgba(148, 163, 184, 0.25)"
                  strokeWidth="0.8"
                />

                <rect
                  x="384"
                  y="208"
                  width="30"
                  height="32"
                  fill="#172030"
                  stroke="rgba(148, 163, 184, 0.35)"
                  strokeWidth="1"
                />
                <line
                  x1="384"
                  y1="208"
                  x2="414"
                  y2="240"
                  stroke="rgba(148, 163, 184, 0.25)"
                  strokeWidth="0.8"
                />
                <line
                  x1="414"
                  y1="208"
                  x2="384"
                  y2="240"
                  stroke="rgba(148, 163, 184, 0.25)"
                  strokeWidth="0.8"
                />

                {/* Lobby Label */}
                <text
                  x="380"
                  y="264"
                  textAnchor="middle"
                  fill="#D4AF37"
                  fontSize="9"
                  fontWeight="600"
                  letterSpacing="2"
                >
                  LIFT CORE
                </text>
                <text
                  x="380"
                  y="278"
                  textAnchor="middle"
                  fill="rgba(248, 250, 252, 0.55)"
                  fontSize="8"
                  letterSpacing="1.2"
                >
                  SKY LOBBY
                </text>

                {/* Stairwell Treads */}
                <rect
                  x="346"
                  y="296"
                  width="68"
                  height="54"
                  fill="#141C2B"
                  stroke="rgba(148, 163, 184, 0.3)"
                  strokeWidth="1"
                />
                {[0, 1, 2, 3, 4, 5].map((step) => (
                  <line
                    key={step}
                    x1="346"
                    y1={305 + step * 8}
                    x2="414"
                    y2={305 + step * 8}
                    stroke="rgba(148, 163, 184, 0.25)"
                    strokeWidth="0.8"
                  />
                ))}
              </g>

              {/* Clickable Apartment Units */}
              {floor.apartments.map((apt) => {
                const geom = slotMap[apt.code];
                if (!geom) return null;
                const isActive = activeApartment?.id === apt.id;
                const fill = apt.available
                  ? isActive
                    ? "rgba(212, 175, 55, 0.22)"
                    : "rgba(212, 175, 55, 0.08)"
                  : isActive
                    ? "rgba(71, 85, 105, 0.38)"
                    : "rgba(30, 41, 59, 0.45)";
                const stroke = apt.available
                  ? isActive
                    ? "#F0CE62"
                    : "#D4AF37"
                  : isActive
                    ? "#94A3B8"
                    : "#475569";

                return (
                  <g
                    key={apt.id}
                    className="cursor-pointer transition-opacity"
                    filter={apt.available && isActive ? "url(#gold-glow)" : undefined}
                    onPointerDown={(e) => {
                      lastPointerTypeRef.current = e.pointerType;
                    }}
                    onMouseEnter={() => setSelectedUnitId(apt.id)}
                    onClick={() => handleUnitClick(apt)}
                  >
                    {/* Balcony Hatching */}
                    <rect
                      x={geom.balcony.x}
                      y={geom.balcony.y}
                      width={geom.balcony.w}
                      height={geom.balcony.h}
                      fill="url(#balcony-hatch)"
                      stroke={stroke}
                      strokeOpacity={0.55}
                      strokeWidth="1"
                      strokeDasharray="3 2"
                    />

                    {/* Main Apartment Footprint */}
                    <rect
                      x={geom.x}
                      y={geom.y}
                      width={geom.w}
                      height={geom.h}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isActive ? 2.4 : 1.5}
                    />

                    {/* Subtle Architectural Interior Partition Lines */}
                    {geom.innerDividers.map((line, i) => (
                      <line
                        key={i}
                        x1={line.x1}
                        y1={line.y1}
                        x2={line.x2}
                        y2={line.y2}
                        stroke={
                          apt.available
                            ? "rgba(212, 175, 55, 0.25)"
                            : "rgba(148, 163, 184, 0.18)"
                        }
                        strokeWidth="1"
                      />
                    ))}

                    {/* Unit Label Badge */}
                    <text
                      x={geom.x + geom.w / 2}
                      y={geom.y + geom.h / 2 - 14}
                      textAnchor="middle"
                      fill={apt.available ? "#F8FAFC" : "#94A3B8"}
                      fontSize="16"
                      fontWeight="600"
                      letterSpacing="1"
                    >
                      Unit {apt.unitNumber}
                    </text>
                    <text
                      x={geom.x + geom.w / 2}
                      y={geom.y + geom.h / 2 + 6}
                      textAnchor="middle"
                      fill={apt.available ? "#D4AF37" : "#64748B"}
                      fontSize="11"
                      fontWeight="500"
                    >
                      {apt.type}
                    </text>
                    <text
                      x={geom.x + geom.w / 2}
                      y={geom.y + geom.h / 2 + 24}
                      textAnchor="middle"
                      fill="rgba(248, 250, 252, 0.6)"
                      fontSize="10"
                    >
                      {apt.areaSqFt.toLocaleString("en-US")} sq ft &bull;{" "}
                      {apt.available ? "Available" : "Reserved"}
                    </text>
                  </g>
                );
              })}

              {/* Compass North Indicator */}
              <g transform="translate(715, 45)">
                <circle
                  cx="0"
                  cy="0"
                  r="18"
                  fill="rgba(11, 15, 23, 0.8)"
                  stroke="rgba(212, 175, 55, 0.35)"
                  strokeWidth="1"
                />
                <path d="M 0 -11 L 4 3 L 0 0 L -4 3 Z" fill="#D4AF37" />
                <text
                  x="0"
                  y="13"
                  textAnchor="middle"
                  fill="rgba(248, 250, 252, 0.7)"
                  fontSize="7"
                  fontWeight="600"
                >
                  N
                </text>
              </g>
            </svg>
          </div>

          <p className="mt-3 text-center text-xs text-foreground/50">
            Hover or tap any residence to inspect specifications &bull; Click a
            unit to open its detailed architectural plan
          </p>
        </div>

        {/* Right Column: Floating Apartment Info Card + Unit Quick List */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          {activeApartment && (
            <motion.div
              key={activeApartment.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-3xl border border-gold/35 bg-[#131926]/90 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
                    Residence Overview
                  </p>
                  <h3 className="mt-1 text-xl font-medium text-foreground">
                    Unit {activeApartment.unitNumber} &bull;{" "}
                    {activeApartment.type}
                  </h3>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                    activeApartment.available
                      ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                      : "border border-slate-600/50 bg-slate-700/40 text-slate-300"
                  }`}
                >
                  {activeApartment.available ? "Available" : "Reserved"}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-[#0B0F17]/70 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                    <Maximize2 className="h-3.5 w-3.5 text-gold" />
                    <span>Total Area</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {activeApartment.areaSqFt.toLocaleString("en-US")} sq ft
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0B0F17]/70 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                    <Sun className="h-3.5 w-3.5 text-gold" />
                    <span>Orientation</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {activeApartment.orientation}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0B0F17]/70 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                    <BedDouble className="h-3.5 w-3.5 text-gold" />
                    <span>Bedrooms</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {activeApartment.bedrooms} Bedrooms
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0B0F17]/70 p-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                    <Bath className="h-3.5 w-3.5 text-gold" />
                    <span>Baths / Balconies</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {activeApartment.bathrooms} BA &bull;{" "}
                    {activeApartment.balconies} Balc.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-foreground/50">
                    Asking Price
                  </span>
                  <p className="text-lg font-semibold text-gold">
                    {activeApartment.price}
                  </p>
                </div>
                <Compass className="h-5 w-5 text-gold/50" />
              </div>

              <button
                type="button"
                onClick={() => onOpenApartment(activeApartment)}
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0F17] shadow-[0_0_24px_rgba(212,175,55,0.28)] transition-all hover:bg-[#e3be47]"
              >
                <span>View Apartment Plan</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {/* Unit Quick-Select List */}
          <div className="rounded-2xl border border-white/10 bg-[#101622]/85 p-4">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground/55">
              All Units on {floor.name}
            </p>
            <div className="space-y-2">
              {floor.apartments.map((apt) => {
                const isSelected = activeApartment?.id === apt.id;
                return (
                  <button
                    key={apt.id}
                    type="button"
                    onMouseEnter={() => setSelectedUnitId(apt.id)}
                    onClick={() => setSelectedUnitId(apt.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      isSelected
                        ? "border-gold/60 bg-gold/15"
                        : "border-white/5 bg-white/[0.03] hover:border-white/15"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Unit {apt.unitNumber}{" "}
                        <span className="font-normal text-foreground/65">
                          &bull; {apt.type}
                        </span>
                      </p>
                      <p className="text-[11px] text-foreground/50">
                        {apt.areaSqFt.toLocaleString("en-US")} sq ft &bull;{" "}
                        {apt.price}
                      </p>
                    </div>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        apt.available ? "bg-gold" : "bg-slate-600"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
