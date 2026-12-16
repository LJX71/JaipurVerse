import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MonumentExploreId, TimeOfDay } from '../../types/game';
import {
  MONUMENT_EXPLORE_SPOTS,
  PROMENADE_Y,
} from '../../world/colliders';
import {
  createCityPalaceArcadeTexture,
  createPalaceFloralDadoTexture,
  createPeacockGateTexture,
  createSignTexture,
  createTerracottaCourtyardTexture,
} from '../../world/textures';

interface CityPalaceProps {
  timeOfDay: TimeOfDay;
  activeMonumentId: MonumentExploreId | null;
}

export function CityPalace({ timeOfDay, activeMonumentId }: CityPalaceProps) {
  const flagRef = useRef<THREE.Mesh>(null);
  const markerRingsRef = useRef<THREE.InstancedMesh>(null);

  const textures = useMemo(() => {
    const courtyard = createTerracottaCourtyardTexture(12, 10);
    const terracottaWall = createCityPalaceArcadeTexture(4, 1);
    const floralDado = createPalaceFloralDadoTexture(4, 1);
    const peacockGate = createPeacockGateTexture();
    const palaceGateSign = createSignTexture(
      'सिटी पैलेस · चंद्र महल',
      'CITY PALACE · ROYAL HERITAGE GATE',
      '#782722',
      '#f4d086',
      '#fff5e2',
    );
    const jmLinkSign = createSignTexture(
      'JANTAR MANTAR →',
      'OBSERVATORY PASSAGE',
      '#6b2c25',
      '#ebd095',
      '#fff5df',
    );
    return {
      courtyard,
      terracottaWall,
      floralDado,
      peacockGate,
      palaceGateSign,
      jmLinkSign,
    };
  }, []);

  const materials = useMemo(() => {
    const courtyardMat = new THREE.MeshStandardMaterial({
      map: textures.courtyard,
      roughness: 0.84,
    });
    const terracottaArcadeMat = new THREE.MeshStandardMaterial({
      map: textures.terracottaWall,
      roughness: 0.78,
    });
    const floralDadoMat = new THREE.MeshStandardMaterial({
      map: textures.floralDado,
      roughness: 0.75,
    });
    const peacockMat = new THREE.MeshStandardMaterial({
      map: textures.peacockGate,
      roughness: 0.55,
    });
    const butterCreamMat = new THREE.MeshStandardMaterial({
      color: '#f5e7c2',
      roughness: 0.62,
    });
    const ivoryMat = new THREE.MeshStandardMaterial({
      color: '#fbf4e3',
      roughness: 0.52,
    });
    const redSandstoneMat = new THREE.MeshStandardMaterial({
      color: '#ad463c',
      roughness: 0.76,
    });
    const emeraldShutterMat = new THREE.MeshStandardMaterial({
      color: '#066d48',
      roughness: 0.58,
    });
    const indigoRecessMat = new THREE.MeshStandardMaterial({
      color: '#1e3a78',
      roughness: 0.68,
    });
    const darkDoorMat = new THREE.MeshStandardMaterial({
      color: '#3c2114',
      roughness: 0.8,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.28,
      metalness: 0.85,
    });
    const clockFaceMat = new THREE.MeshStandardMaterial({
      color: '#faf6eb',
      roughness: 0.35,
    });
    const clockRimMat = new THREE.MeshStandardMaterial({
      color: '#2d241d',
      roughness: 0.4,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    return {
      courtyardMat,
      terracottaArcadeMat,
      floralDadoMat,
      peacockMat,
      butterCreamMat,
      ivoryMat,
      redSandstoneMat,
      emeraldShutterMat,
      indigoRecessMat,
      darkDoorMat,
      goldMat,
      clockFaceMat,
      clockRimMat,
      ringMat,
    };
  }, [textures]);

  useEffect(() => {
    materials.ringMat.emissiveIntensity = timeOfDay === 'twilight' ? 1.65 : 0.85;
  }, [timeOfDay, materials.ringMat]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  const cpSpots = useMemo(
    () => MONUMENT_EXPLORE_SPOTS.filter((s) => s.complex === 'city_palace'),
    [],
  );

  useEffect(() => {
    if (!markerRingsRef.current) return;
    const dummy = new THREE.Object3D();
    cpSpots.forEach((s, idx) => {
      const activeScale = activeMonumentId === s.id ? 1.22 : 1.0;
      dummy.position.set(s.x, PROMENADE_Y + 0.04, s.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(activeScale, activeScale, 1);
      dummy.updateMatrix();
      markerRingsRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    markerRingsRef.current.instanceMatrix.needsUpdate = true;
    markerRingsRef.current.computeBoundingSphere();
  }, [cpSpots, activeMonumentId]);

  useFrame(({ clock }) => {
    if (flagRef.current) {
      const t = clock.getElapsedTime();
      flagRef.current.rotation.y = Math.sin(t * 2.4) * 0.22;
    }
  });

  return (
    <group>
      {/* 1. ROYAL PRECINCT PAVED COURTYARD BASE */}
      <mesh position={[68.0, PROMENADE_Y - 0.14, 88.0]} material={materials.courtyardMat} receiveShadow>
        <boxGeometry args={[118.0, 0.28, 60.0]} />
      </mesh>

      {/* =================================================================== */}
      {/* 2. MUBARAK MAHAL & MUBARAK CHOWK (East Court, X: 70..124, Z: 59..117) */}
      {/* =================================================================== */}
      <group position={[97.0, PROMENADE_Y, 89.0]}>
        {/* Raised Sandstone Plinth */}
        <mesh position={[0, 0.28, 0]} material={materials.redSandstoneMat} receiveShadow castShadow>
          <boxGeometry args={[17.2, 0.56, 17.2]} />
        </mesh>
        {/* Ground Reception Hall Core + Scalloped Terracotta Arcade Perimeter */}
        <mesh position={[0, 3.0, 0]} material={materials.terracottaArcadeMat} castShadow receiveShadow>
          <boxGeometry args={[14.8, 5.0, 14.8]} />
        </mesh>
        {/* Ground-Floor Deep Red Sandstone Chhajja Eave Projecting All Around */}
        <mesh position={[0, 5.45, 0]} material={materials.redSandstoneMat} castShadow>
          <boxGeometry args={[17.8, 0.32, 17.8]} />
        </mesh>
        {/* Upper Reception Gallery Stage */}
        <mesh position={[0, 6.95, 0]} material={materials.terracottaArcadeMat} castShadow receiveShadow>
          <boxGeometry args={[15.2, 2.7, 15.2]} />
        </mesh>
        {/* Upper Projecting Terracotta Chhajja & White Marble Parapet */}
        <mesh position={[0, 8.35, 0]} material={materials.redSandstoneMat} castShadow>
          <boxGeometry args={[17.4, 0.28, 17.4]} />
        </mesh>
        <mesh position={[0, 8.78, 0]} material={materials.butterCreamMat} castShadow>
          <boxGeometry args={[15.6, 0.65, 15.6]} />
        </mesh>
        {/* Central Open Marble Rooftop Chhatri Pavilion (Ref 4) */}
        <group position={[0, 9.1, 0]}>
          <mesh position={[0, 0.16, 0]} material={materials.butterCreamMat}>
            <boxGeometry args={[5.4, 0.32, 5.4]} />
          </mesh>
          {[
            [-2.2, -2.2],
            [0, -2.2],
            [2.2, -2.2],
            [-2.2, 0],
            [2.2, 0],
            [-2.2, 2.2],
            [0, 2.2],
            [2.2, 2.2],
          ].map(([px, pz], idx) => (
            <mesh key={`mm-ch-${idx}`} position={[px, 1.35, pz]} material={materials.ivoryMat} castShadow>
              <cylinderGeometry args={[0.12, 0.14, 2.2, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 2.55, 0]} material={materials.redSandstoneMat} castShadow>
            <boxGeometry args={[6.2, 0.28, 6.2]} />
          </mesh>
          <mesh position={[0, 3.05, 0]} material={materials.ivoryMat} castShadow>
            <boxGeometry args={[4.4, 0.72, 4.4]} />
          </mesh>
          <mesh position={[0, 3.6, 0]} material={materials.goldMat}>
            <cylinderGeometry args={[0.05, 0.12, 0.55, 8]} />
          </mesh>
        </group>
      </group>

      {/* Mubarak Chowk Terracotta-Pink Perimeter Palace Wings */}
      <mesh position={[97.0, PROMENADE_Y + 4.4, 58.6]} material={materials.terracottaArcadeMat} castShadow receiveShadow>
        <boxGeometry args={[56.0, 8.8, 3.2]} />
      </mesh>
      <mesh position={[97.0, PROMENADE_Y + 4.4, 117.2]} material={materials.terracottaArcadeMat} castShadow receiveShadow>
        <boxGeometry args={[58.0, 8.8, 3.0]} />
      </mesh>
      <mesh position={[126.2, PROMENADE_Y + 4.4, 67.0]} material={materials.terracottaArcadeMat} castShadow receiveShadow>
        <boxGeometry args={[3.4, 8.8, 19.0]} />
      </mesh>
      <mesh position={[126.2, PROMENADE_Y + 4.4, 102.0]} material={materials.terracottaArcadeMat} castShadow receiveShadow>
        <boxGeometry args={[3.4, 8.8, 32.0]} />
      </mesh>

      {/* Corner Octagonal Chhatri Domes flanking Mubarak Chowk South Wall (Ref 4) */}
      {[
        { x: 121.5, z: 113.5, mat: materials.redSandstoneMat },
        { x: 72.5, z: 113.5, mat: materials.ivoryMat },
      ].map((ch, idx) => (
        <group key={`mc-corner-ch-${idx}`} position={[ch.x, PROMENADE_Y + 8.8, ch.z]}>
          {[
            [-1.3, -1.3],
            [1.3, -1.3],
            [-1.3, 1.3],
            [1.3, 1.3],
          ].map(([px, pz], pIdx) => (
            <mesh key={`mcc-p-${pIdx}`} position={[px, 1.15, pz]} material={materials.butterCreamMat} castShadow>
              <cylinderGeometry args={[0.12, 0.14, 2.3, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 2.35, 0]} material={ch.mat} castShadow>
            <sphereGeometry args={[2.05, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          </mesh>
          <mesh position={[0, 4.45, 0]} material={materials.goldMat}>
            <cylinderGeometry args={[0.05, 0.12, 0.55, 8]} />
          </mesh>
        </group>
      ))}

      {/* =================================================================== */}
      {/* 3. SAWAI MAN SINGH II CLOCK TOWER (X=114.5, Z=65.0, ~21.5m Tall)   */}
      {/* =================================================================== */}
      <group position={[114.5, PROMENADE_Y, 65.0]}>
        <mesh position={[0, 5.2, 0]} material={materials.butterCreamMat} castShadow receiveShadow>
          <boxGeometry args={[7.4, 10.4, 6.8]} />
        </mesh>
        <mesh position={[0, 10.6, 0]} material={materials.redSandstoneMat} castShadow>
          <boxGeometry args={[8.1, 0.4, 7.5]} />
        </mesh>
        <mesh position={[0, 14.2, 0]} material={materials.ivoryMat} castShadow receiveShadow>
          <boxGeometry args={[5.8, 6.8, 5.6]} />
        </mesh>
        {/* South & West Clock Dials visible from Mubarak Chowk & Jantar Mantar */}
        {[
          { pos: [0, 14.6, 2.86] as [number, number, number], rot: [Math.PI / 2, 0, 0] as [number, number, number] },
          { pos: [-2.96, 14.6, 0] as [number, number, number], rot: [0, 0, Math.PI / 2] as [number, number, number] },
          { pos: [0, 14.6, -2.86] as [number, number, number], rot: [Math.PI / 2, 0, 0] as [number, number, number] },
        ].map((dial, i) => (
          <group key={`clock-dial-${i}`} position={dial.pos} rotation={dial.rot}>
            <mesh material={materials.clockRimMat}>
              <cylinderGeometry args={[1.05, 1.05, 0.12, 20]} />
            </mesh>
            <mesh position={[0, 0.04, 0]} material={materials.clockFaceMat}>
              <cylinderGeometry args={[0.9, 0.9, 0.12, 20]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 17.85, 0]} material={materials.redSandstoneMat} castShadow>
          <boxGeometry args={[6.8, 0.35, 6.6]} />
        </mesh>
        <mesh position={[0, 18.8, 0]} material={materials.butterCreamMat} castShadow>
          <cylinderGeometry args={[2.1, 2.4, 1.7, 12]} />
        </mesh>
        <mesh position={[0, 19.8, 0]} material={materials.redSandstoneMat} castShadow>
          <sphereGeometry args={[2.15, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        </mesh>
        <mesh position={[0, 22.1, 0]} material={materials.goldMat}>
          <cylinderGeometry args={[0.05, 0.14, 0.75, 8]} />
        </mesh>
      </group>

      {/* =================================================================== */}
      {/* 4. RAJENDRA POL GATEWAY WALL (Dividing Mubarak Chowk & Pritam Niwas) */}
      {/* =================================================================== */}
      <group position={[67.5, PROMENADE_Y, 89.0]}>
        <mesh position={[0, 4.4, -17.0]} material={materials.terracottaArcadeMat} castShadow receiveShadow>
          <boxGeometry args={[3.4, 8.8, 26.5]} />
        </mesh>
        <mesh position={[0, 4.4, 16.5]} material={materials.terracottaArcadeMat} castShadow receiveShadow>
          <boxGeometry args={[3.4, 8.8, 25.5]} />
        </mesh>
        <mesh position={[0, 6.7, 0]} material={materials.terracottaArcadeMat} castShadow>
          <boxGeometry args={[3.6, 4.2, 7.8]} />
        </mesh>
        {[-2.2, 0, 2.2].map((dz, idx) => (
          <mesh key={`rp-dome-${idx}`} position={[0, 9.2, dz]} material={materials.redSandstoneMat} castShadow>
            <sphereGeometry args={[1.05, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          </mesh>
        ))}
      </group>

      {/* =================================================================== */}
      {/* 5. PRITAM NIWAS CHOWK (Four Seasons Courtyard, X: 14..65, Z: 75..116) */}
      {/* =================================================================== */}
      {/* West, East & South Upper Arcade Walls with Terracotta Niches & Emerald Green Shutters */}
      <group>
        {/* West Wall (X=13.5) */}
        <mesh position={[13.5, PROMENADE_Y + 2.2, 95.5]} material={materials.floralDadoMat} castShadow receiveShadow>
          <boxGeometry args={[2.2, 4.4, 42.0]} />
        </mesh>
        <mesh position={[13.5, PROMENADE_Y + 6.4, 95.5]} material={materials.butterCreamMat} castShadow>
          <boxGeometry args={[2.4, 4.0, 42.0]} />
        </mesh>
        {Array.from({ length: 7 }).map((_, i) => (
          <group key={`pnc-west-w-${i}`} position={[14.75, PROMENADE_Y + 6.4, 79.5 + i * 5.3]}>
            <mesh material={materials.redSandstoneMat}>
              <boxGeometry args={[0.18, 2.4, 2.8]} />
            </mesh>
            <mesh position={[0.08, -0.1, 0]} material={materials.emeraldShutterMat}>
              <boxGeometry args={[0.1, 1.35, 1.15]} />
            </mesh>
          </group>
        ))}

        {/* South Wall (Z=116.5, carved around Royal Passage to Jantar Mantar X=54..62) */}
        <mesh position={[33.0, PROMENADE_Y + 2.2, 116.5]} material={materials.floralDadoMat} castShadow receiveShadow>
          <boxGeometry args={[42.0, 4.4, 2.4]} />
        </mesh>
        <mesh position={[33.0, PROMENADE_Y + 6.4, 116.5]} material={materials.butterCreamMat} castShadow>
          <boxGeometry args={[42.0, 4.0, 2.4]} />
        </mesh>
        <mesh position={[64.5, PROMENADE_Y + 4.4, 116.5]} material={materials.floralDadoMat} castShadow>
          <boxGeometry args={[5.5, 8.8, 2.4]} />
        </mesh>

        {/* Jantar Mantar Royal Connecting Gatehouse (X=58.0, Z=118.2) */}
        <group position={[58.0, PROMENADE_Y, 118.2]}>
          <mesh position={[0, 6.2, 0]} material={materials.butterCreamMat} castShadow>
            <boxGeometry args={[8.4, 2.8, 3.2]} />
          </mesh>
          <mesh position={[0, 5.4, -1.65]}>
            <planeGeometry args={[5.4, 1.1]} />
            <meshStandardMaterial map={textures.jmLinkSign} roughness={0.45} />
          </mesh>
        </group>

        {/* Four Seasons Gates around Pritam Niwas Chowk */}
        {/* 1. PEACOCK GATE (Autumn / Mor Gate) — Northeast corner facing South (X=56.5, Z=75.2) */}
        <group position={[56.5, PROMENADE_Y, 75.2]}>
          <mesh position={[0, 2.6, 0]} material={materials.ivoryMat} castShadow>
            <boxGeometry args={[5.4, 5.2, 1.2]} />
          </mesh>
          <mesh position={[0, 2.45, 0.64]}>
            <planeGeometry args={[4.4, 4.6]} />
            <meshStandardMaterial map={textures.peacockGate} roughness={0.42} />
          </mesh>
          <mesh position={[0, 5.45, 0.25]} material={materials.goldMat} castShadow>
            <boxGeometry args={[5.8, 0.35, 1.3]} />
          </mesh>
        </group>

        {/* 2. LOTUS GATE (Summer) — Northwest corner facing South (X=21.5, Z=75.2) */}
        <group position={[21.5, PROMENADE_Y, 75.2]}>
          <mesh position={[0, 2.5, 0]} material={materials.ivoryMat} castShadow>
            <boxGeometry args={[4.8, 5.0, 1.0]} />
          </mesh>
          <mesh position={[0, 2.4, 0.54]} material={materials.redSandstoneMat}>
            <boxGeometry args={[3.4, 4.1, 0.14]} />
          </mesh>
          <mesh position={[0, 1.8, 0.64]} material={materials.darkDoorMat}>
            <boxGeometry args={[1.9, 3.1, 0.1]} />
          </mesh>
        </group>

        {/* 3. LEHERIYA / GREEN GATE (Spring) — West wall facing East (X=14.8, Z=96.0) */}
        <group position={[14.8, PROMENADE_Y, 96.0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 2.5, 0]} material={materials.ivoryMat} castShadow>
            <boxGeometry args={[4.8, 5.0, 0.9]} />
          </mesh>
          <mesh position={[0, 2.4, 0.48]} material={materials.emeraldShutterMat}>
            <boxGeometry args={[3.4, 4.0, 0.14]} />
          </mesh>
          <mesh position={[0, 1.8, 0.56]} material={materials.darkDoorMat}>
            <boxGeometry args={[1.9, 3.0, 0.1]} />
          </mesh>
        </group>

        {/* 4. ROSE GATE (Winter) — East wall facing West (X=64.8, Z=103.5) */}
        <group position={[64.8, PROMENADE_Y, 103.5]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 2.5, 0]} material={materials.ivoryMat} castShadow>
            <boxGeometry args={[4.6, 5.0, 0.9]} />
          </mesh>
          <mesh position={[0, 2.4, 0.48]} material={materials.redSandstoneMat}>
            <boxGeometry args={[3.2, 4.0, 0.14]} />
          </mesh>
          <mesh position={[0, 1.8, 0.56]} material={materials.darkDoorMat}>
            <boxGeometry args={[1.8, 3.0, 0.1]} />
          </mesh>
        </group>
      </group>

      {/* =================================================================== */}
      {/* 6. CHANDRA MAHAL (7-Storey Royal Palace, X=39.0, Z=66.5 - Ref 3)    */}
      {/* =================================================================== */}
      <group position={[39.0, PROMENADE_Y, 66.5]}>
        {/* Storey 1 & 2 Base: Cream Ground Arcade + Floral Dado + Upper Terracotta & Emerald Wing */}
        <mesh position={[0, 2.2, 0]} material={materials.ivoryMat} castShadow receiveShadow>
          <boxGeometry args={[48.0, 4.4, 14.0]} />
        </mesh>
        {/* Ground Cusped Arcade Columns across Chandra Mahal Face (Z=+7.15) */}
        {Array.from({ length: 11 }).map((_, i) => {
          const cx = -21.0 + i * 4.2;
          return (
            <group key={`cm-col-${i}`} position={[cx, 0, 7.1]}>
              <mesh position={[0, 2.1, 0]} material={materials.ivoryMat} castShadow>
                <cylinderGeometry args={[0.24, 0.28, 4.2, 10]} />
              </mesh>
              {i < 10 && (
                <mesh position={[2.1, 1.8, -0.35]} material={materials.darkDoorMat}>
                  <boxGeometry args={[2.1, 3.2, 0.2]} />
                </mesh>
              )}
            </group>
          );
        })}

        {/* Storey 2 Gallery (Terracotta niches + emerald shutters) */}
        <mesh position={[0, 6.4, 0]} material={materials.butterCreamMat} castShadow receiveShadow>
          <boxGeometry args={[48.0, 4.0, 14.0]} />
        </mesh>
        {Array.from({ length: 11 }).map((_, i) => (
          <group key={`cm-s2-niche-${i}`} position={[-20.0 + i * 4.0, 6.4, 7.08]}>
            <mesh material={materials.redSandstoneMat}>
              <boxGeometry args={[2.6, 2.6, 0.16]} />
            </mesh>
            <mesh position={[0, -0.1, 0.1]} material={materials.emeraldShutterMat}>
              <boxGeometry args={[1.15, 1.45, 0.08]} />
            </mesh>
          </group>
        ))}

        {/* Projecting Central Curved Bangla Balcony (Signature feature of Ref 3) */}
        <group position={[0, 6.7, 8.2]}>
          <mesh position={[0, 0, 0]} material={materials.butterCreamMat} castShadow>
            <boxGeometry args={[10.8, 3.1, 2.4]} />
          </mesh>
          {[-3.6, -1.2, 1.2, 3.6].map((sx, i) => (
            <mesh key={`cm-bangla-sh-${i}`} position={[sx, -0.1, 1.26]} material={materials.emeraldShutterMat}>
              <boxGeometry args={[1.25, 1.65, 0.12]} />
            </mesh>
          ))}
          {/* Curved Bangla Roof & Twin Side Cupolas */}
          <mesh position={[0, 2.05, 0]} material={materials.ivoryMat} castShadow>
            <cylinderGeometry args={[2.7, 3.0, 4.6, 12, 1, false, 0, Math.PI]} />
          </mesh>
          {[-4.0, 4.0].map((dx, i) => (
            <mesh key={`cm-b-dome-${i}`} position={[dx, 2.25, 0]} material={materials.ivoryMat} castShadow>
              <sphereGeometry args={[1.35, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            </mesh>
          ))}
        </group>

        {/* Storey 3 (Stepped Butter-Cream Gallery with Recessed Cobalt-Indigo Arches) */}
        <mesh position={[0, 10.6, -0.4]} material={materials.butterCreamMat} castShadow receiveShadow>
          <boxGeometry args={[36.0, 4.2, 12.2]} />
        </mesh>
        <mesh position={[0, 12.85, -0.4]} material={materials.redSandstoneMat} castShadow>
          <boxGeometry args={[37.8, 0.34, 13.4]} />
        </mesh>
        {[-12, -8, -4, 0, 4, 8, 12].map((ax, i) => (
          <mesh key={`cm-s3-${i}`} position={[ax, 10.5, 5.75]} material={materials.indigoRecessMat}>
            <boxGeometry args={[2.6, 2.7, 0.25]} />
          </mesh>
        ))}

        {/* Storey 4 & 5 (Stepped Upper Terraces with Terracotta Balustrades & Indigo Loggias) */}
        <mesh position={[0, 14.8, -0.8]} material={materials.butterCreamMat} castShadow receiveShadow>
          <boxGeometry args={[28.0, 3.8, 10.4]} />
        </mesh>
        <mesh position={[0, 16.85, -0.8]} material={materials.redSandstoneMat} castShadow>
          <boxGeometry args={[29.8, 0.34, 11.6]} />
        </mesh>
        {[-8, -4, 0, 4, 8].map((ax, i) => (
          <mesh key={`cm-s4-${i}`} position={[ax, 14.7, 4.46]} material={materials.indigoRecessMat}>
            <boxGeometry args={[2.4, 2.5, 0.24]} />
          </mesh>
        ))}

        {/* Storey 6 (White Pierced-Marble Jaali Floor — Shobha / Chhavi Niwas) */}
        <mesh position={[0, 18.6, -1.0]} material={materials.ivoryMat} castShadow receiveShadow>
          <boxGeometry args={[18.5, 3.3, 8.6]} />
        </mesh>
        <mesh position={[0, 20.4, -1.0]} material={materials.redSandstoneMat} castShadow>
          <boxGeometry args={[20.0, 0.3, 9.6]} />
        </mesh>

        {/* Storey 7: Mukut Mandir Crown Pavilion + Twin Cupolas + Sawai Pachranga Flag */}
        <group position={[0, 20.55, -1.0]}>
          <mesh position={[0, 1.45, 0]} material={materials.ivoryMat} castShadow>
            <boxGeometry args={[8.8, 2.8, 5.8]} />
          </mesh>
          <mesh position={[0, 1.4, 2.95]} material={materials.indigoRecessMat}>
            <boxGeometry args={[6.4, 1.8, 0.2]} />
          </mesh>
          <mesh position={[0, 3.15, 0]} material={materials.butterCreamMat} castShadow>
            <boxGeometry args={[9.6, 0.55, 6.4]} />
          </mesh>
          {[-3.2, 3.2].map((dx, i) => (
            <mesh key={`mukut-d-${i}`} position={[dx, 3.65, 0]} material={materials.ivoryMat} castShadow>
              <sphereGeometry args={[1.3, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            </mesh>
          ))}
          <mesh position={[0, 3.6, 0]} material={materials.ivoryMat} castShadow>
            <sphereGeometry args={[1.7, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          </mesh>
          {/* Flagstaff & Animated Sawai Pachranga Flag */}
          <mesh position={[0, 6.2, 0]} material={materials.goldMat}>
            <cylinderGeometry args={[0.05, 0.07, 2.6, 8]} />
          </mesh>
          <mesh ref={flagRef} position={[0.75, 7.1, 0]} material={materials.goldMat}>
            <boxGeometry args={[1.5, 0.85, 0.06]} />
          </mesh>
        </group>
      </group>

      {/* =================================================================== */}
      {/* 7. SIREH DEORI EAST PALACE PORTAL (X=145.5, Z=81.0)                 */}
      {/* =================================================================== */}
      <group position={[145.5, PROMENADE_Y, 81.0]} rotation={[0, Math.PI / 2, 0]}>
        {[-4.6, 4.6].map((px, i) => (
          <mesh key={`cp-eg-p-${i}`} position={[px, 3.4, 0]} material={materials.redSandstoneMat} castShadow>
            <boxGeometry args={[1.9, 6.8, 4.4]} />
          </mesh>
        ))}
        <mesh position={[0, 6.2, 0]} material={materials.redSandstoneMat} castShadow>
          <boxGeometry args={[11.1, 1.8, 4.4]} />
        </mesh>
        <mesh position={[0, 7.45, 0]} material={materials.butterCreamMat} castShadow>
          <boxGeometry args={[11.6, 0.8, 4.8]} />
        </mesh>
        <mesh position={[0, 6.1, 2.26]}>
          <planeGeometry args={[6.6, 1.3]} />
          <meshStandardMaterial map={textures.palaceGateSign} roughness={0.45} />
        </mesh>
      </group>

      {/* =================================================================== */}
      {/* 8. INTERACTIVE GOLDEN MEDALLION RINGS FOR ALL 5 CITY PALACE SPOTS   */}
      {/* =================================================================== */}
      <instancedMesh
        ref={markerRingsRef}
        args={[undefined, materials.ringMat, cpSpots.length]}
      >
        <ringGeometry args={[0.72, 1.02, 24]} />
      </instancedMesh>
    </group>
  );
}
