"use client";

import { memo, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import {
  Billboard,
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
  Sky,
  Stars,
  Text,
} from "@react-three/drei";
import * as THREE from "three";
import type { FloorData, LightingMode } from "@/types/building";

interface BuildingSceneProps {
  floors: FloorData[];
  selectedLevel: number;
  hoveredLevel: number | null;
  lightingMode: LightingMode;
  onSelectFloor: (level: number) => void;
  onHoverFloor: (level: number | null) => void;
  showLabels?: boolean;
}

const FLOOR_HEIGHT = 1.04;
const TOWER_BASE_Y = 2.15;
const GOLD_HEX = "#D4AF37";

interface LightingPreset {
  background: string;
  fogColor: string;
  fogRange: [number, number];
  ground: string;
  podiumColor: string;
  plinthColor: string;
  slabColor: string;
  ambientIntensity: number;
  ambientColor: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  keyPos: [number, number, number];
  keyIntensity: number;
  keyColor: string;
  rimPos: [number, number, number];
  rimIntensity: number;
  rimColor: string;
  towerPointIntensity: number;
  poolColor: string;
  poolLightIntensity: number;
  poolEmissiveIntensity: number;
  baseGlassEmissive: number;
  baseGlassEmissiveColor: string;
  baseGlassColor: string;
  envIntensity: number;
}

const LIGHTING_PRESETS: Record<LightingMode, LightingPreset> = {
  day: {
    background: "#93C5FD",
    fogColor: "#BAE6FD",
    fogRange: [45, 115],
    ground: "#64748B",
    podiumColor: "#475569",
    plinthColor: "#334155",
    slabColor: "#94A3B8",
    ambientIntensity: 0.45,
    ambientColor: "#ffffff",
    hemiSky: "#BAE6FD",
    hemiGround: "#94A3B8",
    hemiIntensity: 1.4,
    keyPos: [25, 35, 20],
    keyIntensity: 2.8,
    keyColor: "#FFFBEB",
    rimPos: [-18, 22, -16],
    rimIntensity: 0.9,
    rimColor: "#E0F2FE",
    towerPointIntensity: 0.6,
    poolColor: "#06B6D4",
    poolLightIntensity: 0.4,
    poolEmissiveIntensity: 0.25,
    baseGlassEmissive: 0,
    baseGlassEmissiveColor: "#000000",
    baseGlassColor: "#386890",
    envIntensity: 1.5,
  },
  sunset: {
    background: "#C2410C",
    fogColor: "#7C2D12",
    fogRange: [35, 95],
    ground: "#2A1610",
    podiumColor: "#2C232A",
    plinthColor: "#211920",
    slabColor: "#473D47",
    ambientIntensity: 0.35,
    ambientColor: "#fed7aa",
    hemiSky: "#FDBA74",
    hemiGround: "#431407",
    hemiIntensity: 0.9,
    keyPos: [35, 8, -20],
    keyIntensity: 2.2,
    keyColor: "#FB923C",
    rimPos: [-20, 14, 18],
    rimIntensity: 0.7,
    rimColor: "#C084FC",
    towerPointIntensity: 2.2,
    poolColor: "#0EA5E9",
    poolLightIntensity: 2.2,
    poolEmissiveIntensity: 0.65,
    baseGlassEmissive: 0.25,
    baseGlassEmissiveColor: "#F59E0B",
    baseGlassColor: "#1E2233",
    envIntensity: 1.1,
  },
  night: {
    background: "#050814",
    fogColor: "#050814",
    fogRange: [35, 95],
    ground: "#050814",
    podiumColor: "#18202E",
    plinthColor: "#111722",
    slabColor: "#283142",
    ambientIntensity: 0.25,
    ambientColor: "#cbd5e1",
    hemiSky: "#1E293B",
    hemiGround: "#050814",
    hemiIntensity: 0.35,
    keyPos: [20, 28, 16],
    keyIntensity: 0.7,
    keyColor: "#93C5FD",
    rimPos: [-18, 14, -15],
    rimIntensity: 0.5,
    rimColor: "#60A5FA",
    towerPointIntensity: 3.6,
    poolColor: "#22D3EE",
    poolLightIntensity: 4.5,
    poolEmissiveIntensity: 1.35,
    baseGlassEmissive: 0.45,
    baseGlassEmissiveColor: "#F59E0B",
    baseGlassColor: "#141D2E",
    envIntensity: 0.85,
  },
};

interface TowerConfig {
  id: "A" | "B";
  label: string;
  position: [number, number, number];
  rotationY: number;
  width: number;
  depth: number;
}

const TOWERS: TowerConfig[] = [
  {
    id: "A",
    label: "Tower A",
    position: [-4.15, 0, -0.9],
    rotationY: 0.06,
    width: 4.5,
    depth: 4.3,
  },
  {
    id: "B",
    label: "Tower B",
    position: [4.15, 0, 0.55],
    rotationY: -0.06,
    width: 4.3,
    depth: 4.5,
  },
];

interface TreePlacement {
  position: [number, number, number];
  scale: number;
}

const TREE_PLACEMENTS: TreePlacement[] = [
  { position: [-9.2, 1.2, 4.8], scale: 1.05 },
  { position: [-8.4, 1.2, 1.8], scale: 0.88 },
  { position: [-9.1, 1.2, -3.9], scale: 1.12 },
  { position: [-6.6, 1.2, -5.8], scale: 0.94 },
  { position: [9.2, 1.2, 4.9], scale: 1.0 },
  { position: [8.6, 1.2, -1.2], scale: 0.92 },
  { position: [9.1, 1.2, -4.6], scale: 1.15 },
  { position: [6.4, 1.2, -5.7], scale: 0.85 },
  { position: [-1.4, 1.2, -5.5], scale: 0.95 },
  { position: [1.5, 1.2, -5.4], scale: 1.08 },
];

const StylizedTree = memo(function StylizedTree({
  position,
  scale,
}: TreePlacement) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.32, 1.05]} />
        <meshStandardMaterial color="#273040" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.9, 6]} />
        <meshStandardMaterial color="#3b2f26" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.32, 0]} castShadow>
        <coneGeometry args={[0.62, 1.05, 7]} />
        <meshStandardMaterial color="#1d3b32" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 1.82, 0]} castShadow>
        <coneGeometry args={[0.46, 0.85, 7]} />
        <meshStandardMaterial color="#24483d" roughness={0.82} flatShading />
      </mesh>
      <mesh position={[0, 2.24, 0]} castShadow>
        <coneGeometry args={[0.28, 0.6, 7]} />
        <meshStandardMaterial color="#2d574a" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
});

interface PodiumProps {
  groundColor: string;
  podiumColor: string;
  plinthColor: string;
  poolColor: string;
  poolLightIntensity: number;
  poolEmissiveIntensity: number;
}

const PodiumAndLandscape = memo(function PodiumAndLandscape({
  groundColor,
  podiumColor,
  plinthColor,
  poolColor,
  poolLightIntensity,
  poolEmissiveIntensity,
}: PodiumProps) {
  return (
    <group>
      {/* Surrounding Ground Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow
      >
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial
          color={groundColor}
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {/* Lower Stepped Plinth */}
      <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
        <boxGeometry args={[23.5, 0.44, 16.2]} />
        <meshStandardMaterial color={plinthColor} roughness={0.85} metalness={0.12} />
      </mesh>

      {/* Main Podium Terrace */}
      <mesh position={[0, 0.8, 0]} receiveShadow castShadow>
        <boxGeometry args={[21.2, 0.8, 14.2]} />
        <meshStandardMaterial color={podiumColor} roughness={0.8} metalness={0.15} />
      </mesh>

      {/* Podium Gold Edge Trim */}
      <mesh position={[0, 1.205, 0]}>
        <boxGeometry args={[21.24, 0.03, 14.24]} />
        <meshStandardMaterial
          color="#6f5a21"
          emissive={GOLD_HEX}
          emissiveIntensity={0.22}
          roughness={0.4}
          metalness={0.8}
        />
      </mesh>

      {/* Minimalist Pathways */}
      <mesh position={[0, 1.215, 1.4]} receiveShadow>
        <boxGeometry args={[16.8, 0.02, 1.65]} />
        <meshStandardMaterial color="#475569" roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.215, 4.7]} receiveShadow>
        <boxGeometry args={[1.8, 0.02, 5.2]} />
        <meshStandardMaterial color="#475569" roughness={0.75} metalness={0.1} />
      </mesh>

      {/* Podium Glass Atrium / Sky-Lobby Connecting Towers */}
      <group position={[0, 1.68, -0.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[13.6, 0.92, 5.6]} />
          <meshStandardMaterial
            color="#1e293b"
            roughness={0.18}
            metalness={0.75}
            transparent
            opacity={0.84}
          />
        </mesh>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[14.1, 0.14, 6.0]} />
          <meshStandardMaterial color={podiumColor} roughness={0.7} metalness={0.25} />
        </mesh>
      </group>

      {/* Infinity Pool */}
      <group position={[0, 1.18, 4.75]}>
        <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
          <boxGeometry args={[9.4, 0.14, 3.3]} />
          <meshStandardMaterial color="#161e2b" roughness={0.5} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.085, 0.06]}>
          <boxGeometry args={[8.9, 0.05, 2.95]} />
          <meshStandardMaterial
            color={poolColor}
            emissive="#22d3ee"
            emissiveIntensity={poolEmissiveIntensity}
            roughness={0.08}
            metalness={0.25}
          />
        </mesh>
        <pointLight
          position={[0, 0.9, 0]}
          color="#38bdf8"
          intensity={poolLightIntensity}
          distance={10}
          decay={2}
        />
      </group>

      {/* Stylized Low-Poly Trees */}
      {TREE_PLACEMENTS.map((tree, idx) => (
        <StylizedTree key={idx} position={tree.position} scale={tree.scale} />
      ))}
    </group>
  );
});

interface FloorMeshProps {
  level: number;
  tower: TowerConfig;
  isSelected: boolean;
  isHovered: boolean;
  slabColor: string;
  baseGlassColorHex: string;
  baseGlassEmissiveColorHex: string;
  baseGlassEmissive: number;
  envIntensity: number;
  onSelectFloor: (level: number) => void;
  onHoverFloor: (level: number | null) => void;
}

const FloorMesh = memo(function FloorMesh({
  level,
  tower,
  isSelected,
  isHovered,
  slabColor,
  baseGlassColorHex,
  baseGlassEmissiveColorHex,
  baseGlassEmissive,
  envIntensity,
  onSelectFloor,
  onHoverFloor,
}: FloorMeshProps) {
  const glassMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const trimMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const goldColor = useMemo(() => new THREE.Color(GOLD_HEX), []);
  const baseGlassColor = useMemo(
    () => new THREE.Color(baseGlassColorHex),
    [baseGlassColorHex]
  );
  const baseGlowColor = useMemo(
    () => new THREE.Color(baseGlassEmissiveColorHex),
    [baseGlassEmissiveColorHex]
  );
  const activeGlassColor = useMemo(() => new THREE.Color("#3b3014"), []);
  const baseTrimColor = useMemo(() => new THREE.Color("#2a3548"), []);

  const isPenthouse = level === 12;
  const levelIndex = level - 1;
  const yCenter = TOWER_BASE_Y + levelIndex * FLOOR_HEIGHT + FLOOR_HEIGHT / 2;

  const setback = isPenthouse ? 0.42 : level >= 9 ? 0.16 : 0;
  const slabWidth = tower.width - setback;
  const slabDepth = tower.depth - setback;
  const glassWidth = slabWidth - 0.34;
  const glassDepth = slabDepth - 0.34;
  const floorCoreHeight = isPenthouse ? FLOOR_HEIGHT * 1.15 : FLOOR_HEIGHT;

  useFrame((_, delta) => {
    const isHighlighted = isSelected || isHovered;
    const targetEmissive = isSelected
      ? 0.72
      : isHovered
        ? 0.48
        : baseGlassEmissive;
    const targetTrimEmissive = isSelected ? 1.15 : isHovered ? 0.8 : 0.0;
    const lerpSpeed = Math.min(1, delta * 12);

    if (glassMatRef.current) {
      glassMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        glassMatRef.current.emissiveIntensity,
        targetEmissive,
        lerpSpeed
      );
      glassMatRef.current.emissive.lerp(
        isHighlighted ? goldColor : baseGlowColor,
        lerpSpeed
      );
      glassMatRef.current.color.lerp(
        isHighlighted ? activeGlassColor : baseGlassColor,
        lerpSpeed
      );
    }

    if (trimMatRef.current) {
      trimMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        trimMatRef.current.emissiveIntensity,
        targetTrimEmissive,
        lerpSpeed
      );
      trimMatRef.current.color.lerp(
        isHighlighted ? goldColor : baseTrimColor,
        lerpSpeed
      );
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverFloor(level);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverFloor(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta <= 5) {
      onSelectFloor(level);
    }
  };

  return (
    <group
      position={[0, yCenter, 0]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Concrete Floor Slab */}
      <mesh
        position={[0, -floorCoreHeight / 2 + 0.08, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[slabWidth, 0.16, slabDepth]} />
        <meshStandardMaterial
          color={slabColor}
          roughness={0.78}
          metalness={0.18}
        />
      </mesh>

      {/* Glass Facade */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[glassWidth, floorCoreHeight - 0.18, glassDepth]} />
        <meshStandardMaterial
          ref={glassMatRef}
          color={baseGlassColorHex}
          emissive={baseGlassEmissiveColorHex}
          emissiveIntensity={baseGlassEmissive}
          roughness={0.12}
          metalness={0.84}
          envMapIntensity={envIntensity}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Recessed Balcony Trim & Perimeter Accent */}
      <mesh position={[0, -floorCoreHeight / 2 + 0.19, 0]}>
        <boxGeometry args={[slabWidth - 0.06, 0.06, slabDepth - 0.06]} />
        <meshStandardMaterial
          ref={trimMatRef}
          color="#2a3548"
          emissive={GOLD_HEX}
          emissiveIntensity={0}
          roughness={0.35}
          metalness={0.75}
        />
      </mesh>

      {/* Front & Rear Recessed Balcony Glazing Rails */}
      <mesh position={[0, -floorCoreHeight / 2 + 0.34, slabDepth / 2 - 0.08]}>
        <boxGeometry args={[glassWidth - 0.2, 0.22, 0.04]} />
        <meshStandardMaterial
          color="#1d283a"
          roughness={0.25}
          metalness={0.6}
          transparent
          opacity={0.75}
        />
      </mesh>
      <mesh position={[0, -floorCoreHeight / 2 + 0.34, -slabDepth / 2 + 0.08]}>
        <boxGeometry args={[glassWidth - 0.2, 0.22, 0.04]} />
        <meshStandardMaterial
          color="#1d283a"
          roughness={0.25}
          metalness={0.6}
          transparent
          opacity={0.75}
        />
      </mesh>
    </group>
  );
});

const TowerCrown = memo(function TowerCrown({
  tower,
  slabColor,
  showLabels,
}: {
  tower: TowerConfig;
  slabColor: string;
  showLabels: boolean;
}) {
  const crownY = TOWER_BASE_Y + 12 * FLOOR_HEIGHT + 0.35;
  return (
    <group position={[0, crownY, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[tower.width - 0.55, 0.24, tower.depth - 0.55]} />
        <meshStandardMaterial color={slabColor} roughness={0.65} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[tower.width - 1.5, 0.45, tower.depth - 1.5]} />
        <meshStandardMaterial color="#182130" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.59, 0]}>
        <boxGeometry args={[tower.width - 1.46, 0.04, tower.depth - 1.46]} />
        <meshStandardMaterial
          color={GOLD_HEX}
          emissive={GOLD_HEX}
          emissiveIntensity={0.6}
          roughness={0.3}
          metalness={0.9}
        />
      </mesh>

      {showLabels && (
        <Billboard position={[0, 1.35, 0]} follow>
          <RoundedBox args={[2.56, 0.62, 0.02]} radius={0.26} smoothness={4}>
            <meshBasicMaterial color={GOLD_HEX} transparent opacity={0.45} />
          </RoundedBox>
          <RoundedBox
            args={[2.5, 0.56, 0.04]}
            radius={0.24}
            smoothness={4}
            position={[0, 0, 0.01]}
          >
            <meshBasicMaterial color="#0B0F17" transparent opacity={0.88} />
          </RoundedBox>
          <Text
            position={[0, 0, 0.04]}
            fontSize={0.23}
            letterSpacing={0.14}
            color="#F8FAFC"
            anchorX="center"
            anchorY="middle"
          >
            {tower.label.toUpperCase()}
          </Text>
        </Billboard>
      )}
    </group>
  );
});

const SceneEnvironment = memo(function SceneEnvironment() {
  return (
    <Environment resolution={128}>
      <group rotation={[-Math.PI / 3, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#e2e8f0"
          position={[0, 8, -8]}
          scale={[20, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#f5d076"
          position={[10, 4, 6]}
          scale={[12, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#38bdf8"
          position={[-10, 3, 4]}
          scale={[12, 4, 1]}
        />
      </group>
    </Environment>
  );
});

const ArchitecturalComplex = memo(function ArchitecturalComplex({
  floors,
  selectedLevel,
  hoveredLevel,
  lightingMode,
  onSelectFloor,
  onHoverFloor,
  showLabels = true,
}: BuildingSceneProps) {
  const preset = LIGHTING_PRESETS[lightingMode];
  const activeLevel = hoveredLevel ?? selectedLevel;
  const activeFloor = floors.find((f) => f.level === activeLevel);
  const activeFloorY =
    TOWER_BASE_Y + (activeLevel - 1) * FLOOR_HEIGHT + FLOOR_HEIGHT / 2;

  const pillWidth = activeFloor
    ? Math.max(2.7, activeFloor.name.length * 0.155 + 0.95)
    : 2.7;

  return (
    <group>
      <PodiumAndLandscape
        groundColor={preset.ground}
        podiumColor={preset.podiumColor}
        plinthColor={preset.plinthColor}
        poolColor={preset.poolColor}
        poolLightIntensity={preset.poolLightIntensity}
        poolEmissiveIntensity={preset.poolEmissiveIntensity}
      />

      {/* Twin Residential Towers (Tower A & Tower B) */}
      {TOWERS.map((tower) => (
        <group
          key={tower.id}
          position={tower.position}
          rotation={[0, tower.rotationY, 0]}
        >
          {floors.map((floor) => (
            <FloorMesh
              key={`${tower.id}-${floor.level}`}
              level={floor.level}
              tower={tower}
              isSelected={selectedLevel === floor.level}
              isHovered={hoveredLevel === floor.level}
              slabColor={preset.slabColor}
              baseGlassColorHex={preset.baseGlassColor}
              baseGlassEmissiveColorHex={preset.baseGlassEmissiveColor}
              baseGlassEmissive={preset.baseGlassEmissive}
              envIntensity={preset.envIntensity}
              onSelectFloor={onSelectFloor}
              onHoverFloor={onHoverFloor}
            />
          ))}
          <TowerCrown
            tower={tower}
            slabColor={preset.slabColor}
            showLabels={showLabels}
          />
        </group>
      ))}

      {/* Active / Hovered Floor Floating Callout on Tower B */}
      {showLabels && activeFloor && (
        <Billboard position={[7.4, activeFloorY, 0.6]} follow>
          <RoundedBox
            args={[pillWidth + 0.08, 0.72, 0.02]}
            radius={0.18}
            smoothness={4}
          >
            <meshBasicMaterial color={GOLD_HEX} transparent opacity={0.7} />
          </RoundedBox>
          <RoundedBox
            args={[pillWidth, 0.64, 0.04]}
            radius={0.16}
            smoothness={4}
            position={[0, 0, 0.01]}
          >
            <meshBasicMaterial color="#0B0F17" transparent opacity={0.92} />
          </RoundedBox>
          <mesh position={[-pillWidth / 2 + 0.34, 0, 0.04]}>
            <circleGeometry args={[0.085, 20]} />
            <meshBasicMaterial color={GOLD_HEX} />
          </mesh>
          <Text
            position={[0.14, 0, 0.04]}
            fontSize={0.24}
            color="#F8FAFC"
            anchorX="center"
            anchorY="middle"
          >
            {activeFloor.name}
          </Text>
        </Billboard>
      )}
    </group>
  );
});

export default function BuildingScene({
  floors,
  selectedLevel,
  hoveredLevel,
  lightingMode,
  onSelectFloor,
  onHoverFloor,
  showLabels = true,
}: BuildingSceneProps) {
  const preset = LIGHTING_PRESETS[lightingMode];
  const isUserDraggingRef = useRef(false);

  useEffect(() => {
    document.body.style.cursor = hoveredLevel !== null ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hoveredLevel]);

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [19, 13.5, 22], fov: 40, near: 0.1, far: 180 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
        onPointerMissed={() => onHoverFloor(null)}
      >
        <color attach="background" args={[preset.background]} />
        <fog
          attach="fog"
          args={[preset.fogColor, preset.fogRange[0], preset.fogRange[1]]}
          color={preset.fogColor}
          near={preset.fogRange[0]}
          far={preset.fogRange[1]}
        />

        {/* Sky & Starfield per Lighting Mode */}
        {lightingMode === "day" && (
          <Sky
            sunPosition={[60, 45, 40]}
            turbidity={4}
            rayleigh={0.8}
            mieCoefficient={0.005}
          />
        )}
        {lightingMode === "sunset" && (
          <Sky
            sunPosition={[80, 6, -50]}
            turbidity={10}
            rayleigh={3}
            mieCoefficient={0.01}
          />
        )}
        {lightingMode === "night" && (
          <Stars radius={80} depth={40} count={1500} factor={3} fade />
        )}

        {/* Dynamic Day / Sunset / Night Architectural Lighting */}
        <ambientLight
          intensity={preset.ambientIntensity}
          color={preset.ambientColor}
        />
        <hemisphereLight
          color={preset.hemiSky}
          groundColor={preset.hemiGround}
          intensity={preset.hemiIntensity}
        />
        <directionalLight
          position={preset.keyPos}
          intensity={preset.keyIntensity}
          color={preset.keyColor}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={5}
          shadow-camera-far={85}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={24}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={preset.rimPos}
          intensity={preset.rimIntensity}
          color={preset.rimColor}
        />
        <pointLight
          position={[0, 16, 4]}
          intensity={preset.towerPointIntensity}
          distance={30}
          color="#D4AF37"
        />

        <Suspense fallback={null}>
          <SceneEnvironment />

          <ArchitecturalComplex
            floors={floors}
            selectedLevel={selectedLevel}
            hoveredLevel={hoveredLevel}
            lightingMode={lightingMode}
            onSelectFloor={onSelectFloor}
            onHoverFloor={onHoverFloor}
            showLabels={showLabels}
          />

          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={lightingMode === "day" ? 0.38 : 0.52}
            scale={42}
            blur={2.2}
            far={16}
            frames={1}
            resolution={256}
            color="#020617"
          />
        </Suspense>

        <OrbitControls
          makeDefault
          target={[0, 7.2, 0]}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.7}
          enablePan={false}
          minPolarAngle={0.28}
          maxPolarAngle={Math.PI / 2 - 0.06}
          minDistance={15}
          maxDistance={42}
          onStart={() => {
            isUserDraggingRef.current = true;
          }}
          onEnd={() => {
            isUserDraggingRef.current = false;
          }}
        />
      </Canvas>
    </div>
  );
}
