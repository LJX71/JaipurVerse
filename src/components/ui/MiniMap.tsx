import { useState } from 'react';
import { Compass, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import type { HudSnapshot } from '../../types/game';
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
  MAOTA_LAKE_POS,
  PALACE_POS,
  PANIPURI_POS,
  PATRIKA_GATE_POS,
  RAJ_MANDIR_POS,
  STATUE_CIRCLE_POS,
  TORAN_DWAR_POS,
  WTP_POS,
} from '../../world/colliders';

interface MiniMapProps {
  hud: HudSnapshot;
  onOpenFullMap?: () => void;
  className?: string;
}

const MAP_W = 164;
const MAP_H = 138;

function projectPoint(
  wx: number,
  wz: number,
  cx: number,
  cz: number,
  scale: number,
): [number, number] {
  return [MAP_W / 2 + (wx - cx) * scale, MAP_H / 2 + (wz - cz) * scale];
}

export function MiniMap({ hud, onOpenFullMap, className = '' }: MiniMapProps) {
  const [wideZoom, setWideZoom] = useState(false);
  const scale = wideZoom ? 0.14 : 0.28;

  const cx = hud.playerX;
  const cz = hud.playerZ;

  const [ax, az] = projectPoint(hud.activaX, hud.activaZ, cx, cz, scale);
  const [bx, bz] = projectPoint(hud.bikeX, hud.bikeZ, cx, cz, scale);
  const [tx, tz] = projectPoint(hud.tharX, hud.tharZ, cx, cz, scale);
  const [aux, auz] = projectPoint(hud.autoX, hud.autoZ, cx, cz, scale);
  const [bux, buz] = projectPoint(hud.bulletX, hud.bulletZ, cx, cz, scale);
  const [busx, busz] = projectPoint(hud.busX, hud.busZ, cx, cz, scale);

  const [amerFtX, amerFtZ] = projectPoint(AMER_FORT_POS.x, AMER_FORT_POS.z, cx, cz, scale);
  const [maotaX, maotaZ] = projectPoint(MAOTA_LAKE_POS.x, MAOTA_LAKE_POS.z, cx, cz, scale);
  const [palX, palZ] = projectPoint(PALACE_POS.x, PALACE_POS.z, cx, cz, scale);
  const [garX, garZ] = projectPoint(GARAGE_POS.x, GARAGE_POS.z, cx, cz, scale);
  const [hawaX, hawaZ] = projectPoint(HAWA_MAHAL_POS.x + 12, HAWA_MAHAL_POS.z, cx, cz, scale);
  const [johX, johZ] = projectPoint(JOHARI_SHOP_POS.x + 11, JOHARI_SHOP_POS.z, cx, cz, scale);
  const [bapuX, bapuZ] = projectPoint(BAPU_SHOP_POS.x, BAPU_SHOP_POS.z + 10, cx, cz, scale);
  const [rajX, rajZ] = projectPoint(RAJ_MANDIR_POS.x, RAJ_MANDIR_POS.z, cx, cz, scale);
  const [statX, statZ] = projectPoint(STATUE_CIRCLE_POS.x, STATUE_CIRCLE_POS.z, cx, cz, scale);
  const [toranX, toranZ] = projectPoint(TORAN_DWAR_POS.x, TORAN_DWAR_POS.z, cx, cz, scale);
  const [patX, patZ] = projectPoint(PATRIKA_GATE_POS.x, PATRIKA_GATE_POS.z, cx, cz, scale);
  const [gtX, gtZ] = projectPoint(GT_CENTRAL_POS.x, GT_CENTRAL_POS.z, cx, cz, scale);
  const [wtpX, wtpZ] = projectPoint(WTP_POS.x, WTP_POS.z, cx, cz, scale);
  const [paniX, paniZ] = projectPoint(PANIPURI_POS.x, PANIPURI_POS.z, cx, cz, scale);
  const [chaiX, chaiZ] = projectPoint(CHAI_POS.x, CHAI_POS.z, cx, cz, scale);

  // World regions projected relative to player center
  const [lakeX, lakeY] = projectPoint(-160, -162, cx, cz, scale);
  const [lakeCenterX, lakeCenterZ] = projectPoint(0, -82, cx, cz, scale);
  const [amerX, amerY] = projectPoint(-158, 26, cx, cz, scale);
  const [nsX, nsY] = projectPoint(156, 26, cx, cz, scale);
  const [jlnX, jlnY] = projectPoint(156, 372, cx, cz, scale);
  const [tripX, tripY] = projectPoint(18, 218, cx, cz, scale);
  const [miX, miY] = projectPoint(-128, 303, cx, cz, scale);
  const [bapuRdX, bapuRdY] = projectPoint(18, 358, cx, cz, scale);
  const [westX, westY] = projectPoint(18, 218, cx, cz, scale);
  const [statSpurX, statSpurY] = projectPoint(115, 408, cx, cz, scale);
  const [innerX, innerY] = projectPoint(35, 235, cx, cz, scale);
  const [cpBoxX, cpBoxY] = projectPoint(CITY_PALACE_BOUNDS.minX, CITY_PALACE_BOUNDS.minZ, cx, cz, scale);
  const [cpMarkerX, cpMarkerZ] = projectPoint(CITY_PALACE_POS.x, CITY_PALACE_POS.z, cx, cz, scale);
  const [jmBoxX, jmBoxY] = projectPoint(JANTAR_MANTAR_BOUNDS.minX, JANTAR_MANTAR_BOUNDS.minZ, cx, cz, scale);
  const [jmMarkerX, jmMarkerZ] = projectPoint(JANTAR_MANTAR_POS.x, JANTAR_MANTAR_POS.z, cx, cz, scale);
  const [jawaharX, jawaharY] = projectPoint(130, 685, cx, cz, scale);

  // Sampled Western Amer Fort hill climb road polyline
  const climbRoadPoints = AMER_ROAD_SAMPLES.filter(
    (_, idx) => idx % 5 === 0 || idx === AMER_ROAD_SAMPLES.length - 1,
  )
    .map((pt) => {
      const [px, pz] = projectPoint(pt.x, pt.z, cx, cz, scale);
      return `${px.toFixed(1)},${pz.toFixed(1)}`;
    })
    .join(' ');

  const headingDeg = (-hud.playerYaw * 180) / Math.PI + 180;
  const activeGoal = hud.customNavTarget ?? hud.nextRouteTarget;

  return (
    <div
      onClick={() => onOpenFullMap?.()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenFullMap?.();
        }
      }}
      title="Click or press M to open interactive zoomable map"
      className={`pointer-events-auto absolute top-3 right-3 sm:top-5 sm:right-5 z-20 rounded-md border border-[#f2b866]/40 bg-[#141110]/94 p-1 sm:p-1.5 shadow-xl cursor-pointer hover:border-[#f2b866]/75 transition-colors touch-manipulation ${className}`}
      aria-label="Jaipur MiniMap (Click to expand)"
    >
      <div className="relative">
        <svg
          width={MAP_W}
          height={MAP_H}
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="block h-[92px] w-[110px] sm:h-[138px] sm:w-[164px] rounded-sm bg-[#59463c]"
        >
          {/* Man Sagar Lake (Road-Free Behind Jal Mahal) */}
          <rect
            x={lakeX}
            y={lakeY}
            width={320 * scale}
            height={174 * scale}
            rx={12 * (scale / 0.28)}
            fill="#0d4b7a"
          />
          <text
            x={lakeCenterX}
            y={lakeCenterZ + 12}
            textAnchor="middle"
            fill="#93c5fd"
            fontSize="6.5"
            fontWeight="600"
            letterSpacing="0.8"
          >
            MAN SAGAR
          </text>

          {/* Maota Lake */}
          <ellipse cx={maotaX} cy={maotaZ} rx={38 * scale} ry={24 * scale} fill="#0e5a8a" />

          {/* City Palace Precinct Footprint */}
          <rect
            x={cpBoxX}
            y={cpBoxY}
            width={(CITY_PALACE_BOUNDS.maxX - CITY_PALACE_BOUNDS.minX) * scale}
            height={(CITY_PALACE_BOUNDS.maxZ - CITY_PALACE_BOUNDS.minZ) * scale}
            rx={2 * scale}
            fill="#8b423a"
            stroke="#f5e7c2"
            strokeOpacity="0.6"
            strokeWidth="0.7"
          />

          {/* Jantar Mantar Observatory Footprint */}
          <rect
            x={jmBoxX}
            y={jmBoxY}
            width={(JANTAR_MANTAR_BOUNDS.maxX - JANTAR_MANTAR_BOUNDS.minX) * scale}
            height={(JANTAR_MANTAR_BOUNDS.maxZ - JANTAR_MANTAR_BOUNDS.minZ) * scale}
            rx={2 * scale}
            fill="#6c5137"
            stroke="#dfc07c"
            strokeOpacity="0.75"
            strokeWidth="0.7"
          />

          {/* Pink City Urban Block */}
          <rect
            x={innerX}
            y={innerY}
            width={115 * scale}
            height={119 * scale}
            fill="#7e453b"
          />

          {/* Jawahar Circle Green Park */}
          <circle cx={jawaharX} cy={jawaharY} r={34 * scale} fill="#2e5939" />

          {/* Connected Drivable Road Network */}
          <rect x={amerX} y={amerY} width={332 * scale} height={15 * scale} fill="#252930" />
          <rect x={nsX} y={nsY} width={18 * scale} height={346 * scale} fill="#252930" />
          <rect x={jlnX} y={jlnY} width={18 * scale} height={518 * scale} fill="#252930" />
          <rect x={tripX} y={tripY} width={154 * scale} height={14 * scale} fill="#252930" />
          <rect x={miX} y={miY} width={154 * scale} height={14 * scale} fill="#252930" />
          <rect x={bapuRdX} y={bapuRdY} width={154 * scale} height={14 * scale} fill="#252930" />
          <rect x={westX} y={westY} width={14 * scale} height={154 * scale} fill="#252930" />
          <rect x={statSpurX} y={statSpurY} width={54 * scale} height={24 * scale} fill="#252930" />

          {/* Cobblestone Western Amer Fort Mountain Climb Road */}
          <polyline
            points={climbRoadPoints}
            fill="none"
            stroke="#d6b48c"
            strokeWidth={wideZoom ? 2.1 : 3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Amer Fort Crest */}
          <rect
            x={amerFtX - 6}
            y={amerFtZ - 5}
            width="12"
            height="10"
            rx="1.2"
            fill="#eab308"
            stroke="#fef08a"
            strokeWidth="0.9"
          />
          <text
            x={amerFtX}
            y={amerFtZ - 7}
            textAnchor="middle"
            fill="#fef08a"
            fontSize="5.5"
            fontWeight="700"
          >
            Amer Fort
          </text>

          {/* Jal Mahal Palace */}
          <rect
            x={palX - 5}
            y={palZ - 5}
            width="10"
            height="10"
            rx="1.5"
            fill="#e2aa72"
            stroke="#fff2d6"
            strokeWidth="0.8"
          />
          <text
            x={palX}
            y={palZ - 7}
            textAnchor="middle"
            fill="#fff2d6"
            fontSize="5.5"
            fontWeight="700"
          >
            Jal Mahal
          </text>

          {/* Jal Mahal Royal Garage */}
          <rect
            x={garX - 4.5}
            y={garZ - 3}
            width="9"
            height="6"
            rx="1"
            fill="#334155"
            stroke="#f2b866"
            strokeWidth="0.9"
          />

          {/* City Palace */}
          <rect
            x={cpMarkerX - 4}
            y={cpMarkerZ - 3.5}
            width="8"
            height="7"
            rx="1"
            fill="#b95950"
            stroke="#f5e7c2"
            strokeWidth="0.8"
          />

          {/* Jantar Mantar Sundial */}
          <polygon
            points={`${jmMarkerX},${jmMarkerZ - 4.2} ${jmMarkerX + 4},${jmMarkerZ + 3.4} ${jmMarkerX - 4},${jmMarkerZ + 3.4}`}
            fill="#dfc07c"
            stroke="#a84336"
            strokeWidth="0.8"
          />

          {/* Hawa Mahal */}
          <rect
            x={hawaX - 3.5}
            y={hawaZ - 5}
            width="6"
            height="10"
            rx="1"
            fill="#df8b7b"
            stroke="#fff2d6"
            strokeWidth="0.8"
          />

          {/* Johari, Bapu, Raj Mandir, Statue Circle */}
          <circle cx={johX} cy={johZ} r="2.6" fill="#f5b841" stroke="#141110" strokeWidth="0.6" />
          <circle cx={bapuX} cy={bapuZ} r="2.6" fill="#ec4899" stroke="#141110" strokeWidth="0.6" />
          <rect
            x={rajX - 3.5}
            y={rajZ - 3.5}
            width="7"
            height="7"
            rx="1"
            fill="#f9a8d4"
            stroke="#fff"
            strokeWidth="0.6"
          />
          <circle
            cx={statX}
            cy={statZ}
            r="3.4"
            fill="#f8fafc"
            stroke="#b45309"
            strokeWidth="0.7"
          />

          {/* Toran Dwar, Patrika Gate, GT Central & World Trade Park */}
          <rect
            x={toranX - 2.2}
            y={toranZ - 4}
            width="4.4"
            height="8"
            rx="0.8"
            fill="#f2efe9"
            stroke="#b45309"
            strokeWidth="0.6"
          />
          <rect
            x={patX - 3.5}
            y={patZ - 4.5}
            width="7"
            height="9"
            rx="1"
            fill="#e9846a"
            stroke="#fff2d6"
            strokeWidth="0.7"
          />
          <rect
            x={gtX - 3.5}
            y={gtZ - 4}
            width="7"
            height="8"
            rx="1"
            fill="#38bdf8"
            stroke="#e0f2fe"
            strokeWidth="0.6"
          />
          <rect
            x={wtpX - 4.5}
            y={wtpZ - 5}
            width="9"
            height="10"
            rx="1"
            fill="#3b82f6"
            stroke="#bfdbfe"
            strokeWidth="0.7"
          />

          {/* Pani Puri & Chai Stalls */}
          <circle cx={paniX} cy={paniZ} r="2" fill="#e04f3d" />
          <circle cx={chaiX} cy={chaiZ} r="2" fill="#f2b866" />

          {/* 13 Open Cafes & Shops */}
          {INTERIOR_ZONES.map((shop) => {
            const [sx, sz] = projectPoint(shop.counterX, shop.counterZ, cx, cz, scale);
            return (
              <circle
                key={shop.id}
                cx={sx}
                cy={sz}
                r="1.7"
                fill={shop.id.startsWith('cafe_') ? '#10b981' : '#f59e0b'}
              />
            );
          })}

          {/* JCTSL Bus Route 09A Stops */}
          {BUS_STOP_SPECS.map((stop) => {
            const [bxStop, bzStop] = projectPoint(stop.shelterX, stop.shelterZ, cx, cz, scale);
            return (
              <rect
                key={stop.id}
                x={bxStop - 1.5}
                y={bzStop - 1.5}
                width="3"
                height="3"
                rx="0.6"
                fill="#fb923c"
                stroke="#fff7ed"
                strokeWidth="0.5"
              />
            );
          })}

          {/* Active Route Line & Target Marker */}
          {activeGoal &&
            (() => {
              const [ntx, ntz] = projectPoint(activeGoal.x, activeGoal.z, cx, cz, scale);
              const isCustom = Boolean(hud.customNavTarget);
              return (
                <g>
                  <line
                    x1={MAP_W / 2}
                    y1={MAP_H / 2}
                    x2={ntx}
                    y2={ntz}
                    stroke={isCustom ? '#fb923c' : '#38bdf8'}
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                    strokeOpacity="0.85"
                  />
                  <circle
                    cx={ntx}
                    cy={ntz}
                    r={isCustom ? 4.8 : 5.5}
                    fill={isCustom ? '#f97316' : 'none'}
                    fillOpacity={isCustom ? 0.35 : 0}
                    stroke={isCustom ? '#fff7ed' : '#38bdf8'}
                    strokeWidth="1.2"
                    strokeDasharray={isCustom ? undefined : '2 1.5'}
                  />
                </g>
              );
            })()}

          {/* Parked Vehicles (All 6 at/around Jaipur) */}
          {hud.activeVehicle !== 'activa' && (
            <rect
              x={ax - 2.2}
              y={az - 2.2}
              width="4.4"
              height="4.4"
              rx="1"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="0.9"
            />
          )}
          {hud.activeVehicle !== 'bullet' && (
            <rect
              x={bux - 2.2}
              y={buz - 2.2}
              width="4.4"
              height="4.4"
              rx="1"
              fill="#94a3b8"
              stroke="#0f172a"
              strokeWidth="0.9"
            />
          )}
          {hud.activeVehicle !== 'sportbike' && (
            <rect
              x={bx - 2.2}
              y={bz - 2.2}
              width="4.4"
              height="4.4"
              rx="1"
              fill="#dfb24a"
              stroke="#111215"
              strokeWidth="1"
            />
          )}
          {hud.activeVehicle !== 'auto' && (
            <rect
              x={aux - 2.4}
              y={auz - 2.4}
              width="4.8"
              height="4.8"
              rx="1"
              fill="#22c55e"
              stroke="#fef08a"
              strokeWidth="0.8"
            />
          )}
          {hud.activeVehicle !== 'thar' && (
            <rect
              x={tx - 3}
              y={tz - 3}
              width="6"
              height="6"
              rx="1"
              fill="#dc2626"
              stroke="#fef2f2"
              strokeWidth="0.9"
            />
          )}
          {hud.activeVehicle !== 'bus' && (
            <rect
              x={busx - 3.6}
              y={busz - 2.6}
              width="7.2"
              height="5.2"
              rx="1"
              fill="#ea580c"
              stroke="#fff7ed"
              strokeWidth="0.9"
            />
          )}

          {/* Player Real-Time Position & Heading Arrow */}
          <g transform={`translate(${MAP_W / 2}, ${MAP_H / 2}) rotate(${headingDeg})`}>
            <polygon
              points="0,-5.5 4,4.2 0,2 -4,4.2"
              fill="#38bdf8"
              stroke="#ffffff"
              strokeWidth="0.9"
            />
          </g>
        </svg>

        {/* Map Zoom & Expand Buttons */}
        <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setWideZoom((z) => !z);
            }}
            title={wideZoom ? 'Zoom In MiniMap' : 'Zoom Out MiniMap'}
            className="flex h-5 w-5 items-center justify-center rounded border border-[#f2b866]/40 bg-[#141110]/90 text-[#f2b866] hover:bg-[#241c18] cursor-pointer"
          >
            {wideZoom ? <ZoomIn className="h-3 w-3" /> : <ZoomOut className="h-3 w-3" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFullMap?.();
            }}
            title="Open Full Zoomable Map (M)"
            className="flex h-5 w-5 items-center justify-center rounded border border-[#f2b866]/40 bg-[#141110]/90 text-[#f2b866] hover:bg-[#241c18] cursor-pointer"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-between px-0.5 text-[9px] text-[#faf6f0]/75">
        <span className="flex items-center gap-1">
          <Compass className="h-2.5 w-2.5 text-[#f2b866]" />
          <span className="sm:hidden">MAP</span>
          <span className="hidden sm:inline">MAP (M)</span>
        </span>
        <span className="hidden sm:inline font-mono tabular-nums">
          {Math.round(hud.playerX)}, {Math.round(hud.playerZ)}
        </span>
      </div>
    </div>
  );
}
