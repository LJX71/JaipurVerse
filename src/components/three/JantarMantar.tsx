import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { MonumentExploreId, TimeOfDay } from '../../types/game';
import {
  MONUMENT_EXPLORE_SPOTS,
  PROMENADE_Y,
  ROAD_Y,
} from '../../world/colliders';
import {
  createJantarMantarOchreTexture,
  createSignTexture,
  createSundialScaleTexture,
  createTerracottaCourtyardTexture,
} from '../../world/textures';

interface JantarMantarProps {
  timeOfDay: TimeOfDay;
  activeMonumentId: MonumentExploreId | null;
}

/**
 * Right-triangle gnomon extruded profile (side view in Z-Y plane, extruded along X).
 * Local Z runs from +halfBase (South, low) to -halfBase (North, apex height).
 */
function createGnomonGeometry(
  widthX: number,
  baseLengthZ: number,
  apexHeightY: number,
): THREE.ExtrudeGeometry {
  const half = baseLengthZ / 2;
  const shape = new THREE.Shape();
  // Shape XY maps before rotation: x -> -z, y -> y
  shape.moveTo(-half, 0);
  shape.lineTo(half, 0);
  shape.lineTo(half, apexHeightY);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: widthX,
    bevelEnabled: false,
  });
  // Center along Z of extrude, then rotate Y -PI/2 so shape-X aligns along -Z (South -> North rise)
  geo.translate(0, 0, -widthX / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Concentric hollow cylinder arc wall segment (useful for Digamsa Yantra 4 portals).
 */
function createArcWallGeometry(
  innerR: number,
  outerR: number,
  height: number,
  startAngle: number,
  arcAngle: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (i / steps) * arcAngle;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = startAngle + (i / steps) * arcAngle;
    shape.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function JantarMantar({ timeOfDay, activeMonumentId }: JantarMantarProps) {
  const merlonRef = useRef<THREE.InstancedMesh>(null);
  const colonnadeArchRef = useRef<THREE.InstancedMesh>(null);
  const markerRingsRef = useRef<THREE.InstancedMesh>(null);

  const textures = useMemo(() => {
    const ochre = createJantarMantarOchreTexture(4, 2);
    const terracotta = createTerracottaCourtyardTexture(10, 10);
    const sundialLinear = createSundialScaleTexture(false);
    const sundialCircle = createSundialScaleTexture(true);
    const gateSignEast = createSignTexture(
      'जंतर मंतर · वेधशाला',
      'JANTAR MANTAR · UNESCO OBSERVATORY',
      '#6d2c24',
      '#ebd095',
      '#fff5df',
    );
    const gateSignSouth = createSignTexture(
      'JANTAR MANTAR',
      'TRIPOLIA GATE · ASTRONOMICAL PARK',
      '#6d2c24',
      '#ebd095',
      '#fff5df',
    );
    const parkingSign = createSignTexture(
      'PARKING ZONE',
      'WALK IN · HERITAGE MONUMENTS →',
      '#1e293b',
      '#f59e0b',
      '#ffffff',
    );
    return {
      ochre,
      terracotta,
      sundialLinear,
      sundialCircle,
      gateSignEast,
      gateSignSouth,
      parkingSign,
    };
  }, []);

  const materials = useMemo(() => {
    const ochreMat = new THREE.MeshStandardMaterial({
      map: textures.ochre,
      roughness: 0.78,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: '#f2e5c6',
      roughness: 0.68,
    });
    const terracottaMat = new THREE.MeshStandardMaterial({
      map: textures.terracotta,
      roughness: 0.84,
    });
    const redStoneMat = new THREE.MeshStandardMaterial({
      color: '#a84336',
      roughness: 0.8,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      color: '#f4efe6',
      roughness: 0.45,
    });
    const bowlMat = new THREE.MeshStandardMaterial({
      color: '#efeae0',
      roughness: 0.35,
      side: THREE.BackSide,
    });
    const sundialScaleMat = new THREE.MeshStandardMaterial({
      map: textures.sundialLinear,
      roughness: 0.42,
      side: THREE.DoubleSide,
    });
    const narivalayaFaceMat = new THREE.MeshStandardMaterial({
      map: textures.sundialCircle,
      roughness: 0.55,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: '#4e3b28',
      roughness: 0.34,
      metalness: 0.76,
    });
    const lawnMat = new THREE.MeshStandardMaterial({
      color: '#3f6e2b',
      roughness: 0.92,
    });
    const hedgeMat = new THREE.MeshStandardMaterial({
      color: '#2c531f',
      roughness: 0.88,
    });
    const woodDoorMat = new THREE.MeshStandardMaterial({
      color: '#4c2b19',
      roughness: 0.82,
    });
    const parkingMat = new THREE.MeshStandardMaterial({
      color: '#272a30',
      roughness: 0.9,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.6,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    return {
      ochreMat,
      creamMat,
      terracottaMat,
      redStoneMat,
      marbleMat,
      bowlMat,
      sundialScaleMat,
      narivalayaFaceMat,
      bronzeMat,
      lawnMat,
      hedgeMat,
      woodDoorMat,
      parkingMat,
      stripeMat,
      ringMat,
    };
  }, [textures]);

  const geometries = useMemo(() => {
    const brihatSamrat = createGnomonGeometry(3.2, 23.2, 17.5);
    const laghuSamrat = createGnomonGeometry(1.5, 5.2, 4.1);
    const rashiGnomon = createGnomonGeometry(0.42, 1.55, 1.28);
    const dhruvaSlope = createGnomonGeometry(1.4, 2.8, 1.75);
    const digamsaOuterQ = createArcWallGeometry(3.05, 3.45, 2.1, 0.2, Math.PI * 0.5 - 0.4);
    const digamsaInnerQ = createArcWallGeometry(1.85, 2.2, 1.45, 0.22, Math.PI * 0.5 - 0.44);
    return {
      brihatSamrat,
      laghuSamrat,
      rashiGnomon,
      dhruvaSlope,
      digamsaOuterQ,
      digamsaInnerQ,
    };
  }, []);

  useEffect(() => {
    materials.ringMat.emissiveIntensity = timeOfDay === 'twilight' ? 1.65 : 0.85;
  }, [timeOfDay, materials.ringMat]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [textures, materials, geometries]);

  // Crenellated merlons along North Wall (Z=120, facing Jantar Mantar / framing Chandra Mahal behind)
  const northMerlons = useMemo(() => {
    const arr: number[] = [];
    for (let x = 51.5; x <= 126; x += 1.6) {
      if (x >= 54 && x <= 62) continue;
      arr.push(x);
    }
    return arr;
  }, []);

  // Arched perimeter colonnade bays along South (Z=191) and East (X=126) walls (Ref 2)
  const colonnadeBays = useMemo(() => {
    const items: Array<{ x: number; z: number; rotY: number }> = [];
    for (let x = 53.5; x <= 124; x += 3.2) {
      if (x >= 103.5 && x <= 114.5) continue; // South Tripolia Gate
      items.push({ x, z: 190.4, rotY: 0 });
    }
    for (let z = 136.5; z <= 188; z += 3.2) {
      items.push({ x: 125.6, z, rotY: Math.PI / 2 });
    }
    return items;
  }, []);

  // 10 Interactive Jantar Mantar Golden Floor Rings
  const jmSpots = useMemo(
    () => MONUMENT_EXPLORE_SPOTS.filter((s) => s.complex === 'jantar_mantar'),
    [],
  );

  // 12 Rashivalaya Zodiac Dials positions on white terrace (X: 87, Z: 175.5)
  const rashiDials = useMemo(() => {
    const list: Array<{ x: number; z: number; rotY: number }> = [];
    const rows = [171.2, 175.8, 180.4];
    const cols = [81.6, 85.2, 88.8, 92.4];
    const yaws = [-0.42, -0.25, -0.1, 0.14, -0.34, 0.04, 0.22, 0.38, -0.18, 0.08, 0.28, 0.46];
    let idx = 0;
    for (const z of rows) {
      for (const x of cols) {
        list.push({ x, z, rotY: yaws[idx++] });
      }
    }
    return list;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (merlonRef.current) {
      northMerlons.forEach((x, idx) => {
        dummy.position.set(x, PROMENADE_Y + 4.45, 119.8);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        merlonRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      merlonRef.current.instanceMatrix.needsUpdate = true;
      merlonRef.current.computeBoundingSphere();
    }

    if (colonnadeArchRef.current) {
      colonnadeBays.forEach((b, idx) => {
        dummy.position.set(b.x, PROMENADE_Y + 2.3, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        colonnadeArchRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      colonnadeArchRef.current.instanceMatrix.needsUpdate = true;
      colonnadeArchRef.current.computeBoundingSphere();
    }

    if (markerRingsRef.current) {
      jmSpots.forEach((s, idx) => {
        const yOff =
          s.id === 'jm_rashivalaya' ? 0.36 : s.id === 'jm_chakra' ? 0.24 : 0.04;
        const activeScale = activeMonumentId === s.id ? 1.22 : 1.0;
        dummy.position.set(s.x, PROMENADE_Y + yOff, s.z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(activeScale, activeScale, 1);
        dummy.updateMatrix();
        markerRingsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      markerRingsRef.current.instanceMatrix.needsUpdate = true;
      markerRingsRef.current.computeBoundingSphere();
    }
  }, [northMerlons, colonnadeBays, jmSpots, activeMonumentId]);

  return (
    <group>
      {/* 1. COURTYARD TERRACOTTA BASE & MANICURED OBSERVATORY LAWNS */}
      <mesh position={[89.0, PROMENADE_Y - 0.14, 156.0]} material={materials.terracottaMat} receiveShadow>
        <boxGeometry args={[78.0, 0.28, 72.0]} />
      </mesh>

      {/* Lawn Quadrants (West, Central, North-West, East Flanking Samrat) */}
      {[
        { x: 63.0, z: 162.0, w: 20.0, d: 44.0 },
        { x: 63.0, z: 130.5, w: 20.0, d: 13.0 },
        { x: 85.0, z: 138.0, w: 19.0, d: 28.0 },
        { x: 102.0, z: 158.0, w: 9.0, d: 14.0 },
        { x: 120.5, z: 153.0, w: 8.5, d: 22.0 },
      ].map((lawn, idx) => (
        <group key={`lawn-${idx}`} position={[lawn.x, PROMENADE_Y, lawn.z]}>
          <mesh position={[0, 0.018, 0]} material={materials.lawnMat} receiveShadow>
            <boxGeometry args={[lawn.w, 0.04, lawn.d]} />
          </mesh>
          {/* Low crisp garden border hedges */}
          <mesh position={[0, 0.22, -lawn.d / 2 + 0.22]} material={materials.hedgeMat} castShadow>
            <boxGeometry args={[lawn.w, 0.42, 0.44]} />
          </mesh>
          <mesh position={[0, 0.22, lawn.d / 2 - 0.22]} material={materials.hedgeMat} castShadow>
            <boxGeometry args={[lawn.w, 0.42, 0.44]} />
          </mesh>
        </group>
      ))}

      {/* Large White Marble Astronomical Floor Pavement (East-North Square visible in aerial ref 1 & 5) */}
      <mesh position={[106.0, PROMENADE_Y + 0.025, 136.0]} material={materials.marbleMat} receiveShadow>
        <boxGeometry args={[18.0, 0.05, 18.0]} />
      </mesh>
      <mesh position={[106.0, PROMENADE_Y + 0.055, 136.0]} material={materials.redStoneMat}>
        <boxGeometry args={[17.8, 0.01, 0.12]} />
      </mesh>
      <mesh position={[106.0, PROMENADE_Y + 0.055, 136.0]} material={materials.redStoneMat}>
        <boxGeometry args={[0.12, 0.01, 17.8]} />
      </mesh>

      {/* 2. PERIMETER WALLS, NORTH CRENELLATIONS & ARCHED COLONNADES */}
      {/* North Wall (Z=119.8) split at City Palace Passage X=54..62 */}
      <mesh position={[52.0, PROMENADE_Y + 2.0, 119.8]} material={materials.ochreMat} castShadow receiveShadow>
        <boxGeometry args={[4.0, 4.0, 1.2]} />
      </mesh>
      <mesh position={[94.0, PROMENADE_Y + 2.0, 119.8]} material={materials.ochreMat} castShadow receiveShadow>
        <boxGeometry args={[64.0, 4.0, 1.2]} />
      </mesh>
      <instancedMesh
        ref={merlonRef}
        args={[undefined, materials.creamMat, northMerlons.length]}
        castShadow
      >
        <boxGeometry args={[0.92, 0.9, 0.65]} />
      </instancedMesh>

      {/* West Wall (X=50.5) */}
      <mesh position={[50.5, PROMENADE_Y + 2.4, 156.0]} material={materials.ochreMat} castShadow receiveShadow>
        <boxGeometry args={[1.6, 4.8, 72.0]} />
      </mesh>

      {/* South Wall (Z=191.5) & East Wall (X=127.0) with Arched Colonnade Bays */}
      <mesh position={[77.0, PROMENADE_Y + 2.4, 191.6]} material={materials.creamMat} castShadow receiveShadow>
        <boxGeometry args={[54.0, 4.8, 1.8]} />
      </mesh>
      <mesh position={[120.8, PROMENADE_Y + 2.4, 191.6]} material={materials.creamMat} castShadow receiveShadow>
        <boxGeometry args={[14.0, 4.8, 1.8]} />
      </mesh>
      <mesh position={[127.0, PROMENADE_Y + 2.4, 162.8]} material={materials.creamMat} castShadow receiveShadow>
        <boxGeometry args={[1.8, 4.8, 58.0]} />
      </mesh>
      <instancedMesh
        ref={colonnadeArchRef}
        args={[undefined, materials.ochreMat, colonnadeBays.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.85, 4.6, 1.1]} />
      </instancedMesh>

      {/* 3. BRIHAT SAMRAT YANTRA (World's Largest Stone Sundial, X=111.5, Z=170.0) */}
      <group position={[111.5, PROMENADE_Y, 170.0]}>
        {/* Courtyard Terracotta Plinth */}
        <mesh position={[0, 0.04, 0]} material={materials.terracottaMat} receiveShadow>
          <boxGeometry args={[24.0, 0.08, 26.0]} />
        </mesh>

        {/* Massive Triangular Stone Gnomon rising South (+11.6) to North (-11.6) at 26.9 deg */}
        <mesh geometry={geometries.brihatSamrat} material={materials.ochreMat} castShadow receiveShadow />

        {/* Central Ascent Stair Steps up the inclined hypotenuse */}
        {Array.from({ length: 18 }).map((_, idx) => {
          const t = (idx + 0.5) / 18;
          const z = 11.2 - t * 21.8;
          const y = t * 16.4;
          return (
            <mesh
              key={`sam-step-${idx}`}
              position={[0, y, z]}
              material={materials.creamMat}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[1.7, 0.52, 1.25]} />
            </mesh>
          );
        })}

        {/* Recessed Arched Windows along East & West Faces of Samrat Gnomon (Ref 2) */}
        {[
          { z: -7.5, h: 10.5 },
          { z: -4.2, h: 7.5 },
          { z: -0.8, h: 4.5 },
        ].map((bay, i) => (
          <mesh
            key={`sam-arch-${i}`}
            position={[0, bay.h * 0.55, bay.z]}
            material={materials.redStoneMat}
          >
            <boxGeometry args={[3.32, bay.h * 0.36, 1.5]} />
          </mesh>
        ))}

        {/* Iconic Apex Chhatri Cupola on Samrat Yantra Summit */}
        <group position={[0, 17.45, -10.5]}>
          <mesh position={[0, 0.15, 0]} material={materials.creamMat}>
            <boxGeometry args={[2.5, 0.3, 2.5]} />
          </mesh>
          {[
            [-0.95, -0.95],
            [0.95, -0.95],
            [-0.95, 0.95],
            [0.95, 0.95],
          ].map(([px, pz], idx) => (
            <mesh key={`chhatri-p-${idx}`} position={[px, 1.05, pz]} material={materials.creamMat} castShadow>
              <cylinderGeometry args={[0.1, 0.12, 1.65, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 2.05, 0]} material={materials.creamMat} castShadow>
            <sphereGeometry args={[1.25, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          </mesh>
          <mesh position={[0, 3.35, 0]} material={materials.ringMat}>
            <cylinderGeometry args={[0.04, 0.1, 0.45, 8]} />
          </mesh>
        </group>

        {/* Curved Marble Quadrant Arcs flanking West (-X) & East (+X) */}
        {[-1, 1].map((side) => (
          <group key={`quad-wing-${side}`}>
            {Array.from({ length: 10 }).map((_, seg) => {
              const frac = (seg + 0.5) / 10;
              const angle = frac * 1.18;
              const dist = 2.4 + Math.sin(angle) * 6.8;
              const y = 0.55 + (1 - Math.cos(angle)) * 6.2;
              const tiltZ = side * (angle - 0.18);
              return (
                <group
                  key={`quad-seg-${seg}`}
                  position={[side * dist, y, 0.6]}
                  rotation={[0, 0, tiltZ]}
                >
                  <mesh material={materials.sundialScaleMat} castShadow receiveShadow>
                    <boxGeometry args={[1.32, 0.38, 4.4]} />
                  </mesh>
                  <mesh position={[0, -0.35, 0]} material={materials.ochreMat} castShadow>
                    <boxGeometry args={[1.38, 0.42, 4.5]} />
                  </mesh>
                </group>
              );
            })}
            {/* Quadrant Masonry Support Pier at Outer Tip */}
            <mesh position={[side * 8.6, 2.2, 0.6]} material={materials.ochreMat} castShadow receiveShadow>
              <boxGeometry args={[1.5, 4.4, 4.8]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. RASHIVALAYA YANTRA (Raised White Terrace with 12 Zodiac Sundials, X=87, Z=175.8) */}
      <group position={[87.0, PROMENADE_Y, 175.8]}>
        <mesh position={[0, 0.17, 0]} material={materials.marbleMat} receiveShadow castShadow>
          <boxGeometry args={[19.5, 0.34, 16.5]} />
        </mesh>
        {/* Entry Steps along North edge */}
        <mesh position={[0, 0.09, -8.55]} material={materials.marbleMat} receiveShadow>
          <boxGeometry args={[5.5, 0.18, 0.7]} />
        </mesh>
        {rashiDials.map((d, idx) => (
          <group
            key={`rashi-${idx}`}
            position={[d.x - 87.0, 0.34, d.z - 175.8]}
            rotation={[0, d.rotY, 0]}
          >
            <mesh geometry={geometries.rashiGnomon} material={materials.ochreMat} castShadow receiveShadow />
            <mesh position={[-0.7, 0.36, 0]} rotation={[0, 0, -0.55]} material={materials.sundialScaleMat} castShadow>
              <boxGeometry args={[0.95, 0.14, 0.92]} />
            </mesh>
            <mesh position={[0.7, 0.36, 0]} rotation={[0, 0, 0.55]} material={materials.sundialScaleMat} castShadow>
              <boxGeometry args={[0.95, 0.14, 0.92]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 5. JAI PRAKASH YANTRA (Twin Concave Hemispherical Bowls, X=86, Z=152.5) */}
      <group position={[86.0, PROMENADE_Y, 152.5]}>
        <mesh position={[0, 0.36, 0]} material={materials.redStoneMat} castShadow receiveShadow>
          <boxGeometry args={[7.8, 0.72, 10.6]} />
        </mesh>
        {/* Twin Marble Rimmed Bowls (-2.6 North, +2.6 South) */}
        {[-2.55, 2.55].map((bz, idx) => (
          <group key={`jp-bowl-${idx}`} position={[0, 0.73, bz]}>
            <mesh material={materials.marbleMat}>
              <ringGeometry args={[2.1, 2.48, 28]} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} material={materials.bowlMat} receiveShadow>
              <sphereGeometry args={[2.1, 24, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
            </mesh>
            {/* Crosshair sighting wires & central sighting ring */}
            <mesh position={[0, 0.03, 0]} material={materials.bronzeMat}>
              <boxGeometry args={[4.2, 0.03, 0.05]} />
            </mesh>
            <mesh position={[0, 0.03, 0]} material={materials.bronzeMat}>
              <boxGeometry args={[0.05, 0.03, 4.2]} />
            </mesh>
            <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.bronzeMat}>
              <torusGeometry args={[0.26, 0.03, 8, 18]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 6. RAM YANTRA (Twin Open-Roof 12-Pillar Cylindrical Pavilions, X=63.5, Z=162 & Z=175.5) */}
      {[162.0, 175.5].map((rz, pIdx) => (
        <group key={`ram-${pIdx}`} position={[63.5, PROMENADE_Y, rz]}>
          <mesh position={[0, 0.06, 0]} material={materials.marbleMat} receiveShadow>
            <cylinderGeometry args={[3.35, 3.45, 0.12, 24]} />
          </mesh>
          {/* Central Sighting Gnomon Pillar */}
          <mesh position={[0, 2.05, 0]} material={materials.ochreMat} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.42, 4.1, 14]} />
          </mesh>
          {/* 12 Outer Piers & Radial Floor Sectors */}
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            const px = Math.cos(a) * 2.85;
            const pz = Math.sin(a) * 2.85;
            return (
              <group key={`ram-p-${i}`}>
                <mesh
                  position={[px, 2.05, pz]}
                  rotation={[0, -a, 0]}
                  material={materials.ochreMat}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[0.62, 4.0, 0.72]} />
                </mesh>
                <mesh
                  position={[Math.cos(a) * 1.55, 0.48, Math.sin(a) * 1.55]}
                  rotation={[0, -a, 0]}
                  material={materials.creamMat}
                >
                  <boxGeometry args={[2.3, 0.76, 0.36]} />
                </mesh>
              </group>
            );
          })}
          {/* Top Architrave Ring */}
          <mesh position={[0, 4.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.ochreMat} castShadow>
            <torusGeometry args={[2.88, 0.36, 8, 28]} />
          </mesh>
        </group>
      ))}

      {/* 7. DIGAMSA YANTRA (Concentric Ochre & Terracotta Azimuth Rings, X=62.5, Z=147.0) */}
      <group position={[62.5, PROMENADE_Y, 147.0]}>
        <mesh position={[0, 0.05, 0]} material={materials.marbleMat} receiveShadow>
          <cylinderGeometry args={[3.65, 3.7, 0.1, 24]} />
        </mesh>
        {[0, 1, 2, 3].map((q) => (
          <group key={`dig-q-${q}`} rotation={[0, q * (Math.PI / 2), 0]}>
            <mesh geometry={geometries.digamsaOuterQ} material={materials.ochreMat} castShadow receiveShadow />
            <mesh geometry={geometries.digamsaInnerQ} material={materials.redStoneMat} castShadow receiveShadow />
          </group>
        ))}
        <mesh position={[0, 0.85, 0]} material={materials.marbleMat} castShadow>
          <cylinderGeometry args={[0.42, 0.46, 1.7, 14]} />
        </mesh>
      </group>

      {/* 8. CHAKRA YANTRA (Twin Bronze Rings on Raised Terrace, X=76.0, Z=139.0) */}
      <group position={[76.0, PROMENADE_Y, 139.0]}>
        <mesh position={[0, 0.11, 0]} material={materials.marbleMat} receiveShadow castShadow>
          <boxGeometry args={[7.6, 0.22, 6.2]} />
        </mesh>
        {[-1.35, 1.35].map((rx, idx) => (
          <group key={`chakra-ring-${idx}`} position={[rx, 0.22, -1.1]}>
            <mesh position={[0, 0.48, 0]} material={materials.redStoneMat} castShadow>
              <boxGeometry args={[1.45, 0.96, 1.05]} />
            </mesh>
            <mesh position={[0, 1.95, 0]} material={materials.bronzeMat} castShadow>
              <torusGeometry args={[1.28, 0.08, 10, 32]} />
            </mesh>
            <mesh position={[0, 1.95, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.bronzeMat}>
              <cylinderGeometry args={[0.035, 0.035, 2.52, 8]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 9. LAGHU SAMRAT YANTRA (X=63.5, Z=132.0) */}
      <group position={[63.5, PROMENADE_Y, 132.0]}>
        <mesh geometry={geometries.laghuSamrat} material={materials.ochreMat} castShadow receiveShadow />
        {[-1.35, 1.35].map((side, idx) => (
          <mesh
            key={`laghu-q-${idx}`}
            position={[side, 1.15, 0]}
            rotation={[0, 0, side > 0 ? 0.5 : -0.5]}
            material={materials.sundialScaleMat}
            castShadow
          >
            <boxGeometry args={[1.8, 0.24, 2.1]} />
          </mesh>
        ))}
      </group>

      {/* 10. NARIVALAYA YANTRA (Red & Cream Circular Equatorial Wall Dial, X=87.5, Z=126.5 - Ref 5) */}
      <group position={[87.5, PROMENADE_Y, 126.5]}>
        <mesh position={[0, 1.85, 0]} material={materials.ochreMat} castShadow receiveShadow>
          <boxGeometry args={[4.4, 3.7, 2.6]} />
        </mesh>
        {/* South Equatorial Dial Disc angled steeply toward Celestial Equator */}
        <mesh
          position={[0, 2.05, 1.36]}
          rotation={[Math.PI / 2 - 0.45, 0, 0]}
          material={materials.narivalayaFaceMat}
          castShadow
        >
          <cylinderGeometry args={[1.48, 1.54, 0.24, 32]} />
        </mesh>
        {/* Central Gnomon Pin */}
        <mesh position={[0, 2.35, 1.65]} rotation={[Math.PI / 2 - 0.45, 0, 0]} material={materials.bronzeMat}>
          <cylinderGeometry args={[0.04, 0.06, 0.95, 8]} />
        </mesh>
      </group>

      {/* 11. DHRUVA DARSHAK PATTIKA (Polaris Pointer Slab, X=74.5, Z=126.5) */}
      <group position={[74.5, PROMENADE_Y, 126.5]}>
        <mesh geometry={geometries.dhruvaSlope} material={materials.creamMat} castShadow receiveShadow />
      </group>

      {/* 12. DAKSHINOTTARA BHITTI & YANTRA RAJ (Meridian Wall & Brass Astrolabe, East Plaza) */}
      <group position={[97.3, PROMENADE_Y, 136.0]}>
        <mesh position={[0, 2.2, 0]} material={materials.ochreMat} castShadow receiveShadow>
          <boxGeometry args={[1.3, 4.4, 8.8]} />
        </mesh>
        <mesh position={[0.7, 2.4, -2.1]} rotation={[0, 0, Math.PI / 2]} material={materials.marbleMat}>
          <cylinderGeometry args={[1.65, 1.65, 0.08, 24, 1, false, 0, Math.PI]} />
        </mesh>
        <mesh position={[0.7, 2.4, 2.1]} rotation={[0, 0, Math.PI / 2]} material={materials.marbleMat}>
          <cylinderGeometry args={[1.65, 1.65, 0.08, 24, 1, false, 0, Math.PI]} />
        </mesh>
      </group>
      <group position={[118.0, PROMENADE_Y, 139.0]}>
        {[-1.35, 1.35].map((px, i) => (
          <mesh key={`yr-pier-${i}`} position={[px, 2.15, 0]} material={materials.ochreMat} castShadow>
            <boxGeometry args={[0.55, 4.3, 0.75]} />
          </mesh>
        ))}
        <mesh position={[0, 4.25, 0]} material={materials.ochreMat} castShadow>
          <boxGeometry args={[3.3, 0.45, 0.8]} />
        </mesh>
        {/* Suspended Bronze Astrolabe Disc */}
        <mesh position={[0, 2.35, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.bronzeMat} castShadow>
          <cylinderGeometry args={[1.18, 1.18, 0.09, 28]} />
        </mesh>
      </group>

      {/* 13. PEDESTRIAN ENTRANCE GATES & OUTER STREET PARKING BAYS */}
      {/* East Sireh Deori Observatory Portal (X=146, Z=129) */}
      <group position={[145.5, PROMENADE_Y, 129.0]} rotation={[0, Math.PI / 2, 0]}>
        {[-4.4, 4.4].map((px, i) => (
          <mesh key={`jm-eg-p-${i}`} position={[px, 3.2, 0]} material={materials.redStoneMat} castShadow>
            <boxGeometry args={[1.8, 6.4, 4.2]} />
          </mesh>
        ))}
        <mesh position={[0, 5.9, 0]} material={materials.redStoneMat} castShadow>
          <boxGeometry args={[10.6, 1.6, 4.2]} />
        </mesh>
        <mesh position={[0, 7.1, 0]} material={materials.ochreMat} castShadow>
          <boxGeometry args={[11.0, 0.9, 4.5]} />
        </mesh>
        {/* Open Wooden Doors Folded Flat Inside Pier Sides */}
        {[-3.2, 3.2].map((dx, i) => (
          <mesh key={`jm-ed-${i}`} position={[dx, 2.2, -1.35]} material={materials.woodDoorMat}>
            <boxGeometry args={[0.35, 4.2, 1.9]} />
          </mesh>
        ))}
        <mesh position={[0, 5.9, 2.18]}>
          <planeGeometry args={[6.4, 1.25]} />
          <meshStandardMaterial map={textures.gateSignEast} roughness={0.45} />
        </mesh>
      </group>

      {/* South Tripolia Observatory Gate (X=109, Z=204) */}
      <group position={[109.0, PROMENADE_Y, 204.0]}>
        {[-4.6, 4.6].map((px, i) => (
          <mesh key={`jm-sg-p-${i}`} position={[px, 3.2, 0]} material={materials.redStoneMat} castShadow>
            <boxGeometry args={[2.0, 6.4, 6.0]} />
          </mesh>
        ))}
        <mesh position={[0, 5.9, 0]} material={materials.redStoneMat} castShadow>
          <boxGeometry args={[11.2, 1.6, 6.0]} />
        </mesh>
        <mesh position={[0, 7.1, 0]} material={materials.ochreMat} castShadow>
          <boxGeometry args={[11.6, 0.9, 6.4]} />
        </mesh>
        <mesh position={[0, 5.9, 3.08]}>
          <planeGeometry args={[6.6, 1.25]} />
          <meshStandardMaterial map={textures.gateSignSouth} roughness={0.45} />
        </mesh>
      </group>

      {/* Outer Sireh Deori Street Parking Bay (X=150.2..156.5, Z=90..120) */}
      <group position={[153.3, ROAD_Y, 105.0]}>
        <mesh position={[0, 0.01, 0]} material={materials.parkingMat} receiveShadow>
          <boxGeometry args={[6.2, 0.04, 29.5]} />
        </mesh>
        {[-12, -6, 0, 6, 12].map((pz, i) => (
          <mesh key={`bay-line-${i}`} position={[0, 0.04, pz]} material={materials.stripeMat}>
            <boxGeometry args={[5.4, 0.02, 0.14]} />
          </mesh>
        ))}
        <group position={[-2.9, 0.1, -13.5]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 1.45, 0]} material={materials.bronzeMat}>
            <cylinderGeometry args={[0.06, 0.07, 2.9, 8]} />
          </mesh>
          <mesh position={[0, 2.75, 0]}>
            <boxGeometry args={[2.4, 0.85, 0.08]} />
            <meshStandardMaterial map={textures.parkingSign} roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* Outer Tripolia Street Parking Bay (X=99..119, Z=212.5..218.2) */}
      <group position={[109.0, ROAD_Y, 215.2]}>
        <mesh position={[0, 0.01, 0]} material={materials.parkingMat} receiveShadow>
          <boxGeometry args={[20.0, 0.04, 5.6]} />
        </mesh>
        {[-8, -4, 0, 4, 8].map((px, i) => (
          <mesh key={`tri-bay-${i}`} position={[px, 0.04, 0]} material={materials.stripeMat}>
            <boxGeometry args={[0.14, 0.02, 4.8]} />
          </mesh>
        ))}
      </group>

      {/* 14. INTERACTIVE GOLDEN GROUND MEDALLIONS FOR ALL 10 INSTRUMENTS */}
      <instancedMesh
        ref={markerRingsRef}
        args={[undefined, materials.ringMat, jmSpots.length]}
      >
        <ringGeometry args={[0.72, 1.02, 24]} />
      </instancedMesh>
    </group>
  );
}
