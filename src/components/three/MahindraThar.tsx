import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSimState, TimeOfDay } from '../../types/game';

interface MahindraTharProps {
  simRef: MutableRefObject<MutableSimState>;
  timeOfDay: TimeOfDay;
}

function AlloyWheel({
  tyreMat,
  alloyMat,
  hubMat,
}: {
  tyreMat: THREE.Material;
  alloyMat: THREE.Material;
  hubMat: THREE.Material;
}) {
  return (
    <group>
      {/* Off-road chunky tyre */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={tyreMat} castShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.26, 22]} />
      </mesh>
      {/* Sidewall shoulder ring */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={tyreMat}>
        <torusGeometry args={[0.31, 0.045, 8, 22]} />
      </mesh>
      {/* Alloy rim barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={alloyMat}>
        <cylinderGeometry args={[0.23, 0.23, 0.27, 16]} />
      </mesh>
      {/* 5-Spoke Alloy Star */}
      {[0, 1, 2, 3, 4].map((idx) => (
        <mesh
          key={idx}
          rotation={[(idx * Math.PI * 2) / 5, 0, 0]}
          material={alloyMat}
        >
          <boxGeometry args={[0.28, 0.42, 0.055]} />
        </mesh>
      ))}
      {/* Center cap */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={hubMat}>
        <cylinderGeometry args={[0.07, 0.07, 0.29, 12]} />
      </mesh>
    </group>
  );
}

/**
 * Detailed 3D Mahindra Thar-Inspired 4x4 SUV:
 * - Authentic boxy off-roader proportions, 7-slot vertical front grille, round LED halo headlights
 * - Flared wheel arches, off-road bumpers with skid plate & tow hooks, tailgate-mounted spare wheel
 * - Hinged driver door animation, visible RHD interior cabin + rotating steering wheel
 * - Dynamic suspension pitch/roll, steerable front axle, spinning alloy wheels & reactive brake lights
 */
export function MahindraThar({ simRef, timeOfDay }: MahindraTharProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodySuspRef = useRef<THREE.Group>(null);
  const driverDoorRef = useRef<THREE.Group>(null);
  const steeringWheelRef = useRef<THREE.Group>(null);

  const flSteerRef = useRef<THREE.Group>(null);
  const frSteerRef = useRef<THREE.Group>(null);
  const flSpinRef = useRef<THREE.Group>(null);
  const frSpinRef = useRef<THREE.Group>(null);
  const rlSpinRef = useRef<THREE.Group>(null);
  const rrSpinRef = useRef<THREE.Group>(null);
  const beamLeftRef = useRef<THREE.Mesh>(null);
  const beamRightRef = useRef<THREE.Mesh>(null);
  const ornPotteryRef = useRef<THREE.Mesh>(null);
  const ornKalashRef = useRef<THREE.Mesh>(null);
  const ornMarigoldRef = useRef<THREE.Mesh>(null);

  const materials = useMemo(() => {
    const bodyPaint = new THREE.MeshPhysicalMaterial({
      color: '#a31922', // Crimson Rage Red SUV clearcoat
      roughness: 0.16,
      metalness: 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
    });
    const hardtopBlack = new THREE.MeshStandardMaterial({
      color: '#1b1d21',
      roughness: 0.72,
      metalness: 0.1,
    });
    const ruggedPlastic = new THREE.MeshStandardMaterial({
      color: '#16181c',
      roughness: 0.85,
      metalness: 0.05,
    });
    const silverSkid = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.32,
      metalness: 0.85,
    });
    const alloy = new THREE.MeshStandardMaterial({
      color: '#aeb6c0',
      roughness: 0.24,
      metalness: 0.88,
    });
    const tyre = new THREE.MeshStandardMaterial({
      color: '#141518',
      roughness: 0.92,
      metalness: 0.02,
    });
    const leather = new THREE.MeshStandardMaterial({
      color: '#222124',
      roughness: 0.78,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#93c5fd',
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.36,
      clearcoat: 1.0,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: new THREE.Color('#e0f2fe'),
      emissiveIntensity: 1.0,
      roughness: 0.1,
    });
    const drlRing = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 1.8,
    });
    const indicator = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: new THREE.Color('#ff8c00'),
      emissiveIntensity: 0.45,
    });
    const brakeLight = new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      emissive: new THREE.Color('#ff1e1e'),
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    const dashGlow = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 0.7,
    });
    const plate = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.45,
    });

    return {
      bodyPaint,
      hardtopBlack,
      ruggedPlastic,
      silverSkid,
      alloy,
      tyre,
      leather,
      glass,
      headlight,
      drlRing,
      indicator,
      brakeLight,
      dashGlow,
      plate,
    };
  }, []);

  const contactTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0,0,0,0.62)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    materials.headlight.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.8 : timeOfDay === 'sunset' ? 2.1 : 0.9;
  }, [timeOfDay, materials.headlight]);

  useEffect(() => {
    return () => {
      contactTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [contactTex, materials]);

  useFrame(() => {
    const sim = simRef.current;
    if (!rootRef.current) return;

    rootRef.current.position.set(sim.tharX, sim.tharY, sim.tharZ);
    rootRef.current.rotation.y = sim.tharYaw;

    if (bodySuspRef.current) {
      bodySuspRef.current.rotation.x = sim.tharPitch;
      bodySuspRef.current.rotation.z = sim.tharRoll;
    }

    if (driverDoorRef.current) {
      // Opens outward around front A-pillar hinge on right side (Indian RHD driver side +X)
      driverDoorRef.current.rotation.y = sim.tharDoorAngle;
    }

    if (steeringWheelRef.current) {
      steeringWheelRef.current.rotation.z = -sim.tharSteer * 2.6;
    }

    const steerVisual = sim.tharSteer * 0.72;
    if (flSteerRef.current) flSteerRef.current.rotation.y = steerVisual;
    if (frSteerRef.current) frSteerRef.current.rotation.y = steerVisual;

    if (flSpinRef.current) flSpinRef.current.rotation.x = sim.tharWheelSpin;
    if (frSpinRef.current) frSpinRef.current.rotation.x = sim.tharWheelSpin;
    if (rlSpinRef.current) rlSpinRef.current.rotation.x = sim.tharWheelSpin;
    if (rrSpinRef.current) rrSpinRef.current.rotation.x = sim.tharWheelSpin;

    const targetBrakeGlow = sim.tharBraking ? 3.8 : sim.headlightsOn || timeOfDay === 'twilight' ? 1.45 : 0.55;
    materials.brakeLight.emissiveIntensity = THREE.MathUtils.lerp(
      materials.brakeLight.emissiveIntensity,
      targetBrakeGlow,
      0.25,
    );

    const headIntensity = sim.headlightsOn ? (timeOfDay === 'twilight' ? 4.4 : 3.2) : 0.45;
    materials.headlight.emissiveIntensity = headIntensity;
    materials.drlRing.emissiveIntensity = sim.headlightsOn ? 2.4 : 0.9;
    const showBeam = sim.headlightsOn && sim.activeVehicle === 'thar';
    if (beamLeftRef.current) beamLeftRef.current.visible = showBeam;
    if (beamRightRef.current) beamRightRef.current.visible = showBeam;

    if (ornPotteryRef.current) ornPotteryRef.current.visible = sim.unlockedOrnaments.includes('blue_pottery');
    if (ornKalashRef.current) ornKalashRef.current.visible = sim.unlockedOrnaments.includes('brass_kalash');
    if (ornMarigoldRef.current) ornMarigoldRef.current.visible = sim.unlockedOrnaments.includes('marigold_charm');
  });

  return (
    <group ref={rootRef}>
      {/* Grounded contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} renderOrder={1}>
        <planeGeometry args={[2.55, 4.65]} />
        <meshBasicMaterial map={contactTex} transparent depthWrite={false} />
      </mesh>

      {/* --- 4 CHUNKY OFF-ROAD WHEELS --- */}
      <group ref={flSteerRef} position={[-0.84, 0.38, 1.24]}>
        <group ref={flSpinRef}>
          <AlloyWheel tyreMat={materials.tyre} alloyMat={materials.alloy} hubMat={materials.ruggedPlastic} />
        </group>
      </group>
      <group ref={frSteerRef} position={[0.84, 0.38, 1.24]}>
        <group ref={frSpinRef}>
          <AlloyWheel tyreMat={materials.tyre} alloyMat={materials.alloy} hubMat={materials.ruggedPlastic} />
        </group>
      </group>
      <group ref={rlSpinRef} position={[-0.84, 0.38, -1.24]}>
        <AlloyWheel tyreMat={materials.tyre} alloyMat={materials.alloy} hubMat={materials.ruggedPlastic} />
      </group>
      <group ref={rrSpinRef} position={[0.84, 0.38, -1.24]}>
        <AlloyWheel tyreMat={materials.tyre} alloyMat={materials.alloy} hubMat={materials.ruggedPlastic} />
      </group>

      {/* --- SUSPENSION-MOUNTED BODY CHASSIS --- */}
      <group ref={bodySuspRef}>
        {/* Lower Ladder Frame Chassis */}
        <mesh position={[0, 0.36, 0]} material={materials.ruggedPlastic} castShadow>
          <boxGeometry args={[1.48, 0.16, 3.55]} />
        </mesh>

        {/* --- BOXY SUV LOWER TUB --- */}
        {/* Front Engine Bay + Hood */}
        <mesh position={[0, 0.82, 1.16]} material={materials.bodyPaint} castShadow receiveShadow>
          <boxGeometry args={[1.56, 0.56, 1.32]} />
        </mesh>
        {/* Sculpted Raised Power Dome on Hood */}
        <mesh position={[0, 1.13, 1.15]} material={materials.bodyPaint} castShadow>
          <boxGeometry args={[1.08, 0.07, 1.16]} />
        </mesh>
        {/* Black Hood Latches */}
        {[-0.68, 0.68].map((lx, i) => (
          <mesh key={i} position={[lx, 1.07, 1.56]} material={materials.ruggedPlastic}>
            <boxGeometry args={[0.08, 0.08, 0.16]} />
          </mesh>
        ))}

        {/* Cabin Floor + Rear Cargo Tub + Left Side Body */}
        <mesh position={[0, 0.52, -0.58]} material={materials.bodyPaint} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.24, 2.28]} />
        </mesh>
        {/* Left Body Side Panel (Fixed) */}
        <mesh position={[-0.78, 0.88, -0.58]} material={materials.bodyPaint} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.52, 2.28]} />
        </mesh>
        {/* Right Rear Quarter Panel behind Driver Door */}
        <mesh position={[0.78, 0.88, -1.16]} material={materials.bodyPaint} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.52, 1.14]} />
        </mesh>
        {/* Rear Tailgate */}
        <mesh position={[0, 0.88, -1.7]} material={materials.bodyPaint} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.54, 0.12]} />
        </mesh>

        {/* --- HINGED RIGHT-SIDE DRIVER DOOR (Indian RHD SUV) --- */}
        <group ref={driverDoorRef} position={[0.78, 0.88, 0.52]}>
          <mesh position={[0, 0, -0.54]} material={materials.bodyPaint} castShadow receiveShadow>
            <boxGeometry args={[0.13, 0.52, 1.08]} />
          </mesh>
          {/* Door Window Frame */}
          <mesh position={[0, 0.56, -0.54]} material={materials.hardtopBlack} castShadow>
            <boxGeometry args={[0.09, 0.62, 1.04]} />
          </mesh>
          <mesh position={[0, 0.54, -0.54]} material={materials.glass}>
            <boxGeometry args={[0.11, 0.46, 0.86]} />
          </mesh>
          {/* Door Handle */}
          <mesh position={[0.08, 0.14, -0.94]} material={materials.ruggedPlastic}>
            <boxGeometry args={[0.05, 0.06, 0.18]} />
          </mesh>
          {/* Side Wing Mirror */}
          <mesh position={[0.14, 0.34, -0.14]} material={materials.ruggedPlastic} castShadow>
            <boxGeometry args={[0.18, 0.15, 0.12]} />
          </mesh>
        </group>

        {/* Left Side Wing Mirror & Door Handle */}
        <mesh position={[-0.92, 1.22, 0.38]} material={materials.ruggedPlastic} castShadow>
          <boxGeometry args={[0.18, 0.15, 0.12]} />
        </mesh>
        <mesh position={[-0.86, 1.02, -0.42]} material={materials.ruggedPlastic}>
          <boxGeometry args={[0.05, 0.06, 0.18]} />
        </mesh>

        {/* --- 7-SLOT FRONT GRILLE, ROUND HEADLIGHTS & RUGGED BUMPERS --- */}
        {/* Grille Surround */}
        <mesh position={[0, 0.83, 1.83]} material={materials.ruggedPlastic} castShadow>
          <boxGeometry args={[1.48, 0.42, 0.06]} />
        </mesh>
        {/* 7 Vertical Signature Grille Slots */}
        {[-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36].map((gx, i) => (
          <mesh key={i} position={[gx, 0.83, 1.86]} material={materials.bodyPaint}>
            <boxGeometry args={[0.055, 0.32, 0.04]} />
          </mesh>
        ))}

        {/* Twin Iconic Round Headlamps + LED Halo Rings + Projected Ground Beams */}
        {[-0.56, 0.56].map((hx, i) => (
          <group key={i} position={[hx, 0.84, 1.86]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh material={materials.headlight}>
              <cylinderGeometry args={[0.115, 0.115, 0.04, 18]} />
            </mesh>
            <mesh position={[0, 0.025, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.drlRing}>
              <torusGeometry args={[0.115, 0.015, 8, 20]} />
            </mesh>
            <mesh
              ref={i === 0 ? beamLeftRef : beamRightRef}
              position={[0, 3.1, 0.35]}
              rotation={[0.08, 0, 0]}
              visible={false}
            >
              <coneGeometry args={[1.3, 6.2, 14, 1, true]} />
              <meshBasicMaterial
                color="#e0f2fe"
                transparent
                opacity={0.14}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}

        {/* Front Fender Turn Indicators */}
        {[-0.81, 0.81].map((ix, i) => (
          <mesh key={i} position={[ix, 0.84, 1.68]} material={materials.indicator}>
            <boxGeometry args={[0.06, 0.07, 0.18]} />
          </mesh>
        ))}

        {/* Rugged Front Off-Road Bumper + Aluminum Skid Plate + Red Tow Hooks */}
        <mesh position={[0, 0.46, 1.88]} material={materials.ruggedPlastic} castShadow>
          <boxGeometry args={[1.82, 0.22, 0.28]} />
        </mesh>
        <mesh position={[0, 0.34, 1.84]} rotation={[0.4, 0, 0]} material={materials.silverSkid}>
          <boxGeometry args={[0.92, 0.18, 0.08]} />
        </mesh>
        {[-0.48, 0.48].map((tx, i) => (
          <mesh key={i} position={[tx, 0.44, 2.02]} material={materials.bodyPaint}>
            <torusGeometry args={[0.045, 0.014, 6, 12]} />
          </mesh>
        ))}

        {/* Rugged Rear Bumper + Tail Lamps + Reactive Brake Lights */}
        <mesh position={[0, 0.48, -1.82]} material={materials.ruggedPlastic} castShadow>
          <boxGeometry args={[1.82, 0.22, 0.24]} />
        </mesh>
        {[-0.72, 0.72].map((bx, i) => (
          <mesh key={i} position={[bx, 0.88, -1.78]} material={materials.brakeLight}>
            <boxGeometry args={[0.16, 0.34, 0.06]} />
          </mesh>
        ))}
        {/* RJ 14 Number Plates */}
        <mesh position={[0, 0.48, 2.03]} material={materials.plate}>
          <boxGeometry args={[0.42, 0.1, 0.02]} />
        </mesh>
        <mesh position={[-0.48, 0.74, -1.78]} material={materials.plate}>
          <boxGeometry args={[0.36, 0.1, 0.02]} />
        </mesh>

        {/* --- FLARED WHEEL ARCHES & SIDE FOOTSTEPS --- */}
        {[
          [-0.9, 1.24],
          [0.9, 1.24],
          [-0.9, -1.24],
          [0.9, -1.24],
        ].map(([ax, az], idx) => (
          <group key={idx} position={[ax, 0.74, az]}>
            <mesh material={materials.ruggedPlastic} castShadow>
              <boxGeometry args={[0.26, 0.14, 0.96]} />
            </mesh>
            <mesh position={[0, -0.18, -0.44]} rotation={[0.45, 0, 0]} material={materials.ruggedPlastic}>
              <boxGeometry args={[0.24, 0.32, 0.12]} />
            </mesh>
            <mesh position={[0, -0.18, 0.44]} rotation={[-0.45, 0, 0]} material={materials.ruggedPlastic}>
              <boxGeometry args={[0.24, 0.32, 0.12]} />
            </mesh>
          </group>
        ))}
        {/* Side Footsteps */}
        <mesh position={[-0.94, 0.42, 0.0]} material={materials.ruggedPlastic} castShadow>
          <boxGeometry args={[0.18, 0.07, 1.38]} />
        </mesh>
        <mesh position={[0.94, 0.42, 0.0]} material={materials.ruggedPlastic} castShadow>
          <boxGeometry args={[0.18, 0.07, 1.38]} />
        </mesh>

        {/* --- WINDSCREEN, HARDTOP ROOF & CABIN GLASS --- */}
        {/* Windshield Frame */}
        <group position={[0, 1.4, 0.48]} rotation={[-0.24, 0, 0]}>
          <mesh position={[-0.78, 0, 0]} material={materials.bodyPaint} castShadow>
            <boxGeometry args={[0.1, 0.68, 0.08]} />
          </mesh>
          <mesh position={[0.78, 0, 0]} material={materials.bodyPaint} castShadow>
            <boxGeometry args={[0.1, 0.68, 0.08]} />
          </mesh>
          <mesh position={[0, 0.31, 0]} material={materials.bodyPaint}>
            <boxGeometry args={[1.66, 0.08, 0.08]} />
          </mesh>
          <mesh position={[0, 0, 0]} material={materials.glass}>
            <boxGeometry args={[1.46, 0.56, 0.03]} />
          </mesh>
          {/* Twin Windshield Wipers */}
          <mesh position={[-0.25, -0.22, 0.03]} rotation={[0, 0, -0.15]} material={materials.ruggedPlastic}>
            <boxGeometry args={[0.45, 0.025, 0.02]} />
          </mesh>
          <mesh position={[0.35, -0.22, 0.03]} rotation={[0, 0, -0.15]} material={materials.ruggedPlastic}>
            <boxGeometry args={[0.45, 0.025, 0.02]} />
          </mesh>
        </group>

        {/* Matte Black Removable Hardtop Roof & Pillars */}
        <mesh position={[0, 1.76, -0.68]} material={materials.hardtopBlack} castShadow receiveShadow>
          <boxGeometry args={[1.66, 0.1, 2.2]} />
        </mesh>
        {/* Left & Right Rear Hardtop Quarters + Glass */}
        <mesh position={[-0.78, 1.42, -0.72]} material={materials.hardtopBlack} castShadow>
          <boxGeometry args={[0.12, 0.62, 2.08]} />
        </mesh>
        <mesh position={[0.78, 1.42, -1.2]} material={materials.hardtopBlack} castShadow>
          <boxGeometry args={[0.12, 0.62, 1.1]} />
        </mesh>
        <mesh position={[-0.84, 1.42, -1.16]} material={materials.glass}>
          <boxGeometry args={[0.04, 0.42, 0.85]} />
        </mesh>
        <mesh position={[0.84, 1.42, -1.16]} material={materials.glass}>
          <boxGeometry args={[0.04, 0.42, 0.85]} />
        </mesh>
        {/* Rear Tailgate Glass */}
        <mesh position={[0, 1.42, -1.72]} material={materials.glass}>
          <boxGeometry args={[1.38, 0.46, 0.04]} />
        </mesh>

        {/* --- TAILGATE-MOUNTED FULL-SIZE SPARE WHEEL --- */}
        <group position={[0, 0.96, -1.9]} rotation={[0, Math.PI / 2, 0]}>
          <AlloyWheel tyreMat={materials.tyre} alloyMat={materials.alloy} hubMat={materials.ruggedPlastic} />
        </group>

        {/* --- VISIBLE RHD CABIN INTERIOR (Seats, Dashboard, Steering Wheel) --- */}
        {/* Dashboard */}
        <mesh position={[0, 1.0, 0.36]} material={materials.ruggedPlastic}>
          <boxGeometry args={[1.44, 0.28, 0.36]} />
        </mesh>
        {/* Illuminated Speedo Cluster & Infotainment Screen + Purchased Souvenir Ornaments */}
        <mesh position={[0.38, 1.08, 0.22]} material={materials.dashGlow}>
          <boxGeometry args={[0.32, 0.12, 0.05]} />
        </mesh>
        <mesh position={[0, 1.05, 0.2]} material={materials.dashGlow}>
          <boxGeometry args={[0.24, 0.14, 0.04]} />
        </mesh>
        <mesh ref={ornPotteryRef} position={[-0.22, 1.19, 0.38]} visible={false}>
          <cylinderGeometry args={[0.035, 0.026, 0.09, 10]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        <mesh ref={ornKalashRef} position={[0.22, 1.19, 0.38]} visible={false}>
          <sphereGeometry args={[0.04, 10, 8]} />
          <meshStandardMaterial color="#eab308" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh ref={ornMarigoldRef} position={[0, 1.56, 0.32]} visible={false}>
          <torusGeometry args={[0.065, 0.02, 6, 12]} />
          <meshStandardMaterial color="#f97316" roughness={0.75} />
        </mesh>

        {/* Right-Hand Drive Steering Column & Rotating Steering Wheel */}
        <group position={[0.42, 1.06, 0.12]} rotation={[0.42, 0, 0]}>
          <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]} material={materials.ruggedPlastic}>
            <cylinderGeometry args={[0.03, 0.035, 0.28, 8]} />
          </mesh>
          <group ref={steeringWheelRef}>
            <mesh material={materials.leather}>
              <torusGeometry args={[0.17, 0.022, 8, 18]} />
            </mesh>
            <mesh material={materials.alloy}>
              <boxGeometry args={[0.32, 0.035, 0.02]} />
            </mesh>
            <mesh position={[0, -0.08, 0]} material={materials.alloy}>
              <boxGeometry args={[0.035, 0.16, 0.02]} />
            </mesh>
          </group>
        </group>

        {/* Front Bucket Seats (Left Passenger + Right Driver) */}
        {[-0.4, 0.4].map((sx, i) => (
          <group key={i} position={[sx, 0.72, -0.26]}>
            <mesh material={materials.leather}>
              <boxGeometry args={[0.48, 0.14, 0.48]} />
            </mesh>
            <mesh position={[0, 0.34, -0.2]} rotation={[-0.14, 0, 0]} material={materials.leather}>
              <boxGeometry args={[0.46, 0.56, 0.12]} />
            </mesh>
            <mesh position={[0, 0.68, -0.24]} material={materials.leather}>
              <boxGeometry args={[0.24, 0.16, 0.1]} />
            </mesh>
          </group>
        ))}

        {/* Rear Bench Seat */}
        <mesh position={[0, 0.72, -1.16]} material={materials.leather}>
          <boxGeometry args={[1.28, 0.16, 0.48]} />
        </mesh>
        <mesh position={[0, 1.02, -1.36]} rotation={[-0.12, 0, 0]} material={materials.leather}>
          <boxGeometry args={[1.28, 0.48, 0.12]} />
        </mesh>
      </group>
    </group>
  );
}
