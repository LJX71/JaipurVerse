import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSimState, TimeOfDay } from '../../types/game';

interface SportsBikeProps {
  simRef: MutableRefObject<MutableSimState>;
  timeOfDay: TimeOfDay;
}

/**
 * Stealth Matte Black & Anodized Gold Sports Motorcycle (Single Unique Vehicle).
 */
export function SportsBike({ simRef, timeOfDay }: SportsBikeProps) {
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
    // Confirmed Livery: Stealth Matte Black & Anodized Gold
    const matteBlack = new THREE.MeshPhysicalMaterial({
      color: '#17191c',
      roughness: 0.42,
      metalness: 0.28,
      clearcoat: 0.15,
      clearcoatRoughness: 0.5,
    });
    const carbonDark = new THREE.MeshStandardMaterial({
      color: '#23262b',
      roughness: 0.52,
      metalness: 0.32,
    });
    const goldAnodized = new THREE.MeshStandardMaterial({
      color: '#dfb24a',
      roughness: 0.24,
      metalness: 0.88,
    });
    const chromeSteel = new THREE.MeshStandardMaterial({
      color: '#d8dde3',
      roughness: 0.18,
      metalness: 0.92,
    });
    const tyre = new THREE.MeshStandardMaterial({
      color: '#131417',
      roughness: 0.92,
      metalness: 0.02,
    });
    const seat = new THREE.MeshStandardMaterial({
      color: '#1a1b1f',
      roughness: 0.78,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: new THREE.Color('#e0f2fe'),
      emissiveIntensity: 1.1,
      roughness: 0.1,
    });
    const taillight = new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      emissive: new THREE.Color('#ff1e1e'),
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const indicator = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: new THREE.Color('#ff9800'),
      emissiveIntensity: 0.3,
    });
    const windscreen = new THREE.MeshStandardMaterial({
      color: '#0e151f',
      roughness: 0.1,
      metalness: 0.15,
      transparent: true,
      opacity: 0.75,
    });
    return {
      matteBlack,
      carbonDark,
      goldAnodized,
      chromeSteel,
      tyre,
      seat,
      headlight,
      taillight,
      indicator,
      windscreen,
    };
  }, []);

  const { tankGeo, fairingGeo, tailGeo, contactTex } = useMemo(() => {
    // Sculpted muscular fuel tank profile
    const tShape = new THREE.Shape();
    tShape.moveTo(-0.32, 0.0);
    tShape.lineTo(0.28, 0.02);
    tShape.quadraticCurveTo(0.35, 0.22, 0.14, 0.3);
    tShape.quadraticCurveTo(-0.1, 0.34, -0.32, 0.14);
    tShape.closePath();
    const tGeo = new THREE.ExtrudeGeometry(tShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    tGeo.rotateY(Math.PI / 2);
    tGeo.translate(-0.14, 0, 0);

    // Aggressive side fairing profile
    const fShape = new THREE.Shape();
    fShape.moveTo(-0.28, 0.0);
    fShape.lineTo(0.45, 0.06);
    fShape.lineTo(0.58, 0.42);
    fShape.lineTo(0.2, 0.56);
    fShape.lineTo(-0.24, 0.32);
    fShape.closePath();
    const fGeo = new THREE.ExtrudeGeometry(fShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    fGeo.rotateY(Math.PI / 2);
    fGeo.translate(-0.17, 0, 0);

    // Sharp upswept tail section
    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.lineTo(-0.55, 0.2);
    tailShape.lineTo(-0.5, 0.32);
    tailShape.lineTo(0.05, 0.14);
    tailShape.closePath();
    const tlGeo = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    tlGeo.rotateY(Math.PI / 2);
    tlGeo.translate(-0.12, 0, 0);

    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0,0,0,0.58)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const cTex = new THREE.CanvasTexture(c);

    return { tankGeo: tGeo, fairingGeo: fGeo, tailGeo: tlGeo, contactTex: cTex };
  }, []);

  useEffect(() => {
    materials.headlight.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.5 : timeOfDay === 'sunset' ? 2.0 : 0.9;
  }, [timeOfDay, materials.headlight]);

  useEffect(() => {
    return () => {
      tankGeo.dispose();
      fairingGeo.dispose();
      tailGeo.dispose();
      contactTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [tankGeo, fairingGeo, tailGeo, contactTex, materials]);

  useFrame(() => {
    const sim = simRef.current;
    if (!rootRef.current) return;

    rootRef.current.position.set(sim.bikeX, sim.bikeY, sim.bikeZ);
    rootRef.current.rotation.y = sim.bikeYaw;

    if (bodyLeanRef.current) {
      bodyLeanRef.current.rotation.order = 'YXZ';
      bodyLeanRef.current.rotation.x = sim.bikePitch;
      bodyLeanRef.current.rotation.z = sim.bikeLean;
    }
    if (steerRef.current) steerRef.current.rotation.y = sim.bikeSteer;
    if (frontWheelRef.current) frontWheelRef.current.rotation.x = sim.bikeWheelSpin;
    if (rearWheelRef.current) rearWheelRef.current.rotation.x = sim.bikeWheelSpin;

    materials.headlight.emissiveIntensity = sim.headlightsOn ? (timeOfDay === 'twilight' ? 4.2 : 3.0) : 0.4;
    if (beamRef.current) {
      beamRef.current.visible = sim.headlightsOn && sim.activeVehicle === 'sportbike';
    }
    materials.taillight.emissiveIntensity = sim.bikeBraking ? 3.8 : sim.headlightsOn ? 1.4 : 0.7;

    if (ornPotteryRef.current) ornPotteryRef.current.visible = sim.unlockedOrnaments.includes('blue_pottery');
    if (ornKalashRef.current) ornKalashRef.current.visible = sim.unlockedOrnaments.includes('brass_kalash');
    if (ornMarigoldRef.current) ornMarigoldRef.current.visible = sim.unlockedOrnaments.includes('marigold_charm');
  });

  return (
    <group ref={rootRef}>
      {/* Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} renderOrder={1}>
        <planeGeometry args={[1.15, 2.5]} />
        <meshBasicMaterial map={contactTex} transparent depthWrite={false} />
      </mesh>

      <group ref={bodyLeanRef}>
        {/* --- REAR RADIAL WHEEL + DISC BRAKE + SWINGARM --- */}
        <group ref={rearWheelRef} position={[0, 0.27, -0.7]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre} castShadow>
            <cylinderGeometry args={[0.27, 0.27, 0.16, 22]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.goldAnodized}>
            <torusGeometry args={[0.175, 0.012, 8, 22]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.carbonDark}>
            <cylinderGeometry args={[0.16, 0.16, 0.165, 16]} />
          </mesh>
          <mesh position={[-0.085, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.chromeSteel}>
            <cylinderGeometry args={[0.11, 0.11, 0.015, 16]} />
          </mesh>
        </group>

        {/* Swingarm + Gold Monoshock */}
        <mesh position={[0, 0.3, -0.45]} material={materials.carbonDark} castShadow>
          <boxGeometry args={[0.24, 0.07, 0.56]} />
        </mesh>
        <mesh position={[0, 0.45, -0.3]} rotation={[0.5, 0, 0]} material={materials.goldAnodized}>
          <cylinderGeometry args={[0.032, 0.032, 0.26, 10]} />
        </mesh>

        {/* Engine Block + Gold Clutch Cover */}
        <mesh position={[0, 0.39, 0.02]} material={materials.carbonDark} castShadow>
          <boxGeometry args={[0.3, 0.34, 0.42]} />
        </mesh>
        <mesh position={[0.16, 0.35, 0.0]} rotation={[0, 0, Math.PI / 2]} material={materials.goldAnodized}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 14]} />
        </mesh>

        {/* Exposed Gold Trellis Frame Bars */}
        {[-0.14, 0.14].map((fx, i) => (
          <mesh key={i} position={[fx, 0.64, -0.05]} rotation={[0.38, 0, 0]} material={materials.goldAnodized}>
            <cylinderGeometry args={[0.018, 0.018, 0.65, 8]} />
          </mesh>
        ))}

        {/* Upswept Exhaust Pipe & Carbon/Gold Muffler */}
        <group position={[0.19, 0.38, -0.46]} rotation={[0.38, 0.08, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.matteBlack} castShadow>
            <cylinderGeometry args={[0.055, 0.045, 0.55, 12]} />
          </mesh>
          <mesh position={[0, 0, -0.28]} rotation={[Math.PI / 2, 0, 0]} material={materials.goldAnodized}>
            <cylinderGeometry args={[0.058, 0.058, 0.07, 12]} />
          </mesh>
        </group>

        {/* Aggressive Side Fairings & Belly Pan */}
        <mesh position={[0, 0.3, 0.15]} geometry={fairingGeo} material={materials.matteBlack} castShadow />
        {/* Gold Side Fairing Accent Winglet */}
        <mesh position={[-0.19, 0.66, 0.36]} rotation={[0.25, 0, 0]} material={materials.goldAnodized}>
          <boxGeometry args={[0.025, 0.045, 0.44]} />
        </mesh>
        <mesh position={[0.19, 0.66, 0.36]} rotation={[0.25, 0, 0]} material={materials.goldAnodized}>
          <boxGeometry args={[0.025, 0.045, 0.44]} />
        </mesh>

        {/* Sculpted Fuel Tank */}
        <mesh position={[0, 0.72, 0.16]} geometry={tankGeo} material={materials.matteBlack} castShadow />
        <mesh position={[0, 1.04, 0.22]} material={materials.goldAnodized}>
          <boxGeometry args={[0.06, 0.018, 0.32]} />
        </mesh>

        {/* Split Rider & Pillion Seat + Upswept Tail */}
        <mesh position={[0, 0.76, -0.26]} rotation={[0.08, 0, 0]} material={materials.seat} castShadow>
          <boxGeometry args={[0.27, 0.08, 0.38]} />
        </mesh>
        <mesh position={[0, 0.74, -0.35]} geometry={tailGeo} material={materials.matteBlack} castShadow />
        <mesh position={[0, 0.88, -0.62]} rotation={[0.24, 0, 0]} material={materials.seat} castShadow>
          <boxGeometry args={[0.21, 0.07, 0.28]} />
        </mesh>

        {/* Tail Lamp + Rear Fender */}
        <mesh position={[0, 0.92, -0.88]} material={materials.taillight}>
          <boxGeometry args={[0.18, 0.045, 0.05]} />
        </mesh>
        <mesh position={[0, 0.76, -0.84]} rotation={[0.55, 0, 0]} material={materials.carbonDark}>
          <boxGeometry args={[0.05, 0.34, 0.03]} />
        </mesh>

        {/* --- FRONT STEERING: USD GOLD FORKS, WHEEL, TWIN HEADLIGHTS & CLIP-ONS --- */}
        <group ref={steerRef} position={[0, 0, 0.68]}>
          {/* Front Radial Wheel */}
          <group ref={frontWheelRef} position={[0, 0.27, 0.05]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre} castShadow>
              <cylinderGeometry args={[0.27, 0.27, 0.125, 22]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.goldAnodized}>
              <torusGeometry args={[0.175, 0.012, 8, 22]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.carbonDark}>
              <cylinderGeometry args={[0.16, 0.16, 0.13, 16]} />
            </mesh>
            <mesh position={[0.068, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.chromeSteel}>
              <cylinderGeometry args={[0.125, 0.125, 0.014, 16]} />
            </mesh>
          </group>

          {/* Front Mudguard */}
          <mesh position={[0, 0.48, 0.05]} rotation={[0.25, 0, 0]} material={materials.matteBlack} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.15, 14, 1, false, -0.65, 1.4]} />
          </mesh>

          {/* Anodized Gold USD Front Forks */}
          {[-0.1, 0.1].map((fx, i) => (
            <group key={i} position={[fx, 0.56, -0.02]} rotation={[-0.36, 0, 0]}>
              <mesh position={[0, 0.12, 0]} material={materials.goldAnodized} castShadow>
                <cylinderGeometry args={[0.027, 0.027, 0.42, 10]} />
              </mesh>
              <mesh position={[0, -0.18, 0]} material={materials.chromeSteel}>
                <cylinderGeometry args={[0.02, 0.02, 0.34, 10]} />
              </mesh>
            </group>
          ))}

          {/* Front Cowl + Twin Angular LED Headlights + Smoked Windscreen */}
          <group position={[0, 0.88, 0.06]}>
            <mesh material={materials.matteBlack} castShadow>
              <boxGeometry args={[0.34, 0.2, 0.28]} />
            </mesh>
            {/* Twin LED eyes + Ground Beam */}
            <mesh position={[-0.085, 0.01, 0.145]} rotation={[0, 0, 0.16]} material={materials.headlight}>
              <boxGeometry args={[0.11, 0.045, 0.02]} />
            </mesh>
            <mesh position={[0.085, 0.01, 0.145]} rotation={[0, 0, -0.16]} material={materials.headlight}>
              <boxGeometry args={[0.11, 0.045, 0.02]} />
            </mesh>
            <mesh
              ref={beamRef}
              position={[0, -0.38, 3.1]}
              rotation={[-Math.PI / 2 + 0.14, 0, 0]}
              visible={false}
            >
              <coneGeometry args={[1.55, 5.8, 14, 1, true]} />
              <meshBasicMaterial
                color="#e0f2fe"
                transparent
                opacity={0.15}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Front indicators */}
            <mesh position={[-0.18, 0.02, 0.06]} material={materials.indicator}>
              <boxGeometry args={[0.05, 0.03, 0.04]} />
            </mesh>
            <mesh position={[0.18, 0.02, 0.06]} material={materials.indicator}>
              <boxGeometry args={[0.05, 0.03, 0.04]} />
            </mesh>
            {/* Smoked Aero Windscreen */}
            <mesh position={[0, 0.19, 0.06]} rotation={[-0.65, 0, 0]} material={materials.windscreen}>
              <boxGeometry args={[0.28, 0.24, 0.02]} />
            </mesh>
            {/* Purchased Heritage Handlebar Ornaments */}
            <mesh ref={ornPotteryRef} position={[-0.07, 0.12, -0.06]} visible={false}>
              <cylinderGeometry args={[0.02, 0.015, 0.05, 8]} />
              <meshStandardMaterial color="#0284c7" roughness={0.35} />
            </mesh>
            <mesh ref={ornKalashRef} position={[0.07, 0.12, -0.06]} visible={false}>
              <sphereGeometry args={[0.024, 8, 8]} />
              <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh ref={ornMarigoldRef} position={[0, -0.06, -0.09]} visible={false}>
              <torusGeometry args={[0.05, 0.014, 6, 12]} />
              <meshStandardMaterial color="#f97316" roughness={0.75} />
            </mesh>

            {/* Clip-on Handlebars & Stealth Mirrors */}
            <mesh position={[-0.24, 0.06, -0.1]} rotation={[0, 0.2, Math.PI / 2 - 0.15]} material={materials.matteBlack}>
              <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
            </mesh>
            <mesh position={[0.24, 0.06, -0.1]} rotation={[0, -0.2, -Math.PI / 2 + 0.15]} material={materials.matteBlack}>
              <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
            </mesh>
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.22, 0.16, 0.04]}>
                <mesh position={[side * 0.05, 0.06, -0.02]} rotation={[0.2, 0, side * -0.55]} material={materials.matteBlack}>
                  <cylinderGeometry args={[0.01, 0.01, 0.16, 6]} />
                </mesh>
                <mesh position={[side * 0.1, 0.12, -0.04]} material={materials.matteBlack}>
                  <boxGeometry args={[0.11, 0.055, 0.025]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
