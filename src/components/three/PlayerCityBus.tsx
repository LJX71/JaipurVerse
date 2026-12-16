import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSimState, TimeOfDay } from '../../types/game';
import { createBusDestinationTexture } from '../../world/textures';

interface PlayerCityBusProps {
  simRef: MutableRefObject<MutableSimState>;
  timeOfDay: TimeOfDay;
}

function BusWheel({
  tyreMat,
  rimMat,
}: {
  tyreMat: THREE.Material;
  rimMat: THREE.Material;
}) {
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} material={tyreMat} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.28, 22]} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} material={rimMat}>
        <cylinderGeometry args={[0.26, 0.26, 0.295, 16]} />
      </mesh>
    </group>
  );
}

/**
 * Drivable JCTSL Jaipur City Low-Floor Transit Bus (Saffron Orange & Ivory White).
 * Parked in the attached high-clearance bus bay at Jal Mahal Royal Garage.
 * Includes lit 09A Jal Mahal - WTP LED destination board, panoramic tinted windows,
 * visible interior passenger seating & steering wheel, dynamic roll/pitch & dual headlights.
 */
export function PlayerCityBus({ simRef, timeOfDay }: PlayerCityBusProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodySuspRef = useRef<THREE.Group>(null);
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

  const textures = useMemo(() => {
    const destTex = createBusDestinationTexture('09A', 'JAL MAHAL - WTP');
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0,0,0,0.62)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const contactTex = new THREE.CanvasTexture(c);
    return { destTex, contactTex };
  }, []);

  const materials = useMemo(() => {
    const bodyWhite = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      roughness: 0.24,
      metalness: 0.14,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    });
    const jctslOrange = new THREE.MeshPhysicalMaterial({
      color: '#ea580c',
      roughness: 0.28,
      metalness: 0.16,
      clearcoat: 0.78,
    });
    const jctslTeal = new THREE.MeshStandardMaterial({
      color: '#0369a1',
      roughness: 0.42,
      metalness: 0.22,
    });
    const chassisDark = new THREE.MeshStandardMaterial({
      color: '#1e242b',
      roughness: 0.82,
      metalness: 0.15,
    });
    const rim = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.28,
      metalness: 0.85,
    });
    const tyre = new THREE.MeshStandardMaterial({
      color: '#131518',
      roughness: 0.92,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      roughness: 0.08,
      metalness: 0.15,
      transparent: true,
      opacity: 0.56,
      clearcoat: 1.0,
    });
    const seatBlue = new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      roughness: 0.72,
    });
    const roofAc = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.45,
      metalness: 0.25,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: new THREE.Color('#fef3c7'),
      emissiveIntensity: 1.0,
      roughness: 0.1,
    });
    const brakeLight = new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      emissive: new THREE.Color('#ff1e1e'),
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });
    const destBoardMat = new THREE.MeshStandardMaterial({
      map: textures.destTex,
      emissive: new THREE.Color('#fbbf24'),
      emissiveMap: textures.destTex,
      emissiveIntensity: 0.85,
      roughness: 0.3,
    });
    return {
      bodyWhite,
      jctslOrange,
      jctslTeal,
      chassisDark,
      rim,
      tyre,
      glass,
      seatBlue,
      roofAc,
      headlight,
      brakeLight,
      destBoardMat,
    };
  }, [textures.destTex]);

  useEffect(() => {
    materials.headlight.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.8 : timeOfDay === 'sunset' ? 2.1 : 0.95;
    materials.destBoardMat.emissiveIntensity = timeOfDay === 'twilight' ? 1.45 : 0.75;
  }, [timeOfDay, materials.headlight, materials.destBoardMat]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  useFrame(() => {
    const sim = simRef.current;
    if (!rootRef.current) return;

    rootRef.current.position.set(sim.busX, sim.busY, sim.busZ);
    rootRef.current.rotation.y = sim.busYaw;

    if (bodySuspRef.current) {
      bodySuspRef.current.rotation.x = sim.busPitch;
      bodySuspRef.current.rotation.z = sim.busRoll;
    }
    if (steeringWheelRef.current) {
      steeringWheelRef.current.rotation.z = -sim.busSteer * 2.8;
    }

    const steerVisual = sim.busSteer * 0.65;
    if (flSteerRef.current) flSteerRef.current.rotation.y = steerVisual;
    if (frSteerRef.current) frSteerRef.current.rotation.y = steerVisual;
    if (flSpinRef.current) flSpinRef.current.rotation.x = sim.busWheelSpin;
    if (frSpinRef.current) frSpinRef.current.rotation.x = sim.busWheelSpin;
    if (rlSpinRef.current) rlSpinRef.current.rotation.x = sim.busWheelSpin;
    if (rrSpinRef.current) rrSpinRef.current.rotation.x = sim.busWheelSpin;

    materials.brakeLight.emissiveIntensity = sim.busBraking
      ? 3.8
      : sim.headlightsOn || timeOfDay === 'twilight'
        ? 1.45
        : 0.6;
    materials.headlight.emissiveIntensity = sim.headlightsOn
      ? timeOfDay === 'twilight'
        ? 4.4
        : 3.1
      : 0.45;
    const showBeam = sim.headlightsOn && sim.activeVehicle === 'bus';
    if (beamLeftRef.current) beamLeftRef.current.visible = showBeam;
    if (beamRightRef.current) beamRightRef.current.visible = showBeam;

    if (ornPotteryRef.current) ornPotteryRef.current.visible = sim.unlockedOrnaments.includes('blue_pottery');
    if (ornKalashRef.current) ornKalashRef.current.visible = sim.unlockedOrnaments.includes('brass_kalash');
    if (ornMarigoldRef.current) ornMarigoldRef.current.visible = sim.unlockedOrnaments.includes('marigold_charm');
  });

  return (
    <group ref={rootRef}>
      {/* Grounded Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} renderOrder={1}>
        <planeGeometry args={[3.35, 8.6]} />
        <meshBasicMaterial map={textures.contactTex} transparent depthWrite={false} />
      </mesh>

      {/* --- 4 HEAVY TRANSIT WHEELS --- */}
      <group ref={flSteerRef} position={[-1.12, 0.45, 2.38]}>
        <group ref={flSpinRef}>
          <BusWheel tyreMat={materials.tyre} rimMat={materials.rim} />
        </group>
      </group>
      <group ref={frSteerRef} position={[1.12, 0.45, 2.38]}>
        <group ref={frSpinRef}>
          <BusWheel tyreMat={materials.tyre} rimMat={materials.rim} />
        </group>
      </group>
      <group ref={rlSpinRef} position={[-1.12, 0.45, -2.18]}>
        <BusWheel tyreMat={materials.tyre} rimMat={materials.rim} />
      </group>
      <group ref={rrSpinRef} position={[1.12, 0.45, -2.18]}>
        <BusWheel tyreMat={materials.tyre} rimMat={materials.rim} />
      </group>

      {/* --- SUSPENDED COACH SHELL --- */}
      <group ref={bodySuspRef}>
        {/* Underframe Chassis Skirt */}
        <mesh position={[0, 0.52, 0]} material={materials.chassisDark} castShadow>
          <boxGeometry args={[2.32, 0.24, 7.65]} />
        </mesh>

        {/* Lower Saffron-Orange & Teal Transit Belt Body */}
        <mesh position={[0, 1.05, 0]} material={materials.jctslOrange} castShadow receiveShadow>
          <boxGeometry args={[2.46, 0.88, 7.8]} />
        </mesh>
        <mesh position={[0, 0.78, 0]} material={materials.jctslTeal}>
          <boxGeometry args={[2.49, 0.22, 7.82]} />
        </mesh>

        {/* Interior Deck & Blue Molded Passenger Seats */}
        <mesh position={[0, 0.72, 0]} material={materials.chassisDark}>
          <boxGeometry args={[2.22, 0.08, 7.2]} />
        </mesh>
        {[-2.4, -1.35, -0.3, 0.75, 1.8].map((sz, rowIdx) => (
          <group key={rowIdx} position={[0, 1.04, sz]}>
            <mesh position={[-0.74, 0, 0]} material={materials.seatBlue}>
              <boxGeometry args={[0.66, 0.42, 0.42]} />
            </mesh>
            <mesh position={[0.74, 0, 0]} material={materials.seatBlue}>
              <boxGeometry args={[0.66, 0.42, 0.42]} />
            </mesh>
          </group>
        ))}

        {/* Upper Window Band Pillars & Ivory Header + Panoramic Windows */}
        {[-3.7, -2.1, -0.45, 1.2, 2.85, 3.82].map((pz, i) => (
          <group key={i} position={[0, 2.02, pz]}>
            <mesh position={[-1.19, 0, 0]} material={materials.bodyWhite} castShadow>
              <boxGeometry args={[0.1, 1.1, i === 0 || i === 5 ? 0.22 : 0.16]} />
            </mesh>
            <mesh position={[1.19, 0, 0]} material={materials.bodyWhite} castShadow>
              <boxGeometry args={[0.1, 1.1, i === 0 || i === 5 ? 0.22 : 0.16]} />
            </mesh>
          </group>
        ))}
        {/* Side Tinted Panoramic Glass Panels */}
        <mesh position={[-1.2, 2.02, 0]} material={materials.glass}>
          <boxGeometry args={[0.04, 0.96, 7.35]} />
        </mesh>
        <mesh position={[1.2, 2.02, 0]} material={materials.glass}>
          <boxGeometry args={[0.04, 0.96, 7.35]} />
        </mesh>

        {/* Front Panoramic Windshield + Upper Header & JCTSL Route LED Display */}
        <mesh position={[0, 1.98, 3.88]} material={materials.glass}>
          <boxGeometry args={[2.28, 1.05, 0.05]} />
        </mesh>
        <mesh position={[0, 2.68, 0]} material={materials.bodyWhite} castShadow receiveShadow>
          <boxGeometry args={[2.48, 0.34, 7.82]} />
        </mesh>
        <mesh position={[0, 2.7, 3.92]} material={materials.destBoardMat}>
          <planeGeometry args={[1.65, 0.34]} />
        </mesh>
        {/* Left & Right Side Route LEDs */}
        <mesh position={[1.25, 2.68, 2.1]} rotation={[0, Math.PI / 2, 0]} material={materials.destBoardMat}>
          <planeGeometry args={[1.35, 0.28]} />
        </mesh>

        {/* Roof AC Pod + Solar Vent Hatches */}
        <mesh position={[0, 2.98, -0.3]} material={materials.roofAc} castShadow>
          <boxGeometry args={[1.62, 0.28, 3.45]} />
        </mesh>
        <mesh position={[0, 2.94, 2.25]} material={materials.chassisDark}>
          <boxGeometry args={[0.92, 0.14, 0.92]} />
        </mesh>

        {/* Driver Dashboard, Steering Wheel & Souvenir Ornaments (Indian RHD Cab) */}
        <mesh position={[0, 1.28, 3.42]} material={materials.chassisDark}>
          <boxGeometry args={[2.16, 0.42, 0.48]} />
        </mesh>
        <group position={[0.62, 1.44, 3.08]} rotation={[0.62, 0, 0]}>
          <group ref={steeringWheelRef}>
            <mesh material={materials.tyre}>
              <torusGeometry args={[0.24, 0.025, 8, 18]} />
            </mesh>
            <mesh material={materials.rim}>
              <boxGeometry args={[0.44, 0.038, 0.02]} />
            </mesh>
          </group>
        </group>
        <mesh ref={ornPotteryRef} position={[-0.25, 1.54, 3.5]} visible={false}>
          <cylinderGeometry args={[0.04, 0.03, 0.1, 10]} />
          <meshStandardMaterial color="#0284c7" roughness={0.35} />
        </mesh>
        <mesh ref={ornKalashRef} position={[0.18, 1.54, 3.5]} visible={false}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshStandardMaterial color="#eab308" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh ref={ornMarigoldRef} position={[0.62, 2.32, 3.48]} visible={false}>
          <torusGeometry args={[0.08, 0.022, 6, 12]} />
          <meshStandardMaterial color="#f97316" roughness={0.75} />
        </mesh>

        {/* Front Headlights, Bumper, Side Mirrors & Projected Beams */}
        <mesh position={[0, 0.6, 3.92]} material={materials.chassisDark}>
          <boxGeometry args={[2.46, 0.24, 0.16]} />
        </mesh>
        {[-0.88, 0.88].map((hx, i) => (
          <group key={i} position={[hx, 0.88, 3.92]}>
            <mesh material={materials.headlight}>
              <boxGeometry args={[0.28, 0.14, 0.04]} />
            </mesh>
            <mesh
              ref={i === 0 ? beamLeftRef : beamRightRef}
              position={[0, -0.35, 3.4]}
              rotation={[-Math.PI / 2 + 0.12, 0, 0]}
              visible={false}
            >
              <coneGeometry args={[1.4, 6.8, 14, 1, true]} />
              <meshBasicMaterial
                color="#fef3c7"
                transparent
                opacity={0.14}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
        {[-1.36, 1.36].map((mx, i) => (
          <mesh key={i} position={[mx, 2.15, 3.85]} material={materials.chassisDark} castShadow>
            <boxGeometry args={[0.12, 0.34, 0.18]} />
          </mesh>
        ))}

        {/* Rear Engine Vent, Number Plate & Brake Lights */}
        <mesh position={[0, 1.98, -3.91]} material={materials.glass}>
          <boxGeometry args={[2.1, 0.85, 0.05]} />
        </mesh>
        {[-0.95, 0.95].map((bx, i) => (
          <mesh key={i} position={[bx, 0.96, -3.92]} material={materials.brakeLight}>
            <boxGeometry args={[0.22, 0.42, 0.04]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
