import { startTransition, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { TouchInputState } from '../../hooks/useTouchDevice';
import type {
  CafePickupOrder,
  CameraPreset,
  CapturedPhoto,
  CustomNavTarget,
  GamePhase,
  GraphicsQuality,
  HudSnapshot,
  MonumentExploreId,
  MutableSimState,
  PhotoSpotId,
  ShopId,
  SignalPhase,
  SprintCourseId,
  TimeOfDay,
  ZoneId,
} from '../../types/game';
import { JaipurAudioEngine } from '../../world/audio';
import { MONUMENT_ENTRIES } from '../../world/monuments';
import { PHOTO_REWARD_INR, PHOTO_SPOT_TITLES, SPRINT_COURSES, STORES } from '../../world/catalog';
import {
  ACTIVA_SPAWN,
  AMER_COURTYARD_Y,
  AMER_PHOTO_POS,
  AUTO_SPAWN,
  BIKE_SPAWN,
  BULLET_SPAWN,
  BUS_SPAWN,
  CHAI_POS,
  findNearbyInteractable,
  getActiveInteriorAt,
  getZoneAt,
  groundHeightAt,
  groundPitchAt,
  GT_WTP_PHOTO_POS,
  HAWA_MAHAL_POS,
  INTERIOR_ZONES,
  JANTAR_MANTAR_BOUNDS,
  LANDMARKS,
  MAOTA_LAKE_POS,
  MAOTA_PHOTO_POS,
  MONUMENT_EXIT_POSITIONS,
  PALACE_POS,
  PANIPURI_POS,
  PATRIKA_GATE_POS,
  PATRIKA_PHOTO_POS,
  PHOTO_VIEWPOINT_POS,
  PLAYER_SPAWN,
  PROMENADE_Y,
  RAJ_MANDIR_PHOTO_POS,
  RAJ_MANDIR_POS,
  resolveHorizontalCollision,
  STATUE_CIRCLE_POS,
  STATUE_PHOTO_POS,
  THAR_SPAWN,
  WTP_POS,
  ZONE_LABELS,
} from '../../world/colliders';
import { AmerFortAndMaota } from './AmerFortAndMaota';
import { AravalliMountains } from './AravalliMountains';
import { Atmosphere } from './Atmosphere';
import { AutoRickshaw } from './AutoRickshaw';
import { BusStopsSystem } from './BusStopsSystem';
import { CityCrowdSystem } from './CityCrowdSystem';
import { CityPalace } from './CityPalace';
import { EnterableInteriors } from './EnterableInteriors';
import { HawaMahal } from './HawaMahal';
import { HondaActiva } from './HondaActiva';
import { JalMahalGarage } from './JalMahalGarage';
import { JalMahalPalace } from './JalMahalPalace';
import { JantarMantar } from './JantarMantar';
import { JlnMargAndToranDwar } from './JlnMargAndToranDwar';
import { MahindraThar } from './MahindraThar';
import { ManSagarLake } from './ManSagarLake';
import { NewJaipurLandmarks } from './NewJaipurLandmarks';
import { PatrikaGateAndWTP } from './PatrikaGateAndWTP';
import { PinkCityDistrict } from './PinkCityDistrict';
import { PlayerCharacter } from './PlayerCharacter';
import { PlayerCityBus } from './PlayerCityBus';
import { PromenadeAndRoad } from './PromenadeAndRoad';
import { RoyalEnfieldBullet } from './RoyalEnfieldBullet';
import { SportsBike } from './SportsBike';
import { StreetCultureAndLife } from './StreetCultureAndLife';
import { TrafficSystem } from './TrafficSystem';
import { UrbanCityBuildings } from './UrbanCityBuildings';

interface GameWorldProps {
  gamePhase: GamePhase;
  timeOfDay: TimeOfDay;
  cameraPreset: CameraPreset;
  graphicsQuality: GraphicsQuality;
  isPaused: boolean;
  isShopOpen: boolean;
  isMapOpen: boolean;
  activeMonumentId: MonumentExploreId | null;
  isSoftwareGl: boolean;
  audioRef: MutableRefObject<JaipurAudioEngine>;
  unlockedOrnaments: string[];
  customNavTarget: CustomNavTarget | null;
  grantBoostRef: MutableRefObject<((seconds: number) => void) | null>;
  createCafeOrderRef: MutableRefObject<((order: CafePickupOrder) => void) | null>;
  exitMonumentRef: MutableRefObject<((complex: 'jantar_mantar' | 'city_palace') => void) | null>;
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onSetCustomNavTarget: (target: CustomNavTarget | null) => void;
  onOpenShop: (shopId: ShopId) => void;
  onOpenMonument: (id: MonumentExploreId) => void;
  onCreditWallet: (amountInr: number, label: string) => void;
  onToggleCamera: () => void;
  onToggleMute: () => void;
  onToggleHelp: () => void;
  onToggleGallery: () => void;
  onTogglePause: () => void;
  onToggleMap: () => void;
  onPointerLockChange: (locked: boolean) => void;
  onPhotoModeChange: (active: boolean) => void;
  onPhotoSpotChange: (spot: PhotoSpotId) => void;
  onPhotoCaptured: (photo: CapturedPhoto) => void;
  pointerLockRequestRef: MutableRefObject<(() => void) | null>;
  capturePhotoRef: MutableRefObject<(() => void) | null>;
  exitPhotoModeRef: MutableRefObject<(() => void) | null>;
  touchInputRef?: MutableRefObject<TouchInputState>;
  triggerActionRef?: MutableRefObject<
    ((action: 'interact' | 'horn' | 'lights' | 'radio' | 'zoom_in' | 'zoom_out') => void) | null
  >;
}

const _camDesiredPos = new THREE.Vector3();
const _camDesiredLook = new THREE.Vector3();
const _camCurrentPos = new THREE.Vector3(0, 6.2, 26.5);
const _camCurrentLook = new THREE.Vector3(0, 2.5, -35);

const PHOTO_INTERACT_MAP: Record<string, PhotoSpotId> = {
  hawa_photo: 'hawa',
  patrika_photo: 'patrika',
  amer_photo: 'amer_fort',
  maota_photo: 'maota_lake',
  statue_photo: 'statue_circle',
  raj_mandir_photo: 'raj_mandir',
  gt_wtp_photo: 'gt_wtp',
};

const PHOTO_CAM_CONFIG: Record<
  PhotoSpotId,
  {
    camX: number;
    camY: number;
    camZ: number;
    targetX: number;
    targetY: number;
    targetZ: number;
    dist: number;
    pitchScale: number;
  }
> = {
  hawa: {
    camX: PHOTO_VIEWPOINT_POS.x - 0.55,
    camY: PROMENADE_Y + 1.85,
    camZ: PHOTO_VIEWPOINT_POS.z,
    targetX: HAWA_MAHAL_POS.x,
    targetY: PROMENADE_Y + 9.2,
    targetZ: HAWA_MAHAL_POS.z,
    dist: 35.0,
    pitchScale: 22,
  },
  patrika: {
    camX: PATRIKA_PHOTO_POS.x - 0.35,
    camY: PROMENADE_Y + 1.8,
    camZ: PATRIKA_PHOTO_POS.z,
    targetX: PATRIKA_GATE_POS.x,
    targetY: PROMENADE_Y + 6.5,
    targetZ: PATRIKA_GATE_POS.z,
    dist: 24.0,
    pitchScale: 18,
  },
  amer_fort: {
    camX: AMER_PHOTO_POS.x,
    camY: AMER_COURTYARD_Y + 1.9,
    camZ: AMER_PHOTO_POS.z,
    targetX: -12.0,
    targetY: AMER_COURTYARD_Y + 7.2,
    targetZ: -312.0,
    dist: 36.0,
    pitchScale: 18,
  },
  maota_lake: {
    camX: MAOTA_PHOTO_POS.x,
    camY: 2.25 + 1.9,
    camZ: MAOTA_PHOTO_POS.z,
    targetX: MAOTA_LAKE_POS.x,
    targetY: 11.5,
    targetZ: MAOTA_LAKE_POS.z - 12,
    dist: 56.0,
    pitchScale: 22,
  },
  statue_circle: {
    camX: STATUE_PHOTO_POS.x,
    camY: PROMENADE_Y + 1.8,
    camZ: STATUE_PHOTO_POS.z,
    targetX: STATUE_CIRCLE_POS.x,
    targetY: PROMENADE_Y + 5.6,
    targetZ: STATUE_CIRCLE_POS.z,
    dist: 19.0,
    pitchScale: 14,
  },
  raj_mandir: {
    camX: RAJ_MANDIR_PHOTO_POS.x,
    camY: PROMENADE_Y + 1.85,
    camZ: RAJ_MANDIR_PHOTO_POS.z,
    targetX: RAJ_MANDIR_POS.x,
    targetY: PROMENADE_Y + 7.4,
    targetZ: RAJ_MANDIR_POS.z,
    dist: 27.0,
    pitchScale: 16,
  },
  gt_wtp: {
    camX: GT_WTP_PHOTO_POS.x,
    camY: PROMENADE_Y + 1.85,
    camZ: GT_WTP_PHOTO_POS.z,
    targetX: WTP_POS.x,
    targetY: PROMENADE_Y + 12.0,
    targetZ: WTP_POS.z,
    dist: 58.0,
    pitchScale: 24,
  },
};

function shortestAngleDiff(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function GameWorld({
  gamePhase,
  timeOfDay,
  cameraPreset,
  graphicsQuality,
  isPaused,
  isShopOpen,
  isMapOpen,
  activeMonumentId,
  isSoftwareGl,
  audioRef,
  unlockedOrnaments,
  customNavTarget,
  grantBoostRef,
  createCafeOrderRef,
  exitMonumentRef,
  onHudUpdate,
  onSetCustomNavTarget,
  onOpenShop,
  onOpenMonument,
  onCreditWallet,
  onToggleCamera,
  onToggleMute,
  onToggleHelp,
  onToggleGallery,
  onTogglePause,
  onToggleMap,
  onPointerLockChange,
  onPhotoModeChange,
  onPhotoSpotChange,
  onPhotoCaptured,
  pointerLockRequestRef,
  capturePhotoRef,
  exitPhotoModeRef,
  touchInputRef,
  triggerActionRef,
}: GameWorldProps) {
  const { camera, gl, scene } = useThree();
  const [signalPhase, setSignalPhase] = useState<SignalPhase>('NS_GREEN');
  const [cityExpanded, setCityExpanded] = useState(false);
  const signalPhaseRef = useRef<SignalPhase>('NS_GREEN');

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      startTransition(() => setCityExpanded(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const simRef = useRef<MutableSimState>({
    playerX: PLAYER_SPAWN.x,
    playerY: PLAYER_SPAWN.y,
    playerZ: PLAYER_SPAWN.z,
    playerYaw: Math.PI,
    playerSpeed: 0,
    gaitPhase: 0,
    actionMode: 'idle',
    actionTimer: 0,
    actionDuration: 0,

    activaX: ACTIVA_SPAWN.x,
    activaY: ACTIVA_SPAWN.y,
    activaZ: ACTIVA_SPAWN.z,
    activaYaw: ACTIVA_SPAWN.yaw,
    activaPitch: 0,
    activaSpeed: 0,
    activaSteer: 0,
    activaLean: 0,
    activaWheelSpin: 0,
    activaBraking: false,

    bikeX: BIKE_SPAWN.x,
    bikeY: BIKE_SPAWN.y,
    bikeZ: BIKE_SPAWN.z,
    bikeYaw: BIKE_SPAWN.yaw,
    bikePitch: 0,
    bikeSpeed: 0,
    bikeSteer: 0,
    bikeLean: 0,
    bikeWheelSpin: 0,
    bikeBraking: false,

    tharX: THAR_SPAWN.x,
    tharY: THAR_SPAWN.y,
    tharZ: THAR_SPAWN.z,
    tharYaw: THAR_SPAWN.yaw,
    tharSpeed: 0,
    tharSteer: 0,
    tharRoll: 0,
    tharPitch: 0,
    tharWheelSpin: 0,
    tharDoorAngle: 0,
    tharBraking: false,

    autoX: AUTO_SPAWN.x,
    autoY: AUTO_SPAWN.y,
    autoZ: AUTO_SPAWN.z,
    autoYaw: AUTO_SPAWN.yaw,
    autoSpeed: 0,
    autoSteer: 0,
    autoRoll: 0,
    autoPitch: 0,
    autoWheelSpin: 0,
    autoBraking: false,

    bulletX: BULLET_SPAWN.x,
    bulletY: BULLET_SPAWN.y,
    bulletZ: BULLET_SPAWN.z,
    bulletYaw: BULLET_SPAWN.yaw,
    bulletPitch: 0,
    bulletSpeed: 0,
    bulletSteer: 0,
    bulletLean: 0,
    bulletWheelSpin: 0,
    bulletBraking: false,

    busX: BUS_SPAWN.x,
    busY: BUS_SPAWN.y,
    busZ: BUS_SPAWN.z,
    busYaw: BUS_SPAWN.yaw,
    busSpeed: 0,
    busSteer: 0,
    busRoll: 0,
    busPitch: 0,
    busWheelSpin: 0,
    busBraking: false,

    activeVehicle: 'none',
    mountingTarget: 'activa',

    camYaw: 0,
    camPitch: 0.22,
    camDistance: 5.8,

    headlightsOn: timeOfDay !== 'daylight',
    radioOn: false,
    hornPulseTime: -99,
    hornPulseX: 0,
    hornPulseZ: 0,
    activeInterior: null,
    activeCafeOrder: null,
    seatedTableTarget: null,
    sprintBoostTimer: 0,
    unlockedOrnaments: [],

    sprintActive: false,
    sprintCourseId: null,
    sprintElapsed: 0,
    sprintBestTimes: {},

    isPhotoMode: false,
    photoSpot: 'hawa',
    photoFov: 44,
    photoYawOffset: 0,
    photoPitchOffset: 0,
    photographedSpots: new Set<PhotoSpotId>(),

    discoveredZones: new Set<ZoneId>(['jal_mahal']),
    visitedShops: new Set<string>(),
    panipuriCount: 0,
    chaiCount: 0,
    feedbackText: null,
    feedbackTimer: 0,
    discoveryToast: null,
    discoveryTimer: 0,
  });

  const heldKeysRef = useRef<Set<string>>(new Set());
  const hudTimerRef = useRef(0);
  const stepSoundPhaseRef = useRef(0);
  const draggingRef = useRef(false);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const cameraPointerIdRef = useRef<number | null>(null);
  const pinchDistRef = useRef<number | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const cameraInitializedRef = useRef(false);
  const elapsedClockRef = useRef(0);

  // Sync unlocked vehicle dashboard ornaments from React state into mutable sim ref
  useEffect(() => {
    simRef.current.unlockedOrnaments = unlockedOrnaments;
  }, [unlockedOrnaments]);

  // Register food/chai sprint boost grant callback & cafe counter pickup order callback
  useEffect(() => {
    grantBoostRef.current = (seconds: number) => {
      const sim = simRef.current;
      sim.sprintBoostTimer = Math.min(90, sim.sprintBoostTimer + seconds);
      sim.feedbackText = `+${seconds}s Jaipur Explorer Sprint Boost active!`;
      sim.feedbackTimer = 2.6;
    };
    createCafeOrderRef.current = (order: CafePickupOrder) => {
      const sim = simRef.current;
      sim.activeCafeOrder = order;
      sim.feedbackText = `Order #${order.orderId} ready! Press E at the Counter to pick up your tray.`;
      sim.feedbackTimer = 4.5;
    };
    exitMonumentRef.current = (complex) => {
      const sim = simRef.current;
      const target = MONUMENT_EXIT_POSITIONS[complex];
      sim.playerX = target.x;
      sim.playerZ = target.z;
      sim.playerY = groundHeightAt(target.x, target.z);
      sim.playerYaw = target.yaw;
      sim.camYaw = target.yaw;
      sim.playerSpeed = 0;
      sim.actionMode = 'idle';
      sim.feedbackText = `Exited to ${target.label}`;
      sim.feedbackTimer = 2.6;
    };
    return () => {
      grantBoostRef.current = null;
      createCafeOrderRef.current = null;
      exitMonumentRef.current = null;
    };
  }, [createCafeOrderRef, exitMonumentRef, grantBoostRef]);

  // Automatically enable vehicle headlights at Sunset & Twilight
  useEffect(() => {
    if (timeOfDay === 'sunset' || timeOfDay === 'twilight') {
      simRef.current.headlightsOn = true;
    }
  }, [timeOfDay]);

  const isWorldFrozen = isPaused || isShopOpen || isMapOpen || activeMonumentId !== null;

  // Clear stuck inputs when pausing or opening store checkout modal
  useEffect(() => {
    if (isWorldFrozen) {
      heldKeysRef.current.clear();
      draggingRef.current = false;
      activePointersRef.current.clear();
      cameraPointerIdRef.current = null;
      pinchDistRef.current = null;
      if (touchInputRef?.current) {
        touchInputRef.current.moveX = 0;
        touchInputRef.current.moveY = 0;
        touchInputRef.current.sprint = false;
        touchInputRef.current.handbrake = false;
      }
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
    }
  }, [gl.domElement, isWorldFrozen, touchInputRef]);

  // Register pointer-lock helper & viewfinder capture/exit hooks
  useEffect(() => {
    const requestLock = () => {
      const dom = gl.domElement;
      if (document.pointerLockElement === dom) {
        document.exitPointerLock?.();
      } else {
        try {
          dom.requestPointerLock?.();
        } catch {
          // Ignore iframe pointer lock rejections cleanly
        }
      }
    };
    pointerLockRequestRef.current = requestLock;

    const handleLockChange = () => {
      onPointerLockChange(document.pointerLockElement === gl.domElement);
    };
    document.addEventListener('pointerlockchange', handleLockChange);

    capturePhotoRef.current = () => {
      const sim = simRef.current;
      if (!sim.isPhotoMode) return;
      audioRef.current.init();
      audioRef.current.playCameraShutter();
      gl.render(scene, camera);
      const dataUrl = gl.domElement.toDataURL('image/jpeg', 0.9);
      const now = new Date();
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const spotMeta = PHOTO_SPOT_TITLES[sim.photoSpot];
      onPhotoCaptured({
        id: `${Date.now()}`,
        dataUrl,
        title: spotMeta.title,
        spotId: sim.photoSpot,
        timeOfDay,
        timestamp,
      });

      if (!sim.photographedSpots.has(sim.photoSpot)) {
        sim.photographedSpots.add(sim.photoSpot);
        onCreditWallet(PHOTO_REWARD_INR, `Photo Bonus: ${spotMeta.title}`);
        sim.feedbackText = `Saved to Gallery · +₹${PHOTO_REWARD_INR} Heritage Photo Bonus!`;
      } else {
        sim.feedbackText = 'Photograph saved to Jaipurverse Gallery!';
      }
      sim.feedbackTimer = 2.8;
    };

    exitPhotoModeRef.current = () => {
      const sim = simRef.current;
      if (!sim.isPhotoMode) return;
      sim.isPhotoMode = false;
      onPhotoModeChange(false);
      const spotMeta = PHOTO_SPOT_TITLES[sim.photoSpot];
      sim.feedbackText = `Exited ${spotMeta.title} Viewpoint`;
      sim.feedbackTimer = 1.6;
    };

    return () => {
      document.removeEventListener('pointerlockchange', handleLockChange);
      pointerLockRequestRef.current = null;
      capturePhotoRef.current = null;
      exitPhotoModeRef.current = null;
    };
  }, [
    audioRef,
    camera,
    capturePhotoRef,
    exitPhotoModeRef,
    gl,
    onCreditWallet,
    onPhotoCaptured,
    onPhotoModeChange,
    onPointerLockChange,
    pointerLockRequestRef,
    scene,
    timeOfDay,
  ]);

  // Trigger interaction ('E') handler
  const triggerInteraction = () => {
    const sim = simRef.current;
    if (gamePhase !== 'playing' || isWorldFrozen) return;

    if (sim.isPhotoMode) {
      exitPhotoModeRef.current?.();
      return;
    }

    if (
      sim.actionMode === 'mounting' ||
      sim.actionMode === 'dismounting' ||
      sim.actionMode === 'entering_car' ||
      sim.actionMode === 'exiting_car' ||
      sim.actionMode === 'eating' ||
      sim.actionMode === 'drinking' ||
      sim.actionMode === 'inspecting' ||
      sim.actionMode === 'pickup_order' ||
      sim.actionMode === 'sit_eat'
    ) {
      return;
    }

    audioRef.current.init();

    // Exit Mahindra Thar SUV
    if (sim.activeVehicle === 'thar') {
      if (Math.abs(sim.tharSpeed) > 3.2) {
        sim.feedbackText = 'Slow down before stepping out of the Mahindra Thar!';
        sim.feedbackTimer = 2.0;
        return;
      }

      sim.tharSpeed = 0;
      sim.tharBraking = false;
      sim.actionMode = 'exiting_car';
      sim.actionTimer = 0;
      sim.actionDuration = 0.55;
      sim.activeVehicle = 'none';
      audioRef.current.playCarDoor();

      // Step out to right-hand driver door side (+X local)
      const sideX = sim.tharX + Math.cos(sim.tharYaw) * 1.48;
      const sideZ = sim.tharZ - Math.sin(sim.tharYaw) * 1.48;
      const resolved = resolveHorizontalCollision(sideX, sideZ, 0.38, {
        ignoreThar: true,
        activaX: sim.activaX,
        activaZ: sim.activaZ,
        bikeX: sim.bikeX,
        bikeZ: sim.bikeZ,
        tharX: sim.tharX,
        tharZ: sim.tharZ,
        autoX: sim.autoX,
        autoZ: sim.autoZ,
        bulletX: sim.bulletX,
        bulletZ: sim.bulletZ,
        busX: sim.busX,
        busZ: sim.busZ,
      });
      sim.playerX = resolved.x;
      sim.playerZ = resolved.z;
      sim.playerY = groundHeightAt(resolved.x, resolved.z);
      sim.feedbackText = 'Parked Mahindra Thar 4x4';
      sim.feedbackTimer = 1.8;
      return;
    }

    // Exit Bajaj RE Auto-Rickshaw
    if (sim.activeVehicle === 'auto') {
      if (Math.abs(sim.autoSpeed) > 3.2) {
        sim.feedbackText = 'Slow down before stepping out of the Auto-Rickshaw!';
        sim.feedbackTimer = 2.0;
        return;
      }

      sim.autoSpeed = 0;
      sim.autoBraking = false;
      sim.actionMode = 'exiting_car';
      sim.actionTimer = 0;
      sim.actionDuration = 0.5;
      sim.activeVehicle = 'none';

      const sideX = sim.autoX - Math.cos(sim.autoYaw) * 1.2;
      const sideZ = sim.autoZ + Math.sin(sim.autoYaw) * 1.2;
      const resolved = resolveHorizontalCollision(sideX, sideZ, 0.38, {
        ignoreAuto: true,
        activaX: sim.activaX,
        activaZ: sim.activaZ,
        bikeX: sim.bikeX,
        bikeZ: sim.bikeZ,
        tharX: sim.tharX,
        tharZ: sim.tharZ,
        autoX: sim.autoX,
        autoZ: sim.autoZ,
        bulletX: sim.bulletX,
        bulletZ: sim.bulletZ,
        busX: sim.busX,
        busZ: sim.busZ,
      });
      sim.playerX = resolved.x;
      sim.playerZ = resolved.z;
      sim.playerY = groundHeightAt(resolved.x, resolved.z);
      sim.feedbackText = 'Parked Bajaj Auto-Rickshaw';
      sim.feedbackTimer = 1.8;
      return;
    }

    // Exit JCTSL Jaipur City Bus
    if (sim.activeVehicle === 'bus') {
      if (Math.abs(sim.busSpeed) > 3.2) {
        sim.feedbackText = 'Slow down before stepping off the City Bus!';
        sim.feedbackTimer = 2.0;
        return;
      }

      sim.busSpeed = 0;
      sim.busBraking = false;
      sim.actionMode = 'exiting_car';
      sim.actionTimer = 0;
      sim.actionDuration = 0.58;
      sim.activeVehicle = 'none';
      audioRef.current.playCarDoor();

      // Step out front-left curb door (-X local, +Z front overhang)
      const sideX = sim.busX - Math.cos(sim.busYaw) * 1.85 + Math.sin(sim.busYaw) * 2.4;
      const sideZ = sim.busZ + Math.sin(sim.busYaw) * 1.85 + Math.cos(sim.busYaw) * 2.4;
      const resolved = resolveHorizontalCollision(sideX, sideZ, 0.38, {
        ignoreBus: true,
        activaX: sim.activaX,
        activaZ: sim.activaZ,
        bikeX: sim.bikeX,
        bikeZ: sim.bikeZ,
        tharX: sim.tharX,
        tharZ: sim.tharZ,
        autoX: sim.autoX,
        autoZ: sim.autoZ,
        bulletX: sim.bulletX,
        bulletZ: sim.bulletZ,
        busX: sim.busX,
        busZ: sim.busZ,
      });
      sim.playerX = resolved.x;
      sim.playerZ = resolved.z;
      sim.playerY = groundHeightAt(resolved.x, resolved.z);
      sim.feedbackText = 'Parked JCTSL City Bus';
      sim.feedbackTimer = 1.8;
      return;
    }

    // Dismount two-wheelers (Honda Activa, Sports Bike, Royal Enfield Bullet)
    if (
      sim.activeVehicle === 'activa' ||
      sim.activeVehicle === 'sportbike' ||
      sim.activeVehicle === 'bullet'
    ) {
      const isBike = sim.activeVehicle === 'sportbike';
      const isBullet = sim.activeVehicle === 'bullet';
      const activeSpeed = isBike ? sim.bikeSpeed : isBullet ? sim.bulletSpeed : sim.activaSpeed;
      if (Math.abs(activeSpeed) > 3.2) {
        sim.feedbackText = isBike
          ? 'Slow down before dismounting the Sports Bike!'
          : isBullet
            ? 'Slow down before parking the Royal Enfield Bullet!'
            : 'Slow down before getting off the Activa!';
        sim.feedbackTimer = 2.0;
        return;
      }

      if (isBike) {
        sim.bikeSpeed = 0;
        sim.bikeBraking = false;
      } else if (isBullet) {
        sim.bulletSpeed = 0;
        sim.bulletBraking = false;
      } else {
        sim.activaSpeed = 0;
        sim.activaBraking = false;
      }

      const vx = isBike ? sim.bikeX : isBullet ? sim.bulletX : sim.activaX;
      const vz = isBike ? sim.bikeZ : isBullet ? sim.bulletZ : sim.activaZ;
      const vyaw = isBike ? sim.bikeYaw : isBullet ? sim.bulletYaw : sim.activaYaw;

      sim.actionMode = 'dismounting';
      sim.actionTimer = 0;
      sim.actionDuration = 0.45;
      sim.activeVehicle = 'none';

      // Step off to left side of vehicle
      const sideX = vx - Math.cos(vyaw) * 0.98;
      const sideZ = vz + Math.sin(vyaw) * 0.98;
      const resolved = resolveHorizontalCollision(sideX, sideZ, 0.38, {
        ignoreActiva: !isBike && !isBullet,
        ignoreBike: isBike,
        ignoreBullet: isBullet,
        activaX: sim.activaX,
        activaZ: sim.activaZ,
        bikeX: sim.bikeX,
        bikeZ: sim.bikeZ,
        tharX: sim.tharX,
        tharZ: sim.tharZ,
        autoX: sim.autoX,
        autoZ: sim.autoZ,
        bulletX: sim.bulletX,
        bulletZ: sim.bulletZ,
        busX: sim.busX,
        busZ: sim.busZ,
      });
      sim.playerX = resolved.x;
      sim.playerZ = resolved.z;
      sim.playerY = groundHeightAt(resolved.x, resolved.z);
      sim.feedbackText = isBike
        ? 'Parked Stealth Sports Bike'
        : isBullet
          ? 'Parked Royal Enfield Bullet 350'
          : 'Parked Honda Activa';
      sim.feedbackTimer = 1.8;
      return;
    }

    const nearby = findNearbyInteractable(
      sim.playerX,
      sim.playerZ,
      sim.activaX,
      sim.activaZ,
      sim.bikeX,
      sim.bikeZ,
      sim.tharX,
      sim.tharZ,
      sim.activeVehicle,
      sim.sprintActive,
      sim.activeCafeOrder,
      sim.activeInterior,
      sim.autoX,
      sim.autoZ,
      sim.bulletX,
      sim.bulletZ,
      sim.busX,
      sim.busZ,
    );

    if (nearby === 'thar') {
      sim.mountingTarget = 'thar';
      sim.actionMode = 'entering_car';
      sim.actionTimer = 0;
      sim.actionDuration = 0.65;
      sim.playerSpeed = 0;
      audioRef.current.playCarDoor();
      audioRef.current.playVehicleStart('thar');
      sim.feedbackText = 'Driving Mahindra Thar 4x4 · W/S Drive · H Horn · L Lights · C Cockpit';
      sim.feedbackTimer = 3.4;
    } else if (nearby === 'auto') {
      sim.mountingTarget = 'auto';
      sim.actionMode = 'entering_car';
      sim.actionTimer = 0;
      sim.actionDuration = 0.5;
      sim.playerSpeed = 0;
      audioRef.current.playVehicleStart('auto');
      sim.feedbackText = 'Driving Bajaj RE Auto-Rickshaw · W/S Drive · H Horn · L Lights · Space Brake';
      sim.feedbackTimer = 3.4;
    } else if (nearby === 'bus') {
      sim.mountingTarget = 'bus';
      sim.actionMode = 'entering_car';
      sim.actionTimer = 0;
      sim.actionDuration = 0.68;
      sim.playerSpeed = 0;
      audioRef.current.playCarDoor();
      audioRef.current.playVehicleStart('bus');
      sim.feedbackText = 'Driving JCTSL Jaipur City Bus (09A) · W/S Drive · H Horn · L Lights · C Cockpit';
      sim.feedbackTimer = 3.6;
    } else if (nearby === 'bullet') {
      sim.mountingTarget = 'bullet';
      sim.actionMode = 'mounting';
      sim.actionTimer = 0;
      sim.actionDuration = 0.54;
      sim.playerSpeed = 0;
      audioRef.current.playVehicleStart('bullet');
      sim.feedbackText = 'Riding Royal Enfield Bullet 350 · Signature Thump · R Radio · H Horn · L Lights';
      sim.feedbackTimer = 3.4;
    } else if (nearby === 'activa') {
      sim.mountingTarget = 'activa';
      sim.actionMode = 'mounting';
      sim.actionTimer = 0;
      sim.actionDuration = 0.52;
      sim.playerSpeed = 0;
      audioRef.current.playVehicleStart('activa');
      sim.feedbackText = 'Riding Honda Activa · W/S Drive · H Horn · L Lights · Space Brake';
      sim.feedbackTimer = 3.2;
    } else if (nearby === 'sportbike') {
      sim.mountingTarget = 'sportbike';
      sim.actionMode = 'mounting';
      sim.actionTimer = 0;
      sim.actionDuration = 0.54;
      sim.playerSpeed = 0;
      audioRef.current.playVehicleStart('sportbike');
      sim.feedbackText = 'Riding Stealth Black & Gold Sports Bike · R Radio · H Horn · L Lights';
      sim.feedbackTimer = 3.2;
    } else if (nearby === 'panipuri') {
      const dx = PANIPURI_POS.x - sim.playerX;
      const dz = PANIPURI_POS.z - sim.playerZ;
      sim.playerYaw = Math.atan2(dx, dz);
      sim.playerSpeed = 0;
      sim.actionMode = 'eating';
      sim.actionTimer = 0;
      sim.actionDuration = 2.1;
      sim.panipuriCount += 1;
      sim.sprintBoostTimer = Math.min(90, sim.sprintBoostTimer + 15);
      audioRef.current.playPaniPuriCrunch();
      sim.feedbackText = 'Crispy Pudina & Imli Pani Puri! (+15s Sprint Boost)';
      sim.feedbackTimer = 3.0;
    } else if (nearby === 'chai') {
      const dx = CHAI_POS.x - sim.playerX;
      const dz = CHAI_POS.z - sim.playerZ;
      sim.playerYaw = Math.atan2(dx, dz);
      sim.playerSpeed = 0;
      sim.actionMode = 'drinking';
      sim.actionTimer = 0;
      sim.actionDuration = 2.2;
      sim.chaiCount += 1;
      sim.sprintBoostTimer = Math.min(90, sim.sprintBoostTimer + 20);
      audioRef.current.playChaiSip();
      sim.feedbackText = 'Hot Adrak Masala Cutting Chai! (+20s Sprint Boost)';
      sim.feedbackTimer = 3.0;
    } else if (nearby && nearby in PHOTO_INTERACT_MAP) {
      const spot = PHOTO_INTERACT_MAP[nearby];
      sim.photoSpot = spot;
      sim.isPhotoMode = true;
      sim.photoFov = 44;
      sim.photoYawOffset = 0;
      sim.photoPitchOffset = 0;
      sim.playerSpeed = 0;
      sim.actionMode = 'idle';
      onPhotoSpotChange(spot);
      onPhotoModeChange(true);
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
      sim.feedbackText = null;
    } else if (nearby === 'cafe_pickup' && sim.activeCafeOrder?.stage === 'ready_at_counter') {
      const zoneSpec = INTERIOR_ZONES.find((z) => z.id === sim.activeCafeOrder?.storeId);
      if (zoneSpec) {
        const dx = zoneSpec.counterX - sim.playerX;
        const dz = zoneSpec.counterZ - sim.playerZ;
        sim.playerYaw = Math.atan2(dx, dz);
      }
      sim.activeCafeOrder = { ...sim.activeCafeOrder, stage: 'holding_tray' };
      sim.playerSpeed = 0;
      sim.actionMode = 'pickup_order';
      sim.actionTimer = 0;
      sim.actionDuration = 0.48;
      audioRef.current.playDiscoveryChime();
      sim.feedbackText =
        'Order tray picked up! Walk to the green-lit indoor Table & press E to sit & enjoy.';
      sim.feedbackTimer = 4.2;
    } else if (nearby === 'cafe_table' && sim.activeCafeOrder?.stage === 'holding_tray') {
      const zoneSpec = INTERIOR_ZONES.find((z) => z.id === sim.activeCafeOrder?.storeId);
      if (zoneSpec && zoneSpec.seatX !== undefined && zoneSpec.seatZ !== undefined) {
        const order = sim.activeCafeOrder;
        sim.seatedTableTarget = {
          x: zoneSpec.seatX,
          z: zoneSpec.seatZ,
          yaw: zoneSpec.seatYaw ?? Math.PI,
        };
        sim.playerX = zoneSpec.seatX;
        sim.playerZ = zoneSpec.seatZ;
        sim.playerY = groundHeightAt(zoneSpec.seatX, zoneSpec.seatZ);
        sim.playerYaw = zoneSpec.seatYaw ?? Math.PI;
        sim.playerSpeed = 0;
        sim.actionMode = order.drinkOnly ? 'drinking' : 'eating';
        sim.actionTimer = 0;
        sim.actionDuration = 3.2;
        sim.sprintBoostTimer = Math.min(90, sim.sprintBoostTimer + order.totalBoostSec);
        if (order.drinkOnly) {
          audioRef.current.playChaiSip();
        } else {
          audioRef.current.playPaniPuriCrunch();
        }
        sim.feedbackText = `Seated & enjoying ${order.storeName}! (+${order.totalBoostSec}s Sprint Boost)`;
        sim.feedbackTimer = 3.8;
        sim.activeCafeOrder = null;
      }
    } else if (nearby && nearby in STORES) {
      const shopId = nearby as ShopId;
      const zoneSpec = INTERIOR_ZONES.find((z) => z.id === shopId);
      if (zoneSpec) {
        const dx = zoneSpec.counterX - sim.playerX;
        const dz = zoneSpec.counterZ - sim.playerZ;
        sim.playerYaw = Math.atan2(dx, dz);
      }
      sim.playerSpeed = 0;
      sim.actionMode = 'idle';
      sim.visitedShops.add(shopId);
      audioRef.current.playDiscoveryChime();
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
      onOpenShop(shopId);
      sim.feedbackText = `Welcome to ${STORES[shopId].name}`;
      sim.feedbackTimer = 2.4;
    } else if (nearby && nearby in MONUMENT_ENTRIES) {
      const mId = nearby as MonumentExploreId;
      const entry = MONUMENT_ENTRIES[mId];
      sim.playerSpeed = 0;
      sim.actionMode = 'idle';
      audioRef.current.playDiscoveryChime();
      if (document.pointerLockElement === gl.domElement) {
        document.exitPointerLock?.();
      }
      onOpenMonument(mId);
      sim.feedbackText = `Exploring: ${entry.name}`;
      sim.feedbackTimer = 2.4;
    } else if (nearby === 'sprint_amer' || nearby === 'sprint_jln') {
      const courseId: SprintCourseId = nearby === 'sprint_amer' ? 'amer_ascent' : 'jln_dash';
      const course = SPRINT_COURSES[courseId];
      sim.sprintActive = true;
      sim.sprintCourseId = courseId;
      sim.sprintElapsed = 0;
      audioRef.current.playDiscoveryChime();
      sim.feedbackText = `Sprint Started: ${course.name} · Reach ${course.finishLabel} for +₹${course.rewardInr}!`;
      sim.feedbackTimer = 4.2;
    }
  };

  // Keyboard & Multi-Touch Pointer Listeners
  useEffect(() => {
    const triggerHorn = () => {
      const sim = simRef.current;
      audioRef.current.init();
      const hornSource = sim.activeVehicle === 'none' ? 'activa' : sim.activeVehicle;
      audioRef.current.playHorn(hornSource);
      sim.hornPulseTime = elapsedClockRef.current;
      if (sim.activeVehicle === 'thar') {
        sim.hornPulseX = sim.tharX;
        sim.hornPulseZ = sim.tharZ;
      } else if (sim.activeVehicle === 'auto') {
        sim.hornPulseX = sim.autoX;
        sim.hornPulseZ = sim.autoZ;
      } else if (sim.activeVehicle === 'bus') {
        sim.hornPulseX = sim.busX;
        sim.hornPulseZ = sim.busZ;
      } else if (sim.activeVehicle === 'bullet') {
        sim.hornPulseX = sim.bulletX;
        sim.hornPulseZ = sim.bulletZ;
      } else if (sim.activeVehicle === 'sportbike') {
        sim.hornPulseX = sim.bikeX;
        sim.hornPulseZ = sim.bikeZ;
      } else if (sim.activeVehicle === 'activa') {
        sim.hornPulseX = sim.activaX;
        sim.hornPulseZ = sim.activaZ;
      } else {
        sim.hornPulseX = sim.playerX;
        sim.hornPulseZ = sim.playerZ;
      }
    };

    const toggleLights = () => {
      const sim = simRef.current;
      sim.headlightsOn = !sim.headlightsOn;
      sim.feedbackText = sim.headlightsOn ? 'Vehicle Headlights ON' : 'Vehicle Headlights OFF';
      sim.feedbackTimer = 1.6;
    };

    const toggleRadio = () => {
      const sim = simRef.current;
      audioRef.current.init();
      sim.radioOn = !sim.radioOn;
      audioRef.current.setRadioEnabled(sim.radioOn);
      sim.feedbackText = sim.radioOn
        ? 'Jaipur Maand Lo-Fi Radio ON'
        : 'Jaipur Maand Lo-Fi Radio OFF';
      sim.feedbackTimer = 2.0;
    };

    if (triggerActionRef) {
      triggerActionRef.current = (action) => {
        if (gamePhase !== 'playing') return;
        const sim = simRef.current;
        if (action === 'zoom_in') {
          if (sim.isPhotoMode) {
            sim.photoFov = THREE.MathUtils.clamp(sim.photoFov - 5, 22, 62);
          } else {
            sim.camDistance = THREE.MathUtils.clamp(sim.camDistance - 1.1, 3.2, 12.5);
          }
          return;
        }
        if (action === 'zoom_out') {
          if (sim.isPhotoMode) {
            sim.photoFov = THREE.MathUtils.clamp(sim.photoFov + 5, 22, 62);
          } else {
            sim.camDistance = THREE.MathUtils.clamp(sim.camDistance + 1.1, 3.2, 12.5);
          }
          return;
        }
        if (isWorldFrozen) return;
        if (action === 'interact') {
          triggerInteraction();
        } else if (action === 'horn') {
          triggerHorn();
        } else if (action === 'lights') {
          toggleLights();
        } else if (action === 'radio') {
          toggleRadio();
        }
      };
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      heldKeysRef.current.add(e.code);

      if (gamePhase !== 'playing') return;

      const sim = simRef.current;
      if (sim.isPhotoMode) {
        if (e.code === 'Escape' || e.code === 'KeyE') {
          exitPhotoModeRef.current?.();
        } else if (e.code === 'Space') {
          e.preventDefault();
          capturePhotoRef.current?.();
        }
        return;
      }

      // Do not trigger game hotkeys while Storefront/Checkout or Full Map modal is open
      if (isShopOpen || isMapOpen) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        onTogglePause();
        return;
      }

      if (isPaused) return;

      if (e.code === 'KeyE') {
        triggerInteraction();
      } else if (e.code === 'KeyC') {
        onToggleCamera();
      } else if (e.code === 'KeyM') {
        onToggleMap();
      } else if (e.code === 'KeyU') {
        onToggleMute();
      } else if (e.code === 'Slash') {
        onToggleHelp();
      } else if (e.code === 'KeyG') {
        onToggleGallery();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        pointerLockRequestRef.current?.();
      } else if (e.code === 'KeyH') {
        triggerHorn();
      } else if (e.code === 'KeyL') {
        toggleLights();
      } else if (e.code === 'KeyR') {
        toggleRadio();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeysRef.current.delete(e.code);
    };

    const onBlur = () => {
      heldKeysRef.current.clear();
      draggingRef.current = false;
      activePointersRef.current.clear();
      cameraPointerIdRef.current = null;
      pinchDistRef.current = null;
    };

    const dom = gl.domElement;
    dom.style.touchAction = 'none';

    const computePinchDistance = (): number | null => {
      const pts = Array.from(activePointersRef.current.values());
      if (pts.length < 2) return null;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (gamePhase !== 'playing' || isWorldFrozen) return;
      audioRef.current.init();
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointersRef.current.size === 1) {
        cameraPointerIdRef.current = e.pointerId;
        draggingRef.current = true;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        pinchDistRef.current = null;
      } else if (activePointersRef.current.size === 2) {
        pinchDistRef.current = computePinchDistance();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (gamePhase !== 'playing' || isWorldFrozen) return;
      const sim = simRef.current;

      if (activePointersRef.current.has(e.pointerId)) {
        activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointersRef.current.size >= 2) {
        const nextDist = computePinchDistance();
        if (nextDist !== null && pinchDistRef.current !== null) {
          const delta = nextDist - pinchDistRef.current;
          if (sim.isPhotoMode) {
            sim.photoFov = THREE.MathUtils.clamp(sim.photoFov - delta * 0.08, 22, 62);
          } else {
            sim.camDistance = THREE.MathUtils.clamp(sim.camDistance - delta * 0.025, 3.2, 12.5);
          }
        }
        pinchDistRef.current = nextDist;
        return;
      }

      const isLocked = document.pointerLockElement === dom;
      if (!isLocked && (!draggingRef.current || cameraPointerIdRef.current !== e.pointerId)) {
        return;
      }

      const dx = isLocked ? e.movementX : e.clientX - lastPointerRef.current.x;
      const dy = isLocked ? e.movementY : e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      if (sim.isPhotoMode) {
        sim.photoYawOffset = THREE.MathUtils.clamp(sim.photoYawOffset - dx * 0.0025, -0.65, 0.65);
        sim.photoPitchOffset = THREE.MathUtils.clamp(
          sim.photoPitchOffset - dy * 0.0022,
          -0.32,
          0.48,
        );
        return;
      }

      sim.camYaw -= dx * 0.0045;
      sim.camPitch = THREE.MathUtils.clamp(sim.camPitch + dy * 0.0035, -0.14, 0.92);
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointersRef.current.delete(e.pointerId);
      if (activePointersRef.current.size < 2) {
        pinchDistRef.current = null;
      }
      if (activePointersRef.current.size === 0) {
        cameraPointerIdRef.current = null;
        draggingRef.current = false;
      } else if (cameraPointerIdRef.current === e.pointerId) {
        const nextEntry = activePointersRef.current.entries().next().value;
        if (nextEntry) {
          cameraPointerIdRef.current = nextEntry[0];
          lastPointerRef.current = { x: nextEntry[1].x, y: nextEntry[1].y };
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (gamePhase !== 'playing' || isWorldFrozen) return;
      const sim = simRef.current;
      if (sim.isPhotoMode) {
        sim.photoFov = THREE.MathUtils.clamp(sim.photoFov + e.deltaY * 0.015, 22, 62);
        return;
      }
      sim.camDistance = THREE.MathUtils.clamp(sim.camDistance + e.deltaY * 0.004, 3.2, 12.5);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      if (triggerActionRef) {
        triggerActionRef.current = null;
      }
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  });

  // Main 60fps simulation + GTA / Cockpit / Interior camera loop
  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.04);
    elapsedClockRef.current = state.clock.elapsedTime;
    const sim = simRef.current;
    const keys = heldKeysRef.current;

    // 0. Freeze world simulation cleanly when Pause Menu, Map, or Storefront Checkout is open
    if (gamePhase === 'playing' && isWorldFrozen) {
      audioRef.current.update(dt, 'none', 0, 0, 0);
      return;
    }

    if (sim.feedbackTimer > 0) {
      sim.feedbackTimer -= dt;
      if (sim.feedbackTimer <= 0) {
        sim.feedbackText = null;
      }
    }
    if (sim.discoveryTimer > 0) {
      sim.discoveryTimer -= dt;
      if (sim.discoveryTimer <= 0) {
        sim.discoveryToast = null;
      }
    }
    if (sim.sprintBoostTimer > 0) {
      sim.sprintBoostTimer = Math.max(0, sim.sprintBoostTimer - dt);
    }

    // 1. Title Screen: Atmospheric live camera pan over Man Sagar Lake, Jal Mahal & Amer Fort crest
    if (gamePhase === 'title') {
      const t = state.clock.elapsedTime;
      const sweepX = Math.sin(t * 0.14) * 26;
      const sweepZ = -18 + Math.cos(t * 0.11) * 10;
      _camDesiredPos.set(sweepX, 11.5 + Math.sin(t * 0.2) * 1.4, sweepZ);
      _camDesiredLook.set(0, 6.2, PALACE_POS.z + 4);

      if (!cameraInitializedRef.current) {
        _camCurrentPos.copy(_camDesiredPos);
        _camCurrentLook.copy(_camDesiredLook);
        cameraInitializedRef.current = true;
      } else {
        const k = 1 - Math.exp(-3.5 * dt);
        _camCurrentPos.lerp(_camDesiredPos, k);
        _camCurrentLook.lerp(_camDesiredLook, k);
      }

      camera.position.copy(_camCurrentPos);
      camera.lookAt(_camCurrentLook);
      return;
    }

    // 2. Optical Viewfinder Mode across all 8 Jaipur Viewpoints
    if (sim.isPhotoMode) {
      audioRef.current.update(dt, 'none', 0, 0);
      const cfg = PHOTO_CAM_CONFIG[sim.photoSpot];
      const baseAngle = Math.atan2(-(cfg.targetZ - cfg.camZ), cfg.targetX - cfg.camX);
      const yaw = baseAngle + sim.photoYawOffset;
      const lookX = cfg.camX + Math.cos(yaw) * cfg.dist;
      const lookZ = cfg.camZ - Math.sin(yaw) * cfg.dist;
      const lookY = cfg.targetY + sim.photoPitchOffset * cfg.pitchScale;

      camera.position.set(cfg.camX, cfg.camY, cfg.camZ);
      camera.lookAt(lookX, lookY, lookZ);
      if (camera instanceof THREE.PerspectiveCamera) {
        if (Math.abs(camera.fov - sim.photoFov) > 0.05) {
          camera.fov = THREE.MathUtils.lerp(camera.fov, sim.photoFov, 1 - Math.exp(-10 * dt));
          camera.updateProjectionMatrix();
        }
      }
      return;
    }

    // 3. Playing Mode: Action Timers
    let tireSlipIntensity = 0;

    if (
      sim.actionMode === 'mounting' ||
      sim.actionMode === 'dismounting' ||
      sim.actionMode === 'entering_car' ||
      sim.actionMode === 'exiting_car' ||
      sim.actionMode === 'eating' ||
      sim.actionMode === 'drinking' ||
      sim.actionMode === 'inspecting' ||
      sim.actionMode === 'pickup_order' ||
      sim.actionMode === 'sit_eat'
    ) {
      sim.actionTimer += dt;
      const p = THREE.MathUtils.clamp(sim.actionTimer / Math.max(0.01, sim.actionDuration), 0, 1);

      if (sim.actionMode === 'entering_car') {
        if (sim.mountingTarget === 'bus') {
          const seatX = sim.busX + Math.cos(sim.busYaw) * 0.62 + Math.sin(sim.busYaw) * 2.55;
          const seatZ = sim.busZ - Math.sin(sim.busYaw) * 0.62 + Math.cos(sim.busYaw) * 2.55;
          sim.playerX = THREE.MathUtils.lerp(sim.playerX, seatX, Math.min(1, p * 0.35 + 0.14));
          sim.playerZ = THREE.MathUtils.lerp(sim.playerZ, seatZ, Math.min(1, p * 0.35 + 0.14));
          sim.playerY = sim.busY;
          sim.playerYaw += shortestAngleDiff(sim.playerYaw, sim.busYaw) * Math.min(1, dt * 12);

          if (sim.actionTimer >= sim.actionDuration) {
            sim.activeVehicle = 'bus';
            sim.actionMode = 'driving_car';
            sim.playerX = seatX;
            sim.playerZ = seatZ;
            sim.playerYaw = sim.busYaw;
          }
        } else if (sim.mountingTarget === 'auto') {
          const seatX = sim.autoX + Math.sin(sim.autoYaw) * 0.14;
          const seatZ = sim.autoZ + Math.cos(sim.autoYaw) * 0.14;
          sim.playerX = THREE.MathUtils.lerp(sim.playerX, seatX, Math.min(1, p * 0.35 + 0.14));
          sim.playerZ = THREE.MathUtils.lerp(sim.playerZ, seatZ, Math.min(1, p * 0.35 + 0.14));
          sim.playerY = sim.autoY;
          sim.playerYaw += shortestAngleDiff(sim.playerYaw, sim.autoYaw) * Math.min(1, dt * 12);

          if (sim.actionTimer >= sim.actionDuration) {
            sim.activeVehicle = 'auto';
            sim.actionMode = 'driving_car';
            sim.playerX = seatX;
            sim.playerZ = seatZ;
            sim.playerYaw = sim.autoYaw;
          }
        } else {
          sim.tharDoorAngle = Math.sin(p * Math.PI) * 1.05;
          const driverSeatX =
            sim.tharX + Math.cos(sim.tharYaw) * 0.4 - Math.sin(sim.tharYaw) * 0.26;
          const driverSeatZ =
            sim.tharZ - Math.sin(sim.tharYaw) * 0.4 - Math.cos(sim.tharYaw) * 0.26;
          sim.playerX = THREE.MathUtils.lerp(sim.playerX, driverSeatX, Math.min(1, p * 0.35 + 0.14));
          sim.playerZ = THREE.MathUtils.lerp(sim.playerZ, driverSeatZ, Math.min(1, p * 0.35 + 0.14));
          sim.playerY = sim.tharY;
          sim.playerYaw += shortestAngleDiff(sim.playerYaw, sim.tharYaw) * Math.min(1, dt * 12);

          if (sim.actionTimer >= sim.actionDuration) {
            sim.activeVehicle = 'thar';
            sim.actionMode = 'driving_car';
            sim.tharDoorAngle = 0;
            sim.playerX = driverSeatX;
            sim.playerZ = driverSeatZ;
            sim.playerYaw = sim.tharYaw;
          }
        }
      } else if (sim.actionMode === 'exiting_car') {
        if (sim.mountingTarget === 'thar') {
          sim.tharDoorAngle = Math.sin(p * Math.PI) * 0.98;
        }
        if (sim.actionTimer >= sim.actionDuration) {
          sim.tharDoorAngle = 0;
          sim.actionMode = 'idle';
          sim.actionTimer = 0;
        }
      } else if (sim.actionMode === 'mounting') {
        const isBike = sim.mountingTarget === 'sportbike';
        const isBullet = sim.mountingTarget === 'bullet';
        const vx = isBike ? sim.bikeX : isBullet ? sim.bulletX : sim.activaX;
        const vy = isBike ? sim.bikeY : isBullet ? sim.bulletY : sim.activaY;
        const vz = isBike ? sim.bikeZ : isBullet ? sim.bulletZ : sim.activaZ;
        const vyaw = isBike ? sim.bikeYaw : isBullet ? sim.bulletYaw : sim.activaYaw;
        const seatOffset = isBike ? 0.16 : isBullet ? 0.22 : 0.25;

        const seatX = vx - Math.sin(vyaw) * seatOffset;
        const seatZ = vz - Math.cos(vyaw) * seatOffset;
        sim.playerX = THREE.MathUtils.lerp(sim.playerX, seatX, Math.min(1, p * 0.35 + 0.12));
        sim.playerZ = THREE.MathUtils.lerp(sim.playerZ, seatZ, Math.min(1, p * 0.35 + 0.12));
        sim.playerY = vy;
        sim.playerYaw += shortestAngleDiff(sim.playerYaw, vyaw) * Math.min(1, dt * 12);

        if (sim.actionTimer >= sim.actionDuration) {
          sim.activeVehicle = sim.mountingTarget;
          sim.actionMode = 'riding';
          sim.playerX = seatX;
          sim.playerZ = seatZ;
          sim.playerYaw = vyaw;
        }
      } else {
        if (sim.seatedTableTarget) {
          sim.playerX = sim.seatedTableTarget.x;
          sim.playerZ = sim.seatedTableTarget.z;
          sim.playerY = groundHeightAt(sim.seatedTableTarget.x, sim.seatedTableTarget.z);
          sim.playerYaw = sim.seatedTableTarget.yaw;
        }
        if (sim.actionTimer >= sim.actionDuration) {
          sim.actionMode = 'idle';
          sim.actionTimer = 0;
          sim.seatedTableTarget = null;
        }
      }
    } else if (sim.activeVehicle === 'thar') {
      // 4A. Mahindra Thar 4x4 SUV Driving Physics & Hill-Climb Dynamics
      sim.actionMode = 'driving_car';
      sim.tharDoorAngle = THREE.MathUtils.damp(sim.tharDoorAngle, 0, 12, dt);

      const touch = touchInputRef?.current;
      const touchY = touch?.moveY ?? 0;
      const touchX = touch?.moveX ?? 0;
      const keyAccel = keys.has('KeyW') || keys.has('ArrowUp');
      const keyBrake = keys.has('KeyS') || keys.has('ArrowDown');

      const accel = keyAccel || touchY > 0.16;
      const brakeRev = keyBrake || touchY < -0.22;
      const handbrake = keys.has('Space') || Boolean(touch?.handbrake);
      const steerLeft = keys.has('KeyA') || keys.has('ArrowLeft');
      const steerRight = keys.has('KeyD') || keys.has('ArrowRight');

      const accelScale = keyAccel
        ? 1
        : THREE.MathUtils.clamp((touchY - 0.14) / 0.86, 0.25, 1);

      const maxForward = 27.5; // ~99 km/h
      const maxReverse = -6.5;
      const baseAccelRate = 14.5;
      const brakeRate = 26.0;

      let speed = sim.tharSpeed;
      if (handbrake) {
        speed = THREE.MathUtils.damp(speed, 0, 9.5, dt);
      } else if (accel) {
        const torqueCurve = 1.0 - 0.35 * Math.max(0, speed / maxForward);
        speed = Math.min(maxForward, speed + baseAccelRate * torqueCurve * accelScale * dt);
      } else if (brakeRev) {
        if (speed > 0.35) {
          speed = Math.max(0, speed - brakeRate * dt);
        } else {
          speed = Math.max(maxReverse, speed - 6.8 * dt);
        }
      } else {
        speed = THREE.MathUtils.damp(speed, 0, 1.75, dt);
        if (Math.abs(speed) < 0.05) speed = 0;
      }

      sim.tharBraking = handbrake || (brakeRev && sim.tharSpeed > 0.25) || speed < -0.15;

      const steerInput = THREE.MathUtils.clamp(
        (steerLeft ? 1 : 0) - (steerRight ? 1 : 0) - touchX,
        -1,
        1,
      );
      const speedSteerScale = THREE.MathUtils.lerp(1.0, 0.62, Math.abs(speed) / maxForward);
      const steerRate = steerInput !== 0 ? 7.5 : 10.5;
      sim.tharSteer = THREE.MathUtils.damp(
        sim.tharSteer,
        steerInput * 0.46 * speedSteerScale,
        steerRate,
        dt,
      );

      const speedNorm = Math.min(Math.abs(speed) / 4.8, 1.0);
      const reverseDir = speed >= 0 ? 1 : -1;
      sim.tharYaw += sim.tharSteer * 1.92 * speedNorm * reverseDir * dt;

      if (Math.abs(speed) > 9.5 && (handbrake || Math.abs(sim.tharSteer) > 0.22)) {
        tireSlipIntensity = handbrake ? 0.95 : Math.min(0.75, Math.abs(sim.tharSteer) * 1.8);
      }

      const nextX = sim.tharX + Math.sin(sim.tharYaw) * speed * dt;
      const nextZ = sim.tharZ + Math.cos(sim.tharYaw) * speed * dt;
      const resolved = resolveHorizontalCollision(nextX, nextZ, 1.12, {
        ignoreThar: true,
        activaX: sim.activaX,
        activaZ: sim.activaZ,
        bikeX: sim.bikeX,
        bikeZ: sim.bikeZ,
        tharX: sim.tharX,
        tharZ: sim.tharZ,
        autoX: sim.autoX,
        autoZ: sim.autoZ,
        bulletX: sim.bulletX,
        bulletZ: sim.bulletZ,
        busX: sim.busX,
        busZ: sim.busZ,
        isRiding: true,
      });
      if (resolved.hit) {
        speed *= 0.62;
      }

      const groundY = groundHeightAt(resolved.x, resolved.z);
      const slopePitch = groundPitchAt(resolved.x, resolved.z, sim.tharYaw);

      const targetRoll = -sim.tharSteer * Math.min(Math.abs(speed) / 13, 1.0) * 0.14;
      const suspPitch =
        handbrake || (brakeRev && speed > 1.2) ? 0.042 : accel && speed < maxForward - 1 ? -0.028 : 0;
      sim.tharRoll = THREE.MathUtils.damp(sim.tharRoll, targetRoll, 7.5, dt);
      sim.tharPitch = THREE.MathUtils.damp(sim.tharPitch, slopePitch + suspPitch, 8.5, dt);

      sim.tharX = resolved.x;
      sim.tharY = groundY;
      sim.tharZ = resolved.z;
      sim.tharSpeed = speed;
      sim.tharWheelSpin += (speed / 0.39) * dt;

      // Lock player cleanly in RHD driver seat
      sim.playerX = sim.tharX + Math.cos(sim.tharYaw) * 0.4 - Math.sin(sim.tharYaw) * 0.26;
      sim.playerZ = sim.tharZ - Math.sin(sim.tharYaw) * 0.4 - Math.cos(sim.tharYaw) * 0.26;
      sim.playerY = groundY;
      sim.playerYaw = sim.tharYaw;

      if (!draggingRef.current && Math.abs(speed) > 1.2 && cameraPreset !== 'firstperson') {
        const behindCamYaw = sim.tharYaw + Math.PI;
        sim.camYaw += shortestAngleDiff(sim.camYaw, behindCamYaw) * (1 - Math.exp(-2.8 * dt));
      }
    } else if (sim.activeVehicle === 'auto') {
      // 4C. Bajaj RE Auto-Rickshaw 3-Wheeler Driving Physics
      sim.actionMode = 'driving_car';
      const touch = touchInputRef?.current;
      const touchY = touch?.moveY ?? 0;
      const touchX = touch?.moveX ?? 0;
      const keyAccel = keys.has('KeyW') || keys.has('ArrowUp');
      const keyBrake = keys.has('KeyS') || keys.has('ArrowDown');

      const accel = keyAccel || touchY > 0.16;
      const brakeRev = keyBrake || touchY < -0.22;
      const handbrake = keys.has('Space') || Boolean(touch?.handbrake);
      const steerLeft = keys.has('KeyA') || keys.has('ArrowLeft');
      const steerRight = keys.has('KeyD') || keys.has('ArrowRight');

      const accelScale = keyAccel
        ? 1
        : THREE.MathUtils.clamp((touchY - 0.14) / 0.86, 0.25, 1);

      const maxForward = 16.5; // ~59 km/h
      const maxReverse = -4.5;
      const baseAccelRate = 10.5;
      const brakeRate = 19.0;

      let speed = sim.autoSpeed;
      if (handbrake) {
        speed = THREE.MathUtils.damp(speed, 0, 9.0, dt);
      } else if (accel) {
        const torqueCurve = 1.0 - 0.34 * Math.max(0, speed / maxForward);
        speed = Math.min(maxForward, speed + baseAccelRate * torqueCurve * accelScale * dt);
      } else if (brakeRev) {
        if (speed > 0.35) {
          speed = Math.max(0, speed - brakeRate * dt);
        } else {
          speed = Math.max(maxReverse, speed - 5.4 * dt);
        }
      } else {
        speed = THREE.MathUtils.damp(speed, 0, 1.9, dt);
        if (Math.abs(speed) < 0.04) speed = 0;
      }

      sim.autoBraking = handbrake || (brakeRev && sim.autoSpeed > 0.25) || speed < -0.15;

      const steerInput = THREE.MathUtils.clamp(
        (steerLeft ? 1 : 0) - (steerRight ? 1 : 0) - touchX,
        -1,
        1,
      );
      const speedSteerScale = THREE.MathUtils.lerp(1.0, 0.72, Math.abs(speed) / maxForward);
      sim.autoSteer = THREE.MathUtils.damp(
        sim.autoSteer,
        steerInput * 0.5 * speedSteerScale,
        steerInput !== 0 ? 8.5 : 11.5,
        dt,
      );

      const speedNorm = Math.min(Math.abs(speed) / 3.8, 1.0);
      const reverseDir = speed >= 0 ? 1 : -1;
      sim.autoYaw += sim.autoSteer * 2.25 * speedNorm * reverseDir * dt;

      if (Math.abs(speed) > 8.5 && (handbrake || Math.abs(sim.autoSteer) > 0.28)) {
        tireSlipIntensity = handbrake ? 0.75 : Math.min(0.55, Math.abs(sim.autoSteer) * 1.4);
      }

      const nextX = sim.autoX + Math.sin(sim.autoYaw) * speed * dt;
      const nextZ = sim.autoZ + Math.cos(sim.autoYaw) * speed * dt;
      const resolved = resolveHorizontalCollision(nextX, nextZ, 0.95, {
        ignoreAuto: true,
        activaX: sim.activaX,
        activaZ: sim.activaZ,
        bikeX: sim.bikeX,
        bikeZ: sim.bikeZ,
        tharX: sim.tharX,
        tharZ: sim.tharZ,
        autoX: sim.autoX,
        autoZ: sim.autoZ,
        bulletX: sim.bulletX,
        bulletZ: sim.bulletZ,
        busX: sim.busX,
        busZ: sim.busZ,
        isRiding: true,
      });
      if (resolved.hit) {
        speed *= 0.62;
      }

      const groundY = groundHeightAt(resolved.x, resolved.z);
      const slopePitch = groundPitchAt(resolved.x, resolved.z, sim.autoYaw);
      const targetRoll = -sim.autoSteer * Math.min(Math.abs(speed) / 11, 1.0) * 0.16;
      const suspPitch =
        handbrake || (brakeRev && speed > 1.0) ? 0.04 : accel && speed < maxForward - 1 ? -0.024 : 0;

      sim.autoRoll = THREE.MathUtils.damp(sim.autoRoll, targetRoll, 8.0, dt);
      sim.autoPitch = THREE.MathUtils.damp(sim.autoPitch, slopePitch + suspPitch, 9.0, dt);
      sim.autoX = resolved.x;
      sim.autoY = groundY;
      sim.autoZ = resolved.z;
      sim.autoSpeed = speed;
      sim.autoWheelSpin += (speed / 0.21) * dt;

      sim.playerX = sim.autoX + Math.sin(sim.autoYaw) * 0.14;
      sim.playerZ = sim.autoZ + Math.cos(sim.autoYaw) * 0.14;
      sim.playerY = groundY;
      sim.playerYaw = sim.autoYaw;

      if (!draggingRef.current && Math.abs(speed) > 1.2 && cameraPreset !== 'firstperson') {
        const behindCamYaw = sim.autoYaw + Math.PI;
        sim.camYaw += shortestAngleDiff(sim.camYaw, behindCamYaw) * (1 - Math.exp(-2.8 * dt));
      }
    } else if (sim.activeVehicle === 'bus') {
      // 4D. JCTSL Jaipur City Low-Floor Transit Bus Physics
      sim.actionMode = 'driving_car';
      const touch = touchInputRef?.current;
      const touchY = touch?.moveY ?? 0;
      const touchX = touch?.moveX ?? 0;
      const keyAccel = keys.has('KeyW') || keys.has('ArrowUp');
      const keyBrake = keys.has('KeyS') || keys.has('ArrowDown');

      const accel = keyAccel || touchY > 0.16;
      const brakeRev = keyBrake || touchY < -0.22;
      const handbrake = keys.has('Space') || Boolean(touch?.handbrake);
      const steerLeft = keys.has('KeyA') || keys.has('ArrowLeft');
      const steerRight = keys.has('KeyD') || keys.has('ArrowRight');

      const accelScale = keyAccel
        ? 1
        : THREE.MathUtils.clamp((touchY - 0.14) / 0.86, 0.25, 1);

      const maxForward = 18.5; // ~67 km/h
      const maxReverse = -4.8;
      const baseAccelRate = 8.4;
      const brakeRate = 20.0;

      let speed = sim.busSpeed;
      if (handbrake) {
        speed = THREE.MathUtils.damp(speed, 0, 8.5, dt);
      } else if (accel) {
        const torqueCurve = 1.0 - 0.35 * Math.max(0, speed / maxForward);
        speed = Math.min(maxForward, speed + baseAccelRate * torqueCurve * accelScale * dt);
      } else if (brakeRev) {
        if (speed > 0.35) {
          speed = Math.max(0, speed - brakeRate * dt);
        } else {
          speed = Math.max(maxReverse, speed - 4.8 * dt);
        }
      } else {
        speed = THREE.MathUtils.damp(speed, 0, 1.45, dt);
        if (Math.abs(speed) < 0.04) speed = 0;
      }

      sim.busBraking = handbrake || (brakeRev && sim.busSpeed > 0.25) || speed < -0.15;

      const steerInput = THREE.MathUtils.clamp(
        (steerLeft ? 1 : 0) - (steerRight ? 1 : 0) - touchX,
        -1,
        1,
      );
      const speedSteerScale = THREE.MathUtils.lerp(1.0, 0.58, Math.abs(speed) / maxForward);
      sim.busSteer = THREE.MathUtils.damp(
        sim.busSteer,
        steerInput * 0.42 * speedSteerScale,
        steerInput !== 0 ? 5.5 : 8.5,
        dt,
      );

      const speedNorm = Math.min(Math.abs(speed) / 5.2, 1.0);
      const reverseDir = speed >= 0 ? 1 : -1;
      sim.busYaw += sim.busSteer * 1.35 * speedNorm * reverseDir * dt;

      if (Math.abs(speed) > 9.0 && handbrake) {
        tireSlipIntensity = 0.65;
      }

      const nextX = sim.busX + Math.sin(sim.busYaw) * speed * dt;
      const nextZ = sim.busZ + Math.cos(sim.busYaw) * speed * dt;
      const resolved = resolveHorizontalCollision(nextX, nextZ, 1.65, {
        ignoreBus: true,
        activaX: sim.activaX,
        activaZ: sim.activaZ,
        bikeX: sim.bikeX,
        bikeZ: sim.bikeZ,
        tharX: sim.tharX,
        tharZ: sim.tharZ,
        autoX: sim.autoX,
        autoZ: sim.autoZ,
        bulletX: sim.bulletX,
        bulletZ: sim.bulletZ,
        busX: sim.busX,
        busZ: sim.busZ,
        isRiding: true,
      });
      if (resolved.hit) {
        speed *= 0.65;
      }

      const groundY = groundHeightAt(resolved.x, resolved.z);
      const slopePitch = groundPitchAt(resolved.x, resolved.z, sim.busYaw);
      const targetRoll = -sim.busSteer * Math.min(Math.abs(speed) / 13, 1.0) * 0.09;
      const suspPitch =
        handbrake || (brakeRev && speed > 1.2) ? 0.028 : accel && speed < maxForward - 1 ? -0.02 : 0;

      sim.busRoll = THREE.MathUtils.damp(sim.busRoll, targetRoll, 6.5, dt);
      sim.busPitch = THREE.MathUtils.damp(sim.busPitch, slopePitch + suspPitch, 7.5, dt);
      sim.busX = resolved.x;
      sim.busY = groundY;
      sim.busZ = resolved.z;
      sim.busSpeed = speed;
      sim.busWheelSpin += (speed / 0.45) * dt;

      // RHD bus cab seat
      sim.playerX = sim.busX + Math.cos(sim.busYaw) * 0.62 + Math.sin(sim.busYaw) * 2.55;
      sim.playerZ = sim.busZ - Math.sin(sim.busYaw) * 0.62 + Math.cos(sim.busYaw) * 2.55;
      sim.playerY = groundY;
      sim.playerYaw = sim.busYaw;

      if (!draggingRef.current && Math.abs(speed) > 1.2 && cameraPreset !== 'firstperson') {
        const behindCamYaw = sim.busYaw + Math.PI;
        sim.camYaw += shortestAngleDiff(sim.camYaw, behindCamYaw) * (1 - Math.exp(-2.4 * dt));
      }
    } else if (
      sim.activeVehicle === 'activa' ||
      sim.activeVehicle === 'sportbike' ||
      sim.activeVehicle === 'bullet'
    ) {
      // 4B. Two-Wheeler Riding Physics (Honda Activa vs Sports Bike vs Royal Enfield Bullet)
      sim.actionMode = 'riding';
      const isBike = sim.activeVehicle === 'sportbike';
      const isBullet = sim.activeVehicle === 'bullet';

      const touch = touchInputRef?.current;
      const touchY = touch?.moveY ?? 0;
      const touchX = touch?.moveX ?? 0;
      const keyAccel = keys.has('KeyW') || keys.has('ArrowUp');
      const keyBrake = keys.has('KeyS') || keys.has('ArrowDown');

      const accel = keyAccel || touchY > 0.16;
      const brakeRev = keyBrake || touchY < -0.22;
      const handbrake = keys.has('Space') || Boolean(touch?.handbrake);
      const steerLeft = keys.has('KeyA') || keys.has('ArrowLeft');
      const steerRight = keys.has('KeyD') || keys.has('ArrowRight');

      const accelScale = keyAccel
        ? 1
        : THREE.MathUtils.clamp((touchY - 0.14) / 0.86, 0.25, 1);

      const maxForward = isBike ? 25.5 : isBullet ? 23.5 : 17.5;
      const maxReverse = isBike ? -2.6 : isBullet ? -2.8 : -3.4;
      const baseAccelRate = isBike ? 16.5 : isBullet ? 14.2 : 11.2;
      const brakeRate = isBike ? 24.0 : isBullet ? 22.0 : 18.0;

      let speed = isBike ? sim.bikeSpeed : isBullet ? sim.bulletSpeed : sim.activaSpeed;
      let steer = isBike ? sim.bikeSteer : isBullet ? sim.bulletSteer : sim.activaSteer;
      let lean = isBike ? sim.bikeLean : isBullet ? sim.bulletLean : sim.activaLean;
      let yaw = isBike ? sim.bikeYaw : isBullet ? sim.bulletYaw : sim.activaYaw;
      let vx = isBike ? sim.bikeX : isBullet ? sim.bulletX : sim.activaX;
      let vz = isBike ? sim.bikeZ : isBullet ? sim.bulletZ : sim.activaZ;

      if (handbrake) {
        speed = THREE.MathUtils.damp(speed, 0, isBike ? 10.5 : 9.0, dt);
      } else if (accel) {
        const torqueCurve = 1.0 - 0.34 * Math.max(0, speed / maxForward);
        speed = Math.min(maxForward, speed + baseAccelRate * torqueCurve * accelScale * dt);
      } else if (brakeRev) {
        if (speed > 0.3) {
          speed = Math.max(0, speed - brakeRate * dt);
        } else {
          speed = Math.max(maxReverse, speed - 5.0 * dt);
        }
      } else {
        speed = THREE.MathUtils.damp(speed, 0, isBike ? 1.65 : 1.9, dt);
        if (Math.abs(speed) < 0.04) speed = 0;
      }

      const isBraking =
        handbrake || (brakeRev && speed > 0.25) || speed < -0.15;

      const steerInput = THREE.MathUtils.clamp(
        (steerLeft ? 1 : 0) - (steerRight ? 1 : 0) - touchX,
        -1,
        1,
      );
      const speedSteerScale = THREE.MathUtils.lerp(1.0, 0.65, Math.abs(speed) / maxForward);
      const targetSteer = steerInput * (isBike ? 0.38 : isBullet ? 0.41 : 0.44) * speedSteerScale;
      steer = THREE.MathUtils.damp(
        steer,
        targetSteer,
        steerInput !== 0 ? (isBike ? 8.5 : 9.5) : 11.5,
        dt,
      );

      const speedNorm = Math.min(Math.abs(speed) / 4.2, 1.0);
      const reverseDir = speed >= 0 ? 1 : -1;
      yaw += steer * (isBike ? 2.4 : isBullet ? 2.25 : 2.5) * speedNorm * reverseDir * dt;

      if (Math.abs(speed) > 9.0 && handbrake) {
        tireSlipIntensity = 0.72;
      }

      const targetLean = -steer * Math.min(Math.abs(speed) / 10.5, 1.0) * (isBike ? 0.62 : isBullet ? 0.5 : 0.48);
      lean = THREE.MathUtils.damp(lean, targetLean, 9, dt);

      const nextX = vx + Math.sin(yaw) * speed * dt;
      const nextZ = vz + Math.cos(yaw) * speed * dt;
      const resolved = resolveHorizontalCollision(nextX, nextZ, isBike || isBullet ? 0.68 : 0.65, {
        ignoreActiva: !isBike && !isBullet,
        ignoreBike: isBike,
        ignoreBullet: isBullet,
        activaX: sim.activaX,
        activaZ: sim.activaZ,
        bikeX: sim.bikeX,
        bikeZ: sim.bikeZ,
        tharX: sim.tharX,
        tharZ: sim.tharZ,
        autoX: sim.autoX,
        autoZ: sim.autoZ,
        bulletX: sim.bulletX,
        bulletZ: sim.bulletZ,
        busX: sim.busX,
        busZ: sim.busZ,
        isRiding: true,
      });
      if (resolved.hit) {
        speed *= 0.65;
      }
      vx = resolved.x;
      vz = resolved.z;

      const vy = groundHeightAt(vx, vz);
      const slopePitch = groundPitchAt(vx, vz, yaw);
      const wheelRadius = isBike ? 0.3 : isBullet ? 0.28 : 0.23;
      const spinDelta = (speed / wheelRadius) * dt;

      if (isBike) {
        sim.bikeX = vx;
        sim.bikeY = vy;
        sim.bikeZ = vz;
        sim.bikeYaw = yaw;
        sim.bikePitch = THREE.MathUtils.damp(sim.bikePitch, slopePitch, 10, dt);
        sim.bikeSpeed = speed;
        sim.bikeSteer = steer;
        sim.bikeLean = lean;
        sim.bikeWheelSpin += spinDelta;
        sim.bikeBraking = isBraking;
      } else if (isBullet) {
        sim.bulletX = vx;
        sim.bulletY = vy;
        sim.bulletZ = vz;
        sim.bulletYaw = yaw;
        sim.bulletPitch = THREE.MathUtils.damp(sim.bulletPitch, slopePitch, 10, dt);
        sim.bulletSpeed = speed;
        sim.bulletSteer = steer;
        sim.bulletLean = lean;
        sim.bulletWheelSpin += spinDelta;
        sim.bulletBraking = isBraking;
      } else {
        sim.activaX = vx;
        sim.activaY = vy;
        sim.activaZ = vz;
        sim.activaYaw = yaw;
        sim.activaPitch = THREE.MathUtils.damp(sim.activaPitch, slopePitch, 10, dt);
        sim.activaSpeed = speed;
        sim.activaSteer = steer;
        sim.activaLean = lean;
        sim.activaWheelSpin += spinDelta;
        sim.activaBraking = isBraking;
      }

      const seatOffset = isBike ? 0.16 : isBullet ? 0.22 : 0.24;
      sim.playerX = vx - Math.sin(yaw) * seatOffset;
      sim.playerZ = vz - Math.cos(yaw) * seatOffset;
      sim.playerY = vy;
      sim.playerYaw = yaw;

      if (!draggingRef.current && Math.abs(speed) > 1.2 && cameraPreset !== 'firstperson') {
        const behindCamYaw = yaw + Math.PI;
        sim.camYaw += shortestAngleDiff(sim.camYaw, behindCamYaw) * (1 - Math.exp(-2.4 * dt));
      }
    } else {
      // 5. Third-Person / First-Person Walking & Running Mechanics (with Cafe Sprint Boost)
      sim.tharDoorAngle = THREE.MathUtils.damp(sim.tharDoorAngle, 0, 10, dt);
      const touch = touchInputRef?.current;
      const keyF =
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const keyR =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const f = THREE.MathUtils.clamp(keyF + (touch?.moveY ?? 0), -1, 1);
      const r = THREE.MathUtils.clamp(keyR + (touch?.moveX ?? 0), -1, 1);
      const touchMag = touch ? Math.hypot(touch.moveX, touch.moveY) : 0;
      const isRun =
        keys.has('ShiftLeft') ||
        keys.has('ShiftRight') ||
        Boolean(touch?.sprint) ||
        touchMag > 0.85;

      if (f !== 0 || r !== 0) {
        const camForwardX = -Math.sin(sim.camYaw);
        const camForwardZ = -Math.cos(sim.camYaw);
        const camRightX = Math.cos(sim.camYaw);
        const camRightZ = -Math.sin(sim.camYaw);

        let mx = camForwardX * f + camRightX * r;
        let mz = camForwardZ * f + camRightZ * r;
        const mLen = Math.hypot(mx, mz) || 1;
        mx /= mLen;
        mz /= mLen;

        const boostMult = sim.sprintBoostTimer > 0 ? 1.42 : 1.0;
        const targetSpeed = (isRun ? 7.2 : 3.6) * boostMult;
        sim.playerSpeed = THREE.MathUtils.damp(sim.playerSpeed, targetSpeed, 12, dt);
        sim.actionMode = isRun ? 'run' : 'walk';

        const targetYaw = Math.atan2(mx, mz);
        sim.playerYaw += shortestAngleDiff(sim.playerYaw, targetYaw) * (1 - Math.exp(-14 * dt));

        const nextX = sim.playerX + mx * sim.playerSpeed * dt;
        const nextZ = sim.playerZ + mz * sim.playerSpeed * dt;
        const resolved = resolveHorizontalCollision(nextX, nextZ, 0.36, {
          activaX: sim.activaX,
          activaZ: sim.activaZ,
          bikeX: sim.bikeX,
          bikeZ: sim.bikeZ,
          tharX: sim.tharX,
          tharZ: sim.tharZ,
          autoX: sim.autoX,
          autoZ: sim.autoZ,
          bulletX: sim.bulletX,
          bulletZ: sim.bulletZ,
          busX: sim.busX,
          busZ: sim.busZ,
          isRiding: false,
        });
        sim.playerX = resolved.x;
        sim.playerZ = resolved.z;
        sim.playerY = groundHeightAt(sim.playerX, sim.playerZ);

        const prevPhase = sim.gaitPhase;
        sim.gaitPhase += dt * (isRun ? 13.5 : 8.2) * (sim.sprintBoostTimer > 0 ? 1.25 : 1.0);
        const stepCountPrev = Math.floor(prevPhase / Math.PI);
        const stepCountNow = Math.floor(sim.gaitPhase / Math.PI);
        if (stepCountNow > stepCountPrev && stepSoundPhaseRef.current !== stepCountNow) {
          stepSoundPhaseRef.current = stepCountNow;
          audioRef.current.playFootstep(sim.playerZ > 26);
        }
      } else {
        sim.playerSpeed = THREE.MathUtils.damp(sim.playerSpeed, 0, 14, dt);
        sim.actionMode = 'idle';
      }
    }

    // 5B. Permanent anti-submerge & upright rest stabilization for all parked vehicles
    if (sim.activeVehicle !== 'activa') {
      sim.activaSpeed = THREE.MathUtils.damp(sim.activaSpeed, 0, 8, dt);
      if (Math.abs(sim.activaSpeed) < 0.02) sim.activaSpeed = 0;
      sim.activaLean = THREE.MathUtils.damp(sim.activaLean, 0, 8, dt);
      sim.activaSteer = THREE.MathUtils.damp(sim.activaSteer, 0, 8, dt);
      sim.activaY = groundHeightAt(sim.activaX, sim.activaZ);
      sim.activaPitch = THREE.MathUtils.damp(
        sim.activaPitch,
        groundPitchAt(sim.activaX, sim.activaZ, sim.activaYaw),
        10,
        dt,
      );
    }
    if (sim.activeVehicle !== 'sportbike') {
      sim.bikeSpeed = THREE.MathUtils.damp(sim.bikeSpeed, 0, 8, dt);
      if (Math.abs(sim.bikeSpeed) < 0.02) sim.bikeSpeed = 0;
      sim.bikeLean = THREE.MathUtils.damp(sim.bikeLean, 0, 8, dt);
      sim.bikeSteer = THREE.MathUtils.damp(sim.bikeSteer, 0, 8, dt);
      sim.bikeY = groundHeightAt(sim.bikeX, sim.bikeZ);
      sim.bikePitch = THREE.MathUtils.damp(
        sim.bikePitch,
        groundPitchAt(sim.bikeX, sim.bikeZ, sim.bikeYaw),
        10,
        dt,
      );
    }
    if (sim.activeVehicle !== 'thar') {
      sim.tharSpeed = THREE.MathUtils.damp(sim.tharSpeed, 0, 8, dt);
      if (Math.abs(sim.tharSpeed) < 0.02) sim.tharSpeed = 0;
      sim.tharRoll = THREE.MathUtils.damp(sim.tharRoll, 0, 8, dt);
      sim.tharSteer = THREE.MathUtils.damp(sim.tharSteer, 0, 8, dt);
      sim.tharY = groundHeightAt(sim.tharX, sim.tharZ);
      sim.tharPitch = THREE.MathUtils.damp(
        sim.tharPitch,
        groundPitchAt(sim.tharX, sim.tharZ, sim.tharYaw),
        10,
        dt,
      );
    }
    if (sim.activeVehicle !== 'auto') {
      sim.autoSpeed = THREE.MathUtils.damp(sim.autoSpeed, 0, 8, dt);
      if (Math.abs(sim.autoSpeed) < 0.02) sim.autoSpeed = 0;
      sim.autoRoll = THREE.MathUtils.damp(sim.autoRoll, 0, 8, dt);
      sim.autoSteer = THREE.MathUtils.damp(sim.autoSteer, 0, 8, dt);
      sim.autoY = groundHeightAt(sim.autoX, sim.autoZ);
      sim.autoPitch = THREE.MathUtils.damp(
        sim.autoPitch,
        groundPitchAt(sim.autoX, sim.autoZ, sim.autoYaw),
        10,
        dt,
      );
    }
    if (sim.activeVehicle !== 'bullet') {
      sim.bulletSpeed = THREE.MathUtils.damp(sim.bulletSpeed, 0, 8, dt);
      if (Math.abs(sim.bulletSpeed) < 0.02) sim.bulletSpeed = 0;
      sim.bulletLean = THREE.MathUtils.damp(sim.bulletLean, 0, 8, dt);
      sim.bulletSteer = THREE.MathUtils.damp(sim.bulletSteer, 0, 8, dt);
      sim.bulletY = groundHeightAt(sim.bulletX, sim.bulletZ);
      sim.bulletPitch = THREE.MathUtils.damp(
        sim.bulletPitch,
        groundPitchAt(sim.bulletX, sim.bulletZ, sim.bulletYaw),
        10,
        dt,
      );
    }
    if (sim.activeVehicle !== 'bus') {
      sim.busSpeed = THREE.MathUtils.damp(sim.busSpeed, 0, 8, dt);
      if (Math.abs(sim.busSpeed) < 0.02) sim.busSpeed = 0;
      sim.busRoll = THREE.MathUtils.damp(sim.busRoll, 0, 8, dt);
      sim.busSteer = THREE.MathUtils.damp(sim.busSteer, 0, 8, dt);
      sim.busY = groundHeightAt(sim.busX, sim.busZ);
      sim.busPitch = THREE.MathUtils.damp(
        sim.busPitch,
        groundPitchAt(sim.busX, sim.busZ, sim.busYaw),
        10,
        dt,
      );
    }

    // Track walk-in interior occupancy cleanly
    const prevInterior = sim.activeInterior;
    sim.activeInterior =
      sim.activeVehicle === 'none' ? getActiveInteriorAt(sim.playerX, sim.playerZ) : null;
    if (
      prevInterior &&
      sim.activeInterior === null &&
      sim.activeCafeOrder &&
      sim.activeCafeOrder.storeId === prevInterior
    ) {
      sim.feedbackText =
        sim.activeCafeOrder.stage === 'holding_tray'
          ? `Sit at the green-lit indoor Table inside ${sim.activeCafeOrder.storeName} to eat your order!`
          : `Your ${sim.activeCafeOrder.storeName} order is ready at the Counter inside!`;
      sim.feedbackTimer = 3.4;
    }

    // 6. Landmark Discovery, Wallet Reward, Route GPS & Optional Sprint Challenge
    const anchorX =
      sim.activeVehicle === 'thar'
        ? sim.tharX
        : sim.activeVehicle === 'auto'
          ? sim.autoX
          : sim.activeVehicle === 'bus'
            ? sim.busX
            : sim.activeVehicle === 'bullet'
              ? sim.bulletX
              : sim.activeVehicle === 'sportbike'
                ? sim.bikeX
                : sim.activeVehicle === 'activa'
                  ? sim.activaX
                  : sim.playerX;
    const anchorY =
      sim.activeVehicle === 'thar'
        ? sim.tharY
        : sim.activeVehicle === 'auto'
          ? sim.autoY
          : sim.activeVehicle === 'bus'
            ? sim.busY
            : sim.activeVehicle === 'bullet'
              ? sim.bulletY
              : sim.activeVehicle === 'sportbike'
                ? sim.bikeY
                : sim.activeVehicle === 'activa'
                  ? sim.activaY
                  : sim.playerY;
    const anchorZ =
      sim.activeVehicle === 'thar'
        ? sim.tharZ
        : sim.activeVehicle === 'auto'
          ? sim.autoZ
          : sim.activeVehicle === 'bus'
            ? sim.busZ
            : sim.activeVehicle === 'bullet'
              ? sim.bulletZ
              : sim.activeVehicle === 'sportbike'
                ? sim.bikeZ
                : sim.activeVehicle === 'activa'
                  ? sim.activaZ
                  : sim.playerZ;

    for (const lm of LANDMARKS) {
      if (!sim.discoveredZones.has(lm.id)) {
        const d = Math.hypot(anchorX - lm.x, anchorZ - lm.z);
        if (d <= lm.radius) {
          sim.discoveredZones.add(lm.id);
          const rewardTag = lm.rewardInr > 0 ? ` · +₹${lm.rewardInr}` : '';
          const title =
            lm.id === 'jantar_mantar'
              ? `JANTAR MANTAR – THE SCIENCE OF THE STARS${rewardTag}`
              : lm.id === 'city_palace'
                ? `CITY PALACE – ROYAL HERITAGE OF JAIPUR${rewardTag}`
                : `Discovered: ${lm.name}${rewardTag}`;
          sim.discoveryToast = {
            title,
            subtitle: lm.subtitle,
          };
          sim.discoveryTimer = 4.6;
          audioRef.current.playDiscoveryChime();
          if (lm.rewardInr > 0) {
            onCreditWallet(lm.rewardInr, `Discovered ${lm.name}`);
          }
          break;
        }
      }
    }

    // Optional Street Sprint Timer & Finish Check
    let sprintDistRemaining = 0;
    if (sim.sprintActive && sim.sprintCourseId) {
      const course = SPRINT_COURSES[sim.sprintCourseId];
      sim.sprintElapsed += dt;
      sprintDistRemaining = Math.round(
        Math.hypot(anchorX - course.finishX, anchorZ - course.finishZ),
      );
      if (sprintDistRemaining <= course.finishRadius) {
        const finishTime = sim.sprintElapsed;
        const prevBest = sim.sprintBestTimes[course.id];
        if (prevBest === undefined || finishTime < prevBest) {
          sim.sprintBestTimes[course.id] = finishTime;
        }
        sim.sprintActive = false;
        sim.sprintCourseId = null;
        audioRef.current.playPaymentSuccess();
        onCreditWallet(course.rewardInr, `Sprint Completed: ${course.name}`);
        sim.discoveryToast = {
          title: `Sprint Finished in ${finishTime.toFixed(1)}s · +₹${course.rewardInr}!`,
          subtitle: course.name,
        };
        sim.discoveryTimer = 4.8;
      }
    }

    // 7. Procedural Web Audio + Dynamic Jaipur Crowd Murmur Intensity
    const activeSpeed =
      sim.activeVehicle === 'thar'
        ? Math.abs(sim.tharSpeed)
        : sim.activeVehicle === 'auto'
          ? Math.abs(sim.autoSpeed)
          : sim.activeVehicle === 'bus'
            ? Math.abs(sim.busSpeed)
            : sim.activeVehicle === 'bullet'
              ? Math.abs(sim.bulletSpeed)
              : sim.activeVehicle === 'sportbike'
                ? Math.abs(sim.bikeSpeed)
                : sim.activeVehicle === 'activa'
                  ? Math.abs(sim.activaSpeed)
                  : 0;

    let crowdIntensity = sim.activeInterior ? 0.85 : 0;
    if (crowdIntensity === 0) {
      const dJal = Math.hypot(anchorX - 0, anchorZ - 22);
      const dMaota = Math.hypot(anchorX + 74, anchorZ + 172);
      const dAmer = Math.hypot(anchorX - 4, anchorZ + 298);
      const dAmerGate = Math.hypot(anchorX - 145, anchorZ - 50);
      const dHawa = Math.hypot(anchorX - 165, anchorZ - 176);
      const dBazaar = Math.hypot(anchorX - 115, anchorZ - 310);
      const dStatue = Math.hypot(anchorX - 115, anchorZ - 420);
      const dPatrika = Math.hypot(anchorX - 148, anchorZ - 685);
      const dWtp = Math.hypot(anchorX - 165, anchorZ - 835);
      const minCrowdDist = Math.min(
        dJal,
        dMaota,
        dAmer,
        dAmerGate,
        dHawa,
        dBazaar,
        dStatue,
        dPatrika,
        dWtp,
      );
      if (minCrowdDist < 58) {
        crowdIntensity = THREE.MathUtils.clamp((1 - minCrowdDist / 58) * 0.78, 0, 0.78);
      }
    }

    const inObservatory =
      anchorX >= JANTAR_MANTAR_BOUNDS.minX &&
      anchorX <= JANTAR_MANTAR_BOUNDS.maxX + 4 &&
      anchorZ > JANTAR_MANTAR_BOUNDS.minZ - 2 &&
      anchorZ <= JANTAR_MANTAR_BOUNDS.maxZ + 6;

    audioRef.current.update(
      dt,
      sim.activeVehicle,
      activeSpeed,
      tireSlipIntensity,
      crowdIntensity,
      inObservatory,
    );

    // 8. Camera Controller: Chase / Wide / First-Person / Walk-In Interior Smooth Framing
    const isDriving = sim.activeVehicle !== 'none';
    const maxVehicleSpeed =
      sim.activeVehicle === 'thar'
        ? 27.5
        : sim.activeVehicle === 'sportbike'
          ? 25.5
          : sim.activeVehicle === 'bullet'
            ? 23.5
            : sim.activeVehicle === 'bus'
              ? 18.5
              : sim.activeVehicle === 'auto'
                ? 16.5
                : 17.5;
    const speedRatio = isDriving ? Math.min(activeSpeed / maxVehicleSpeed, 1) : 0;

    if (cameraPreset === 'firstperson') {
      if (sim.activeVehicle === 'thar') {
        const eyeX = sim.tharX + Math.cos(sim.tharYaw) * 0.4 - Math.sin(sim.tharYaw) * 0.05;
        const eyeY = sim.tharY + 1.48;
        const eyeZ = sim.tharZ - Math.sin(sim.tharYaw) * 0.4 - Math.cos(sim.tharYaw) * 0.05;
        _camDesiredPos.set(eyeX, eyeY, eyeZ);
        _camDesiredLook.set(
          eyeX + Math.sin(sim.tharYaw) * 26,
          eyeY - 0.05 - sim.tharPitch * 8.5,
          eyeZ + Math.cos(sim.tharYaw) * 26,
        );
      } else if (sim.activeVehicle === 'bus') {
        const eyeX = sim.busX + Math.cos(sim.busYaw) * 0.62 + Math.sin(sim.busYaw) * 3.35;
        const eyeY = sim.busY + 2.08;
        const eyeZ = sim.busZ - Math.sin(sim.busYaw) * 0.62 + Math.cos(sim.busYaw) * 3.35;
        _camDesiredPos.set(eyeX, eyeY, eyeZ);
        _camDesiredLook.set(
          eyeX + Math.sin(sim.busYaw) * 28,
          eyeY - 0.08 - sim.busPitch * 8.5,
          eyeZ + Math.cos(sim.busYaw) * 28,
        );
      } else if (sim.activeVehicle === 'auto') {
        const eyeX = sim.autoX + Math.sin(sim.autoYaw) * 0.25;
        const eyeY = sim.autoY + 1.42;
        const eyeZ = sim.autoZ + Math.cos(sim.autoYaw) * 0.25;
        _camDesiredPos.set(eyeX, eyeY, eyeZ);
        _camDesiredLook.set(
          eyeX + Math.sin(sim.autoYaw) * 26,
          eyeY - 0.08 - sim.autoPitch * 8.5,
          eyeZ + Math.cos(sim.autoYaw) * 26,
        );
      } else if (
        sim.activeVehicle === 'sportbike' ||
        sim.activeVehicle === 'activa' ||
        sim.activeVehicle === 'bullet'
      ) {
        const isBike = sim.activeVehicle === 'sportbike';
        const isBullet = sim.activeVehicle === 'bullet';
        const vx = isBike ? sim.bikeX : isBullet ? sim.bulletX : sim.activaX;
        const vy = isBike ? sim.bikeY : isBullet ? sim.bulletY : sim.activaY;
        const vz = isBike ? sim.bikeZ : isBullet ? sim.bulletZ : sim.activaZ;
        const vyaw = isBike ? sim.bikeYaw : isBullet ? sim.bulletYaw : sim.activaYaw;
        const vpitch = isBike ? sim.bikePitch : isBullet ? sim.bulletPitch : sim.activaPitch;
        const eyeX = vx + Math.sin(vyaw) * 0.14;
        const eyeY = vy + (isBullet ? 1.56 : 1.54);
        const eyeZ = vz + Math.cos(vyaw) * 0.14;
        _camDesiredPos.set(eyeX, eyeY, eyeZ);
        _camDesiredLook.set(
          eyeX + Math.sin(vyaw) * 26,
          eyeY - 0.12 - vpitch * 8.5,
          eyeZ + Math.cos(vyaw) * 26,
        );
      } else {
        const eyeX = sim.playerX;
        const eyeY = sim.playerY + 1.62;
        const eyeZ = sim.playerZ;
        _camDesiredPos.set(eyeX, eyeY, eyeZ);
        _camDesiredLook.set(
          eyeX - Math.sin(sim.camYaw) * 18,
          eyeY - Math.sin(sim.camPitch) * 10,
          eyeZ - Math.cos(sim.camYaw) * 18,
        );
      }

      _camCurrentPos.copy(_camDesiredPos);
      _camCurrentLook.copy(_camDesiredLook);
      camera.position.copy(_camCurrentPos);
      camera.lookAt(_camCurrentLook);
    } else {
      const inInterior = sim.activeInterior !== null;
      const vehicleExtraDist =
        sim.activeVehicle === 'bus'
          ? 3.8
          : sim.activeVehicle === 'thar'
            ? 1.5
            : sim.activeVehicle === 'auto'
              ? 0.65
              : 0;
      const baseDist = inInterior
        ? 2.45
        : cameraPreset === 'wide'
          ? sim.camDistance * 1.48 + vehicleExtraDist
          : isDriving
            ? sim.camDistance + 0.8 + vehicleExtraDist + speedRatio * 2.2
            : sim.camDistance;

      const targetHeight = inInterior
        ? 1.32
        : sim.activeVehicle === 'bus'
          ? 2.65
          : sim.activeVehicle === 'thar'
            ? 1.72
            : sim.activeVehicle === 'auto'
              ? 1.58
              : isDriving
                ? 1.45
                : 1.52;
      const effectivePitch = inInterior ? Math.min(0.28, Math.max(-0.05, sim.camPitch)) : sim.camPitch;
      const horizDist = baseDist * Math.cos(effectivePitch);
      const vertDist =
        baseDist * Math.sin(effectivePitch) +
        (inInterior ? 0.34 : cameraPreset === 'wide' ? 1.65 : 0.78);

      _camDesiredPos.set(
        anchorX + Math.sin(sim.camYaw) * horizDist,
        Math.max(anchorY + 0.45, anchorY + targetHeight + vertDist),
        anchorZ + Math.cos(sim.camYaw) * horizDist,
      );
      _camDesiredLook.set(anchorX, anchorY + targetHeight, anchorZ);

      const posSmooth = 1 - Math.exp(-(inInterior ? 13.0 : isDriving ? 9.5 : 11.5) * dt);
      const lookSmooth = 1 - Math.exp(-(isDriving ? 13.5 : 15.0) * dt);
      _camCurrentPos.lerp(_camDesiredPos, posSmooth);
      _camCurrentLook.lerp(_camDesiredLook, lookSmooth);

      camera.position.copy(_camCurrentPos);
      camera.lookAt(_camCurrentLook);
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const baseFov = cameraPreset === 'firstperson' ? 62 : 54;
      const targetFov = baseFov + speedRatio * 12;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-6 * dt));
        camera.updateProjectionMatrix();
      }
    }

    // 9. Throttled HUD State Snapshot (~15Hz)
    hudTimerRef.current += dt;
    if (hudTimerRef.current >= 0.065) {
      hudTimerRef.current = 0;
      const nearby = findNearbyInteractable(
        sim.playerX,
        sim.playerZ,
        sim.activaX,
        sim.activaZ,
        sim.bikeX,
        sim.bikeZ,
        sim.tharX,
        sim.tharZ,
        sim.activeVehicle,
        sim.sprintActive,
        sim.activeCafeOrder,
        sim.activeInterior,
        sim.autoX,
        sim.autoZ,
        sim.bulletX,
        sim.bulletZ,
        sim.busX,
        sim.busZ,
      );
      const currentZone = getZoneAt(anchorX, anchorZ);

      let effectiveCustomNav = customNavTarget;
      if (effectiveCustomNav) {
        const customDist = Math.hypot(
          effectiveCustomNav.x - anchorX,
          effectiveCustomNav.z - anchorZ,
        );
        if (customDist <= 14) {
          audioRef.current.playDiscoveryChime();
          sim.discoveryToast = {
            title: `Arrived: ${effectiveCustomNav.name}`,
            subtitle: 'Custom pinned navigation destination reached',
          };
          sim.discoveryTimer = 3.8;
          effectiveCustomNav = null;
          onSetCustomNavTarget(null);
        }
      }

      const nextLandmark = effectiveCustomNav
        ? {
            id: currentZone,
            name: effectiveCustomNav.name,
            subtitle: 'Custom Pin Route',
            x: effectiveCustomNav.x,
            z: effectiveCustomNav.z,
            radius: 14,
            rewardInr: 0,
          }
        : (LANDMARKS.find((lm) => !sim.discoveredZones.has(lm.id)) ?? LANDMARKS[2]);

      const dx = nextLandmark.x - anchorX;
      const dz = nextLandmark.z - anchorZ;
      const nextDist = Math.round(Math.hypot(dx, dz));
      const targetYaw = Math.atan2(dx, dz);
      const relBearing = sim.playerYaw - targetYaw;

      const sprintCourse = sim.sprintCourseId ? SPRINT_COURSES[sim.sprintCourseId] : null;

      onHudUpdate({
        playerX: sim.playerX,
        playerY: sim.playerY,
        playerZ: sim.playerZ,
        playerYaw: sim.playerYaw,
        activaX: sim.activaX,
        activaY: sim.activaY,
        activaZ: sim.activaZ,
        activaYaw: sim.activaYaw,
        bikeX: sim.bikeX,
        bikeY: sim.bikeY,
        bikeZ: sim.bikeZ,
        bikeYaw: sim.bikeYaw,
        tharX: sim.tharX,
        tharY: sim.tharY,
        tharZ: sim.tharZ,
        tharYaw: sim.tharYaw,
        autoX: sim.autoX,
        autoY: sim.autoY,
        autoZ: sim.autoZ,
        autoYaw: sim.autoYaw,
        bulletX: sim.bulletX,
        bulletY: sim.bulletY,
        bulletZ: sim.bulletZ,
        bulletYaw: sim.bulletYaw,
        busX: sim.busX,
        busY: sim.busY,
        busZ: sim.busZ,
        busYaw: sim.busYaw,
        activeVehicle: sim.activeVehicle,
        speedKmh: Math.round(activeSpeed * 3.6),
        nearbyInteractable: nearby,
        actionMode: sim.actionMode,
        currentZone,
        currentZoneLabel: ZONE_LABELS[currentZone],
        discoveredZones: Array.from(sim.discoveredZones),
        nextRouteTarget: nextLandmark,
        nextRouteDistanceM: nextDist,
        nextRouteBearingRad: relBearing,
        customNavTarget: effectiveCustomNav,
        feedbackText: sim.feedbackText,
        discoveryToast: sim.discoveryToast,
        panipuriCount: sim.panipuriCount,
        chaiCount: sim.chaiCount,
        visitedShops: Array.from(sim.visitedShops),
        activeInterior: sim.activeInterior,
        activeCafeOrder: sim.activeCafeOrder ? { ...sim.activeCafeOrder } : null,
        headlightsOn: sim.headlightsOn,
        radioOn: sim.radioOn,
        sprintBoostSec: Math.ceil(sim.sprintBoostTimer),
        sprint: {
          active: sim.sprintActive,
          courseId: sim.sprintCourseId,
          courseName: sprintCourse?.name ?? '',
          elapsedSec: sim.sprintElapsed,
          distanceRemainingM: sprintDistRemaining,
          bestTimes: { ...sim.sprintBestTimes },
        },
      });
    }
  });

  return (
    <>
      <Atmosphere
        timeOfDay={timeOfDay}
        isSoftwareGl={isSoftwareGl}
        graphicsQuality={graphicsQuality}
      />
      <ManSagarLake timeOfDay={timeOfDay} isSoftwareGl={isSoftwareGl} />
      <AravalliMountains graphicsQuality={graphicsQuality} />
      <JalMahalPalace timeOfDay={timeOfDay} />
      <PromenadeAndRoad timeOfDay={timeOfDay} />
      <JalMahalGarage timeOfDay={timeOfDay} />
      <StreetCultureAndLife />
      <AmerFortAndMaota timeOfDay={timeOfDay} />
      {cityExpanded && (
        <>
          <CityPalace timeOfDay={timeOfDay} activeMonumentId={activeMonumentId} />
          <JantarMantar timeOfDay={timeOfDay} activeMonumentId={activeMonumentId} />
          <HawaMahal timeOfDay={timeOfDay} />
          <PinkCityDistrict timeOfDay={timeOfDay} signalPhase={signalPhase} />
          <JlnMargAndToranDwar timeOfDay={timeOfDay} />
          <PatrikaGateAndWTP timeOfDay={timeOfDay} />
          <UrbanCityBuildings timeOfDay={timeOfDay} />
          <NewJaipurLandmarks timeOfDay={timeOfDay} />
          <BusStopsSystem timeOfDay={timeOfDay} />
          <EnterableInteriors timeOfDay={timeOfDay} />
          <TrafficSystem
            simRef={simRef}
            signalPhaseRef={signalPhaseRef}
            onSignalPhaseChange={setSignalPhase}
            isPaused={isWorldFrozen}
          />
          <CityCrowdSystem
            signalPhaseRef={signalPhaseRef}
            timeOfDay={timeOfDay}
            isPaused={isWorldFrozen}
          />
        </>
      )}
      <HondaActiva simRef={simRef} timeOfDay={timeOfDay} />
      <RoyalEnfieldBullet simRef={simRef} timeOfDay={timeOfDay} />
      <SportsBike simRef={simRef} timeOfDay={timeOfDay} />
      <AutoRickshaw simRef={simRef} timeOfDay={timeOfDay} />
      <MahindraThar simRef={simRef} timeOfDay={timeOfDay} />
      <PlayerCityBus simRef={simRef} timeOfDay={timeOfDay} />
      <PlayerCharacter
        simRef={simRef}
        isFirstPerson={cameraPreset === 'firstperson'}
      />
    </>
  );
}
