import * as THREE from 'three';
import type {
  BusStopSpec,
  CafePickupOrder,
  ColliderBox,
  ColliderCircle,
  InteractableId,
  LandmarkInfo,
  MonumentExploreId,
  ShopId,
  VehicleType,
  ZoneId,
} from '../types/game';

/**
 * Shared spatial layout constants for JAIPURVERSE 4.0.
 * Continuous Jaipur World Grid:
 * - Amer Fort & Jaleb Chowk (Hilltop Plateau Y = 22.0): X: -26..34, Z: -334..-266
 * - Maota Lake & Dilaram Bagh Terrace (Valley Y = 1.25 / 2.3): X: -52..28, Z: -222..-166
 * - Western Broad Road & Cobblestone Climb Road: Continues West from Jal Mahal (X=-145, Z=33.1) -> Western Aravalli Flank -> Maota West Esplanade (-78, -172) -> Diagonal Rampart Ascent -> Suraj Pol (36, -298)
 * - Man Sagar Lake: Y = 0, Z <= 12 (Scenic & road-free behind Jal Mahal!)
 * - Jal Mahal Palace: (0, 0, -95)
 * - Jal Mahal Promenade & Amer Road: X: -165..174, Z: 12..43
 * - Sireh Deori / Hawa Mahal / Johari Bazaar Avenue: X: 156..174 (center 165), Z: 26..372
 * - Tripolia Cross Street: Z: 218..232, X: 18..172
 * - Bapu Bazaar Avenue: Z: 358..372, X: 18..172
 * - Pink City West Heritage Street: X: 18..32, Z: 218..372
 * - MI Road / Panch Batti Spur to Raj Mandir Cinema: Z: 303..317, X: -128..25 (Raj Mandir at -140, 310)
 * - Statue Circle Roundabout & JLN Spur: Center (115, 420), Spur Z: 413..427 X: 115..165
 * - JLN Marg Divided Boulevard (South): X: 156..174, Z: 372..888
 * - Toran Dwar: (148.5, 1.45, 515)
 * - Patrika Gate & Jawahar Circle: (128, 1.45, 685)
 * - Gaurav Tower / GT Central Plaza: (115, 1.45, 845) opposite World Trade Park (214, 1.45, 845)
 */
export const PROMENADE_Y = 1.45;
export const ROAD_Y = 1.42;
export const WATER_Y = 0.0;
export const MAOTA_WATER_Y = 1.25;
export const AMER_COURTYARD_Y = 24.0;

export const PALACE_POS = { x: 0, y: 0, z: -95 };
export const PIER_POS = { x: -56, y: 0, z: -26 };

export const MAOTA_LAKE_POS = { x: -10, y: MAOTA_WATER_Y, z: -196 };
export const AMER_FORT_POS = { x: 2, y: AMER_COURTYARD_Y, z: -300 };
export const AMER_PHOTO_POS = { x: 22.5, y: AMER_COURTYARD_Y + 0.05, z: -284 };
export const MAOTA_PHOTO_POS = { x: -64.0, y: 2.3, z: -172 };

export const PLAYER_SPAWN = { x: 0, y: PROMENADE_Y, z: 20.5, yaw: Math.PI };
export const GARAGE_POS = { x: 18.0, y: ROAD_Y, z: 46.5 };
export const ACTIVA_SPAWN = { x: 5.2, y: ROAD_Y, z: 46.6, yaw: Math.PI };
export const BULLET_SPAWN = { x: 9.0, y: ROAD_Y, z: 46.6, yaw: Math.PI };
export const BIKE_SPAWN = { x: 12.8, y: ROAD_Y, z: 46.6, yaw: Math.PI };
export const AUTO_SPAWN = { x: 17.0, y: ROAD_Y, z: 46.6, yaw: Math.PI };
export const THAR_SPAWN = { x: 22.0, y: ROAD_Y, z: 46.8, yaw: Math.PI };
export const BUS_SPAWN = { x: 29.6, y: ROAD_Y, z: 46.4, yaw: Math.PI };

// 6 Sheltered JCTSL Jaipur City Bus Stops (Jal Mahal -> WTP Corridor)
export const BUS_STOP_SPECS: ReadonlyArray<BusStopSpec> = [
  {
    id: 'bus_jal_mahal',
    name: 'Jal Mahal Waterfront Stop',
    routeTag: '09A · JAL MAHAL',
    shelterX: -24.0,
    shelterZ: 42.2,
    shelterYaw: 0,
    dwellX: -24.0,
    dwellZ: 36.8,
  },
  {
    id: 'bus_hawa_mahal',
    name: 'Hawa Mahal · Sireh Deori',
    routeTag: '09A · HAWA MAHAL',
    shelterX: 153.0,
    shelterZ: 151.0,
    shelterYaw: Math.PI / 2,
    dwellX: 161.2,
    dwellZ: 151.0,
  },
  {
    id: 'bus_johari',
    name: 'Badi Chaupar · Johari Bazaar',
    routeTag: '09A · JOHARI',
    shelterX: 153.0,
    shelterZ: 336.0,
    shelterYaw: Math.PI / 2,
    dwellX: 161.2,
    dwellZ: 336.0,
  },
  {
    id: 'bus_statue_circle',
    name: 'Statue Circle Avenue',
    routeTag: '09A · STATUE CIRCLE',
    shelterX: 153.0,
    shelterZ: 401.5,
    shelterYaw: Math.PI / 2,
    dwellX: 160.5,
    dwellZ: 401.5,
  },
  {
    id: 'bus_patrika',
    name: 'Patrika Gate · Jawahar Circle',
    routeTag: '09A · PATRIKA GATE',
    shelterX: 153.0,
    shelterZ: 650.0,
    shelterYaw: Math.PI / 2,
    dwellX: 160.5,
    dwellZ: 650.0,
  },
  {
    id: 'bus_wtp',
    name: 'WTP / GT Central Terminus',
    routeTag: '09A · WTP TERMINUS',
    shelterX: 153.0,
    shelterZ: 836.0,
    shelterYaw: Math.PI / 2,
    dwellX: 160.5,
    dwellZ: 836.0,
  },
];

export const PANIPURI_POS = { x: -14.5, y: PROMENADE_Y, z: 23.0 };
export const CHAI_POS = { x: 16.5, y: PROMENADE_Y, z: 23.0 };

export const CITY_PALACE_POS = { x: 76.0, y: PROMENADE_Y, z: 89.0 };
export const JANTAR_MANTAR_POS = { x: 91.0, y: PROMENADE_Y, z: 158.0 };

export const CITY_PALACE_BOUNDS = { minX: 10, maxX: 126, minZ: 58, maxZ: 118 } as const;
export const JANTAR_MANTAR_BOUNDS = { minX: 50, maxX: 128, minZ: 120, maxZ: 192 } as const;

export const MONUMENT_EXIT_POSITIONS: Record<
  'jantar_mantar' | 'city_palace',
  { x: number; z: number; yaw: number; label: string }
> = {
  jantar_mantar: { x: 151.5, z: 129.0, yaw: -Math.PI / 2, label: 'Sireh Deori Observatory Gate' },
  city_palace: { x: 151.5, z: 81.0, yaw: -Math.PI / 2, label: 'Sireh Deori Palace Gate' },
};

export interface MonumentExploreSpot {
  id: MonumentExploreId;
  complex: 'jantar_mantar' | 'city_palace';
  x: number;
  z: number;
  radius: number;
}

export const MONUMENT_EXPLORE_SPOTS: ReadonlyArray<MonumentExploreSpot> = [
  // Jantar Mantar Astronomical Instruments (10)
  { id: 'jm_samrat', complex: 'jantar_mantar', x: 105.5, z: 162.5, radius: 4.5 },
  { id: 'jm_jai_prakash', complex: 'jantar_mantar', x: 86.0, z: 160.2, radius: 4.1 },
  { id: 'jm_ram', complex: 'jantar_mantar', x: 63.5, z: 168.8, radius: 4.2 },
  { id: 'jm_digamsa', complex: 'jantar_mantar', x: 62.5, z: 152.2, radius: 3.9 },
  { id: 'jm_rashivalaya', complex: 'jantar_mantar', x: 87.0, z: 167.2, radius: 4.3 },
  { id: 'jm_chakra', complex: 'jantar_mantar', x: 76.0, z: 143.5, radius: 3.7 },
  { id: 'jm_narivalaya', complex: 'jantar_mantar', x: 87.5, z: 130.5, radius: 3.6 },
  { id: 'jm_laghu_samrat', complex: 'jantar_mantar', x: 63.5, z: 137.0, radius: 3.7 },
  { id: 'jm_dhruva', complex: 'jantar_mantar', x: 74.5, z: 130.5, radius: 3.5 },
  { id: 'jm_yantra_raj', complex: 'jantar_mantar', x: 116.5, z: 144.0, radius: 4.0 },
  // City Palace Landmarks & Gates (5)
  { id: 'cp_mubarak_mahal', complex: 'city_palace', x: 97.0, z: 99.5, radius: 4.5 },
  { id: 'cp_chandra_mahal', complex: 'city_palace', x: 39.0, z: 79.0, radius: 4.8 },
  { id: 'cp_peacock_gate', complex: 'city_palace', x: 56.5, z: 85.5, radius: 3.9 },
  { id: 'cp_pritam_niwas', complex: 'city_palace', x: 39.0, z: 96.0, radius: 4.4 },
  { id: 'cp_clock_tower', complex: 'city_palace', x: 112.0, z: 73.5, radius: 4.2 },
];

export const HAWA_MAHAL_POS = { x: 141.0, y: PROMENADE_Y, z: 176.0 };
export const PHOTO_VIEWPOINT_POS = { x: 176.8, y: PROMENADE_Y + 0.16, z: 176.0 };

export const RAJ_MANDIR_POS = { x: -140.0, y: PROMENADE_Y, z: 310.0 };
export const RAJ_MANDIR_PHOTO_POS = { x: -114.0, y: PROMENADE_Y + 0.08, z: 310.0 };

export const STATUE_CIRCLE_POS = { x: 115.0, y: PROMENADE_Y, z: 420.0 };
export const STATUE_PHOTO_POS = { x: 133.5, y: PROMENADE_Y + 0.08, z: 420.0 };

export const TORAN_DWAR_POS = { x: 148.5, y: PROMENADE_Y, z: 515.0 };
export const PATRIKA_GATE_POS = { x: 128.0, y: PROMENADE_Y, z: 685.0 };
export const PATRIKA_PHOTO_POS = { x: 152.0, y: PROMENADE_Y + 0.12, z: 685.0 };

export const GT_CENTRAL_POS = { x: 115.0, y: PROMENADE_Y, z: 845.0 };
export const WTP_POS = { x: 214.0, y: PROMENADE_Y, z: 845.0 };
export const GT_WTP_PHOTO_POS = { x: 156.5, y: PROMENADE_Y + 0.08, z: 845.0 };

// 13 Physically Enterable Interior Counter, Dining Table & Room Bounds
export interface InteriorZoneSpec {
  id: ShopId;
  name: string;
  baseY?: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  counterX: number;
  counterZ: number;
  interactRadius: number;
  doorSide: 'west' | 'east' | 'south' | 'north';
  tableX?: number;
  tableZ?: number;
  seatX?: number;
  seatZ?: number;
  seatYaw?: number;
}

export const INTERIOR_ZONES: ReadonlyArray<InteriorZoneSpec> = [
  {
    id: 'cafe_wtp',
    name: 'Roastery Coffee Co. · WTP Plaza',
    minX: 183.5,
    maxX: 193.5,
    minZ: 790.5,
    maxZ: 801.5,
    counterX: 188.6,
    counterZ: 796.0,
    interactRadius: 2.8,
    doorSide: 'west',
    tableX: 187.1,
    tableZ: 792.6,
    seatX: 187.1,
    seatZ: 793.5,
    seatYaw: Math.PI,
  },
  {
    id: 'cafe_gt',
    name: 'GT Central Brew & Bistro',
    minX: 125.0,
    maxX: 135.0,
    minZ: 839.5,
    maxZ: 850.5,
    counterX: 129.8,
    counterZ: 845.0,
    interactRadius: 2.8,
    doorSide: 'east',
    tableX: 131.4,
    tableZ: 841.6,
    seatX: 131.4,
    seatZ: 842.5,
    seatYaw: Math.PI,
  },
  {
    id: 'cafe_jln',
    name: 'Jaipur Brew & Bites · JLN Marg',
    minX: 185.5,
    maxX: 195.5,
    minZ: 576.5,
    maxZ: 587.5,
    counterX: 190.6,
    counterZ: 582.0,
    interactRadius: 2.8,
    doorSide: 'west',
    tableX: 189.1,
    tableZ: 578.6,
    seatX: 189.1,
    seatZ: 579.5,
    seatYaw: Math.PI,
  },
  {
    id: 'shop_johari',
    name: 'Johari Bazaar Jewels & Blue Pottery',
    minX: 141.5,
    maxX: 151.0,
    minZ: 284.5,
    maxZ: 295.5,
    counterX: 146.6,
    counterZ: 290.0,
    interactRadius: 2.9,
    doorSide: 'east',
  },
  {
    id: 'shop_bapu',
    name: 'Bapu Bazaar Mojari & Bandhej House',
    minX: 89.5,
    maxX: 100.5,
    minZ: 344.5,
    maxZ: 354.8,
    counterX: 95.0,
    counterZ: 349.6,
    interactRadius: 2.9,
    doorSide: 'south',
  },
  {
    id: 'shop_lassiwala',
    name: 'MI Road Lassiwala & Mithai Corner',
    minX: 4.0,
    maxX: 14.8,
    minZ: 284.5,
    maxZ: 295.5,
    counterX: 9.2,
    counterZ: 290.0,
    interactRadius: 2.9,
    doorSide: 'east',
    tableX: 11.4,
    tableZ: 293.0,
    seatX: 11.4,
    seatZ: 292.15,
    seatYaw: 0,
  },
  {
    id: 'cafe_jal_mahal',
    name: 'Jal Mahal Lakeside Chai & Kulfi',
    minX: 54.0,
    maxX: 65.0,
    minZ: 43.5,
    maxZ: 54.0,
    counterX: 59.5,
    counterZ: 49.0,
    interactRadius: 2.9,
    doorSide: 'north',
    tableX: 57.0,
    tableZ: 46.2,
    seatX: 57.0,
    seatZ: 47.1,
    seatYaw: Math.PI,
  },
  {
    id: 'shop_amer_fort',
    name: 'Amer Jaleb Chowk Royal Emporium',
    baseY: AMER_COURTYARD_Y,
    minX: 10.0,
    maxX: 20.0,
    minZ: -326.0,
    maxZ: -316.0,
    counterX: 15.0,
    counterZ: -321.5,
    interactRadius: 2.9,
    doorSide: 'south',
    tableX: 17.2,
    tableZ: -318.2,
    seatX: 17.2,
    seatZ: -319.1,
    seatYaw: 0,
  },
  {
    id: 'cafe_hawa',
    name: 'Hawa Windview Heritage Cafe',
    minX: 179.5,
    maxX: 190.0,
    minZ: 146.5,
    maxZ: 157.5,
    counterX: 185.0,
    counterZ: 152.0,
    interactRadius: 2.8,
    doorSide: 'west',
    tableX: 183.2,
    tableZ: 148.8,
    seatX: 183.2,
    seatZ: 149.7,
    seatYaw: Math.PI,
  },
  {
    id: 'shop_tripolia',
    name: 'Tripolia Brassware & Spice House',
    minX: 74.0,
    maxX: 85.0,
    minZ: 204.0,
    maxZ: 214.5,
    counterX: 79.5,
    counterZ: 208.5,
    interactRadius: 2.9,
    doorSide: 'south',
  },
  {
    id: 'shop_raj_mandir',
    name: 'Panch Batti Kachori & Cinema Snacks',
    minX: -94.0,
    maxX: -83.0,
    minZ: 289.5,
    maxZ: 300.0,
    counterX: -88.5,
    counterZ: 294.5,
    interactRadius: 2.9,
    doorSide: 'south',
    tableX: -86.2,
    tableZ: 297.2,
    seatX: -86.2,
    seatZ: 296.3,
    seatYaw: 0,
  },
  {
    id: 'cafe_statue',
    name: 'Statue Circle Sunset Coffee & Chaat',
    minX: 110.0,
    maxX: 121.0,
    minZ: 389.0,
    maxZ: 399.5,
    counterX: 115.5,
    counterZ: 394.0,
    interactRadius: 2.9,
    doorSide: 'south',
    tableX: 113.2,
    tableZ: 396.8,
    seatX: 113.2,
    seatZ: 395.9,
    seatYaw: 0,
  },
  {
    id: 'shop_patrika',
    name: 'Patrika Gate Rajasthani Artisans Studio',
    minX: 136.0,
    maxX: 146.5,
    minZ: 636.0,
    maxZ: 646.5,
    counterX: 141.2,
    counterZ: 640.5,
    interactRadius: 2.9,
    doorSide: 'south',
  },
];

// Keep legacy constants mapped smoothly
export const JOHARI_SHOP_POS = { x: 146.6, y: PROMENADE_Y, z: 290.0 };
export const BAPU_SHOP_POS = { x: 95.0, y: PROMENADE_Y, z: 349.6 };
export const WTP_INTERACT_POS = { x: 188.6, y: PROMENADE_Y, z: 796.0 };

export const SPRINT_START_AMER = { x: -128.0, z: 33.0 };
export const SPRINT_START_JLN = { x: 155.0, z: 420.0 };

export const LANDMARKS: ReadonlyArray<LandmarkInfo> = [
  {
    id: 'jal_mahal',
    name: 'Jal Mahal Waterfront',
    subtitle: 'Man Sagar Lake & Aravalli Promenade',
    x: 0,
    z: 20,
    radius: 36,
    rewardInr: 0,
  },
  {
    id: 'maota_lake',
    name: 'Maota Lake & Dilaram Bagh',
    subtitle: 'Arcaded Lakeside Terrace Below Amer Fort',
    x: -74,
    z: -172,
    radius: 38,
    rewardInr: 750,
  },
  {
    id: 'amer_fort',
    name: 'Amer Fort · Jaleb Chowk',
    subtitle: 'Suraj Pol, 4 Chhatri Turrets & Sheesh Mahal Crest',
    x: 6,
    z: -298,
    radius: 38,
    rewardInr: 1500,
  },
  {
    id: 'city_palace',
    name: 'City Palace · Royal Precinct',
    subtitle: 'Chandra Mahal, Mubarak Mahal & Pritam Niwas Chowk',
    x: 97,
    z: 94,
    radius: 38,
    rewardInr: 1200,
  },
  {
    id: 'jantar_mantar',
    name: 'Jantar Mantar Observatory',
    subtitle: 'UNESCO World Heritage · Samrat Yantra & Celestial Instruments',
    x: 91,
    z: 158,
    radius: 38,
    rewardInr: 1300,
  },
  {
    id: 'hawa_mahal',
    name: 'Hawa Mahal',
    subtitle: 'Palace of Winds · Sireh Deori Market',
    x: 165,
    z: 176,
    radius: 34,
    rewardInr: 800,
  },
  {
    id: 'johari_bazaar',
    name: 'Johari Bazaar',
    subtitle: 'Jaipur Jewellery & Blue Pottery Emporium',
    x: 165,
    z: 290,
    radius: 34,
    rewardInr: 650,
  },
  {
    id: 'raj_mandir',
    name: 'Raj Mandir Cinema',
    subtitle: 'Art Moderne Heritage Theatre · Panch Batti',
    x: -118,
    z: 310,
    radius: 34,
    rewardInr: 900,
  },
  {
    id: 'bapu_bazaar',
    name: 'Bapu Bazaar',
    subtitle: 'Bandhej Silk, Lac Bangles & Mojari House',
    x: 95,
    z: 365,
    radius: 34,
    rewardInr: 650,
  },
  {
    id: 'statue_circle',
    name: 'Statue Circle',
    subtitle: 'Maharaja Sawai Jai Singh II Marble Canopy',
    x: 115,
    z: 420,
    radius: 32,
    rewardInr: 750,
  },
  {
    id: 'pink_city',
    name: 'MI Road & Pink City West',
    subtitle: 'Lassiwala Mithai & Tripolia Heritage Loop',
    x: 25,
    z: 280,
    radius: 38,
    rewardInr: 650,
  },
  {
    id: 'toran_dwar',
    name: 'Toran Dwar',
    subtitle: 'Royal Ceremonial Gateway · JLN Marg',
    x: 165,
    z: 515,
    radius: 34,
    rewardInr: 700,
  },
  {
    id: 'patrika_gate',
    name: 'Patrika Gate',
    subtitle: 'Nine-Arch Painted Heritage Monument · Jawahar Circle',
    x: 150,
    z: 685,
    radius: 42,
    rewardInr: 1100,
  },
  {
    id: 'gt_central',
    name: 'Gaurav Tower (GT Central)',
    subtitle: 'String-Lit Courtyard & Modern Bistro',
    x: 142,
    z: 845,
    radius: 34,
    rewardInr: 800,
  },
  {
    id: 'wtp',
    name: 'World Trade Park',
    subtitle: 'Twin Curtain-Wall Glass Towers · Malviya Nagar',
    x: 184,
    z: 845,
    radius: 42,
    rewardInr: 1200,
  },
];

export const ZONE_LABELS: Record<ZoneId, string> = {
  jal_mahal: 'Jal Mahal Waterfront',
  maota_lake: 'Maota Lake & Dilaram Bagh',
  amer_fort: 'Amer Fort · Jaleb Chowk',
  amer_gateway: 'Amer Road · Pink City Gate',
  city_palace: 'City Palace · Royal Heritage of Jaipur',
  jantar_mantar: 'Jantar Mantar · The Science of the Stars',
  hawa_mahal: 'Hawa Mahal · Sireh Deori Market',
  johari_bazaar: 'Johari Bazaar',
  bapu_bazaar: 'Bapu Bazaar',
  pink_city: 'Historic Pink City & MI Road',
  raj_mandir: 'Raj Mandir Cinema · Panch Batti',
  statue_circle: 'Statue Circle · Jaipur',
  toran_dwar: 'Toran Dwar · JLN Marg',
  patrika_gate: 'Patrika Gate · Jawahar Circle',
  gt_central: 'Gaurav Tower · GT Central Plaza',
  wtp: 'World Trade Park (WTP)',
};

export function getZoneAt(x: number, z: number): ZoneId {
  if (z <= -245) return 'amer_fort';
  if (z <= -130) return 'maota_lake';
  if (z < 52 && x < 105) return 'jal_mahal';
  if (
    x >= CITY_PALACE_BOUNDS.minX &&
    x <= CITY_PALACE_BOUNDS.maxX + 6 &&
    z >= CITY_PALACE_BOUNDS.minZ &&
    z <= CITY_PALACE_BOUNDS.maxZ
  ) {
    return 'city_palace';
  }
  if (
    x >= JANTAR_MANTAR_BOUNDS.minX &&
    x <= JANTAR_MANTAR_BOUNDS.maxX + 4 &&
    z > JANTAR_MANTAR_BOUNDS.minZ - 2 &&
    z <= JANTAR_MANTAR_BOUNDS.maxZ + 6
  ) {
    return 'jantar_mantar';
  }
  if (z < 115 && x >= 105) return 'amer_gateway';
  if (x < -45 && z >= 270 && z <= 355) return 'raj_mandir';
  if (z >= 115 && z < 236 && x >= 132) return 'hawa_mahal';
  if (z >= 236 && z < 350 && x >= 132) return 'johari_bazaar';
  if (z >= 395 && z < 448 && x >= 85 && x < 148) return 'statue_circle';
  if (z >= 342 && z < 405 && x >= 45 && x < 185) return 'bapu_bazaar';
  if (z >= 210 && z < 405 && x < 132) return 'pink_city';
  if (z >= 405 && z < 595) return 'toran_dwar';
  if (z >= 595 && z < 765) return 'patrika_gate';
  if (z >= 765 && x < 156) return 'gt_central';
  return 'wtp';
}

export const TREE_POSITIONS: ReadonlyArray<{ x: number; z: number; scale: number }> = [
  // Jal Mahal Waterfront & Broad Amer Road (Dense Dual-Side Shade Trees)
  { x: -150, z: 18.0, scale: 1.12 },
  { x: -132, z: 18.2, scale: 1.06 },
  { x: -112, z: 18.0, scale: 1.08 },
  { x: -92, z: 18.0, scale: 1.05 },
  { x: -78, z: 22.8, scale: 1.0 },
  { x: -64, z: 18.2, scale: 1.12 },
  { x: -45, z: 22.8, scale: 0.98 },
  { x: -24, z: 18.0, scale: 1.08 },
  { x: 26, z: 18.2, scale: 1.1 },
  { x: 48, z: 22.8, scale: 1.0 },
  { x: 68, z: 18.0, scale: 1.15 },
  { x: 88, z: 22.8, scale: 1.04 },
  { x: 106, z: 18.2, scale: 1.08 },
  { x: 122, z: 18.0, scale: 1.04 },
  // South Sidewalk opposite Jal Mahal Waterfront
  { x: -152, z: 42.0, scale: 1.15 },
  { x: -128, z: 41.8, scale: 1.12 },
  { x: -102, z: 42.0, scale: 1.18 },
  { x: -78, z: 41.8, scale: 1.18 },
  { x: -58, z: 42.0, scale: 1.12 },
  { x: -38, z: 41.8, scale: 1.1 },
  { x: -18, z: 42.0, scale: 1.14 },
  { x: -2, z: 41.8, scale: 1.15 },
  { x: 38, z: 41.8, scale: 1.08 },
  { x: 69, z: 42.0, scale: 1.16 },
  { x: 86, z: 41.8, scale: 1.2 },
  { x: 104, z: 42.0, scale: 1.1 },
  { x: 122, z: 41.8, scale: 1.08 },
  { x: 142, z: 42.0, scale: 1.1 },
  // Sireh Deori, Hawa Mahal & Johari Bazaar (Both Sides of Street)
  { x: 155.2, z: 66, scale: 1.04 },
  { x: 174.8, z: 72, scale: 1.06 },
  { x: 155.2, z: 90, scale: 1.05 },
  { x: 174.8, z: 110, scale: 1.08 },
  { x: 155.2, z: 118, scale: 1.02 },
  { x: 155.2, z: 141, scale: 1.0 },
  { x: 174.8, z: 162, scale: 1.04 },
  { x: 174.8, z: 194, scale: 1.05 },
  { x: 155.2, z: 204, scale: 1.02 },
  { x: 174.8, z: 244, scale: 1.02 },
  { x: 155.2, z: 256, scale: 0.96 },
  { x: 174.8, z: 274, scale: 1.0 },
  { x: 155.2, z: 278, scale: 0.96 },
  { x: 155.2, z: 306, scale: 1.0 },
  { x: 174.8, z: 312, scale: 0.98 },
  { x: 174.8, z: 336, scale: 1.02 },
  { x: 155.2, z: 344, scale: 0.98 },
  // Bapu Bazaar, Tripolia & West Pink City Loop (Both Sides)
  { x: 138, z: 355.5, scale: 1.0 },
  { x: 122, z: 355.5, scale: 0.98 },
  { x: 74, z: 355.5, scale: 1.02 },
  { x: 50, z: 355.5, scale: 1.0 },
  { x: 134, z: 374.5, scale: 1.02 },
  { x: 108, z: 374.5, scale: 1.05 },
  { x: 82, z: 374.5, scale: 1.04 },
  { x: 56, z: 374.5, scale: 1.02 },
  { x: 38, z: 374.5, scale: 1.06 },
  { x: 15.5, z: 344, scale: 1.04 },
  { x: 34.5, z: 336, scale: 1.02 },
  { x: 15.5, z: 314, scale: 1.05 },
  { x: 34.5, z: 292, scale: 1.04 },
  { x: 15.5, z: 266, scale: 1.02 },
  { x: 34.5, z: 252, scale: 1.0 },
  { x: 56, z: 215.5, scale: 1.02 },
  { x: 96, z: 215.5, scale: 1.02 },
  { x: 124, z: 215.5, scale: 1.04 },
  { x: 64, z: 234.5, scale: 1.02 },
  { x: 102, z: 234.5, scale: 1.0 },
  { x: 132, z: 234.5, scale: 1.04 },
  // MI Road -> Raj Mandir Twin Tree Lines
  { x: -22, z: 300.5, scale: 1.08 },
  { x: -45, z: 300.5, scale: 1.05 },
  { x: -72, z: 300.5, scale: 1.1 },
  { x: -104, z: 300.5, scale: 1.08 },
  { x: -22, z: 319.5, scale: 1.08 },
  { x: -50, z: 319.5, scale: 1.06 },
  { x: -76, z: 319.5, scale: 1.1 },
  { x: -100, z: 319.5, scale: 1.06 },
  // JLN Marg South Corridor -> Toran Dwar -> Patrika Gate -> GT/WTP (Dense Both Sides)
  { x: 153.2, z: 392, scale: 1.12 },
  { x: 176.8, z: 404, scale: 1.12 },
  { x: 153.2, z: 446, scale: 1.12 },
  { x: 176.8, z: 448, scale: 1.1 },
  { x: 153.2, z: 472, scale: 1.15 },
  { x: 176.8, z: 482, scale: 1.14 },
  { x: 176.8, z: 516, scale: 1.12 },
  { x: 176.8, z: 545, scale: 1.12 },
  { x: 153.2, z: 556, scale: 1.14 },
  { x: 153.2, z: 582, scale: 1.08 },
  { x: 176.8, z: 604, scale: 1.14 },
  { x: 153.2, z: 616, scale: 1.12 },
  { x: 176.8, z: 638, scale: 1.12 },
  { x: 153.2, z: 632, scale: 1.14 },
  { x: 176.8, z: 678, scale: 1.12 },
  { x: 176.8, z: 718, scale: 1.12 },
  { x: 153.2, z: 730, scale: 1.14 },
  { x: 176.8, z: 752, scale: 1.14 },
  { x: 153.2, z: 760, scale: 1.16 },
  { x: 176.8, z: 782, scale: 1.12 },
  { x: 153.2, z: 794, scale: 1.12 },
  { x: 153.2, z: 822, scale: 1.12 },
  { x: 153.2, z: 868, scale: 1.14 },
  { x: 176.8, z: 874, scale: 1.12 },
];

export const BENCH_POSITIONS: ReadonlyArray<{ x: number; z: number }> = [
  { x: -52, z: 14.8 },
  { x: -20, z: 14.8 },
  { x: -8, z: 14.8 },
  { x: 9, z: 14.8 },
  { x: 22, z: 14.8 },
  { x: 54, z: 14.8 },
  { x: -82, z: 14.8 },
  { x: 84, z: 14.8 },
];

export const STREETLIGHT_POSITIONS: ReadonlyArray<{ x: number; z: number }> = [
  { x: -146, z: 25.4 },
  { x: -124, z: 25.4 },
  { x: -102, z: 25.4 },
  { x: -80, z: 25.4 },
  { x: -58, z: 25.4 },
  { x: -36, z: 25.4 },
  { x: -10, z: 25.4 },
  { x: 11, z: 25.4 },
  { x: 36, z: 25.4 },
  { x: 58, z: 25.4 },
  { x: 80, z: 25.4 },
  { x: 102, z: 25.4 },
  { x: -136, z: 40.6 },
  { x: -90, z: 40.6 },
  { x: -46, z: 40.6 },
  { x: 0, z: 40.6 },
  { x: 46, z: 40.6 },
  { x: 90, z: 40.6 },
  // Pink City Streetlights
  { x: 156.2, z: 70 },
  { x: 173.8, z: 100 },
  { x: 156.2, z: 136 },
  { x: 173.8, z: 164 },
  { x: 156.2, z: 198 },
  { x: 156.2, z: 252 },
  { x: 173.8, z: 288 },
  { x: 156.2, z: 328 },
  { x: 132, z: 357.3 },
  { x: 56, z: 357.3 },
  { x: 17.3, z: 330 },
  { x: 32.7, z: 290 },
  { x: 17.3, z: 250 },
  { x: 64, z: 217.3 },
  { x: 118, z: 232.7 },
  // MI Road -> Raj Mandir Streetlights
  { x: -20, z: 302.5 },
  { x: -70, z: 317.5 },
  { x: -110, z: 302.5 },
  // JLN Marg South Corridor Streetlights (cleared of Statue Circle 24m avenue & WTP bus shelter)
  { x: 155.8, z: 438 },
  { x: 174.2, z: 440 },
  { x: 155.8, z: 472 },
  { x: 174.2, z: 540 },
  { x: 155.8, z: 575 },
  { x: 174.2, z: 615 },
  { x: 174.2, z: 655 },
  { x: 174.2, z: 715 },
  { x: 155.8, z: 755 },
  { x: 174.2, z: 795 },
  { x: 155.8, z: 824 },
  { x: 155.8, z: 875 },
];

// ============================================================================
// DIRECT LAKESIDE AMER ROAD & PANORAMIC ASCENT TO MAOTA LAKE & AMER FORT
// Runs straight NNW along Man Sagar's western shore looking directly at Amer Fort
// ============================================================================
const AMER_CLIMB_CTRL = [
  new THREE.Vector3(-146, ROAD_Y, 33.1),
  new THREE.Vector3(-160, 1.44, 24.0),
  new THREE.Vector3(-156, 1.52, -18.0),
  new THREE.Vector3(-148, 1.72, -82.0),
  new THREE.Vector3(-128, 2.02, -138.0),
  new THREE.Vector3(-114, 2.3, -168.0),
  new THREE.Vector3(-113, 2.55, -188.0),
  new THREE.Vector3(-98, 4.8, -216.0),
  new THREE.Vector3(-62, 10.2, -238.0),
  new THREE.Vector3(-12, 15.6, -248.0),
  new THREE.Vector3(34, 20.8, -264.0),
  new THREE.Vector3(54, 23.6, -294.0),
  new THREE.Vector3(36, AMER_COURTYARD_Y, -300.0),
  new THREE.Vector3(12, AMER_COURTYARD_Y, -300.0),
];

const _amerCurve = new THREE.CatmullRomCurve3(AMER_CLIMB_CTRL, false, 'centripetal', 0.45);
export const AMER_ROAD_SAMPLES: ReadonlyArray<{
  x: number;
  y: number;
  z: number;
  tx: number;
  tz: number;
}> = (() => {
  const count = 112;
  const pts: Array<{ x: number; y: number; z: number; tx: number; tz: number }> = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const p = _amerCurve.getPoint(t);
    const tan = _amerCurve.getTangent(t);
    const hLen = Math.hypot(tan.x, tan.z) || 1;
    pts.push({ x: p.x, y: p.y, z: p.z, tx: tan.x / hLen, tz: tan.z / hLen });
  }
  return pts;
})();

export function sampleAmerClimbRoad(
  x: number,
  z: number,
): {
  dist: number;
  elevation: number;
  idx: number;
  tx: number;
  tz: number;
  cx: number;
  cz: number;
} {
  let bestDistSq = Infinity;
  let bestY = ROAD_Y;
  let bestIdx = 0;
  let bestTx = 0;
  let bestTz = -1;
  let bestCx = x;
  let bestCz = z;

  for (let i = 0; i < AMER_ROAD_SAMPLES.length - 1; i++) {
    const a = AMER_ROAD_SAMPLES[i];
    const b = AMER_ROAD_SAMPLES[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const lenSq = abx * abx + abz * abz;
    let proj = lenSq > 0.0001 ? ((x - a.x) * abx + (z - a.z) * abz) / lenSq : 0;
    proj = Math.max(0, Math.min(1, proj));
    const cx = a.x + abx * proj;
    const cz = a.z + abz * proj;
    const dSq = (x - cx) * (x - cx) + (z - cz) * (z - cz);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestY = a.y + (b.y - a.y) * proj;
      bestIdx = i;
      bestTx = a.tx;
      bestTz = a.tz;
      bestCx = cx;
      bestCz = cz;
    }
  }

  return {
    dist: Math.sqrt(bestDistSq),
    elevation: bestY,
    idx: bestIdx,
    tx: bestTx,
    tz: bestTz,
    cx: bestCx,
    cz: bestCz,
  };
}

/**
 * Shared terrain noise & heightmap so Aravalli hills & foliage snap identically
 * with zero mountains south of Z >= 25.
 */
function tHash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function tNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = tHash(ix + iz * 57);
  const b = tHash(ix + 1 + iz * 57);
  const c = tHash(ix + (iz + 1) * 57);
  const d = tHash(ix + 1 + (iz + 1) * 57);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function terrainFbm(x: number, z: number): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * tNoise2D(x * freq, z * freq);
    freq *= 2.08;
    amp *= 0.48;
  }
  return v;
}

export function aravalliHeightAt(x: number, z: number): number {
  // Strictly flat mountain-free Jaipur city plain everywhere Z >= 25
  if (z >= 25) {
    return 0.85;
  }

  // Keep Amer Road & Promenade basin flat along southern shoreline
  if (z >= 10 && x >= -245 && x <= 195) {
    return 0.85;
  }

  // Maota Lake submerged basin at foot of Amer Fort cliff (X: -52..28, Z: -224..-166)
  const mNormX = (x + 10) / 40;
  const mNormZ = (z + 196) / 28;
  const maotaRadial = Math.sqrt(mNormX * mNormX + mNormZ * mNormZ);
  if (maotaRadial < 0.96) {
    return -0.55;
  }

  // Keep Maota Lake Western & Dilaram Bagh Viewing Esplanade clear
  if (x >= -106 && x <= -48 && z >= -190 && z <= -152) {
    return 1.85;
  }

  // Sculpted wide hilltop plateau for Monumental Amer Fort & Jaleb Chowk (X: -50..50, Z: -340..-262)
  if (x >= -50 && x <= 50 && z >= -340 && z <= -262) {
    return AMER_COURTYARD_Y - 0.15;
  }

  // Small lush island inside Man Sagar Lake behind Jal Mahal
  const islandDist = Math.hypot(x + 42, z + 118);
  if (islandDist < 16) {
    const t = 1 - islandDist / 16;
    return -1.2 + Math.pow(t, 1.3) * 4.2 + terrainFbm(x * 0.14, z * 0.14) * 1.0;
  }

  // Man Sagar Lake basin stays submerged
  const lakeCenterZ = -82;
  const normX = (x - 4) / 138;
  const normZ = (z - lakeCenterZ) / 86;
  const radial = Math.sqrt(normX * normX + normZ * normZ);
  if (radial < 0.92 && z > -148) {
    return -2.2;
  }

  // Keep central Man Sagar -> Maota -> Amer Fort sightline valley COMPLETELY OPEN (zero hills blocking view!)
  const valleyHalfW = z > -185 ? 112 : 96;
  const valleyClear =
    1 -
    THREE.MathUtils.smoothstep(Math.abs(x + 16), valleyHalfW - 24, valleyHalfW + 32) *
      1;
  const southOfAmerClear = THREE.MathUtils.smoothstep(z, -242, -215);
  const sightlineClearMask = 1 - valleyClear * southOfAmerClear;

  const urbanFade = 1 - THREE.MathUtils.smoothstep(z, -24, 24);
  const riseMask = THREE.MathUtils.smoothstep(radial, 0.92, 1.38) * urbanFade * sightlineClearMask;

  const n1 = terrainFbm(x * 0.014 + 4.2, z * 0.014 - 2.1);
  const ridge = 1.0 - Math.abs(terrainFbm(x * 0.022 - 1.5, z * 0.022 + 3.4) * 2.0 - 1.0);
  const detail = terrainFbm(x * 0.055, z * 0.055) * 3.8;

  // Dramatic Amer Fort Aravalli hill slope + towering Jaigarh Fort backdrop BEHIND Z < -325
  const amerMass =
    Math.exp(-Math.pow((x - 2) / 95, 2) - Math.pow((z + 305) / 56, 2)) * 21.5;
  const jaigarhRidge =
    Math.exp(-Math.pow((x + 68) / 115, 2) - Math.pow((z + 392) / 62, 2)) * 52.0;
  const eastPeak =
    Math.exp(-Math.pow((x - 165) / 90, 2) - Math.pow((z + 245) / 85, 2)) * 40.0;
  const westFlank =
    Math.exp(-Math.pow((x + 220) / 85, 2) - Math.pow((z + 185) / 115, 2)) * 34.0;
  const northBackdrop =
    Math.exp(-Math.pow((x - 10) / 210, 2) - Math.pow((z + 425) / 68, 2)) * 54.0;

  const baseHills = (12 + n1 * 26 + ridge * 17) * riseMask;
  let rawHeight =
    baseHills +
    amerMass +
    jaigarhRidge +
    eastPeak +
    westFlank +
    northBackdrop +
    detail * riseMask -
    1.2;

  // Enforce low lush valley floor anywhere across the open front sightline toward Amer Fort (Z: -225..10)
  if (z > -225 && x > -135 && x < 95) {
    const corrBlend = THREE.MathUtils.smoothstep(Math.abs(x + 20), 82, 118);
    rawHeight = THREE.MathUtils.lerp(Math.min(rawHeight, 1.55), rawHeight, corrBlend);
  }

  // Smooth terrace around Maota Lake shoreline
  if (maotaRadial >= 0.96 && maotaRadial < 1.32) {
    const shoreT = THREE.MathUtils.smoothstep(maotaRadial, 0.96, 1.32);
    rawHeight = THREE.MathUtils.lerp(1.75, rawHeight, shoreT);
  }

  // Smooth shoulder around wider Amer Fort plateau so ramparts sit organically on the hillside
  const platDx = Math.max(0, Math.abs(x) - 52);
  const platDz = Math.max(0, Math.abs(z + 301) - 40);
  const platDist = Math.hypot(platDx, platDz);
  if (platDist > 0 && platDist < 28) {
    const pt = THREE.MathUtils.smoothstep(platDist, 0, 28);
    rawHeight = THREE.MathUtils.lerp(AMER_COURTYARD_Y - 0.18, rawHeight, pt);
  }

  const groundBlend = THREE.MathUtils.smoothstep(z, -12, 24);
  let finalHeight = THREE.MathUtils.lerp(Math.max(-2.2, rawHeight), 0.85, groundBlend);

  // Carve a wide, open graded mountain corridor along the Direct Lakeside Amer Climb Road
  if (z < 40 || x < -140) {
    const road = sampleAmerClimbRoad(x, z);
    if (road.dist < 30.0) {
      const roadFloor = road.elevation - 0.48;
      const blend = THREE.MathUtils.smoothstep(road.dist, 12.5, 30.0);
      finalHeight = THREE.MathUtils.lerp(roadFloor, finalHeight, blend);
    }
  }

  return finalHeight;
}

/**
 * Ground elevation helper so walking/riding and props sit flush on every road, plaza, interior, or mountain climb.
 */
export function groundHeightAt(x: number, z: number): number {
  // Amer Fort Jaleb Chowk Plateau
  if (x >= -36 && x <= 38 && z >= -336 && z <= -264) {
    return AMER_COURTYARD_Y;
  }

  // Maota Lake Western & Dilaram Bagh Esplanade (X: -102..-50, Z: -186..-156)
  if (x >= -102 && x <= -50 && z >= -186 && z <= -156) {
    return 2.3;
  }

  // Smooth transition apron between Lakeside Amer Road (-114..-102) and Maota Esplanade
  if (x >= -114 && x < -102 && z >= -182 && z <= -156) {
    return 2.3;
  }

  // Direct Lakeside Broad Road Continuation & Climb Road (X < -142 or Z < 26)
  if (z < 26 || x < -142) {
    const road = sampleAmerClimbRoad(x, z);
    if (road.dist < 6.0) {
      return road.elevation;
    }
  }

  // Jal Mahal Terraces & Promenade
  if (z < 13.5 && x < 125) return PROMENADE_Y + 0.04;
  if (z <= 26.0 && x < 152) return PROMENADE_Y;
  if (x >= 173.4 && x <= 183.5 && z >= 167.0 && z <= 185.0) return PROMENADE_Y + 0.16;
  if (x >= 148.5 && x <= 155.5 && z >= 677.0 && z <= 693.0) return PROMENADE_Y + 0.12;

  // Rashivalaya Yantra slightly raised marble terrace inside Jantar Mantar
  if (x >= 77.0 && x <= 97.0 && z >= 168.0 && z <= 185.0) return PROMENADE_Y + 0.34;
  // Chakra Yantra raised marble terrace
  if (x >= 72.2 && x <= 79.8 && z >= 136.0 && z <= 142.2) return PROMENADE_Y + 0.22;

  const onAmerRoad = z >= 26.0 && z <= 40.2 && x >= -160 && x <= 174.0;
  const onJalMahalGarage = x >= 2.0 && x <= 34.0 && z >= 40.0 && z <= 52.2;
  const onSirehMonumentBay = x >= 150.2 && x <= 156.5 && z >= 90.0 && z <= 120.0;
  const onTripoliaMonumentBay = x >= 99.0 && x <= 119.0 && z >= 212.5 && z <= 218.2;
  const onMainNS = x >= 156.0 && x <= 174.0 && z >= 26.0 && z <= 888.0;
  const onTripolia = z >= 218.0 && z <= 232.0 && x >= 18.0 && x <= 172.0;
  const onBapu = z >= 358.0 && z <= 372.0 && x >= 18.0 && x <= 172.0;
  const onWestSt = x >= 18.0 && x <= 32.0 && z >= 218.0 && z <= 372.0;
  const onMiRoadSpur = z >= 303.0 && z <= 317.0 && x >= -126.0 && x <= 25.0;
  const onStatueSpur = z >= 408.0 && z <= 432.0 && x >= 115.0 && x <= 165.0;
  const statueDist = Math.hypot(x - STATUE_CIRCLE_POS.x, z - STATUE_CIRCLE_POS.z);
  const onStatueCircleRoad = statueDist >= 8.5 && statueDist <= 19.2;
  const onPatrikaSpur = z >= 655.0 && z <= 715.0 && x >= 146.0 && x <= 156.5;
  const onWtpParking = x >= 174.0 && x <= 198.0 && z >= 808.0 && z <= 878.0;
  const onGtForecourt = x >= 136.0 && x <= 156.0 && z >= 816.0 && z <= 874.0;

  if (
    onAmerRoad ||
    onJalMahalGarage ||
    onSirehMonumentBay ||
    onTripoliaMonumentBay ||
    onMainNS ||
    onTripolia ||
    onBapu ||
    onWestSt ||
    onMiRoadSpur ||
    onStatueSpur ||
    onStatueCircleRoad ||
    onPatrikaSpur ||
    onWtpParking ||
    onGtForecourt
  ) {
    return ROAD_Y;
  }

  return PROMENADE_Y;
}

/**
 * Clamped forward pitch angle along road slope so curb crossings never flip vehicles.
 */
export function groundPitchAt(x: number, z: number, yaw: number): number {
  if (z >= 40 && x >= -140) return 0;
  const dx = Math.sin(yaw) * 1.1;
  const dz = Math.cos(yaw) * 1.1;
  const hFront = groundHeightAt(x + dx, z + dz);
  const hBack = groundHeightAt(x - dx, z - dz);
  return THREE.MathUtils.clamp(-Math.atan2(hFront - hBack, 2.2), -0.24, 0.24);
}

/**
 * Checks whether player is standing inside any of the 6 physically enterable cafes or heritage shops.
 */
export function getActiveInteriorAt(x: number, z: number): ShopId | null {
  for (const room of INTERIOR_ZONES) {
    if (x >= room.minX && x <= room.maxX && z >= room.minZ && z <= room.maxZ) {
      return room.id;
    }
  }
  return null;
}

export const COLLIDER_BOXES: ReadonlyArray<ColliderBox> = [
  // Jal Mahal stalls & benches
  {
    id: 'panipuri-stall',
    minX: PANIPURI_POS.x - 1.65,
    maxX: PANIPURI_POS.x + 1.65,
    minZ: PANIPURI_POS.z - 1.15,
    maxZ: PANIPURI_POS.z + 1.15,
  },
  {
    id: 'chai-stall',
    minX: CHAI_POS.x - 1.85,
    maxX: CHAI_POS.x + 1.85,
    minZ: CHAI_POS.z - 1.25,
    maxZ: CHAI_POS.z + 1.25,
  },
  ...BENCH_POSITIONS.map((b, i) => ({
    id: `bench-${i}`,
    minX: b.x - 1.25,
    maxX: b.x + 1.25,
    minZ: b.z - 0.52,
    maxZ: b.z + 0.52,
  })),

  // Jal Mahal south heritage arcade wall split cleanly around Expanded 6-Vehicle Royal Garage (X: 2.0..34.0) & Jal Mahal Lakeside Cafe (X: 54..65)
  { id: 'amer-south-wall-w', minX: -165, maxX: 2.2, minZ: 43.4, maxZ: 55.0 },
  { id: 'amer-south-wall-mid', minX: 33.8, maxX: 53.8, minZ: 43.4, maxZ: 55.0 },
  { id: 'amer-south-wall-e', minX: 65.2, maxX: 150.5, minZ: 43.4, maxZ: 55.0 },

  // Expanded Jal Mahal Royal Garage (X: 2.0..34.0, Z: 41.2..51.8) + attached JCTSL City Bus Bay
  { id: 'garage-wall-west', minX: 1.9, maxX: 2.6, minZ: 41.2, maxZ: 51.8 },
  { id: 'garage-wall-east', minX: 33.3, maxX: 34.1, minZ: 41.2, maxZ: 51.8 },
  { id: 'garage-wall-back', minX: 1.9, maxX: 34.1, minZ: 50.8, maxZ: 52.2 },
  { id: 'garage-pillar-1', minX: 6.9, maxX: 7.4, minZ: 41.35, maxZ: 41.85 },
  { id: 'garage-pillar-2', minX: 10.7, maxX: 11.2, minZ: 41.35, maxZ: 41.85 },
  { id: 'garage-pillar-3', minX: 14.6, maxX: 15.1, minZ: 41.35, maxZ: 41.85 },
  { id: 'garage-pillar-4', minX: 18.8, maxX: 19.3, minZ: 41.35, maxZ: 41.85 },
  { id: 'garage-pillar-5', minX: 24.9, maxX: 25.5, minZ: 41.35, maxZ: 41.85 },
  { id: 'gateway-north-wall', minX: 124, maxX: 198, minZ: 12.0, maxZ: 25.4 },

  // Jal Mahal Lakeside Chai & Kulfi (X: 54..65, Z: 43.5..54.0, north doorway X: 57.7..61.3)
  { id: 'cafe-jal-mahal-front-w', minX: 53.8, maxX: 57.7, minZ: 43.2, maxZ: 44.0 },
  { id: 'cafe-jal-mahal-front-e', minX: 61.3, maxX: 65.2, minZ: 43.2, maxZ: 44.0 },
  { id: 'cafe-jal-mahal-side-w', minX: 53.6, maxX: 54.4, minZ: 43.5, maxZ: 54.2 },
  { id: 'cafe-jal-mahal-side-e', minX: 64.6, maxX: 65.4, minZ: 43.5, maxZ: 54.2 },
  { id: 'cafe-jal-mahal-back', minX: 53.8, maxX: 65.2, minZ: 53.6, maxZ: 55.2 },
  { id: 'cafe-jal-mahal-counter', minX: 55.8, maxX: 63.2, minZ: 50.6, maxZ: 52.8 },

  // Sireh Deori / Hawa Mahal / Johari West Facades (openings at Z=76..86 City Palace Gate & Z=124..134 Jantar Mantar Gate)
  { id: 'sireh-west-wall-n', minX: 132, maxX: 150.5, minZ: 43.4, maxZ: 76.2 },
  { id: 'sireh-west-wall-m', minX: 132, maxX: 150.5, minZ: 85.8, maxZ: 124.2 },
  { id: 'sireh-west-wall-s', minX: 132, maxX: 150.5, minZ: 133.8, maxZ: 156.0 },
  { id: 'hawa-mahal-building', minX: 125, maxX: 151.0, minZ: 156.0, maxZ: 196.0 },
  { id: 'hawa-west-south', minX: 132, maxX: 150.5, minZ: 196.0, maxZ: 215.0 },

  // =========================================================================
  // CITY PALACE PRECINCT (X: 8..128, Z: 56..119)
  // =========================================================================
  { id: 'cp-wall-north', minX: 8.0, maxX: 128.0, minZ: 55.5, maxZ: 59.5 },
  { id: 'cp-wall-west', minX: 7.5, maxX: 12.0, minZ: 58.0, maxZ: 119.0 },
  { id: 'cp-wall-south-w', minX: 8.0, maxX: 54.2, minZ: 116.8, maxZ: 120.5 },
  { id: 'cp-wall-south-e', minX: 61.8, maxX: 128.0, minZ: 116.8, maxZ: 120.5 },
  { id: 'cp-wall-east-n', minX: 124.5, maxX: 132.2, minZ: 58.0, maxZ: 76.2 },
  { id: 'cp-wall-east-s', minX: 124.5, maxX: 132.2, minZ: 85.8, maxZ: 118.0 },
  // Chandra Mahal 7-storey palace block + courtyard dividing wall around Rajendra Pol (Z=85.5..92.5)
  { id: 'cp-chandra-mahal', minX: 14.0, maxX: 64.0, minZ: 59.0, maxZ: 74.5 },
  { id: 'cp-rajendra-wall-n', minX: 65.5, maxX: 69.5, minZ: 60.0, maxZ: 85.5 },
  { id: 'cp-rajendra-wall-s', minX: 65.5, maxX: 69.5, minZ: 92.5, maxZ: 117.0 },
  // Mubarak Mahal reception pavilion & Sawai Man Singh II Clock Tower
  { id: 'cp-mubarak-mahal', minX: 89.0, maxX: 105.0, minZ: 81.0, maxZ: 97.0 },
  { id: 'cp-clock-tower', minX: 110.5, maxX: 118.5, minZ: 61.5, maxZ: 68.5 },

  // =========================================================================
  // JANTAR MANTAR OBSERVATORY (X: 50..128, Z: 120..195)
  // =========================================================================
  { id: 'jm-wall-west', minX: 48.5, maxX: 51.8, minZ: 120.0, maxZ: 194.5 },
  { id: 'jm-wall-east', minX: 126.2, maxX: 132.2, minZ: 133.8, maxZ: 192.0 },
  { id: 'jm-wall-south-w', minX: 50.0, maxX: 104.2, minZ: 190.5, maxZ: 195.2 },
  { id: 'jm-wall-south-e', minX: 113.8, maxX: 128.0, minZ: 190.5, maxZ: 195.2 },
  // Astronomical Instrument Plinth Colliders (tightly hugging structures, preserving walkways)
  { id: 'jm-samrat-gnomon', minX: 109.2, maxX: 113.8, minZ: 158.0, maxZ: 182.0 },
  { id: 'jm-samrat-quad-w', minX: 100.5, maxX: 106.5, minZ: 167.2, maxZ: 173.2 },
  { id: 'jm-samrat-quad-e', minX: 116.5, maxX: 122.5, minZ: 167.2, maxZ: 173.2 },
  { id: 'jm-jai-prakash', minX: 81.8, maxX: 90.2, minZ: 147.2, maxZ: 157.8 },
  { id: 'jm-chakra-yantra', minX: 73.2, maxX: 78.8, minZ: 137.0, maxZ: 140.8 },
  { id: 'jm-narivalaya', minX: 85.2, maxX: 89.8, minZ: 125.0, maxZ: 128.0 },
  { id: 'jm-dhruva', minX: 73.2, maxX: 75.8, minZ: 125.0, maxZ: 128.0 },
  { id: 'jm-laghu-samrat', minX: 61.5, maxX: 65.5, minZ: 129.0, maxZ: 135.0 },
  { id: 'jm-bhitti-wall', minX: 96.4, maxX: 98.2, minZ: 131.5, maxZ: 140.5 },
  { id: 'jm-yantra-raj', minX: 116.5, maxX: 119.5, minZ: 137.2, maxZ: 140.8 },
  // Rashivalaya 3 compact dial cluster rows on raised terrace so visitor can walk between rows
  { id: 'jm-rashivalaya-n', minX: 80.5, maxX: 93.5, minZ: 170.2, maxZ: 172.2 },
  { id: 'jm-rashivalaya-m', minX: 80.5, maxX: 93.5, minZ: 174.8, maxZ: 176.8 },
  { id: 'jm-rashivalaya-s', minX: 80.5, maxX: 93.5, minZ: 179.4, maxZ: 181.4 },

  // Main East Outer Wall carved around cafe_hawa (Z: 146.5..157.5), photo terrace (166.5..185.5), cafe_jln, cafe_wtp
  { id: 'city-east-north', minX: 179.5, maxX: 205, minZ: 24.0, maxZ: 146.2 },
  { id: 'cafe-hawa-front-n', minX: 179.2, maxX: 180.0, minZ: 146.2, maxZ: 150.2 },
  { id: 'cafe-hawa-front-s', minX: 179.2, maxX: 180.0, minZ: 153.8, maxZ: 157.8 },
  { id: 'cafe-hawa-side-n', minX: 179.5, maxX: 190.4, minZ: 145.8, maxZ: 146.8 },
  { id: 'cafe-hawa-side-s', minX: 179.5, maxX: 190.4, minZ: 157.2, maxZ: 158.2 },
  { id: 'cafe-hawa-back', minX: 189.8, maxX: 205.0, minZ: 146.2, maxZ: 157.8 },
  { id: 'cafe-hawa-counter', minX: 186.6, maxX: 189.0, minZ: 148.0, maxZ: 156.0 },
  { id: 'city-east-hawa-gap', minX: 179.5, maxX: 205, minZ: 157.8, maxZ: 166.5 },
  { id: 'photo-terrace-back', minX: 182.8, maxX: 205, minZ: 166.5, maxZ: 185.5 },
  { id: 'city-east-mid', minX: 179.5, maxX: 205, minZ: 185.5, maxZ: 215.5 },
  { id: 'johari-east-wall', minX: 179.5, maxX: 205, minZ: 234.5, maxZ: 385.0 },

  // Central Walled City Block carved cleanly around shop_johari & shop_bapu
  { id: 'inner-city-north', minX: 35.5, maxX: 150.5, minZ: 235.5, maxZ: 284.2 },
  { id: 'inner-city-mid-west', minX: 35.5, maxX: 141.2, minZ: 284.2, maxZ: 344.2 },
  { id: 'inner-city-johari-south', minX: 141.2, maxX: 150.5, minZ: 295.8, maxZ: 344.2 },
  { id: 'inner-city-bapu-west', minX: 35.5, maxX: 89.2, minZ: 344.2, maxZ: 354.5 },
  { id: 'inner-city-bapu-east', minX: 100.8, maxX: 150.5, minZ: 344.2, maxZ: 354.5 },

  // Johari Shop interior walls & service counter
  { id: 'johari-front-n', minX: 150.4, maxX: 151.2, minZ: 284.2, maxZ: 288.2 },
  { id: 'johari-front-s', minX: 150.4, maxX: 151.2, minZ: 291.8, maxZ: 295.8 },
  { id: 'johari-counter', minX: 142.2, maxX: 144.8, minZ: 286.2, maxZ: 293.8 },

  // Bapu Shop interior walls & service counter
  { id: 'bapu-front-w', minX: 89.2, maxX: 93.2, minZ: 354.2, maxZ: 355.0 },
  { id: 'bapu-front-e', minX: 96.8, maxX: 100.8, minZ: 354.2, maxZ: 355.0 },
  { id: 'bapu-counter', minX: 91.2, maxX: 98.8, minZ: 345.2, maxZ: 347.5 },

  // Tripolia North Wall carved cleanly around shop_tripolia (X: 74..85) and Jantar Mantar Tripolia Gate (X: 104.2..113.8)
  { id: 'tripolia-north-wall-w', minX: 8.0, maxX: 73.8, minZ: 195.0, maxZ: 214.5 },
  { id: 'tripolia-north-wall-e1', minX: 85.2, maxX: 104.2, minZ: 195.0, maxZ: 214.5 },
  { id: 'tripolia-north-wall-e2', minX: 113.8, maxX: 150.5, minZ: 195.0, maxZ: 214.5 },
  { id: 'tripolia-back', minX: 73.8, maxX: 85.2, minZ: 195.0, maxZ: 204.2 },
  { id: 'tripolia-front-w', minX: 73.8, maxX: 77.7, minZ: 214.1, maxZ: 214.9 },
  { id: 'tripolia-front-e', minX: 81.3, maxX: 85.2, minZ: 214.1, maxZ: 214.9 },
  { id: 'tripolia-counter', minX: 75.8, maxX: 83.2, minZ: 204.8, maxZ: 207.2 },

  // Bapu Bazaar South Heritage Wall + Statue Circle Sunset Coffee (X: 110..121, Z: 389..399.5, south doorway X: 113.7..117.3)
  { id: 'bapu-south-wall', minX: 8.0, maxX: 148.5, minZ: 375.5, maxZ: 387.8 },
  { id: 'cafe-statue-back', minX: 109.8, maxX: 121.2, minZ: 388.4, maxZ: 389.4 },
  { id: 'cafe-statue-side-w', minX: 109.6, maxX: 110.4, minZ: 388.8, maxZ: 399.8 },
  { id: 'cafe-statue-side-e', minX: 120.6, maxX: 121.4, minZ: 388.8, maxZ: 399.8 },
  { id: 'cafe-statue-front-w', minX: 109.8, maxX: 113.7, minZ: 399.1, maxZ: 399.9 },
  { id: 'cafe-statue-front-e', minX: 117.3, maxX: 121.2, minZ: 399.1, maxZ: 399.9 },
  { id: 'cafe-statue-counter', minX: 111.8, maxX: 119.2, minZ: 390.0, maxZ: 392.4 },

  // Pink City West Wall carved around shop_lassiwala & MI Road Raj Mandir Spur
  { id: 'pink-west-wall-n', minX: -5.0, maxX: 14.5, minZ: 210.0, maxZ: 284.2 },
  { id: 'lassiwala-back', minX: -5.0, maxX: 4.0, minZ: 284.2, maxZ: 295.8 },
  { id: 'lassiwala-front-n', minX: 14.2, maxX: 15.0, minZ: 284.2, maxZ: 288.2 },
  { id: 'lassiwala-front-s', minX: 14.2, maxX: 15.0, minZ: 291.8, maxZ: 295.8 },
  { id: 'lassiwala-counter', minX: 4.8, maxX: 7.4, minZ: 286.2, maxZ: 293.8 },
  { id: 'pink-west-wall-mid', minX: -5.0, maxX: 14.5, minZ: 295.8, maxZ: 301.2 },
  { id: 'pink-west-wall-s', minX: -5.0, maxX: 14.5, minZ: 318.8, maxZ: 385.0 },

  // Panch Batti Kachori & Cinema Snacks (shop_raj_mandir: X: -94..-83, Z: 289.5..300.0, south doorway X: -90.3..-86.7)
  { id: 'raj-mandir-shop-back', minX: -94.2, maxX: -82.8, minZ: 289.0, maxZ: 290.0 },
  { id: 'raj-mandir-shop-side-w', minX: -94.4, maxX: -93.6, minZ: 289.4, maxZ: 300.2 },
  { id: 'raj-mandir-shop-side-e', minX: -83.4, maxX: -82.6, minZ: 289.4, maxZ: 300.2 },
  { id: 'raj-mandir-shop-front-w', minX: -94.2, maxX: -90.3, minZ: 299.6, maxZ: 300.4 },
  { id: 'raj-mandir-shop-front-e', minX: -86.7, maxX: -82.8, minZ: 299.6, maxZ: 300.4 },
  { id: 'raj-mandir-shop-counter', minX: -92.2, maxX: -84.8, minZ: 290.6, maxZ: 293.0 },

  // Raj Mandir Cinema body (X: -158..-127, Z: 294..326)
  { id: 'raj-mandir-building', minX: -158.0, maxX: -127.0, minZ: 294.0, maxZ: 326.0 },

  // JLN Marg South Corridor Landmarks
  { id: 'toran-dwar-monument', minX: 141.5, maxX: 151.8, minZ: 492.0, maxZ: 538.0 },

  // Cafe JLN Marg
  { id: 'cafe-jln-front-n', minX: 185.2, maxX: 186.0, minZ: 576.2, maxZ: 580.2 },
  { id: 'cafe-jln-front-s', minX: 185.2, maxX: 186.0, minZ: 583.8, maxZ: 587.8 },
  { id: 'cafe-jln-back', minX: 195.2, maxX: 198.0, minZ: 576.2, maxZ: 587.8 },
  { id: 'cafe-jln-side-n', minX: 185.2, maxX: 196.0, minZ: 575.8, maxZ: 576.8 },
  { id: 'cafe-jln-side-s', minX: 185.2, maxX: 196.0, minZ: 587.2, maxZ: 588.2 },
  { id: 'cafe-jln-counter', minX: 192.2, maxX: 194.6, minZ: 578.0, maxZ: 586.0 },

  // Patrika Gate + Artisans Studio (X: 136..146.5, Z: 636..646.5, south doorway X: 139.4..143.0)
  { id: 'shop-patrika-back', minX: 135.8, maxX: 146.7, minZ: 635.5, maxZ: 636.5 },
  { id: 'shop-patrika-side-w', minX: 135.6, maxX: 136.4, minZ: 636.0, maxZ: 646.8 },
  { id: 'shop-patrika-side-e', minX: 146.1, maxX: 146.9, minZ: 636.0, maxZ: 646.8 },
  { id: 'shop-patrika-front-w', minX: 135.8, maxX: 139.4, minZ: 646.1, maxZ: 646.9 },
  { id: 'shop-patrika-front-e', minX: 143.0, maxX: 146.7, minZ: 646.1, maxZ: 646.9 },
  { id: 'shop-patrika-counter', minX: 137.8, maxX: 144.6, minZ: 636.8, maxZ: 639.0 },
  { id: 'patrika-gate-north-wing', minX: 120.5, maxX: 135.5, minZ: 653.0, maxZ: 681.0 },
  { id: 'patrika-gate-south-wing', minX: 120.5, maxX: 135.5, minZ: 689.0, maxZ: 717.0 },
  { id: 'jawahar-garden-west-edge', minX: 78.0, maxX: 90.0, minZ: 645.0, maxZ: 725.0 },

  // Cafe WTP North Plaza
  { id: 'cafe-wtp-front-n', minX: 183.2, maxX: 184.0, minZ: 790.2, maxZ: 794.2 },
  { id: 'cafe-wtp-front-s', minX: 183.2, maxX: 184.0, minZ: 797.8, maxZ: 801.8 },
  { id: 'cafe-wtp-back', minX: 193.2, maxX: 196.0, minZ: 790.2, maxZ: 801.8 },
  { id: 'cafe-wtp-side-n', minX: 183.2, maxX: 194.0, minZ: 789.8, maxZ: 790.8 },
  { id: 'cafe-wtp-side-s', minX: 183.2, maxX: 194.0, minZ: 801.2, maxZ: 802.2 },
  { id: 'cafe-wtp-counter', minX: 190.2, maxX: 192.6, minZ: 792.0, maxZ: 800.0 },

  // Cafe GT Central Plaza
  { id: 'cafe-gt-front-n', minX: 134.5, maxX: 135.4, minZ: 839.2, maxZ: 843.2 },
  { id: 'cafe-gt-front-s', minX: 134.5, maxX: 135.4, minZ: 846.8, maxZ: 850.8 },
  { id: 'cafe-gt-back', minX: 112.0, maxX: 125.2, minZ: 834.0, maxZ: 856.0 },
  { id: 'cafe-gt-side-n', minX: 124.8, maxX: 135.4, minZ: 838.8, maxZ: 839.8 },
  { id: 'cafe-gt-side-s', minX: 124.8, maxX: 135.4, minZ: 850.2, maxZ: 851.2 },
  { id: 'cafe-gt-counter', minX: 126.0, maxX: 128.4, minZ: 841.0, maxZ: 849.0 },

  // World Trade Park (WTP) Twin Wings
  { id: 'wtp-north-wings', minX: 198.0, maxX: 244.0, minZ: 794.0, maxZ: 839.0 },
  { id: 'wtp-south-wings', minX: 198.0, maxX: 244.0, minZ: 851.0, maxZ: 896.0 },

  // Amer Fort Jaleb Chowk Palace Perimeter & Diwan-i-Aam (high elevation plateau Z: -336..-264)
  { id: 'amer-east-wall-n', minX: 31.0, maxX: 37.5, minZ: -338.0, maxZ: -305.0 },
  { id: 'amer-east-wall-s', minX: 31.0, maxX: 37.5, minZ: -294.5, maxZ: -264.0 },
  { id: 'amer-north-palace', minX: -36.0, maxX: 37.0, minZ: -346.0, maxZ: -332.0 },
  { id: 'amer-south-rampart', minX: -36.0, maxX: 37.0, minZ: -269.0, maxZ: -260.0 },
  { id: 'amer-west-ganesh-pol', minX: -41.0, maxX: -30.5, minZ: -336.0, maxZ: -264.0 },

  // Amer Jaleb Chowk Royal Emporium Pavilion (X: 10..20, Z: -326..-316, south doorway X: 13.2..16.8)
  { id: 'amer-shop-back', minX: 10.0, maxX: 20.0, minZ: -326.2, maxZ: -325.4 },
  { id: 'amer-shop-side-w', minX: 9.8, maxX: 10.6, minZ: -326.0, maxZ: -315.8 },
  { id: 'amer-shop-side-e', minX: 19.4, maxX: 20.2, minZ: -326.0, maxZ: -315.8 },
  { id: 'amer-shop-front-w', minX: 10.0, maxX: 13.2, minZ: -316.4, maxZ: -315.6 },
  { id: 'amer-shop-front-e', minX: 16.8, maxX: 20.0, minZ: -316.4, maxZ: -315.6 },
  { id: 'amer-shop-counter', minX: 11.8, maxX: 18.2, minZ: -325.0, maxZ: -323.0 },
];

export const COLLIDER_CIRCLES: ReadonlyArray<ColliderCircle> = [
  ...TREE_POSITIONS.map((t, i) => ({
    id: `tree-${i}`,
    x: t.x,
    z: t.z,
    radius: 0.72 * t.scale,
  })),
  ...STREETLIGHT_POSITIONS.map((l, i) => ({
    id: `lamp-${i}`,
    x: l.x,
    z: l.z,
    radius: 0.32,
  })),
  // Statue Circle center island marble pedestal
  {
    id: 'statue-circle-island',
    x: STATUE_CIRCLE_POS.x,
    z: STATUE_CIRCLE_POS.z,
    radius: 8.6,
  },
  // Jantar Mantar circular instruments (Digamsa Yantra + Twin Ram Yantra Pavilions)
  { id: 'jm-digamsa-circle', x: 62.5, z: 147.0, radius: 3.35 },
  { id: 'jm-ram-north-circle', x: 63.5, z: 162.0, radius: 3.3 },
  { id: 'jm-ram-south-circle', x: 63.5, z: 175.5, radius: 3.3 },
];

function minNorthZAtX(x: number): number {
  if (x < -150) return -340;
  if (x >= 124) return 25.4;
  if (Math.abs(x) < 7.2) return 10.1;
  if (x > -39.2 && x < -26.8) return 10.6;
  if (x > 28.8 && x < 41.2) return 10.6;
  return 13.4;
}

/**
 * Resolves smooth sliding collisions across all Jaipur districts, walk-in interiors,
 * Maota Lake esplanade, the western Aravalli Amer Climb Road, and Jaleb Chowk courtyard.
 */
export function resolveHorizontalCollision(
  x: number,
  z: number,
  actorRadius: number,
  options?: {
    ignoreActiva?: boolean;
    ignoreBike?: boolean;
    ignoreThar?: boolean;
    ignoreAuto?: boolean;
    ignoreBullet?: boolean;
    ignoreBus?: boolean;
    activaX?: number;
    activaZ?: number;
    bikeX?: number;
    bikeZ?: number;
    tharX?: number;
    tharZ?: number;
    autoX?: number;
    autoZ?: number;
    bulletX?: number;
    bulletZ?: number;
    busX?: number;
    busZ?: number;
    isRiding?: boolean;
  },
): { x: number; z: number; hit: boolean } {
  let rx = x;
  let rz = z;
  let hit = false;

  const isRiding = Boolean(options?.isRiding);

  // Direct Lakeside Climb Corridor, Maota Esplanade & Amer Fort Jaleb Chowk bounds
  if (rx < -144 || (rz < 24 && (rx < -118 || rz < -148))) {
    const inJalebChowk = rx >= -34 && rx <= 35 && rz <= -264 && rz >= -334;
    const inMaotaPlaza = rx >= -112 && rx <= -50 && rz <= -156 && rz >= -186;
    const nearClimbRoad = sampleAmerClimbRoad(rx, rz);

    if (inJalebChowk) {
      if (rz < -332 + actorRadius) {
        rz = -332 + actorRadius;
        hit = true;
      }
      if (rz > -268 - actorRadius) {
        rz = -268 - actorRadius;
        hit = true;
      }
      if (rx < -30 + actorRadius) {
        rx = -30 + actorRadius;
        hit = true;
      }
    } else if (inMaotaPlaza) {
      // Allow seamless transition between lakeside road and Maota Viewing Esplanade
      if (rx > -52 - actorRadius) {
        rx = -52 - actorRadius;
        hit = true;
      }
    } else if (nearClimbRoad.dist > 5.15 - actorRadius) {
      // Guide smoothly along the stone retaining parapet walls of the Direct Lakeside Climb Road
      const dx = rx - nearClimbRoad.cx;
      const dz = rz - nearClimbRoad.cz;
      const d = Math.hypot(dx, dz) || 1;
      const clampR = 5.15 - actorRadius;
      if (d > clampR && d < 32) {
        rx = nearClimbRoad.cx + (dx / d) * clampR;
        rz = nearClimbRoad.cz + (dz / d) * clampR;
        hit = true;
      } else if (d >= 32 && rz < 10) {
        // Keep Jal Mahal shore promenade visitors out of Man Sagar Lake water
        const minZ = isRiding && rz < 48 ? 25.8 : minNorthZAtX(rx);
        if (rz < minZ + actorRadius) {
          rz = minZ + actorRadius;
          hit = true;
        }
      }
    }
  } else {
    // Dynamic world safety envelope across Jal Mahal, Pink City, Raj Mandir, Statue Circle, and JLN Marg
    let minWorldX = -170;
    let maxWorldX = 184;

    if (!isRiding && rz >= 146 && rz <= 158) {
      // Allow walking into Hawa Windview Heritage Cafe
      maxWorldX = 190.5;
    }

    if (rz > 44 && rz < 289) {
      minWorldX = -2;
    } else if (!isRiding && rz >= 289 && rz < 295 && rx < 28) {
      // Allow walking into Panch Batti Kachori & Cinema Snacks north of MI Road
      minWorldX = -127.0;
    } else if (rz >= 289 && rz < 295) {
      minWorldX = -2;
    } else if (rz >= 295 && rz <= 325 && rx < 28) {
      // MI Road / Panch Batti Spur out to Raj Mandir Cinema
      minWorldX = -127.0;
    } else if (rz >= 325 && rz < 395) {
      minWorldX = 8.0;
    } else if (rz >= 395 && rz <= 442) {
      // Broad Statue Circle Corridor
      minWorldX = 94.0;
      maxWorldX = 184.0;
    } else if (rz > 442) {
      if (!isRiding && rz >= 635 && rz < 648) {
        minWorldX = 135.5;
      } else if (rz >= 645 && rz <= 725) {
        minWorldX = 92;
      } else if (rz >= 814 && rz <= 876) {
        // GT Central Forecourt + Plaza
        minWorldX = 125.0;
      } else {
        minWorldX = 149.5;
      }
      if (rz >= 788 && rz <= 886) {
        maxWorldX = 197.5;
      } else if (rz >= 574 && rz <= 590 && !isRiding) {
        // Allow walking into JLN Marg Cafe interior
        maxWorldX = 195.8;
      } else {
        maxWorldX = 179.5;
      }
    }

    if (rx < minWorldX + actorRadius) {
      rx = minWorldX + actorRadius;
      hit = true;
    } else if (rx > maxWorldX - actorRadius) {
      rx = maxWorldX - actorRadius;
      hit = true;
    }

    const minZ = isRiding && rz < 48 ? 25.8 : minNorthZAtX(rx);
    if (rz < minZ + actorRadius) {
      rz = minZ + actorRadius;
      hit = true;
    } else if (rz > 884 - actorRadius) {
      rz = 884 - actorRadius;
      hit = true;
    }

    if (isRiding) {
      const inGarageCorridor = rx >= 2.2 && rx <= 33.8 && rz >= 39.5 && rz <= 52.0;
      const inSirehParkingBay = rx >= 150.0 && rx <= 156.8 && rz >= 89.5 && rz <= 120.5;
      if (rz < 44 && rx > -154 && !inGarageCorridor) {
        if (rz < 25.8 + actorRadius) {
          rz = 25.8 + actorRadius;
          hit = true;
        } else if (rz > 40.3 - actorRadius && rx < 155) {
          rz = 40.3 - actorRadius;
          hit = true;
        }
      }
      if (rz >= 44 && rz < 60 && !inGarageCorridor && rx < 155) {
        rz = 40.3 - actorRadius;
        hit = true;
      }
      // Keep vehicles in outer street parking bays / roads and outside pedestrian City Palace & Jantar Mantar courtyards
      if (rz >= 58 && rz <= 196 && rx < 150.0 && !inSirehParkingBay) {
        rx = 150.0 + actorRadius;
        hit = true;
      }
      if (rz > 195 && rz < 214.0 && rx >= 50 && rx < 150.0) {
        rz = 214.0 + actorRadius;
        hit = true;
      }
      if (rz > 442) {
        const roadLeft =
          rz >= 655 && rz <= 715
            ? 137.0
            : rz >= 814 && rz <= 874
              ? 136.0
              : 156.0;
        const roadRight = rz >= 808 && rz <= 878 ? 196.5 : 174.0;
        if (rx < roadLeft + actorRadius) {
          rx = roadLeft + actorRadius;
          hit = true;
        } else if (rx > roadRight - actorRadius) {
          rx = roadRight - actorRadius;
          hit = true;
        }
      }
    } else if (rz < 13.4 && rx < 124) {
      if (Math.abs(rx) <= 8.2 && Math.abs(rx) > 7.2) {
        rx = Math.sign(rx) * 7.2;
        hit = true;
      } else if (rx >= -40.2 && rx <= -25.8) {
        if (rx < -39.2) {
          rx = -39.2;
          hit = true;
        } else if (rx > -26.8) {
          rx = -26.8;
          hit = true;
        }
      } else if (rx >= 27.8 && rx <= 42.2) {
        if (rx < 28.8) {
          rx = 28.8;
          hit = true;
        } else if (rx > 41.2) {
          rx = 41.2;
          hit = true;
        }
      }
    }
  }

  // Solid buildings, interior counters, walls, stalls, benches
  for (let i = 0; i < COLLIDER_BOXES.length; i++) {
    const box = COLLIDER_BOXES[i];
    const closestX = Math.max(box.minX, Math.min(rx, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(rz, box.maxZ));
    const dx = rx - closestX;
    const dz = rz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < actorRadius * actorRadius) {
      hit = true;
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = actorRadius - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
      } else {
        const dLeft = Math.abs(rx - box.minX);
        const dRight = Math.abs(box.maxX - rx);
        const dTop = Math.abs(rz - box.minZ);
        const dBottom = Math.abs(box.maxZ - rz);
        const m = Math.min(dLeft, dRight, dTop, dBottom);
        if (m === dLeft) rx = box.minX - actorRadius;
        else if (m === dRight) rx = box.maxX + actorRadius;
        else if (m === dTop) rz = box.minZ - actorRadius;
        else rz = box.maxZ + actorRadius;
      }
    }
  }

  // Trees, streetlights & Statue Circle center plinth
  for (let i = 0; i < COLLIDER_CIRCLES.length; i++) {
    const c = COLLIDER_CIRCLES[i];
    const dx = rx - c.x;
    const dz = rz - c.z;
    const minDist = c.radius + actorRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.00001) {
      hit = true;
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      rx += (dx / dist) * push;
      rz += (dz / dist) * push;
    }
  }

  // Parked Honda Activa
  if (!options?.ignoreActiva && options?.activaX !== undefined && options?.activaZ !== undefined) {
    const dx = rx - options.activaX;
    const dz = rz - options.activaZ;
    const minDist = 0.72 + actorRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.00001) {
      hit = true;
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      rx += (dx / dist) * push;
      rz += (dz / dist) * push;
    }
  }

  // Parked Sports Bike
  if (!options?.ignoreBike && options?.bikeX !== undefined && options?.bikeZ !== undefined) {
    const dx = rx - options.bikeX;
    const dz = rz - options.bikeZ;
    const minDist = 0.76 + actorRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.00001) {
      hit = true;
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      rx += (dx / dist) * push;
      rz += (dz / dist) * push;
    }
  }

  // Parked Mahindra Thar SUV
  if (!options?.ignoreThar && options?.tharX !== undefined && options?.tharZ !== undefined) {
    const dx = rx - options.tharX;
    const dz = rz - options.tharZ;
    const minDist = 1.42 + actorRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.00001) {
      hit = true;
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      rx += (dx / dist) * push;
      rz += (dz / dist) * push;
    }
  }

  // Parked Bajaj RE Auto-Rickshaw
  if (!options?.ignoreAuto && options?.autoX !== undefined && options?.autoZ !== undefined) {
    const dx = rx - options.autoX;
    const dz = rz - options.autoZ;
    const minDist = 1.05 + actorRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.00001) {
      hit = true;
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      rx += (dx / dist) * push;
      rz += (dz / dist) * push;
    }
  }

  // Parked Royal Enfield Bullet 350
  if (!options?.ignoreBullet && options?.bulletX !== undefined && options?.bulletZ !== undefined) {
    const dx = rx - options.bulletX;
    const dz = rz - options.bulletZ;
    const minDist = 0.78 + actorRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.00001) {
      hit = true;
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      rx += (dx / dist) * push;
      rz += (dz / dist) * push;
    }
  }

  // Parked JCTSL Jaipur City Bus
  if (!options?.ignoreBus && options?.busX !== undefined && options?.busZ !== undefined) {
    const dx = rx - options.busX;
    const dz = rz - options.busZ;
    const minDist = 2.45 + actorRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.00001) {
      hit = true;
      const dist = Math.sqrt(distSq);
      const push = minDist - dist;
      rx += (dx / dist) * push;
      rz += (dz / dist) * push;
    }
  }

  return { x: rx, z: rz, hit };
}

/**
 * Finds the closest contextual interactable within range of the player.
 */
export function findNearbyInteractable(
  px: number,
  pz: number,
  activaX: number,
  activaZ: number,
  bikeX: number,
  bikeZ: number,
  tharX: number,
  tharZ: number,
  activeVehicle: VehicleType,
  sprintActive = false,
  activeCafeOrder: CafePickupOrder | null = null,
  activeInterior: ShopId | null = null,
  autoX = AUTO_SPAWN.x,
  autoZ = AUTO_SPAWN.z,
  bulletX = BULLET_SPAWN.x,
  bulletZ = BULLET_SPAWN.z,
  busX = BUS_SPAWN.x,
  busZ = BUS_SPAWN.z,
): InteractableId | null {
  if (activeVehicle === 'activa') return 'activa';
  if (activeVehicle === 'sportbike') return 'sportbike';
  if (activeVehicle === 'thar') return 'thar';
  if (activeVehicle === 'auto') return 'auto';
  if (activeVehicle === 'bullet') return 'bullet';
  if (activeVehicle === 'bus') return 'bus';

  // Priority check: Counter pickup & indoor cafe table dine-in when an active cafe order exists
  if (activeCafeOrder && activeInterior === activeCafeOrder.storeId) {
    const activeRoom = INTERIOR_ZONES.find((r) => r.id === activeCafeOrder.storeId);
    if (activeRoom) {
      if (
        activeCafeOrder.stage === 'ready_at_counter' &&
        Math.hypot(px - activeRoom.counterX, pz - activeRoom.counterZ) < activeRoom.interactRadius
      ) {
        return 'cafe_pickup';
      }
      if (
        activeCafeOrder.stage === 'holding_tray' &&
        activeRoom.tableX !== undefined &&
        activeRoom.tableZ !== undefined &&
        Math.hypot(px - activeRoom.tableX, pz - activeRoom.tableZ) < 2.95
      ) {
        return 'cafe_table';
      }
    }
  }

  const candidates: Array<{ id: InteractableId; dist: number }> = [
    { id: 'activa', dist: Math.hypot(px - activaX, pz - activaZ) },
    { id: 'sportbike', dist: Math.hypot(px - bikeX, pz - bikeZ) },
    { id: 'thar', dist: Math.hypot(px - tharX, pz - tharZ) - 0.65 },
    { id: 'auto', dist: Math.hypot(px - autoX, pz - autoZ) - 0.4 },
    { id: 'bullet', dist: Math.hypot(px - bulletX, pz - bulletZ) },
    { id: 'bus', dist: Math.hypot(px - busX, pz - busZ) - 1.95 },
    {
      id: 'panipuri',
      dist: Math.min(
        Math.hypot(px - PANIPURI_POS.x, pz - (PANIPURI_POS.z - 1.55)),
        Math.hypot(px - PANIPURI_POS.x, pz - (PANIPURI_POS.z + 1.55)),
      ),
    },
    {
      id: 'chai',
      dist: Math.min(
        Math.hypot(px - CHAI_POS.x, pz - (CHAI_POS.z - 1.65)),
        Math.hypot(px - CHAI_POS.x, pz - (CHAI_POS.z + 1.65)),
      ),
    },
    // 7 Iconic Viewfinder Photography Spots
    { id: 'hawa_photo', dist: Math.hypot(px - PHOTO_VIEWPOINT_POS.x, pz - PHOTO_VIEWPOINT_POS.z) },
    { id: 'patrika_photo', dist: Math.hypot(px - PATRIKA_PHOTO_POS.x, pz - PATRIKA_PHOTO_POS.z) },
    { id: 'amer_photo', dist: Math.hypot(px - AMER_PHOTO_POS.x, pz - AMER_PHOTO_POS.z) },
    { id: 'maota_photo', dist: Math.hypot(px - MAOTA_PHOTO_POS.x, pz - MAOTA_PHOTO_POS.z) },
    { id: 'statue_photo', dist: Math.hypot(px - STATUE_PHOTO_POS.x, pz - STATUE_PHOTO_POS.z) },
    { id: 'raj_mandir_photo', dist: Math.hypot(px - RAJ_MANDIR_PHOTO_POS.x, pz - RAJ_MANDIR_PHOTO_POS.z) },
    { id: 'gt_wtp_photo', dist: Math.hypot(px - GT_WTP_PHOTO_POS.x, pz - GT_WTP_PHOTO_POS.z) },
  ];

  // 13 Walk-in Interior Counters
  for (const room of INTERIOR_ZONES) {
    candidates.push({
      id: room.id,
      dist: Math.hypot(px - room.counterX, pz - room.counterZ),
    });
  }

  // 15 Jantar Mantar & City Palace Exploration Points ("Press E to Explore")
  for (const spot of MONUMENT_EXPLORE_SPOTS) {
    const d = Math.hypot(px - spot.x, pz - spot.z);
    if (d <= spot.radius) {
      candidates.push({
        id: spot.id,
        dist: d * 0.72,
      });
    }
  }

  // Optional Street Sprint Challenge Start Rings
  if (!sprintActive) {
    candidates.push(
      { id: 'sprint_amer', dist: Math.hypot(px - SPRINT_START_AMER.x, pz - SPRINT_START_AMER.z) },
      { id: 'sprint_jln', dist: Math.hypot(px - SPRINT_START_JLN.x, pz - SPRINT_START_JLN.z) },
    );
  }

  let best: InteractableId | null = null;
  let bestDist = 3.5;

  for (const c of candidates) {
    if (c.dist < bestDist) {
      bestDist = c.dist;
      best = c.id;
    }
  }

  return best;
}
