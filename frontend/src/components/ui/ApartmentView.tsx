"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  ChevronRight,
  Compass,
  Eye,
  Layers,
  Maximize2,
} from "lucide-react";
import type { Apartment, FloorData, RoomSpec } from "@/types/building";

interface ApartmentViewProps {
  floor: FloorData;
  apartment: Apartment;
  onBackToBuilding: () => void;
  onBackToFloor: () => void;
  onStartTour: () => void;
  onBookViewing: (apartment: Apartment) => void;
}

const BLUEPRINT_SCALE = 7.2;
const BLUEPRINT_OFFSET_X = 40;
const BLUEPRINT_OFFSET_Y = 30;

function toSvgCoords(room: RoomSpec) {
  return {
    x: BLUEPRINT_OFFSET_X + room.rect.x * BLUEPRINT_SCALE,
    y: BLUEPRINT_OFFSET_Y + room.rect.y * BLUEPRINT_SCALE,
    w: room.rect.w * BLUEPRINT_SCALE,
    h: room.rect.h * BLUEPRINT_SCALE,
  };
}

function getDoorPath(door: NonNullable<RoomSpec["door"]>): {
  hingeX: number;
  hingeY: number;
  leafX: number;
  leafY: number;
  arcPath: string;
} {
  const cx = BLUEPRINT_OFFSET_X + door.x * BLUEPRINT_SCALE;
  const cy = BLUEPRINT_OFFSET_Y + door.y * BLUEPRINT_SCALE;
  const r = door.radius * BLUEPRINT_SCALE;

  switch (door.orientation) {
    case "ne":
      return {
        hingeX: cx,
        hingeY: cy,
        leafX: cx,
        leafY: cy - r,
        arcPath: `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`,
      };
    case "nw":
      return {
        hingeX: cx,
        hingeY: cy,
        leafX: cx,
        leafY: cy - r,
        arcPath: `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx - r} ${cy}`,
      };
    case "se":
      return {
        hingeX: cx,
        hingeY: cy,
        leafX: cx,
        leafY: cy + r,
        arcPath: `M ${cx} ${cy + r} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`,
      };
    case "sw":
      return {
        hingeX: cx,
        hingeY: cy,
        leafX: cx,
        leafY: cy + r,
        arcPath: `M ${cx} ${cy + r} A ${r} ${r} 0 0 1 ${cx - r} ${cy}`,
      };
  }
}

function getRoomFill(kind: RoomSpec["kind"]): string {
  switch (kind) {
    case "living":
      return "rgba(212, 175, 55, 0.06)";
    case "bedroom":
      return "rgba(248, 250, 252, 0.03)";
    case "kitchen":
      return "rgba(56, 189, 248, 0.04)";
    case "bath":
      return "rgba(148, 163, 184, 0.07)";
    case "foyer":
      return "rgba(212, 175, 55, 0.03)";
    case "balcony":
      return "url(#blueprint-balcony-hatch)";
  }
}

export function ApartmentView({
  floor,
  apartment,
  onBackToBuilding,
  onBackToFloor,
  onStartTour,
  onBookViewing,
}: ApartmentViewProps) {
  const interiorRooms = apartment.rooms.filter((r) => r.kind !== "balcony");
  const balconyRooms = apartment.rooms.filter((r) => r.kind === "balcony");

  // Compute outer structural envelope around interior rooms
  const minX = Math.min(...interiorRooms.map((r) => toSvgCoords(r).x));
  const minY = Math.min(...interiorRooms.map((r) => toSvgCoords(r).y));
  const maxX = Math.max(
    ...interiorRooms.map((r) => toSvgCoords(r).x + toSvgCoords(r).w)
  );
  const maxY = Math.max(
    ...interiorRooms.map((r) => toSvgCoords(r).y + toSvgCoords(r).h)
  );

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="fixed inset-0 z-30 flex flex-col overflow-y-auto bg-[#0B0F17]/95 pt-16 backdrop-blur-2xl"
    >
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-white/10 bg-[#0B0F17]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackToFloor}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-semibold text-gold transition-colors hover:bg-gold hover:text-[#0B0F17]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Floor View</span>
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
              <button
                type="button"
                onClick={onBackToFloor}
                className="cursor-pointer transition-colors hover:text-gold"
              >
                {floor.name}
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-foreground/40" />
              <span className="font-medium text-gold">
                Unit {apartment.unitNumber}
              </span>
            </nav>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              apartment.available
                ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                : "border border-slate-600/50 bg-slate-700/40 text-slate-300"
            }`}
          >
            {apartment.available ? "Available for Acquisition" : "Reserved"}
          </span>
        </div>
      </div>

      {/* Main Content: Architectural Blueprint + Specs Panel */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-6 px-5 py-6 sm:px-8 lg:grid-cols-12 lg:items-start">
        {/* Left/Center Architectural Blueprint */}
        <div className="rounded-3xl border border-white/10 bg-[#101622]/95 p-4 shadow-2xl sm:p-6 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
                Architectural Blueprint
              </p>
              <h2 className="mt-0.5 text-xl font-light text-foreground sm:text-2xl">
                Unit {apartment.unitNumber} &mdash; {apartment.type}
              </h2>
            </div>
            <span className="rounded-lg border border-white/10 bg-[#0B0F17] px-3 py-1 font-mono text-[11px] text-foreground/65">
              TYPE {apartment.code} &bull; {apartment.orientation.toUpperCase()}
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gold/20 bg-[#080C13] p-2 sm:p-4">
            <svg
              viewBox="0 0 800 760"
              className="h-auto w-full select-none"
              role="img"
              aria-label={`Architectural blueprint for Unit ${apartment.unitNumber}`}
            >
              <defs>
                <pattern
                  id="blueprint-grid"
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.07)"
                    strokeWidth="0.75"
                  />
                </pattern>
                <pattern
                  id="blueprint-balcony-hatch"
                  width="10"
                  height="10"
                  patternTransform="rotate(45 0 0)"
                  patternUnits="userSpaceOnUse"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="10"
                    stroke="rgba(212, 175, 55, 0.28)"
                    strokeWidth="1.1"
                  />
                </pattern>
              </defs>

              {/* Blueprint CAD Grid */}
              <rect width="800" height="760" fill="url(#blueprint-grid)" />

              {/* Outer Blueprint Frame */}
              <rect
                x="16"
                y="16"
                width="768"
                height="728"
                fill="none"
                stroke="rgba(212, 175, 55, 0.25)"
                strokeWidth="1"
              />

              {/* Balcony & Terrace Zones with Hatching + Glass Rail */}
              {balconyRooms.map((room) => {
                const { x, y, w, h } = toSvgCoords(room);
                return (
                  <g key={room.id}>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      fill="url(#blueprint-balcony-hatch)"
                      stroke="#D4AF37"
                      strokeOpacity={0.65}
                      strokeWidth="1.5"
                      strokeDasharray="6 3"
                    />
                    {/* Glazing mullion dots along terrace edge */}
                    <line
                      x1={x}
                      y1={y + 4}
                      x2={x + w}
                      y2={y + 4}
                      stroke="rgba(56, 189, 248, 0.55)"
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + w / 2}
                      y={y + h / 2 - 2}
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="12"
                      fontWeight="600"
                    >
                      {room.name}
                    </text>
                    <text
                      x={x + w / 2}
                      y={y + h / 2 + 14}
                      textAnchor="middle"
                      fill="#D4AF37"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {room.dimensions}
                    </text>
                  </g>
                );
              })}

              {/* Interior Rooms & Partition Walls */}
              {interiorRooms.map((room) => {
                const { x, y, w, h } = toSvgCoords(room);
                const door = room.door ? getDoorPath(room.door) : null;

                return (
                  <g key={room.id}>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      fill={getRoomFill(room.kind)}
                      stroke="#CBD5E1"
                      strokeOpacity={0.75}
                      strokeWidth="2.2"
                    />

                    {/* Subtle architectural furniture hint for Living / Kitchen / Master */}
                    {room.kind === "kitchen" && (
                      <rect
                        x={x + 12}
                        y={y + 12}
                        width={Math.min(w - 24, 96)}
                        height={18}
                        fill="none"
                        stroke="rgba(56, 189, 248, 0.35)"
                        strokeWidth="1"
                        strokeDasharray="3 2"
                      />
                    )}
                    {room.kind === "living" && (
                      <rect
                        x={x + w * 0.22}
                        y={y + h * 0.22}
                        width={w * 0.56}
                        height={h * 0.52}
                        rx="6"
                        fill="none"
                        stroke="rgba(212, 175, 55, 0.16)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                    )}

                    {/* Door Swing Arc */}
                    {door && (
                      <g>
                        <line
                          x1={door.hingeX}
                          y1={door.hingeY}
                          x2={door.leafX}
                          y2={door.leafY}
                          stroke="#D4AF37"
                          strokeWidth="1.6"
                        />
                        <path
                          d={door.arcPath}
                          fill="none"
                          stroke="rgba(212, 175, 55, 0.6)"
                          strokeWidth="1.1"
                          strokeDasharray="3 2"
                        />
                      </g>
                    )}

                    {/* Room Label & Dimensions */}
                    <text
                      x={x + w / 2}
                      y={y + h / 2 - 4}
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize={w < 140 ? "11" : "14"}
                      fontWeight="600"
                    >
                      {room.name}
                    </text>
                    <text
                      x={x + w / 2}
                      y={y + h / 2 + 14}
                      textAnchor="middle"
                      fill="#D4AF37"
                      fontSize={w < 140 ? "10" : "12"}
                      fontFamily="monospace"
                    >
                      {room.dimensions}
                    </text>
                  </g>
                );
              })}

              {/* Thick Outer Structural Envelope + Curtain-Wall Glazing */}
              <rect
                x={minX}
                y={minY}
                width={maxX - minX}
                height={maxY - minY}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="4.5"
              />
              {/* Top & Right Facade Window Glazing Double Lines */}
              <line
                x1={minX + 24}
                y1={minY}
                x2={maxX - 24}
                y2={minY}
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
              <line
                x1={maxX}
                y1={minY + 24}
                x2={maxX}
                y2={maxY - 24}
                stroke="#38BDF8"
                strokeWidth="2.5"
              />

              {/* Blueprint Footer Title Block & Scale Bar */}
              <g transform="translate(36, 692)">
                <rect
                  x="0"
                  y="0"
                  width="728"
                  height="38"
                  fill="#0B0F17"
                  stroke="rgba(212, 175, 55, 0.35)"
                  strokeWidth="1"
                />
                <text
                  x="16"
                  y="23"
                  fill="#D4AF37"
                  fontSize="11"
                  fontWeight="600"
                  letterSpacing="2"
                >
                  AURELIA RESIDENCES &bull; {floor.name.toUpperCase()} &bull;
                  UNIT {apartment.unitNumber}
                </text>
                {/* Scale Bar */}
                <g transform="translate(560, 12)">
                  <line
                    x1="0"
                    y1="10"
                    x2="120"
                    y2="10"
                    stroke="#F8FAFC"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="0"
                    y1="5"
                    x2="0"
                    y2="15"
                    stroke="#F8FAFC"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="60"
                    y1="6"
                    x2="60"
                    y2="14"
                    stroke="#F8FAFC"
                    strokeWidth="1.2"
                  />
                  <line
                    x1="120"
                    y1="5"
                    x2="120"
                    y2="15"
                    stroke="#F8FAFC"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="3"
                    fill="rgba(248, 250, 252, 0.7)"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    0 ft
                  </text>
                  <text
                    x="53"
                    y="3"
                    fill="rgba(248, 250, 252, 0.7)"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    10
                  </text>
                  <text
                    x="110"
                    y="3"
                    fill="rgba(248, 250, 252, 0.7)"
                    fontSize="8"
                    fontFamily="monospace"
                  >
                    20 ft
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </div>

        {/* Right Luxury Specs Panel */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <div className="rounded-3xl border border-gold/35 bg-[#131926]/95 p-6 shadow-2xl">
            <div className="border-b border-white/10 pb-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
                {floor.name}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h3 className="text-2xl font-light text-foreground">
                  Unit {apartment.unitNumber}
                </h3>
                <span className="text-lg font-semibold text-gold">
                  {apartment.price}
                </span>
              </div>
              <p className="mt-1 text-sm text-foreground/70">
                {apartment.type}
              </p>
            </div>

            {/* Key Specifications Grid */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-[#0B0F17]/75 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                  <Maximize2 className="h-3.5 w-3.5 text-gold" />
                  <span>Area</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {apartment.areaSqFt.toLocaleString("en-US")} sq ft
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0F17]/75 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                  <Compass className="h-3.5 w-3.5 text-gold" />
                  <span>Orientation</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {apartment.orientation}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0F17]/75 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                  <BedDouble className="h-3.5 w-3.5 text-gold" />
                  <span>Bedrooms</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {apartment.bedrooms} Bedrooms
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#0B0F17]/75 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                  <Bath className="h-3.5 w-3.5 text-gold" />
                  <span>Bathrooms</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {apartment.bathrooms} Baths
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-white/10 bg-[#0B0F17]/75 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-foreground/55">
                    <Layers className="h-3.5 w-3.5 text-gold" />
                    <span>Private Balconies / Terraces</span>
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {apartment.balconies}{" "}
                    {apartment.balconies === 1 ? "Terrace" : "Terraces"}
                  </span>
                </div>
              </div>
            </div>

            {/* Prominent Action Buttons */}
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={onStartTour}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0F17] shadow-[0_0_24px_rgba(212,175,55,0.3)] transition-all hover:bg-[#e3be47]"
              >
                <Eye className="h-4 w-4" />
                <span>Take 360&deg; Room Tour</span>
              </button>

              <button
                type="button"
                onClick={() => onBookViewing(apartment)}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-gold/45 bg-gold/10 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold hover:text-[#0B0F17]"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a Viewing</span>
              </button>
            </div>
          </div>

          {/* Room Schedule Dimensions List */}
          <div className="rounded-2xl border border-white/10 bg-[#101622]/90 p-5">
            <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
              Interior Room Dimensions
            </h4>
            <div className="divide-y divide-white/5">
              {apartment.rooms.map((room) => (
                <div
                  key={room.id}
                  className="flex items-center justify-between py-2 text-xs"
                >
                  <span className="text-foreground/85">{room.name}</span>
                  <span className="font-mono text-foreground/60">
                    {room.dimensions}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
