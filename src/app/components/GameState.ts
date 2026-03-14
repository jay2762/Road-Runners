export type GameScreen = "home" | "explore" | "camera" | "puzzle" | "result";

export interface ZoneAlert {
  id: string;
  type: "construction" | "pothole" | "lane_shift" | "barricade";
  name: string;
  description: string;
  lat: number;
  lng: number;
  distance: number; // meters
  critterName: string;
  critterEmoji: string;
  xpValue: number;
}

export interface CapturedPhoto {
  dataUrl: string;
  timestamp: number;
  location: { lat: number; lng: number } | null;
}

export interface PuzzleItem {
  id: string;
  label: string;
  emoji: string;
  category: "hazard" | "lane_marker" | "sign" | "worker" | "vehicle";
  placed: boolean;
}

export interface LabelData {
  snowCoverage: "none" | "light" | "heavy" | null;
  laneShift: "left_merge" | "right_merge" | "narrowed" | "blocked" | null;
  lighting: "daylight" | "dusk" | "night" | null;
  zoneStatus: "active" | "inactive" | null;
  objects: string[];
}

export interface PlayerStats {
  totalXP: number;
  catches: number;
  badges: string[];
  streak: number;
}

// Mock construction zones around Chicago (and a "demo mode" that works anywhere)
export const MOCK_ZONES: Omit<ZoneAlert, "distance">[] = [
  {
    id: "z1",
    type: "construction",
    name: "Western Ave Construction",
    description: "Active CDOT road work — snow-covered barrels spotted",
    lat: 41.8781,
    lng: -87.6862,
    critterName: "Barrel Dragon",
    critterEmoji: "🐉",
    xpValue: 350,
  },
  {
    id: "z2",
    type: "pothole",
    name: "Michigan Ave Pothole Cluster",
    description: "Multiple potholes reported via 311 — icy conditions",
    lat: 41.8827,
    lng: -87.6233,
    critterName: "Crater Critter",
    critterEmoji: "🕳️",
    xpValue: 200,
  },
  {
    id: "z3",
    type: "lane_shift",
    name: "Kennedy Expressway Lane Shift",
    description: "Temporary lane merge — construction vehicles present",
    lat: 41.8919,
    lng: -87.6321,
    critterName: "Cone Ghost",
    critterEmoji: "👻",
    xpValue: 450,
  },
  {
    id: "z4",
    type: "barricade",
    name: "Loop Barricade Zone",
    description: "Post-event barricade cleanup near Grant Park",
    lat: 41.8756,
    lng: -87.6189,
    critterName: "Barricade Beast",
    critterEmoji: "🦖",
    xpValue: 300,
  },
];

export const PUZZLE_ITEMS: PuzzleItem[] = [
  { id: "p1", label: "Orange Barrel", emoji: "🛢️", category: "hazard", placed: false },
  { id: "p2", label: "Traffic Cone", emoji: "🔶", category: "lane_marker", placed: false },
  { id: "p3", label: "Temp Sign", emoji: "⚠️", category: "sign", placed: false },
  { id: "p4", label: "Worker", emoji: "👷", category: "worker", placed: false },
  { id: "p5", label: "Truck", emoji: "🚧", category: "vehicle", placed: false },
  { id: "p6", label: "Barricade", emoji: "🚫", category: "hazard", placed: false },
];

export const DROP_CATEGORIES = [
  { id: "hazard", label: "Hazard Markers", emoji: "⚠️", color: "#ff4444" },
  { id: "lane_marker", label: "Lane Markers", emoji: "🔶", color: "#ff8800" },
  { id: "sign", label: "Temp Signs", emoji: "🪧", color: "#ffcc00" },
  { id: "worker", label: "Workers", emoji: "👷", color: "#44aaff" },
  { id: "vehicle", label: "Vehicles", emoji: "🚧", color: "#44ff88" },
];
