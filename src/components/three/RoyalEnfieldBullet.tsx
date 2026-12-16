import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSimState, TimeOfDay } from '../../types/game';

interface RoyalEnfieldBulletProps {
  simRef: MutableRefObject<MutableSimState>;
  timeOfDay: TimeOfDay;
}

/**
 * Iconic Royal Enfield Bullet 350 Thumper Cruiser (Jet Black & Hand-Brushed Chrome).
 * Features teardrop fuel tank with golden pinstripe, spoked chrome rims, twin halogen casquette,
 * long pea-shooter exhaust muffler, spring saddle, lean/steer physics & unlocked Jaipur ornaments.
 */
export function RoyalEnfieldBullet({ simRef, timeOfDay }: RoyalEnfieldBulletProps) {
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
    const blackGloss = new THREE.MeshPhysicalMaterial({
      color: '#111316',
      roughness: 0.16,
      metalness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: '#eef2f6',
      roughness: 0.12,
      metalness: 0.96,
    });
    const brushedAlloy = new THREE.MeshStandardMaterial({
      color: '#aeb6bf',
      roughness: 0.34,
      metalness: 0.82,
    });
    const goldPin = new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.28,
      metalness: 0.85,
    });
    const tyre = new THREE.MeshStandardMaterial({
      color: '#151619',
      roughness: 0.92,
    });
    const saddleLeather = new THREE.MeshStandardMaterial({
      color: '#4a2511',
      roughness: 0.72,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#fffbeb',
      emissive: new THREE.Color('#fde68a'),
      emissiveIntensity: 1.0,
      roughness: 0.1,
    });
    const taillight = new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      emissive: new THREE.Color('#ff1e1e'),
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });
    const indicator = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: new THREE.Color('#ff9800'),
      emissiveIntensity: 0.3,
    });
    return {
      blackGloss,
      chrome,
      brushedAlloy,
      goldPin,
      tyre,
      saddleLeather,
      headlight,
      taillight,
      indicator,
    };
  }, []);

  const { tankGeo, contactTex } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.3, 0.02);
    shape.lineTo(0.28, 0.04);
    shape.quadraticCurveTo(0.32, 0.22, 0.08, 0.27);
    shape.quadraticCurveTo(-0.18, 0.29, -0.3, 0.11);
    shape.closePath();
    const tGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    tGeo.rotateY(Math.PI / 2);
    tGeo.translate(-0.13, 0, 0);

    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(0,0,0,0.56)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const cTex = new THREE.CanvasTexture(c);
    return { tankGeo: tGeo, contactTex: cTex };
  }, []);

  useEffect(() => {
    materials.headlight.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.4 : timeOfDay === 'sunset' ? 1.9 : 0.85;
  }, [timeOfDay, materials.headlight]);

  useEffect(() => {
    return () => {
      tankGeo.dispose();
      contactTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [tankGeo, contactTex, materials]);

  useFrame(() => {
    const sim = simRef.current;
    if (!rootRef.current) return;

    rootRef.current.position.set(sim.bulletX, sim.bulletY, sim.bulletZ);
    rootRef.current.rotation.y = sim.bulletYaw;

    if (bodyLeanRef.current) {
      bodyLeanRef.current.rotation.order = 'YXZ';
      bodyLeanRef.current.rotation.x = sim.bulletPitch;
      bodyLeanRef.current.rotation.z = sim.bulletLean;
    }
    if (steerRef.current) steerRef.current.rotation.y = sim.bulletSteer;
    if (frontWheelRef.current) frontWheelRef.current.rotation.x = sim.bulletWheelSpin;
    if (rearWheelRef.current) rearWheelRef.current.rotation.x = sim.bulletWheelSpin;

    materials.headlight.emissiveIntensity = sim.headlightsOn
      ? timeOfDay === 'twilight'
        ? 4.0
        : 2.9
      : 0.45;
    if (beamRef.current) {
      beamRef.current.visible = sim.headlightsOn && sim.activeVehicle === 'bullet';
    }
    materials.taillight.emissiveIntensity = sim.bulletBraking
      ? 3.8
      : sim.headlightsOn
        ? 1.4
        : 0.7;

    if (ornPotteryRef.current) ornPotteryRef.current.visible = sim.unlockedOrnaments.includes('blue_pottery');
    if (ornKalashRef.current) ornKalashRef.current.visible = sim.unlockedOrnaments.includes('brass_kalash');
    if (ornMarigoldRef.current) ornMarigoldRef.current.visible = sim.unlockedOrnaments.includes('marigold_charm');
  });

  return (
    <group ref={rootRef}>
      {/* Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} renderOrder={1}>
        <planeGeometry args={[1.1, 2.48]} />
        <meshBasicMaterial map={contactTex} transparent depthWrite={false} />
      </mesh>

      <group ref={bodyLeanRef}>
        {/* --- REAR SPOKED CHROME WHEEL + TWIN SHOCKS --- */}
        <group ref={rearWheelRef} position={[0, 0.28, -0.68]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre} castShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.13, 22]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
            <torusGeometry args={[0.19, 0.016, 8, 22]} />
          </mesh>
          {[0, 1, 2, 3].map((sp) => (
            <mesh key={sp} rotation={[(sp * Math.PI) / 4, 0, 0]} material={materials.chrome}>
              <boxGeometry args={[0.04, 0.38, 0.015]} />
            </mesh>
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.brushedAlloy}>
            <cylinderGeometry args={[0.08, 0.08, 0.15, 14]} />
          </mesh>
        </group>

        {/* Heavy Air-Cooled Single-Cylinder Thumper Engine + Finned Head */}
        <mesh position={[0, 0.42, 0.04]} material={materials.brushedAlloy} castShadow>
          <boxGeometry args={[0.3, 0.36, 0.44]} />
        </mesh>
        <mesh position={[0, 0.56, 0.08]} material={materials.blackGloss}>
          <boxGeometry args={[0.26, 0.18, 0.26]} />
        </mesh>
        <mesh position={[0.16, 0.36, 0.02]} rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 16]} />
        </mesh>

        {/* Twin Chrome Rear Coil Shocks */}
        {[-0.14, 0.14].map((sx, i) => (
          <mesh key={i} position={[sx, 0.48, -0.58]} rotation={[0.32, 0, 0]} material={materials.chrome}>
            <cylinderGeometry args={[0.026, 0.026, 0.34, 8]} />
          </mesh>
        ))}

        {/* Iconic Long Chrome Pea-Shooter Exhaust Pipe */}
        <group position={[0.19, 0.26, -0.35]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.chrome} castShadow>
            <cylinderGeometry args={[0.048, 0.036, 0.92, 12]} />
          </mesh>
          <mesh position={[0, 0.06, 0.48]} rotation={[-0.45, 0, 0]} material={materials.chrome}>
            <cylinderGeometry args={[0.03, 0.03, 0.26, 10]} />
          </mesh>
        </group>

        {/* Side Toolboxes + Teardrop Black & Gold Tank */}
        <mesh position={[0, 0.58, -0.26]} material={materials.blackGloss} castShadow>
          <boxGeometry args={[0.32, 0.24, 0.32]} />
        </mesh>
        <mesh position={[0, 0.72, 0.18]} geometry={tankGeo} material={materials.blackGloss} castShadow />
        {[-0.175, 0.175].map((px, i) => (
          <mesh key={i} position={[px, 0.83, 0.2]} material={materials.goldPin}>
            <boxGeometry args={[0.014, 0.022, 0.44]} />
          </mesh>
        ))}

        {/* Deep Mudguard + Brown Leather Rider & Pillion Saddles */}
        <mesh position={[0, 0.48, -0.68]} rotation={[-0.12, 0, 0]} material={materials.blackGloss} castShadow>
          <cylinderGeometry args={[0.31, 0.31, 0.16, 14, 1, false, -0.8, 1.8]} />
        </mesh>
        <mesh position={[0, 0.76, -0.26]} material={materials.saddleLeather} castShadow>
          <boxGeometry args={[0.29, 0.09, 0.38]} />
        </mesh>
        <mesh position={[0, 0.8, -0.64]} rotation={[0.08, 0, 0]} material={materials.saddleLeather} castShadow>
          <boxGeometry args={[0.24, 0.08, 0.34]} />
        </mesh>
        {/* Chrome Pillion Grab Bar + Round Tail Light */}
        <mesh position={[0, 0.84, -0.84]} material={materials.chrome}>
          <boxGeometry args={[0.26, 0.03, 0.12]} />
        </mesh>
        <mesh position={[0, 0.7, -0.98]} rotation={[Math.PI / 2, 0, 0]} material={materials.taillight}>
          <cylinderGeometry args={[0.055, 0.055, 0.05, 14]} />
        </mesh>
        {[-0.14, 0.14].map((ix, i) => (
          <mesh key={i} position={[ix, 0.7, -0.96]} material={materials.indicator}>
            <sphereGeometry args={[0.032, 8, 8]} />
          </mesh>
        ))}

        {/* --- FRONT STEERING: TELESCOPIC FORKS, CHROME RIM, ROUND CASQUETTE HEADLAMP --- */}
        <group ref={steerRef} position={[0, 0, 0.7]}>
          <group ref={frontWheelRef} position={[0, 0.28, 0.04]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre} castShadow>
              <cylinderGeometry args={[0.28, 0.28, 0.11, 22]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
              <torusGeometry args={[0.19, 0.015, 8, 22]} />
            </mesh>
            {[0, 1, 2, 3].map((sp) => (
              <mesh key={sp} rotation={[(sp * Math.PI) / 4, 0, 0]} material={materials.chrome}>
                <boxGeometry args={[0.04, 0.38, 0.015]} />
              </mesh>
            ))}
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.brushedAlloy}>
              <cylinderGeometry args={[0.075, 0.075, 0.13, 14]} />
            </mesh>
          </group>

          {/* Front Steel Mudguard */}
          <mesh position={[0, 0.49, 0.04]} rotation={[0.15, 0, 0]} material={materials.blackGloss} castShadow>
            <cylinderGeometry args={[0.31, 0.31, 0.14, 14, 1, false, -0.7, 1.5]} />
          </mesh>

          {/* Twin Upright Chrome Telescopic Forks */}
          {[-0.1, 0.1].map((fx, i) => (
            <mesh key={i} position={[fx, 0.58, -0.02]} rotation={[-0.28, 0, 0]} material={materials.chrome} castShadow>
              <cylinderGeometry args={[0.026, 0.026, 0.68, 10]} />
            </mesh>
          ))}

          {/* Signature Bullet Casquette + Classic Round Halogen Headlamp + Ground Beam */}
          <group position={[0, 0.94, -0.02]}>
            <mesh material={materials.blackGloss} castShadow>
              <boxGeometry args={[0.24, 0.2, 0.22]} />
            </mesh>
            <mesh position={[0, 0.0, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={materials.headlight}>
              <cylinderGeometry args={[0.095, 0.095, 0.04, 18]} />
            </mesh>
            <mesh position={[0, 0.0, 0.115]} material={materials.chrome}>
              <torusGeometry args={[0.1, 0.016, 8, 18]} />
            </mesh>
            {/* Tiger-Eye Pilot Lamps */}
            {[-0.08, 0.08].map((px, i) => (
              <mesh key={i} position={[px, 0.08, 0.11]} material={materials.indicator}>
                <sphereGeometry args={[0.022, 8, 8]} />
              </mesh>
            ))}
            <mesh
              ref={beamRef}
              position={[0, -0.44, 3.0]}
              rotation={[-Math.PI / 2 + 0.15, 0, 0]}
              visible={false}
            >
              <coneGeometry args={[1.45, 5.6, 14, 1, true]} />
              <meshBasicMaterial
                color="#fef3c7"
                transparent
                opacity={0.14}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Unlocked Jaipur Ornaments */}
            <mesh ref={ornPotteryRef} position={[-0.07, 0.13, -0.04]} visible={false}>
              <cylinderGeometry args={[0.02, 0.015, 0.05, 8]} />
              <meshStandardMaterial color="#0284c7" roughness={0.35} />
            </mesh>
            <mesh ref={ornKalashRef} position={[0.07, 0.13, -0.04]} visible={false}>
              <sphereGeometry args={[0.024, 8, 8]} />
              <meshStandardMaterial color="#eab308" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh ref={ornMarigoldRef} position={[0, -0.08, -0.08]} visible={false}>
              <torusGeometry args={[0.05, 0.014, 6, 12]} />
              <meshStandardMaterial color="#f97316" roughness={0.75} />
            </mesh>

            {/* Wide Classic Cruiser Chrome Handlebars + Grips + Round Mirrors */}
            <mesh position={[0, 0.12, -0.1]} rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
              <cylinderGeometry args={[0.016, 0.016, 0.68, 8]} />
            </mesh>
            {[-0.3, 0.3].map((gx, i) => (
              <group key={i} position={[gx, 0.12, -0.1]}>
                <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tyre}>
                  <cylinderGeometry args={[0.023, 0.023, 0.16, 8]} />
                </mesh>
                <mesh position={[i === 0 ? 0.04 : -0.04, 0.09, 0.02]} material={materials.chrome}>
                  <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
                </mesh>
                <mesh position={[i === 0 ? 0.02 : -0.02, 0.17, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={materials.chrome}>
                  <cylinderGeometry args={[0.048, 0.048, 0.018, 12]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
