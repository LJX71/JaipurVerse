import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import { PROMENADE_Y } from '../../world/colliders';
import { createSignTexture } from '../../world/textures';

interface UrbanCityBuildingsProps {
  timeOfDay: TimeOfDay;
}

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  floors: number;
  floorH: number;
  color: string;
  facing: 'east' | 'west' | 'north' | 'south';
  modern?: boolean;
  hasBalcony?: boolean;
}

/**
 * Reusable Modern Urban Glass Cafe with Outdoor Patio Tables, Umbrellas & Planters
 */
function ModernCafePlaza({
  position,
  rotationY = 0,
  signMat,
  glassMat,
  interiorGlowMat,
  woodMat,
  steelMat,
  umbrellaMat,
  planterMat,
  leafMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  signMat: THREE.Material;
  glassMat: THREE.Material;
  interiorGlowMat: THREE.Material;
  woodMat: THREE.Material;
  steelMat: THREE.Material;
  umbrellaMat: THREE.Material;
  planterMat: THREE.Material;
  leafMat: THREE.Material;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Raised Timber & Stone Outdoor Patio Deck */}
      <mesh position={[0, 0.12, 0]} material={woodMat} receiveShadow>
        <boxGeometry args={[11.6, 0.24, 13.6]} />
      </mesh>

      {/* Cafe Glass Pavilion Body (set back on X so front patio has open seating) */}
      <mesh position={[-2.4, 2.35, 0]} material={interiorGlowMat}>
        <boxGeometry args={[5.4, 4.1, 11.8]} />
      </mesh>
      <mesh position={[-2.3, 2.35, 0]} material={glassMat}>
        <boxGeometry args={[5.7, 4.2, 12.1]} />
      </mesh>
      {/* Brushed Aluminum Curtain-Wall Mullions */}
      {[-5.6, -2.8, 0, 2.8, 5.6].map((mz, i) => (
        <mesh key={i} position={[0.58, 2.35, mz]} material={steelMat}>
          <boxGeometry args={[0.16, 4.3, 0.16]} />
        </mesh>
      ))}
      {/* Cantilevered Overhang Canopy & Fascia Sign */}
      <mesh position={[0.2, 4.65, 0]} material={steelMat} castShadow>
        <boxGeometry args={[7.4, 0.34, 13.2]} />
      </mesh>
      <mesh position={[3.95, 4.82, 0]} rotation={[0, Math.PI / 2, 0]} material={signMat}>
        <planeGeometry args={[7.6, 1.85]} />
      </mesh>

      {/* Outdoor Patio Tables + Parasol Umbrellas + Chairs */}
      {[-3.4, 0, 3.4].map((tz, i) => (
        <group key={`ctbl-${i}`} position={[3.0, 0.24, tz]}>
          <mesh position={[0, 0.4, 0]} material={steelMat}>
            <cylinderGeometry args={[0.05, 0.08, 0.8, 6]} />
          </mesh>
          <mesh position={[0, 0.82, 0]} material={woodMat}>
            <cylinderGeometry args={[0.62, 0.62, 0.06, 12]} />
          </mesh>
          <mesh position={[0, 1.55, 0]} material={steelMat}>
            <cylinderGeometry args={[0.03, 0.03, 1.5, 6]} />
          </mesh>
          <mesh position={[0, 2.28, 0]} material={umbrellaMat}>
            <coneGeometry args={[1.38, 0.42, 8]} />
          </mesh>
          {/* Side cafe chairs */}
          <mesh position={[0, 0.45, -0.78]} material={steelMat}>
            <boxGeometry args={[0.42, 0.45, 0.42]} />
          </mesh>
          <mesh position={[0, 0.45, 0.78]} material={steelMat}>
            <boxGeometry args={[0.42, 0.45, 0.42]} />
          </mesh>
        </group>
      ))}

      {/* Ornamental Patio Planters */}
      {[-5.6, 5.6].map((pz, i) => (
        <group key={`cplant-${i}`} position={[5.1, 0.24, pz]}>
          <mesh position={[0, 0.32, 0]} material={planterMat}>
            <boxGeometry args={[0.85, 0.64, 0.85]} />
          </mesh>
          <mesh position={[0, 0.88, 0]} material={leafMat}>
            <dodecahedronGeometry args={[0.48, 0]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Realistic Multi-Storey Jaipur Urban Buildings, Apartments, Commercial Plazas & Modern Cafes:
 * - Real 3D recessed window frames, reflective glass panes, projecting balconies, floor cornices & rooftop tanks
 * - Concentrated Modern Cafes at World Trade Park Plaza, JLN Marg Commercial Strip & Bapu Bazaar Corner
 * - Heavily instanced to maintain locked 60fps across the entire open world
 */
export function UrbanCityBuildings({ timeOfDay }: UrbanCityBuildingsProps) {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const ledgeRef = useRef<THREE.InstancedMesh>(null);
  const windowFrameRef = useRef<THREE.InstancedMesh>(null);
  const windowGlassRef = useRef<THREE.InstancedMesh>(null);
  const balconyRef = useRef<THREE.InstancedMesh>(null);
  const tankRef = useRef<THREE.InstancedMesh>(null);

  const textures = useMemo(() => {
    const wtpCafeSign = createSignTexture(
      'ROASTERY COFFEE CO.',
      'WTP PLAZA · ESPRESSO & BISTRO',
      '#1e293b',
      '#38bdf8',
      '#f8fafc',
    );
    const jlnCafeSign = createSignTexture(
      'JAIPUR BREW & BITES',
      'SPECIALTY COFFEE · OUTDOOR PATIO',
      '#271812',
      '#f59e0b',
      '#fffbeb',
    );
    const bapuCafeSign = createSignTexture(
      'PINK CITY ROASTERS',
      'COLD BREW · CHAI · BAKERY',
      '#4a1820',
      '#f2b866',
      '#fff8ed',
    );
    return { wtpCafeSign, jlnCafeSign, bapuCafeSign };
  }, []);

  const materials = useMemo(() => {
    const bodyMat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0.06 });
    const ledgeMat = new THREE.MeshStandardMaterial({ color: '#ede7de', roughness: 0.68 });
    const winFrameMat = new THREE.MeshStandardMaterial({
      color: '#252b33',
      roughness: 0.42,
      metalness: 0.55,
    });
    const winGlassMat = new THREE.MeshStandardMaterial({
      color: '#3c6e91',
      emissive: new THREE.Color('#ffcf86'),
      emissiveIntensity: 0.08,
      roughness: 0.15,
      metalness: 0.48,
    });
    const tankMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 });

    // Cafe materials
    const cafeGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#bfe8ff',
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.25,
    });
    const cafeGlowMat = new THREE.MeshStandardMaterial({
      color: '#3c291d',
      emissive: new THREE.Color('#ffba66'),
      emissiveIntensity: 0.35,
      roughness: 0.75,
    });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#6b4228', roughness: 0.78 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.3, metalness: 0.78 });
    const umbrellaBlueMat = new THREE.MeshStandardMaterial({ color: '#0369a1', roughness: 0.7 });
    const umbrellaTerracottaMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.7 });
    const planterMat = new THREE.MeshStandardMaterial({ color: '#a86051', roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#2d6a2e', roughness: 0.85 });

    const wtpCafeSignMat = new THREE.MeshStandardMaterial({ map: textures.wtpCafeSign, roughness: 0.42 });
    const jlnCafeSignMat = new THREE.MeshStandardMaterial({ map: textures.jlnCafeSign, roughness: 0.42 });
    const bapuCafeSignMat = new THREE.MeshStandardMaterial({ map: textures.bapuCafeSign, roughness: 0.42 });

    return {
      bodyMat,
      ledgeMat,
      winFrameMat,
      winGlassMat,
      tankMat,
      cafeGlassMat,
      cafeGlowMat,
      woodMat,
      steelMat,
      umbrellaBlueMat,
      umbrellaTerracottaMat,
      planterMat,
      leafMat,
      wtpCafeSignMat,
      jlnCafeSignMat,
      bapuCafeSignMat,
    };
  }, [textures]);

  useEffect(() => {
    materials.winGlassMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 0.65 : timeOfDay === 'sunset' ? 0.28 : 0.06;
    materials.cafeGlowMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 1.85 : timeOfDay === 'sunset' ? 0.95 : 0.28;
  }, [timeOfDay, materials.winGlassMat, materials.cafeGlowMat]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  // Curated urban buildings flanking JLN Marg + city skyline framing around Pink City (Zero Hills!)
  const buildings = useMemo<BuildingSpec[]>(
    () => [
      // --- JLN MARG WEST SIDE (South of Statue Circle Boulevard Z=408..432) ---
      { x: 135, z: 454, w: 14, d: 22, floors: 5, floorH: 3.5, color: '#cf7f70', facing: 'east', hasBalcony: true },
      { x: 134, z: 478, w: 15, d: 18, floors: 4, floorH: 3.4, color: '#c4cdd6', facing: 'east', modern: true },

      // --- JLN MARG WEST SIDE (Between Toran Dwar & Patrika Gate, Z: 556..636) ---
      { x: 135, z: 562, w: 14, d: 22, floors: 5, floorH: 3.5, color: '#d7b89c', facing: 'east', hasBalcony: true },
      { x: 134, z: 590, w: 15, d: 24, floors: 6, floorH: 3.6, color: '#b7c6d4', facing: 'east', modern: true },
      { x: 135, z: 620, w: 14, d: 22, floors: 4, floorH: 3.4, color: '#e4d5c3', facing: 'east', hasBalcony: true },

      // --- JLN MARG WEST SIDE (South of Patrika Gate, Z: 744..882) ---
      { x: 135, z: 752, w: 14, d: 22, floors: 5, floorH: 3.5, color: '#d8c2ad', facing: 'east', hasBalcony: true },
      { x: 134, z: 782, w: 15, d: 24, floors: 6, floorH: 3.6, color: '#a8bac9', facing: 'east', modern: true },
      { x: 135, z: 878, w: 14, d: 22, floors: 5, floorH: 3.5, color: '#d48777', facing: 'east', hasBalcony: true },

      // --- JLN MARG EAST SIDE (Commercial & Residential Corridor, Z: 404..775) ---
      { x: 194, z: 412, w: 14, d: 22, floors: 4, floorH: 3.4, color: '#d88b7b', facing: 'west', hasBalcony: true },
      { x: 195, z: 440, w: 15, d: 24, floors: 5, floorH: 3.5, color: '#e2d2be', facing: 'west', hasBalcony: true },
      { x: 195, z: 472, w: 15, d: 26, floors: 6, floorH: 3.6, color: '#b4c5d4', facing: 'west', modern: true },
      { x: 194, z: 506, w: 14, d: 24, floors: 4, floorH: 3.4, color: '#d9c0a8', facing: 'west', hasBalcony: true },
      { x: 195, z: 540, w: 15, d: 24, floors: 5, floorH: 3.5, color: '#cad4de', facing: 'west', modern: true },
      // Z=582 has the Walk-In JLN Marg Modern Cafe
      { x: 195, z: 618, w: 15, d: 24, floors: 6, floorH: 3.6, color: '#dfd0bc', facing: 'west', hasBalcony: true },
      { x: 194, z: 652, w: 14, d: 24, floors: 5, floorH: 3.5, color: '#d68576', facing: 'west', hasBalcony: true },
      { x: 195, z: 686, w: 15, d: 26, floors: 6, floorH: 3.6, color: '#aebfcb', facing: 'west', modern: true },
      { x: 194, z: 722, w: 14, d: 24, floors: 5, floorH: 3.5, color: '#e1d0bc', facing: 'west', hasBalcony: true },
      { x: 195, z: 758, w: 15, d: 26, floors: 6, floorH: 3.6, color: '#bdccd8', facing: 'west', modern: true },

      // --- URBAN SKYLINE BACKDROP BLOCKS (Framing Pink City & South Horizon with Zero Hills) ---
      { x: 204, z: 120, w: 18, d: 30, floors: 4, floorH: 3.3, color: '#d98a7a', facing: 'west' },
      { x: 204, z: 200, w: 18, d: 34, floors: 5, floorH: 3.3, color: '#e2d2c0', facing: 'west' },
      { x: 204, z: 295, w: 18, d: 34, floors: 4, floorH: 3.3, color: '#d58374', facing: 'west' },
      { x: 204, z: 365, w: 18, d: 30, floors: 5, floorH: 3.3, color: '#c7d1da', facing: 'west', modern: true },
      { x: -16, z: 245, w: 18, d: 32, floors: 4, floorH: 3.3, color: '#d78678', facing: 'east' },
      { x: 75, z: 685, w: 18, d: 40, floors: 5, floorH: 3.5, color: '#dcd0c2', facing: 'east' },
      { x: 256, z: 845, w: 22, d: 76, floors: 7, floorH: 3.6, color: '#b5c3cf', facing: 'west', modern: true },
    ],
    [],
  );

  // Precompute all instanced transforms for building bodies, floor ledges, 3D windows, balconies, and water tanks
  const instances = useMemo(() => {
    const ledges: Array<{ x: number; y: number; z: number; sx: number; sz: number }> = [];
    const windows: Array<{ x: number; y: number; z: number; rotY: number; sx: number; sy: number }> = [];
    const balconies: Array<{ x: number; y: number; z: number; rotY: number }> = [];
    const tanks: Array<{ x: number; y: number; z: number }> = [];

    for (const b of buildings) {
      const totalH = b.floors * b.floorH;
      const rotY =
        b.facing === 'east'
          ? Math.PI / 2
          : b.facing === 'west'
            ? -Math.PI / 2
            : b.facing === 'north'
              ? Math.PI
              : 0;

      // Floor ledges
      for (let f = 1; f <= b.floors; f++) {
        ledges.push({
          x: b.x,
          y: PROMENADE_Y + f * b.floorH,
          z: b.z,
          sx: b.w + 0.5,
          sz: b.d + 0.5,
        });
      }

      // Rooftop water tank
      tanks.push({ x: b.x, y: PROMENADE_Y + totalH + 0.65, z: b.z });

      // Front facade 3D window grid & balconies
      const span = b.facing === 'east' || b.facing === 'west' ? b.d : b.w;
      const depthHalf = (b.facing === 'east' || b.facing === 'west' ? b.w : b.d) * 0.5;
      const cols = Math.max(2, Math.floor((span - 2.4) / 4.2));
      const step = (span - 3.0) / Math.max(1, cols - 1);

      const dirX = b.facing === 'east' ? 1 : b.facing === 'west' ? -1 : 0;
      const dirZ = b.facing === 'south' ? 1 : b.facing === 'north' ? -1 : 0;
      const perpX = dirX === 0 ? 1 : 0;
      const perpZ = dirZ === 0 ? 1 : 0;

      for (let f = 0; f < b.floors; f++) {
        const wy = PROMENADE_Y + f * b.floorH + b.floorH * 0.52;
        for (let c = 0; c < cols; c++) {
          const offset = cols === 1 ? 0 : -((span - 3.0) * 0.5) + c * step;
          const wx = b.x + dirX * (depthHalf + 0.08) + perpX * offset;
          const wz = b.z + dirZ * (depthHalf + 0.08) + perpZ * offset;
          windows.push({
            x: wx,
            y: wy,
            z: wz,
            rotY,
            sx: b.modern ? 2.5 : 1.75,
            sy: b.modern ? 2.1 : 1.65,
          });

          if (b.hasBalcony && f >= 1 && c % 2 === 0) {
            balconies.push({
              x: b.x + dirX * (depthHalf + 0.55) + perpX * offset,
              y: PROMENADE_Y + f * b.floorH + 0.35,
              z: b.z + dirZ * (depthHalf + 0.55) + perpZ * offset,
              rotY,
            });
          }
        }
      }
    }

    return { ledges, windows, balconies, tanks };
  }, [buildings]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (bodyRef.current) {
      const col = new THREE.Color();
      buildings.forEach((b, idx) => {
        const totalH = b.floors * b.floorH;
        dummy.position.set(b.x, PROMENADE_Y + totalH * 0.5, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w, totalH, b.d);
        dummy.updateMatrix();
        bodyRef.current!.setMatrixAt(idx, dummy.matrix);
        col.set(b.color);
        bodyRef.current!.setColorAt(idx, col);
      });
      bodyRef.current.instanceMatrix.needsUpdate = true;
      if (bodyRef.current.instanceColor) bodyRef.current.instanceColor.needsUpdate = true;
      bodyRef.current.computeBoundingSphere();
    }

    if (ledgeRef.current) {
      instances.ledges.forEach((l, idx) => {
        dummy.position.set(l.x, l.y, l.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(l.sx, 0.24, l.sz);
        dummy.updateMatrix();
        ledgeRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      ledgeRef.current.instanceMatrix.needsUpdate = true;
      ledgeRef.current.computeBoundingSphere();
    }

    if (windowFrameRef.current && windowGlassRef.current) {
      instances.windows.forEach((w, idx) => {
        dummy.position.set(w.x, w.y, w.z);
        dummy.rotation.set(0, w.rotY, 0);
        dummy.scale.set(w.sx, w.sy, 0.18);
        dummy.updateMatrix();
        windowFrameRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.scale.set(w.sx * 0.86, w.sy * 0.84, 0.22);
        dummy.updateMatrix();
        windowGlassRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      windowFrameRef.current.instanceMatrix.needsUpdate = true;
      windowFrameRef.current.computeBoundingSphere();
      windowGlassRef.current.instanceMatrix.needsUpdate = true;
      windowGlassRef.current.computeBoundingSphere();
    }

    if (balconyRef.current) {
      instances.balconies.forEach((bal, idx) => {
        dummy.position.set(bal.x, bal.y, bal.z);
        dummy.rotation.set(0, bal.rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        balconyRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      balconyRef.current.instanceMatrix.needsUpdate = true;
      balconyRef.current.computeBoundingSphere();
    }

    if (tankRef.current) {
      instances.tanks.forEach((tk, idx) => {
        dummy.position.set(tk.x, tk.y, tk.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        tankRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      tankRef.current.instanceMatrix.needsUpdate = true;
      tankRef.current.computeBoundingSphere();
    }
  }, [buildings, instances]);

  return (
    <group>
      {/* 1. INSTANCED URBAN MULTI-STOREY BUILDINGS & REAL 3D ARCHITECTURAL DETAILS */}
      <instancedMesh
        ref={bodyRef}
        args={[undefined, materials.bodyMat, buildings.length]}
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={ledgeRef}
        args={[undefined, materials.ledgeMat, instances.ledges.length]}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={windowFrameRef}
        args={[undefined, materials.winFrameMat, instances.windows.length]}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={windowGlassRef}
        args={[undefined, materials.winGlassMat, instances.windows.length]}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={balconyRef}
        args={[undefined, materials.ledgeMat, Math.max(1, instances.balconies.length)]}
      >
        <boxGeometry args={[2.3, 0.72, 1.0]} />
      </instancedMesh>
      <instancedMesh
        ref={tankRef}
        args={[undefined, materials.tankMat, instances.tanks.length]}
      >
        <cylinderGeometry args={[0.9, 0.9, 1.3, 10]} />
      </instancedMesh>

      {/* 2. OUTDOOR SEATING PLAZAS (Walk-in cafes at WTP North, GT Central & JLN Marg are in EnterableInteriors) */}
      {/* WTP South Forecourt Plaza Bistro */}
      <ModernCafePlaza
        position={[188.0, PROMENADE_Y, 892.0]}
        rotationY={Math.PI}
        signMat={materials.wtpCafeSignMat}
        glassMat={materials.cafeGlassMat}
        interiorGlowMat={materials.cafeGlowMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        umbrellaMat={materials.umbrellaBlueMat}
        planterMat={materials.planterMat}
        leafMat={materials.leafMat}
      />

      {/* Bapu Bazaar Intersection Modern Heritage Cafe */}
      <ModernCafePlaza
        position={[142.5, PROMENADE_Y, 394.0]}
        rotationY={0}
        signMat={materials.bapuCafeSignMat}
        glassMat={materials.cafeGlassMat}
        interiorGlowMat={materials.cafeGlowMat}
        woodMat={materials.woodMat}
        steelMat={materials.steelMat}
        umbrellaMat={materials.umbrellaTerracottaMat}
        planterMat={materials.planterMat}
        leafMat={materials.leafMat}
      />
    </group>
  );
}
