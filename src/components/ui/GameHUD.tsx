import {
  Camera,
  ChevronDown,
  ChevronUp,
  Flag,
  Images,
  Lightbulb,
  Map as MapIcon,
  MapPin,
  Moon,
  MousePointerClick,
  Navigation,
  Pause,
  Radio,
  SlidersHorizontal,
  Sparkles,
  Store,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import type {
  CameraPreset,
  GraphicsQuality,
  HudSnapshot,
  InteractableId,
  MonumentExploreId,
  TimeOfDay,
} from '../../types/game';
import { STORES } from '../../world/catalog';
import { LANDMARKS } from '../../world/colliders';
import { MONUMENT_ENTRIES } from '../../world/monuments';
import { MiniMap } from './MiniMap';

interface GameHUDProps {
  hud: HudSnapshot;
  walletBalance: number;
  timeOfDay: TimeOfDay;
  cameraPreset: CameraPreset;
  graphicsQuality: GraphicsQuality;
  isMuted: boolean;
  showHelp: boolean;
  isPointerLocked: boolean;
  photoCount: number;
  isTouchDevice?: boolean;
  onInteract?: () => void;
  onExitMonument?: (complex: 'jantar_mantar' | 'city_palace') => void;
  onChangeTimeOfDay: (t: TimeOfDay) => void;
  onCycleGraphicsQuality: () => void;
  onToggleCamera: () => void;
  onToggleMute: () => void;
  onToggleHelp: () => void;
  onTogglePause: () => void;
  onTogglePointerLock: () => void;
  onOpenGallery: () => void;
  onOpenMap: () => void;
  onClearCustomNav: () => void;
}

const INTERACT_LABELS: Record<InteractableId, string> = {
  activa: 'Ride Honda Activa',
  sportbike: 'Ride Stealth Sports Bike',
  thar: 'Drive Mahindra Thar 4x4',
  auto: 'Drive Bajaj Auto-Rickshaw',
  bullet: 'Ride Royal Enfield Bullet',
  bus: 'Drive JCTSL City Bus (09A)',
  panipuri: 'Eat Pani Puri (+15s Boost)',
  chai: 'Drink Masala Chai (+20s Boost)',
  hawa_photo: 'Hawa Mahal Viewfinder',
  patrika_photo: 'Patrika Gate Viewfinder',
  amer_photo: 'Amer Fort Viewfinder',
  maota_photo: 'Maota Lake Viewfinder',
  statue_photo: 'Statue Circle Viewfinder',
  raj_mandir_photo: 'Raj Mandir Viewfinder',
  gt_wtp_photo: 'GT–WTP Plaza Viewfinder',
  cafe_wtp: 'Order at Roastery Coffee Co.',
  cafe_gt: 'Order at GT Central Bistro',
  cafe_jln: 'Order at Jaipur Brew & Bites',
  shop_johari: 'Shop Johari Jewels & Blue Pottery',
  shop_bapu: 'Shop Bapu Mojari & Bandhej',
  shop_lassiwala: 'Order at MI Road Lassiwala',
  cafe_jal_mahal: 'Order at Jal Mahal Chai & Kulfi',
  shop_amer_fort: 'Shop Amer Fort Emporium',
  cafe_hawa: 'Order at Hawa Windview Cafe',
  shop_tripolia: 'Shop Tripolia Brassware & Spice',
  shop_raj_mandir: 'Order at Panch Batti Kachori',
  cafe_statue: 'Order at Statue Circle Coffee',
  shop_patrika: 'Shop Patrika Artisans Studio',
  cafe_pickup: 'Pick Up Order Tray at Counter',
  cafe_table: 'Sit at Cafe Table & Eat Order',
  sprint_amer: 'Start Aravalli Ascent Sprint (₹1,200)',
  sprint_jln: 'Start JLN Boulevard Dash (₹950)',
  jm_samrat: 'Explore Samrat Yantra',
  jm_jai_prakash: 'Explore Jai Prakash Yantra',
  jm_ram: 'Explore Ram Yantra',
  jm_digamsa: 'Explore Digamsa Yantra',
  jm_rashivalaya: 'Explore Rashivalaya Yantra',
  jm_chakra: 'Explore Chakra Yantra',
  jm_narivalaya: 'Explore Narivalaya Yantra',
  jm_laghu_samrat: 'Explore Laghu Samrat Yantra',
  jm_dhruva: 'Explore Dhruva Darshak Pattika',
  jm_yantra_raj: 'Explore Yantra Raj & Bhitti',
  cp_mubarak_mahal: 'Explore Mubarak Mahal',
  cp_chandra_mahal: 'Explore Chandra Mahal',
  cp_peacock_gate: 'Explore Peacock Gate (Mor Gate)',
  cp_pritam_niwas: 'Explore Pritam Niwas Chowk',
  cp_clock_tower: 'Explore Sawai Man Singh II Clock Tower',
};

const CAMERA_LABELS: Record<CameraPreset, string> = {
  chase: 'Chase',
  wide: 'Wide',
  firstperson: '1st Person',
};

const GRAPHICS_LABELS: Record<GraphicsQuality, string> = {
  balanced: 'Balanced',
  high: 'High',
  max: 'Max Ultra',
};

export function GameHUD({
  hud,
  walletBalance,
  timeOfDay,
  cameraPreset,
  graphicsQuality,
  isMuted,
  showHelp,
  isPointerLocked,
  photoCount,
  isTouchDevice = false,
  onInteract,
  onExitMonument,
  onChangeTimeOfDay,
  onCycleGraphicsQuality,
  onToggleCamera,
  onToggleMute,
  onToggleHelp,
  onTogglePause,
  onTogglePointerLock,
  onOpenGallery,
  onOpenMap,
  onClearCustomNav,
}: GameHUDProps) {
  const gpsArrowDeg = (hud.nextRouteBearingRad * 180) / Math.PI;

  const isBusyAction =
    hud.actionMode === 'mounting' ||
    hud.actionMode === 'dismounting' ||
    hud.actionMode === 'entering_car' ||
    hud.actionMode === 'exiting_car' ||
    hud.actionMode === 'eating' ||
    hud.actionMode === 'drinking' ||
    hud.actionMode === 'inspecting' ||
    hud.actionMode === 'pickup_order' ||
    hud.actionMode === 'sit_eat';

  let promptLabel: string | null = null;
  if (!isBusyAction) {
    if (hud.activeVehicle === 'thar') {
      promptLabel = 'Exit Mahindra Thar';
    } else if (hud.activeVehicle === 'auto') {
      promptLabel = 'Exit Auto-Rickshaw';
    } else if (hud.activeVehicle === 'bus') {
      promptLabel = 'Exit JCTSL City Bus';
    } else if (hud.activeVehicle === 'bullet') {
      promptLabel = 'Park Royal Enfield Bullet';
    } else if (hud.activeVehicle === 'activa') {
      promptLabel = 'Get Off Honda Activa';
    } else if (hud.activeVehicle === 'sportbike') {
      promptLabel = 'Get Off Sports Bike';
    } else if (hud.nearbyInteractable === 'cafe_pickup') {
      promptLabel = `Pick Up ${hud.activeCafeOrder?.storeName ?? 'Cafe'} Order Tray`;
    } else if (hud.nearbyInteractable === 'cafe_table') {
      promptLabel = `Sit at Table & Enjoy ${hud.activeCafeOrder?.storeName ?? 'Cafe'} Order`;
    } else if (hud.nearbyInteractable && hud.nearbyInteractable in MONUMENT_ENTRIES) {
      const mEntry = MONUMENT_ENTRIES[hud.nearbyInteractable as MonumentExploreId];
      promptLabel = isTouchDevice ? `Explore · ${mEntry.name}` : `Press E to Explore · ${mEntry.name}`;
    } else if (hud.nearbyInteractable) {
      promptLabel = INTERACT_LABELS[hud.nearbyInteractable];
    }
  }

  const isThar = hud.activeVehicle === 'thar';
  const isSportBike = hud.activeVehicle === 'sportbike';
  const isAuto = hud.activeVehicle === 'auto';
  const isBullet = hud.activeVehicle === 'bullet';
  const isBus = hud.activeVehicle === 'bus';
  const vehicleLabel = isThar
    ? 'Mahindra Thar 4x4'
    : isSportBike
      ? 'Stealth Sports Bike'
      : isBullet
        ? 'Royal Enfield Bullet'
        : isAuto
          ? 'Bajaj Auto-Rickshaw'
          : isBus
            ? 'JCTSL City Bus'
            : 'Honda Activa';
  const maxKmh = isThar ? 99 : isSportBike ? 92 : isBullet ? 85 : isBus ? 67 : isAuto ? 59 : 63;
  const vehicleBadge = isThar ? '4x4' : isBullet ? '350cc' : isBus ? '09A' : isAuto ? 'RE' : null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Absolutely Positioned Real-Time MiniMap within GameHUD */}
      <MiniMap hud={hud} onOpenFullMap={onOpenMap} />

      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        {/* Top-Left Brand + Wallet + Live Location + GPS + Atmosphere */}
        <div className="pointer-events-auto flex flex-col gap-1.5 sm:gap-2 max-w-[calc(100vw-140px)] sm:max-w-none">
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 rounded-md border border-[#f2b866]/30 bg-[#141110]/90 px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-lg">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <svg
                width="24"
                height="24"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="hidden sm:block shrink-0"
              >
                <path
                  d="M20 4L22.5 8.5C27 10 30 13.5 30 18H10C10 13.5 13 10 17.5 8.5L20 4Z"
                  fill="#F2B866"
                />
                <rect x="8" y="18" width="24" height="3" rx="1" fill="#E07A5F" />
                <path
                  d="M12 21V31M20 21V31M28 21V31M9 31H31"
                  stroke="#FAF6F0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <div className="min-w-0">
                <div className="truncate text-[10px] sm:text-xs font-bold tracking-[0.14em] sm:tracking-[0.22em] text-[#f2b866]">
                  JAIPURVERSE 4.0
                </div>
                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-[#faf6f0]/90">
                  <MapPin className="h-3 w-3 shrink-0 text-[#e07a5f]" />
                  <span className="truncate">{hud.currentZoneLabel}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 rounded border border-[#f2b866]/40 bg-[#231a15] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs shrink-0">
              <Wallet className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#f2b866]" />
              <span className="font-mono font-bold tabular-nums text-[#faf6f0]">
                ₹{walletBalance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Interior Occupancy Badge or Active Perks */}
          {(hud.activeInterior ||
            hud.activeCafeOrder ||
            hud.sprintBoostSec > 0 ||
            hud.radioOn ||
            hud.headlightsOn) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {hud.activeInterior && (
                <div className="flex items-center gap-1 rounded border border-[#f2b866]/55 bg-[#241914] px-2.5 py-1 text-[10px] font-semibold text-[#f2b866]">
                  <Store className="h-3 w-3" />
                  <span>Inside: {STORES[hud.activeInterior].name}</span>
                </div>
              )}
              {hud.activeCafeOrder && (
                <div
                  className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[10px] font-semibold ${
                    hud.activeCafeOrder.stage === 'holding_tray'
                      ? 'border-emerald-400/60 bg-emerald-950/90 text-emerald-200'
                      : 'border-amber-400/60 bg-amber-950/90 text-amber-200'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>
                    {hud.activeCafeOrder.stage === 'holding_tray'
                      ? isTouchDevice
                        ? 'Carrying Tray: Tap Table to Sit'
                        : 'Carrying Tray: Sit at Table (E)'
                      : isTouchDevice
                        ? 'Counter Ready: Tap at Counter'
                        : 'Counter Ready: Press E to Pick Up'}
                  </span>
                </div>
              )}
              {hud.sprintBoostSec > 0 && (
                <div className="flex items-center gap-1 rounded border border-[#38bdf8]/45 bg-[#0c4a6e]/90 px-2 py-1 text-[10px] font-semibold tabular-nums text-[#e0f2fe]">
                  <Zap className="h-3 w-3 text-[#38bdf8]" />
                  <span>Boost {hud.sprintBoostSec}s</span>
                </div>
              )}
              {hud.radioOn && (
                <div className="flex items-center gap-1 rounded border border-[#f2b866]/35 bg-[#141110]/90 px-2 py-1 text-[10px] font-medium text-[#f2b866]">
                  <Radio className="h-3 w-3" />
                  <span>Maand Lo-Fi</span>
                </div>
              )}
              {hud.headlightsOn && hud.activeVehicle !== 'none' && (
                <div className="flex items-center gap-1 rounded border border-amber-300/35 bg-[#141110]/90 px-2 py-1 text-[10px] font-medium text-amber-200">
                  <Lightbulb className="h-3 w-3" />
                  <span>Lights ON</span>
                </div>
              )}
            </div>
          )}

          {/* Active Monument Complex Banner + Clear Exit Navigation */}
          {(hud.currentZone === 'jantar_mantar' || hud.currentZone === 'city_palace') && (
            <div className="flex items-center justify-between gap-2.5 rounded-md border border-[#f2b866]/55 bg-[#1b1411]/95 px-3 py-1.5 shadow-lg">
              <div className="min-w-0">
                <div className="truncate text-[10px] sm:text-[11px] font-bold tracking-[0.14em] text-[#f2b866] uppercase">
                  {hud.currentZone === 'jantar_mantar'
                    ? 'JANTAR MANTAR – THE SCIENCE OF THE STARS'
                    : 'CITY PALACE – ROYAL HERITAGE OF JAIPUR'}
                </div>
                <div className="truncate text-[10px] text-[#faf6f0]/75">
                  Approach golden medallions to inspect instruments &amp; architecture
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onExitMonument?.(
                    hud.currentZone === 'jantar_mantar' ? 'jantar_mantar' : 'city_palace',
                  )
                }
                className="shrink-0 rounded border border-[#f2b866]/50 bg-[#d96b43] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#fffaf2] hover:bg-[#e07a5f] cursor-pointer"
              >
                Exit to Street
              </button>
            </div>
          )}

          {/* Active Optional Sprint Challenge Banner */}
          {hud.sprint.active && (
            <div className="flex items-center justify-between gap-3 rounded-md border border-[#38bdf8]/60 bg-[#0b273a]/95 px-3 py-1.5 shadow-lg">
              <div className="flex items-center gap-2">
                <Flag className="h-3.5 w-3.5 text-[#38bdf8]" />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#38bdf8]">
                    {hud.sprint.courseName}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-[#faf6f0]">
                    {hud.sprint.elapsedSec.toFixed(1)}s · {hud.sprint.distanceRemainingM}m left
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Signature Jaipur Route GPS Navigation Bar (or Custom Pinned Destination) */}
          {hud.nextRouteTarget && (
            <div
              className={`flex items-center justify-between gap-3 rounded-md border px-3 py-1.5 shadow-md ${
                hud.customNavTarget
                  ? 'border-[#fb923c]/55 bg-[#1b130f]/95'
                  : 'border-[#f2b866]/25 bg-[#141110]/90'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border ${
                    hud.customNavTarget
                      ? 'border-[#fb923c]/60 bg-[#2e1b12] text-[#fb923c]'
                      : 'border-[#f2b866]/35 bg-[#271c17] text-[#f2b866]'
                  }`}
                  style={{ transform: `rotate(${gpsArrowDeg}deg)` }}
                >
                  <Navigation className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.14em] text-[#f2b866]/80">
                    {hud.customNavTarget
                      ? 'Pinned Navigation'
                      : `Next Stop · ${hud.discoveredZones.length}/${LANDMARKS.length} Discovered`}
                  </div>
                  <div className="truncate text-[11px] font-semibold text-[#faf6f0]">
                    {hud.nextRouteTarget.name}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="font-mono text-xs font-bold text-[#38bdf8] tabular-nums">
                  {hud.nextRouteDistanceM}m
                </div>
                {hud.customNavTarget && (
                  <button
                    type="button"
                    onClick={onClearCustomNav}
                    title="Clear Custom Route Pin"
                    className="flex h-5 w-5 items-center justify-center rounded border border-white/15 bg-[#261c17] text-[#faf6f0]/75 hover:text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Daylight / Sunset / Twilight Toggle */}
          <div className="inline-flex w-fit rounded-md border border-[#f2b866]/25 bg-[#141110]/90 p-0.5 sm:p-1 shadow-md touch-manipulation">
            {(
              [
                { id: 'daylight', label: 'Day', Icon: Sun },
                { id: 'sunset', label: 'Sunset', Icon: Sunset },
                { id: 'twilight', label: 'Twilight', Icon: Moon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = timeOfDay === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeTimeOfDay(id)}
                  className={`flex items-center gap-1 sm:gap-1.5 rounded px-2 py-1 sm:px-2.5 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#d96b43] text-[#fffaf2]'
                      : 'text-[#faf6f0]/75 hover:text-[#faf6f0]'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top-Center Discovery Banner */}
        {hud.discoveryToast && (
          <div className="fixed top-28 left-1/2 -translate-x-1/2 sm:static sm:translate-x-0 z-20 flex max-w-[90vw] sm:max-w-none items-center gap-2.5 rounded-md border border-[#f2b866] bg-[#1a1310]/95 px-3.5 py-2 sm:px-4 shadow-2xl">
            <Sparkles className="h-4 w-4 text-[#f2b866] shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-xs font-bold tracking-wide text-[#f2b866]">
                {hud.discoveryToast.title}
              </div>
              <div className="truncate text-[11px] text-[#faf6f0]/85">
                {hud.discoveryToast.subtitle}
              </div>
            </div>
          </div>
        )}

        {/* Top-Right Quick Toggles positioned cleanly below the absolute MiniMap */}
        <div className="pointer-events-auto flex flex-wrap sm:flex-nowrap items-center justify-end gap-1 sm:gap-1.5 max-w-[144px] sm:max-w-none pt-[114px] sm:pt-[174px] touch-manipulation">
          <button
            type="button"
            onClick={onOpenMap}
            title="Interactive Jaipur Map & Pin Route (M)"
            className="flex h-8 sm:h-auto items-center gap-1 rounded-md border border-[#f2b866]/35 bg-[#141110]/90 px-2 sm:px-2.5 py-1.5 text-[11px] font-medium text-[#faf6f0]/90 hover:text-[#f2b866] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MapIcon className="h-3.5 w-3.5 text-[#f2b866]" />
            <span className="hidden sm:inline">Map (M)</span>
          </button>

          <button
            type="button"
            onClick={onOpenGallery}
            title="Photo Gallery (G)"
            className="flex h-8 sm:h-auto items-center gap-1 rounded-md border border-[#f2b866]/25 bg-[#141110]/90 px-2 sm:px-2.5 py-1.5 text-[11px] font-medium text-[#faf6f0]/90 hover:text-[#f2b866] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Images className="h-3.5 w-3.5 text-[#f2b866]" />
            <span className="hidden sm:inline">Photos ({photoCount})</span>
          </button>

          {!isTouchDevice && (
            <button
              type="button"
              onClick={onTogglePointerLock}
              title="Toggle Mouse Free-Look (Tab)"
              className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isPointerLocked
                  ? 'border-[#38bdf8]/60 bg-[#0c4a6e]/90 text-[#e0f2fe]'
                  : 'border-[#f2b866]/25 bg-[#141110]/90 text-[#faf6f0]/85 hover:text-[#faf6f0]'
              }`}
            >
              <MousePointerClick className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isPointerLocked ? 'Locked' : 'Look (Tab)'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCycleGraphicsQuality}
            title="Cycle Graphics Quality (Balanced / High / Max Ultra)"
            className={`flex h-8 sm:h-auto items-center gap-1 rounded-md border px-2 sm:px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              graphicsQuality === 'max'
                ? 'border-[#38bdf8]/60 bg-[#0c4a6e]/90 text-[#e0f2fe]'
                : 'border-[#f2b866]/25 bg-[#141110]/90 text-[#faf6f0]/85 hover:text-[#faf6f0]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#38bdf8]" />
            <span className="hidden md:inline">{GRAPHICS_LABELS[graphicsQuality]}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCamera}
            title="Cycle Camera View (C)"
            className="flex h-8 sm:h-auto items-center gap-1 rounded-md border border-[#f2b866]/25 bg-[#141110]/90 px-2 sm:px-2.5 py-1.5 text-[11px] font-medium text-[#faf6f0]/85 hover:text-[#faf6f0] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5 text-[#f2b866]" />
            <span className="hidden sm:inline">{CAMERA_LABELS[cameraPreset]}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title="Toggle Sound (U)"
            className="flex h-8 w-8 sm:h-auto sm:w-auto items-center justify-center rounded-md border border-[#f2b866]/25 bg-[#141110]/90 p-1.5 text-[#faf6f0]/85 hover:text-[#faf6f0] shrink-0 cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#e07a5f]" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#f2b866]" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            title="Pause & Bag Menu (P / Esc)"
            className="flex h-8 w-8 sm:h-auto sm:w-auto items-center justify-center rounded-md border border-[#f2b866]/25 bg-[#141110]/90 p-1.5 text-[#faf6f0]/85 hover:text-[#f2b866] shrink-0 cursor-pointer"
          >
            <Pause className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* BOTTOM PERIMETER */}
      <div className="flex items-end justify-between gap-2 sm:gap-4">
        {/* Bottom-Left Collapsible Controls Guide (Desktop only; Touch devices use Virtual Joystick here) */}
        {!isTouchDevice ? (
          <div className="pointer-events-auto">
            <button
              type="button"
              onClick={onToggleHelp}
              className="flex items-center gap-1.5 rounded-md border border-[#f2b866]/25 bg-[#141110]/90 px-3 py-1.5 text-[11px] font-medium text-[#faf6f0]/90 hover:text-[#f2b866] cursor-pointer shadow"
            >
              <span>Controls (?)</span>
              {showHelp ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5" />
              )}
            </button>

          {showHelp && (
            <div className="mt-2 w-76 rounded-md border border-[#f2b866]/30 bg-[#141110]/94 p-3 text-[11px] text-[#faf6f0]/90 shadow-xl space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#f2b866] font-semibold">Move / Drive</span>
                <span className="font-mono">W A S D / Arrows</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#f2b866] font-semibold">Run / Handbrake</span>
                <span className="font-mono">Shift / Space</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#f2b866] font-semibold">Horn / Headlights / Radio</span>
                <span className="font-mono">H / L / R</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#f2b866] font-semibold">Interactive Map / Mute</span>
                <span className="font-mono">M / U</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#f2b866] font-semibold">Rotate Camera</span>
                <span className="font-mono">Drag or Tab Lock</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#f2b866] font-semibold">Enter Vehicle / Shop / Interact</span>
                <span className="font-mono">E</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#f2b866] font-semibold">Camera / Gallery / Pause</span>
                <span className="font-mono">C / G / P</span>
              </div>
              <div className="border-t border-[#f2b866]/20 pt-1.5 mt-1.5 flex justify-between text-[10px] text-[#f2b866]">
                <span>Pani Puri: {hud.panipuriCount}</span>
                <span>Chai: {hud.chaiCount}</span>
                <span>Shops: {hud.visitedShops.length}/13</span>
              </div>
            </div>
          )}
          </div>
        ) : (
          <div className="w-28 sm:w-32 shrink-0" />
        )}

        {/* Bottom-Center Interaction Prompt & Feedback */}
        <div
          className={`flex flex-col items-center gap-2 mx-auto ${
            isTouchDevice ? 'mb-32 sm:mb-28' : ''
          }`}
        >
          {hud.feedbackText && (
            <div className="max-w-[82vw] sm:max-w-md rounded-md border border-[#f2b866]/40 bg-[#141110]/94 px-3.5 py-1.5 text-xs font-medium text-[#faf6f0] shadow-lg text-center">
              {hud.feedbackText}
            </div>
          )}

          {promptLabel && (
            <button
              type="button"
              onClick={() => onInteract?.()}
              className="pointer-events-auto flex items-center gap-2 rounded-md border border-[#f2b866] bg-[#1a1310]/95 px-3.5 py-2 sm:px-4 text-xs font-semibold tracking-wide text-[#fff8ee] shadow-[0_6px_22px_rgba(0,0,0,0.5)] cursor-pointer active:bg-[#2a1d17] touch-manipulation"
            >
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-[#f2b866] px-1.5 font-mono text-[10px] sm:text-[11px] font-bold text-[#141110]">
                {isTouchDevice ? 'TAP' : 'E'}
              </span>
              <span>{promptLabel}</span>
            </button>
          )}
        </div>

        {/* Bottom-Right Multi-Vehicle Speedometer */}
        <div
          className={`flex justify-end ${
            isTouchDevice ? 'w-36 sm:w-44 mb-[116px]' : 'w-44'
          }`}
        >
          {hud.activeVehicle !== 'none' && (
            <div
              className={`${
                isTouchDevice ? 'w-36 sm:w-44 px-3 py-2' : 'w-44 px-3.5 py-2.5'
              } rounded-md border border-[#f2b866]/40 bg-[#141110]/92 shadow-lg`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] font-semibold tracking-[0.14em] text-[#f2b866] uppercase truncate">
                  {vehicleLabel}
                </div>
                {vehicleBadge && (
                  <span
                    className={`rounded px-1 py-0.2 text-[9px] font-bold text-white shrink-0 ${
                      isThar
                        ? 'bg-[#991b1b]'
                        : isAuto
                          ? 'bg-[#15803d]'
                          : isBus
                            ? 'bg-[#c2410c]'
                            : 'bg-[#b45309]'
                    }`}
                  >
                    {vehicleBadge}
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-[#faf6f0]">
                  {hud.speedKmh}
                </span>
                <span className="text-[11px] text-[#faf6f0]/70">km/h</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-[#2b2522]">
                <div
                  className={`h-full transition-[width] duration-75 ${
                    isThar
                      ? 'bg-[#dc2626]'
                      : isSportBike
                        ? 'bg-[#dfb24a]'
                        : isBullet
                          ? 'bg-[#f59e0b]'
                          : isAuto
                            ? 'bg-[#22c55e]'
                            : isBus
                              ? 'bg-[#ea580c]'
                              : 'bg-[#f2b866]'
                  }`}
                  style={{ width: `${Math.min(100, (hud.speedKmh / maxKmh) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
