export type ViewMode = "building" | "floor" | "apartment" | "tour";

export type LightingMode = "day" | "sunset" | "night";

export type NavModalType = "about" | "contact" | "booking" | null;

export type ApartmentTemplateCode = "A1" | "A2" | "B1" | "B2" | "PH1" | "PH2";

export type RoomKind =
  | "living"
  | "bedroom"
  | "kitchen"
  | "bath"
  | "balcony"
  | "foyer";

export interface RoomSpec {
  id: string;
  name: string;
  dimensions: string;
  kind: RoomKind;
  /** Normalized 0-100 blueprint coordinates inside the apartment canvas */
  rect: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  /** Optional doorway arc definitions inside blueprint space */
  door?: {
    x: number;
    y: number;
    radius: number;
    orientation: "ne" | "nw" | "se" | "sw";
  };
}

export interface Apartment {
  id: string;
  code: ApartmentTemplateCode;
  unitNumber: string;
  type: string;
  areaSqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  price: string;
  available: boolean;
  orientation: string;
  rooms: RoomSpec[];
}

export interface FloorData {
  level: number;
  name: string;
  availableUnits: number;
  totalUnits: number;
  startingPrice: string;
  apartments: Apartment[];
}
