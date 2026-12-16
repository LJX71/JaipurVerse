import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import {
  PATRIKA_GATE_POS,
  PATRIKA_PHOTO_POS,
  PROMENADE_Y,
  ROAD_Y,
  WTP_INTERACT_POS,
  WTP_POS,
} from '../../world/colliders';
import {
  createAsphaltTexture,
  createModernGlassGridTexture,
  createPatrikaFrescoTexture,
  createPromenadeStoneTexture,
  createSandstoneTexture,
  createSignTexture,
} from '../../world/textures';

interface PatrikaGateAndWTPProps {
  timeOfDay: TimeOfDay;
}

/**
 * Extrudes an open cusped Rajasthani archway face aligned in YZ plane (facing +X / -X).
 */
function createCuspedPortalGeometry(
  width: number,
  height: number,
  archWidth: number,
  archHeight: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const haw = archWidth * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-haw, 0);
  shape.lineTo(-haw, archHeight * 0.62);
  shape.quadraticCurveTo(-haw * 0.88, archHeight * 0.82, -haw * 0.45, archHeight * 0.9);
  shape.quadraticCurveTo(-haw * 0.22, archHeight * 0.98, 0, archHeight);
  shape.quadraticCurveTo(haw * 0.22, archHeight * 0.98, haw * 0.45, archHeight * 0.9);
  shape.quadraticCurveTo(haw * 0.88, archHeight * 0.82, haw, archHeight * 0.62);
  shape.lineTo(haw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Extrudes a slanted glass wing for World Trade Park (sloping in Y-Z, extruded along X).
 */
function createSlantedWingGeometry(
  zStart: number,
  zEnd: number,
  hStart: number,
  hEnd: number,
  depthX: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(zStart, 0);
  shape.lineTo(zEnd, 0);
  shape.lineTo(zEnd, hEnd);
  shape.lineTo(zStart, hStart);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depthX,
    bevelEnabled: false,
  });
  // Shape X maps to local X (which becomes -Z after rotateY(-PI/2) or +Z after rotateY(PI/2))
  // Rotate so shape's horizontal axis aligns directly with world +Z and extrusion runs along +X
  geo.rotateY(-Math.PI / 2);
  geo.translate(depthX * 0.5, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Extrudes the central rectangular silver-framed WTP bridge portal block (with open drive archway).
 */
function createWtpPortalBlockGeometry(
  widthZ: number,
  heightY: number,
  holeW: number,
  holeH: number,
  depthX: number,
): THREE.ExtrudeGeometry {
  const hw = widthZ * 0.5;
  const hhw = holeW * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hhw, 0);
  shape.lineTo(-hhw, holeH);
  shape.lineTo(hhw, holeH);
  shape.lineTo(hhw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, heightY);
  shape.lineTo(-hw, heightY);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: depthX, bevelEnabled: false });
  geo.rotateY(-Math.PI / 2);
  geo.translate(depthX * 0.5, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Reusable Patrika Gate Projecting Carved Jharokha Balcony Window
 */
function PatrikaJharokha({
  position,
  scale = 1,
  pinkMat,
  creamMat,
  frescoMat,
  goldMat,
}: {
  position: [number, number, number];
  scale?: number;
  pinkMat: THREE.Material;
  creamMat: THREE.Material;
  frescoMat: THREE.Material;
  goldMat: THREE.Material;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Cantilevered carved sandstone bracket base */}
      <mesh position={[0, -0.45, 0]} material={creamMat} castShadow={false}>
        <boxGeometry args={[1.1, 0.55, 2.5]} />
      </mesh>
      {/* Semi-octagonal projecting window box */}
      <mesh position={[0.15, 0.7, 0]} material={pinkMat} castShadow={false}>
        <boxGeometry args={[1.25, 1.85, 2.3]} />
      </mesh>
      {/* Carved jaali & fresco window recessed front */}
      <mesh position={[0.8, 0.72, 0]} material={frescoMat}>
        <boxGeometry args={[0.08, 1.35, 1.65]} />
      </mesh>
      {/* White chunam pillarets */}
      {[-0.85, -0.28, 0.28, 0.85].map((pz, i) => (
        <mesh key={i} position={[0.82, 0.72, pz]} material={creamMat}>
          <boxGeometry args={[0.12, 1.5, 0.12]} />
        </mesh>
      ))}
      {/* Overhanging chhajja eave & bangla curved crown */}
      <mesh position={[0.25, 1.72, 0]} material={creamMat}>
        <boxGeometry args={[1.65, 0.22, 2.85]} />
      </mesh>
      <mesh position={[0.15, 2.15, 0]} material={pinkMat}>
        <cylinderGeometry args={[0.68, 1.15, 0.65, 8]} />
      </mesh>
      <mesh position={[0.15, 2.6, 0]} material={goldMat}>
        <coneGeometry args={[0.12, 0.45, 6]} />
      </mesh>
    </group>
  );
}

/**
 * Reusable Patrika Gate Octagonal Chhatri Dome Pavilion
 */
function PatrikaChhatri({
  position,
  scale = 1,
  pinkMat,
  creamMat,
  goldMat,
}: {
  position: [number, number, number];
  scale?: number;
  pinkMat: THREE.Material;
  creamMat: THREE.Material;
  goldMat: THREE.Material;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.22, 0]} material={pinkMat}>
        <cylinderGeometry args={[1.55, 1.65, 0.44, 8]} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 1.18, 1.15, Math.sin(a) * 1.18]}
            material={creamMat}
          >
            <cylinderGeometry args={[0.1, 0.12, 1.45, 6]} />
          </mesh>
        );
      })}
      <mesh position={[0, 1.98, 0]} material={creamMat}>
        <cylinderGeometry args={[1.65, 1.45, 0.24, 8]} />
      </mesh>
      <mesh position={[0, 2.42, 0]} material={pinkMat} castShadow>
        <sphereGeometry args={[1.38, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
      </mesh>
      <mesh position={[0, 3.85, 0]} material={goldMat}>
        <coneGeometry args={[0.16, 0.85, 8]} />
      </mesh>
    </group>
  );
}

/**
 * World Trade Park Sweeping Curved Silver "UFO" Entrance Canopy
 */
function WtpUfoCanopy({
  position,
  steelMat,
  glassMat,
  darkMat,
}: {
  position: [number, number, number];
  steelMat: THREE.Material;
  glassMat: THREE.Material;
  darkMat: THREE.Material;
}) {
  return (
    <group position={position}>
      {/* Glazed Ground Lobby Foyer */}
      <mesh position={[3.0, 2.6, 0]} material={glassMat}>
        <cylinderGeometry args={[5.4, 5.8, 5.2, 18]} />
      </mesh>
      <mesh position={[-2.2, 1.9, 0]} material={darkMat}>
        <boxGeometry args={[1.4, 3.8, 5.6]} />
      </mesh>

      {/* Main Curved Elliptical UFO Shell Crown */}
      <mesh position={[0, 5.6, 0]} scale={[1.1, 0.34, 1.55]} material={steelMat} castShadow>
        <sphereGeometry args={[7.4, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
      </mesh>
      <mesh position={[0, 5.3, 0]} material={steelMat}>
        <cylinderGeometry args={[7.6, 8.2, 0.65, 24]} />
      </mesh>

      {/* Four Sweeping Buttress Arch Legs Anchored into Forecourt Plaza */}
      {[
        { z: -9.8, rx: 0.44, rz: 0.14 },
        { z: 9.8, rx: -0.44, rz: 0.14 },
        { z: -6.4, rx: 0.26, rz: 0.56 },
        { z: 6.4, rx: -0.26, rz: 0.56 },
      ].map((leg, i) => (
        <mesh
          key={i}
          position={[-3.2, 2.8, leg.z * 0.72]}
          rotation={[leg.rx, 0, leg.rz]}
          material={steelMat}
          castShadow
        >
          <boxGeometry args={[1.15, 7.6, 1.55]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Location 7 & 8:
 * - PATRIKA GATE: Recreated strictly from reference photo (images-8_6bc1439b.jpeg)
 * - WORLD TRADE PARK (WTP): Recreated strictly from reference photo (WorldTradePark-Banner-1.png_3d45b0dc.webp)
 */
export function PatrikaGateAndWTP({ timeOfDay }: PatrikaGateAndWTPProps) {
  const textures = useMemo(() => {
    const sandstone = createSandstoneTexture('#de9a76', '#ce8162', '#a35d42', 4, 2);
    const pavement = createPromenadeStoneTexture(14, 14);
    const asphalt = createAsphaltTexture(10, 10);
    const wtpGlass = createModernGlassGridTexture(5, 8);

    const frescoes = [
      createPatrikaFrescoTexture('#be185d', '#f59e0b', '#fef3c7'),
      createPatrikaFrescoTexture('#0369a1', '#2dd4bf', '#f0f9ff'),
      createPatrikaFrescoTexture('#15803d', '#eab308', '#fefce8'),
      createPatrikaFrescoTexture('#b45309', '#dc2626', '#fffbeb'),
      createPatrikaFrescoTexture('#6d28d9', '#ec4899', '#fdf4ff'),
    ];

    const patrikaPlaque = createSignTexture(
      'PATRIKA GATE',
      'PHOTOGRAPHY VIEWPOINT · PRESS E',
      '#541b17',
      '#f2b866',
      '#fff8ed',
    );
    const wtpFasciaSign = createSignTexture(
      'WORLD TRADE PARK',
      'JAIPUR',
      '#dbe4ef',
      '#0f172a',
      '#0c192c',
    );
    const cafeSign = createSignTexture(
      'WTP PLAZA & CAFES',
      'PRESS E TO EXPLORE',
      '#0f172a',
      '#38bdf8',
      '#ffffff',
    );

    return {
      sandstone,
      pavement,
      asphalt,
      wtpGlass,
      frescoes,
      patrikaPlaque,
      wtpFasciaSign,
      cafeSign,
    };
  }, []);

  const materials = useMemo(() => {
    const stoneMat = new THREE.MeshStandardMaterial({ map: textures.sandstone, roughness: 0.78 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: '#dc7c74', roughness: 0.78 });
    const deepPinkMat = new THREE.MeshStandardMaterial({ color: '#c4635c', roughness: 0.8 });
    const creamMat = new THREE.MeshStandardMaterial({ color: '#f7eee2', roughness: 0.65 });
    const stepStoneMat = new THREE.MeshStandardMaterial({ color: '#d4cdc2', roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#ecc056', roughness: 0.25, metalness: 0.88 });
    const plazaMat = new THREE.MeshStandardMaterial({ map: textures.pavement, roughness: 0.82 });
    const lawnMat = new THREE.MeshStandardMaterial({ color: '#2d6e35', roughness: 0.92 });
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#1b82b8',
      roughness: 0.14,
      metalness: 0.25,
    });
    const frescoMats = textures.frescoes.map(
      (f) => new THREE.MeshStandardMaterial({ map: f, roughness: 0.72 }),
    );
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a243', roughness: 0.3, metalness: 0.82 });
    const parkingAsphaltMat = new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.86 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 });

    // Shared car & trim materials for parked forecourt vehicles
    const tireMat = new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.9 });
    const windowGlassMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.14, metalness: 0.3 });
    const carPaintMats = [
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.28, metalness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.28, metalness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: '#0369a1', roughness: 0.28, metalness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.28, metalness: 0.35 }),
    ];

    // WTP Reflective Deep-Sapphire Curtain-Wall Glass & Brushed Silver Aluminum Frame
    const wtpGlassMat = new THREE.MeshPhysicalMaterial({
      map: textures.wtpGlass,
      color: '#1e88b8',
      roughness: 0.08,
      metalness: 0.58,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const wtpSteelMat = new THREE.MeshStandardMaterial({
      color: '#cfd8e3',
      roughness: 0.28,
      metalness: 0.82,
    });
    const wtpDarkMat = new THREE.MeshStandardMaterial({
      color: '#0e1726',
      roughness: 0.45,
      metalness: 0.5,
    });
    const wtpNeonMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: new THREE.Color('#0ea5e9'),
      emissiveIntensity: 0.35,
    });
    const patrikaPlaqueMat = new THREE.MeshStandardMaterial({
      map: textures.patrikaPlaque,
      roughness: 0.48,
    });
    const patrikaBoardMat = new THREE.MeshStandardMaterial({ color: '#4e2720', roughness: 0.7 });
    const wtpFasciaMat = new THREE.MeshStandardMaterial({
      map: textures.wtpFasciaSign,
      roughness: 0.35,
    });
    const cafeSignMat = new THREE.MeshStandardMaterial({ map: textures.cafeSign, roughness: 0.45 });
    const ringGoldMat = new THREE.MeshBasicMaterial({ color: '#f2b866' });
    const ringBlueMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });

    return {
      stoneMat,
      pinkMat,
      deepPinkMat,
      creamMat,
      stepStoneMat,
      goldMat,
      plazaMat,
      lawnMat,
      waterMat,
      frescoMats,
      brassMat,
      parkingAsphaltMat,
      stripeMat,
      tireMat,
      windowGlassMat,
      carPaintMats,
      wtpGlassMat,
      wtpSteelMat,
      wtpDarkMat,
      wtpNeonMat,
      patrikaPlaqueMat,
      patrikaBoardMat,
      wtpFasciaMat,
      cafeSignMat,
      ringGoldMat,
      ringBlueMat,
    };
  }, [textures]);

  const geos = useMemo(() => {
    // Patrika Gate open cusped arch extrusions
    const centerGrandPortal = createCuspedPortalGeometry(6.0, 7.2, 4.3, 6.2, 1.3);
    const centerFlankPortal = createCuspedPortalGeometry(4.2, 6.7, 3.0, 5.4, 1.3);
    const tallSidePortal = createCuspedPortalGeometry(5.2, 9.6, 3.7, 8.2, 1.3);
    const outerLowPortal = createCuspedPortalGeometry(4.6, 6.2, 3.1, 4.8, 1.3);
    const outerWingPortal = createCuspedPortalGeometry(5.0, 9.6, 3.5, 8.3, 1.3);

    // WTP 4 slanted glass wings + central bridge portal block
    const wingNorthOuter = createSlantedWingGeometry(-50, -29, 31.0, 21.5, 34);
    const wingNorthInner = createSlantedWingGeometry(-26, -8, 21.5, 29.0, 34);
    const wingSouthInner = createSlantedWingGeometry(8, 26, 29.0, 21.5, 34);
    const wingSouthOuter = createSlantedWingGeometry(29, 50, 21.5, 31.5, 34);
    const centerPortalBlock = createWtpPortalBlockGeometry(16, 20.5, 9.4, 9.2, 26);

    return {
      centerGrandPortal,
      centerFlankPortal,
      tallSidePortal,
      outerLowPortal,
      outerWingPortal,
      wingNorthOuter,
      wingNorthInner,
      wingSouthInner,
      wingSouthOuter,
      centerPortalBlock,
    };
  }, []);

  useEffect(() => {
    materials.wtpNeonMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.2 : timeOfDay === 'sunset' ? 1.5 : 0.3;
  }, [timeOfDay, materials.wtpNeonMat]);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
      textures.sandstone.dispose();
      textures.pavement.dispose();
      textures.asphalt.dispose();
      textures.wtpGlass.dispose();
      textures.frescoes.forEach((f) => f.dispose());
      textures.patrikaPlaque.dispose();
      textures.wtpFasciaSign.dispose();
      textures.cafeSign.dispose();
      materials.frescoMats.forEach((m) => m.dispose());
      materials.carPaintMats.forEach((m) => m.dispose());
      materials.stoneMat.dispose();
      materials.pinkMat.dispose();
      materials.deepPinkMat.dispose();
      materials.creamMat.dispose();
      materials.stepStoneMat.dispose();
      materials.goldMat.dispose();
      materials.plazaMat.dispose();
      materials.lawnMat.dispose();
      materials.waterMat.dispose();
      materials.brassMat.dispose();
      materials.parkingAsphaltMat.dispose();
      materials.stripeMat.dispose();
      materials.tireMat.dispose();
      materials.windowGlassMat.dispose();
      materials.wtpGlassMat.dispose();
      materials.wtpSteelMat.dispose();
      materials.wtpDarkMat.dispose();
      materials.wtpNeonMat.dispose();
      materials.patrikaPlaqueMat.dispose();
      materials.patrikaBoardMat.dispose();
      materials.wtpFasciaMat.dispose();
      materials.cafeSignMat.dispose();
      materials.ringGoldMat.dispose();
      materials.ringBlueMat.dispose();
    };
  }, [geos, textures, materials]);

  // Static parked visitor cars in WTP modern forecourt parking bay
  const parkedWtpCars = useMemo(
    () => [
      { x: 181.5, z: 816, matIdx: 0 },
      { x: 187.5, z: 816, matIdx: 1 },
      { x: 181.5, z: 871, matIdx: 2 },
      { x: 187.5, z: 871, matIdx: 3 },
    ],
    [],
  );

  // Slanted silver top horizontal fascia bands matching WTP reference photo
  const wtpTopStripes = useMemo(
    () => [
      { z: -39.5, y: 24.4, len: 21.5, slope: -0.42 },
      { z: -39.5, y: 22.8, len: 21.5, slope: -0.42 },
      { z: -17.0, y: 23.4, len: 18.6, slope: 0.4 },
      { z: -17.0, y: 21.8, len: 18.6, slope: 0.4 },
      { z: 17.0, y: 23.4, len: 18.6, slope: -0.4 },
      { z: 17.0, y: 21.8, len: 18.6, slope: -0.4 },
      { z: 39.5, y: 24.6, len: 21.5, slope: 0.44 },
      { z: 39.5, y: 23.0, len: 21.5, slope: 0.44 },
    ],
    [],
  );

  return (
    <group>
      {/* ========================================================================
          LOCATION 7: PATRIKA GATE & JAWAHAR CIRCLE GARDEN (X: 90..156, Z: 648..722)
         ======================================================================== */}
      <group>
        {/* Jawahar Circle Stone Courtyard & Manicured Garden */}
        <mesh position={[124, PROMENADE_Y - 0.16, 685]} material={materials.plazaMat} receiveShadow>
          <boxGeometry args={[68, 0.3, 76]} />
        </mesh>
        {[
          [104, 663],
          [104, 707],
          [143, 663],
          [143, 707],
        ].map(([lx, lz], i) => (
          <mesh
            key={`lawn-${i}`}
            position={[lx, PROMENADE_Y + 0.02, lz]}
            material={materials.lawnMat}
            receiveShadow
          >
            <boxGeometry args={[20, 0.08, 22]} />
          </mesh>
        ))}

        {/* Central Circular Fountain Basin in Jawahar Garden */}
        <group position={[104, PROMENADE_Y, 685]}>
          <mesh position={[0, 0.25, 0]} material={materials.stoneMat} receiveShadow>
            <cylinderGeometry args={[6.2, 6.5, 0.5, 24]} />
          </mesh>
          <mesh position={[0, 0.45, 0]} material={materials.waterMat}>
            <cylinderGeometry args={[5.6, 5.6, 0.16, 24]} />
          </mesh>
          <mesh position={[0, 1.15, 0]} material={materials.creamMat}>
            <cylinderGeometry args={[0.85, 1.25, 1.6, 12]} />
          </mesh>
          <mesh position={[0, 2.0, 0]} material={materials.goldMat}>
            <sphereGeometry args={[0.35, 10, 8]} />
          </mesh>
        </group>

        {/* PATRIKA GATE MONUMENT (Centered at X = 128, Z = 685, Facing East +X) */}
        <group position={[PATRIKA_GATE_POS.x, PROMENADE_Y, PATRIKA_GATE_POS.z]}>
          {/* Full-Width 5-Step Sandstone Staircase Plinth matching reference photo */}
          {[0, 1, 2, 3, 4].map((stepIdx) => (
            <mesh
              key={`pg-step-${stepIdx}`}
              position={[0.6 - stepIdx * 0.45, 0.09 + stepIdx * 0.16, 0]}
              material={materials.stepStoneMat}
              receiveShadow
            >
              <boxGeometry args={[15.4 - stepIdx * 0.9, 0.18, 63.0 - stepIdx * 0.4]} />
            </mesh>
          ))}

          {/* Ground-Level Vaulted Arch Facades (Front East x=+4.8 and Rear West x=-4.8) */}
          <group position={[0, 0.85, 0]}>
            {[-4.8, 4.8].map((fx, sideIdx) => (
              <group key={`pg-face-${sideIdx}`} position={[fx, 0, 0]}>
                {/* Central Grand Arch */}
                <mesh geometry={geos.centerGrandPortal} material={materials.pinkMat} castShadow receiveShadow />
                {/* Flanking Center Triple Arches */}
                <mesh
                  position={[0, 0, -5.0]}
                  geometry={geos.centerFlankPortal}
                  material={materials.pinkMat}
                  castShadow
                  receiveShadow
                />
                <mesh
                  position={[0, 0, 5.0]}
                  geometry={geos.centerFlankPortal}
                  material={materials.pinkMat}
                  castShadow
                  receiveShadow
                />
                {/* Tall Colored Passage Portals */}
                <mesh
                  position={[0, 0, -10.8]}
                  geometry={geos.tallSidePortal}
                  material={materials.pinkMat}
                  castShadow
                  receiveShadow
                />
                <mesh
                  position={[0, 0, 10.8]}
                  geometry={geos.tallSidePortal}
                  material={materials.pinkMat}
                  castShadow
                  receiveShadow
                />
                {/* Outer Lower Arched Portals */}
                <mesh
                  position={[0, 0, -17.6]}
                  geometry={geos.outerLowPortal}
                  material={materials.pinkMat}
                  castShadow
                  receiveShadow
                />
                <mesh
                  position={[0, 0, 17.6]}
                  geometry={geos.outerLowPortal}
                  material={materials.pinkMat}
                  castShadow
                  receiveShadow
                />
                {/* Outer Wing Tall Fresco Corridor Portals */}
                <mesh
                  position={[0, 0, -24.2]}
                  geometry={geos.outerWingPortal}
                  material={materials.pinkMat}
                  castShadow
                  receiveShadow
                />
                <mesh
                  position={[0, 0, 24.2]}
                  geometry={geos.outerWingPortal}
                  material={materials.pinkMat}
                  castShadow
                  receiveShadow
                />
              </group>
            ))}

            {/* Hand-Painted Vaulted Fresco Corridor Piers Connecting Front & Back */}
            {[-27.1, -21.2, -14.6, -7.8, -2.9, 2.9, 7.8, 14.6, 21.2, 27.1].map((pz, idx) => (
              <mesh
                key={`pg-pier-${idx}`}
                position={[0, 4.7, pz]}
                material={materials.frescoMats[idx % materials.frescoMats.length]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[9.6, 9.4, 1.32]} />
              </mesh>
            ))}

            {/* Painted Fresco Corridor Ceilings */}
            {[-24.2, -10.8, 0, 10.8, 24.2].map((cz, idx) => (
              <mesh
                key={`pg-ceil-${idx}`}
                position={[0, cz === 0 ? 6.95 : 8.95, cz]}
                material={materials.frescoMats[(idx + 2) % materials.frescoMats.length]}
              >
                <boxGeometry args={[9.4, 0.35, cz === 0 ? 12.2 : 5.2]} />
              </mesh>
            ))}

            {/* Solid Upper-Story Sandstone Massing & Overhanging Chhajja Cornice Bands */}
            <mesh position={[0, 10.2, 0]} material={materials.pinkMat} castShadow receiveShadow>
              <boxGeometry args={[10.4, 5.4, 29.0]} />
            </mesh>
            {/* Outer Wing Upper Massing */}
            {[-22.5, 22.5].map((wz, idx) => (
              <mesh
                key={`pg-wing-${idx}`}
                position={[0, 9.6, wz]}
                material={materials.deepPinkMat}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[9.8, 4.2, 13.5]} />
              </mesh>
            ))}
            {/* Outer Corner Bastion Turrets */}
            {[-28.8, 28.8].map((tz, idx) => (
              <mesh key={`pg-turret-${idx}`} position={[0, 5.8, tz]} material={materials.pinkMat} castShadow>
                <boxGeometry args={[10.6, 11.6, 3.2]} />
              </mesh>
            ))}

            {/* Cream Lime-Plaster Cornices & Eaves across Upper Tiers */}
            <mesh position={[0, 7.25, 0]} material={materials.creamMat}>
              <boxGeometry args={[11.2, 0.28, 14.5]} />
            </mesh>
            <mesh position={[0, 13.0, 0]} material={materials.creamMat}>
              <boxGeometry args={[11.4, 0.32, 30.2]} />
            </mesh>
            <mesh position={[0, 11.8, -22.5]} material={materials.creamMat}>
              <boxGeometry args={[10.6, 0.28, 14.4]} />
            </mesh>
            <mesh position={[0, 11.8, 22.5]} material={materials.creamMat}>
              <boxGeometry args={[10.6, 0.28, 14.4]} />
            </mesh>

            {/* HERO PROJECTING JHAROKHAS (Matching Patrika Gate Photo Front & Rear) */}
            <PatrikaJharokha
              position={[5.35, 8.6, 0]}
              scale={1.38}
              pinkMat={materials.pinkMat}
              creamMat={materials.creamMat}
              frescoMat={materials.frescoMats[0]}
              goldMat={materials.goldMat}
            />
            <PatrikaJharokha
              position={[5.25, 8.9, -10.8]}
              scale={0.95}
              pinkMat={materials.pinkMat}
              creamMat={materials.creamMat}
              frescoMat={materials.frescoMats[1]}
              goldMat={materials.goldMat}
            />
            <PatrikaJharokha
              position={[5.25, 8.9, 10.8]}
              scale={0.95}
              pinkMat={materials.pinkMat}
              creamMat={materials.creamMat}
              frescoMat={materials.frescoMats[2]}
              goldMat={materials.goldMat}
            />
            <PatrikaJharokha
              position={[4.95, 7.2, -17.6]}
              scale={0.82}
              pinkMat={materials.pinkMat}
              creamMat={materials.creamMat}
              frescoMat={materials.frescoMats[3]}
              goldMat={materials.goldMat}
            />
            <PatrikaJharokha
              position={[4.95, 7.2, 17.6]}
              scale={0.82}
              pinkMat={materials.pinkMat}
              creamMat={materials.creamMat}
              frescoMat={materials.frescoMats[4]}
              goldMat={materials.goldMat}
            />
            <PatrikaJharokha
              position={[4.95, 9.6, -24.2]}
              scale={0.84}
              pinkMat={materials.pinkMat}
              creamMat={materials.creamMat}
              frescoMat={materials.frescoMats[1]}
              goldMat={materials.goldMat}
            />
            <PatrikaJharokha
              position={[4.95, 9.6, 24.2]}
              scale={0.84}
              pinkMat={materials.pinkMat}
              creamMat={materials.creamMat}
              frescoMat={materials.frescoMats[0]}
              goldMat={materials.goldMat}
            />

            {/* Tall Vertical Carved Jaali Pilasters Flanking Central Bay */}
            {[-6.9, 6.9].map((jz, idx) => (
              <mesh key={`pg-jaali-${idx}`} position={[5.3, 9.4, jz]} material={materials.creamMat}>
                <boxGeometry args={[0.35, 4.6, 1.35]} />
              </mesh>
            ))}

            {/* CROWNING ROOFTOP PAVILION CLUSTER & LOTUS CHHATRI DOMES (Matching Skyline Silhouette) */}
            <group position={[0, 13.15, 0]}>
              {/* Central Triple-Arched Baradari Pavilion */}
              <mesh position={[0, 1.3, 0]} material={materials.pinkMat} castShadow>
                <boxGeometry args={[7.8, 2.6, 9.2]} />
              </mesh>
              <mesh position={[0, 2.7, 0]} material={materials.creamMat}>
                <boxGeometry args={[8.6, 0.3, 10.0]} />
              </mesh>
              {/* Multi-Dome Crowning Cluster (Central Tall Lotus Dome + 4 Flanking Domes) */}
              <mesh position={[0, 3.25, 0]} material={materials.pinkMat} castShadow>
                <sphereGeometry args={[2.05, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              </mesh>
              <mesh position={[0, 5.4, 0]} material={materials.goldMat}>
                <coneGeometry args={[0.2, 1.05, 8]} />
              </mesh>
              {[-3.1, 3.1].map((dz, idx) => (
                <group key={`cdome-${idx}`} position={[0, 2.9, dz]}>
                  <mesh material={materials.pinkMat}>
                    <sphereGeometry args={[1.35, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
                  </mesh>
                  <mesh position={[0, 1.5, 0]} material={materials.goldMat}>
                    <coneGeometry args={[0.14, 0.75, 8]} />
                  </mesh>
                </group>
              ))}

              {/* Tall Flanking Octagonal Chhatri Towers */}
              <PatrikaChhatri
                position={[0.6, 0, -10.8]}
                scale={1.12}
                pinkMat={materials.pinkMat}
                creamMat={materials.creamMat}
                goldMat={materials.goldMat}
              />
              <PatrikaChhatri
                position={[0.6, 0, 10.8]}
                scale={1.12}
                pinkMat={materials.pinkMat}
                creamMat={materials.creamMat}
                goldMat={materials.goldMat}
              />
              {/* Outer Wing Stepped Chhatri Cupolas */}
              <PatrikaChhatri
                position={[0.4, -1.2, -18.5]}
                scale={0.82}
                pinkMat={materials.pinkMat}
                creamMat={materials.creamMat}
                goldMat={materials.goldMat}
              />
              <PatrikaChhatri
                position={[0.4, -1.2, 18.5]}
                scale={0.82}
                pinkMat={materials.pinkMat}
                creamMat={materials.creamMat}
                goldMat={materials.goldMat}
              />
            </group>
          </group>
        </group>

        {/* Dedicated Patrika Gate Photography Viewpoint Terrace (East of Gate) */}
        <group position={[PATRIKA_PHOTO_POS.x, PROMENADE_Y, PATRIKA_PHOTO_POS.z]}>
          <mesh position={[0, 0.06, 0]} material={materials.pinkMat} receiveShadow>
            <boxGeometry args={[6.2, 0.24, 14.0]} />
          </mesh>
          <mesh position={[0, 0.2, 0]} material={materials.creamMat} receiveShadow>
            <boxGeometry args={[5.8, 0.04, 13.6]} />
          </mesh>
          <group position={[0.4, 0.22, 0]}>
            <mesh position={[0, 0.55, 0]} material={materials.brassMat}>
              <cylinderGeometry args={[0.04, 0.14, 1.1, 8]} />
            </mesh>
            <mesh position={[0, 1.15, 0]} material={materials.brassMat}>
              <boxGeometry args={[0.26, 0.2, 0.2]} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} material={materials.ringGoldMat}>
              <ringGeometry args={[0.55, 0.78, 24]} />
            </mesh>
          </group>
          <mesh position={[2.4, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} material={materials.patrikaBoardMat}>
            <boxGeometry args={[2.8, 1.05, 0.12]} />
          </mesh>
          <mesh position={[2.32, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} material={materials.patrikaPlaqueMat}>
            <planeGeometry args={[2.65, 0.92]} />
          </mesh>
        </group>
      </group>

      {/* ========================================================================
          LOCATION 8: WORLD TRADE PARK (WTP) — EXACT ARCHITECTURAL RECREATION
          Matching reference photograph (WorldTradePark-Banner-1.png_3d45b0dc.webp):
          4 Slanted Blue Curtain-Wall Wings + Central Framed Portal Block +
          2 Curved Silver UFO Canopies + Tall Conical-Base Observation Spire
         ======================================================================== */}
      <group>
        {/* Forecourt Paved Public Parking Lot (X: 174..198, Z: 808..878) */}
        <mesh position={[186, ROAD_Y - 0.14, 843]} material={materials.parkingAsphaltMat} receiveShadow>
          <boxGeometry args={[24, 0.3, 72]} />
        </mesh>
        {[812, 819, 826, 864, 871, 876].map((pz, i) => (
          <mesh
            key={`pbay-${i}`}
            position={[184.5, ROAD_Y + 0.02, pz]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={materials.stripeMat}
          >
            <planeGeometry args={[12.5, 0.14]} />
          </mesh>
        ))}

        {/* Static Parked Cars in WTP Parking Area (Shared Memoized Materials) */}
        {parkedWtpCars.map((car, idx) => (
          <group key={`wcar-${idx}`} position={[car.x, ROAD_Y, car.z]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 0.56, 0]} material={materials.carPaintMats[car.matIdx]}>
              <boxGeometry args={[1.7, 0.58, 3.6]} />
            </mesh>
            <mesh position={[0, 1.05, -0.15]} material={materials.carPaintMats[car.matIdx]}>
              <boxGeometry args={[1.45, 0.46, 1.9]} />
            </mesh>
            <mesh position={[0, 1.05, -0.15]} material={materials.windowGlassMat}>
              <boxGeometry args={[1.47, 0.34, 1.72]} />
            </mesh>
            {[
              [-0.78, 1.1],
              [0.78, 1.1],
              [-0.78, -1.1],
              [0.78, -1.1],
            ].map(([wx, wz], wi) => (
              <mesh
                key={wi}
                position={[wx, 0.3, wz]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.tireMat}
              >
                <cylinderGeometry args={[0.3, 0.3, 0.2, 10]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* WTP Central Entrance Pedestrian Plaza & Interactive Spot */}
        <mesh position={[191, PROMENADE_Y - 0.14, 845]} material={materials.plazaMat} receiveShadow>
          <boxGeometry args={[16, 0.3, 20]} />
        </mesh>
        <group position={[WTP_INTERACT_POS.x, PROMENADE_Y, WTP_INTERACT_POS.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} material={materials.ringBlueMat}>
            <ringGeometry args={[0.62, 0.85, 24]} />
          </mesh>
          <mesh position={[8.5, 2.4, 0]} rotation={[0, -Math.PI / 2, 0]} material={materials.cafeSignMat}>
            <planeGeometry args={[5.2, 1.4]} />
          </mesh>
        </group>

        {/* WORLD TRADE PARK MAIN COMPLEX (Centered at X = 214, Z = 845, Facing West -X) */}
        <group position={[WTP_POS.x, PROMENADE_Y, WTP_POS.z]}>
          {/* 4 Symmetrical V-Slanted Blue Curtain-Wall Glass Wings */}
          <mesh
            position={[3, 0, 0]}
            geometry={geos.wingNorthOuter}
            material={materials.wtpGlassMat}
            castShadow
            receiveShadow
          />
          <mesh
            position={[3, 0, 0]}
            geometry={geos.wingNorthInner}
            material={materials.wtpGlassMat}
            castShadow
            receiveShadow
          />
          <mesh
            position={[3, 0, 0]}
            geometry={geos.wingSouthInner}
            material={materials.wtpGlassMat}
            castShadow
            receiveShadow
          />
          <mesh
            position={[3, 0, 0]}
            geometry={geos.wingSouthOuter}
            material={materials.wtpGlassMat}
            castShadow
            receiveShadow
          />

          {/* Silver Slanted Roof & Horizontal Upper-Floor Structural Bands on all 4 Wings */}
          {wtpTopStripes.map((band, idx) => (
            <mesh
              key={`wband-${idx}`}
              position={[-14.1, band.y, band.z]}
              rotation={[band.slope, 0, 0]}
              material={materials.wtpSteelMat}
            >
              <boxGeometry args={[0.45, 0.55, band.len]} />
            </mesh>
          ))}

          {/* Crisp Vertical Aluminum Curtain-Wall Fin Ribs on West Glass Facades */}
          {[-49.5, -29.2, -25.8, -8.2, 8.2, 25.8, 29.2, 49.5].map((rz, idx) => {
            const h = Math.abs(rz) > 40 || Math.abs(rz) < 12 ? 30.8 : 21.5;
            return (
              <mesh key={`wrib-${idx}`} position={[-14.1, h * 0.5, rz]} material={materials.wtpSteelMat}>
                <boxGeometry args={[0.5, h, 0.55]} />
              </mesh>
            );
          })}

          {/* Central Silver-Framed Rectangular Bridge Portal Block */}
          <mesh
            position={[-1, 0, 0]}
            geometry={geos.centerPortalBlock}
            material={materials.wtpGlassMat}
            castShadow
            receiveShadow
          />
          {/* Silver Outer Border Frame around Central Portal Block */}
          <mesh position={[-14.15, 20.1, 0]} material={materials.wtpSteelMat}>
            <boxGeometry args={[0.55, 0.95, 16.4]} />
          </mesh>
          <mesh position={[-14.15, 10.2, -7.8]} material={materials.wtpSteelMat}>
            <boxGeometry args={[0.55, 20.4, 0.85]} />
          </mesh>
          <mesh position={[-14.15, 10.2, 7.8]} material={materials.wtpSteelMat}>
            <boxGeometry args={[0.55, 20.4, 0.85]} />
          </mesh>
          {/* Silver Inner Square Frame around Ground Portal Opening */}
          <mesh position={[-14.18, 9.45, 0]} material={materials.wtpSteelMat}>
            <boxGeometry args={[0.6, 0.65, 10.2]} />
          </mesh>
          <mesh position={[-14.18, 4.7, -4.85]} material={materials.wtpSteelMat}>
            <boxGeometry args={[0.6, 9.4, 0.65]} />
          </mesh>
          <mesh position={[-14.18, 4.7, 4.85]} material={materials.wtpSteelMat}>
            <boxGeometry args={[0.6, 9.4, 0.65]} />
          </mesh>

          {/* Iconic "WORLD TRADE PARK" Fascia Sign along Upper Right of Center Portal */}
          <mesh
            position={[-14.48, 20.95, 3.6]}
            rotation={[0, -Math.PI / 2, 0]}
            material={materials.wtpFasciaMat}
          >
            <planeGeometry args={[8.8, 1.55]} />
          </mesh>
          <mesh position={[-14.22, 20.65, 0]} material={materials.wtpNeonMat}>
            <boxGeometry args={[0.2, 0.22, 16.2]} />
          </mesh>

          {/* NORTH UFO CURVED ENTRANCE CANOPY (Between Wing 1 & Wing 2 at Z = -27.5) */}
          <WtpUfoCanopy
            position={[-13.5, 0, -27.5]}
            steelMat={materials.wtpSteelMat}
            glassMat={materials.wtpGlassMat}
            darkMat={materials.wtpDarkMat}
          />

          {/* SOUTH UFO CURVED ENTRANCE CANOPY + ICONIC TALL OBSERVATION SPIRE (Z = +27.5) */}
          <group position={[-13.5, 0, 27.5]}>
            <WtpUfoCanopy
              position={[0, 0, 0]}
              steelMat={materials.wtpSteelMat}
              glassMat={materials.wtpGlassMat}
              darkMat={materials.wtpDarkMat}
            />
            {/* Tiered Blue-and-Silver Ringed Conical Spire Base */}
            <mesh position={[0, 7.6, 0]} material={materials.wtpGlassMat} castShadow>
              <cylinderGeometry args={[2.1, 4.9, 5.2, 20]} />
            </mesh>
            {[6.2, 7.4, 8.6, 9.8].map((ry, idx) => (
              <mesh key={`sring-${idx}`} position={[0, ry, 0]} material={materials.wtpSteelMat}>
                <cylinderGeometry args={[4.4 - idx * 0.68, 4.6 - idx * 0.68, 0.34, 20]} />
              </mesh>
            ))}

            {/* Tall Sleek Metallic Observation Tower Shaft */}
            <mesh position={[0, 21.5, 0]} material={materials.wtpSteelMat} castShadow>
              <cylinderGeometry args={[0.92, 1.28, 22.8, 14]} />
            </mesh>

            {/* Cantilevered Glazed Circular Observation Pod & Dome Crown */}
            <mesh position={[0, 32.5, 0]} material={materials.wtpSteelMat}>
              <cylinderGeometry args={[3.4, 1.25, 1.4, 18]} />
            </mesh>
            <mesh position={[0, 34.0, 0]} material={materials.wtpGlassMat}>
              <cylinderGeometry args={[3.45, 3.45, 1.75, 18]} />
            </mesh>
            <mesh position={[0, 35.15, 0]} material={materials.wtpSteelMat}>
              <cylinderGeometry args={[3.7, 3.6, 0.55, 18]} />
            </mesh>
            <mesh position={[0, 35.6, 0]} scale={[1, 0.45, 1]} material={materials.wtpSteelMat}>
              <sphereGeometry args={[3.35, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            </mesh>
            <mesh position={[0, 34.9, 0]} material={materials.wtpNeonMat}>
              <cylinderGeometry args={[3.74, 3.74, 0.16, 18]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
