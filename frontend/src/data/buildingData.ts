import type {
  Apartment,
  ApartmentTemplateCode,
  FloorData,
  RoomSpec,
} from "@/types/building";

export const DEFAULT_SELECTED_LEVEL = 10;

interface ApartmentTemplate {
  code: ApartmentTemplateCode;
  type: string;
  areaSqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  basePrice: number;
  pricePerLevel: number;
  orientation: string;
  rooms: RoomSpec[];
}

const STANDARD_TEMPLATES: ApartmentTemplate[] = [
  {
    code: "A1",
    type: "3 Bed Corner",
    areaSqFt: 2150,
    bedrooms: 3,
    bathrooms: 3.5,
    balconies: 2,
    basePrice: 2450000,
    pricePerLevel: 260000,
    orientation: "North-East",
    rooms: [
      {
        id: "living",
        name: "Living + Dining",
        dimensions: "24' × 16'",
        kind: "living",
        rect: { x: 8, y: 18, w: 50, h: 40 },
        door: { x: 46, y: 58, radius: 7, orientation: "ne" },
      },
      {
        id: "kitchen",
        name: "Gourmet Kitchen",
        dimensions: "14' × 12'",
        kind: "kitchen",
        rect: { x: 8, y: 58, w: 34, h: 28 },
        door: { x: 42, y: 66, radius: 6, orientation: "nw" },
      },
      {
        id: "foyer",
        name: "Private Foyer",
        dimensions: "12' × 8'",
        kind: "foyer",
        rect: { x: 42, y: 58, w: 16, h: 28 },
      },
      {
        id: "master",
        name: "Master Suite",
        dimensions: "18' × 14'",
        kind: "bedroom",
        rect: { x: 58, y: 18, w: 34, h: 32 },
        door: { x: 58, y: 44, radius: 6, orientation: "ne" },
      },
      {
        id: "master-bath",
        name: "Master Bath",
        dimensions: "12' × 9'",
        kind: "bath",
        rect: { x: 74, y: 50, w: 18, h: 18 },
        door: { x: 74, y: 54, radius: 5, orientation: "se" },
      },
      {
        id: "bed2",
        name: "Bedroom 2",
        dimensions: "14' × 12'",
        kind: "bedroom",
        rect: { x: 58, y: 50, w: 16, h: 36 },
        door: { x: 58, y: 62, radius: 5, orientation: "ne" },
      },
      {
        id: "bed3",
        name: "Bedroom 3",
        dimensions: "13' × 11'",
        kind: "bedroom",
        rect: { x: 74, y: 68, w: 18, h: 18 },
        door: { x: 74, y: 74, radius: 5, orientation: "ne" },
      },
      {
        id: "balcony-main",
        name: "Skyline Terrace",
        dimensions: "24' × 7'",
        kind: "balcony",
        rect: { x: 8, y: 6, w: 50, h: 12 },
      },
      {
        id: "balcony-suite",
        name: "Suite Balcony",
        dimensions: "16' × 6'",
        kind: "balcony",
        rect: { x: 58, y: 6, w: 34, h: 12 },
      },
    ],
  },
  {
    code: "A2",
    type: "2 Bed Skyline",
    areaSqFt: 1640,
    bedrooms: 2,
    bathrooms: 2.5,
    balconies: 1,
    basePrice: 1850000,
    pricePerLevel: 210000,
    orientation: "North-West",
    rooms: [
      {
        id: "living",
        name: "Living + Dining",
        dimensions: "22' × 15'",
        kind: "living",
        rect: { x: 10, y: 20, w: 48, h: 42 },
      },
      {
        id: "kitchen",
        name: "Gourmet Kitchen",
        dimensions: "13' × 11'",
        kind: "kitchen",
        rect: { x: 10, y: 62, w: 30, h: 24 },
        door: { x: 40, y: 70, radius: 6, orientation: "nw" },
      },
      {
        id: "foyer",
        name: "Gallery Entry",
        dimensions: "10' × 8'",
        kind: "foyer",
        rect: { x: 40, y: 62, w: 18, h: 24 },
      },
      {
        id: "master",
        name: "Master Suite",
        dimensions: "17' × 13'",
        kind: "bedroom",
        rect: { x: 58, y: 20, w: 32, h: 34 },
        door: { x: 58, y: 46, radius: 6, orientation: "ne" },
      },
      {
        id: "bath",
        name: "Spa Bath",
        dimensions: "11' × 8'",
        kind: "bath",
        rect: { x: 74, y: 54, w: 16, h: 16 },
        door: { x: 74, y: 58, radius: 5, orientation: "se" },
      },
      {
        id: "bed2",
        name: "Bedroom 2",
        dimensions: "14' × 12'",
        kind: "bedroom",
        rect: { x: 58, y: 54, w: 16, h: 32 },
        door: { x: 58, y: 66, radius: 5, orientation: "ne" },
      },
      {
        id: "balcony",
        name: "Balcony Terrace",
        dimensions: "22' × 7'",
        kind: "balcony",
        rect: { x: 10, y: 8, w: 80, h: 12 },
      },
    ],
  },
  {
    code: "B1",
    type: "2 Bed Garden",
    areaSqFt: 1720,
    bedrooms: 2,
    bathrooms: 2,
    balconies: 2,
    basePrice: 1940000,
    pricePerLevel: 215000,
    orientation: "South-East",
    rooms: [
      {
        id: "living",
        name: "Living + Dining",
        dimensions: "21' × 15'",
        kind: "living",
        rect: { x: 10, y: 18, w: 46, h: 42 },
      },
      {
        id: "kitchen",
        name: "Chef's Kitchen",
        dimensions: "13' × 11'",
        kind: "kitchen",
        rect: { x: 10, y: 60, w: 28, h: 24 },
        door: { x: 38, y: 68, radius: 6, orientation: "nw" },
      },
      {
        id: "foyer",
        name: "Reception Foyer",
        dimensions: "11' × 8'",
        kind: "foyer",
        rect: { x: 38, y: 60, w: 18, h: 24 },
      },
      {
        id: "master",
        name: "Master Suite",
        dimensions: "17' × 14'",
        kind: "bedroom",
        rect: { x: 56, y: 18, w: 34, h: 32 },
        door: { x: 56, y: 42, radius: 6, orientation: "ne" },
      },
      {
        id: "bed2",
        name: "Bedroom 2",
        dimensions: "14' × 12'",
        kind: "bedroom",
        rect: { x: 56, y: 50, w: 20, h: 34 },
        door: { x: 56, y: 64, radius: 5, orientation: "ne" },
      },
      {
        id: "bath",
        name: "Dual Ensuite",
        dimensions: "10' × 9'",
        kind: "bath",
        rect: { x: 76, y: 50, w: 14, h: 34 },
        door: { x: 76, y: 56, radius: 5, orientation: "se" },
      },
      {
        id: "balcony-1",
        name: "Garden Loggia",
        dimensions: "20' × 7'",
        kind: "balcony",
        rect: { x: 10, y: 6, w: 46, h: 12 },
      },
      {
        id: "balcony-2",
        name: "East Terrace",
        dimensions: "15' × 6'",
        kind: "balcony",
        rect: { x: 56, y: 84, w: 34, h: 10 },
      },
    ],
  },
  {
    code: "B2",
    type: "3 Bed Panoramic",
    areaSqFt: 2320,
    bedrooms: 3,
    bathrooms: 3.5,
    balconies: 2,
    basePrice: 2680000,
    pricePerLevel: 280000,
    orientation: "South-West",
    rooms: [
      {
        id: "living",
        name: "Panoramic Salon",
        dimensions: "26' × 17'",
        kind: "living",
        rect: { x: 8, y: 18, w: 50, h: 42 },
      },
      {
        id: "kitchen",
        name: "Gourmet Kitchen",
        dimensions: "15' × 12'",
        kind: "kitchen",
        rect: { x: 8, y: 60, w: 32, h: 26 },
        door: { x: 40, y: 68, radius: 6, orientation: "nw" },
      },
      {
        id: "foyer",
        name: "Private Gallery",
        dimensions: "12' × 9'",
        kind: "foyer",
        rect: { x: 40, y: 60, w: 18, h: 26 },
      },
      {
        id: "master",
        name: "Primary Suite",
        dimensions: "19' × 14'",
        kind: "bedroom",
        rect: { x: 58, y: 18, w: 34, h: 30 },
        door: { x: 58, y: 40, radius: 6, orientation: "ne" },
      },
      {
        id: "bath",
        name: "Marble Bath",
        dimensions: "12' × 10'",
        kind: "bath",
        rect: { x: 76, y: 48, w: 16, h: 18 },
        door: { x: 76, y: 54, radius: 5, orientation: "se" },
      },
      {
        id: "bed2",
        name: "Bedroom 2",
        dimensions: "14' × 12'",
        kind: "bedroom",
        rect: { x: 58, y: 48, w: 18, h: 38 },
        door: { x: 58, y: 62, radius: 5, orientation: "ne" },
      },
      {
        id: "bed3",
        name: "Bedroom 3",
        dimensions: "13' × 12'",
        kind: "bedroom",
        rect: { x: 76, y: 66, w: 16, h: 20 },
        door: { x: 76, y: 74, radius: 5, orientation: "ne" },
      },
      {
        id: "balcony-west",
        name: "Sunset Terrace",
        dimensions: "26' × 8'",
        kind: "balcony",
        rect: { x: 8, y: 6, w: 50, h: 12 },
      },
      {
        id: "balcony-south",
        name: "Corner Balcony",
        dimensions: "16' × 6'",
        kind: "balcony",
        rect: { x: 58, y: 6, w: 34, h: 12 },
      },
    ],
  },
];

const PENTHOUSE_TEMPLATES: ApartmentTemplate[] = [
  {
    code: "PH1",
    type: "4 Bed Sky Penthouse",
    areaSqFt: 4250,
    bedrooms: 4,
    bathrooms: 4.5,
    balconies: 3,
    basePrice: 8500000,
    pricePerLevel: 0,
    orientation: "North-East Panorama",
    rooms: [
      {
        id: "living",
        name: "Grand Sky Salon",
        dimensions: "32' × 20'",
        kind: "living",
        rect: { x: 8, y: 18, w: 48, h: 42 },
      },
      {
        id: "kitchen",
        name: "Atelier Kitchen",
        dimensions: "18' × 14'",
        kind: "kitchen",
        rect: { x: 8, y: 60, w: 32, h: 26 },
        door: { x: 40, y: 70, radius: 6, orientation: "nw" },
      },
      {
        id: "foyer",
        name: "Private Lift Lobby",
        dimensions: "14' × 10'",
        kind: "foyer",
        rect: { x: 40, y: 60, w: 16, h: 26 },
      },
      {
        id: "master",
        name: "Penthouse Suite",
        dimensions: "22' × 16'",
        kind: "bedroom",
        rect: { x: 56, y: 18, w: 36, h: 30 },
        door: { x: 56, y: 42, radius: 6, orientation: "ne" },
      },
      {
        id: "bath",
        name: "Skyline Spa Bath",
        dimensions: "15' × 11'",
        kind: "bath",
        rect: { x: 76, y: 48, w: 16, h: 18 },
        door: { x: 76, y: 54, radius: 5, orientation: "se" },
      },
      {
        id: "bed2",
        name: "Bedroom 2",
        dimensions: "15' × 13'",
        kind: "bedroom",
        rect: { x: 56, y: 48, w: 20, h: 19 },
        door: { x: 56, y: 56, radius: 5, orientation: "ne" },
      },
      {
        id: "bed3",
        name: "Bedroom 3",
        dimensions: "14' × 12'",
        kind: "bedroom",
        rect: { x: 56, y: 67, w: 20, h: 19 },
        door: { x: 56, y: 75, radius: 5, orientation: "ne" },
      },
      {
        id: "bed4",
        name: "Study / Suite 4",
        dimensions: "14' × 12'",
        kind: "bedroom",
        rect: { x: 76, y: 66, w: 16, h: 20 },
        door: { x: 76, y: 74, radius: 5, orientation: "ne" },
      },
      {
        id: "balcony-north",
        name: "Infinity Sky Deck",
        dimensions: "38' × 9'",
        kind: "balcony",
        rect: { x: 8, y: 6, w: 84, h: 12 },
      },
      {
        id: "balcony-west",
        name: "Private Loggia",
        dimensions: "18' × 6'",
        kind: "balcony",
        rect: { x: 8, y: 86, w: 48, h: 8 },
      },
    ],
  },
  {
    code: "PH2",
    type: "4 Bed Horizon Penthouse",
    areaSqFt: 4580,
    bedrooms: 4,
    bathrooms: 5,
    balconies: 3,
    basePrice: 9250000,
    pricePerLevel: 0,
    orientation: "South-West Panorama",
    rooms: [
      {
        id: "living",
        name: "Horizon Great Room",
        dimensions: "34' × 21'",
        kind: "living",
        rect: { x: 8, y: 18, w: 48, h: 42 },
      },
      {
        id: "kitchen",
        name: "Show Kitchen",
        dimensions: "18' × 14'",
        kind: "kitchen",
        rect: { x: 8, y: 60, w: 32, h: 26 },
        door: { x: 40, y: 70, radius: 6, orientation: "nw" },
      },
      {
        id: "foyer",
        name: "Gallery Rotunda",
        dimensions: "14' × 11'",
        kind: "foyer",
        rect: { x: 40, y: 60, w: 16, h: 26 },
      },
      {
        id: "master",
        name: "Owner's Sanctuary",
        dimensions: "24' × 16'",
        kind: "bedroom",
        rect: { x: 56, y: 18, w: 36, h: 30 },
        door: { x: 56, y: 42, radius: 6, orientation: "ne" },
      },
      {
        id: "bath",
        name: "Marble Sanctuary",
        dimensions: "16' × 11'",
        kind: "bath",
        rect: { x: 76, y: 48, w: 16, h: 18 },
        door: { x: 76, y: 54, radius: 5, orientation: "se" },
      },
      {
        id: "bed2",
        name: "Bedroom 2",
        dimensions: "15' × 13'",
        kind: "bedroom",
        rect: { x: 56, y: 48, w: 20, h: 19 },
        door: { x: 56, y: 56, radius: 5, orientation: "ne" },
      },
      {
        id: "bed3",
        name: "Bedroom 3",
        dimensions: "14' × 13'",
        kind: "bedroom",
        rect: { x: 56, y: 67, w: 20, h: 19 },
        door: { x: 56, y: 75, radius: 5, orientation: "ne" },
      },
      {
        id: "bed4",
        name: "Guest Wing 4",
        dimensions: "15' × 12'",
        kind: "bedroom",
        rect: { x: 76, y: 66, w: 16, h: 20 },
        door: { x: 76, y: 74, radius: 5, orientation: "ne" },
      },
      {
        id: "balcony-south",
        name: "Sunset Sky Terrace",
        dimensions: "40' × 9'",
        kind: "balcony",
        rect: { x: 8, y: 6, w: 84, h: 12 },
      },
      {
        id: "balcony-east",
        name: "Dining Terrace",
        dimensions: "20' × 6'",
        kind: "balcony",
        rect: { x: 56, y: 86, w: 36, h: 8 },
      },
    ],
  },
];

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

/** Deterministic availability matrix per level so floor counts stay realistic */
const AVAILABILITY_BY_LEVEL: Record<number, boolean[]> = {
  1: [true, true, false, true],
  2: [true, false, true, true],
  3: [false, true, true, false],
  4: [true, true, false, true],
  5: [true, false, true, false],
  6: [false, true, false, true],
  7: [true, true, false, false],
  8: [false, true, true, false],
  9: [true, false, false, false],
  10: [true, false, true, false],
  11: [false, true, false, false],
  12: [true, false],
};

function buildApartmentsForLevel(level: number): Apartment[] {
  const templates = level === 12 ? PENTHOUSE_TEMPLATES : STANDARD_TEMPLATES;
  const availability = AVAILABILITY_BY_LEVEL[level] ?? [];

  return templates.map((tpl, index) => {
    const unitSuffix = String(index + 1).padStart(2, "0");
    const unitNumber = `${level}${unitSuffix}`;
    const rawPrice = tpl.basePrice + (level - 1) * tpl.pricePerLevel;

    return {
      id: `L${level}-${tpl.code}`,
      code: tpl.code,
      unitNumber,
      type: tpl.type,
      areaSqFt: tpl.areaSqFt,
      bedrooms: tpl.bedrooms,
      bathrooms: tpl.bathrooms,
      balconies: tpl.balconies,
      price: formatUsd(rawPrice),
      available: availability[index] ?? true,
      orientation: tpl.orientation,
      rooms: tpl.rooms,
    };
  });
}

export const BUILDING_FLOORS: FloorData[] = Array.from(
  { length: 12 },
  (_, idx) => {
    const level = idx + 1;
    const apartments = buildApartmentsForLevel(level);
    const availableApartments = apartments.filter((apt) => apt.available);
    const prices = apartments.map((apt) =>
      Number(apt.price.replace(/[^0-9]/g, ""))
    );
    const lowestAvailableOrAny =
      availableApartments.length > 0
        ? Math.min(
            ...availableApartments.map((apt) =>
              Number(apt.price.replace(/[^0-9]/g, ""))
            )
          )
        : Math.min(...prices);

    return {
      level,
      name: level === 12 ? "Level 12 — Penthouse" : `Level ${level}`,
      availableUnits: availableApartments.length,
      totalUnits: apartments.length,
      startingPrice: formatUsd(lowestAvailableOrAny),
      apartments,
    };
  }
);
