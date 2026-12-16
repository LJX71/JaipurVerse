import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import { HAWA_MAHAL_POS, PHOTO_VIEWPOINT_POS, PROMENADE_Y } from '../../world/colliders';
import {
  createJaaliBalustradeTexture,
  createPinkCityFacadeTexture,
  createSignTexture,
} from '../../world/textures';

interface HawaMahalProps {
  timeOfDay: TimeOfDay;
}

/**
 * Accurate 5-Storey Hawa Mahal ("Palace of Winds") facing +X across Sireh Deori Avenue,
 * with sculpted semi-octagonal Jharokha bay windows, carved Jaali lattice screens,
 * curved Bangla eaves, golden Kalash finials, and the dedicated Photography Terrace.
 */
export function HawaMahal({ timeOfDay }: HawaMahalProps) {
  const facadeTex = useMemo(() => createPinkCityFacadeTexture(4, 2), []);
  const jaaliTex = useMemo(() => createJaaliBalustradeTexture(), []);
  const plaqueTex = useMemo(
    () =>
      createSignTexture(
        'HAWA MAHAL',
        'PHOTOGRAPHY VIEWPOINT · PRESS E',
        '#541b17',
        '#f2b866',
        '#fff6eb',
      ),
    [],
  );

  const materials = useMemo(() => {
    const pinkSandstone = new THREE.MeshStandardMaterial({
      map: facadeTex,
      color: '#df8b7b',
      roughness: 0.82,
      metalness: 0.03,
    });
    const pinkTrim = new THREE.MeshStandardMaterial({
      color: '#cf7465',
      roughness: 0.78,
    });
    const whiteChunam = new THREE.MeshStandardMaterial({
      color: '#f7eee3',
      roughness: 0.65,
    });
    const jaaliScreen = new THREE.MeshStandardMaterial({
      map: jaaliTex.map,
      alphaMap: jaaliTex.alphaMap,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.75,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const windowGlow = new THREE.MeshStandardMaterial({
      color: '#321c18',
      emissive: new THREE.Color('#ffaa4a'),
      emissiveIntensity: 0.08,
      roughness: 0.85,
    });
    const goldFinial = new THREE.MeshStandardMaterial({
      color: '#e6b84c',
      roughness: 0.25,
      metalness: 0.88,
    });
    const brass = new THREE.MeshStandardMaterial({
      color: '#d4a243',
      roughness: 0.3,
      metalness: 0.82,
    });
    return { pinkSandstone, pinkTrim, whiteChunam, jaaliScreen, windowGlow, goldFinial, brass };
  }, [facadeTex, jaaliTex]);

  useEffect(() => {
    materials.windowGlow.emissiveIntensity =
      timeOfDay === 'twilight' ? 2.2 : timeOfDay === 'sunset' ? 0.72 : 0.05;
  }, [timeOfDay, materials.windowGlow]);

  useEffect(() => {
    return () => {
      facadeTex.dispose();
      jaaliTex.map.dispose();
      jaaliTex.alphaMap.dispose();
      plaqueTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [facadeTex, jaaliTex, plaqueTex, materials]);

  // Precompute positions anchored cleanly onto each storey's +X facade & solid backing piers
  const jharokhaInstances = useMemo(() => {
    const items: Array<{ x: number; y: number; z: number; scale: number }> = [];
    // Each storey's actual +X face sits at: 4.2, 3.3, 2.3, 1.3, 0.3
    const storeys: Array<[number, number, number, number]> = [
      [2.6, 15.6, 4.18, 2],
      [7.1, 13.8, 3.28, 2],
      [11.4, 11.2, 2.28, 2],
      [15.4, 7.6, 1.28, 2],
      [19.2, 4.2, 0.28, 1],
    ];

    storeys.forEach(([baseY, halfZ, frontX, rows], sIdx) => {
      const countZ = Math.max(3, Math.floor((halfZ * 2) / 1.85));
      for (let r = 0; r < rows; r++) {
        const y = baseY + r * 1.65;
        for (let i = 0; i < countZ; i++) {
          const t = countZ === 1 ? 0 : i / (countZ - 1) - 0.5;
          const z = t * halfZ * 1.85;
          const bayProtrude =
            Math.abs(z) < 2.4
              ? 1.15
              : Math.abs(Math.abs(z) - 6.8) < 2.1
                ? 0.78
                : Math.abs(Math.abs(z) - 12.2) < 1.8
                  ? 0.52
                  : 0.0;
          items.push({
            x: frontX + bayProtrude,
            y,
            z,
            scale: 1 - sIdx * 0.055,
          });
        }
      }
    });
    return items;
  }, []);

  const jharokhaFrameGeo = useMemo(() => new THREE.CylinderGeometry(0.55, 0.58, 1.18, 6), []);
  const jharokhaBorderGeo = useMemo(() => new THREE.BoxGeometry(0.62, 1.24, 1.02), []);
  const jharokhaRoofGeo = useMemo(() => new THREE.CylinderGeometry(0.22, 0.68, 0.48, 6), []);
  const jharokhaLatticeGeo = useMemo(() => new THREE.BoxGeometry(0.14, 0.72, 0.62), []);
  const jharokhaGlowGeo = useMemo(() => new THREE.BoxGeometry(0.22, 0.64, 0.54), []);

  useEffect(() => {
    return () => {
      jharokhaFrameGeo.dispose();
      jharokhaBorderGeo.dispose();
      jharokhaRoofGeo.dispose();
      jharokhaLatticeGeo.dispose();
      jharokhaGlowGeo.dispose();
    };
  }, [jharokhaFrameGeo, jharokhaBorderGeo, jharokhaRoofGeo, jharokhaLatticeGeo, jharokhaGlowGeo]);

  const setMatrices = (mesh: THREE.InstancedMesh | null, offsetX: number, offsetY: number) => {
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    jharokhaInstances.forEach((item, idx) => {
      dummy.position.set(item.x + offsetX, item.y + offsetY, item.z);
      dummy.scale.setScalar(item.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  return (
    <group>
      {/* MAIN 5-STOREY HAWA MAHAL PALACE (facing +X onto Sireh Deori Ave) */}
      <group position={[HAWA_MAHAL_POS.x, HAWA_MAHAL_POS.y, HAWA_MAHAL_POS.z]}>
        {/* Raised Sandstone Plinth & Ground-Floor Carved Archway Base */}
        <mesh position={[0, 0.6, 0]} material={materials.pinkTrim} castShadow receiveShadow>
          <boxGeometry args={[10.8, 1.2, 38.2]} />
        </mesh>

        {/* Storey 1: Sharad Mandir */}
        <mesh position={[0, 3.1, 0]} material={materials.pinkSandstone} castShadow receiveShadow>
          <boxGeometry args={[8.4, 4.2, 35.0]} />
        </mesh>
        <mesh position={[0, 5.25, 0]} material={materials.whiteChunam}>
          <boxGeometry args={[9.1, 0.26, 35.8]} />
        </mesh>

        {/* Storey 2: Ratan Mandir */}
        <mesh position={[-0.4, 7.4, 0]} material={materials.pinkSandstone} castShadow receiveShadow>
          <boxGeometry args={[7.4, 4.1, 30.8]} />
        </mesh>
        <mesh position={[-0.4, 9.5, 0]} material={materials.whiteChunam}>
          <boxGeometry args={[8.1, 0.24, 31.4]} />
        </mesh>

        {/* Storey 3: Vichitra Mandir */}
        <mesh position={[-0.9, 11.6, 0]} material={materials.pinkSandstone} castShadow receiveShadow>
          <boxGeometry args={[6.4, 4.0, 24.8]} />
        </mesh>
        <mesh position={[-0.9, 13.65, 0]} material={materials.whiteChunam}>
          <boxGeometry args={[7.1, 0.22, 25.4]} />
        </mesh>

        {/* Storey 4: Prakash Mandir */}
        <mesh position={[-1.4, 15.6, 0]} material={materials.pinkSandstone} castShadow receiveShadow>
          <boxGeometry args={[5.4, 3.8, 17.6]} />
        </mesh>
        <mesh position={[-1.4, 17.55, 0]} material={materials.whiteChunam}>
          <boxGeometry args={[6.1, 0.22, 18.2]} />
        </mesh>

        {/* Storey 5: Hawa Mandir Crown Pavilion + Curved Bangla Roof */}
        <mesh position={[-1.9, 19.3, 0]} material={materials.pinkSandstone} castShadow>
          <boxGeometry args={[4.4, 3.4, 10.6]} />
        </mesh>
        <mesh position={[-1.9, 21.1, 0]} material={materials.whiteChunam}>
          <boxGeometry args={[5.1, 0.24, 11.2]} />
        </mesh>
        <mesh position={[-1.9, 22.1, 0]} scale={[1.1, 0.85, 2.2]} material={materials.pinkTrim} castShadow>
          <sphereGeometry args={[2.0, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        </mesh>

        {/* Solid Vertical Masonry Backing Piers anchoring all protruding octagonal bays */}
        {[
          { bz: 0, widthZ: 5.0, maxStorey: 5 },
          { bz: -6.8, widthZ: 4.3, maxStorey: 4 },
          { bz: 6.8, widthZ: 4.3, maxStorey: 4 },
          { bz: -12.2, widthZ: 3.7, maxStorey: 3 },
          { bz: 12.2, widthZ: 3.7, maxStorey: 3 },
        ].map((bay, bIdx) => {
          const tierConfigs = [
            { y: 3.1, h: 4.2, wallFront: 4.2 },
            { y: 7.4, h: 4.1, wallFront: 3.3 },
            { y: 11.6, h: 4.0, wallFront: 2.3 },
            { y: 15.6, h: 3.8, wallFront: 1.3 },
            { y: 19.3, h: 3.4, wallFront: 0.3 },
          ];
          const protrude = bay.bz === 0 ? 1.15 : Math.abs(bay.bz) === 6.8 ? 0.78 : 0.52;
          return tierConfigs.slice(0, bay.maxStorey).map((tier, tIdx) => (
            <group key={`pier-${bIdx}-${tIdx}`}>
              <mesh
                position={[tier.wallFront + protrude * 0.45, tier.y, bay.bz]}
                material={materials.pinkSandstone}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[protrude + 0.35, tier.h, bay.widthZ]} />
              </mesh>
              <mesh
                position={[tier.wallFront + protrude * 0.5, tier.y + tier.h * 0.5 + 0.08, bay.bz]}
                material={materials.whiteChunam}
              >
                <boxGeometry args={[protrude + 0.58, 0.22, bay.widthZ + 0.3]} />
              </mesh>
            </group>
          ));
        })}

        {/* Flanking Iconic Curved Panch-Ratha Roofs & Golden Kalash Finials */}
        {[-12.2, -6.8, 0, 6.8, 12.2].map((bz, idx) => {
          const isCenter = idx === 2;
          const isInner = Math.abs(idx - 2) === 1;
          const roofY = isCenter ? 23.6 : isInner ? 18.2 : 14.2;
          const roofX = isCenter ? -1.4 : isInner ? -0.4 : 0.6;
          return (
            <group key={idx} position={[roofX, roofY, bz]}>
              {!isCenter && (
                <mesh material={materials.pinkTrim} castShadow>
                  <sphereGeometry args={[1.45, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                </mesh>
              )}
              <mesh position={[0, isCenter ? 0.55 : 1.15, 0]} material={materials.goldFinial}>
                <coneGeometry args={[0.16, 0.92, 8]} />
              </mesh>
            </group>
          );
        })}

        {/* Instanced 3D Sculpted Semi-Octagonal Jharokha Bays anchored solidly onto backing piers */}
        <instancedMesh
          ref={(el) => setMatrices(el, -0.02, 0)}
          args={[jharokhaFrameGeo, materials.pinkTrim, jharokhaInstances.length]}
          castShadow
        />
        <instancedMesh
          ref={(el) => setMatrices(el, -0.14, 0)}
          args={[jharokhaBorderGeo, materials.whiteChunam, jharokhaInstances.length]}
        />
        <instancedMesh
          ref={(el) => setMatrices(el, 0.06, 0.72)}
          args={[jharokhaRoofGeo, materials.whiteChunam, jharokhaInstances.length]}
        />
        <instancedMesh
          ref={(el) => setMatrices(el, 0.28, 0.0)}
          args={[jharokhaLatticeGeo, materials.jaaliScreen, jharokhaInstances.length]}
        />
        <instancedMesh
          ref={(el) => setMatrices(el, 0.08, 0.0)}
          args={[jharokhaGlowGeo, materials.windowGlow, jharokhaInstances.length]}
        />
      </group>

      {/* DEDICATED PHOTOGRAPHY VIEWPOINT TERRACE (Across the road on East Sidewalk) */}
      <group position={[PHOTO_VIEWPOINT_POS.x, PROMENADE_Y, PHOTO_VIEWPOINT_POS.z]}>
        <mesh position={[1.5, 0.08, 0]} material={materials.pinkTrim} receiveShadow castShadow>
          <boxGeometry args={[7.5, 0.32, 16.0]} />
        </mesh>
        <mesh position={[1.5, 0.25, 0]} material={materials.whiteChunam} receiveShadow>
          <boxGeometry args={[7.1, 0.04, 15.6]} />
        </mesh>

        {/* Camera Viewpoint Tripod & Brass Plaque */}
        <group position={[-1.0, 0.27, 0]}>
          <mesh position={[0, 0.55, 0]} material={materials.brass} castShadow>
            <cylinderGeometry args={[0.04, 0.14, 1.1, 8]} />
          </mesh>
          <mesh position={[0, 1.16, 0]} material={materials.brass}>
            <boxGeometry args={[0.26, 0.2, 0.2]} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <ringGeometry args={[0.55, 0.75, 24]} />
            <meshBasicMaterial color="#f2b866" />
          </mesh>
        </group>

        <mesh position={[3.8, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
          <boxGeometry args={[3.0, 1.1, 0.12]} />
          <meshStandardMaterial color="#4e2720" roughness={0.7} />
        </mesh>
        <mesh position={[3.72, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.8, 0.98]} />
          <meshStandardMaterial map={plaqueTex} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}
