"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { Billboard, OrbitControls, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";

export type TourRoomId =
  | "living-kitchen"
  | "master-bedroom"
  | "skyline-balcony";

export interface HotspotItem {
  id: string;
  title: string;
  description: string;
  position: [number, number, number];
}

export interface TourRoomConfig {
  id: TourRoomId;
  defaultLabel: string;
  panoramaUrl: string;
  hotspots: HotspotItem[];
}

export const TOUR_ROOMS: TourRoomConfig[] = [
  {
    id: "living-kitchen",
    defaultLabel: "Living + Kitchen",
    panoramaUrl: "/panoramas/living-kitchen.jpg",
    hotspots: [
      {
        id: "island",
        title: "Italian Marble Island",
        description:
          "Book-matched Calacatta Gold waterfall counter with concealed induction & integrated wine column.",
        position: [5.0, -0.9, -3.6],
      },
      {
        id: "skyline-glass",
        title: "Floor-to-Ceiling Skyline Glass",
        description:
          "Triple-glazed acoustic curtain wall framing unobstructed metropolitan views.",
        position: [-5.2, 0.5, -3.5],
      },
      {
        id: "lounge",
        title: "Architectural Cove Lighting",
        description:
          "Warm 2700K recessed ceiling coves paired with wide-plank European white oak flooring.",
        position: [1.5, -0.6, 5.9],
      },
    ],
  },
  {
    id: "master-bedroom",
    defaultLabel: "Master Bedroom",
    panoramaUrl: "/panoramas/master-bedroom.jpg",
    hotspots: [
      {
        id: "suite-glass",
        title: "Floor-to-Ceiling Skyline Glass",
        description:
          "Motorized sheer & blackout drapery overlooking the illuminated skyline.",
        position: [-5.2, 0.4, -3.5],
      },
      {
        id: "king-platform",
        title: "Bespoke Suite Sanctuary",
        description:
          "Custom fluted walnut paneling with integrated bedside brass reading sconces.",
        position: [4.9, -0.8, -3.2],
      },
      {
        id: "suite-ceiling",
        title: "Acoustic Coffered Ceiling",
        description:
          "Whisper-quiet climate control and circadian ambient dimming presets.",
        position: [1.8, 1.6, 5.6],
      },
    ],
  },
  {
    id: "skyline-balcony",
    defaultLabel: "Skyline Balcony",
    panoramaUrl: "/panoramas/skyline-balcony.jpg",
    hotspots: [
      {
        id: "glass-balustrade",
        title: "Frameless Glass Balustrade",
        description:
          "Low-iron laminated structural glass railing engineered for uninterrupted panoramic vistas.",
        position: [0.4, -0.5, -6.1],
      },
      {
        id: "travertine-deck",
        title: "Heated Travertine Terrace",
        description:
          "Slip-resistant architectural limestone pavers with recessed perimeter step illumination.",
        position: [4.8, -1.3, -3.4],
      },
      {
        id: "horizon-view",
        title: "270° Metropolitan Horizon",
        description:
          "Elevated open-air sanctuary crafted for twilight entertaining above the skyline.",
        position: [-4.6, 0.7, -3.8],
      },
    ],
  },
];

// Module-level texture cache so preloaded panoramas survive StrictMode & re-entry instantaneously
const TEXTURE_CACHE = new Map<string, THREE.Texture>();
const FAILED_URLS = new Set<string>();

function preloadPanorama(
  url: string,
  onSuccess: (tex: THREE.Texture) => void,
  onError: () => void
) {
  const cached = TEXTURE_CACHE.get(url);
  if (cached) {
    onSuccess(cached);
    return;
  }
  if (FAILED_URLS.has(url)) {
    onError();
    return;
  }

  const loader = new THREE.TextureLoader();
  loader.load(
    url,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.repeat.x = -1;
      texture.offset.x = 1;
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;
      TEXTURE_CACHE.set(url, texture);
      onSuccess(texture);
    },
    undefined,
    () => {
      FAILED_URLS.add(url);
      onError();
    }
  );
}

interface RoomTour360Props {
  activeRoom: TourRoomId;
  activeRoomLabel?: string;
  onUserInteract?: () => void;
}

function Fallback3DRoom({ activeRoom }: { activeRoom: TourRoomId }) {
  const isLiving = activeRoom === "living-kitchen";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#1f2530" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.5, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#151b26" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.8, -8.5]}>
        <boxGeometry args={[18, 7.6, 0.3]} />
        <meshStandardMaterial
          color="#0f172a"
          roughness={0.15}
          metalness={0.7}
          transparent
          opacity={0.7}
        />
      </mesh>
      <mesh position={[0, 0.8, 8.5]}>
        <boxGeometry args={[18, 7.6, 0.3]} />
        <meshStandardMaterial color="#1b2230" roughness={0.8} />
      </mesh>
      <mesh position={[-8.5, 0.8, 0]}>
        <boxGeometry args={[0.3, 7.6, 17]} />
        <meshStandardMaterial color="#19202d" roughness={0.8} />
      </mesh>
      <mesh position={[8.5, 0.8, 0]}>
        <boxGeometry args={[0.3, 7.6, 17]} />
        <meshStandardMaterial color="#19202d" roughness={0.8} />
      </mesh>
      {isLiving ? (
        <mesh position={[3.2, -2.1, -3.2]}>
          <boxGeometry args={[4.2, 1.5, 1.8]} />
          <meshStandardMaterial color="#d6d3cd" roughness={0.3} />
        </mesh>
      ) : (
        <mesh position={[2.8, -2.2, -2.8]}>
          <boxGeometry args={[4.4, 1.2, 5.0]} />
          <meshStandardMaterial color="#2a3140" roughness={0.8} />
        </mesh>
      )}
    </group>
  );
}

interface HotspotPinProps {
  hotspot: HotspotItem;
  isOpen: boolean;
  onSelect: () => void;
  onHoverChange: (hovered: boolean) => void;
}

function HotspotPin({
  hotspot,
  isOpen,
  onSelect,
  onHoverChange,
}: HotspotPinProps) {
  const pillWidth = Math.max(1.5, hotspot.title.length * 0.088 + 0.45);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange(true);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverChange(false);
  };

  return (
    <Billboard position={hotspot.position} follow>
      <group
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        {/* Outer Gold Beacon Ring */}
        <mesh>
          <ringGeometry args={[0.21, 0.29, 24]} />
          <meshBasicMaterial
            color="#D4AF37"
            transparent
            opacity={isOpen ? 1 : 0.8}
          />
        </mesh>

        {/* Beacon Backdrop Disc */}
        <mesh position={[0, 0, -0.005]}>
          <circleGeometry args={[0.21, 24]} />
          <meshBasicMaterial
            color={isOpen ? "#D4AF37" : "#0B0F17"}
            transparent
            opacity={0.92}
          />
        </mesh>

        {/* Center Dot */}
        <mesh position={[0, 0, 0.01]}>
          <circleGeometry args={[0.075, 16]} />
          <meshBasicMaterial color={isOpen ? "#0B0F17" : "#D4AF37"} />
        </mesh>

        {/* Native WebGL Pill Label */}
        <group position={[0, -0.48, 0]}>
          <RoundedBox
            args={[pillWidth + 0.04, 0.34, 0.01]}
            radius={0.09}
            smoothness={3}
          >
            <meshBasicMaterial
              color="#D4AF37"
              transparent
              opacity={isOpen ? 0.9 : 0.45}
            />
          </RoundedBox>
          <RoundedBox
            args={[pillWidth, 0.3, 0.02]}
            radius={0.08}
            smoothness={3}
            position={[0, 0, 0.005]}
          >
            <meshBasicMaterial color="#0B0F17" transparent opacity={0.9} />
          </RoundedBox>
          <Text
            position={[0, 0, 0.02]}
            fontSize={0.125}
            color={isOpen ? "#D4AF37" : "#F8FAFC"}
            anchorX="center"
            anchorY="middle"
          >
            {hotspot.title}
          </Text>
        </group>
      </group>
    </Billboard>
  );
}

export default function RoomTour360({
  activeRoom,
  activeRoomLabel,
  onUserInteract,
}: RoomTour360Props) {
  const room =
    TOUR_ROOMS.find((item) => item.id === activeRoom) ?? TOUR_ROOMS[0];
  const isMountedRef = useRef(true);

  const [texturesByUrl, setTexturesByUrl] = useState<
    Record<string, THREE.Texture>
  >(() => {
    const initial: Record<string, THREE.Texture> = {};
    TOUR_ROOMS.forEach((item) => {
      const cached = TEXTURE_CACHE.get(item.panoramaUrl);
      if (cached) initial[item.panoramaUrl] = cached;
    });
    return initial;
  });

  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    TOUR_ROOMS.forEach((item) => {
      if (FAILED_URLS.has(item.panoramaUrl)) initial[item.panoramaUrl] = true;
    });
    return initial;
  });

  const [hotspotByRoom, setHotspotByRoom] = useState<
    Partial<Record<TourRoomId, string | null>>
  >({});
  const [hoveredHotspot, setHoveredHotspot] = useState(false);

  const openHotspotId =
    room.id in hotspotByRoom
      ? (hotspotByRoom[room.id] ?? null)
      : (room.hotspots[0]?.id ?? null);

  const setRoomHotspot = (id: string | null) => {
    setHotspotByRoom((prev) => ({ ...prev, [room.id]: id }));
  };

  // Preload all 3 room panoramas immediately so room switching is instantaneous
  useEffect(() => {
    isMountedRef.current = true;
    TOUR_ROOMS.forEach((item) => {
      preloadPanorama(
        item.panoramaUrl,
        (texture) => {
          if (isMountedRef.current) {
            setTexturesByUrl((prev) =>
              prev[item.panoramaUrl] === texture
                ? prev
                : { ...prev, [item.panoramaUrl]: texture }
            );
          }
        },
        () => {
          if (isMountedRef.current) {
            setFailedUrls((prev) =>
              prev[item.panoramaUrl]
                ? prev
                : { ...prev, [item.panoramaUrl]: true }
            );
          }
        }
      );
    });
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    document.body.style.cursor = hoveredHotspot ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hoveredHotspot]);

  const activeTexture = texturesByUrl[room.panoramaUrl] ?? null;
  const useFallback = Boolean(failedUrls[room.panoramaUrl]);
  const isLoading = !activeTexture && !useFallback;

  const activeHotspot =
    room.hotspots.find((item) => item.id === openHotspotId) ?? null;

  return (
    <div
      className="relative h-full w-full cursor-grab active:cursor-grabbing"
      onPointerDown={() => onUserInteract?.()}
    >
      <Canvas
        dpr={[1, 1.25]}
        camera={{ position: [0, 0, 1.0], fov: 72, near: 0.1, far: 100 }}
        gl={{
          antialias: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
        onPointerMissed={() => setRoomHotspot(null)}
      >
        <color attach="background" args={["#0B0F17"]} />

        {useFallback ? (
          <>
            <ambientLight intensity={0.85} />
            <pointLight position={[0, 4, 0]} intensity={12} color="#fff1d6" />
            <Fallback3DRoom activeRoom={activeRoom} />
          </>
        ) : activeTexture ? (
          <mesh>
            <sphereGeometry args={[10, 32, 24]} />
            <meshBasicMaterial map={activeTexture} side={THREE.BackSide} />
          </mesh>
        ) : null}

        {!isLoading &&
          room.hotspots.map((hotspot) => (
            <HotspotPin
              key={`${room.id}-${hotspot.id}`}
              hotspot={hotspot}
              isOpen={openHotspotId === hotspot.id}
              onSelect={() =>
                setRoomHotspot(
                  openHotspotId === hotspot.id ? null : hotspot.id
                )
              }
              onHoverChange={setHoveredHotspot}
            />
          ))}

        <OrbitControls
          makeDefault
          target={[0, 0, 0]}
          enableZoom
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={-0.65}
          minDistance={0.1}
          maxDistance={2}
          onStart={() => onUserInteract?.()}
        />
      </Canvas>

      {/* Active Hotspot Tooltip Card in Standard React UI (outside Canvas) */}
      {!isLoading && activeHotspot && (
        <div className="fixed bottom-24 left-6 z-20 max-w-xs rounded-2xl border border-gold/45 bg-[#0B0F17]/88 p-4 shadow-2xl backdrop-blur-xl sm:bottom-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
                Architectural Detail
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {activeHotspot.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRoomHotspot(null)}
              aria-label="Dismiss detail"
              className="cursor-pointer rounded-md px-1.5 py-0.5 text-xs text-foreground/55 transition-colors hover:bg-white/10 hover:text-foreground"
            >
              &times;
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">
            {activeHotspot.description}
          </p>
        </div>
      )}

      {/* Fast Loading Overlay */}
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#0B0F17]/85 backdrop-blur-md">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
          <p className="mt-3 text-xs font-medium uppercase tracking-[0.28em] text-gold">
            Loading 360&deg; Panorama
          </p>
          <p className="mt-1 text-xs text-foreground/60">
            {activeRoomLabel || room.defaultLabel}
          </p>
        </div>
      )}
    </div>
  );
}
