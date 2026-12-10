"use client";

import dynamic from "next/dynamic";
import type { FloorData, LightingMode } from "@/types/building";

interface BuildingCanvasProps {
  floors: FloorData[];
  selectedLevel: number;
  hoveredLevel: number | null;
  lightingMode: LightingMode;
  onSelectFloor: (level: number) => void;
  onHoverFloor: (level: number | null) => void;
  showLabels?: boolean;
}

const DynamicBuildingScene = dynamic(() => import("./BuildingScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-background">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
      <p className="mt-4 text-xs uppercase tracking-[0.3em] text-foreground/60">
        Initializing 3D Architecture
      </p>
    </div>
  ),
});

export function BuildingCanvas(props: BuildingCanvasProps) {
  return <DynamicBuildingScene {...props} />;
}
