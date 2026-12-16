import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { SignalPhase, TimeOfDay } from '../../types/game';
import { AMER_COURTYARD_Y, PROMENADE_Y, ROAD_Y } from '../../world/colliders';

interface CityCrowdSystemProps {
  signalPhaseRef: MutableRefObject<SignalPhase>;
  timeOfDay: TimeOfDay;
  isPaused?: boolean;
}

interface CitizenDef {
  mode: 'walk' | 'crosswalk' | 'browse' | 'shopkeeper' | 'seated' | 'photographer';
  x0: number;
  z0: number;
  x1?: number;
  z1?: number;
  y?: number;
  yaw: number;
  speed: number;
  phase: number;
  scale: number;
  shirt: string;
  pants: string;
  skin: string;
  turban?: string;
  dupatta?: string;
  bag?: string;
  crossAxis?: 'NS' | 'EW';
}

interface SharedCrowdResources {
  legGeo: THREE.CylinderGeometry;
  torsoGeo: THREE.BoxGeometry;
  dupattaGeo: THREE.BoxGeometry;
  armGeo: THREE.CylinderGeometry;
  bagGeo: THREE.BoxGeometry;
  headGeo: THREE.SphereGeometry;
  turbanGeo: THREE.CylinderGeometry;
  hairGeo: THREE.SphereGeometry;
  camBodyGeo: THREE.BoxGeometry;
  camLensGeo: THREE.CylinderGeometry;
  flashGeo: THREE.SphereGeometry;
  birdBodyGeo: THREE.BoxGeometry;
  birdWingGeo: THREE.BoxGeometry;
  hairMat: THREE.MeshStandardMaterial;
  camMat: THREE.MeshStandardMaterial;
  flashMat: THREE.MeshBasicMaterial;
  birdBodyMat: THREE.MeshStandardMaterial;
  birdWingMat: THREE.MeshStandardMaterial;
  colorMats: Record<string, THREE.MeshStandardMaterial>;
}

function CitizenModel({
  citizen,
  res,
  leftLegRef,
  rightLegRef,
  rightArmRef,
  flashRef,
}: {
  citizen: CitizenDef;
  res: SharedCrowdResources;
  leftLegRef: (el: THREE.Mesh | null) => void;
  rightLegRef: (el: THREE.Mesh | null) => void;
  rightArmRef: (el: THREE.Mesh | null) => void;
  flashRef?: (el: THREE.Mesh | null) => void;
}) {
  const isSeated = citizen.mode === 'seated';
  const isPhotographer = citizen.mode === 'photographer';
  const pantsMat = res.colorMats[citizen.pants];
  const shirtMat = res.colorMats[citizen.shirt];
  const skinMat = res.colorMats[citizen.skin];
  const dupattaMat = citizen.dupatta ? res.colorMats[citizen.dupatta] : undefined;
  const turbanMat = citizen.turban ? res.colorMats[citizen.turban] : undefined;
  const bagMat = citizen.bag ? res.colorMats[citizen.bag] : undefined;

  return (
    <group scale={citizen.scale}>
      <mesh
        ref={leftLegRef}
        position={[-0.09, isSeated ? 0.36 : 0.42, isSeated ? 0.16 : 0]}
        rotation={[isSeated ? -Math.PI / 2 : 0, 0, 0]}
        geometry={res.legGeo}
        material={pantsMat}
      />
      <mesh
        ref={rightLegRef}
        position={[0.09, isSeated ? 0.36 : 0.42, isSeated ? 0.16 : 0]}
        rotation={[isSeated ? -Math.PI / 2 : 0, 0, 0]}
        geometry={res.legGeo}
        material={pantsMat}
      />

      <mesh
        position={[0, isSeated ? 0.86 : 1.06, 0]}
        geometry={res.torsoGeo}
        material={shirtMat}
        castShadow
      />

      {dupattaMat && (
        <mesh
          position={[-0.14, isSeated ? 0.92 : 1.12, 0.08]}
          rotation={[0.1, 0, 0.18]}
          geometry={res.dupattaGeo}
          material={dupattaMat}
        />
      )}

      <mesh
        position={[-0.22, isSeated ? 0.85 : 1.05, 0]}
        rotation={[isPhotographer ? -1.15 : 0, 0, 0]}
        geometry={res.armGeo}
        material={shirtMat}
      />
      {bagMat && !isSeated && !isPhotographer && (
        <mesh position={[-0.24, 0.72, 0.05]} geometry={res.bagGeo} material={bagMat} />
      )}
      <mesh
        ref={rightArmRef}
        position={[0.22, isSeated ? 0.85 : 1.05, 0]}
        rotation={[isPhotographer ? -1.25 : 0, 0, 0]}
        geometry={res.armGeo}
        material={shirtMat}
      />

      {/* Camera / Phone held up at eye level for heritage-site photographers */}
      {isPhotographer && (
        <group position={[0.02, 1.38, 0.32]}>
          <mesh geometry={res.camBodyGeo} material={res.camMat} />
          <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]} geometry={res.camLensGeo} material={res.camMat} />
          <mesh
            ref={flashRef}
            position={[0.05, 0.06, 0.09]}
            geometry={res.flashGeo}
            material={res.flashMat}
            visible={false}
          />
        </group>
      )}

      <mesh
        position={[0, isSeated ? 1.24 : 1.44, 0]}
        geometry={res.headGeo}
        material={skinMat}
      />
      {turbanMat ? (
        <mesh
          position={[0, isSeated ? 1.33 : 1.53, 0]}
          geometry={res.turbanGeo}
          material={turbanMat}
        />
      ) : (
        <mesh
          position={[0, isSeated ? 1.29 : 1.49, -0.01]}
          geometry={res.hairGeo}
          material={res.hairMat}
        />
      )}
    </group>
  );
}

/**
 * 108 Varied NPC Citizens distributed across Jal Mahal, Direct Lakeside Amer Road, Maota Lake,
 * Amer Fort Jaleb Chowk, Hawa Mahal, Pink City Bazaars, JLN Marg, Patrika Gate, GT Central, WTP,
 * plus active photographers at heritage viewpoints and dense seated/counter crowds inside all 6 shops.
 */
export function CityCrowdSystem({ signalPhaseRef, timeOfDay, isPaused = false }: CityCrowdSystemProps) {
  const { camera } = useThree();
  const simClockRef = useRef(0);

  const citizenRefs = useRef<(THREE.Group | null)[]>([]);
  const leftLegRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rightLegRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rightArmRefs = useRef<(THREE.Mesh | null)[]>([]);
  const flashRefs = useRef<(THREE.Mesh | null)[]>([]);

  const birdGroupRef = useRef<THREE.Group>(null);
  const birdRefs = useRef<(THREE.Group | null)[]>([]);
  const wingLeftRefs = useRef<(THREE.Mesh | null)[]>([]);
  const wingRightRefs = useRef<(THREE.Mesh | null)[]>([]);
  const kiteGroupRef = useRef<THREE.Group>(null);
  const kiteRefs = useRef<(THREE.Group | null)[]>([]);

  const citizens = useMemo<CitizenDef[]>(
    () => [
      // --- 1. JAL MAHAL WATERFRONT, STALLS & PHOTOGRAPHERS (14 Citizens) ---
      { mode: 'walk', x0: -56, z0: 16.5, x1: -12, z1: 16.5, yaw: Math.PI / 2, speed: 1.35, phase: 0.2, scale: 1.0, shirt: '#d96b43', pants: '#2c3540', skin: '#c48660', turban: '#e08b36' },
      { mode: 'walk', x0: 14, z0: 17.2, x1: 68, z1: 17.2, yaw: Math.PI / 2, speed: 1.4, phase: 1.9, scale: 0.96, shirt: '#f0e2ce', pants: '#343b46', skin: '#b97b55', dupatta: '#c83e4d' },
      { mode: 'walk', x0: -92, z0: 19.6, x1: -44, z1: 19.6, yaw: Math.PI / 2, speed: 1.25, phase: 3.1, scale: 1.03, shirt: '#3b6b8c', pants: '#27292e', skin: '#cd936d' },
      { mode: 'walk', x0: -140, z0: 18.4, x1: -96, z1: 18.4, yaw: Math.PI / 2, speed: 1.32, phase: 0.7, scale: 0.98, shirt: '#b45309', pants: '#1f2937', skin: '#c1845d', turban: '#dc2626' },
      { mode: 'walk', x0: -115, z0: 41.2, x1: -42, z1: 41.2, yaw: Math.PI / 2, speed: 1.28, phase: 1.2, scale: 0.99, shirt: '#059669', pants: '#1e293b', skin: '#cd936d', dupatta: '#fde047' },
      { mode: 'walk', x0: 36, z0: 41.4, x1: 112, z1: 41.4, yaw: -Math.PI / 2, speed: 1.36, phase: 2.8, scale: 1.02, shirt: '#1d4ed8', pants: '#27272a', skin: '#c48660' },
      { mode: 'browse', x0: -14.8, z0: 20.8, yaw: 0, speed: 0, phase: 0.6, scale: 0.97, shirt: '#be123c', pants: '#1f2937', skin: '#d19b78', dupatta: '#f59e0b' },
      { mode: 'browse', x0: 16.0, z0: 20.7, yaw: 0, speed: 0, phase: 2.1, scale: 1.02, shirt: '#0284c7', pants: '#334155', skin: '#b97b55' },
      { mode: 'browse', x0: -1.5, z0: 13.8, yaw: Math.PI, speed: 0, phase: 1.4, scale: 0.96, shirt: '#eab308', pants: '#27272a', skin: '#c48660', turban: '#be123c' },
      { mode: 'photographer', x0: -4.0, z0: 11.4, yaw: Math.PI, speed: 0, phase: 0.3, scale: 1.01, shirt: '#0284c7', pants: '#1e293b', skin: '#cd936d' },
      { mode: 'photographer', x0: 35.0, z0: 11.4, yaw: Math.PI - 0.15, speed: 0, phase: 2.2, scale: 0.96, shirt: '#be185d', pants: '#2c2f36', skin: '#c48660', dupatta: '#fcd34d' },
      { mode: 'photographer', x0: -33.0, z0: 11.5, yaw: Math.PI + 0.15, speed: 0, phase: 4.1, scale: 1.04, shirt: '#f5efe6', pants: '#334155', skin: '#b97b55' },
      { mode: 'seated', x0: 15.75, z0: 21.98, y: PROMENADE_Y + 0.05, yaw: 0, speed: 0, phase: 0.4, scale: 0.98, shirt: '#4f7a47', pants: '#2c2f36', skin: '#c1845d' },
      { mode: 'seated', x0: 17.15, z0: 21.98, y: PROMENADE_Y + 0.05, yaw: -0.2, speed: 0, phase: 1.5, scale: 1.02, shirt: '#b84239', pants: '#282c34', skin: '#b3744f', turban: '#eab308' },

      // --- 2. DIRECT LAKESIDE AMER ROAD, MAOTA LAKE & AMER FORT (17 Citizens) ---
      { mode: 'walk', x0: -158.0, z0: 14.0, x1: -152.0, z1: -36.0, y: 1.48, yaw: Math.PI, speed: 1.34, phase: 0.5, scale: 1.01, shirt: '#ea580c', pants: '#1f2937', skin: '#c48660', turban: '#facc15' },
      { mode: 'walk', x0: -151.0, z0: -48.0, x1: -134.0, z1: -115.0, y: 1.75, yaw: Math.PI, speed: 1.28, phase: 1.9, scale: 0.96, shirt: '#0369a1', pants: '#334155', skin: '#d19b78', dupatta: '#f59e0b' },
      { mode: 'photographer', x0: -146.5, z0: -78.0, y: 1.72, yaw: -Math.PI * 0.35, speed: 0, phase: 0.9, scale: 1.0, shirt: '#1d4ed8', pants: '#1e293b', skin: '#cd936d' },
      { mode: 'photographer', x0: -124.0, z0: -136.0, y: 2.02, yaw: -Math.PI * 0.25, speed: 0, phase: 2.4, scale: 0.97, shirt: '#be123c', pants: '#27272a', skin: '#c48660', dupatta: '#fde047' },
      { mode: 'photographer', x0: -60.0, z0: -175.0, y: 2.3, yaw: Math.PI * 0.75, speed: 0, phase: 1.1, scale: 1.0, shirt: '#0f766e', pants: '#1f2937', skin: '#c48660' },
      { mode: 'photographer', x0: -88.0, z0: -162.0, y: 2.3, yaw: Math.PI * 0.9, speed: 0, phase: 2.7, scale: 0.98, shirt: '#9f1239', pants: '#334155', skin: '#cf9570', dupatta: '#facc15' },
      { mode: 'browse', x0: -78.0, z0: -168.0, y: 2.3, yaw: 1.2, speed: 0, phase: 2.4, scale: 0.95, shirt: '#e11d48', pants: '#334155', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'browse', x0: -96.0, z0: -170.0, y: 2.3, yaw: 0.6, speed: 0, phase: 0.4, scale: 1.03, shirt: '#f5efe6', pants: '#1f2937', skin: '#b57752', turban: '#dc2626' },
      { mode: 'walk', x0: -92.0, z0: -179.0, x1: -56.0, z1: -179.0, y: 2.3, yaw: Math.PI / 2, speed: 1.2, phase: 0.8, scale: 1.02, shirt: '#eab308', pants: '#27272a', skin: '#b57752', turban: '#ea580c' },
      { mode: 'walk', x0: -98.0, z0: -164.0, x1: -58.0, z1: -164.0, y: 2.3, yaw: -Math.PI / 2, speed: 1.24, phase: 2.0, scale: 0.97, shirt: '#047857', pants: '#2c2f36', skin: '#c48660' },
      // Amer Fort Jaleb Chowk (Y = 24.0)
      { mode: 'photographer', x0: 18.0, z0: -286.0, y: 24.0, yaw: -2.6, speed: 0, phase: 0.5, scale: 1.02, shirt: '#1d4ed8', pants: '#1e293b', skin: '#c0825b' },
      { mode: 'photographer', x0: -14.0, z0: -292.0, y: 24.0, yaw: -Math.PI / 2, speed: 0, phase: 3.1, scale: 0.97, shirt: '#f43f5e', pants: '#2c2f36', skin: '#cd936d', dupatta: '#f59e0b' },
      { mode: 'photographer', x0: 8.0, z0: -278.0, y: 24.0, yaw: Math.PI, speed: 0, phase: 1.8, scale: 1.01, shirt: '#eab308', pants: '#1f2937', skin: '#b97b55', turban: '#b91c1c' },
      { mode: 'walk', x0: -16.0, z0: -310.0, x1: 20.0, z1: -310.0, y: 24.0, yaw: Math.PI / 2, speed: 1.25, phase: 1.4, scale: 1.0, shirt: '#7c2d12', pants: '#27272a', skin: '#b97b55', turban: '#facc15' },
      { mode: 'walk', x0: -14.0, z0: -284.0, x1: 18.0, z1: -284.0, y: 24.0, yaw: -Math.PI / 2, speed: 1.3, phase: 2.9, scale: 0.96, shirt: '#f5f5f4', pants: '#374151', skin: '#c48660' },
      { mode: 'walk', x0: -20.0, z0: -298.0, x1: 26.0, z1: -298.0, y: 24.0, yaw: Math.PI / 2, speed: 1.22, phase: 0.2, scale: 0.99, shirt: '#be185d', pants: '#1e293b', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'browse', x0: -4.0, z0: -318.0, y: 24.0, yaw: Math.PI, speed: 0, phase: 0.9, scale: 1.04, shirt: '#047857', pants: '#1f2937', skin: '#b3744f' },

      // --- 3. HAWA MAHAL MARKET, PHOTOGRAPHERS & CROSSWALKS (11 Citizens) ---
      { mode: 'photographer', x0: 174.4, z0: 173.2, yaw: -Math.PI / 2, speed: 0, phase: 0.6, scale: 0.98, shirt: '#2b5973', pants: '#f1ede6', skin: '#d19b78', dupatta: '#f59e0b' },
      { mode: 'photographer', x0: 174.2, z0: 180.5, yaw: -Math.PI / 2 + 0.15, speed: 0, phase: 2.5, scale: 1.04, shirt: '#e6dccf', pants: '#32363d', skin: '#bc7d58' },
      { mode: 'photographer', x0: 175.0, z0: 176.8, yaw: -Math.PI / 2 - 0.1, speed: 0, phase: 1.2, scale: 0.99, shirt: '#dc2626', pants: '#1f2937', skin: '#c48660', turban: '#facc15' },
      { mode: 'browse', x0: 155.0, z0: 168.0, yaw: -Math.PI / 2, speed: 0, phase: 1.4, scale: 0.95, shirt: '#db2777', pants: '#1e293b', skin: '#cc916b', dupatta: '#fde047' },
      { mode: 'browse', x0: 154.6, z0: 183.0, yaw: -Math.PI / 2, speed: 0, phase: 2.9, scale: 1.01, shirt: '#0f766e', pants: '#27272a', skin: '#b97b55' },
      { mode: 'shopkeeper', x0: 152.2, z0: 102.0, yaw: Math.PI / 2, speed: 0, phase: 0.7, scale: 1.0, shirt: '#7c1d3d', pants: '#27272a', skin: '#be805a', turban: '#facc15' },
      { mode: 'walk', x0: 153.5, z0: 120.0, x1: 153.5, z1: 204.0, yaw: 0, speed: 1.32, phase: 1.1, scale: 0.99, shirt: '#8b2f3f', pants: '#2a2d33', skin: '#c48660', dupatta: '#facc15' },
      { mode: 'walk', x0: 174.2, z0: 105.0, x1: 174.2, z1: 210.0, yaw: 0, speed: 1.38, phase: 2.8, scale: 1.02, shirt: '#2f6b53', pants: '#23272e', skin: '#ad714d' },
      { mode: 'walk', x0: 174.5, z0: 54.0, x1: 174.5, z1: 138.0, yaw: Math.PI, speed: 1.3, phase: 0.9, scale: 0.97, shirt: '#d97706', pants: '#334155', skin: '#cd936d', dupatta: '#facc15' },
      { mode: 'walk', x0: 154.0, z0: 60.0, x1: 154.0, z1: 118.0, yaw: 0, speed: 1.28, phase: 0.4, scale: 1.0, shirt: '#c2410c', pants: '#1f2937', skin: '#b57752', turban: '#eab308' },
      { mode: 'crosswalk', x0: 156.5, z0: 216.0, x1: 173.5, z1: 216.0, y: ROAD_Y, yaw: Math.PI / 2, speed: 1.5, phase: 0.0, scale: 1.0, shirt: '#d97706', pants: '#262930', skin: '#c0825b', crossAxis: 'EW' },

      // --- 4. JOHARI BAZAAR & INSIDE SHOP_JOHARI (12 Citizens) ---
      { mode: 'shopkeeper', x0: 151.8, z0: 288.0, yaw: Math.PI / 2, speed: 0, phase: 0.8, scale: 1.01, shirt: '#f5efe6', pants: '#403b36', skin: '#be805a', turban: '#dc2626' },
      { mode: 'shopkeeper', x0: 178.2, z0: 282.0, yaw: -Math.PI / 2, speed: 0, phase: 1.9, scale: 1.04, shirt: '#e2a346', pants: '#2f3238', skin: '#b57752', turban: '#1d4ed8' },
      { mode: 'browse', x0: 145.6, z0: 288.2, yaw: -Math.PI / 2, speed: 0, phase: 1.2, scale: 0.96, shirt: '#be185d', pants: '#1e293b', skin: '#d19b78', dupatta: '#facc15' },
      { mode: 'browse', x0: 145.8, z0: 291.6, yaw: -Math.PI / 2 + 0.2, speed: 0, phase: 2.6, scale: 1.02, shirt: '#1e40af', pants: '#27272a', skin: '#c48660' },
      { mode: 'browse', x0: 148.4, z0: 287.2, yaw: -Math.PI / 2, speed: 0, phase: 0.3, scale: 0.98, shirt: '#f59e0b', pants: '#334155', skin: '#cd936d' },
      { mode: 'seated', x0: 147.65, z0: 293.6, y: PROMENADE_Y + 0.08, yaw: Math.PI, speed: 0, phase: 0.7, scale: 0.95, shirt: '#0f766e', pants: '#334155', skin: '#cc916b', dupatta: '#fb7185' },
      { mode: 'browse', x0: 153.4, z0: 291.5, yaw: -Math.PI / 2, speed: 0, phase: 3.3, scale: 0.94, shirt: '#9d174d', pants: '#2e292b', skin: '#cc916b', dupatta: '#fcd34d' },
      { mode: 'walk', x0: 154.8, z0: 245.0, x1: 154.8, z1: 342.0, yaw: 0, speed: 1.25, phase: 0.6, scale: 0.98, shirt: '#1e40af', pants: '#1f2937', skin: '#c48660' },
      { mode: 'walk', x0: 154.5, z0: 268.0, x1: 154.5, z1: 348.0, yaw: Math.PI, speed: 1.34, phase: 1.9, scale: 1.0, shirt: '#ea580c', pants: '#27272a', skin: '#b97b55', turban: '#eab308' },
      { mode: 'walk', x0: 175.2, z0: 252.0, x1: 175.2, z1: 338.0, yaw: 0, speed: 1.32, phase: 2.5, scale: 0.95, shirt: '#be185d', pants: '#374151', skin: '#b97b55', dupatta: '#f97316' },
      { mode: 'walk', x0: 175.5, z0: 238.0, x1: 175.5, z1: 318.0, yaw: Math.PI, speed: 1.28, phase: 0.4, scale: 1.02, shirt: '#047857', pants: '#1e293b', skin: '#c48660' },
      { mode: 'crosswalk', x0: 156.5, z0: 356.0, x1: 173.5, z1: 356.0, y: ROAD_Y, yaw: Math.PI / 2, speed: 1.45, phase: 0.4, scale: 1.0, shirt: '#0284c7', pants: '#1f2937', skin: '#c0825b', crossAxis: 'EW' },

      // --- 5. BAPU BAZAAR & INSIDE SHOP_BAPU (11 Citizens) ---
      { mode: 'shopkeeper', x0: 93.0, z0: 353.8, yaw: 0, speed: 0, phase: 1.2, scale: 1.02, shirt: '#d97706', pants: '#27272a', skin: '#b57752', turban: '#15803d' },
      { mode: 'browse', x0: 96.4, z0: 348.2, yaw: Math.PI, speed: 0, phase: 0.8, scale: 0.96, shirt: '#be123c', pants: '#1f2937', skin: '#cd936d', dupatta: '#fde047' },
      { mode: 'browse', x0: 94.0, z0: 348.4, yaw: Math.PI - 0.15, speed: 0, phase: 2.1, scale: 1.01, shirt: '#0369a1', pants: '#334155', skin: '#c48660' },
      { mode: 'browse', x0: 98.2, z0: 349.4, yaw: Math.PI, speed: 0, phase: 1.5, scale: 0.98, shirt: '#eab308', pants: '#1e293b', skin: '#b97b55' },
      { mode: 'seated', x0: 91.7, z0: 351.1, y: PROMENADE_Y + 0.08, yaw: Math.PI / 2, speed: 0, phase: 1.9, scale: 0.95, shirt: '#6d28d9', pants: '#1e293b', skin: '#b97b55', dupatta: '#f59e0b' },
      { mode: 'browse', x0: 96.8, z0: 356.2, yaw: Math.PI, speed: 0, phase: 2.7, scale: 0.95, shirt: '#0f766e', pants: '#334155', skin: '#cd936d', dupatta: '#fb7185' },
      { mode: 'walk', x0: 46.0, z0: 356.2, x1: 142.0, z1: 356.2, yaw: Math.PI / 2, speed: 1.3, phase: 0.9, scale: 0.99, shirt: '#6d28d9', pants: '#1e293b', skin: '#c48660', dupatta: '#fde047' },
      { mode: 'walk', x0: 66.0, z0: 356.6, x1: 128.0, z1: 356.6, yaw: -Math.PI / 2, speed: 1.24, phase: 2.2, scale: 1.01, shirt: '#dc2626', pants: '#27272a', skin: '#cd936d', turban: '#facc15' },
      { mode: 'walk', x0: 54.0, z0: 373.8, x1: 148.0, z1: 373.8, yaw: Math.PI / 2, speed: 1.22, phase: 3.4, scale: 1.05, shirt: '#e5e7eb', pants: '#374151', skin: '#b3744f', turban: '#ea580c' },
      { mode: 'walk', x0: 32.0, z0: 373.8, x1: 98.0, z1: 373.8, yaw: Math.PI / 2, speed: 1.28, phase: 1.7, scale: 1.0, shirt: '#b45309', pants: '#1f2937', skin: '#c1845d' },
      { mode: 'walk', x0: 38.0, z0: 356.5, x1: 90.0, z1: 356.5, yaw: Math.PI / 2, speed: 1.32, phase: 0.1, scale: 0.97, shirt: '#059669', pants: '#334155', skin: '#d19b78', dupatta: '#fb7185' },

      // --- 6. HISTORIC PINK CITY WEST, RAJ MANDIR & INSIDE SHOP_LASSIWALA (12 Citizens) ---
      { mode: 'browse', x0: 8.6, z0: 288.2, yaw: -Math.PI / 2, speed: 0, phase: 0.5, scale: 1.0, shirt: '#ea580c', pants: '#1e293b', skin: '#c48660', turban: '#facc15' },
      { mode: 'browse', x0: 8.9, z0: 291.4, yaw: -Math.PI / 2 + 0.1, speed: 0, phase: 2.0, scale: 0.97, shirt: '#0284c7', pants: '#334155', skin: '#cd936d' },
      { mode: 'browse', x0: 12.6, z0: 289.2, yaw: -Math.PI / 2, speed: 0, phase: 1.4, scale: 0.96, shirt: '#be185d', pants: '#1f2937', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'seated', x0: 10.8, z0: 286.5, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 1.1, scale: 0.98, shirt: '#059669', pants: '#1f2937', skin: '#b97b55' },
      { mode: 'seated', x0: 11.4, z0: 293.85, y: PROMENADE_Y + 0.08, yaw: Math.PI, speed: 0, phase: 2.6, scale: 1.01, shirt: '#b45309', pants: '#27272a', skin: '#c0825b', turban: '#f59e0b' },
      { mode: 'walk', x0: 16.5, z0: 245.0, x1: 16.5, z1: 345.0, yaw: 0, speed: 1.34, phase: 1.4, scale: 1.0, shirt: '#365314', pants: '#27272a', skin: '#c48660' },
      { mode: 'walk', x0: 48.0, z0: 215.5, x1: 136.0, z1: 215.5, yaw: Math.PI / 2, speed: 1.28, phase: 2.2, scale: 0.96, shirt: '#9f1239', pants: '#1f2937', skin: '#cf9570', dupatta: '#f59e0b' },
      { mode: 'walk', x0: -98.0, z0: 302.5, x1: 10.0, z1: 302.5, yaw: Math.PI / 2, speed: 1.3, phase: 0.8, scale: 1.01, shirt: '#7c3aed', pants: '#1e293b', skin: '#b57752' },
      { mode: 'walk', x0: -110.0, z0: 317.8, x1: -16.0, z1: 317.8, yaw: -Math.PI / 2, speed: 1.26, phase: 2.9, scale: 0.98, shirt: '#d97706', pants: '#27272a', skin: '#c48660', dupatta: '#facc15' },
      { mode: 'photographer', x0: -114.5, z0: 307.0, yaw: -Math.PI / 2, speed: 0, phase: 1.6, scale: 1.0, shirt: '#0369a1', pants: '#1e293b', skin: '#cd936d' },
      { mode: 'browse', x0: -124.0, z0: 314.0, yaw: -Math.PI / 2, speed: 0, phase: 0.2, scale: 0.96, shirt: '#be123c', pants: '#334155', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'crosswalk', x0: 25.0, z0: 234.0, x1: 25.0, z1: 216.0, y: ROAD_Y, yaw: Math.PI, speed: 1.45, phase: 1.0, scale: 1.02, shirt: '#0369a1', pants: '#1e293b', skin: '#b97b55', crossAxis: 'NS' },

      // --- 7. STATUE CIRCLE, TORAN DWAR, JLN MARG & CAFE_JLN CROWD (12 Citizens) ---
      { mode: 'photographer', x0: 132.0, z0: 424.0, yaw: -Math.PI / 2, speed: 0, phase: 0.7, scale: 1.0, shirt: '#2563eb', pants: '#1e293b', skin: '#c48660' },
      { mode: 'walk', x0: 98.0, z0: 416.0, x1: 128.0, z1: 432.0, yaw: 0.4, speed: 1.22, phase: 1.8, scale: 0.97, shirt: '#be185d', pants: '#334155', skin: '#d19b78', dupatta: '#facc15' },
      { mode: 'walk', x0: 152.2, z0: 480.0, x1: 152.2, z1: 550.0, yaw: 0, speed: 1.35, phase: 0.3, scale: 1.01, shirt: '#0284c7', pants: '#1e293b', skin: '#c0825b' },
      { mode: 'walk', x0: 177.8, z0: 485.0, x1: 177.8, z1: 590.0, yaw: Math.PI, speed: 1.28, phase: 1.7, scale: 0.97, shirt: '#be123c', pants: '#334155', skin: '#cc916b', dupatta: '#fcd34d' },
      { mode: 'browse', x0: 153.2, z0: 515.0, yaw: Math.PI / 2, speed: 0, phase: 2.4, scale: 1.02, shirt: '#eab308', pants: '#27272a', skin: '#b97b55', turban: '#dc2626' },
      // Inside Jaipur Brew & Bites (Cafe JLN: north-table south seat 189.1,579.5 stays OPEN for player!)
      { mode: 'seated', x0: 189.1, z0: 577.75, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 0.4, scale: 0.98, shirt: '#2563eb', pants: '#1e293b', skin: '#c48660' },
      { mode: 'seated', x0: 189.1, z0: 584.55, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 2.3, scale: 1.02, shirt: '#059669', pants: '#27272a', skin: '#b97b55' },
      { mode: 'seated', x0: 189.1, z0: 586.25, y: PROMENADE_Y + 0.08, yaw: Math.PI, speed: 0, phase: 1.5, scale: 0.94, shirt: '#ec4899', pants: '#334155', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'browse', x0: 191.6, z0: 582.0, yaw: Math.PI / 2, speed: 0, phase: 0.9, scale: 0.99, shirt: '#f59e0b', pants: '#1e293b', skin: '#c0825b' },
      { mode: 'browse', x0: 191.5, z0: 583.8, yaw: Math.PI / 2, speed: 0, phase: 2.2, scale: 0.96, shirt: '#0f766e', pants: '#27272a', skin: '#cd936d' },
      { mode: 'walk', x0: 152.5, z0: 552.0, x1: 152.5, z1: 625.0, yaw: 0, speed: 1.3, phase: 1.1, scale: 1.0, shirt: '#b45309', pants: '#1f2937', skin: '#c48660' },
      { mode: 'walk', x0: 177.5, z0: 598.0, x1: 177.5, z1: 660.0, yaw: Math.PI, speed: 1.32, phase: 0.6, scale: 0.98, shirt: '#6d28d9', pants: '#334155', skin: '#d19b78', dupatta: '#f59e0b' },

      // --- 8. PATRIKA GATE PHOTOGRAPHERS & JAWAHAR CIRCLE GARDEN (8 Citizens) ---
      { mode: 'photographer', x0: 141.0, z0: 682.0, yaw: -Math.PI / 2, speed: 0, phase: 0.9, scale: 0.98, shirt: '#ec4899', pants: '#1e293b', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'photographer', x0: 141.5, z0: 688.5, yaw: -Math.PI / 2 - 0.15, speed: 0, phase: 2.0, scale: 1.04, shirt: '#f8fafc', pants: '#334155', skin: '#c0825b' },
      { mode: 'photographer', x0: 138.0, z0: 685.2, yaw: -Math.PI / 2 + 0.1, speed: 0, phase: 3.1, scale: 0.99, shirt: '#eab308', pants: '#1f2937', skin: '#b97b55', turban: '#dc2626' },
      { mode: 'browse', x0: 135.2, z0: 678.0, yaw: -Math.PI / 2, speed: 0, phase: 0.4, scale: 0.97, shirt: '#0284c7', pants: '#27272a', skin: '#c48660' },
      { mode: 'walk', x0: 114.0, z0: 660.0, x1: 114.0, z1: 710.0, yaw: 0, speed: 1.24, phase: 1.3, scale: 1.0, shirt: '#059669', pants: '#1f2937', skin: '#b57752' },
      { mode: 'walk', x0: 102.0, z0: 666.0, x1: 102.0, z1: 706.0, yaw: Math.PI, speed: 1.2, phase: 2.5, scale: 0.96, shirt: '#be123c', pants: '#334155', skin: '#d19b78', dupatta: '#facc15' },
      { mode: 'walk', x0: 151.0, z0: 654.0, x1: 151.0, z1: 716.0, yaw: 0, speed: 1.3, phase: 2.7, scale: 0.97, shirt: '#7c3aed', pants: '#27272a', skin: '#c48660' },
      { mode: 'walk', x0: 177.2, z0: 690.0, x1: 177.2, z1: 765.0, yaw: 0, speed: 1.34, phase: 0.8, scale: 1.02, shirt: '#d97706', pants: '#1e293b', skin: '#b97b55' },

      // --- 9. GT CENTRAL BREW, WTP ROASTERY CAFE & PLAZA CROWDS (14 Citizens) ---
      // Inside Roastery Coffee Co. (Cafe WTP: north-table south seat 187.1,793.5 stays OPEN for player!)
      { mode: 'seated', x0: 187.1, z0: 791.75, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 0.6, scale: 1.0, shirt: '#0ea5e9', pants: '#0f172a', skin: '#c48660' },
      { mode: 'seated', x0: 187.1, z0: 798.55, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 2.9, scale: 1.02, shirt: '#d97706', pants: '#1e293b', skin: '#b97b55' },
      { mode: 'seated', x0: 187.1, z0: 800.25, y: PROMENADE_Y + 0.08, yaw: Math.PI, speed: 0, phase: 1.8, scale: 0.95, shirt: '#e11d48', pants: '#334155', skin: '#d19b78' },
      { mode: 'browse', x0: 189.4, z0: 796.2, yaw: Math.PI / 2, speed: 0, phase: 1.1, scale: 0.98, shirt: '#1e293b', pants: '#0f172a', skin: '#cd936d' },
      { mode: 'browse', x0: 189.5, z0: 794.6, yaw: Math.PI / 2, speed: 0, phase: 2.4, scale: 0.95, shirt: '#be185d', pants: '#334155', skin: '#d19b78', dupatta: '#facc15' },
      // Inside GT Central Brew (Cafe GT: north-table south seat 131.4,842.5 stays OPEN for player!)
      { mode: 'seated', x0: 131.4, z0: 840.75, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 0.3, scale: 0.98, shirt: '#4f46e5', pants: '#1e293b', skin: '#c0825b' },
      { mode: 'seated', x0: 131.4, z0: 847.55, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 2.5, scale: 1.03, shirt: '#0d9488', pants: '#27272a', skin: '#b57752' },
      { mode: 'seated', x0: 131.4, z0: 849.25, y: PROMENADE_Y + 0.08, yaw: Math.PI, speed: 0, phase: 1.4, scale: 0.95, shirt: '#f43f5e', pants: '#334155', skin: '#d19b78', dupatta: '#facc15' },
      { mode: 'browse', x0: 129.0, z0: 845.2, yaw: -Math.PI / 2, speed: 0, phase: 0.9, scale: 1.0, shirt: '#ea580c', pants: '#1f2937', skin: '#c48660' },
      // Outdoor WTP & GT Plaza walkers + photographers
      { mode: 'walk', x0: 185.5, z0: 816.0, x1: 185.5, z1: 874.0, yaw: 0, speed: 1.42, phase: 0.5, scale: 1.01, shirt: '#1e293b', pants: '#0f172a', skin: '#c48660' },
      { mode: 'walk', x0: 137.0, z0: 822.0, x1: 137.0, z1: 870.0, yaw: Math.PI, speed: 1.32, phase: 2.6, scale: 0.95, shirt: '#0ea5e9', pants: '#334155', skin: '#cf9570' },
      { mode: 'walk', x0: 142.0, z0: 814.0, x1: 182.0, z1: 814.0, yaw: Math.PI / 2, speed: 1.28, phase: 1.3, scale: 0.99, shirt: '#be123c', pants: '#27272a', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'photographer', x0: 154.0, z0: 844.5, yaw: Math.PI / 2, speed: 0, phase: 1.1, scale: 1.0, shirt: '#f5f5f4', pants: '#1e293b', skin: '#b97b55' },
      { mode: 'photographer', x0: 158.0, z0: 848.0, yaw: Math.PI / 2 - 0.15, speed: 0, phase: 2.8, scale: 0.97, shirt: '#0284c7', pants: '#334155', skin: '#c48660' },

      // --- 10. QUEUED JCTSL BUS COMMUTERS AT ALL 6 SHELTERS (32 Citizens) ---
      // 10a. Jal Mahal Waterfront Stop (-24.0, 42.2)
      { mode: 'seated', x0: -25.1, z0: 42.1, y: PROMENADE_Y + 0.05, yaw: Math.PI, speed: 0, phase: 0.2, scale: 0.98, shirt: '#2563eb', pants: '#1e293b', skin: '#c48660' },
      { mode: 'seated', x0: -23.0, z0: 42.1, y: PROMENADE_Y + 0.05, yaw: Math.PI, speed: 0, phase: 1.1, scale: 0.95, shirt: '#be185d', pants: '#334155', skin: '#d19b78', dupatta: '#facc15' },
      { mode: 'browse', x0: -21.2, z0: 41.3, yaw: Math.PI, speed: 0, phase: 0.6, scale: 1.02, shirt: '#ea580c', pants: '#27272a', skin: '#b97b55', bag: '#f59e0b' },
      { mode: 'browse', x0: -26.8, z0: 41.4, yaw: Math.PI - 0.2, speed: 0, phase: 1.8, scale: 0.99, shirt: '#047857', pants: '#1f2937', skin: '#cd936d' },
      { mode: 'browse', x0: -24.0, z0: 40.9, yaw: Math.PI + 0.1, speed: 0, phase: 2.4, scale: 1.0, shirt: '#f5efe6', pants: '#374151', skin: '#c0825b', turban: '#dc2626' },
      // 10b. Hawa Mahal · Sireh Deori Stop (153.0, 151.0)
      { mode: 'seated', x0: 152.9, z0: 149.9, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 0.5, scale: 0.96, shirt: '#9f1239', pants: '#1e293b', skin: '#cf9570', dupatta: '#fde047' },
      { mode: 'seated', x0: 152.9, z0: 152.0, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 1.7, scale: 1.02, shirt: '#0284c7', pants: '#27272a', skin: '#b57752', bag: '#be123c' },
      { mode: 'browse', x0: 154.0, z0: 148.2, yaw: Math.PI / 2, speed: 0, phase: 0.9, scale: 0.98, shirt: '#eab308', pants: '#334155', skin: '#c48660', turban: '#ea580c' },
      { mode: 'browse', x0: 154.1, z0: 153.6, yaw: Math.PI / 2 - 0.15, speed: 0, phase: 2.2, scale: 0.95, shirt: '#0f766e', pants: '#1f2937', skin: '#d19b78', bag: '#38bdf8' },
      { mode: 'browse', x0: 153.8, z0: 151.0, yaw: Math.PI / 2, speed: 0, phase: 3.1, scale: 1.01, shirt: '#6d28d9', pants: '#27272a', skin: '#b97b55' },
      // 10c. Badi Chaupar · Johari Bazaar Stop (153.0, 336.0)
      { mode: 'seated', x0: 152.9, z0: 334.9, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 0.3, scale: 1.0, shirt: '#dc2626', pants: '#1f2937', skin: '#c48660', turban: '#facc15' },
      { mode: 'seated', x0: 152.9, z0: 337.0, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 1.9, scale: 0.96, shirt: '#059669', pants: '#334155', skin: '#cd936d', dupatta: '#fb7185' },
      { mode: 'browse', x0: 154.1, z0: 333.2, yaw: Math.PI / 2, speed: 0, phase: 0.8, scale: 0.99, shirt: '#1d4ed8', pants: '#27272a', skin: '#b97b55', bag: '#eab308' },
      { mode: 'browse', x0: 154.0, z0: 338.8, yaw: Math.PI / 2, speed: 0, phase: 2.6, scale: 0.95, shirt: '#be185d', pants: '#1e293b', skin: '#d19b78', bag: '#f97316' },
      { mode: 'browse', x0: 153.9, z0: 336.0, yaw: Math.PI / 2, speed: 0, phase: 1.4, scale: 1.03, shirt: '#b45309', pants: '#374151', skin: '#c0825b' },
      // 10d. Statue Circle Avenue Stop (153.0, 401.5)
      { mode: 'seated', x0: 152.9, z0: 400.4, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 0.7, scale: 0.98, shirt: '#0369a1', pants: '#1e293b', skin: '#cd936d' },
      { mode: 'seated', x0: 152.9, z0: 402.5, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 2.1, scale: 0.96, shirt: '#e11d48', pants: '#334155', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'browse', x0: 154.1, z0: 398.9, yaw: Math.PI / 2, speed: 0, phase: 1.2, scale: 1.01, shirt: '#334155', pants: '#0f172a', skin: '#c48660' },
      { mode: 'browse', x0: 154.0, z0: 404.0, yaw: Math.PI / 2, speed: 0, phase: 2.8, scale: 0.97, shirt: '#d97706', pants: '#27272a', skin: '#b97b55', bag: '#0ea5e9' },
      { mode: 'browse', x0: 153.9, z0: 401.6, yaw: Math.PI / 2, speed: 0, phase: 0.4, scale: 1.0, shirt: '#059669', pants: '#1f2937', skin: '#c0825b' },
      // 10e. Patrika Gate · Jawahar Circle Stop (153.0, 650.0)
      { mode: 'seated', x0: 152.9, z0: 648.9, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 0.6, scale: 0.97, shirt: '#7c3aed', pants: '#1e293b', skin: '#d19b78', dupatta: '#f59e0b' },
      { mode: 'seated', x0: 152.9, z0: 651.0, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 1.5, scale: 1.02, shirt: '#0284c7', pants: '#27272a', skin: '#b97b55' },
      { mode: 'browse', x0: 154.0, z0: 647.2, yaw: Math.PI / 2, speed: 0, phase: 2.3, scale: 0.99, shirt: '#ea580c', pants: '#334155', skin: '#c48660', bag: '#ec4899' },
      { mode: 'browse', x0: 154.1, z0: 652.8, yaw: Math.PI / 2, speed: 0, phase: 0.9, scale: 0.96, shirt: '#be123c', pants: '#1f2937', skin: '#cd936d' },
      { mode: 'browse', x0: 153.9, z0: 650.0, yaw: Math.PI / 2, speed: 0, phase: 3.0, scale: 1.01, shirt: '#1e293b', pants: '#0f172a', skin: '#b57752' },
      // 10f. WTP / GT Central Terminus Stop (153.0, 836.0)
      { mode: 'seated', x0: 152.9, z0: 834.9, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 0.4, scale: 1.0, shirt: '#0ea5e9', pants: '#0f172a', skin: '#c48660', bag: '#facc15' },
      { mode: 'seated', x0: 152.9, z0: 837.0, y: PROMENADE_Y + 0.05, yaw: Math.PI / 2, speed: 0, phase: 1.6, scale: 0.95, shirt: '#e11d48', pants: '#334155', skin: '#d19b78', bag: '#a855f7' },
      { mode: 'browse', x0: 154.1, z0: 833.4, yaw: Math.PI / 2, speed: 0, phase: 2.1, scale: 0.98, shirt: '#d97706', pants: '#1e293b', skin: '#b97b55' },
      { mode: 'browse', x0: 154.0, z0: 838.6, yaw: Math.PI / 2, speed: 0, phase: 0.8, scale: 1.02, shirt: '#0f766e', pants: '#27272a', skin: '#cd936d', bag: '#f59e0b' },
      { mode: 'browse', x0: 153.9, z0: 836.0, yaw: Math.PI / 2, speed: 0, phase: 2.9, scale: 0.97, shirt: '#4f46e5', pants: '#1e293b', skin: '#c0825b' },
      { mode: 'browse', x0: 154.2, z0: 834.8, yaw: Math.PI / 2, speed: 0, phase: 1.1, scale: 0.99, shirt: '#f43f5e', pants: '#334155', skin: '#d19b78', bag: '#38bdf8' },
      { mode: 'browse', x0: 154.0, z0: 837.4, yaw: Math.PI / 2, speed: 0, phase: 3.3, scale: 1.01, shirt: '#b45309', pants: '#1f2937', skin: '#b57752' },

      // --- 11. ACTIVE SHOPPERS INSIDE & OUTSIDE THE 7 NEW OPEN SHOPS (37 Citizens, Player Seats Always Free!) ---
      // 11a. Jal Mahal Lakeside Chai & Kulfi (center 59.5, 48.75; reserved seat 57.0, 47.1)
      { mode: 'seated', x0: 57.0, z0: 45.35, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 0.4, scale: 0.98, shirt: '#0284c7', pants: '#1e293b', skin: '#c48660' },
      { mode: 'browse', x0: 58.6, z0: 49.4, yaw: 0, speed: 0, phase: 1.1, scale: 0.96, shirt: '#be185d', pants: '#334155', skin: '#d19b78', dupatta: '#facc15', bag: '#f97316' },
      { mode: 'browse', x0: 61.2, z0: 49.2, yaw: -0.2, speed: 0, phase: 2.3, scale: 1.01, shirt: '#047857', pants: '#1f2937', skin: '#b97b55' },
      { mode: 'browse', x0: 62.6, z0: 46.8, yaw: -Math.PI / 4, speed: 0, phase: 0.8, scale: 0.97, shirt: '#ea580c', pants: '#27272a', skin: '#cd936d', bag: '#eab308' },
      { mode: 'walk', x0: 48.0, z0: 42.2, x1: 72.0, z1: 42.2, yaw: Math.PI / 2, speed: 1.25, phase: 1.5, scale: 1.0, shirt: '#7c3aed', pants: '#1e293b', skin: '#c0825b', bag: '#ec4899' },
      // 11b. Amer Jaleb Chowk Royal Emporium (center 15.0, -321.0; Y=24; reserved seat 17.2, -319.1)
      { mode: 'seated', x0: 17.2, z0: -317.35, y: AMER_COURTYARD_Y + 0.08, yaw: Math.PI, speed: 0, phase: 0.6, scale: 0.98, shirt: '#dc2626', pants: '#1f2937', skin: '#cd936d', dupatta: '#fde047' },
      { mode: 'browse', x0: 13.4, z0: -321.8, y: AMER_COURTYARD_Y, yaw: Math.PI, speed: 0, phase: 1.7, scale: 1.02, shirt: '#1d4ed8', pants: '#27272a', skin: '#b97b55', bag: '#f59e0b' },
      { mode: 'browse', x0: 16.2, z0: -321.6, y: AMER_COURTYARD_Y, yaw: Math.PI + 0.2, speed: 0, phase: 2.5, scale: 0.96, shirt: '#be123c', pants: '#334155', skin: '#d19b78', bag: '#0ea5e9' },
      { mode: 'browse', x0: 12.2, z0: -318.8, y: AMER_COURTYARD_Y, yaw: Math.PI / 2, speed: 0, phase: 0.9, scale: 1.0, shirt: '#059669', pants: '#1e293b', skin: '#c48660', turban: '#facc15' },
      { mode: 'browse', x0: 14.5, z0: -314.8, y: AMER_COURTYARD_Y, yaw: Math.PI, speed: 0, phase: 2.0, scale: 0.97, shirt: '#b45309', pants: '#27272a', skin: '#c0825b', bag: '#e11d48' },
      // 11c. Hawa Windview Heritage Cafe (center 184.75, 152.0; reserved seat 183.2, 149.7)
      { mode: 'seated', x0: 183.2, z0: 147.95, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 0.3, scale: 0.98, shirt: '#0284c7', pants: '#1e293b', skin: '#c48660' },
      { mode: 'seated', x0: 183.2, z0: 154.55, y: PROMENADE_Y + 0.08, yaw: 0, speed: 0, phase: 1.9, scale: 0.95, shirt: '#be185d', pants: '#334155', skin: '#d19b78', dupatta: '#facc15' },
      { mode: 'seated', x0: 183.2, z0: 156.25, y: PROMENADE_Y + 0.08, yaw: Math.PI, speed: 0, phase: 2.7, scale: 1.02, shirt: '#d97706', pants: '#27272a', skin: '#b97b55' },
      { mode: 'browse', x0: 185.6, z0: 152.0, yaw: Math.PI / 2, speed: 0, phase: 0.8, scale: 0.99, shirt: '#0f766e', pants: '#1f2937', skin: '#cd936d', bag: '#f59e0b' },
      { mode: 'browse', x0: 178.0, z0: 151.6, yaw: Math.PI / 2, speed: 0, phase: 1.6, scale: 0.96, shirt: '#7c3aed', pants: '#334155', skin: '#d19b78', bag: '#ec4899' },
      // 11d. Tripolia Brassware & Spice House (center 79.5, 209.25)
      { mode: 'browse', x0: 78.2, z0: 208.2, yaw: Math.PI, speed: 0, phase: 0.5, scale: 1.0, shirt: '#ea580c', pants: '#1f2937', skin: '#c48660', turban: '#dc2626' },
      { mode: 'browse', x0: 81.2, z0: 208.4, yaw: Math.PI - 0.15, speed: 0, phase: 1.8, scale: 0.96, shirt: '#be123c', pants: '#334155', skin: '#d19b78', dupatta: '#fde047', bag: '#f59e0b' },
      { mode: 'browse', x0: 76.2, z0: 211.0, yaw: Math.PI / 2, speed: 0, phase: 2.9, scale: 0.98, shirt: '#0369a1', pants: '#1e293b', skin: '#b97b55', bag: '#eab308' },
      { mode: 'browse', x0: 79.2, z0: 215.6, yaw: Math.PI, speed: 0, phase: 1.1, scale: 1.01, shirt: '#047857', pants: '#27272a', skin: '#cd936d', bag: '#e11d48' },
      { mode: 'walk', x0: 56.0, z0: 216.2, x1: 108.0, z1: 216.2, yaw: Math.PI / 2, speed: 1.26, phase: 2.2, scale: 0.97, shirt: '#6d28d9', pants: '#334155', skin: '#d19b78', bag: '#38bdf8' },
      // 11e. Panch Batti Kachori & Cinema Snacks (center -88.5, 294.75; reserved seat -86.2, 296.3)
      { mode: 'seated', x0: -86.2, z0: 298.05, y: PROMENADE_Y + 0.08, yaw: Math.PI, speed: 0, phase: 0.7, scale: 0.97, shirt: '#e11d48', pants: '#1e293b', skin: '#d19b78', dupatta: '#facc15' },
      { mode: 'browse', x0: -90.0, z0: 294.0, yaw: Math.PI, speed: 0, phase: 1.4, scale: 1.01, shirt: '#0284c7', pants: '#27272a', skin: '#c48660' },
      { mode: 'browse', x0: -87.4, z0: 294.2, yaw: Math.PI + 0.2, speed: 0, phase: 2.5, scale: 0.96, shirt: '#d97706', pants: '#334155', skin: '#b97b55', bag: '#f97316' },
      { mode: 'browse', x0: -91.8, z0: 296.8, yaw: -Math.PI / 2, speed: 0, phase: 0.3, scale: 0.99, shirt: '#059669', pants: '#1f2937', skin: '#cd936d', bag: '#facc15' },
      { mode: 'browse', x0: -88.5, z0: 301.2, yaw: Math.PI, speed: 0, phase: 1.9, scale: 1.02, shirt: '#b45309', pants: '#27272a', skin: '#c0825b', turban: '#ea580c' },
      // 11f. Statue Circle Sunset Coffee & Chaat (center 115.5, 394.25; reserved seat 113.2, 395.9)
      { mode: 'seated', x0: 113.2, z0: 397.65, y: PROMENADE_Y + 0.08, yaw: Math.PI, speed: 0, phase: 0.5, scale: 0.99, shirt: '#2563eb', pants: '#0f172a', skin: '#c48660' },
      { mode: 'browse', x0: 114.2, z0: 393.5, yaw: Math.PI, speed: 0, phase: 1.6, scale: 0.96, shirt: '#be185d', pants: '#334155', skin: '#d19b78', dupatta: '#fde047' },
      { mode: 'browse', x0: 117.0, z0: 393.6, yaw: Math.PI - 0.15, speed: 0, phase: 2.7, scale: 1.02, shirt: '#0f766e', pants: '#1e293b', skin: '#b97b55', bag: '#0ea5e9' },
      { mode: 'browse', x0: 118.4, z0: 396.4, yaw: -Math.PI / 3, speed: 0, phase: 0.9, scale: 0.98, shirt: '#ea580c', pants: '#27272a', skin: '#cd936d' },
      { mode: 'walk', x0: 102.0, z0: 403.5, x1: 146.0, z1: 403.5, yaw: Math.PI / 2, speed: 1.28, phase: 1.3, scale: 1.0, shirt: '#4f46e5', pants: '#1e293b', skin: '#c0825b', bag: '#f59e0b' },
      // 11g. Patrika Gate Artisans Studio (center 141.25, 641.25)
      { mode: 'browse', x0: 139.8, z0: 640.2, yaw: Math.PI, speed: 0, phase: 0.4, scale: 0.97, shirt: '#be123c', pants: '#1e293b', skin: '#d19b78', dupatta: '#facc15', bag: '#eab308' },
      { mode: 'browse', x0: 142.8, z0: 640.4, yaw: Math.PI + 0.15, speed: 0, phase: 1.8, scale: 1.02, shirt: '#0369a1', pants: '#334155', skin: '#b97b55', bag: '#f97316' },
      { mode: 'browse', x0: 138.2, z0: 643.2, yaw: Math.PI / 2, speed: 0, phase: 2.9, scale: 0.98, shirt: '#059669', pants: '#1f2937', skin: '#cd936d', bag: '#a855f7' },
      { mode: 'browse', x0: 141.0, z0: 647.8, yaw: Math.PI, speed: 0, phase: 1.2, scale: 0.96, shirt: '#d97706', pants: '#27272a', skin: '#c48660', bag: '#ec4899' },
      { mode: 'walk', x0: 128.0, z0: 649.0, x1: 152.0, z1: 649.0, yaw: Math.PI / 2, speed: 1.24, phase: 2.1, scale: 1.01, shirt: '#7c2d12', pants: '#1f2937', skin: '#b57752', turban: '#f59e0b', bag: '#38bdf8' },

      // --- 12. DENSE SHOPPING CROWDS WITH SHOPPING BAGS ACROSS HERITAGE & CITY PLAZAS (26 Citizens) ---
      { mode: 'walk', x0: 152.8, z0: 72.0, x1: 152.8, z1: 146.0, yaw: 0, speed: 1.32, phase: 0.5, scale: 0.98, shirt: '#db2777', pants: '#1e293b', skin: '#d19b78', dupatta: '#fde047', bag: '#f59e0b' },
      { mode: 'walk', x0: 175.4, z0: 76.0, x1: 175.4, z1: 168.0, yaw: Math.PI, speed: 1.28, phase: 1.9, scale: 1.02, shirt: '#1d4ed8', pants: '#27272a', skin: '#c48660', bag: '#e11d48' },
      { mode: 'walk', x0: 153.2, z0: 164.0, x1: 153.2, z1: 212.0, yaw: 0, speed: 1.35, phase: 2.7, scale: 0.97, shirt: '#047857', pants: '#334155', skin: '#b97b55', bag: '#eab308' },
      { mode: 'walk', x0: 176.0, z0: 170.0, x1: 176.0, z1: 238.0, yaw: 0, speed: 1.3, phase: 0.9, scale: 1.0, shirt: '#c2410c', pants: '#1f2937', skin: '#cd936d', turban: '#facc15', bag: '#0ea5e9' },
      { mode: 'walk', x0: 153.8, z0: 244.0, x1: 153.8, z1: 318.0, yaw: Math.PI, speed: 1.24, phase: 1.4, scale: 0.95, shirt: '#9f1239', pants: '#334155', skin: '#d19b78', dupatta: '#f59e0b', bag: '#be185d' },
      { mode: 'walk', x0: 176.2, z0: 256.0, x1: 176.2, z1: 344.0, yaw: 0, speed: 1.31, phase: 2.2, scale: 1.01, shirt: '#0f766e', pants: '#1e293b', skin: '#b57752', bag: '#f97316' },
      { mode: 'walk', x0: 154.0, z0: 294.0, x1: 154.0, z1: 352.0, yaw: 0, speed: 1.26, phase: 0.3, scale: 0.99, shirt: '#7c3aed', pants: '#27272a', skin: '#c48660', bag: '#facc15' },
      { mode: 'walk', x0: 44.0, z0: 357.2, x1: 146.0, z1: 357.2, yaw: -Math.PI / 2, speed: 1.33, phase: 2.5, scale: 0.96, shirt: '#be185d', pants: '#1f2937', skin: '#d19b78', dupatta: '#fde047', bag: '#ec4899' },
      { mode: 'walk', x0: 52.0, z0: 372.8, x1: 140.0, z1: 372.8, yaw: Math.PI / 2, speed: 1.28, phase: 0.7, scale: 1.02, shirt: '#0369a1', pants: '#334155', skin: '#b97b55', bag: '#f59e0b' },
      { mode: 'walk', x0: 80.0, z0: 357.5, x1: 148.0, z1: 357.5, yaw: Math.PI / 2, speed: 1.22, phase: 1.6, scale: 0.98, shirt: '#d97706', pants: '#27272a', skin: '#cd936d', turban: '#dc2626', bag: '#0ea5e9' },
      { mode: 'walk', x0: 38.0, z0: 233.2, x1: 142.0, z1: 233.2, yaw: Math.PI / 2, speed: 1.3, phase: 0.8, scale: 0.97, shirt: '#059669', pants: '#1e293b', skin: '#c48660', bag: '#e11d48' },
      { mode: 'walk', x0: 17.5, z0: 238.0, x1: 17.5, z1: 348.0, yaw: Math.PI, speed: 1.27, phase: 2.1, scale: 1.01, shirt: '#b45309', pants: '#1f2937', skin: '#b57752', bag: '#eab308' },
      { mode: 'walk', x0: 32.8, z0: 240.0, x1: 32.8, z1: 342.0, yaw: 0, speed: 1.32, phase: 1.0, scale: 0.96, shirt: '#e11d48', pants: '#334155', skin: '#d19b78', dupatta: '#facc15', bag: '#38bdf8' },
      { mode: 'walk', x0: -92.0, z0: 301.8, x1: -8.0, z1: 301.8, yaw: Math.PI / 2, speed: 1.3, phase: 1.8, scale: 1.0, shirt: '#2563eb', pants: '#1e293b', skin: '#c0825b', bag: '#f59e0b' },
      { mode: 'walk', x0: -116.0, z0: 318.2, x1: -28.0, z1: 318.2, yaw: -Math.PI / 2, speed: 1.25, phase: 0.4, scale: 0.97, shirt: '#9d174d', pants: '#27272a', skin: '#cd936d', bag: '#ec4899' },
      // Statue Circle Broad Boulevard & Plaza Strollers
      { mode: 'walk', x0: 132.0, z0: 406.0, x1: 158.0, z1: 406.0, yaw: Math.PI / 2, speed: 1.26, phase: 0.9, scale: 0.99, shirt: '#0284c7', pants: '#1e293b', skin: '#c48660', bag: '#facc15' },
      { mode: 'walk', x0: 130.0, z0: 434.0, x1: 158.0, z1: 434.0, yaw: -Math.PI / 2, speed: 1.31, phase: 2.3, scale: 0.96, shirt: '#be185d', pants: '#334155', skin: '#d19b78', dupatta: '#fde047', bag: '#f97316' },
      { mode: 'browse', x0: 103.5, z0: 420.0, yaw: Math.PI / 2, speed: 0, phase: 1.2, scale: 1.02, shirt: '#047857', pants: '#1f2937', skin: '#b97b55' },
      { mode: 'photographer', x0: 115.0, z0: 433.5, yaw: Math.PI, speed: 0, phase: 2.7, scale: 0.98, shirt: '#7c3aed', pants: '#1e293b', skin: '#cd936d' },
      // Modern WTP & GT Central Bustling Mall Crowds with Shopping Bags
      { mode: 'walk', x0: 176.2, z0: 785.0, x1: 176.2, z1: 868.0, yaw: 0, speed: 1.38, phase: 0.6, scale: 1.0, shirt: '#0ea5e9', pants: '#0f172a', skin: '#c48660', bag: '#f59e0b' },
      { mode: 'walk', x0: 189.0, z0: 810.0, x1: 189.0, z1: 872.0, yaw: Math.PI, speed: 1.34, phase: 1.9, scale: 0.96, shirt: '#e11d48', pants: '#334155', skin: '#d19b78', bag: '#a855f7' },
      { mode: 'walk', x0: 139.0, z0: 818.0, x1: 139.0, z1: 874.0, yaw: 0, speed: 1.32, phase: 2.4, scale: 1.01, shirt: '#4f46e5', pants: '#1e293b', skin: '#b97b55', bag: '#38bdf8' },
      { mode: 'walk', x0: 146.0, z0: 864.0, x1: 192.0, z1: 864.0, yaw: Math.PI / 2, speed: 1.29, phase: 1.1, scale: 0.98, shirt: '#d97706', pants: '#27272a', skin: '#cd936d', bag: '#ec4899' },
      { mode: 'browse', x0: 196.2, z0: 836.0, yaw: Math.PI / 2, speed: 0, phase: 0.8, scale: 0.97, shirt: '#0f766e', pants: '#1f2937', skin: '#c0825b', bag: '#eab308' },
      { mode: 'browse', x0: 196.0, z0: 856.0, yaw: Math.PI / 2, speed: 0, phase: 2.0, scale: 1.02, shirt: '#1e293b', pants: '#0f172a', skin: '#b57752', bag: '#e11d48' },
      { mode: 'browse', x0: 135.5, z0: 830.0, yaw: -Math.PI / 2, speed: 0, phase: 1.5, scale: 0.95, shirt: '#be123c', pants: '#334155', skin: '#d19b78', bag: '#f59e0b' },
    ],
    [],
  );

  const sharedRes = useMemo<SharedCrowdResources>(() => {
    const colorMats: Record<string, THREE.MeshStandardMaterial> = {};
    const addColor = (hex?: string, rough = 0.8) => {
      if (!hex || colorMats[hex]) return;
      colorMats[hex] = new THREE.MeshStandardMaterial({ color: hex, roughness: rough });
    };
    for (const c of citizens) {
      addColor(c.shirt, 0.8);
      addColor(c.pants, 0.85);
      addColor(c.skin, 0.65);
      addColor(c.turban, 0.78);
      addColor(c.dupatta, 0.82);
      addColor(c.bag, 0.62);
    }

    return {
      legGeo: new THREE.CylinderGeometry(0.055, 0.048, 0.82, 6),
      torsoGeo: new THREE.BoxGeometry(0.35, 0.52, 0.21),
      dupattaGeo: new THREE.BoxGeometry(0.1, 0.48, 0.08),
      armGeo: new THREE.CylinderGeometry(0.044, 0.037, 0.44, 6),
      bagGeo: new THREE.BoxGeometry(0.16, 0.22, 0.09),
      headGeo: new THREE.SphereGeometry(0.11, 8, 7),
      turbanGeo: new THREE.CylinderGeometry(0.13, 0.125, 0.11, 8),
      hairGeo: new THREE.SphereGeometry(0.114, 8, 7, 0, Math.PI * 2, 0, Math.PI * 0.58),
      camBodyGeo: new THREE.BoxGeometry(0.15, 0.1, 0.08),
      camLensGeo: new THREE.CylinderGeometry(0.036, 0.04, 0.09, 8),
      flashGeo: new THREE.SphereGeometry(0.06, 6, 6),
      birdBodyGeo: new THREE.BoxGeometry(0.12, 0.08, 0.42),
      birdWingGeo: new THREE.BoxGeometry(0.45, 0.03, 0.18),
      hairMat: new THREE.MeshStandardMaterial({ color: '#191615', roughness: 0.85 }),
      camMat: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.35, metalness: 0.75 }),
      flashMat: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
      birdBodyMat: new THREE.MeshStandardMaterial({ color: '#f5f5f5', roughness: 0.7 }),
      birdWingMat: new THREE.MeshStandardMaterial({ color: '#ececec', roughness: 0.7 }),
      colorMats,
    };
  }, [citizens]);

  useEffect(() => {
    return () => {
      sharedRes.legGeo.dispose();
      sharedRes.torsoGeo.dispose();
      sharedRes.dupattaGeo.dispose();
      sharedRes.armGeo.dispose();
      sharedRes.bagGeo.dispose();
      sharedRes.headGeo.dispose();
      sharedRes.turbanGeo.dispose();
      sharedRes.hairGeo.dispose();
      sharedRes.camBodyGeo.dispose();
      sharedRes.camLensGeo.dispose();
      sharedRes.flashGeo.dispose();
      sharedRes.birdBodyGeo.dispose();
      sharedRes.birdWingGeo.dispose();
      sharedRes.hairMat.dispose();
      sharedRes.camMat.dispose();
      sharedRes.flashMat.dispose();
      sharedRes.birdBodyMat.dispose();
      sharedRes.birdWingMat.dispose();
      Object.values(sharedRes.colorMats).forEach((m) => m.dispose());
    };
  }, [sharedRes]);

  const kites = useMemo(
    () => [
      { x: 118, y: 24, z: 165, color: '#ef4444', phase: 0.2 },
      { x: 136, y: 28, z: 215, color: '#f59e0b', phase: 1.4 },
      { x: 92, y: 26, z: 265, color: '#06b6d4', phase: 2.3 },
      { x: 130, y: 31, z: 310, color: '#ec4899', phase: 3.1 },
      { x: 74, y: 25, z: 330, color: '#22c55e', phase: 4.0 },
      { x: 112, y: 29, z: 135, color: '#a855f7', phase: 5.2 },
    ],
    [],
  );

  const peacocks = useMemo(
    () => [
      { x: -38, y: 2.3, z: -115, yaw: 0.6 },
      { x: -45, y: 2.5, z: -121, yaw: -1.1 },
      { x: -72, y: 2.3, z: -162, yaw: 2.2 },
      { x: -94, y: 2.3, z: -182, yaw: 0.4 },
    ],
    [],
  );

  const birds = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        cx: ((i % 5) - 2) * 28,
        cz: -82 - (i % 4) * 18,
        radiusX: 24 + (i % 3) * 14,
        radiusZ: 14 + (i % 4) * 9,
        alt: 18 + (i % 5) * 4.5,
        speed: 0.22 + (i % 4) * 0.045,
        phase: i * 0.85,
      })),
    [],
  );

  useFrame((_, rawDelta) => {
    if (isPaused) return;
    const dt = Math.min(rawDelta, 0.05);
    simClockRef.current += dt;
    const t = simClockRef.current;
    const sig = signalPhaseRef.current;

    const camX = camera.position.x;
    const camZ = camera.position.z;

    for (let i = 0; i < citizens.length; i++) {
      const g = citizenRefs.current[i];
      if (!g) continue;
      const c = citizens[i];
      const baseY = c.y ?? PROMENADE_Y;

      if (c.mode === 'walk' && c.x1 !== undefined && c.z1 !== undefined) {
        const span = Math.hypot(c.x1 - c.x0, c.z1 - c.z0) || 1;
        const cycle = ((t * c.speed) / span + c.phase) % 2;
        const dir = cycle < 1 ? 1 : -1;
        const frac = cycle < 1 ? cycle : 2 - cycle;
        const x = THREE.MathUtils.lerp(c.x0, c.x1, frac);
        const z = THREE.MathUtils.lerp(c.z0, c.z1, frac);

        const distSq = (x - camX) * (x - camX) + (z - camZ) * (z - camZ);
        g.visible = distSq < 170 * 170;
        if (!g.visible) continue;

        const stride = Math.sin(t * 6.5 + i);
        g.position.set(x, baseY + Math.abs(stride) * 0.025, z);
        g.rotation.y = Math.atan2((c.x1 - c.x0) * dir, (c.z1 - c.z0) * dir);

        if (leftLegRefs.current[i]) leftLegRefs.current[i]!.rotation.x = stride * 0.45;
        if (rightLegRefs.current[i]) rightLegRefs.current[i]!.rotation.x = -stride * 0.45;
        if (rightArmRefs.current[i]) rightArmRefs.current[i]!.rotation.x = stride * 0.35;
      } else if (c.mode === 'crosswalk' && c.x1 !== undefined && c.z1 !== undefined) {
        const canCross =
          (c.crossAxis === 'EW' && sig === 'EW_GREEN') ||
          (c.crossAxis === 'NS' && sig === 'NS_GREEN');
        const frac = canCross ? Math.min(1, ((t * 0.35 + c.phase) % 1.4)) : 0;
        const x = THREE.MathUtils.lerp(c.x0, c.x1, frac);
        const z = THREE.MathUtils.lerp(c.z0, c.z1, frac);

        const distSq = (x - camX) * (x - camX) + (z - camZ) * (z - camZ);
        g.visible = distSq < 170 * 170;
        if (!g.visible) continue;

        const stride = canCross ? Math.sin(t * 7 + i) : 0;
        g.position.set(x, baseY + Math.abs(stride) * 0.02, z);
        g.rotation.y = Math.atan2(c.x1 - c.x0, c.z1 - c.z0);
        if (leftLegRefs.current[i]) leftLegRefs.current[i]!.rotation.x = stride * 0.42;
        if (rightLegRefs.current[i]) rightLegRefs.current[i]!.rotation.x = -stride * 0.42;
      } else {
        const distSq = (c.x0 - camX) * (c.x0 - camX) + (c.z0 - camZ) * (c.z0 - camZ);
        g.visible = distSq < 170 * 170;
        if (!g.visible) continue;

        g.position.set(c.x0, baseY, c.z0);
        if (c.mode === 'photographer') {
          g.rotation.y = c.yaw + Math.sin(t * 0.55 + c.phase) * 0.14;
          const flashNode = flashRefs.current[i];
          if (flashNode) {
            const pulse = (t + c.phase * 1.7) % 4.6;
            flashNode.visible = pulse < 0.11;
          }
        } else {
          g.rotation.y = c.yaw + Math.sin(t * 0.8 + c.phase) * 0.08;
          if (rightArmRefs.current[i] && (c.mode === 'shopkeeper' || c.mode === 'browse')) {
            rightArmRefs.current[i]!.rotation.x = -0.35 + Math.sin(t * 2.1 + c.phase) * 0.14;
          } else if (rightArmRefs.current[i] && c.mode === 'seated') {
            rightArmRefs.current[i]!.rotation.x = -0.75 + Math.sin(t * 1.6 + c.phase) * 0.12;
          }
        }
      }
    }

    // Orbit birds over Man Sagar Lake only when camera is near Jal Mahal
    if (birdGroupRef.current) {
      birdGroupRef.current.visible = camZ < 165;
      if (birdGroupRef.current.visible) {
        for (let i = 0; i < birds.length; i++) {
          const b = birdRefs.current[i];
          if (!b) continue;
          const cfg = birds[i];
          const a = t * cfg.speed + cfg.phase;
          const nx = cfg.cx + Math.cos(a) * cfg.radiusX;
          const nz = cfg.cz + Math.sin(a * 1.3) * cfg.radiusZ;
          const ny = cfg.alt + Math.sin(a * 2.1) * 1.8;

          const dx = -Math.sin(a) * cfg.radiusX * cfg.speed;
          const dz = Math.cos(a * 1.3) * cfg.radiusZ * cfg.speed * 1.3;
          b.position.set(nx, ny, nz);
          b.rotation.y = Math.atan2(dx, dz);

          const flap = Math.sin(t * 7.5 + cfg.phase * 2) * 0.48;
          if (wingLeftRefs.current[i]) wingLeftRefs.current[i]!.rotation.z = flap;
          if (wingRightRefs.current[i]) wingRightRefs.current[i]!.rotation.z = -flap;
        }
      }
    }

    // Makar Sankranti colorful kites over Pink City rooftops during Sunset / Twilight
    if (kiteGroupRef.current) {
      const showKites = timeOfDay === 'sunset' || timeOfDay === 'twilight';
      kiteGroupRef.current.visible = showKites;
      if (showKites) {
        for (let i = 0; i < kites.length; i++) {
          const kMesh = kiteRefs.current[i];
          if (!kMesh) continue;
          const kCfg = kites[i];
          kMesh.position.set(
            kCfg.x + Math.sin(t * 0.9 + kCfg.phase) * 2.4,
            kCfg.y + Math.sin(t * 1.4 + kCfg.phase) * 1.1,
            kCfg.z + Math.cos(t * 0.8 + kCfg.phase) * 1.6,
          );
          kMesh.rotation.set(0.2, Math.sin(t + kCfg.phase) * 0.35, Math.sin(t * 1.7 + kCfg.phase) * 0.28);
        }
      }
    }
  });

  return (
    <group>
      {citizens.map((c, i) => (
        <group
          key={i}
          ref={(el) => {
            citizenRefs.current[i] = el;
          }}
          position={[c.x0, c.y ?? PROMENADE_Y, c.z0]}
          rotation={[0, c.yaw, 0]}
        >
          <CitizenModel
            citizen={c}
            res={sharedRes}
            leftLegRef={(el) => {
              leftLegRefs.current[i] = el;
            }}
            rightLegRef={(el) => {
              rightLegRefs.current[i] = el;
            }}
            rightArmRef={(el) => {
              rightArmRefs.current[i] = el;
            }}
            flashRef={(el) => {
              flashRefs.current[i] = el;
            }}
          />
        </group>
      ))}

      <group ref={birdGroupRef}>
        {birds.map((_, i) => (
          <group
            key={`bird-${i}`}
            ref={(el) => {
              birdRefs.current[i] = el;
            }}
          >
            <mesh geometry={sharedRes.birdBodyGeo} material={sharedRes.birdBodyMat} />
            <mesh
              ref={(el) => {
                wingLeftRefs.current[i] = el;
              }}
              position={[-0.24, 0, 0]}
              geometry={sharedRes.birdWingGeo}
              material={sharedRes.birdWingMat}
            />
            <mesh
              ref={(el) => {
                wingRightRefs.current[i] = el;
              }}
              position={[0.24, 0, 0]}
              geometry={sharedRes.birdWingGeo}
              material={sharedRes.birdWingMat}
            />
          </group>
        ))}
      </group>

      {/* Makar Sankranti Kites over Pink City Rooftops */}
      <group ref={kiteGroupRef} visible={timeOfDay === 'sunset' || timeOfDay === 'twilight'}>
        {kites.map((k, i) => (
          <group
            key={`kite-${i}`}
            ref={(el) => {
              kiteRefs.current[i] = el;
            }}
            position={[k.x, k.y, k.z]}
          >
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[1.25, 1.25, 0.04]} />
              <meshStandardMaterial color={k.color} roughness={0.65} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -1.05, 0]} rotation={[0, 0, 0.2]}>
              <boxGeometry args={[0.14, 0.85, 0.03]} />
              <meshStandardMaterial color="#facc15" roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Wild Jaipur Peacocks near Jal Mahal Island & Maota Lake */}
      {peacocks.map((p, i) => (
        <group key={`peacock-${i}`} position={[p.x, p.y, p.z]} rotation={[0, p.yaw, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshStandardMaterial color="#1d4ed8" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.68, 0.14]} rotation={[-0.2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.06, 0.34, 6]} />
            <meshStandardMaterial color="#1e40af" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.85, 0.19]}>
            <sphereGeometry args={[0.06, 7, 7]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.46, -0.38]} rotation={[0.45, 0, 0]}>
            <coneGeometry args={[0.32, 0.78, 7]} />
            <meshStandardMaterial color="#059669" roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
