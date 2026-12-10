"use client";

import dynamic from "next/dynamic";
import type { TourRoomId } from "./RoomTour360";

interface RoomTourCanvasProps {
  activeRoom: TourRoomId;
  activeRoomLabel?: string;
  onUserInteract?: () => void;
}

const DynamicRoomTour360 = dynamic(() => import("./RoomTour360"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#0B0F17]">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
      <p className="mt-3 text-xs uppercase tracking-[0.28em] text-foreground/60">
        Preparing 360&deg; Viewer
      </p>
    </div>
  ),
});

export function RoomTourCanvas(props: RoomTourCanvasProps) {
  return <DynamicRoomTour360 {...props} />;
}
