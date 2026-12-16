import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { GameWorld } from './components/three/GameWorld';
import { FullMapModal } from './components/ui/FullMapModal';
import { GameHUD } from './components/ui/GameHUD';
import { MonumentInfoModal } from './components/ui/MonumentInfoModal';
import { PauseMenuModal } from './components/ui/PauseMenuModal';
import { PhotoGalleryModal } from './components/ui/PhotoGalleryModal';
import { PhotoViewfinderOverlay } from './components/ui/PhotoViewfinderOverlay';
import { StorefrontCheckoutModal } from './components/ui/StorefrontCheckoutModal';
import { TouchControlsOverlay } from './components/ui/TouchControlsOverlay';
import { TitleScreen } from './components/ui/TitleScreen';
import {
  createInitialTouchInput,
  useTouchDevice,
  type TouchInputState,
} from './hooks/useTouchDevice';
import type {
  CafePickupOrder,
  CameraPreset,
  CapturedPhoto,
  CartItem,
  CustomNavTarget,
  GamePhase,
  GraphicsQuality,
  HudSnapshot,
  InventoryEntry,
  MonumentExploreId,
  PhotoSpotId,
  ReceiptRecord,
  ShopId,
  TimeOfDay,
} from './types/game';
import { JaipurAudioEngine } from './world/audio';
import {
  CATALOG_ITEMS,
  getItemBoostSeconds,
  INITIAL_WALLET_INR,
  isDrinkCatalogItem,
  STORES,
} from './world/catalog';
import {
  ACTIVA_SPAWN,
  AUTO_SPAWN,
  BIKE_SPAWN,
  BULLET_SPAWN,
  BUS_SPAWN,
  INTERIOR_ZONES,
  LANDMARKS,
  PLAYER_SPAWN,
  THAR_SPAWN,
  ZONE_LABELS,
} from './world/colliders';

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

const INITIAL_HUD: HudSnapshot = {
  playerX: PLAYER_SPAWN.x,
  playerY: PLAYER_SPAWN.y,
  playerZ: PLAYER_SPAWN.z,
  playerYaw: Math.PI,
  activaX: ACTIVA_SPAWN.x,
  activaY: ACTIVA_SPAWN.y,
  activaZ: ACTIVA_SPAWN.z,
  activaYaw: ACTIVA_SPAWN.yaw,
  bikeX: BIKE_SPAWN.x,
  bikeY: BIKE_SPAWN.y,
  bikeZ: BIKE_SPAWN.z,
  bikeYaw: BIKE_SPAWN.yaw,
  tharX: THAR_SPAWN.x,
  tharY: THAR_SPAWN.y,
  tharZ: THAR_SPAWN.z,
  tharYaw: THAR_SPAWN.yaw,
  autoX: AUTO_SPAWN.x,
  autoY: AUTO_SPAWN.y,
  autoZ: AUTO_SPAWN.z,
  autoYaw: AUTO_SPAWN.yaw,
  bulletX: BULLET_SPAWN.x,
  bulletY: BULLET_SPAWN.y,
  bulletZ: BULLET_SPAWN.z,
  bulletYaw: BULLET_SPAWN.yaw,
  busX: BUS_SPAWN.x,
  busY: BUS_SPAWN.y,
  busZ: BUS_SPAWN.z,
  busYaw: BUS_SPAWN.yaw,
  activeVehicle: 'none',
  speedKmh: 0,
  nearbyInteractable: null,
  actionMode: 'idle',
  currentZone: 'jal_mahal',
  currentZoneLabel: ZONE_LABELS.jal_mahal,
  discoveredZones: ['jal_mahal'],
  nextRouteTarget: LANDMARKS[1],
  nextRouteDistanceM: 220,
  nextRouteBearingRad: 0,
  customNavTarget: null,
  feedbackText: null,
  discoveryToast: null,
  panipuriCount: 0,
  chaiCount: 0,
  visitedShops: [],
  activeInterior: null,
  activeCafeOrder: null,
  headlightsOn: false,
  radioOn: false,
  sprintBoostSec: 0,
  sprint: {
    active: false,
    courseId: null,
    courseName: '',
    elapsedSec: 0,
    distanceRemainingM: 0,
    bestTimes: {},
  },
};

export default function App() {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const isTouchDevice = useTouchDevice();
  const audioRef = useRef<JaipurAudioEngine>(new JaipurAudioEngine());
  const touchInputRef = useRef<TouchInputState>(createInitialTouchInput());
  const triggerActionRef = useRef<
    ((action: 'interact' | 'horn' | 'lights' | 'radio' | 'zoom_in' | 'zoom_out') => void) | null
  >(null);
  const pointerLockRequestRef = useRef<(() => void) | null>(null);
  const capturePhotoRef = useRef<(() => void) | null>(null);
  const exitPhotoModeRef = useRef<(() => void) | null>(null);
  const grantBoostRef = useRef<((seconds: number) => void) | null>(null);
  const createCafeOrderRef = useRef<((order: CafePickupOrder) => void) | null>(null);
  const exitMonumentRef = useRef<((complex: 'jantar_mantar' | 'city_palace') => void) | null>(null);

  const [gamePhase, setGamePhase] = useState<GamePhase>('title');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('daylight');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('chase');
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('high');
  const [isMuted, setIsMuted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isPhotoMode, setIsPhotoMode] = useState(false);
  const [photoSpot, setPhotoSpot] = useState<PhotoSpotId>('hawa');
  const [showGallery, setShowGallery] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [customNavTarget, setCustomNavTarget] = useState<CustomNavTarget | null>(null);
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [contextLost, setContextLost] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  // Commerce, Wallet, Inventory, Ornaments & Receipts State
  const [walletBalance, setWalletBalance] = useState<number>(INITIAL_WALLET_INR);
  const [activeShopId, setActiveShopId] = useState<ShopId | null>(null);
  const [activeMonumentId, setActiveMonumentId] = useState<MonumentExploreId | null>(null);
  const [inventory, setInventory] = useState<InventoryEntry[]>([]);
  const [receipts, setReceipts] = useState<ReceiptRecord[]>([]);
  const [unlockedOrnaments, setUnlockedOrnaments] = useState<string[]>([]);

  const cleanupContextRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const engine = audioRef.current;
    return () => {
      engine.dispose();
      cleanupContextRef.current?.();
    };
  }, []);

  const handleStart = useCallback(() => {
    audioRef.current.init();
    setGamePhase('playing');
  }, []);

  const handleToggleCamera = useCallback(() => {
    setCameraPreset((prev) =>
      prev === 'chase' ? 'wide' : prev === 'wide' ? 'firstperson' : 'chase',
    );
  }, []);

  const handleCycleGraphicsQuality = useCallback(() => {
    setGraphicsQuality((prev) =>
      prev === 'balanced' ? 'high' : prev === 'high' ? 'max' : 'balanced',
    );
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      audioRef.current.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleHelp = useCallback(() => {
    setShowHelp((prev) => !prev);
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const handleToggleGallery = useCallback(() => {
    setShowGallery((prev) => !prev);
  }, []);

  const handleToggleMap = useCallback(() => {
    setIsMapOpen((prev) => !prev);
  }, []);

  const handleTogglePointerLock = useCallback(() => {
    pointerLockRequestRef.current?.();
  }, []);

  const handlePhotoCaptured = useCallback((photo: CapturedPhoto) => {
    setCapturedPhotos((prev) => [photo, ...prev]);
  }, []);

  const handleDeletePhoto = useCallback((id: string) => {
    setCapturedPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleCreditWallet = useCallback((amountInr: number) => {
    if (amountInr > 0) {
      setWalletBalance((prev) => prev + amountInr);
    }
  }, []);

  const handleCompletePurchase = useCallback(
    (
      storeId: ShopId,
      cart: CartItem[],
      method: 'UPI' | 'CARD',
      paymentDetail: string,
    ): ReceiptRecord => {
      const store = STORES[storeId];
      const totalInr = cart.reduce((acc, c) => acc + c.item.priceInr * c.quantity, 0);

      setWalletBalance((prev) => Math.max(0, prev - totalInr));
      audioRef.current.init();
      audioRef.current.playPaymentSuccess();

      // Update Explorer Bag inventory
      setInventory((prev) => {
        const next = prev.map((e) => ({ ...e }));
        for (const c of cart) {
          const existing = next.find((e) => e.item.id === c.item.id);
          if (existing) {
            existing.quantity += c.quantity;
          } else {
            next.push({ item: c.item, quantity: c.quantity });
          }
        }
        return next;
      });

      // Unlock any vehicle dashboard ornaments from handicrafts
      const newlyUnlocked = cart
        .map((c) => c.item.ornamentId)
        .filter((o): o is NonNullable<typeof o> => Boolean(o));
      if (newlyUnlocked.length > 0) {
        setUnlockedOrnaments((prev) => Array.from(new Set([...prev, ...newlyUnlocked])));
      }

      const receipt: ReceiptRecord = {
        receiptId: `JPV-${Math.floor(100000 + Math.random() * 900000)}`,
        storeId,
        storeName: store.name,
        paymentMethod: method,
        paymentDetail,
        totalInr,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        items: cart.map((c) => ({
          itemId: c.item.id,
          name: c.item.name,
          quantity: c.quantity,
          unitPriceInr: c.item.priceInr,
          totalInr: c.item.priceInr * c.quantity,
        })),
      };

      setReceipts((prev) => [receipt, ...prev]);

      // Queue counter pickup & indoor table dine-in order for any venue with dine-in tables
      const zoneSpec = INTERIOR_ZONES.find((z) => z.id === storeId);
      if (zoneSpec?.tableX !== undefined) {
        const consumableLines = cart.filter((c) => c.item.consumable);
        if (consumableLines.length > 0) {
          const totalBoostSec = Math.min(
            90,
            consumableLines.reduce(
              (acc, c) => acc + getItemBoostSeconds(c.item.id) * c.quantity,
              0,
            ),
          );
          const drinkOnly = consumableLines.every((c) => isDrinkCatalogItem(c.item.id));
          createCafeOrderRef.current?.({
            orderId: receipt.receiptId,
            storeId,
            storeName: store.name,
            items: consumableLines.map((c) => ({
              itemId: c.item.id,
              name: c.item.name,
              quantity: c.quantity,
            })),
            totalBoostSec,
            drinkOnly,
            stage: 'ready_at_counter',
          });
        }
      }

      return receipt;
    },
    [],
  );

  const handleConsumeItem = useCallback((itemId: string) => {
    const item = CATALOG_ITEMS[itemId];
    if (!item || !item.consumable) return;

    let consumed = false;
    setInventory((prev) => {
      const next: InventoryEntry[] = [];
      for (const entry of prev) {
        if (entry.item.id === itemId && entry.quantity > 0 && !consumed) {
          consumed = true;
          if (entry.quantity > 1) {
            next.push({ ...entry, quantity: entry.quantity - 1 });
          }
        } else {
          next.push(entry);
        }
      }
      return next;
    });

    const boostSec = getItemBoostSeconds(itemId);
    audioRef.current.init();
    audioRef.current.playChaiSip();
    grantBoostRef.current?.(boostSec);
  }, []);

  return (
    <div className="relative h-screen h-dvh w-screen overflow-hidden bg-[#0e2238]">
      {/* Isolated full-viewport WebGL Canvas container */}
      <div className="absolute inset-0">
        <Canvas
          shadows={!isSoftwareGl}
          dpr={
            isSoftwareGl
              ? 1
              : graphicsQuality === 'max'
                ? [1, isTouchDevice ? 1.5 : 2]
                : graphicsQuality === 'high'
                  ? [1, 1.5]
                  : [1, 1.15]
          }
          camera={{ fov: 54, near: 0.65, far: 1250, position: [0, 10, 20] }}
          onCreated={({ gl }) => {
            cleanupContextRef.current?.();
            const canvas = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', onLost);
            canvas.addEventListener('webglcontextrestored', onRestored);
            cleanupContextRef.current = () => {
              canvas.removeEventListener('webglcontextlost', onLost);
              canvas.removeEventListener('webglcontextrestored', onRestored);
            };
          }}
          gl={{
            antialias: !isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <GameWorld
            gamePhase={gamePhase}
            timeOfDay={timeOfDay}
            cameraPreset={cameraPreset}
            graphicsQuality={graphicsQuality}
            isPaused={isPaused}
            isShopOpen={activeShopId !== null}
            isMapOpen={isMapOpen}
            activeMonumentId={activeMonumentId}
            isSoftwareGl={isSoftwareGl}
            audioRef={audioRef}
            unlockedOrnaments={unlockedOrnaments}
            customNavTarget={customNavTarget}
            grantBoostRef={grantBoostRef}
            createCafeOrderRef={createCafeOrderRef}
            exitMonumentRef={exitMonumentRef}
            onHudUpdate={setHud}
            onSetCustomNavTarget={setCustomNavTarget}
            onOpenShop={setActiveShopId}
            onOpenMonument={setActiveMonumentId}
            onCreditWallet={handleCreditWallet}
            onToggleCamera={handleToggleCamera}
            onToggleMute={handleToggleMute}
            onToggleHelp={handleToggleHelp}
            onToggleGallery={handleToggleGallery}
            onTogglePause={handleTogglePause}
            onToggleMap={handleToggleMap}
            onPointerLockChange={setIsPointerLocked}
            onPhotoModeChange={setIsPhotoMode}
            onPhotoSpotChange={setPhotoSpot}
            onPhotoCaptured={handlePhotoCaptured}
            pointerLockRequestRef={pointerLockRequestRef}
            capturePhotoRef={capturePhotoRef}
            exitPhotoModeRef={exitPhotoModeRef}
            touchInputRef={touchInputRef}
            triggerActionRef={triggerActionRef}
          />
        </Canvas>
      </div>

      {/* Game Shell Overlays */}
      {gamePhase === 'title' ? (
        <TitleScreen onStart={handleStart} isTouchDevice={isTouchDevice} />
      ) : isPhotoMode ? (
        <PhotoViewfinderOverlay
          photoSpot={photoSpot}
          timeOfDay={timeOfDay}
          photoCount={capturedPhotos.length}
          isTouchDevice={isTouchDevice}
          onCapture={() => capturePhotoRef.current?.()}
          onExit={() => exitPhotoModeRef.current?.()}
          onOpenGallery={() => setShowGallery(true)}
          onZoomIn={() => triggerActionRef.current?.('zoom_in')}
          onZoomOut={() => triggerActionRef.current?.('zoom_out')}
        />
      ) : (
        <>
          <GameHUD
            hud={hud}
            walletBalance={walletBalance}
            timeOfDay={timeOfDay}
            cameraPreset={cameraPreset}
            graphicsQuality={graphicsQuality}
            isMuted={isMuted}
            showHelp={showHelp}
            isPointerLocked={isPointerLocked}
            photoCount={capturedPhotos.length}
            isTouchDevice={isTouchDevice}
            onInteract={() => triggerActionRef.current?.('interact')}
            onExitMonument={(complex) => exitMonumentRef.current?.(complex)}
            onChangeTimeOfDay={setTimeOfDay}
            onCycleGraphicsQuality={handleCycleGraphicsQuality}
            onToggleCamera={handleToggleCamera}
            onToggleMute={handleToggleMute}
            onToggleHelp={handleToggleHelp}
            onTogglePause={handleTogglePause}
            onTogglePointerLock={handleTogglePointerLock}
            onOpenGallery={() => setShowGallery(true)}
            onOpenMap={() => setIsMapOpen(true)}
            onClearCustomNav={() => setCustomNavTarget(null)}
          />
          {isTouchDevice &&
            !isPaused &&
            !activeShopId &&
            !activeMonumentId &&
            !isMapOpen &&
            !showGallery && (
            <TouchControlsOverlay
              hud={hud}
              touchInputRef={touchInputRef}
              onInteract={() => triggerActionRef.current?.('interact')}
              onHorn={() => triggerActionRef.current?.('horn')}
              onToggleLights={() => triggerActionRef.current?.('lights')}
              onToggleRadio={() => triggerActionRef.current?.('radio')}
            />
          )}
        </>
      )}

      {gamePhase === 'playing' && isMapOpen && !isPhotoMode && !activeShopId && !isPaused && (
        <FullMapModal
          hud={hud}
          customNavTarget={customNavTarget}
          onStartNavigation={(target) => setCustomNavTarget(target)}
          onClearNavigation={() => setCustomNavTarget(null)}
          onClose={() => setIsMapOpen(false)}
        />
      )}

      {gamePhase === 'playing' && activeShopId && !isPhotoMode && (
        <StorefrontCheckoutModal
          shopId={activeShopId}
          walletBalance={walletBalance}
          onCompletePurchase={handleCompletePurchase}
          onConsumeItem={handleConsumeItem}
          onClose={() => setActiveShopId(null)}
        />
      )}

      {gamePhase === 'playing' &&
        activeMonumentId &&
        !isPhotoMode &&
        !activeShopId &&
        !isPaused &&
        !isMapOpen && (
          <MonumentInfoModal
            monumentId={activeMonumentId}
            timeOfDay={timeOfDay}
            onSelectMonument={setActiveMonumentId}
            onClose={() => setActiveMonumentId(null)}
          />
        )}

      {gamePhase === 'playing' && isPaused && !isPhotoMode && !activeShopId && (
        <PauseMenuModal
          walletBalance={walletBalance}
          inventory={inventory}
          receipts={receipts}
          unlockedOrnaments={unlockedOrnaments}
          timeOfDay={timeOfDay}
          cameraPreset={cameraPreset}
          graphicsQuality={graphicsQuality}
          isMuted={isMuted}
          onConsumeItem={handleConsumeItem}
          onResume={() => setIsPaused(false)}
          onChangeTimeOfDay={setTimeOfDay}
          onSelectCamera={setCameraPreset}
          onChangeGraphicsQuality={setGraphicsQuality}
          onToggleMute={handleToggleMute}
        />
      )}

      {showGallery && (
        <PhotoGalleryModal
          photos={capturedPhotos}
          onDelete={handleDeletePhoto}
          onClose={() => setShowGallery(false)}
        />
      )}

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e2238]/95 p-6 text-center">
          <div className="max-w-sm rounded-md border border-[#f2b866]/45 bg-[#171210] p-6 shadow-2xl">
            <h2 className="text-sm font-bold tracking-[0.16em] text-[#f2b866] uppercase">
              Graphics Context Paused
            </h2>
            <p className="mt-2 text-xs text-[#faf6f0]/80">
              Restoring the 3D Jaipur world renderer. If it does not resume automatically, reload the
              page.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
