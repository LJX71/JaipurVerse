import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSimState, TimeOfDay } from '../../types/game';
import { createRickshawSloganTexture } from '../../world/textures';

interface AutoRickshawProps {
  simRef: MutableRefObject<MutableSimState>;
  timeOfDay: TimeOfDay;
}

/**
 * Iconic Jaipur Bajaj RE 3-Wheeler Auto-Rickshaw (Forest Green & Canary Yellow).
 * Features tubular steel frame, canvas canopy, curved windscreen + wiper, slogan rear plate,
 * handlebar front fork, dynamic roll/pitch, brake lights, headlight beam & unlocked dashboard ornaments.
 */
export function AutoRickshaw({ simRef, timeOfDay }: AutoRickshawProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodySuspRef = useRef<THREE.Group>(null);
  const frontSteerRef = useRef<THREE.Group>(null);
  const frontWheelRef = useRef<THREE.Group>(null);
  const rearLeftWheelRef = useRef<THREE.Group>(null);
  const rearRightWheelRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const ornPotteryRef = useRef<THREE.Mesh>(null);
  const ornKalashRef = useRef<THREE.Mesh>(null);
  const ornMarigoldRef = useRef<THREE.Mesh>(null);

  const textures = useMemo(() => {
    const sloganTex = createRickshawSloganTexture('PADHARO MHARE DESH', 'JAIPUR AUTO · RJ 14', '#14532d');
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0,0,0,0.54)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const contactTex = new THREE.CanvasTexture(c);
    return { sloganTex, contactTex };
  }, []);

  const materials = useMemo(() => {
    const greenPaint = new THREE.MeshPhysicalMaterial({
      color: '#166534',
      roughness: 0.28,
      metalness: 0.16,
      clearcoat: 0.72,
      clearcoatRoughness: 0.14,
    });
    const yellowTrim = new THREE.MeshPhysicalMaterial({
      color: '#eab308',
      roughness: 0.25,
      metalness: 0.12,
      clearcoat: 0.7,
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: '#1f2937',
      roughness: 0.88,
      metalness: 0.04,
    });
    const chassisBlack = new THREE.MeshStandardMaterial({
      color: '#181a1f',
      roughness: 0.78,
      metalness: 0.25,
    });
    const seatLeather = new THREE.MeshStandardMaterial({
      color: '#3f2e21',
      roughness: 0.74,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.18,
      metalness: 0.9,
    });
    const tyre = new THREE.MeshStandardMaterial({
      color: '#141518',
      roughness: 0.92,
    });
    const rim = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.35,
      metalness: 0.75,
    });
    const windshield = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: new THREE.Color('#fef3c7'),
      emissiveIntensity: 1.0,
      roughness: 0.12,
    });
    const taillight = new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      emissive: new THREE.Color('#ff1e1e'),
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    const indicator = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: new THREE.Color('#ff8c00'),
      emissiveIntensity: 0.3,
    });
    const sloganMat = new THREE.MeshStandardMaterial({
      map: textures.sloganTex,
      roughness: 0.55,
    });
    return {
      greenPaint,
      yellowTrim,
      canopyMat,
      chassisBlack,
      seatLeather,
      chrome,
      tyre,
      rim,
      windshield,
      headlight,
      taillight,
      indicator,
      sloganMat,
    };
  }, [textures.sloganTex]);

  useEffect(() => {
    materials.headlight.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.4 : timeOfDay === 'sunset' ? 1.9 : 0.75;
  }, [timeOfDay, materials.headlight]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  useFrame(() => {
    const sim = simRef.current;
    if (!rootRef.current) return;

    rootRef.current.position.set(sim.autoX, sim.autoY, sim.autoZ);
    rootRef.current.rotation.y = sim.autoYaw;

    if (bodySuspRef.current) {
      bodySuspRef.current.rotation.order = 'YXZ';
      bodySuspRef.current.rotation.x = sim.autoPitch;
      bodySuspRef.current.rotation.z = sim.autoRoll;
    }
    if (frontSteerRef.current) {
      frontSteerRef.current.rotation.y = sim.autoSteer;
    }
    if (frontWheelRef.current) frontWheelRef.current.rotation.x = sim.autoWheelSpin;
    if (rearLeftWheelRef.current) rearLeftWheelRef.current.rotation.x = sim.autoWheelSpin;
    if (rearRightWheelRef.current) rearRightWheelRef.current.rotation.x = sim.autoWheelSpin;

    materials.headlight.emissiveIntensity = sim.headlightsOn
      ? timeOfDay === 'twilight'
        ? 4.0
        : 2.8
      : 0.4;
    if (beamRef.current) {
      beamRef.current.visible = sim.headlightsOn && sim.activeVehicle === 'auto';
    }
    materials.taillight.emissiveIntensity = sim.autoBraking
      ? 3.6
      : sim.headlightsOn
        ? 1.35
        : 0.6;

    if (ornPotteryRef.current) ornPotteryRef.current.visible = sim.unlockedOrnaments.includes('blue_pottery');
    if (ornKalashRef.current) ornKalashRef.current.visible = sim.unlockedOrnaments.includes('brass_kalash');
    if (ornMarigoldRef.current) ornMarigoldRef.current.visible = sim.unlockedOrnaments.includes('marigold_charm');
  });

  return (
    <group ref={rootRef}>
      {/* Grounded Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} renderOrder={1}>
        <planeGeometry args={[1.65, 2.75]} />
        <meshBasicMaterial map={textures.contactTex} transparent depthWrite={false} />
      </mesh>

      {/* --- REAR WHEELS --- */}
      {[-0.56, 0.56].map((wx, i) => (
        <group
          key={i}
          ref={i === 0 ? rearLeftWheelRef : rearRightWheelRef}
          position={[wx, 0.21, -0.78]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre} castShadow>
            <cylinderGeometry args={[0.21, 0.21, 0.13, 18]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.rim}>
            <cylinderGeometry args={[0.125, 0.125, 0.14, 14]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chassisBlack}>
            <cylinderGeometry args={[0.045, 0.045, 0.155, 10]} />
          </mesh>
        </group>
      ))}

      <group ref={bodySuspRef}>
        {/* Tubular Underbody Frame + Step Floor */}
        <mesh position={[0, 0.25, -0.08]} material={materials.chassisBlack} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.09, 2.28]} />
        </mesh>

        {/* --- REAR CABIN BODY (GREEN LOWER + YELLOW BELT) --- */}
        <mesh position={[0, 0.62, -0.62]} material={materials.greenPaint} castShadow receiveShadow>
          <boxGeometry args={[1.26, 0.68, 1.08]} />
        </mesh>
        {/* Yellow Side Belt Band */}
        <mesh position={[0, 0.76, -0.62]} material={materials.yellowTrim}>
          <boxGeometry args={[1.29, 0.16, 1.09]} />
        </mesh>
        {/* Side Wheel Arch Cutout Fenders */}
        {[-0.64, 0.64].map((fx, i) => (
          <mesh key={i} position={[fx, 0.42, -0.78]} material={materials.yellowTrim} castShadow>
            <boxGeometry args={[0.08, 0.28, 0.5]} />
          </mesh>
        ))}

        {/* Rear Engine Cover + Slogan Board + Tail Lights */}
        <mesh position={[0, 0.52, -1.16]} material={materials.greenPaint} castShadow>
          <boxGeometry args={[1.2, 0.52, 0.1]} />
        </mesh>
        <mesh position={[0, 0.62, -1.22]} rotation={[0, Math.PI, 0]} material={materials.sloganMat}>
          <planeGeometry args={[0.88, 0.36]} />
        </mesh>
        {[-0.48, 0.48].map((lx, i) => (
          <group key={i} position={[lx, 0.42, -1.22]}>
            <mesh material={materials.taillight}>
              <boxGeometry args={[0.14, 0.09, 0.04]} />
            </mesh>
            <mesh position={[i === 0 ? -0.1 : 0.1, 0, 0]} material={materials.indicator}>
              <boxGeometry args={[0.06, 0.09, 0.04]} />
            </mesh>
          </group>
        ))}
        {/* Rear Steel Bumper Bar */}
        <mesh position={[0, 0.24, -1.24]} material={materials.chrome}>
          <boxGeometry args={[1.24, 0.06, 0.08]} />
        </mesh>

        {/* --- PASSENGER REAR BENCH & DRIVER SADDLE SEAT --- */}
        <mesh position={[0, 0.64, -0.72]} material={materials.seatLeather} castShadow>
          <boxGeometry args={[1.08, 0.14, 0.46]} />
        </mesh>
        <mesh position={[0, 0.92, -0.96]} rotation={[-0.1, 0, 0]} material={materials.seatLeather} castShadow>
          <boxGeometry args={[1.08, 0.44, 0.12]} />
        </mesh>
        {/* Driver Seat + Backrest */}
        <mesh position={[0, 0.68, 0.14]} material={materials.seatLeather} castShadow>
          <boxGeometry args={[0.42, 0.11, 0.36]} />
        </mesh>
        <mesh position={[0, 0.9, -0.02]} material={materials.seatLeather} castShadow>
          <boxGeometry args={[0.38, 0.36, 0.09]} />
        </mesh>

        {/* --- FRONT COWL, WINDSHIELD FRAME & HEADLIGHT --- */}
        <mesh position={[0, 0.66, 0.88]} material={materials.greenPaint} castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.62, 0.46]} />
        </mesh>
        {/* Yellow Upper Nose Apron */}
        <mesh position={[0, 0.94, 0.92]} material={materials.yellowTrim} castShadow>
          <boxGeometry args={[0.82, 0.2, 0.42]} />
        </mesh>
        {/* Chrome Front Bumper Guard */}
        <mesh position={[0, 0.36, 1.15]} material={materials.chrome}>
          <boxGeometry args={[0.92, 0.06, 0.08]} />
        </mesh>

        {/* Tall Sloped Windscreen + Black Frame + Roof Canopy Support Pillars */}
        <group position={[0, 1.32, 0.78]} rotation={[-0.2, 0, 0]}>
          <mesh material={materials.windshield}>
            <boxGeometry args={[0.86, 0.56, 0.03]} />
          </mesh>
          <mesh position={[-0.45, 0, 0]} material={materials.chassisBlack}>
            <boxGeometry args={[0.05, 0.62, 0.06]} />
          </mesh>
          <mesh position={[0.45, 0, 0]} material={materials.chassisBlack}>
            <boxGeometry args={[0.05, 0.62, 0.06]} />
          </mesh>
          <mesh position={[0, 0.3, 0]} material={materials.chassisBlack}>
            <boxGeometry args={[0.96, 0.06, 0.06]} />
          </mesh>
          {/* Single Wiper Arm */}
          <mesh position={[0.05, -0.18, 0.03]} rotation={[0, 0, -0.25]} material={materials.chassisBlack}>
            <boxGeometry args={[0.36, 0.022, 0.02]} />
          </mesh>
        </group>

        {/* Central Round Headlight + Ground Beam */}
        <mesh position={[0, 0.88, 1.13]} rotation={[Math.PI / 2, 0, 0]} material={materials.headlight}>
          <cylinderGeometry args={[0.11, 0.11, 0.05, 16]} />
        </mesh>
        <mesh position={[0, 0.88, 1.12]} material={materials.chrome}>
          <torusGeometry args={[0.115, 0.015, 8, 16]} />
        </mesh>
        <mesh
          ref={beamRef}
          position={[0, 0.48, 4.1]}
          rotation={[-Math.PI / 2 + 0.14, 0, 0]}
          visible={false}
        >
          <coneGeometry args={[1.6, 5.8, 14, 1, true]} />
          <meshBasicMaterial
            color="#fef3c7"
            transparent
            opacity={0.14}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Front Yellow Mudguard Side Indicators */}
        {[-0.42, 0.42].map((ix, i) => (
          <mesh key={i} position={[ix, 0.88, 1.1]} material={materials.indicator}>
            <boxGeometry args={[0.06, 0.07, 0.06]} />
          </mesh>
        ))}

        {/* Interior Dashboard Meter + Souvenir Ornaments */}
        <mesh position={[0, 1.0, 0.68]} material={materials.chassisBlack}>
          <boxGeometry args={[0.64, 0.12, 0.16]} />
        </mesh>
        <mesh ref={ornPotteryRef} position={[-0.18, 1.1, 0.68]} visible={false}>
          <cylinderGeometry args={[0.024, 0.018, 0.06, 8]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        <mesh ref={ornKalashRef} position={[0.18, 1.1, 0.68]} visible={false}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh ref={ornMarigoldRef} position={[0, 1.54, 0.62]} visible={false}>
          <torusGeometry args={[0.055, 0.016, 6, 12]} />
          <meshStandardMaterial color="#f97316" roughness={0.75} />
        </mesh>

        {/* --- REAR CANOPY FRAME PILLARS & WEATHERPROOF TOP --- */}
        {[
          [-0.58, -1.06],
          [0.58, -1.06],
          [-0.58, -0.18],
          [0.58, -0.18],
        ].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.34, pz]} material={materials.chassisBlack} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.8, 8]} />
          </mesh>
        ))}
        {/* Canvas Hood Top */}
        <mesh position={[0, 1.72, -0.16]} material={materials.canopyMat} castShadow receiveShadow>
          <boxGeometry args={[1.26, 0.12, 1.98]} />
        </mesh>
        <mesh position={[0, 1.66, -1.1]} rotation={[0.16, 0, 0]} material={materials.canopyMat} castShadow>
          <boxGeometry args={[1.24, 0.36, 0.14]} />
        </mesh>

        {/* --- STEERABLE FRONT WHEEL & HANDLEBAR --- */}
        <group ref={frontSteerRef} position={[0, 0, 0.88]}>
          <group ref={frontWheelRef} position={[0, 0.21, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre} castShadow>
              <cylinderGeometry args={[0.21, 0.21, 0.12, 18]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.rim}>
              <cylinderGeometry args={[0.125, 0.125, 0.13, 14]} />
            </mesh>
          </group>
          <mesh position={[0, 0.38, 0]} material={materials.yellowTrim}>
            <cylinderGeometry args={[0.24, 0.24, 0.16, 12, 1, false, -0.7, 1.4]} />
          </mesh>
          {/* Steering Fork & Wide Auto Handlebar */}
          <mesh position={[0, 0.62, -0.06]} rotation={[-0.2, 0, 0]} material={materials.chrome}>
            <cylinderGeometry args={[0.024, 0.028, 0.72, 8]} />
          </mesh>
          <mesh position={[0, 0.96, -0.14]} rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
            <cylinderGeometry args={[0.018, 0.018, 0.62, 8]} />
          </mesh>
          {[-0.28, 0.28].map((hx, i) => (
            <mesh key={i} position={[hx, 0.96, -0.14]} rotation={[0, 0, Math.PI / 2]} material={materials.chassisBlack}>
              <cylinderGeometry args={[0.024, 0.024, 0.16, 8]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
