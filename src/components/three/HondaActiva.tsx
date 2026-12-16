import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSimState, TimeOfDay } from '../../types/game';

interface HondaActivaProps {
  simRef: MutableRefObject<MutableSimState>;
  timeOfDay: TimeOfDay;
}

export function HondaActiva({ simRef, timeOfDay }: HondaActivaProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyLeanRef = useRef<THREE.Group>(null);
  const steerRef = useRef<THREE.Group>(null);
  const frontWheelRef = useRef<THREE.Group>(null);
  const rearWheelRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const ornPotteryRef = useRef<THREE.Mesh>(null);
  const ornKalashRef = useRef<THREE.Mesh>(null);
  const ornMarigoldRef = useRef<THREE.Mesh>(null);

  const materials = useMemo(() => {
    // Confirmed Preference: Pearl Amazing White clearcoat finish
    const pearlWhite = new THREE.MeshPhysicalMaterial({
      color: '#f5f6f7',
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const matteBlack = new THREE.MeshStandardMaterial({
      color: '#1e2024',
      roughness: 0.82,
      metalness: 0.08,
    });
    const seatLeather = new THREE.MeshStandardMaterial({
      color: '#232327',
      roughness: 0.72,
      metalness: 0.04,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: '#e6eaef',
      roughness: 0.15,
      metalness: 0.94,
    });
    const alloy = new THREE.MeshStandardMaterial({
      color: '#9aa2ab',
      roughness: 0.34,
      metalness: 0.82,
    });
    const tyre = new THREE.MeshStandardMaterial({
      color: '#16181b',
      roughness: 0.9,
      metalness: 0.02,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: new THREE.Color('#fff5d6'),
      emissiveIntensity: 0.8,
      roughness: 0.1,
    });
    const taillight = new THREE.MeshStandardMaterial({
      color: '#c91818',
      emissive: new THREE.Color('#ff2211'),
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    const indicator = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: new THREE.Color('#ff8800'),
      emissiveIntensity: 0.25,
      roughness: 0.25,
    });
    const visor = new THREE.MeshStandardMaterial({
      color: '#18222d',
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
    });

    return {
      pearlWhite,
      matteBlack,
      seatLeather,
      chrome,
      alloy,
      tyre,
      headlight,
      taillight,
      indicator,
      visor,
    };
  }, []);

  // Sculpted front apron & rear fairing shapes
  const { apronGeo, rearSideGeo, contactTex } = useMemo(() => {
    const aShape = new THREE.Shape();
    aShape.moveTo(-0.22, 0.22);
    aShape.lineTo(0.22, 0.22);
    aShape.quadraticCurveTo(0.26, 0.56, 0.2, 0.84);
    aShape.lineTo(-0.2, 0.84);
    aShape.quadraticCurveTo(-0.26, 0.56, -0.22, 0.22);
    const aGeo = new THREE.ExtrudeGeometry(aShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    aGeo.translate(0, 0, -0.08);

    const rShape = new THREE.Shape();
    rShape.moveTo(-0.34, 0.26);
    rShape.lineTo(0.55, 0.34);
    rShape.quadraticCurveTo(0.66, 0.58, 0.44, 0.72);
    rShape.lineTo(-0.28, 0.68);
    rShape.quadraticCurveTo(-0.42, 0.46, -0.34, 0.26);
    const rGeo = new THREE.ExtrudeGeometry(rShape, {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    rGeo.rotateY(Math.PI / 2);
    rGeo.translate(-0.19, 0, 0.05);

    // Radial contact shadow texture
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0,0,0,0.52)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const cTex = new THREE.CanvasTexture(c);

    return { apronGeo: aGeo, rearSideGeo: rGeo, contactTex: cTex };
  }, []);

  useEffect(() => {
    materials.headlight.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.2 : timeOfDay === 'sunset' ? 1.8 : 0.7;
  }, [timeOfDay, materials.headlight]);

  useEffect(() => {
    return () => {
      apronGeo.dispose();
      rearSideGeo.dispose();
      contactTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [apronGeo, rearSideGeo, contactTex, materials]);

  useFrame(() => {
    const sim = simRef.current;
    if (!rootRef.current) return;

    rootRef.current.position.set(sim.activaX, sim.activaY, sim.activaZ);
    rootRef.current.rotation.y = sim.activaYaw;

    if (bodyLeanRef.current) {
      bodyLeanRef.current.rotation.order = 'YXZ';
      bodyLeanRef.current.rotation.x = sim.activaPitch;
      bodyLeanRef.current.rotation.z = sim.activaLean;
    }
    if (steerRef.current) {
      steerRef.current.rotation.y = sim.activaSteer;
    }
    if (frontWheelRef.current) {
      frontWheelRef.current.rotation.x = sim.activaWheelSpin;
    }
    if (rearWheelRef.current) {
      rearWheelRef.current.rotation.x = sim.activaWheelSpin;
    }

    const headGlow = sim.headlightsOn ? (timeOfDay === 'twilight' ? 4.0 : 2.8) : 0.35;
    materials.headlight.emissiveIntensity = headGlow;
    if (beamRef.current) {
      beamRef.current.visible = sim.headlightsOn && sim.activeVehicle === 'activa';
    }
    materials.taillight.emissiveIntensity = sim.activaBraking ? 3.5 : sim.headlightsOn ? 1.25 : 0.55;

    if (ornPotteryRef.current) ornPotteryRef.current.visible = sim.unlockedOrnaments.includes('blue_pottery');
    if (ornKalashRef.current) ornKalashRef.current.visible = sim.unlockedOrnaments.includes('brass_kalash');
    if (ornMarigoldRef.current) ornMarigoldRef.current.visible = sim.unlockedOrnaments.includes('marigold_charm');
  });

  // Note: Local +Z is forward for the scooter so yaw=0 faces +Z, yaw=PI faces -Z
  return (
    <group ref={rootRef}>
      {/* Grounded radial contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} renderOrder={1}>
        <planeGeometry args={[1.15, 2.25]} />
        <meshBasicMaterial map={contactTex} transparent depthWrite={false} />
      </mesh>

      <group ref={bodyLeanRef}>
        {/* --- REAR WHEEL & ENGINE SWINGARM --- */}
        <group ref={rearWheelRef} position={[0, 0.23, -0.58]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre} castShadow>
            <cylinderGeometry args={[0.23, 0.23, 0.11, 20]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.alloy}>
            <cylinderGeometry args={[0.145, 0.145, 0.118, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
            <cylinderGeometry args={[0.045, 0.045, 0.13, 12]} />
          </mesh>
        </group>

        {/* Rear suspension & CVT housing */}
        <mesh position={[-0.12, 0.28, -0.45]} rotation={[0.35, 0, 0]} material={materials.alloy}>
          <boxGeometry args={[0.1, 0.16, 0.44]} />
        </mesh>

        {/* Exhaust Muffler + Chrome Heat Shield (Right side) */}
        <group position={[0.18, 0.26, -0.52]} rotation={[0.12, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.matteBlack} castShadow>
            <cylinderGeometry args={[0.055, 0.062, 0.56, 12]} />
          </mesh>
          <mesh position={[0.035, 0.01, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={materials.chrome}>
            <cylinderGeometry args={[0.048, 0.048, 0.36, 10, 1, false, -0.8, 1.8]} />
          </mesh>
        </group>

        {/* --- FLOORBOARD & UNDERBODY --- */}
        <mesh position={[0, 0.22, 0.06]} material={materials.matteBlack} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.08, 0.68]} />
        </mesh>
        {/* Side pearl-white skirt trim */}
        <mesh position={[0, 0.18, 0.06]} material={materials.pearlWhite} castShadow>
          <boxGeometry args={[0.44, 0.06, 0.62]} />
        </mesh>

        {/* --- REAR SCULPTED BODY SHELL (PEARL AMAZING WHITE) --- */}
        <mesh position={[0, 0.04, -0.35]} geometry={rearSideGeo} material={materials.pearlWhite} castShadow receiveShadow />

        {/* Contoured Charcoal Seat */}
        <mesh position={[0, 0.73, -0.35]} material={materials.seatLeather} castShadow>
          <boxGeometry args={[0.31, 0.11, 0.72]} />
        </mesh>
        <mesh position={[0, 0.76, -0.55]} material={materials.seatLeather} castShadow>
          <boxGeometry args={[0.29, 0.08, 0.32]} />
        </mesh>

        {/* Silver Pillion Grab Rail */}
        <mesh position={[0, 0.78, -0.78]} material={materials.alloy} castShadow>
          <boxGeometry args={[0.28, 0.045, 0.14]} />
        </mesh>
        <mesh position={[-0.13, 0.76, -0.7]} material={materials.alloy}>
          <boxGeometry args={[0.04, 0.045, 0.18]} />
        </mesh>
        <mesh position={[0.13, 0.76, -0.7]} material={materials.alloy}>
          <boxGeometry args={[0.04, 0.045, 0.18]} />
        </mesh>

        {/* Rear Tail Lamp, Indicators & Fender */}
        <mesh position={[0, 0.62, -0.86]} material={materials.taillight}>
          <boxGeometry args={[0.14, 0.09, 0.06]} />
        </mesh>
        <mesh position={[-0.11, 0.62, -0.85]} material={materials.indicator}>
          <boxGeometry args={[0.055, 0.075, 0.05]} />
        </mesh>
        <mesh position={[0.11, 0.62, -0.85]} material={materials.indicator}>
          <boxGeometry args={[0.055, 0.075, 0.05]} />
        </mesh>
        {/* Rear Mudguard + RJ 14 Plate */}
        <mesh position={[0, 0.42, -0.82]} rotation={[0.35, 0, 0]} material={materials.matteBlack}>
          <boxGeometry args={[0.18, 0.28, 0.04]} />
        </mesh>
        <mesh position={[0, 0.44, -0.86]} rotation={[0.35, 0, 0]} material={materials.pearlWhite}>
          <boxGeometry args={[0.16, 0.09, 0.015]} />
        </mesh>

        {/* --- FRONT APRON & INNER LEG SHIELD --- */}
        <group position={[0, 0, 0.5]} rotation={[-0.18, 0, 0]}>
          <mesh geometry={apronGeo} material={materials.pearlWhite} castShadow receiveShadow />
          {/* Inner matte black leg-shield panel */}
          <mesh position={[0, 0.54, -0.1]} material={materials.matteBlack}>
            <boxGeometry args={[0.38, 0.58, 0.05]} />
          </mesh>
          {/* Chrome V-Garnish on front apron */}
          <mesh position={[-0.07, 0.64, 0.115]} rotation={[0, 0, -0.35]} material={materials.chrome}>
            <boxGeometry args={[0.03, 0.22, 0.02]} />
          </mesh>
          <mesh position={[0.07, 0.64, 0.115]} rotation={[0, 0, 0.35]} material={materials.chrome}>
            <boxGeometry args={[0.03, 0.22, 0.02]} />
          </mesh>
          {/* Front amber indicators */}
          <mesh position={[-0.17, 0.68, 0.11]} material={materials.indicator}>
            <boxGeometry args={[0.055, 0.09, 0.03]} />
          </mesh>
          <mesh position={[0.17, 0.68, 0.11]} material={materials.indicator}>
            <boxGeometry args={[0.055, 0.09, 0.03]} />
          </mesh>
        </group>

        {/* --- STEERING COLUMN, FRONT WHEEL, HANDLEBAR & MIRRORS --- */}
        <group ref={steerRef} position={[0, 0, 0.58]}>
          {/* Front Wheel */}
          <group ref={frontWheelRef} position={[0, 0.23, 0.04]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre} castShadow>
              <cylinderGeometry args={[0.23, 0.23, 0.1, 20]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.alloy}>
              <cylinderGeometry args={[0.145, 0.145, 0.108, 16]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
              <cylinderGeometry args={[0.042, 0.042, 0.12, 12]} />
            </mesh>
          </group>

          {/* Front White Mudguard */}
          <mesh position={[0, 0.43, 0.04]} rotation={[0.15, 0, 0]} material={materials.pearlWhite} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 0.14, 14, 1, false, -0.7, 1.5]} />
          </mesh>

          {/* Telescopic Fork Legs */}
          <mesh position={[-0.1, 0.42, 0.0]} rotation={[-0.16, 0, 0]} material={materials.alloy}>
            <cylinderGeometry args={[0.024, 0.024, 0.48, 8]} />
          </mesh>
          <mesh position={[0.1, 0.42, 0.0]} rotation={[-0.16, 0, 0]} material={materials.alloy}>
            <cylinderGeometry args={[0.024, 0.024, 0.48, 8]} />
          </mesh>

          {/* Handlebar Cowl + Headlight + Windscreen */}
          <group position={[0, 0.98, -0.06]}>
            <mesh material={materials.pearlWhite} castShadow>
              <boxGeometry args={[0.34, 0.15, 0.22]} />
            </mesh>
            {/* LED Headlight + Projected Ground Light Cone */}
            <mesh position={[0, 0.0, 0.115]} material={materials.headlight}>
              <boxGeometry args={[0.2, 0.1, 0.03]} />
            </mesh>
            <mesh
              ref={beamRef}
              position={[0, -0.45, 2.9]}
              rotation={[-Math.PI / 2 + 0.16, 0, 0]}
              visible={false}
            >
              <coneGeometry args={[1.4, 5.4, 14, 1, true]} />
              <meshBasicMaterial
                color="#fff6d4"
                transparent
                opacity={0.14}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Clear Tinted Visor */}
            <mesh position={[0, 0.13, 0.06]} rotation={[-0.45, 0, 0]} material={materials.visor}>
              <boxGeometry args={[0.28, 0.16, 0.02]} />
            </mesh>
            {/* Purchased Heritage Dashboard/Handlebar Ornaments */}
            <mesh ref={ornPotteryRef} position={[-0.08, 0.1, -0.05]} visible={false}>
              <cylinderGeometry args={[0.022, 0.016, 0.055, 8]} />
              <meshStandardMaterial color="#0284c7" roughness={0.35} />
            </mesh>
            <mesh ref={ornKalashRef} position={[0.08, 0.1, -0.05]} visible={false}>
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh ref={ornMarigoldRef} position={[0, -0.09, -0.08]} visible={false}>
              <torusGeometry args={[0.055, 0.016, 6, 12]} />
              <meshStandardMaterial color="#f97316" roughness={0.75} />
            </mesh>

            {/* Left & Right Handlebar Grips */}
            <mesh position={[-0.27, -0.01, -0.02]} rotation={[0, 0, Math.PI / 2]} material={materials.matteBlack}>
              <cylinderGeometry args={[0.024, 0.024, 0.22, 10]} />
            </mesh>
            <mesh position={[0.27, -0.01, -0.02]} rotation={[0, 0, Math.PI / 2]} material={materials.matteBlack}>
              <cylinderGeometry args={[0.024, 0.024, 0.22, 10]} />
            </mesh>

            {/* Twin Rear-View Mirrors */}
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.22, 0.09, 0.0]}>
                <mesh position={[side * 0.03, 0.07, 0]} rotation={[0, 0, side * -0.35]} material={materials.chrome}>
                  <cylinderGeometry args={[0.009, 0.009, 0.16, 6]} />
                </mesh>
                <mesh position={[side * 0.07, 0.15, -0.01]} rotation={[0, side * -0.15, 0]} material={materials.matteBlack} castShadow>
                  <boxGeometry args={[0.11, 0.065, 0.028]} />
                </mesh>
                <mesh position={[side * 0.07, 0.15, -0.026]} rotation={[0, side * -0.15, 0]} material={materials.chrome}>
                  <planeGeometry args={[0.095, 0.052]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
