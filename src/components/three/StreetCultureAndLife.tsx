import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAI_POS, PANIPURI_POS, PROMENADE_Y } from '../../world/colliders';
import { createSignTexture } from '../../world/textures';

/**
 * Simple multi-part local Jaipur NPC (used for vendors & strolling pedestrians).
 */
function JaipurNpc({
  shirtColor,
  pantsColor,
  turbanColor,
  position = [0, 0, 0],
  rotationY = 0,
  isVendor = false,
}: {
  shirtColor: string;
  pantsColor: string;
  turbanColor?: string;
  position?: [number, number, number];
  rotationY?: number;
  isVendor?: boolean;
}) {
  const armRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (isVendor && armRef.current) {
      armRef.current.rotation.x = -0.55 + Math.sin(state.clock.elapsedTime * 2.6) * 0.16;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Legs */}
      <mesh position={[-0.09, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.048, 0.84, 8]} />
        <meshStandardMaterial color={pantsColor} roughness={0.85} />
      </mesh>
      <mesh position={[0.09, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.048, 0.84, 8]} />
        <meshStandardMaterial color={pantsColor} roughness={0.85} />
      </mesh>
      {/* Kurta / Shirt */}
      <mesh position={[0, 1.06, 0]} castShadow>
        <boxGeometry args={[0.36, 0.52, 0.22]} />
        <meshStandardMaterial color={shirtColor} roughness={0.8} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.22, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.038, 0.45, 7]} />
        <meshStandardMaterial color={shirtColor} roughness={0.8} />
      </mesh>
      <mesh ref={armRef} position={[0.22, 1.15, 0.08]} rotation={[-0.5, 0, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.038, 0.45, 7]} />
        <meshStandardMaterial color={shirtColor} roughness={0.8} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.46, 0]} castShadow>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshStandardMaterial color="#c0845e" roughness={0.65} />
      </mesh>
      {turbanColor ? (
        <mesh position={[0, 1.54, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.125, 0.11, 12]} />
          <meshStandardMaterial color={turbanColor} roughness={0.78} />
        </mesh>
      ) : (
        <mesh position={[0, 1.51, -0.01]}>
          <sphereGeometry args={[0.115, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#1a1716" roughness={0.85} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Traditional Jaipur Pani Puri Street Cart with glass puri case, terracotta matkas & marigold garlands.
 */
function PaniPuriStall() {
  const signTex = useMemo(
    () => createSignTexture('JAIPUR PANI PURI', 'SPICY PUDINA & SWEET IMLI', '#7c1d18', '#f5c26b', '#fff5e6'),
    [],
  );

  useEffect(() => () => signTex.dispose(), [signTex]);

  // Crisp golden puris inside glass display box
  const puris = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let x = -0.35; x <= 0.35; x += 0.17) {
      for (let y = 0; y <= 0.24; y += 0.12) {
        for (let z = -0.14; z <= 0.14; z += 0.14) {
          arr.push([x, y, z]);
        }
      }
    }
    return arr;
  }, []);

  return (
    <group position={[PANIPURI_POS.x, PANIPURI_POS.y, PANIPURI_POS.z]}>
      {/* Wooden Cart Body */}
      <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.72, 1.15]} />
        <meshStandardMaterial color="#7b3f1d" roughness={0.8} />
      </mesh>
      {/* Brass decorative trim */}
      <mesh position={[0, 0.96, 0]} receiveShadow>
        <boxGeometry args={[2.62, 0.06, 1.24]} />
        <meshStandardMaterial color="#d49b38" roughness={0.32} metalness={0.75} />
      </mesh>

      {/* 4 Spoked Cart Wheels */}
      {[
        [-0.95, -0.58],
        [0.95, -0.58],
        [-0.95, 0.58],
        [0.95, 0.58],
      ].map(([wx, wz], idx) => (
        <mesh key={idx} position={[wx, 0.24, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.07, 14]} />
          <meshStandardMaterial color="#3b2618" roughness={0.85} />
        </mesh>
      ))}

      {/* Canopy Support Poles & Striped Rajasthani Canopy */}
      {[
        [-1.18, -0.52],
        [1.18, -0.52],
        [-1.18, 0.52],
        [1.18, 0.52],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 1.65, pz]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 1.45, 8]} />
          <meshStandardMaterial color="#d49b38" roughness={0.35} metalness={0.8} />
        </mesh>
      ))}
      <mesh position={[0, 2.38, 0]} castShadow>
        <boxGeometry args={[2.8, 0.12, 1.55]} />
        <meshStandardMaterial color="#c43b2b" roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.39, 0]}>
        <boxGeometry args={[2.82, 0.06, 0.75]} />
        <meshStandardMaterial color="#f5b841" roughness={0.78} />
      </mesh>

      {/* Signboard */}
      <mesh position={[0, 2.15, -0.78]}>
        <planeGeometry args={[2.1, 0.62]} />
        <meshStandardMaterial map={signTex} roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.15, 0.78]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.1, 0.62]} />
        <meshStandardMaterial map={signTex} roughness={0.55} />
      </mesh>

      {/* Glass Showcase with Crispy Puris */}
      <group position={[-0.65, 1.22, 0]}>
        <mesh>
          <boxGeometry args={[0.92, 0.48, 0.52]} />
          <meshStandardMaterial color="#d8eef5" transparent opacity={0.35} roughness={0.1} />
        </mesh>
        {puris.map(([px, py, pz], i) => (
          <mesh key={i} position={[px, py - 0.14, pz]}>
            <sphereGeometry args={[0.055, 8, 6]} />
            <meshStandardMaterial color="#dea143" roughness={0.65} />
          </mesh>
        ))}
      </group>

      {/* Two Terracotta Matka Pots (Mint Green & Tamarind Pani) */}
      <group position={[0.35, 1.15, -0.1]}>
        <mesh castShadow>
          <sphereGeometry args={[0.2, 12, 10]} />
          <meshStandardMaterial color="#b35a38" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.06, 10]} />
          <meshStandardMaterial color="#497d3a" roughness={0.3} />
        </mesh>
      </group>
      <group position={[0.85, 1.15, 0.1]}>
        <mesh castShadow>
          <sphereGeometry args={[0.2, 12, 10]} />
          <meshStandardMaterial color="#b35a38" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.06, 10]} />
          <meshStandardMaterial color="#6e361b" roughness={0.3} />
        </mesh>
      </group>

      {/* Stainless bowls of aloo-chana masala */}
      <mesh position={[0.05, 1.04, 0.25]}>
        <cylinderGeometry args={[0.16, 0.11, 0.1, 12]} />
        <meshStandardMaterial color="#d4d8dd" roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Marigold Garland accent */}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((mx, i) => (
        <mesh key={i} position={[mx, 2.26, -0.75]}>
          <sphereGeometry args={[0.06, 8, 6]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#ff8811' : '#f7c12b'} roughness={0.7} />
        </mesh>
      ))}

      {/* Vendor NPC standing behind cart */}
      <JaipurNpc
        position={[0, 0, 0.85]}
        rotationY={Math.PI}
        shirtColor="#e8d8c3"
        pantsColor="#3d3834"
        turbanColor="#d9532f"
        isVendor
      />
    </group>
  );
}

/**
 * Traditional Jaipur Cutting Chai Stall with gas burner, kettle, steam puffs, glasses & seating.
 */
function ChaiStall() {
  const signTex = useMemo(
    () => createSignTexture('SHARMA CHAI TAPRI', 'MASALA KULHAD & CUTTING CHAI', '#243b4a', '#f2b866', '#faf4ea'),
    [],
  );
  const steamRefs = useRef<(THREE.Mesh | null)[]>([]);

  useEffect(() => () => signTex.dispose(), [signTex]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    steamRefs.current.forEach((m, i) => {
      if (!m) return;
      const phase = ((t * 0.65 + i * 0.33) % 1);
      m.position.y = 1.38 + phase * 0.62;
      m.position.x = -0.35 + Math.sin(t * 2 + i) * 0.04;
      const s = 0.06 + phase * 0.12;
      m.scale.set(s, s, s);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * 0.42;
    });
  });

  return (
    <group position={[CHAI_POS.x, CHAI_POS.y, CHAI_POS.z]}>
      {/* Wooden Tapri Counter */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.7, 0.92, 1.2]} />
        <meshStandardMaterial color="#5d4230" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.96, 0]} receiveShadow>
        <boxGeometry args={[2.85, 0.07, 1.32]} />
        <meshStandardMaterial color="#8c6244" roughness={0.72} />
      </mesh>

      {/* Bamboo / Wood Canopy Frame & Roof */}
      {[
        [-1.3, -0.55],
        [1.3, -0.55],
        [-1.3, 0.55],
        [1.3, 0.55],
      ].map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 1.72, pz]} castShadow>
          <cylinderGeometry args={[0.045, 0.05, 1.55, 8]} />
          <meshStandardMaterial color="#4a3525" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 2.5, 0]} rotation={[0.06, 0, 0]} castShadow>
        <boxGeometry args={[3.1, 0.12, 1.65]} />
        <meshStandardMaterial color="#3c5a6b" roughness={0.78} />
      </mesh>

      {/* Painted Signboards (front & back) */}
      <mesh position={[0, 2.22, -0.82]}>
        <planeGeometry args={[2.25, 0.66]} />
        <meshStandardMaterial map={signTex} roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.22, 0.82]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.25, 0.66]} />
        <meshStandardMaterial map={signTex} roughness={0.55} />
      </mesh>

      {/* Gas Burner Stove + Glowing Blue Flame */}
      <mesh position={[-0.35, 1.03, -0.15]}>
        <boxGeometry args={[0.45, 0.08, 0.45]} />
        <meshStandardMaterial color="#464d54" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[-0.35, 1.08, -0.15]}>
        <torusGeometry args={[0.1, 0.018, 6, 14]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={2.6} />
      </mesh>

      {/* Weathered Aluminum Chai Kettle */}
      <group position={[-0.35, 1.2, -0.15]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.13, 0.16, 0.22, 12]} />
          <meshStandardMaterial color="#c4c9cf" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.09, 0.12, 0.05, 12]} />
          <meshStandardMaterial color="#a3a9b0" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh position={[0.16, 0.04, 0]} rotation={[0, 0, -0.7]}>
          <cylinderGeometry args={[0.02, 0.03, 0.14, 8]} />
          <meshStandardMaterial color="#c4c9cf" roughness={0.3} metalness={0.85} />
        </mesh>
      </group>

      {/* Rising Procedural Steam Puffs */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            steamRefs.current[i] = el;
          }}
          position={[-0.35, 1.4, -0.15]}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}

      {/* Wire Stand with Cutting Chai Glasses */}
      <group position={[0.55, 1.05, -0.1]}>
        {[-0.12, 0, 0.12].map((gx, i) => (
          <mesh key={i} position={[gx, 0.02, 0]}>
            <cylinderGeometry args={[0.038, 0.028, 0.1, 10]} />
            <meshStandardMaterial color="#c77a3c" roughness={0.22} />
          </mesh>
        ))}
      </group>

      {/* Brass Tea & Sugar Canisters */}
      <mesh position={[0.98, 1.12, 0.18]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.24, 12]} />
        <meshStandardMaterial color="#d4a03a" roughness={0.32} metalness={0.8} />
      </mesh>

      {/* Customer Low Wooden Stools */}
      {[-0.75, 0.65].map((sx, i) => (
        <mesh key={i} position={[sx, 0.22, -1.02]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.44, 0.42]} />
          <meshStandardMaterial color="#6e4b34" roughness={0.85} />
        </mesh>
      ))}

      {/* Chaiwala NPC */}
      <JaipurNpc
        position={[0, 0, 0.88]}
        rotationY={Math.PI}
        shirtColor="#d9822b"
        pantsColor="#2e333a"
        isVendor
      />
    </group>
  );
}

export function StreetCultureAndLife() {
  return (
    <group>
      <PaniPuriStall />
      <ChaiStall />
    </group>
  );
}
