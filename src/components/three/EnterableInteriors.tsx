import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import {
  AMER_COURTYARD_Y,
  PROMENADE_Y,
  ROAD_Y,
  SPRINT_START_AMER,
  SPRINT_START_JLN,
} from '../../world/colliders';
import {
  createBandhaniFabricTexture,
  createCafeMenuBoardTexture,
  createPinkCityBazaarSignTexture,
  createPromenadeStoneTexture,
  createRajasthaniWallArtTexture,
  createSignTexture,
} from '../../world/textures';

interface EnterableInteriorsProps {
  timeOfDay: TimeOfDay;
}

/**
 * Reusable Walk-In Interior Room Shell with Real Open Doorway, Rajasthani Bistro Decor,
 * Overhead Chalkboard Menu, Folk Paintings, Marigold Toran, Dine-In Table & Counter Ring.
 */
function CafeInteriorRoom({
  centerX,
  centerZ,
  doorSide,
  signTex,
  menuBoardTex,
  artTexA,
  artTexB,
  accentColor,
  tileMat,
  wallMat,
  terracottaMat,
  glassMat,
  woodMat,
  steelMat,
  brassMat,
  lampMat,
  ringMat,
  tableRingMat,
  marigoldMat,
}: {
  centerX: number;
  centerZ: number;
  doorSide: 'west' | 'east';
  signTex: THREE.CanvasTexture;
  menuBoardTex: THREE.CanvasTexture;
  artTexA: THREE.CanvasTexture;
  artTexB: THREE.CanvasTexture;
  accentColor: string;
  tileMat: THREE.Material;
  wallMat: THREE.Material;
  terracottaMat: THREE.Material;
  glassMat: THREE.Material;
  woodMat: THREE.Material;
  steelMat: THREE.Material;
  brassMat: THREE.Material;
  lampMat: THREE.Material;
  ringMat: THREE.Material;
  tableRingMat: THREE.Material;
  marigoldMat: THREE.Material;
}) {
  const dir = doorSide === 'west' ? -1 : 1; // front wall relative to centerX
  const frontX = dir * 5.0;
  const backX = -dir * 5.0;
  const counterX = -dir * 2.8;
  const interactOffsetX = -dir * 0.2;
  const faceDoorRotY = doorSide === 'west' ? -Math.PI / 2 : Math.PI / 2;
  const faceBackRotY = doorSide === 'west' ? Math.PI / 2 : -Math.PI / 2;

  return (
    <group position={[centerX, PROMENADE_Y, centerZ]}>
      {/* Interior Checkered Floor & Ceiling */}
      <mesh position={[0, 0.04, 0]} material={tileMat} receiveShadow>
        <boxGeometry args={[10.2, 0.08, 11.2]} />
      </mesh>
      <mesh position={[0, 4.15, 0]} material={wallMat} castShadow>
        <boxGeometry args={[10.6, 0.32, 11.6]} />
      </mesh>

      {/* Back & Side Walls */}
      <mesh position={[backX, 2.05, 0]} material={wallMat} receiveShadow>
        <boxGeometry args={[0.35, 4.1, 11.2]} />
      </mesh>
      <mesh position={[0, 2.05, -5.5]} material={wallMat} receiveShadow>
        <boxGeometry args={[10.2, 4.1, 0.35]} />
      </mesh>
      <mesh position={[0, 2.05, 5.5]} material={wallMat} receiveShadow>
        <boxGeometry args={[10.2, 4.1, 0.35]} />
      </mesh>

      {/* Warm Terracotta Sandstone Wainscoting & Rajasthani Wall Arch Mouldings */}
      <mesh position={[backX + dir * 0.19, 0.62, 0]} material={terracottaMat}>
        <boxGeometry args={[0.06, 1.15, 10.7]} />
      </mesh>
      <mesh position={[0, 0.62, -5.3]} material={terracottaMat}>
        <boxGeometry args={[9.7, 1.15, 0.06]} />
      </mesh>
      <mesh position={[0, 0.62, 5.3]} material={terracottaMat}>
        <boxGeometry args={[9.7, 1.15, 0.06]} />
      </mesh>
      {[-3.4, 0, 3.4].map((az, idx) => (
        <mesh key={`arch-${idx}`} position={[backX + dir * 0.2, 2.45, az]} material={terracottaMat}>
          <boxGeometry args={[0.08, 2.2, 0.28]} />
        </mesh>
      ))}

      {/* Front Glass Curtain Walls Leaving Open Center Doorway (Z: -1.8..+1.8) */}
      <mesh position={[frontX, 2.05, -3.65]} material={glassMat}>
        <boxGeometry args={[0.2, 4.0, 3.6]} />
      </mesh>
      <mesh position={[frontX, 2.05, 3.65]} material={glassMat}>
        <boxGeometry args={[0.2, 4.0, 3.6]} />
      </mesh>
      <mesh position={[frontX, 3.55, 0]} material={steelMat}>
        <boxGeometry args={[0.28, 1.0, 3.7]} />
      </mesh>
      {/* Swung-open glass door leaves */}
      <mesh position={[frontX - dir * 0.65, 1.5, -1.85]} material={steelMat}>
        <boxGeometry args={[1.1, 2.8, 0.1]} />
      </mesh>
      <mesh position={[frontX - dir * 0.65, 1.5, 1.85]} material={steelMat}>
        <boxGeometry args={[1.1, 2.8, 0.1]} />
      </mesh>

      {/* Festive Marigold Toran Garland Across Doorway Lintel & Ceiling Beam */}
      {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((gz, gi) => (
        <mesh
          key={`toran-${gi}`}
          position={[frontX - dir * 0.18, 2.95 - Math.abs(gz) * 0.08, gz]}
          material={marigoldMat}
        >
          <sphereGeometry args={[0.14, 8, 6]} />
        </mesh>
      ))}
      {[-3.2, -1.6, 0, 1.6, 3.2].map((gz, gi) => (
        <mesh
          key={`ct-toran-${gi}`}
          position={[counterX + dir * 0.2, 3.88, gz]}
          material={marigoldMat}
        >
          <sphereGeometry args={[0.13, 8, 6]} />
        </mesh>
      ))}

      {/* Exterior Fascia Signboard above entrance */}
      <mesh position={[frontX + dir * 0.22, 4.55, 0]} rotation={[0, faceDoorRotY, 0]}>
        <planeGeometry args={[7.4, 1.75]} />
        <meshStandardMaterial map={signTex} roughness={0.4} />
      </mesh>

      {/* Hanging Overhead Cafe Menu Board Facing Entrance */}
      <mesh position={[counterX + dir * 0.15, 3.18, 0]} rotation={[0, faceBackRotY, 0]}>
        <planeGeometry args={[3.9, 1.65]} />
        <meshStandardMaterial map={menuBoardTex} roughness={0.42} />
      </mesh>
      <mesh position={[counterX + dir * 0.15, 3.18, 0]} rotation={[0, faceDoorRotY, 0]}>
        <planeGeometry args={[3.9, 1.65]} />
        <meshStandardMaterial map={menuBoardTex} roughness={0.42} />
      </mesh>

      {/* Framed Rajasthani Miniature Folk Paintings on Side Walls */}
      <mesh position={[-dir * 0.4, 2.35, -5.24]}>
        <planeGeometry args={[1.45, 1.8]} />
        <meshStandardMaterial map={artTexA} roughness={0.45} />
      </mesh>
      <mesh position={[-dir * 0.4, 2.35, 5.24]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.45, 1.8]} />
        <meshStandardMaterial map={artTexB} roughness={0.45} />
      </mesh>

      {/* Service Espresso Counter + Pastry Glass Case + Espresso Machine + Clay Kulhads */}
      <mesh position={[counterX, 0.52, 0]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[1.45, 1.04, 7.6]} />
      </mesh>
      <mesh position={[counterX + dir * 0.15, 1.35, -1.4]} material={glassMat}>
        <boxGeometry args={[0.9, 0.65, 2.2]} />
      </mesh>
      <mesh position={[counterX, 1.32, 1.4]} material={steelMat}>
        <boxGeometry args={[0.85, 0.58, 1.35]} />
      </mesh>
      {[-2.8, -0.2, 2.6].map((mz, mi) => (
        <mesh key={`matka-${mi}`} position={[backX + dir * 0.72, 1.32, mz]} material={terracottaMat}>
          <sphereGeometry args={[0.24, 10, 8]} />
        </mesh>
      ))}
      <mesh position={[counterX + dir * 0.25, 1.18, 0.1]} material={brassMat}>
        <cylinderGeometry args={[0.16, 0.12, 0.26, 10]} />
      </mesh>

      {/* Barista NPC in Traditional Rajasthani Turban Standing Behind Counter */}
      <group position={[counterX - dir * 1.15, 0.08, 0.3]}>
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.22, 0.26, 0.95, 8]} />
          <meshStandardMaterial color={accentColor} roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.58, 0]}>
          <sphereGeometry args={[0.18, 10, 8]} />
          <meshStandardMaterial color="#b77b56" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.74, 0]}>
          <cylinderGeometry args={[0.21, 0.22, 0.14, 10]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.72} />
        </mesh>
      </group>

      {/* Indoor Bistro Seating Tables + Chairs, Ceramic Cups & Brass Pendant Lamps */}
      {[-3.4, 3.4].map((tz, i) => (
        <group key={`intbl-${i}`} position={[dir * 1.4, 0.08, tz]}>
          <mesh position={[0, 0.38, 0]} material={steelMat}>
            <cylinderGeometry args={[0.05, 0.08, 0.76, 6]} />
          </mesh>
          <mesh position={[0, 0.78, 0]} material={woodMat}>
            <cylinderGeometry args={[0.62, 0.62, 0.06, 12]} />
          </mesh>
          <mesh position={[-0.22, 0.86, 0.14]} material={lampMat}>
            <cylinderGeometry args={[0.06, 0.05, 0.1, 8]} />
          </mesh>
          <mesh position={[0.24, 0.86, -0.16]} material={lampMat}>
            <cylinderGeometry args={[0.06, 0.05, 0.1, 8]} />
          </mesh>
          {[-0.85, 0.85].map((cz, ci) => (
            <group key={`ch-${ci}`} position={[0, 0, cz]}>
              <mesh position={[0, 0.42, 0]} material={woodMat}>
                <boxGeometry args={[0.42, 0.06, 0.42]} />
              </mesh>
              <mesh position={[0, 0.21, 0]} material={steelMat}>
                <cylinderGeometry args={[0.04, 0.18, 0.42, 6]} />
              </mesh>
              <mesh position={[0, 0.7, cz < 0 ? -0.18 : 0.18]} material={woodMat}>
                <boxGeometry args={[0.42, 0.52, 0.06]} />
              </mesh>
            </group>
          ))}
          {/* Hanging Brass Shade Pendant Lamp */}
          <mesh position={[0, 3.45, 0]} material={brassMat}>
            <coneGeometry args={[0.32, 0.26, 10, 1, true]} />
          </mesh>
          <mesh position={[0, 3.28, 0]} material={lampMat}>
            <sphereGeometry args={[0.16, 8, 8]} />
          </mesh>
        </group>
      ))}

      {/* Dine-In Reserved Table Indicator Ring on North Table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[dir * 1.4, 0.11, -3.4]} material={tableRingMat}>
        <ringGeometry args={[0.72, 0.9, 24]} />
      </mesh>

      {/* Glowing Counter E-Prompt Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[interactOffsetX, 0.11, 0]} material={ringMat}>
        <ringGeometry args={[0.65, 0.85, 24]} />
      </mesh>
    </group>
  );
}

/**
 * North/South-facing Walk-In Jaipur Shop or Cafe Interior Shell with exact collider-aligned walls,
 * doorway marigold garlands, overhead chalkboard menu, Rajasthani folk art, vendor & dine-in table.
 */
function NorthSouthShopInterior({
  centerX,
  centerZ,
  baseY = PROMENADE_Y,
  doorSide,
  roomW = 11.0,
  roomD = 10.5,
  interactLocalX = 0,
  interactLocalZ = 0,
  tableLocal,
  signTex,
  menuBoardTex,
  artTexA,
  artTexB,
  accentColor,
  turbanColor = '#f59e0b',
  tileMat,
  wallMat,
  terracottaMat,
  glassMat,
  woodMat,
  steelMat,
  brassMat,
  lampMat,
  ringMat,
  tableRingMat,
  marigoldMat,
  bluePotteryMat,
  bandhaniTexA,
  bandhaniTexB,
  isCafe = true,
}: {
  centerX: number;
  centerZ: number;
  baseY?: number;
  doorSide: 'north' | 'south';
  roomW?: number;
  roomD?: number;
  interactLocalX?: number;
  interactLocalZ?: number;
  tableLocal?: [number, number];
  signTex: THREE.CanvasTexture;
  menuBoardTex: THREE.CanvasTexture;
  artTexA: THREE.CanvasTexture;
  artTexB: THREE.CanvasTexture;
  accentColor: string;
  turbanColor?: string;
  tileMat: THREE.Material;
  wallMat: THREE.Material;
  terracottaMat: THREE.Material;
  glassMat: THREE.Material;
  woodMat: THREE.Material;
  steelMat: THREE.Material;
  brassMat: THREE.Material;
  lampMat: THREE.Material;
  ringMat: THREE.Material;
  tableRingMat: THREE.Material;
  marigoldMat: THREE.Material;
  bluePotteryMat: THREE.Material;
  bandhaniTexA: THREE.CanvasTexture;
  bandhaniTexB: THREE.CanvasTexture;
  isCafe?: boolean;
}) {
  const dirZ = doorSide === 'south' ? 1 : -1;
  const halfW = roomW * 0.5;
  const halfD = roomD * 0.5;
  const frontZ = dirZ * (halfD - 0.15);
  const backZ = -dirZ * (halfD - 0.15);
  const counterZ = -dirZ * (halfD - 2.2);
  const doorFaceRotY = doorSide === 'south' ? 0 : Math.PI;
  const backFaceRotY = doorSide === 'south' ? 0 : Math.PI;
  const frontPanelW = (roomW - 3.6) * 0.5;
  const frontPanelX = 1.8 + frontPanelW * 0.5;

  return (
    <group position={[centerX, baseY, centerZ]}>
      {/* Floor & Roof Slab */}
      <mesh position={[0, 0.04, 0]} material={tileMat} receiveShadow>
        <boxGeometry args={[roomW, 0.08, roomD]} />
      </mesh>
      <mesh position={[0, 4.15, 0]} material={wallMat} castShadow>
        <boxGeometry args={[roomW + 0.4, 0.32, roomD + 0.4]} />
      </mesh>

      {/* Back & Side Walls */}
      <mesh position={[0, 2.05, backZ]} material={wallMat} receiveShadow>
        <boxGeometry args={[roomW, 4.1, 0.35]} />
      </mesh>
      <mesh position={[-halfW + 0.15, 2.05, 0]} material={wallMat} receiveShadow>
        <boxGeometry args={[0.35, 4.1, roomD]} />
      </mesh>
      <mesh position={[halfW - 0.15, 2.05, 0]} material={wallMat} receiveShadow>
        <boxGeometry args={[0.35, 4.1, roomD]} />
      </mesh>

      {/* Warm Terracotta Wainscoting & Wall Paintings */}
      <mesh position={[0, 0.6, backZ + dirZ * 0.2]} material={terracottaMat}>
        <boxGeometry args={[roomW - 0.8, 1.1, 0.06]} />
      </mesh>
      <mesh position={[-halfW + 0.38, 2.35, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.45, 1.8]} />
        <meshStandardMaterial map={artTexA} roughness={0.45} />
      </mesh>
      <mesh position={[halfW - 0.38, 2.35, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.45, 1.8]} />
        <meshStandardMaterial map={artTexB} roughness={0.45} />
      </mesh>

      {/* Front Wall / Glass Windows Leaving Open 3.6m Center Doorway */}
      <mesh position={[-frontPanelX, 2.05, frontZ]} material={isCafe ? glassMat : wallMat}>
        <boxGeometry args={[frontPanelW, 4.05, 0.28]} />
      </mesh>
      <mesh position={[frontPanelX, 2.05, frontZ]} material={isCafe ? glassMat : wallMat}>
        <boxGeometry args={[frontPanelW, 4.05, 0.28]} />
      </mesh>
      <mesh position={[0, 3.55, frontZ]} material={isCafe ? steelMat : wallMat}>
        <boxGeometry args={[3.7, 1.0, 0.34]} />
      </mesh>

      {/* Festive Marigold Toran Garland at Doorway & Counter */}
      {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((gx, gi) => (
        <mesh
          key={`ns-tor-${gi}`}
          position={[gx, 2.95 - Math.abs(gx) * 0.08, frontZ - dirZ * 0.22]}
          material={marigoldMat}
        >
          <sphereGeometry args={[0.14, 8, 6]} />
        </mesh>
      ))}
      {[-3.0, -1.5, 0, 1.5, 3.0].map((gx, gi) => (
        <mesh
          key={`ns-ct-${gi}`}
          position={[gx, 3.86, counterZ + dirZ * 0.25]}
          material={marigoldMat}
        >
          <sphereGeometry args={[0.13, 8, 6]} />
        </mesh>
      ))}

      {/* Exterior Signboard facing outside */}
      <mesh position={[0, 4.55, frontZ + dirZ * 0.28]} rotation={[0, doorFaceRotY, 0]}>
        <planeGeometry args={[7.4, 1.8]} />
        <meshStandardMaterial map={signTex} roughness={0.42} />
      </mesh>

      {/* Hanging Overhead Menu Board facing doorway */}
      <mesh position={[0, 3.16, counterZ + dirZ * 0.15]} rotation={[0, backFaceRotY, 0]}>
        <planeGeometry args={[3.9, 1.65]} />
        <meshStandardMaterial map={menuBoardTex} roughness={0.42} />
      </mesh>

      {/* Service Counter + Product Props */}
      <mesh position={[0, 0.52, counterZ]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[7.2, 1.04, 1.4]} />
      </mesh>
      {isCafe ? (
        <>
          <mesh position={[-1.4, 1.35, counterZ + dirZ * 0.1]} material={glassMat}>
            <boxGeometry args={[2.1, 0.62, 0.9]} />
          </mesh>
          <mesh position={[1.5, 1.32, counterZ]} material={steelMat}>
            <boxGeometry args={[1.3, 0.56, 0.85]} />
          </mesh>
          <mesh position={[0.1, 1.2, counterZ + dirZ * 0.22]} material={brassMat}>
            <cylinderGeometry args={[0.18, 0.14, 0.28, 10]} />
          </mesh>
        </>
      ) : (
        <>
          {[-2.4, -0.8, 0.8, 2.4].map((px, pi) => (
            <mesh
              key={`craft-${pi}`}
              position={[px, 1.24, counterZ]}
              material={pi % 2 === 0 ? bluePotteryMat : brassMat}
            >
              <cylinderGeometry args={[0.2, 0.15, 0.42, 10]} />
            </mesh>
          ))}
          {[-2.6, 2.6].map((bx, bi) => (
            <mesh key={`bdh-${bi}`} position={[bx, 2.25, backZ + dirZ * 0.35]}>
              <boxGeometry args={[0.95, 2.1, 0.1]} />
              <meshStandardMaterial
                map={bi === 0 ? bandhaniTexA : bandhaniTexB}
                roughness={0.82}
              />
            </mesh>
          ))}
        </>
      )}

      {/* Shopkeeper / Barista NPC Behind Counter */}
      <group position={[0, 0.08, counterZ - dirZ * 1.15]}>
        <mesh position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.23, 0.27, 0.95, 8]} />
          <meshStandardMaterial color={accentColor} roughness={0.76} />
        </mesh>
        <mesh position={[0, 1.58, 0]}>
          <sphereGeometry args={[0.18, 10, 8]} />
          <meshStandardMaterial color="#b77b56" roughness={0.68} />
        </mesh>
        <mesh position={[0, 1.74, 0]}>
          <cylinderGeometry args={[0.21, 0.22, 0.14, 10]} />
          <meshStandardMaterial color={turbanColor} roughness={0.72} />
        </mesh>
      </group>

      {/* Pendant Brass Lamp */}
      <mesh position={[0, 3.65, 0]} material={brassMat}>
        <coneGeometry args={[0.34, 0.28, 10, 1, true]} />
      </mesh>
      <mesh position={[0, 3.45, 0]} material={lampMat}>
        <sphereGeometry args={[0.2, 8, 8]} />
      </mesh>

      {/* Optional Dine-In Table & Green Seat Ring */}
      {tableLocal && (
        <>
          <group position={[tableLocal[0], 0.08, tableLocal[1]]}>
            <mesh position={[0, 0.38, 0]} material={steelMat}>
              <cylinderGeometry args={[0.05, 0.08, 0.76, 6]} />
            </mesh>
            <mesh position={[0, 0.78, 0]} material={woodMat}>
              <cylinderGeometry args={[0.62, 0.62, 0.06, 12]} />
            </mesh>
            <mesh position={[-0.2, 0.87, 0.12]} material={lampMat}>
              <cylinderGeometry args={[0.06, 0.05, 0.12, 8]} />
            </mesh>
            <mesh position={[0.22, 0.85, -0.14]} material={brassMat}>
              <cylinderGeometry args={[0.15, 0.13, 0.04, 10]} />
            </mesh>
            {[-0.85, 0.85].map((cz, ci) => (
              <group key={`nst-ch-${ci}`} position={[0, 0, cz]}>
                <mesh position={[0, 0.42, 0]} material={woodMat}>
                  <boxGeometry args={[0.42, 0.06, 0.42]} />
                </mesh>
                <mesh position={[0, 0.21, 0]} material={steelMat}>
                  <cylinderGeometry args={[0.04, 0.18, 0.42, 6]} />
                </mesh>
                <mesh position={[0, 0.7, cz < 0 ? -0.18 : 0.18]} material={woodMat}>
                  <boxGeometry args={[0.42, 0.52, 0.06]} />
                </mesh>
              </group>
            ))}
          </group>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[tableLocal[0], 0.11, tableLocal[1]]}
            material={tableRingMat}
          >
            <ringGeometry args={[0.72, 0.9, 24]} />
          </mesh>
        </>
      )}

      {/* Glowing Counter E-Prompt Ring */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[interactLocalX, 0.11, interactLocalZ]}
        material={ringMat}
      >
        <ringGeometry args={[0.65, 0.85, 24]} />
      </mesh>
    </group>
  );
}

export function EnterableInteriors({ timeOfDay }: EnterableInteriorsProps) {
  const textures = useMemo(() => {
    const tileStone = createPromenadeStoneTexture(4, 4);
    const bandhaniRed = createBandhaniFabricTexture('#be123c', '#facc15');
    const bandhaniBlue = createBandhaniFabricTexture('#0369a1', '#fde047');

    const wtpCafeSign = createSignTexture(
      'ROASTERY COFFEE CO.',
      'WTP PLAZA · WALK-IN BISTRO',
      '#1e293b',
      '#38bdf8',
      '#f8fafc',
    );
    const gtCafeSign = createSignTexture(
      'GT CENTRAL BREW',
      'GAURAV TOWER · COFFEE & SNACKS',
      '#0f172a',
      '#f59e0b',
      '#f8fafc',
    );
    const jlnCafeSign = createSignTexture(
      'JAIPUR BREW & BITES',
      'JLN MARG · ARTISAN CAFE',
      '#271812',
      '#f59e0b',
      '#fffbeb',
    );
    const johariSign = createPinkCityBazaarSignTexture(
      'जौहरी बाज़ार · ब्लू पॉटरी',
      'JOHARI JEWELS & BLUE POTTERY',
    );
    const bapuSign = createPinkCityBazaarSignTexture(
      'बापू बाज़ार · मोजरी व बंधेज',
      'BAPU MOJARI & BANDHEJ HOUSE',
    );
    const lassiSign = createPinkCityBazaarSignTexture(
      'लस्सीवाला · मिष्ठान भंडार',
      'MI ROAD LASSIWALA & MITHAI',
    );

    const jalMahalSign = createPinkCityBazaarSignTexture(
      'जल महल लेकसाइड चाय व कुल्फी',
      'JAL MAHAL CHAI & KULFI HOUSE',
    );
    const amerSign = createPinkCityBazaarSignTexture(
      'आमेर जलेब चौक शाही एम्पोरियम',
      'AMER JALEB CHOWK ROYAL EMPORIUM',
    );
    const hawaCafeSign = createPinkCityBazaarSignTexture(
      'हवा महल विंडव्यू कैफ़े',
      'HAWA WINDVIEW HERITAGE CAFE',
    );
    const tripoliaSign = createPinkCityBazaarSignTexture(
      'त्रिपोलिया पीतल एवं मसाला बाजार',
      'TRIPOLIA BRASSWARE & SPICES',
    );
    const rajMandirShopSign = createPinkCityBazaarSignTexture(
      'पांच बत्ती कचौड़ी व स्नैक्स',
      'PANCH BATTI KACHORI & SNACKS',
    );
    const statueCafeSign = createSignTexture(
      'STATUE CIRCLE COFFEE',
      'FROTHY COLD COFFEE & CHAAT',
      '#1e293b',
      '#f59e0b',
      '#fffbeb',
    );
    const patrikaShopSign = createPinkCityBazaarSignTexture(
      'पत्रिका गेट राजस्थानी कला केंद्र',
      'PATRIKA ARTISANS BLOCK-PRINT STUDIO',
    );

    const cafeMenuBoard = createCafeMenuBoardTexture(
      'JAIPUR BISTRO MENU',
      [
        { label: 'Cold Coffee', price: '₹140' },
        { label: 'Kulhad Chai', price: '₹60' },
        { label: 'Butter Croissant', price: '₹180' },
        { label: 'Paneer Sandwich', price: '₹220' },
      ],
      '#f59e0b',
    );
    const lassiMenuBoard = createCafeMenuBoardTexture(
      'LASSIWALA & MITHAI',
      [
        { label: 'Kulhad Lassi', price: '₹80' },
        { label: 'Kesari Ghewar', price: '₹650' },
        { label: 'Pyaaz Kachori', price: '₹55' },
        { label: 'Masala Chai', price: '₹60' },
      ],
      '#fde047',
    );
    const chaatMenuBoard = createCafeMenuBoardTexture(
      'SNACKS, KULFI & THALI',
      [
        { label: 'Pyaaz Kachori', price: '₹55' },
        { label: 'Kesar Mawa Kachori', price: '₹95' },
        { label: 'Gulab Kulfi Falooda', price: '₹130' },
        { label: 'Dal Baati Thali', price: '₹340' },
      ],
      '#f97316',
    );
    const craftMenuBoard = createCafeMenuBoardTexture(
      'HERITAGE CRAFTS',
      [
        { label: 'Blue Pottery Vase', price: '₹950' },
        { label: 'Engraved Brass Diya', price: '₹780' },
        { label: 'Block-Print Jacket', price: '₹1,450' },
        { label: 'Meenakari Jhumka', price: '₹680' },
      ],
      '#f2b866',
    );
    const wallArt0 = createRajasthaniWallArtTexture(0);
    const wallArt1 = createRajasthaniWallArtTexture(1);
    const wallArt2 = createRajasthaniWallArtTexture(2);

    return {
      tileStone,
      bandhaniRed,
      bandhaniBlue,
      wtpCafeSign,
      gtCafeSign,
      jlnCafeSign,
      johariSign,
      bapuSign,
      lassiSign,
      jalMahalSign,
      amerSign,
      hawaCafeSign,
      tripoliaSign,
      rajMandirShopSign,
      statueCafeSign,
      patrikaShopSign,
      cafeMenuBoard,
      lassiMenuBoard,
      chaatMenuBoard,
      craftMenuBoard,
      wallArt0,
      wallArt1,
      wallArt2,
    };
  }, []);

  const materials = useMemo(() => {
    const tileMat = new THREE.MeshStandardMaterial({ map: textures.tileStone, roughness: 0.72 });
    const cafeWallMat = new THREE.MeshStandardMaterial({ color: '#ede4d8', roughness: 0.75 });
    const pinkWallMat = new THREE.MeshStandardMaterial({ color: '#d88575', roughness: 0.8 });
    const terracottaMat = new THREE.MeshStandardMaterial({ color: '#9a432d', roughness: 0.82 });
    const marigoldMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.65 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#bfe8ff',
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.25,
    });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#5c3822', roughness: 0.78 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.3, metalness: 0.78 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.26, metalness: 0.85 });
    const bluePotteryMat = new THREE.MeshStandardMaterial({ color: '#0369a1', roughness: 0.35 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: '#fff6db',
      emissive: new THREE.Color('#ffbd5c'),
      emissiveIntensity: 1.6,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#f2b866',
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const tableRingMat = new THREE.MeshBasicMaterial({
      color: '#10b981',
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const sprintMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const sprintGoldMat = new THREE.MeshBasicMaterial({
      color: '#f59e0b',
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });

    return {
      tileMat,
      cafeWallMat,
      pinkWallMat,
      terracottaMat,
      marigoldMat,
      glassMat,
      woodMat,
      steelMat,
      brassMat,
      bluePotteryMat,
      lampMat,
      ringMat,
      tableRingMat,
      sprintMat,
      sprintGoldMat,
    };
  }, [textures]);

  useEffect(() => {
    materials.lampMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 2.8 : timeOfDay === 'sunset' ? 1.9 : 1.0;
  }, [timeOfDay, materials.lampMat]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  return (
    <group>
      {/* 1. ROASTERY COFFEE CO. — WTP NORTH PLAZA (X: 183.5..193.5, Z: 790.5..801.5) */}
      <CafeInteriorRoom
        centerX={188.5}
        centerZ={796.0}
        doorSide="west"
        signTex={textures.wtpCafeSign}
        menuBoardTex={textures.cafeMenuBoard}
        artTexA={textures.wallArt0}
        artTexB={textures.wallArt1}
        accentColor="#0284c7"
        tileMat={materials.tileMat}
        wallMat={materials.cafeWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
      />

      {/* 2. GT CENTRAL BREW & BISTRO (X: 125..135, Z: 839.5..850.5) */}
      <CafeInteriorRoom
        centerX={130.0}
        centerZ={845.0}
        doorSide="east"
        signTex={textures.gtCafeSign}
        menuBoardTex={textures.cafeMenuBoard}
        artTexA={textures.wallArt1}
        artTexB={textures.wallArt2}
        accentColor="#d97706"
        tileMat={materials.tileMat}
        wallMat={materials.cafeWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
      />

      {/* 3. JAIPUR BREW & BITES — JLN MARG (X: 185.5..195.5, Z: 576.5..587.5) */}
      <CafeInteriorRoom
        centerX={190.5}
        centerZ={582.0}
        doorSide="west"
        signTex={textures.jlnCafeSign}
        menuBoardTex={textures.cafeMenuBoard}
        artTexA={textures.wallArt2}
        artTexB={textures.wallArt0}
        accentColor="#b45309"
        tileMat={materials.tileMat}
        wallMat={materials.cafeWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
      />

      {/* 4. JOHARI BAZAAR JEWELS & BLUE POTTERY (X: 141.5..151, Z: 284.5..295.5, doorway East) */}
      <group position={[146.25, PROMENADE_Y, 290.0]}>
        <mesh position={[0, 0.04, 0]} material={materials.tileMat} receiveShadow>
          <boxGeometry args={[9.6, 0.08, 11.2]} />
        </mesh>
        <mesh position={[0, 4.15, 0]} material={materials.pinkWallMat} castShadow>
          <boxGeometry args={[9.8, 0.32, 11.4]} />
        </mesh>
        <mesh position={[-4.7, 2.05, 0]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.35, 4.1, 11.0]} />
        </mesh>
        <mesh position={[0, 2.05, -5.4]} material={materials.pinkWallMat}>
          <boxGeometry args={[9.5, 4.1, 0.35]} />
        </mesh>
        <mesh position={[0, 2.05, 5.4]} material={materials.pinkWallMat}>
          <boxGeometry args={[9.5, 4.1, 0.35]} />
        </mesh>
        <mesh position={[4.6, 2.05, -3.65]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.45, 4.1, 3.6]} />
        </mesh>
        <mesh position={[4.6, 2.05, 3.65]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.45, 4.1, 3.6]} />
        </mesh>
        <mesh position={[4.6, 3.55, 0]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.45, 1.0, 3.7]} />
        </mesh>
        {/* Terracotta Wainscoting & Rajasthani Folk Paintings */}
        <mesh position={[-4.48, 0.6, 0]} material={materials.terracottaMat}>
          <boxGeometry args={[0.06, 1.1, 10.4]} />
        </mesh>
        <mesh position={[0, 2.35, -5.18]}>
          <planeGeometry args={[1.45, 1.8]} />
          <meshStandardMaterial map={textures.wallArt0} roughness={0.45} />
        </mesh>
        <mesh position={[0, 2.35, 5.18]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.45, 1.8]} />
          <meshStandardMaterial map={textures.wallArt1} roughness={0.45} />
        </mesh>
        {/* Hanging Overhead Craft Menu Board */}
        <mesh position={[-2.5, 3.15, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[3.9, 1.65]} />
          <meshStandardMaterial map={textures.craftMenuBoard} roughness={0.42} />
        </mesh>
        {/* Marigold Toran Garland at Entrance */}
        {[-1.4, -0.7, 0, 0.7, 1.4].map((gz, gi) => (
          <mesh key={`jtor-${gi}`} position={[4.3, 2.95 - Math.abs(gz) * 0.08, gz]} material={materials.marigoldMat}>
            <sphereGeometry args={[0.14, 8, 6]} />
          </mesh>
        ))}
        {/* Uniform White Pink City Signboard */}
        <mesh position={[4.95, 4.55, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[7.4, 2.0]} />
          <meshStandardMaterial map={textures.johariSign} roughness={0.45} />
        </mesh>
        {/* Jewellery Glass Display Counter + Blue Pottery Vases */}
        <mesh position={[-2.6, 0.5, 0]} material={materials.woodMat} castShadow>
          <boxGeometry args={[1.5, 1.0, 7.2]} />
        </mesh>
        <mesh position={[-2.6, 1.25, 0]} material={materials.glassMat}>
          <boxGeometry args={[1.3, 0.5, 6.8]} />
        </mesh>
        {[-2.4, -0.8, 0.8, 2.4].map((pz, i) => (
          <mesh key={`bp-${i}`} position={[-4.0, 1.8, pz]} material={materials.bluePotteryMat}>
            <cylinderGeometry args={[0.22, 0.16, 0.52, 10]} />
          </mesh>
        ))}
        {/* Shopkeeper NPC in traditional turban */}
        <group position={[-3.7, 0.08, 0]}>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.95, 8]} />
            <meshStandardMaterial color="#f5e6d3" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.58, 0]}>
            <sphereGeometry args={[0.18, 10, 8]} />
            <meshStandardMaterial color="#b77b56" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.74, 0]}>
            <cylinderGeometry args={[0.21, 0.22, 0.14, 10]} />
            <meshStandardMaterial color="#d97706" roughness={0.75} />
          </mesh>
        </group>
        <mesh position={[0, 3.65, 0]} material={materials.brassMat}>
          <coneGeometry args={[0.34, 0.28, 10, 1, true]} />
        </mesh>
        <mesh position={[0, 3.45, 0]} material={materials.lampMat}>
          <sphereGeometry args={[0.2, 8, 8]} />
        </mesh>
        {/* Shop Customer Seating Bench inside Johari Emporium */}
        <mesh position={[1.4, 0.32, 3.6]} material={materials.woodMat}>
          <boxGeometry args={[1.4, 0.48, 0.55]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.35, 0.11, 0]} material={materials.ringMat}>
          <ringGeometry args={[0.65, 0.85, 24]} />
        </mesh>
      </group>

      {/* 5. BAPU BAZAAR MOJARI & BANDHEJ HOUSE (X: 89.5..100.5, Z: 344.5..354.8, doorway South) */}
      <group position={[95.0, PROMENADE_Y, 349.65]}>
        <mesh position={[0, 0.04, 0]} material={materials.tileMat} receiveShadow>
          <boxGeometry args={[11.2, 0.08, 10.4]} />
        </mesh>
        <mesh position={[0, 4.15, 0]} material={materials.pinkWallMat} castShadow>
          <boxGeometry args={[11.4, 0.32, 10.6]} />
        </mesh>
        <mesh position={[0, 2.05, -5.0]} material={materials.pinkWallMat}>
          <boxGeometry args={[11.0, 4.1, 0.35]} />
        </mesh>
        <mesh position={[-5.4, 2.05, 0]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.35, 4.1, 10.2]} />
        </mesh>
        <mesh position={[5.4, 2.05, 0]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.35, 4.1, 10.2]} />
        </mesh>
        <mesh position={[-3.65, 2.05, 4.9]} material={materials.pinkWallMat}>
          <boxGeometry args={[3.7, 4.1, 0.45]} />
        </mesh>
        <mesh position={[3.65, 2.05, 4.9]} material={materials.pinkWallMat}>
          <boxGeometry args={[3.7, 4.1, 0.45]} />
        </mesh>
        <mesh position={[0, 3.55, 4.9]} material={materials.pinkWallMat}>
          <boxGeometry args={[3.7, 1.0, 0.45]} />
        </mesh>
        {/* Terracotta Trim, Folk Art & Overhead Price Board */}
        <mesh position={[0, 0.6, -4.78]} material={materials.terracottaMat}>
          <boxGeometry args={[10.4, 1.1, 0.06]} />
        </mesh>
        <mesh position={[-5.18, 2.35, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.45, 1.8]} />
          <meshStandardMaterial map={textures.wallArt2} roughness={0.45} />
        </mesh>
        <mesh position={[5.18, 2.35, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[1.45, 1.8]} />
          <meshStandardMaterial map={textures.wallArt0} roughness={0.45} />
        </mesh>
        <mesh position={[0, 3.15, -3.0]}>
          <planeGeometry args={[3.9, 1.65]} />
          <meshStandardMaterial map={textures.craftMenuBoard} roughness={0.42} />
        </mesh>
        {[-1.4, -0.7, 0, 0.7, 1.4].map((gx, gi) => (
          <mesh key={`btor-${gi}`} position={[gx, 2.95 - Math.abs(gx) * 0.08, 4.6]} material={materials.marigoldMat}>
            <sphereGeometry args={[0.14, 8, 6]} />
          </mesh>
        ))}
        <mesh position={[0, 4.55, 5.22]}>
          <planeGeometry args={[7.4, 2.0]} />
          <meshStandardMaterial map={textures.bapuSign} roughness={0.45} />
        </mesh>
        {/* Counter + Hanging Bandhej Silk Sarees + Mojari Footwear Display */}
        <mesh position={[0, 0.5, -3.1]} material={materials.woodMat} castShadow>
          <boxGeometry args={[7.2, 1.0, 1.4]} />
        </mesh>
        {[-3.2, -1.6, 1.6, 3.2].map((bx, i) => (
          <mesh key={`bd-${i}`} position={[bx, 2.2, -4.45]}>
            <boxGeometry args={[0.9, 2.2, 0.12]} />
            <meshStandardMaterial
              map={i % 2 === 0 ? textures.bandhaniRed : textures.bandhaniBlue}
              roughness={0.82}
            />
          </mesh>
        ))}
        {/* Vendor NPC in Turban */}
        <group position={[0, 0.08, -4.1]}>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.95, 8]} />
            <meshStandardMaterial color="#e07a5f" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.58, 0]}>
            <sphereGeometry args={[0.18, 10, 8]} />
            <meshStandardMaterial color="#b77b56" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.74, 0]}>
            <cylinderGeometry args={[0.21, 0.22, 0.14, 10]} />
            <meshStandardMaterial color="#be123c" roughness={0.74} />
          </mesh>
        </group>
        <mesh position={[0, 3.65, 0]} material={materials.brassMat}>
          <coneGeometry args={[0.34, 0.28, 10, 1, true]} />
        </mesh>
        <mesh position={[0, 3.45, 0]} material={materials.lampMat}>
          <sphereGeometry args={[0.2, 8, 8]} />
        </mesh>
        {/* Try-on Mojari Seating Stools inside Bapu Shop */}
        <mesh position={[-3.3, 0.3, 1.5]} material={materials.woodMat}>
          <boxGeometry args={[0.65, 0.45, 1.4]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 0]} material={materials.ringMat}>
          <ringGeometry args={[0.65, 0.85, 24]} />
        </mesh>
      </group>

      {/* 6. MI ROAD LASSIWALA & MITHAI CORNER (X: 4..14.8, Z: 284.5..295.5, doorway East) */}
      <group position={[9.4, PROMENADE_Y, 290.0]}>
        <mesh position={[0, 0.04, 0]} material={materials.tileMat} receiveShadow>
          <boxGeometry args={[10.8, 0.08, 11.2]} />
        </mesh>
        <mesh position={[0, 4.15, 0]} material={materials.pinkWallMat} castShadow>
          <boxGeometry args={[11.0, 0.32, 11.4]} />
        </mesh>
        <mesh position={[-5.2, 2.05, 0]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.45, 4.1, 11.0]} />
        </mesh>
        <mesh position={[0, 2.05, -5.4]} material={materials.pinkWallMat}>
          <boxGeometry args={[10.6, 4.1, 0.35]} />
        </mesh>
        <mesh position={[0, 2.05, 5.4]} material={materials.pinkWallMat}>
          <boxGeometry args={[10.6, 4.1, 0.35]} />
        </mesh>
        <mesh position={[5.1, 2.05, -3.65]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.45, 4.1, 3.6]} />
        </mesh>
        <mesh position={[5.1, 2.05, 3.65]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.45, 4.1, 3.6]} />
        </mesh>
        <mesh position={[5.1, 3.55, 0]} material={materials.pinkWallMat}>
          <boxGeometry args={[0.45, 1.0, 3.7]} />
        </mesh>
        {/* Terracotta Marwar-Style Wainscoting, Folk Art & Overhead Menu Board */}
        <mesh position={[-4.94, 0.6, 0]} material={materials.terracottaMat}>
          <boxGeometry args={[0.06, 1.1, 10.4]} />
        </mesh>
        <mesh position={[0, 2.35, -5.18]}>
          <planeGeometry args={[1.45, 1.8]} />
          <meshStandardMaterial map={textures.wallArt1} roughness={0.45} />
        </mesh>
        <mesh position={[0, 2.35, 5.18]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.45, 1.8]} />
          <meshStandardMaterial map={textures.wallArt2} roughness={0.45} />
        </mesh>
        <mesh position={[-3.0, 3.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[3.9, 1.65]} />
          <meshStandardMaterial map={textures.lassiMenuBoard} roughness={0.42} />
        </mesh>
        {[-1.4, -0.7, 0, 0.7, 1.4].map((gz, gi) => (
          <mesh key={`ltor-${gi}`} position={[4.8, 2.95 - Math.abs(gz) * 0.08, gz]} material={materials.marigoldMat}>
            <sphereGeometry args={[0.14, 8, 6]} />
          </mesh>
        ))}
        <mesh position={[5.42, 4.55, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[7.4, 2.0]} />
          <meshStandardMaterial map={textures.lassiSign} roughness={0.45} />
        </mesh>
        {/* Mithai & Brass Lassi Counter + Clay Matkas */}
        <mesh position={[-3.2, 0.5, 0]} material={materials.woodMat} castShadow>
          <boxGeometry args={[1.5, 1.0, 7.2]} />
        </mesh>
        {[-1.8, 0, 1.8].map((kz, i) => (
          <mesh key={`brass-${i}`} position={[-3.2, 1.24, kz]} material={materials.brassMat}>
            <cylinderGeometry args={[0.32, 0.24, 0.45, 12]} />
          </mesh>
        ))}
        {[-2.8, 2.8].map((mz, i) => (
          <mesh key={`lmatka-${i}`} position={[-4.55, 1.25, mz]} material={materials.terracottaMat}>
            <sphereGeometry args={[0.25, 10, 8]} />
          </mesh>
        ))}
        {/* Vendor NPC in Festive Saffron Turban */}
        <group position={[-4.2, 0.08, 0]}>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.95, 8]} />
            <meshStandardMaterial color="#fff7ed" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.58, 0]}>
            <sphereGeometry args={[0.18, 10, 8]} />
            <meshStandardMaterial color="#b77b56" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.74, 0]}>
            <cylinderGeometry args={[0.21, 0.22, 0.14, 10]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.74} />
          </mesh>
        </group>
        <mesh position={[0, 3.65, 0]} material={materials.brassMat}>
          <coneGeometry args={[0.34, 0.28, 10, 1, true]} />
        </mesh>
        <mesh position={[0, 3.45, 0]} material={materials.lampMat}>
          <sphereGeometry args={[0.2, 8, 8]} />
        </mesh>
        {/* Customer Bench inside Lassiwala */}
        <mesh position={[1.4, 0.3, -3.5]} material={materials.woodMat}>
          <boxGeometry args={[1.5, 0.46, 0.55]} />
        </mesh>
        {/* Dedicated Dine-In Lassi & Mithai Table + 2 Stools (world X:11.4, Z:293.0) */}
        <group position={[2.0, 0.08, 3.0]}>
          <mesh position={[0, 0.38, 0]} material={materials.steelMat}>
            <cylinderGeometry args={[0.05, 0.08, 0.76, 6]} />
          </mesh>
          <mesh position={[0, 0.78, 0]} material={materials.woodMat}>
            <cylinderGeometry args={[0.62, 0.62, 0.06, 12]} />
          </mesh>
          <mesh position={[-0.2, 0.88, -0.14]} material={materials.terracottaMat}>
            <cylinderGeometry args={[0.07, 0.05, 0.14, 8]} />
          </mesh>
          <mesh position={[0.22, 0.85, 0.16]} material={materials.brassMat}>
            <cylinderGeometry args={[0.15, 0.13, 0.04, 10]} />
          </mesh>
          {[-0.85, 0.85].map((cz, ci) => (
            <group key={`lch-${ci}`} position={[0, 0, cz]}>
              <mesh position={[0, 0.42, 0]} material={materials.woodMat}>
                <boxGeometry args={[0.42, 0.06, 0.42]} />
              </mesh>
              <mesh position={[0, 0.21, 0]} material={materials.steelMat}>
                <cylinderGeometry args={[0.04, 0.18, 0.42, 6]} />
              </mesh>
            </group>
          ))}
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.0, 0.11, 3.0]} material={materials.tableRingMat}>
          <ringGeometry args={[0.72, 0.9, 24]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.11, 0]} material={materials.ringMat}>
          <ringGeometry args={[0.65, 0.85, 24]} />
        </mesh>
      </group>

      {/* 7. JAL MAHAL LAKESIDE CHAI & KULFI (X: 54..65, Z: 43.5..54.0, doorway North) */}
      <NorthSouthShopInterior
        centerX={59.5}
        centerZ={48.75}
        doorSide="north"
        roomW={11.0}
        roomD={10.5}
        interactLocalX={0}
        interactLocalZ={0.25}
        tableLocal={[-2.5, -2.55]}
        signTex={textures.jalMahalSign}
        menuBoardTex={textures.chaatMenuBoard}
        artTexA={textures.wallArt0}
        artTexB={textures.wallArt2}
        accentColor="#ea580c"
        turbanColor="#eab308"
        tileMat={materials.tileMat}
        wallMat={materials.pinkWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
        bluePotteryMat={materials.bluePotteryMat}
        bandhaniTexA={textures.bandhaniRed}
        bandhaniTexB={textures.bandhaniBlue}
        isCafe
      />

      {/* 8. AMER JALEB CHOWK ROYAL EMPORIUM (X: 10..20, Z: -326..-316, doorway South at Y = 24) */}
      <NorthSouthShopInterior
        centerX={15.0}
        centerZ={-321.0}
        baseY={AMER_COURTYARD_Y}
        doorSide="south"
        roomW={10.0}
        roomD={10.0}
        interactLocalX={0}
        interactLocalZ={-0.5}
        tableLocal={[2.2, 2.8]}
        signTex={textures.amerSign}
        menuBoardTex={textures.craftMenuBoard}
        artTexA={textures.wallArt1}
        artTexB={textures.wallArt0}
        accentColor="#9a3412"
        turbanColor="#dc2626"
        tileMat={materials.tileMat}
        wallMat={materials.pinkWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
        bluePotteryMat={materials.bluePotteryMat}
        bandhaniTexA={textures.bandhaniRed}
        bandhaniTexB={textures.bandhaniBlue}
        isCafe={false}
      />

      {/* 9. HAWA WINDVIEW HERITAGE CAFE (X: 179.5..190.0, Z: 146.5..157.5, doorway West facing Hawa Mahal) */}
      <CafeInteriorRoom
        centerX={184.75}
        centerZ={152.0}
        doorSide="west"
        signTex={textures.hawaCafeSign}
        menuBoardTex={textures.chaatMenuBoard}
        artTexA={textures.wallArt0}
        artTexB={textures.wallArt1}
        accentColor="#be123c"
        tileMat={materials.tileMat}
        wallMat={materials.cafeWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
      />

      {/* 10. TRIPOLIA BRASSWARE & SPICE HOUSE (X: 74..85, Z: 204..214.5, doorway South) */}
      <NorthSouthShopInterior
        centerX={79.5}
        centerZ={209.25}
        doorSide="south"
        roomW={11.0}
        roomD={10.5}
        interactLocalX={0}
        interactLocalZ={-0.75}
        signTex={textures.tripoliaSign}
        menuBoardTex={textures.craftMenuBoard}
        artTexA={textures.wallArt2}
        artTexB={textures.wallArt1}
        accentColor="#b45309"
        turbanColor="#15803d"
        tileMat={materials.tileMat}
        wallMat={materials.pinkWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
        bluePotteryMat={materials.bluePotteryMat}
        bandhaniTexA={textures.bandhaniRed}
        bandhaniTexB={textures.bandhaniBlue}
        isCafe={false}
      />

      {/* 11. PANCH BATTI KACHORI & CINEMA SNACKS (X: -94..-83, Z: 289.5..300.0, doorway South) */}
      <NorthSouthShopInterior
        centerX={-88.5}
        centerZ={294.75}
        doorSide="south"
        roomW={11.0}
        roomD={10.5}
        interactLocalX={0}
        interactLocalZ={-0.25}
        tableLocal={[2.3, 2.45]}
        signTex={textures.rajMandirShopSign}
        menuBoardTex={textures.chaatMenuBoard}
        artTexA={textures.wallArt1}
        artTexB={textures.wallArt2}
        accentColor="#be185d"
        turbanColor="#facc15"
        tileMat={materials.tileMat}
        wallMat={materials.pinkWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
        bluePotteryMat={materials.bluePotteryMat}
        bandhaniTexA={textures.bandhaniRed}
        bandhaniTexB={textures.bandhaniBlue}
        isCafe
      />

      {/* 12. STATUE CIRCLE SUNSET COFFEE & CHAAT (X: 110..121, Z: 389..399.5, doorway South) */}
      <NorthSouthShopInterior
        centerX={115.5}
        centerZ={394.25}
        doorSide="south"
        roomW={11.0}
        roomD={10.5}
        interactLocalX={0}
        interactLocalZ={-0.25}
        tableLocal={[-2.3, 2.55]}
        signTex={textures.statueCafeSign}
        menuBoardTex={textures.cafeMenuBoard}
        artTexA={textures.wallArt0}
        artTexB={textures.wallArt2}
        accentColor="#0369a1"
        turbanColor="#f59e0b"
        tileMat={materials.tileMat}
        wallMat={materials.cafeWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
        bluePotteryMat={materials.bluePotteryMat}
        bandhaniTexA={textures.bandhaniRed}
        bandhaniTexB={textures.bandhaniBlue}
        isCafe
      />

      {/* 13. PATRIKA GATE RAJASTHANI ARTISANS STUDIO (X: 136..146.5, Z: 636..646.5, doorway South) */}
      <NorthSouthShopInterior
        centerX={141.25}
        centerZ={641.25}
        doorSide="south"
        roomW={10.5}
        roomD={10.5}
        interactLocalX={0}
        interactLocalZ={-0.75}
        signTex={textures.patrikaShopSign}
        menuBoardTex={textures.craftMenuBoard}
        artTexA={textures.wallArt2}
        artTexB={textures.wallArt0}
        accentColor="#0f766e"
        turbanColor="#dc2626"
        tileMat={materials.tileMat}
        wallMat={materials.pinkWallMat}
        terracottaMat={materials.terracottaMat}
        glassMat={materials.glassMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        brassMat={materials.brassMat}
        lampMat={materials.lampMat}
        ringMat={materials.ringMat}
        tableRingMat={materials.tableRingMat}
        marigoldMat={materials.marigoldMat}
        bluePotteryMat={materials.bluePotteryMat}
        bandhaniTexA={textures.bandhaniRed}
        bandhaniTexB={textures.bandhaniBlue}
        isCafe={false}
      />

      {/* ==================================================================
          7. TWO OPTIONAL STREET SPRINT CHALLENGE START RINGS
          ================================================================== */}
      {[
        { x: SPRINT_START_AMER.x, z: SPRINT_START_AMER.z, mat: materials.sprintMat },
        { x: SPRINT_START_JLN.x, z: SPRINT_START_JLN.z, mat: materials.sprintGoldMat },
      ].map((sp, i) => (
        <group key={`sp-start-${i}`} position={[sp.x, ROAD_Y + 0.04, sp.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={sp.mat}>
            <ringGeometry args={[1.25, 1.6, 28]} />
          </mesh>
          <mesh position={[-1.45, 1.35, 0]} material={sp.mat}>
            <cylinderGeometry args={[0.07, 0.09, 2.7, 8]} />
          </mesh>
          <mesh position={[1.45, 1.35, 0]} material={sp.mat}>
            <cylinderGeometry args={[0.07, 0.09, 2.7, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
