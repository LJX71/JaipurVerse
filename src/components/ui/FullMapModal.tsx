import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Car,
  Compass,
  Crosshair,
  MapPin,
  Navigation,
  RotateCcw,
  Store,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { CustomNavTarget, HudSnapshot } from '../../types/game';
import {
  AMER_FORT_POS,
  AMER_ROAD_SAMPLES,
  BAPU_SHOP_POS,
  BUS_STOP_SPECS,
  CHAI_POS,
  CITY_PALACE_BOUNDS,
  CITY_PALACE_POS,
  GARAGE_POS,
  GT_CENTRAL_POS,
  HAWA_MAHAL_POS,
  INTERIOR_ZONES,
  JANTAR_MANTAR_BOUNDS,
  JANTAR_MANTAR_POS,
  JOHARI_SHOP_POS,
  LANDMARKS,
  MAOTA_LAKE_POS,
  PALACE_POS,
  PANIPURI_POS,
  PATRIKA_GATE_POS,
  RAJ_MANDIR_POS,
  STATUE_CIRCLE_POS,
  TORAN_DWAR_POS,
  WTP_POS,
} from '../../world/colliders';

interface FullMapModalProps {
  hud: HudSnapshot;
  customNavTarget: CustomNavTarget | null;
  onStartNavigation: (target: CustomNavTarget) => void;
  onClearNavigation: () => void;
  onClose: () => void;
}

const SVG_W = 880;
const SVG_H = 640;
const BASE_SCALE = 0.48;

function resolveClickedLocationName(wx: number, wz: number): string {
  if (Math.hypot(wx - GARAGE_POS.x, wz - GARAGE_POS.z) < 22) {
    return 'Jal Mahal Royal Garage';
  }
  if (
    wx >= JANTAR_MANTAR_BOUNDS.minX &&
    wx <= JANTAR_MANTAR_BOUNDS.maxX &&
    wz >= JANTAR_MANTAR_BOUNDS.minZ &&
    wz <= JANTAR_MANTAR_BOUNDS.maxZ
  ) {
    return 'Jantar Mantar Observatory';
  }
  if (
    wx >= CITY_PALACE_BOUNDS.minX &&
    wx <= CITY_PALACE_BOUNDS.maxX &&
    wz >= CITY_PALACE_BOUNDS.minZ &&
    wz <= CITY_PALACE_BOUNDS.maxZ
  ) {
    return 'City Palace · Royal Precinct';
  }
  // Match closest enterable cafe/shop within 28m first
  for (const z of INTERIOR_ZONES) {
    if (Math.hypot(wx - z.counterX, wz - z.counterZ) < 28) {
      return z.name;
    }
  }
  // Match closest landmark within 48m
  let bestName: string | null = null;
  let bestDist = 48;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(wx - lm.x, wz - lm.z);
    if (d < bestDist) {
      bestDist = d;
      bestName = lm.name;
    }
  }
  if (bestName) return bestName;

  if (wz < -245) return 'Amer Fort Ridge Pin';
  if (wz < -130) return 'Maota & Aravalli Trail Pin';
  if (wz < 48 && wx < 105) return 'Jal Mahal Waterfront Pin';
  if (wx < -35 && wz > 250 && wz < 360) return 'MI Road · Raj Mandir Pin';
  if (wz >= 120 && wz <= 385) return 'Pink City Walled Bazaar Pin';
  if (wz >= 385 && wz < 595) return 'Statue Circle · JLN Marg Pin';
  if (wz >= 595 && wz < 765) return 'Patrika Gate · Jawahar Circle Pin';
  if (wz >= 765) return 'GT · World Trade Park Pin';
  return `Jaipur Pin (${Math.round(wx)}, ${Math.round(wz)})`;
}

export function FullMapModal({
  hud,
  customNavTarget,
  onStartNavigation,
  onClearNavigation,
  onClose,
}: FullMapModalProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [panX, setPanX] = useState(25);
  const [panZ, setPanZ] = useState(245);
  const [stagedPin, setStagedPin] = useState<CustomNavTarget | null>(customNavTarget);

  const activeMapPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const mapPinchDistRef = useRef<number | null>(null);
  const wasPinchingRef = useRef(false);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanZ: number;
    movedPx: number;
  }>({
    active: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startPanX: 0,
    startPanZ: 0,
    movedPx: 0,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyM') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const scale = BASE_SCALE * zoom;

  const project = useCallback(
    (wx: number, wz: number): [number, number] => [
      SVG_W / 2 + (wx - panX) * scale,
      SVG_H / 2 + (wz - panZ) * scale,
    ],
    [panX, panZ, scale],
  );

  const clientToWorld = useCallback(
    (clientX: number, clientY: number): { x: number; z: number } | null => {
      const svg = svgRef.current;
      if (!svg) return null;
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const local = pt.matrixTransform(ctm.inverse());
      const wx = panX + (local.x - SVG_W / 2) / scale;
      const wz = panZ + (local.y - SVG_H / 2) / scale;
      return {
        x: Math.max(-230, Math.min(285, Math.round(wx))),
        z: Math.max(-380, Math.min(930, Math.round(wz))),
      };
    },
    [panX, panZ, scale],
  );

  const getMapPinchDist = () => {
    const pts = Array.from(activeMapPointersRef.current.values());
    if (pts.length < 2) return null;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    try {
      (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    activeMapPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activeMapPointersRef.current.size >= 2) {
      wasPinchingRef.current = true;
      dragRef.current.active = false;
      mapPinchDistRef.current = getMapPinchDist();
      return;
    }

    wasPinchingRef.current = false;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: panX,
      startPanZ: panZ,
      movedPx: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (activeMapPointersRef.current.has(e.pointerId)) {
      activeMapPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activeMapPointersRef.current.size >= 2) {
      const nextDist = getMapPinchDist();
      if (nextDist !== null && mapPinchDistRef.current !== null && mapPinchDistRef.current > 10) {
        const ratio = nextDist / mapPinchDistRef.current;
        setZoom((z) => Math.max(0.7, Math.min(5.2, Number((z * ratio).toFixed(2)))));
      }
      mapPinchDistRef.current = nextDist;
      return;
    }

    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const svg = svgRef.current;
    const rect = svg?.getBoundingClientRect();
    const cssToViewX = rect && rect.width > 0 ? SVG_W / rect.width : 1;
    const cssToViewY = rect && rect.height > 0 ? SVG_H / rect.height : 1;

    const dxCss = e.clientX - dragRef.current.startClientX;
    const dyCss = e.clientY - dragRef.current.startClientY;
    dragRef.current.movedPx = Math.max(dragRef.current.movedPx, Math.hypot(dxCss, dyCss));

    if (dragRef.current.movedPx > 4) {
      setPanX(dragRef.current.startPanX - (dxCss * cssToViewX) / scale);
      setPanZ(dragRef.current.startPanZ - (dyCss * cssToViewY) / scale);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    activeMapPointersRef.current.delete(e.pointerId);
    if (activeMapPointersRef.current.size < 2) {
      mapPinchDistRef.current = null;
    }

    try {
      (e.currentTarget as SVGSVGElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }

    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) {
      if (activeMapPointersRef.current.size === 0) {
        wasPinchingRef.current = false;
      }
      return;
    }

    const moved = dragRef.current.movedPx;
    dragRef.current.active = false;
    dragRef.current.pointerId = null;

    if (moved < 6 && !wasPinchingRef.current) {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      if (worldPt) {
        const name = resolveClickedLocationName(worldPt.x, worldPt.z);
        setStagedPin({ name, x: worldPt.x, z: worldPt.z });
      }
    }
    if (activeMapPointersRef.current.size === 0) {
      wasPinchingRef.current = false;
    }
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    setZoom((z) => Math.max(0.7, Math.min(5.2, Number((z * factor).toFixed(2)))));
  };

  const centerOnPlayer = () => {
    setPanX(hud.playerX);
    setPanZ(hud.playerZ);
    setZoom((z) => Math.max(z, 1.8));
  };

  const resetFullView = () => {
    setPanX(25);
    setPanZ(245);
    setZoom(1.05);
  };

  const climbRoadPoints = useMemo(() => {
    return AMER_ROAD_SAMPLES.filter((_, idx) => idx % 3 === 0 || idx === AMER_ROAD_SAMPLES.length - 1)
      .map((pt) => {
        const [px, pz] = project(pt.x, pt.z);
        return `${px.toFixed(1)},${pz.toFixed(1)}`;
      })
      .join(' ');
  }, [project]);

  const [lakeX, lakeY] = project(-160, -162);
  const [lakeCenterX, lakeCenterZ] = project(0, -82);
  const [amerX, amerY] = project(-158, 26);
  const [nsX, nsY] = project(156, 26);
  const [jlnX, jlnY] = project(156, 372);
  const [tripX, tripY] = project(18, 218);
  const [miX, miY] = project(-128, 303);
  const [bapuRdX, bapuRdY] = project(18, 358);
  const [westX, westY] = project(18, 218);
  const [statSpurX, statSpurY] = project(115, 408);
  const [innerX, innerY] = project(35, 235);
  const [cpBoxX, cpBoxY] = project(CITY_PALACE_BOUNDS.minX, CITY_PALACE_BOUNDS.minZ);
  const [cpPosX, cpPosZ] = project(CITY_PALACE_POS.x, CITY_PALACE_POS.z);
  const [jmBoxX, jmBoxY] = project(JANTAR_MANTAR_BOUNDS.minX, JANTAR_MANTAR_BOUNDS.minZ);
  const [jmPosX, jmPosZ] = project(JANTAR_MANTAR_POS.x, JANTAR_MANTAR_POS.z);
  const [jawaharX, jawaharY] = project(130, 685);
  const [aravalliX, aravalliY] = project(-220, -370);

  const [amerFtX, amerFtZ] = project(AMER_FORT_POS.x, AMER_FORT_POS.z);
  const [maotaX, maotaZ] = project(MAOTA_LAKE_POS.x, MAOTA_LAKE_POS.z);
  const [palX, palZ] = project(PALACE_POS.x, PALACE_POS.z);
  const [garX, garZ] = project(GARAGE_POS.x, GARAGE_POS.z);
  const [hawaX, hawaZ] = project(HAWA_MAHAL_POS.x + 12, HAWA_MAHAL_POS.z);
  const [johX, johZ] = project(JOHARI_SHOP_POS.x + 11, JOHARI_SHOP_POS.z);
  const [bapuX, bapuZ] = project(BAPU_SHOP_POS.x, BAPU_SHOP_POS.z + 10);
  const [rajX, rajZ] = project(RAJ_MANDIR_POS.x, RAJ_MANDIR_POS.z);
  const [statX, statZ] = project(STATUE_CIRCLE_POS.x, STATUE_CIRCLE_POS.z);
  const [toranX, toranZ] = project(TORAN_DWAR_POS.x, TORAN_DWAR_POS.z);
  const [patX, patZ] = project(PATRIKA_GATE_POS.x, PATRIKA_GATE_POS.z);
  const [gtX, gtZ] = project(GT_CENTRAL_POS.x, GT_CENTRAL_POS.z);
  const [wtpX, wtpZ] = project(WTP_POS.x, WTP_POS.z);
  const [paniX, paniZ] = project(PANIPURI_POS.x, PANIPURI_POS.z);
  const [chaiX, chaiZ] = project(CHAI_POS.x, CHAI_POS.z);

  const [plX, plZ] = project(hud.playerX, hud.playerZ);
  const [ax, az] = project(hud.activaX, hud.activaZ);
  const [bx, bz] = project(hud.bikeX, hud.bikeZ);
  const [tx, tz] = project(hud.tharX, hud.tharZ);
  const [aux, auz] = project(hud.autoX, hud.autoZ);
  const [bux, buz] = project(hud.bulletX, hud.bulletZ);
  const [busx, busz] = project(hud.busX, hud.busZ);

  const headingDeg = (-hud.playerYaw * 180) / Math.PI + 180;
  const activeRouteGoal = customNavTarget ?? hud.nextRouteTarget;
  const pinToDraw = stagedPin ?? customNavTarget;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/82 p-2.5 sm:p-5 touch-manipulation">
      <div className="flex h-[92dvh] sm:h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-md border border-[#f2b866]/45 bg-[#141110] shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#f2b866]/20 px-3.5 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Compass className="h-5 w-5 text-[#f2b866] shrink-0" />
            <div className="min-w-0">
              <h2 className="truncate text-xs sm:text-sm font-bold tracking-[0.14em] sm:tracking-[0.18em] text-[#faf6f0] uppercase">
                Jaipur Interactive Explorer Map
              </h2>
              <p className="truncate text-[10px] sm:text-[11px] text-[#faf6f0]/70">
                Pinch/Scroll to zoom · Drag to pan · Tap roads or monuments to pin route
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline font-mono text-[11px] tabular-nums text-[#f2b866]">
              {zoom.toFixed(1)}x
            </span>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 sm:h-auto items-center gap-1.5 rounded border border-[#f2b866]/35 bg-[#231b18] px-3 py-1.5 text-xs font-medium text-[#faf6f0] hover:text-[#f2b866] cursor-pointer"
            >
              <X className="h-4 w-4" />
              <span className="sm:hidden">Close</span>
              <span className="hidden sm:inline">Close (M / Esc)</span>
            </button>
          </div>
        </div>

        {/* Main Split Body */}
        <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
          {/* Interactive SVG Map Canvas */}
          <div className="relative flex-1 min-h-[42dvh] lg:min-h-0 bg-[#3d3029] overflow-hidden select-none">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              preserveAspectRatio="xMidYMid meet"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              className="h-full w-full cursor-crosshair touch-none"
            >
              {/* Aravalli Northern Hill Mass */}
              <rect
                x={aravalliX}
                y={aravalliY}
                width={500 * scale}
                height={395 * scale}
                fill="#4a3e31"
              />

              {/* Man Sagar Lake (Road-Free Behind Palace) */}
              <rect
                x={lakeX}
                y={lakeY}
                width={320 * scale}
                height={174 * scale}
                rx={14 * scale}
                fill="#0d4b7a"
                stroke="#38bdf8"
                strokeWidth="0.8"
                strokeOpacity="0.45"
              />
              <text
                x={lakeCenterX}
                y={lakeCenterZ + 18 * scale}
                textAnchor="middle"
                fill="#bae6fd"
                fontSize={Math.max(9, 13 * Math.min(zoom, 1.5))}
                fontWeight="700"
                letterSpacing="1.6"
              >
                MAN SAGAR LAKE
              </text>

              {/* Maota Lake */}
              <ellipse
                cx={maotaX}
                cy={maotaZ}
                rx={40 * scale}
                ry={26 * scale}
                fill="#0e648a"
                stroke="#7dd3fc"
                strokeWidth="0.9"
              />
              <text
                x={maotaX}
                y={maotaZ + 4}
                textAnchor="middle"
                fill="#e0f2fe"
                fontSize="8.5"
                fontWeight="700"
              >
                Maota Lake
              </text>

              {/* City Palace Courtyard Footprint (Mubarak & Chandra Mahal) */}
              <rect
                x={cpBoxX}
                y={cpBoxY}
                width={(CITY_PALACE_BOUNDS.maxX - CITY_PALACE_BOUNDS.minX) * scale}
                height={(CITY_PALACE_BOUNDS.maxZ - CITY_PALACE_BOUNDS.minZ) * scale}
                rx={4 * scale}
                fill="#8c423b"
                stroke="#f5e7c2"
                strokeWidth="1"
              />

              {/* Jantar Mantar Astronomical Observatory Footprint */}
              <rect
                x={jmBoxX}
                y={jmBoxY}
                width={(JANTAR_MANTAR_BOUNDS.maxX - JANTAR_MANTAR_BOUNDS.minX) * scale}
                height={(JANTAR_MANTAR_BOUNDS.maxZ - JANTAR_MANTAR_BOUNDS.minZ) * scale}
                rx={4 * scale}
                fill="#5e4a35"
                stroke="#dfc07c"
                strokeWidth="1"
              />

              {/* Pink City Urban Block */}
              <rect
                x={innerX}
                y={innerY}
                width={115 * scale}
                height={119 * scale}
                fill="#7a4238"
                stroke="#e07a5f"
                strokeWidth="0.8"
              />

              {/* Jawahar Circle Park */}
              <circle
                cx={jawaharX}
                cy={jawaharY}
                r={36 * scale}
                fill="#2e5939"
                stroke="#4ade80"
                strokeOpacity="0.45"
                strokeWidth="1"
              />

              {/* Connected Jaipur Road Network */}
              <rect x={amerX} y={amerY} width={332 * scale} height={15 * scale} fill="#252930" />
              <rect x={nsX} y={nsY} width={18 * scale} height={346 * scale} fill="#252930" />
              <rect x={jlnX} y={jlnY} width={18 * scale} height={518 * scale} fill="#252930" />
              <rect x={tripX} y={tripY} width={154 * scale} height={14 * scale} fill="#252930" />
              <rect x={miX} y={miY} width={154 * scale} height={14 * scale} fill="#252930" />
              <rect x={bapuRdX} y={bapuRdY} width={154 * scale} height={14 * scale} fill="#252930" />
              <rect x={westX} y={westY} width={14 * scale} height={154 * scale} fill="#252930" />
              <rect
                x={statSpurX}
                y={statSpurY}
                width={54 * scale}
                height={24 * scale}
                fill="#252930"
              />

              {/* Western Broad Road -> Maota -> Amber Fort Climb Road */}
              <polyline
                points={climbRoadPoints}
                fill="none"
                stroke="#d6b48c"
                strokeWidth={Math.max(3, 8 * scale)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Road Center Guidelines */}
              <line
                x1={amerX + 6 * scale}
                y1={amerY + 7.5 * scale}
                x2={amerX + 328 * scale}
                y2={amerY + 7.5 * scale}
                stroke="#f2b866"
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeDasharray="6 6"
              />
              <line
                x1={nsX + 9 * scale}
                y1={nsY}
                x2={nsX + 9 * scale}
                y2={jlnY + 515 * scale}
                stroke="#f2b866"
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeDasharray="6 6"
              />

              {/* Active Navigation Line */}
              {activeRouteGoal &&
                (() => {
                  const [gx, gz] = project(activeRouteGoal.x, activeRouteGoal.z);
                  return (
                    <line
                      x1={plX}
                      y1={plZ}
                      x2={gx}
                      y2={gz}
                      stroke={customNavTarget ? '#f97316' : '#38bdf8'}
                      strokeWidth="2.2"
                      strokeDasharray="6 4"
                    />
                  );
                })()}

              {/* Monument & Landmark Markers */}
              <g>
                <rect
                  x={amerFtX - 9}
                  y={amerFtZ - 7}
                  width="18"
                  height="14"
                  rx="2"
                  fill="#eab308"
                  stroke="#fef08a"
                  strokeWidth="1.2"
                />
                <text
                  x={amerFtX}
                  y={amerFtZ - 11}
                  textAnchor="middle"
                  fill="#fef08a"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  Amer Fort
                </text>

                <rect
                  x={palX - 8}
                  y={palZ - 7}
                  width="16"
                  height="14"
                  rx="2"
                  fill="#e2aa72"
                  stroke="#fff2d6"
                  strokeWidth="1.1"
                />
                <text
                  x={palX}
                  y={palZ - 10}
                  textAnchor="middle"
                  fill="#fff2d6"
                  fontSize="10"
                  fontWeight="700"
                >
                  Jal Mahal
                </text>

                <rect
                  x={garX - 7}
                  y={garZ - 5}
                  width="14"
                  height="10"
                  rx="1.5"
                  fill="#334155"
                  stroke="#f2b866"
                  strokeWidth="1.2"
                />
                <text
                  x={garX}
                  y={garZ + 14}
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="9"
                  fontWeight="700"
                >
                  Royal Garage
                </text>

                {/* City Palace Landmark Marker */}
                <rect
                  x={cpPosX - 7}
                  y={cpPosZ - 6}
                  width="14"
                  height="12"
                  rx="1.5"
                  fill="#b95950"
                  stroke="#f5e7c2"
                  strokeWidth="1.1"
                />
                <text
                  x={cpPosX}
                  y={cpPosZ - 9}
                  textAnchor="middle"
                  fill="#fef3c7"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  City Palace
                </text>

                {/* Jantar Mantar Sundial Landmark Marker */}
                <polygon
                  points={`${jmPosX},${jmPosZ - 7} ${jmPosX + 7},${jmPosZ + 5.5} ${jmPosX - 7},${jmPosZ + 5.5}`}
                  fill="#dfc07c"
                  stroke="#a84336"
                  strokeWidth="1.1"
                />
                <text
                  x={jmPosX}
                  y={jmPosZ + 16}
                  textAnchor="middle"
                  fill="#fde68a"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  Jantar Mantar
                </text>

                <rect
                  x={hawaX - 6}
                  y={hawaZ - 7}
                  width="12"
                  height="14"
                  rx="1.5"
                  fill="#df8b7b"
                  stroke="#fff2d6"
                  strokeWidth="1"
                />
                <text
                  x={hawaX - 10}
                  y={hawaZ + 3}
                  textAnchor="end"
                  fill="#ffe4de"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  Hawa Mahal
                </text>

                <circle cx={johX} cy={johZ} r="4.5" fill="#f5b841" stroke="#141110" strokeWidth="1" />
                <text x={johX - 8} y={johZ + 3} textAnchor="end" fill="#fde68a" fontSize="9">
                  Johari Bazaar
                </text>

                <circle cx={bapuX} cy={bapuZ} r="4.5" fill="#ec4899" stroke="#141110" strokeWidth="1" />
                <text x={bapuX} y={bapuZ - 8} textAnchor="middle" fill="#fbcfe8" fontSize="9">
                  Bapu Bazaar
                </text>

                <rect
                  x={rajX - 6}
                  y={rajZ - 6}
                  width="12"
                  height="12"
                  rx="1.5"
                  fill="#f9a8d4"
                  stroke="#fff"
                  strokeWidth="1"
                />
                <text
                  x={rajX}
                  y={rajZ - 10}
                  textAnchor="middle"
                  fill="#fce7f3"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  Raj Mandir
                </text>

                <circle
                  cx={statX}
                  cy={statZ}
                  r="6"
                  fill="#f8fafc"
                  stroke="#b45309"
                  strokeWidth="1.2"
                />
                <text
                  x={statX - 10}
                  y={statZ + 3}
                  textAnchor="end"
                  fill="#f8fafc"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  Statue Circle
                </text>

                <rect
                  x={toranX - 4}
                  y={toranZ - 6}
                  width="8"
                  height="12"
                  rx="1"
                  fill="#f2efe9"
                  stroke="#b45309"
                  strokeWidth="1"
                />
                <text x={toranX - 8} y={toranZ + 3} textAnchor="end" fill="#faf6f0" fontSize="9">
                  Toran Dwar
                </text>

                <rect
                  x={patX - 6}
                  y={patZ - 7}
                  width="12"
                  height="14"
                  rx="1.5"
                  fill="#e9846a"
                  stroke="#fff2d6"
                  strokeWidth="1.1"
                />
                <text
                  x={patX - 10}
                  y={patZ + 3}
                  textAnchor="end"
                  fill="#fed7aa"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  Patrika Gate
                </text>

                <rect
                  x={gtX - 6}
                  y={gtZ - 6}
                  width="12"
                  height="12"
                  rx="1.5"
                  fill="#38bdf8"
                  stroke="#e0f2fe"
                  strokeWidth="1"
                />
                <text
                  x={gtX - 10}
                  y={gtZ + 3}
                  textAnchor="end"
                  fill="#bae6fd"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  GT Central
                </text>

                <rect
                  x={wtpX - 7}
                  y={wtpZ - 7}
                  width="14"
                  height="14"
                  rx="1.5"
                  fill="#3b82f6"
                  stroke="#bfdbfe"
                  strokeWidth="1.1"
                />
                <text
                  x={wtpX + 10}
                  y={wtpZ + 3}
                  textAnchor="start"
                  fill="#bfdbfe"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  World Trade Park
                </text>

                <circle cx={paniX} cy={paniZ} r="3" fill="#e04f3d" />
                <circle cx={chaiX} cy={chaiZ} r="3" fill="#f2b866" />
              </g>

              {/* Enterable Cafes & Heritage Shops */}
              {INTERIOR_ZONES.map((shop) => {
                const [sx, sz] = project(shop.counterX, shop.counterZ);
                const isCafe = shop.id.startsWith('cafe_');
                return (
                  <g key={shop.id}>
                    <rect
                      x={sx - 4.5}
                      y={sz - 4.5}
                      width="9"
                      height="9"
                      rx="1.5"
                      fill={isCafe ? '#10b981' : '#f59e0b'}
                      stroke="#141110"
                      strokeWidth="1"
                    />
                  </g>
                );
              })}

              {/* JCTSL Bus Route 09A Shelters (Jal Mahal -> WTP) */}
              {BUS_STOP_SPECS.map((stop) => {
                const [bsx, bsz] = project(stop.shelterX, stop.shelterZ);
                return (
                  <g key={stop.id}>
                    <rect
                      x={bsx - 3.5}
                      y={bsz - 3.5}
                      width="7"
                      height="7"
                      rx="1.2"
                      fill="#fb923c"
                      stroke="#fff7ed"
                      strokeWidth="1"
                    />
                  </g>
                );
              })}

              {/* Parked Vehicles (All 6) */}
              {hud.activeVehicle !== 'activa' && (
                <rect
                  x={ax - 3.5}
                  y={az - 3.5}
                  width="7"
                  height="7"
                  rx="1.2"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="1.1"
                />
              )}
              {hud.activeVehicle !== 'bullet' && (
                <rect
                  x={bux - 3.5}
                  y={buz - 3.5}
                  width="7"
                  height="7"
                  rx="1.2"
                  fill="#94a3b8"
                  stroke="#0f172a"
                  strokeWidth="1.1"
                />
              )}
              {hud.activeVehicle !== 'sportbike' && (
                <rect
                  x={bx - 3.5}
                  y={bz - 3.5}
                  width="7"
                  height="7"
                  rx="1.2"
                  fill="#dfb24a"
                  stroke="#111215"
                  strokeWidth="1.1"
                />
              )}
              {hud.activeVehicle !== 'auto' && (
                <rect
                  x={aux - 4}
                  y={auz - 4}
                  width="8"
                  height="8"
                  rx="1.3"
                  fill="#22c55e"
                  stroke="#fef08a"
                  strokeWidth="1"
                />
              )}
              {hud.activeVehicle !== 'thar' && (
                <rect
                  x={tx - 4.5}
                  y={tz - 4.5}
                  width="9"
                  height="9"
                  rx="1.4"
                  fill="#dc2626"
                  stroke="#fef2f2"
                  strokeWidth="1.1"
                />
              )}
              {hud.activeVehicle !== 'bus' && (
                <rect
                  x={busx - 6}
                  y={busz - 4}
                  width="12"
                  height="8"
                  rx="1.4"
                  fill="#ea580c"
                  stroke="#fff7ed"
                  strokeWidth="1.1"
                />
              )}

              {/* Staged or Active Custom Waypoint Pin */}
              {pinToDraw &&
                (() => {
                  const [px, pz] = project(pinToDraw.x, pinToDraw.z);
                  return (
                    <g transform={`translate(${px}, ${pz})`}>
                      <circle r="11" fill="#f97316" fillOpacity="0.24" stroke="#fb923c" strokeWidth="1.5" />
                      <path
                        d="M0 0 L-5 -12 A6 6 0 1 1 5 -12 Z"
                        fill="#f97316"
                        stroke="#fff7ed"
                        strokeWidth="1.2"
                      />
                      <circle cx="0" cy="-12" r="2.2" fill="#fff7ed" />
                    </g>
                  );
                })()}

              {/* Player Marker */}
              <g transform={`translate(${plX}, ${plZ}) rotate(${headingDeg})`}>
                <circle r="10" fill="#38bdf8" fillOpacity="0.22" />
                <polygon
                  points="0,-8 6,6 0,3 -6,6"
                  fill="#38bdf8"
                  stroke="#ffffff"
                  strokeWidth="1.4"
                />
              </g>
            </svg>

            {/* Floating Map Zoom & Center Controls */}
            <div className="absolute top-3 right-3 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(5.2, Number((z * 1.25).toFixed(2))))}
                title="Zoom In"
                className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded border border-[#f2b866]/40 bg-[#141110]/94 text-[#f2b866] hover:bg-[#241c18] cursor-pointer shadow"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z * 0.8).toFixed(2))))}
                title="Zoom Out"
                className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded border border-[#f2b866]/40 bg-[#141110]/94 text-[#f2b866] hover:bg-[#241c18] cursor-pointer shadow"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={centerOnPlayer}
                title="Center on Player"
                className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded border border-[#f2b866]/40 bg-[#141110]/94 text-[#38bdf8] hover:bg-[#241c18] cursor-pointer shadow"
              >
                <Crosshair className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetFullView}
                title="Reset Full Map"
                className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded border border-[#f2b866]/40 bg-[#141110]/94 text-[#faf6f0] hover:bg-[#241c18] cursor-pointer shadow"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Bottom Pin Action Bar */}
            {pinToDraw && (
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#f97316]/60 bg-[#141110]/95 px-3.5 py-2.5 shadow-xl">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-[#fb923c] shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-[#faf6f0]">{pinToDraw.name}</div>
                    <div className="font-mono text-[10px] tabular-nums text-[#faf6f0]/70">
                      Coords ({pinToDraw.x}, {pinToDraw.z}) ·{' '}
                      {Math.round(Math.hypot(pinToDraw.x - hud.playerX, pinToDraw.z - hud.playerZ))}m
                      away
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {(customNavTarget || stagedPin) && (
                    <button
                      type="button"
                      onClick={() => {
                        setStagedPin(null);
                        onClearNavigation();
                      }}
                      className="rounded border border-white/20 bg-[#231b18] px-2.5 py-1.5 text-[11px] font-medium text-[#faf6f0]/85 hover:text-white cursor-pointer"
                    >
                      Clear Pin
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onStartNavigation(pinToDraw);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 rounded bg-[#d96b43] px-3.5 py-1.5 text-xs font-semibold text-[#fffaf2] hover:bg-[#e07a5f] cursor-pointer"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Start Navigation</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right-Side Directory: Quick Destinations & Legend */}
          <div className="flex w-full max-h-[38dvh] lg:max-h-none lg:w-80 flex-col border-t lg:border-t-0 lg:border-l border-[#f2b866]/20 bg-[#191412]">
            <div className="border-b border-[#f2b866]/15 px-3.5 py-2.5">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#f2b866]">
                Quick Destinations
              </div>
              <div className="text-[10px] text-[#faf6f0]/65">
                Select any landmark or enterable cafe to route
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              <div>
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#38bdf8]">
                  Player Garage (All 6 Vehicles)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const target = {
                      name: 'Jal Mahal Royal Garage',
                      x: Math.round(GARAGE_POS.x),
                      z: Math.round(GARAGE_POS.z),
                    };
                    setStagedPin(target);
                    setPanX(target.x);
                    setPanZ(target.z);
                    setZoom((z) => Math.max(z, 2.0));
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded border border-[#f2b866]/30 bg-[#211a17] px-2.5 py-1.5 text-left hover:border-[#f2b866]/65 cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Car className="h-3.5 w-3.5 text-[#38bdf8] shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-medium text-[#faf6f0]">
                        Jal Mahal Royal Garage
                      </div>
                      <div className="text-[9px] text-[#faf6f0]/55">
                        Activa · Bullet · Sport Bike · Auto · Thar · Bus
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] tabular-nums text-[#38bdf8] shrink-0">
                    {Math.round(Math.hypot(GARAGE_POS.x - hud.playerX, GARAGE_POS.z - hud.playerZ))}m
                  </span>
                </button>
              </div>

              <div>
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#10b981]">
                  Enterable Cafes &amp; Shops ({INTERIOR_ZONES.length})
                </div>
                <div className="space-y-1">
                  {INTERIOR_ZONES.map((shop) => (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => {
                        const target = {
                          name: shop.name,
                          x: Math.round(shop.counterX),
                          z: Math.round(shop.counterZ),
                        };
                        setStagedPin(target);
                        setPanX(target.x);
                        setPanZ(target.z);
                        setZoom((z) => Math.max(z, 2.0));
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded border border-[#f2b866]/15 bg-[#211a17] px-2.5 py-1.5 text-left hover:border-[#f2b866]/45 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Store className="h-3.5 w-3.5 text-[#f2b866] shrink-0" />
                        <span className="truncate text-[11px] font-medium text-[#faf6f0]">
                          {shop.name}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] tabular-nums text-[#38bdf8] shrink-0">
                        {Math.round(
                          Math.hypot(shop.counterX - hud.playerX, shop.counterZ - hud.playerZ),
                        )}
                        m
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#f2b866]">
                  Jaipur Heritage Landmarks ({LANDMARKS.length})
                </div>
                <div className="space-y-1">
                  {LANDMARKS.map((lm) => {
                    const visited = hud.discoveredZones.includes(lm.id);
                    return (
                      <button
                        key={lm.id}
                        type="button"
                        onClick={() => {
                          const target = { name: lm.name, x: lm.x, z: lm.z };
                          setStagedPin(target);
                          setPanX(lm.x);
                          setPanZ(lm.z);
                          setZoom((z) => Math.max(z, 1.8));
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded border border-[#f2b866]/15 bg-[#211a17] px-2.5 py-1.5 text-left hover:border-[#f2b866]/45 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[11px] font-medium text-[#faf6f0]">
                            {lm.name}
                          </div>
                          <div className="text-[9px] text-[#faf6f0]/55">
                            {visited ? 'Discovered' : `Undiscovered · +₹${lm.rewardInr}`}
                          </div>
                        </div>
                        <span className="font-mono text-[10px] tabular-nums text-[#38bdf8] shrink-0">
                          {Math.round(Math.hypot(lm.x - hud.playerX, lm.z - hud.playerZ))}m
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Compact Map Legend */}
            <div className="border-t border-[#f2b866]/15 px-3.5 py-2 text-[10px] text-[#faf6f0]/75 flex flex-wrap gap-x-3 gap-y-1">
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#38bdf8]" /> You
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#10b981]" /> Cafe
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#f59e0b]" /> Shop
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#fb923c]" /> Bus Stop
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#dc2626]" /> Thar
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#22c55e]" /> Auto
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#ea580c]" /> Bus
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#dfb24a]" /> Bikes
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
