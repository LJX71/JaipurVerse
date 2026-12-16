export type GamePhase = 'title' | 'playing';

export type TimeOfDay = 'daylight' | 'sunset' | 'twilight';

export type GraphicsQuality = 'balanced' | 'high' | 'max';

export type CameraPreset = 'chase' | 'wide' | 'firstperson';

export type VehicleType = 'none' | 'activa' | 'sportbike' | 'thar' | 'auto' | 'bullet' | 'bus';

export type ZoneId =
  | 'jal_mahal'
  | 'maota_lake'
  | 'amer_fort'
  | 'amer_gateway'
  | 'hawa_mahal'
  | 'jantar_mantar'
  | 'city_palace'
  | 'johari_bazaar'
  | 'bapu_bazaar'
  | 'pink_city'
  | 'raj_mandir'
  | 'statue_circle'
  | 'toran_dwar'
  | 'patrika_gate'
  | 'gt_central'
  | 'wtp';

export type ShopId =
  | 'cafe_wtp'
  | 'cafe_gt'
  | 'cafe_jln'
  | 'shop_johari'
  | 'shop_bapu'
  | 'shop_lassiwala'
  | 'cafe_jal_mahal'
  | 'shop_amer_fort'
  | 'cafe_hawa'
  | 'shop_tripolia'
  | 'shop_raj_mandir'
  | 'cafe_statue'
  | 'shop_patrika';

export type MonumentExploreId =
  | 'jm_samrat'
  | 'jm_jai_prakash'
  | 'jm_ram'
  | 'jm_digamsa'
  | 'jm_rashivalaya'
  | 'jm_chakra'
  | 'jm_narivalaya'
  | 'jm_laghu_samrat'
  | 'jm_dhruva'
  | 'jm_yantra_raj'
  | 'cp_mubarak_mahal'
  | 'cp_chandra_mahal'
  | 'cp_peacock_gate'
  | 'cp_pritam_niwas'
  | 'cp_clock_tower';

export type PhotoSpotId =
  | 'hawa'
  | 'patrika'
  | 'amer_fort'
  | 'maota_lake'
  | 'statue_circle'
  | 'raj_mandir'
  | 'gt_wtp';

export type SprintCourseId = 'amer_ascent' | 'jln_dash';

export type InteractableId =
  | 'activa'
  | 'sportbike'
  | 'thar'
  | 'auto'
  | 'bullet'
  | 'bus'
  | 'panipuri'
  | 'chai'
  | 'hawa_photo'
  | 'patrika_photo'
  | 'amer_photo'
  | 'maota_photo'
  | 'statue_photo'
  | 'raj_mandir_photo'
  | 'gt_wtp_photo'
  | ShopId
  | MonumentExploreId
  | 'cafe_pickup'
  | 'cafe_table'
  | 'sprint_amer'
  | 'sprint_jln';

export type PlayerActionMode =
  | 'idle'
  | 'walk'
  | 'run'
  | 'mounting'
  | 'riding'
  | 'dismounting'
  | 'entering_car'
  | 'driving_car'
  | 'exiting_car'
  | 'eating'
  | 'drinking'
  | 'inspecting'
  | 'pickup_order'
  | 'sit_eat';

export type CafePickupStage = 'ready_at_counter' | 'holding_tray';

export interface CafePickupOrder {
  orderId: string;
  storeId: ShopId;
  storeName: string;
  items: Array<{ itemId: string; name: string; quantity: number }>;
  totalBoostSec: number;
  drinkOnly: boolean;
  stage: CafePickupStage;
}

export interface BusStopSpec {
  id: string;
  name: string;
  routeTag: string;
  shelterX: number;
  shelterZ: number;
  shelterYaw: number;
  dwellX: number;
  dwellZ: number;
}

export interface ColliderBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ColliderCircle {
  id: string;
  x: number;
  z: number;
  radius: number;
}

export interface LandmarkInfo {
  id: ZoneId;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  radius: number;
  rewardInr: number;
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  title: string;
  spotId: PhotoSpotId;
  timeOfDay: TimeOfDay;
  timestamp: string;
}

export type SignalPhase = 'NS_GREEN' | 'NS_AMBER' | 'EW_GREEN' | 'EW_AMBER';

export type CatalogItemCategory = 'cafe' | 'handicraft' | 'sweet';

export interface CatalogItem {
  id: string;
  name: string;
  hindiSubtitle: string;
  priceInr: number;
  category: CatalogItemCategory;
  consumable: boolean;
  ornamentId?: 'blue_pottery' | 'brass_kalash' | 'marigold_charm';
  description: string;
}

export interface StoreInfo {
  id: ShopId;
  name: string;
  hindiName: string;
  kind: 'cafe' | 'heritage_shop';
  district: string;
  tagline: string;
  itemIds: string[];
}

export interface CartItem {
  item: CatalogItem;
  quantity: number;
}

export interface ReceiptLineItem {
  itemId: string;
  name: string;
  quantity: number;
  unitPriceInr: number;
  totalInr: number;
}

export interface ReceiptRecord {
  receiptId: string;
  storeId: ShopId;
  storeName: string;
  paymentMethod: 'UPI' | 'CARD';
  paymentDetail: string;
  totalInr: number;
  timestamp: string;
  items: ReceiptLineItem[];
}

export interface InventoryEntry {
  item: CatalogItem;
  quantity: number;
}

export interface SprintHudState {
  active: boolean;
  courseId: SprintCourseId | null;
  courseName: string;
  elapsedSec: number;
  distanceRemainingM: number;
  bestTimes: Partial<Record<SprintCourseId, number>>;
}

export interface CustomNavTarget {
  name: string;
  x: number;
  z: number;
}

export interface HudSnapshot {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  activaX: number;
  activaY: number;
  activaZ: number;
  activaYaw: number;
  bikeX: number;
  bikeY: number;
  bikeZ: number;
  bikeYaw: number;
  tharX: number;
  tharY: number;
  tharZ: number;
  tharYaw: number;
  autoX: number;
  autoY: number;
  autoZ: number;
  autoYaw: number;
  bulletX: number;
  bulletY: number;
  bulletZ: number;
  bulletYaw: number;
  busX: number;
  busY: number;
  busZ: number;
  busYaw: number;
  activeVehicle: VehicleType;
  speedKmh: number;
  nearbyInteractable: InteractableId | null;
  actionMode: PlayerActionMode;
  currentZone: ZoneId;
  currentZoneLabel: string;
  discoveredZones: ZoneId[];
  nextRouteTarget: LandmarkInfo | null;
  nextRouteDistanceM: number;
  nextRouteBearingRad: number;
  customNavTarget: CustomNavTarget | null;
  feedbackText: string | null;
  discoveryToast: { title: string; subtitle: string } | null;
  panipuriCount: number;
  chaiCount: number;
  visitedShops: string[];
  activeInterior: ShopId | null;
  activeCafeOrder: CafePickupOrder | null;
  headlightsOn: boolean;
  radioOn: boolean;
  sprintBoostSec: number;
  sprint: SprintHudState;
}

export interface MutableSimState {
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  playerSpeed: number;
  gaitPhase: number;
  actionMode: PlayerActionMode;
  actionTimer: number;
  actionDuration: number;

  // Vehicle 1: Pearl Amazing White Honda Activa
  activaX: number;
  activaY: number;
  activaZ: number;
  activaYaw: number;
  activaPitch: number;
  activaSpeed: number;
  activaSteer: number;
  activaLean: number;
  activaWheelSpin: number;
  activaBraking: boolean;

  // Vehicle 2: Stealth Matte Black & Gold Sports Motorcycle
  bikeX: number;
  bikeY: number;
  bikeZ: number;
  bikeYaw: number;
  bikePitch: number;
  bikeSpeed: number;
  bikeSteer: number;
  bikeLean: number;
  bikeWheelSpin: number;
  bikeBraking: boolean;

  // Vehicle 3: Mahindra Thar 4x4 SUV
  tharX: number;
  tharY: number;
  tharZ: number;
  tharYaw: number;
  tharSpeed: number;
  tharSteer: number;
  tharRoll: number;
  tharPitch: number;
  tharWheelSpin: number;
  tharDoorAngle: number;
  tharBraking: boolean;

  // Vehicle 4: Bajaj RE Auto-Rickshaw
  autoX: number;
  autoY: number;
  autoZ: number;
  autoYaw: number;
  autoSpeed: number;
  autoSteer: number;
  autoRoll: number;
  autoPitch: number;
  autoWheelSpin: number;
  autoBraking: boolean;

  // Vehicle 5: Royal Enfield Bullet 350
  bulletX: number;
  bulletY: number;
  bulletZ: number;
  bulletYaw: number;
  bulletPitch: number;
  bulletSpeed: number;
  bulletSteer: number;
  bulletLean: number;
  bulletWheelSpin: number;
  bulletBraking: boolean;

  // Vehicle 6: JCTSL Jaipur City Bus
  busX: number;
  busY: number;
  busZ: number;
  busYaw: number;
  busSpeed: number;
  busSteer: number;
  busRoll: number;
  busPitch: number;
  busWheelSpin: number;
  busBraking: boolean;

  activeVehicle: VehicleType;
  mountingTarget: Exclude<VehicleType, 'none'>;

  camYaw: number;
  camPitch: number;
  camDistance: number;

  // Vehicle Controls & Effects
  headlightsOn: boolean;
  radioOn: boolean;
  hornPulseTime: number;
  hornPulseX: number;
  hornPulseZ: number;
  activeInterior: ShopId | null;
  activeCafeOrder: CafePickupOrder | null;
  seatedTableTarget: { x: number; z: number; yaw: number } | null;
  sprintBoostTimer: number;
  unlockedOrnaments: string[];

  // Optional Sprint Challenge
  sprintActive: boolean;
  sprintCourseId: SprintCourseId | null;
  sprintElapsed: number;
  sprintBestTimes: Partial<Record<SprintCourseId, number>>;

  // Viewfinder state across viewpoints
  isPhotoMode: boolean;
  photoSpot: PhotoSpotId;
  photoFov: number;
  photoYawOffset: number;
  photoPitchOffset: number;
  photographedSpots: Set<PhotoSpotId>;

  discoveredZones: Set<ZoneId>;
  visitedShops: Set<string>;
  panipuriCount: number;
  chaiCount: number;
  feedbackText: string | null;
  feedbackTimer: number;
  discoveryToast: { title: string; subtitle: string } | null;
  discoveryTimer: number;
}
