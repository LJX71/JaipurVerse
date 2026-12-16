import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSimState, SignalPhase } from '../../types/game';
import { BUS_STOP_SPECS, ROAD_Y } from '../../world/colliders';
import { createBusDestinationTexture, createRickshawSloganTexture } from '../../world/textures';

interface TrafficSystemProps {
  simRef: MutableRefObject<MutableSimState>;
  signalPhaseRef: MutableRefObject<SignalPhase>;
  onSignalPhaseChange: (phase: SignalPhase) => void;
  isPaused?: boolean;
}

type TrafficKind = 'auto' | 'erickshaw' | 'ebus' | 'car' | 'suv' | 'moto' | 'scooter';

interface Waypoint {
  x: number;
  z: number;
}

interface TrafficAgent {
  kind: TrafficKind;
  color: string;
  route: Waypoint[];
  segIdx: number;
  t: number;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  maxSpeed: number;
  dwellTimer: number;
  lastStopId: string;
  stopCooldown: number;
}

interface SharedTrafficMaterials {
  tireMat: THREE.MeshStandardMaterial;
  yellowTrimMat: THREE.MeshStandardMaterial;
  hoodMat: THREE.MeshStandardMaterial;
  autoGlassMat: THREE.MeshStandardMaterial;
  carGlassMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  barMat: THREE.MeshStandardMaterial;
  jacketScooterMat: THREE.MeshStandardMaterial;
  jacketMotoMat: THREE.MeshStandardMaterial;
  helmetMat: THREE.MeshStandardMaterial;
  sloganMat: THREE.MeshStandardMaterial;
  busStripeMat: THREE.MeshStandardMaterial;
  busDestMat: THREE.MeshStandardMaterial;
  paintMats: Record<string, THREE.MeshStandardMaterial>;
}

const CITY_LOOP_ROUTE: Waypoint[] = [
  { x: 168.4, z: 100.0 },
  { x: 168.4, z: 221.6 },
  { x: 168.4, z: 368.4 },
  { x: 21.6, z: 368.4 },
  { x: 21.6, z: 221.6 },
  { x: 161.6, z: 221.6 },
  { x: 161.6, z: 92.0 },
  { x: 168.4, z: 92.0 },
];

const AMER_HAWA_ROUTE: Waypoint[] = [
  { x: -75.0, z: 29.8 },
  { x: 168.4, z: 29.8 },
  { x: 168.4, z: 212.0 },
  { x: 161.6, z: 212.0 },
  { x: 161.6, z: 36.4 },
  { x: -75.0, z: 36.4 },
];

const JLN_MARG_ROUTE: Waypoint[] = [
  { x: 169.5, z: 375.0 },
  { x: 169.5, z: 515.0 },
  { x: 169.5, z: 685.0 },
  { x: 169.5, z: 862.0 },
  { x: 160.5, z: 862.0 },
  { x: 160.5, z: 685.0 },
  { x: 160.5, z: 515.0 },
  { x: 160.5, z: 375.0 },
];

const MI_ROAD_STATUE_ROUTE: Waypoint[] = [
  { x: -112.0, z: 306.8 },
  { x: 21.6, z: 306.8 },
  { x: 21.6, z: 368.4 },
  { x: 168.4, z: 368.4 },
  { x: 168.4, z: 423.8 },
  { x: 129.0, z: 423.8 },
  { x: 129.0, z: 416.2 },
  { x: 161.6, z: 416.2 },
  { x: 161.6, z: 361.6 },
  { x: 28.4, z: 361.6 },
  { x: 28.4, z: 313.2 },
  { x: -112.0, z: 313.2 },
];

// Scheduled 09A JCTSL Jaipur City Bus Loop serving all 6 Sheltered Stops (Jal Mahal <-> WTP)
const JAL_MAHAL_WTP_BUS_ROUTE: Waypoint[] = [
  { x: -62.0, z: 36.8 },
  { x: 161.2, z: 36.8 },
  { x: 161.2, z: 151.0 },
  { x: 161.2, z: 336.0 },
  { x: 160.5, z: 401.5 },
  { x: 160.5, z: 650.0 },
  { x: 160.5, z: 866.0 },
  { x: 169.5, z: 866.0 },
  { x: 169.5, z: 420.0 },
  { x: 168.4, z: 221.6 },
  { x: 168.4, z: 29.8 },
  { x: -62.0, z: 29.8 },
];

function AutoRickshawMesh({
  bodyMat,
  shared,
  isElectric = false,
}: {
  bodyMat: THREE.Material;
  shared: SharedTrafficMaterials;
  isElectric?: boolean;
}) {
  return (
    <group>
      <mesh position={[0, 0.22, 0.92]} rotation={[0, 0, Math.PI / 2]} material={shared.tireMat}>
        <cylinderGeometry args={[0.22, 0.22, 0.14, 10]} />
      </mesh>
      <mesh position={[-0.58, 0.22, -0.68]} rotation={[0, 0, Math.PI / 2]} material={shared.tireMat}>
        <cylinderGeometry args={[0.22, 0.22, 0.14, 10]} />
      </mesh>
      <mesh position={[0.58, 0.22, -0.68]} rotation={[0, 0, Math.PI / 2]} material={shared.tireMat}>
        <cylinderGeometry args={[0.22, 0.22, 0.14, 10]} />
      </mesh>
      <mesh position={[0, 0.56, -0.05]} material={bodyMat} castShadow>
        <boxGeometry args={[1.22, 0.58, 2.05]} />
      </mesh>
      <mesh position={[0, 0.78, 0.85]} material={isElectric ? shared.busStripeMat : shared.yellowTrimMat}>
        <boxGeometry args={[1.18, 0.22, 0.35]} />
      </mesh>
      <mesh position={[0, 1.25, -0.15]} material={shared.hoodMat} castShadow>
        <boxGeometry args={[1.2, 0.78, 1.85]} />
      </mesh>
      <mesh position={[0, 1.15, 0.79]} material={shared.autoGlassMat}>
        <boxGeometry args={[0.98, 0.45, 0.04]} />
      </mesh>
      <mesh position={[0, 0.55, 0.99]} material={shared.headlightMat}>
        <sphereGeometry args={[0.09, 8, 8]} />
      </mesh>
      {/* Rear Jaipur Slogan Placard ("Padharo Mhare Desh / Horn OK Please") */}
      <mesh position={[0, 0.6, -1.09]} rotation={[0, Math.PI, 0]} material={shared.sloganMat}>
        <planeGeometry args={[0.88, 0.42]} />
      </mesh>
    </group>
  );
}

function JctslBusMesh({
  bodyMat,
  shared,
}: {
  bodyMat: THREE.Material;
  shared: SharedTrafficMaterials;
}) {
  return (
    <group>
      {[
        [-0.96, 1.85],
        [0.96, 1.85],
        [-0.96, -1.85],
        [0.96, -1.85],
      ].map(([wx, wz], idx) => (
        <mesh key={idx} position={[wx, 0.38, wz]} rotation={[0, 0, Math.PI / 2]} material={shared.tireMat}>
          <cylinderGeometry args={[0.38, 0.38, 0.24, 12]} />
        </mesh>
      ))}
      <mesh position={[0, 1.48, 0]} material={bodyMat} castShadow receiveShadow>
        <boxGeometry args={[2.12, 2.15, 6.2]} />
      </mesh>
      <mesh position={[0, 1.05, 0]} material={shared.busStripeMat}>
        <boxGeometry args={[2.16, 0.28, 6.24]} />
      </mesh>
      <mesh position={[0, 1.72, 0]} material={shared.carGlassMat}>
        <boxGeometry args={[2.14, 0.72, 5.55]} />
      </mesh>
      {/* Front & Rear Illuminated 09A JAL MAHAL - WTP Route Boards */}
      <mesh position={[0, 2.26, 3.12]} material={shared.busDestMat}>
        <planeGeometry args={[1.68, 0.36]} />
      </mesh>
      <mesh position={[0, 2.26, -3.12]} rotation={[0, Math.PI, 0]} material={shared.busDestMat}>
        <planeGeometry args={[1.68, 0.36]} />
      </mesh>
      {[-0.7, 0.7].map((lx, i) => (
        <group key={i}>
          <mesh position={[lx, 0.72, 3.12]} material={shared.headlightMat}>
            <boxGeometry args={[0.32, 0.16, 0.04]} />
          </mesh>
          <mesh position={[lx, 0.78, -3.12]} material={shared.taillightMat}>
            <boxGeometry args={[0.32, 0.18, 0.04]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SedanCarMesh({
  bodyMat,
  shared,
  isSuv = false,
}: {
  bodyMat: THREE.Material;
  shared: SharedTrafficMaterials;
  isSuv?: boolean;
}) {
  const height = isSuv ? 0.72 : 0.58;
  const cabH = isSuv ? 0.62 : 0.48;
  return (
    <group>
      {[
        [-0.78, 1.15],
        [0.78, 1.15],
        [-0.78, -1.15],
        [0.78, -1.15],
      ].map(([wx, wz], idx) => (
        <mesh
          key={idx}
          position={[wx, 0.3, wz]}
          rotation={[0, 0, Math.PI / 2]}
          material={shared.tireMat}
        >
          <cylinderGeometry args={[isSuv ? 0.34 : 0.3, isSuv ? 0.34 : 0.3, 0.22, 10]} />
        </mesh>
      ))}
      <mesh position={[0, 0.6, 0]} material={bodyMat} castShadow receiveShadow>
        <boxGeometry args={[1.68, height, 3.7]} />
      </mesh>
      <mesh position={[0, isSuv ? 1.24 : 1.08, isSuv ? -0.35 : -0.15]} material={bodyMat} castShadow>
        <boxGeometry args={[1.48, cabH, isSuv ? 2.25 : 1.95]} />
      </mesh>
      <mesh position={[0, isSuv ? 1.24 : 1.08, isSuv ? -0.35 : -0.15]} material={shared.carGlassMat}>
        <boxGeometry args={[1.5, cabH * 0.72, isSuv ? 2.02 : 1.75]} />
      </mesh>
      {[-0.56, 0.56].map((lx, i) => (
        <group key={i}>
          <mesh position={[lx, 0.62, 1.86]} material={shared.headlightMat}>
            <boxGeometry args={[0.28, 0.14, 0.04]} />
          </mesh>
          <mesh position={[lx, 0.64, -1.86]} material={shared.taillightMat}>
            <boxGeometry args={[0.28, 0.14, 0.04]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function TrafficTwoWheelerMesh({
  bodyMat,
  shared,
  isScooter,
}: {
  bodyMat: THREE.Material;
  shared: SharedTrafficMaterials;
  isScooter: boolean;
}) {
  return (
    <group>
      <mesh position={[0, 0.24, 0.56]} rotation={[0, 0, Math.PI / 2]} material={shared.tireMat}>
        <cylinderGeometry args={[0.24, 0.24, 0.1, 10]} />
      </mesh>
      <mesh position={[0, 0.24, -0.56]} rotation={[0, 0, Math.PI / 2]} material={shared.tireMat}>
        <cylinderGeometry args={[0.24, 0.24, 0.1, 10]} />
      </mesh>
      <mesh position={[0, 0.58, 0]} material={bodyMat} castShadow>
        <boxGeometry args={[isScooter ? 0.34 : 0.26, 0.42, 1.25]} />
      </mesh>
      <mesh position={[0, 0.92, 0.46]} material={shared.barMat}>
        <boxGeometry args={[0.42, 0.14, 0.18]} />
      </mesh>
      <mesh
        position={[0, 1.15, -0.1]}
        rotation={[0.15, 0, 0]}
        material={isScooter ? shared.jacketScooterMat : shared.jacketMotoMat}
      >
        <boxGeometry args={[0.34, 0.48, 0.22]} />
      </mesh>
      <mesh position={[0, 1.5, -0.04]} material={shared.helmetMat}>
        <sphereGeometry args={[0.14, 8, 8]} />
      </mesh>
    </group>
  );
}

export function TrafficSystem({
  simRef,
  signalPhaseRef,
  onSignalPhaseChange,
  isPaused = false,
}: TrafficSystemProps) {
  const { camera } = useThree();
  const groupRefs = useRef<(THREE.Group | null)[]>([]);
  const signalTimerRef = useRef(0);

  const agents = useMemo<TrafficAgent[]>(() => {
    const raw: Array<Omit<TrafficAgent, 'dwellTimer' | 'lastStopId' | 'stopCooldown'>> = [
      { kind: 'auto', color: '#166534', route: CITY_LOOP_ROUTE, segIdx: 0, t: 0.15, x: 0, z: 0, yaw: 0, speed: 5.5, maxSpeed: 6.8 },
      { kind: 'erickshaw', color: '#be185d', route: CITY_LOOP_ROUTE, segIdx: 1, t: 0.42, x: 0, z: 0, yaw: 0, speed: 5.2, maxSpeed: 6.2 },
      { kind: 'moto', color: '#991b1b', route: CITY_LOOP_ROUTE, segIdx: 2, t: 0.28, x: 0, z: 0, yaw: 0, speed: 7.2, maxSpeed: 8.8 },
      { kind: 'auto', color: '#15803d', route: CITY_LOOP_ROUTE, segIdx: 3, t: 0.55, x: 0, z: 0, yaw: 0, speed: 5.4, maxSpeed: 6.6 },
      { kind: 'scooter', color: '#334155', route: CITY_LOOP_ROUTE, segIdx: 5, t: 0.35, x: 0, z: 0, yaw: 0, speed: 6.2, maxSpeed: 7.4 },

      { kind: 'car', color: '#94a3b8', route: AMER_HAWA_ROUTE, segIdx: 0, t: 0.3, x: 0, z: 0, yaw: 0, speed: 7.0, maxSpeed: 8.6 },
      { kind: 'auto', color: '#be185d', route: AMER_HAWA_ROUTE, segIdx: 1, t: 0.45, x: 0, z: 0, yaw: 0, speed: 5.8, maxSpeed: 6.8 },
      { kind: 'moto', color: '#1e293b', route: AMER_HAWA_ROUTE, segIdx: 3, t: 0.4, x: 0, z: 0, yaw: 0, speed: 7.4, maxSpeed: 9.0 },
      { kind: 'scooter', color: '#0f766e', route: AMER_HAWA_ROUTE, segIdx: 4, t: 0.52, x: 0, z: 0, yaw: 0, speed: 6.0, maxSpeed: 7.5 },

      // Scheduled 09A Jaipur City Buses running Jal Mahal <-> Hawa Mahal <-> Johari <-> Statue Circle <-> Patrika <-> WTP
      { kind: 'ebus', color: '#f8fafc', route: JAL_MAHAL_WTP_BUS_ROUTE, segIdx: 0, t: 0.12, x: 0, z: 0, yaw: 0, speed: 7.0, maxSpeed: 9.0 },
      { kind: 'ebus', color: '#e2e8f0', route: JAL_MAHAL_WTP_BUS_ROUTE, segIdx: 2, t: 0.35, x: 0, z: 0, yaw: 0, speed: 7.0, maxSpeed: 9.0 },
      { kind: 'ebus', color: '#f8fafc', route: JAL_MAHAL_WTP_BUS_ROUTE, segIdx: 4, t: 0.45, x: 0, z: 0, yaw: 0, speed: 7.2, maxSpeed: 9.2 },
      { kind: 'ebus', color: '#e2e8f0', route: JAL_MAHAL_WTP_BUS_ROUTE, segIdx: 8, t: 0.35, x: 0, z: 0, yaw: 0, speed: 7.4, maxSpeed: 9.4 },

      { kind: 'car', color: '#f1f5f9', route: JLN_MARG_ROUTE, segIdx: 1, t: 0.6, x: 0, z: 0, yaw: 0, speed: 8.2, maxSpeed: 9.8 },
      { kind: 'auto', color: '#166534', route: JLN_MARG_ROUTE, segIdx: 2, t: 0.45, x: 0, z: 0, yaw: 0, speed: 6.4, maxSpeed: 7.6 },
      { kind: 'suv', color: '#b45309', route: JLN_MARG_ROUTE, segIdx: 4, t: 0.3, x: 0, z: 0, yaw: 0, speed: 8.8, maxSpeed: 10.4 },
      { kind: 'moto', color: '#0369a1', route: JLN_MARG_ROUTE, segIdx: 6, t: 0.5, x: 0, z: 0, yaw: 0, speed: 8.0, maxSpeed: 9.6 },

      { kind: 'erickshaw', color: '#0284c7', route: MI_ROAD_STATUE_ROUTE, segIdx: 0, t: 0.35, x: 0, z: 0, yaw: 0, speed: 5.2, maxSpeed: 6.4 },
      { kind: 'car', color: '#e2e8f0', route: MI_ROAD_STATUE_ROUTE, segIdx: 3, t: 0.45, x: 0, z: 0, yaw: 0, speed: 7.2, maxSpeed: 8.6 },
      { kind: 'auto', color: '#15803d', route: MI_ROAD_STATUE_ROUTE, segIdx: 5, t: 0.5, x: 0, z: 0, yaw: 0, speed: 5.8, maxSpeed: 7.0 },
      { kind: 'suv', color: '#334155', route: MI_ROAD_STATUE_ROUTE, segIdx: 8, t: 0.4, x: 0, z: 0, yaw: 0, speed: 7.0, maxSpeed: 8.4 },
    ];

    const list: TrafficAgent[] = raw.map((item) => {
      const p0 = item.route[item.segIdx];
      const p1 = item.route[(item.segIdx + 1) % item.route.length];
      return {
        ...item,
        x: THREE.MathUtils.lerp(p0.x, p1.x, item.t),
        z: THREE.MathUtils.lerp(p0.z, p1.z, item.t),
        yaw: Math.atan2(p1.x - p0.x, p1.z - p0.z),
        dwellTimer: 0,
        lastStopId: '',
        stopCooldown: 0,
      };
    });
    return list;
  }, []);

  const sloganTex = useMemo(
    () => createRickshawSloganTexture('PADHARO MHARE DESH', 'HORN OK PLEASE', '#14532d'),
    [],
  );
  const busDestTex = useMemo(
    () => createBusDestinationTexture('09A', 'JAL MAHAL - WTP'),
    [],
  );

  const sharedMats = useMemo<SharedTrafficMaterials>(() => {
    const paintMats: Record<string, THREE.MeshStandardMaterial> = {};
    for (const a of agents) {
      if (!paintMats[a.color]) {
        paintMats[a.color] = new THREE.MeshStandardMaterial({
          color: a.color,
          roughness: a.kind === 'car' || a.kind === 'suv' || a.kind === 'ebus' ? 0.28 : 0.42,
          metalness: a.kind === 'car' || a.kind === 'suv' ? 0.35 : 0.15,
        });
      }
    }
    return {
      tireMat: new THREE.MeshStandardMaterial({ color: '#18191c', roughness: 0.9 }),
      yellowTrimMat: new THREE.MeshStandardMaterial({ color: '#f5b82e', roughness: 0.45 }),
      hoodMat: new THREE.MeshStandardMaterial({ color: '#1d1e22', roughness: 0.85 }),
      autoGlassMat: new THREE.MeshStandardMaterial({
        color: '#93c5fd',
        transparent: true,
        opacity: 0.55,
        roughness: 0.1,
      }),
      carGlassMat: new THREE.MeshStandardMaterial({
        color: '#18222d',
        roughness: 0.12,
        metalness: 0.2,
      }),
      headlightMat: new THREE.MeshStandardMaterial({
        color: '#fffbe6',
        emissive: '#fff0b3',
        emissiveIntensity: 0.8,
      }),
      taillightMat: new THREE.MeshStandardMaterial({
        color: '#dc2626',
        emissive: '#ef4444',
        emissiveIntensity: 0.7,
      }),
      barMat: new THREE.MeshStandardMaterial({ color: '#232529', roughness: 0.5 }),
      jacketScooterMat: new THREE.MeshStandardMaterial({ color: '#3b5a78', roughness: 0.8 }),
      jacketMotoMat: new THREE.MeshStandardMaterial({ color: '#2e343d', roughness: 0.8 }),
      helmetMat: new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.3 }),
      sloganMat: new THREE.MeshStandardMaterial({ map: sloganTex, roughness: 0.55 }),
      busStripeMat: new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.4 }),
      busDestMat: new THREE.MeshStandardMaterial({
        map: busDestTex,
        emissive: new THREE.Color('#fbbf24'),
        emissiveMap: busDestTex,
        emissiveIntensity: 0.65,
        roughness: 0.3,
      }),
      paintMats,
    };
  }, [agents, sloganTex, busDestTex]);

  useEffect(() => {
    return () => {
      sloganTex.dispose();
      busDestTex.dispose();
      Object.values(sharedMats.paintMats).forEach((m) => m.dispose());
      sharedMats.tireMat.dispose();
      sharedMats.yellowTrimMat.dispose();
      sharedMats.hoodMat.dispose();
      sharedMats.autoGlassMat.dispose();
      sharedMats.carGlassMat.dispose();
      sharedMats.headlightMat.dispose();
      sharedMats.taillightMat.dispose();
      sharedMats.barMat.dispose();
      sharedMats.jacketScooterMat.dispose();
      sharedMats.jacketMotoMat.dispose();
      sharedMats.helmetMat.dispose();
      sharedMats.sloganMat.dispose();
      sharedMats.busStripeMat.dispose();
      sharedMats.busDestMat.dispose();
    };
  }, [sharedMats, sloganTex, busDestTex]);

  useFrame((state, rawDelta) => {
    if (isPaused) return;
    const dt = Math.min(rawDelta, 0.05);
    const sim = simRef.current;

    signalTimerRef.current += dt;
    const cycle = signalTimerRef.current % 25.0;
    const nextPhase: SignalPhase =
      cycle < 10.0
        ? 'NS_GREEN'
        : cycle < 12.5
          ? 'NS_AMBER'
          : cycle < 22.5
            ? 'EW_GREEN'
            : 'EW_AMBER';

    if (nextPhase !== signalPhaseRef.current) {
      signalPhaseRef.current = nextPhase;
      onSignalPhaseChange(nextPhase);
    }

    const hornActive = state.clock.elapsedTime - sim.hornPulseTime < 2.2;
    sharedMats.headlightMat.emissiveIntensity =
      hornActive ? 2.9 : sim.headlightsOn ? 2.4 : 0.7;

    const camX = camera.position.x;
    const camZ = camera.position.z;

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      const p0 = a.route[a.segIdx];
      const p1 = a.route[(a.segIdx + 1) % a.route.length];
      const segDx = p1.x - p0.x;
      const segDz = p1.z - p0.z;
      const segLen = Math.hypot(segDx, segDz) || 1;
      const dirX = segDx / segLen;
      const dirZ = segDz / segLen;

      let targetSpeed = a.maxSpeed;

      // Scheduled JCTSL bus stop dwell behavior (~4.2s boarding pause at each sheltered stop)
      if (a.kind === 'ebus') {
        if (a.stopCooldown > 0) a.stopCooldown = Math.max(0, a.stopCooldown - dt);
        if (a.dwellTimer > 0) {
          a.dwellTimer = Math.max(0, a.dwellTimer - dt);
          targetSpeed = 0;
        } else if (a.stopCooldown <= 0) {
          for (let s = 0; s < BUS_STOP_SPECS.length; s++) {
            const stop = BUS_STOP_SPECS[s];
            if (stop.id !== a.lastStopId && Math.hypot(a.x - stop.dwellX, a.z - stop.dwellZ) < 3.2) {
              a.dwellTimer = 4.2;
              a.lastStopId = stop.id;
              a.stopCooldown = 12.0;
              targetSpeed = 0;
              break;
            }
          }
        }
      }

      // Yield briefly when player honks nearby
      if (hornActive && Math.hypot(a.x - sim.hornPulseX, a.z - sim.hornPulseZ) < 22) {
        targetSpeed *= 0.45;
      }

      const isMovingNS = Math.abs(dirZ) > Math.abs(dirX);
      if (isMovingNS && nextPhase !== 'NS_GREEN') {
        if (dirZ > 0 && a.x > 158 && a.z > 205 && a.z < 216) targetSpeed = 0;
        if (dirZ < 0 && a.x > 158 && a.z > 234 && a.z < 245) targetSpeed = 0;
        if (dirZ > 0 && a.x > 158 && a.z > 345 && a.z < 356) targetSpeed = 0;
      } else if (!isMovingNS && nextPhase !== 'EW_GREEN') {
        if (dirX > 0 && a.z > 218 && a.z < 232 && a.x > 144 && a.x < 156) targetSpeed = 0;
        if (dirX < 0 && a.z > 358 && a.z < 372 && a.x > 172 && a.x < 184) targetSpeed = 0;
      }

      const toPlayerX = sim.playerX - a.x;
      const toPlayerZ = sim.playerZ - a.z;
      const pDist = Math.hypot(toPlayerX, toPlayerZ);
      if (pDist < 10.5) {
        const dot = (toPlayerX * dirX + toPlayerZ * dirZ) / Math.max(pDist, 0.01);
        const lateral = Math.abs(toPlayerX * -dirZ + toPlayerZ * dirX);
        if (dot > 0.65 && lateral < 2.6) {
          targetSpeed = pDist < 5.6 ? 0 : a.maxSpeed * 0.35;
        }
      }

      const checkObs = (ox: number, oz: number, latPad = 1.9) => {
        const dx = ox - a.x;
        const dz = oz - a.z;
        const d = Math.hypot(dx, dz);
        if (d < 8.5) {
          const dot = (dx * dirX + dz * dirZ) / Math.max(d, 0.01);
          const lat = Math.abs(dx * -dirZ + dz * dirX);
          if (dot > 0.65 && lat < latPad) {
            targetSpeed = Math.min(targetSpeed, d < 5.0 ? 0 : a.maxSpeed * 0.4);
          }
        }
      };
      if (sim.activeVehicle !== 'activa') checkObs(sim.activaX, sim.activaZ);
      if (sim.activeVehicle !== 'sportbike') checkObs(sim.bikeX, sim.bikeZ);
      if (sim.activeVehicle !== 'thar') checkObs(sim.tharX, sim.tharZ, 2.5);
      if (sim.activeVehicle !== 'auto') checkObs(sim.autoX, sim.autoZ, 2.2);
      if (sim.activeVehicle !== 'bullet') checkObs(sim.bulletX, sim.bulletZ);
      if (sim.activeVehicle !== 'bus') checkObs(sim.busX, sim.busZ, 2.9);

      for (let j = 0; j < agents.length; j++) {
        if (i === j) continue;
        const other = agents[j];
        const dx = other.x - a.x;
        const dz = other.z - a.z;
        const d = Math.hypot(dx, dz);
        if (d < 10.5) {
          const dot = (dx * dirX + dz * dirZ) / Math.max(d, 0.01);
          const lat = Math.abs(dx * -dirZ + dz * dirX);
          if (dot > 0.72 && lat < 2.0) {
            targetSpeed = Math.min(targetSpeed, d < 5.8 ? 0 : other.speed * 0.85);
          }
        }
      }

      a.speed = THREE.MathUtils.damp(a.speed, targetSpeed, targetSpeed === 0 ? 7.5 : 3.5, dt);
      a.t += (a.speed * dt) / segLen;

      if (a.t >= 1.0) {
        a.t -= 1.0;
        a.segIdx = (a.segIdx + 1) % a.route.length;
      }

      const np0 = a.route[a.segIdx];
      const np1 = a.route[(a.segIdx + 1) % a.route.length];
      a.x = THREE.MathUtils.lerp(np0.x, np1.x, a.t);
      a.z = THREE.MathUtils.lerp(np0.z, np1.z, a.t);
      const desiredYaw = Math.atan2(np1.x - np0.x, np1.z - np0.z);

      let diff = (desiredYaw - a.yaw) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      a.yaw += diff * (1 - Math.exp(-8 * dt));

      const g = groupRefs.current[i];
      if (g) {
        const distSq = (a.x - camX) * (a.x - camX) + (a.z - camZ) * (a.z - camZ);
        g.visible = distSq < 250 * 250;
        if (g.visible) {
          g.position.set(a.x, ROAD_Y, a.z);
          g.rotation.y = a.yaw;
        }
      }
    }
  });

  return (
    <group>
      {agents.map((a, idx) => (
        <group
          key={idx}
          ref={(el) => {
            groupRefs.current[idx] = el;
          }}
          position={[a.x, ROAD_Y, a.z]}
          rotation={[0, a.yaw, 0]}
        >
          {a.kind === 'auto' && (
            <AutoRickshawMesh bodyMat={sharedMats.paintMats[a.color]} shared={sharedMats} />
          )}
          {a.kind === 'erickshaw' && (
            <AutoRickshawMesh bodyMat={sharedMats.paintMats[a.color]} shared={sharedMats} isElectric />
          )}
          {a.kind === 'ebus' && (
            <JctslBusMesh bodyMat={sharedMats.paintMats[a.color]} shared={sharedMats} />
          )}
          {a.kind === 'car' && (
            <SedanCarMesh bodyMat={sharedMats.paintMats[a.color]} shared={sharedMats} />
          )}
          {a.kind === 'suv' && (
            <SedanCarMesh bodyMat={sharedMats.paintMats[a.color]} shared={sharedMats} isSuv />
          )}
          {a.kind === 'moto' && (
            <TrafficTwoWheelerMesh
              bodyMat={sharedMats.paintMats[a.color]}
              shared={sharedMats}
              isScooter={false}
            />
          )}
          {a.kind === 'scooter' && (
            <TrafficTwoWheelerMesh
              bodyMat={sharedMats.paintMats[a.color]}
              shared={sharedMats}
              isScooter
            />
          )}
        </group>
      ))}
    </group>
  );
}
