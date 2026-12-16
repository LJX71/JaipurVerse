import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import {
  AMER_COURTYARD_Y,
  AMER_FORT_POS,
  AMER_PHOTO_POS,
  AMER_ROAD_SAMPLES,
  MAOTA_LAKE_POS,
  MAOTA_PHOTO_POS,
  MAOTA_WATER_Y,
  groundHeightAt,
} from '../../world/colliders';
import {
  createPatrikaFrescoTexture,
  createPromenadeStoneTexture,
  createSandstoneTexture,
} from '../../world/textures';

interface AmerFortAndMaotaProps {
  timeOfDay: TimeOfDay;
}

/**
 * Builds the continuous wide cobblestone climb road ribbon & cliffside retaining walls
 * directly from AMER_ROAD_SAMPLES so 3D visuals match physics elevation seamlessly.
 */
function buildClimbRoadGeometries(): {
  roadGeo: THREE.BufferGeometry;
  curbGeo: THREE.BufferGeometry;
} {
  const n = AMER_ROAD_SAMPLES.length;
  const halfW = 5.4;
  const curbW = 0.48;

  const roadPos = new Float32Array(n * 2 * 3);
  const roadUv = new Float32Array(n * 2 * 2);
  const roadIdx: number[] = [];

  const curbPos = new Float32Array(n * 4 * 3);
  const curbIdx: number[] = [];

  let accumDist = 0;

  for (let i = 0; i < n; i++) {
    const p = AMER_ROAD_SAMPLES[i];
    if (i > 0) {
      const prev = AMER_ROAD_SAMPLES[i - 1];
      accumDist += Math.hypot(p.x - prev.x, p.z - prev.z);
    }
    const nx = -p.tz;
    const nz = p.tx;

    const lx = p.x + nx * halfW;
    const lz = p.z + nz * halfW;
    const rx = p.x - nx * halfW;
    const rz = p.z - nz * halfW;

    const base = i * 6;
    roadPos[base] = lx;
    roadPos[base + 1] = p.y + 0.04;
    roadPos[base + 2] = lz;
    roadPos[base + 3] = rx;
    roadPos[base + 4] = p.y + 0.04;
    roadPos[base + 5] = rz;

    const uvBase = i * 4;
    roadUv[uvBase] = 0;
    roadUv[uvBase + 1] = accumDist * 0.16;
    roadUv[uvBase + 2] = 1;
    roadUv[uvBase + 3] = accumDist * 0.16;

    if (i < n - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      roadIdx.push(a, c, b, b, c, d);
    }

    // Left & right low sandstone parapet retaining walls (iconic lakeside road barrier)
    const cBase = i * 12;
    const wallTop = p.y + 0.72;
    const wallBot = p.y - 2.8;
    curbPos[cBase] = p.x + nx * (halfW + curbW);
    curbPos[cBase + 1] = wallBot;
    curbPos[cBase + 2] = p.z + nz * (halfW + curbW);
    curbPos[cBase + 3] = lx;
    curbPos[cBase + 4] = wallTop;
    curbPos[cBase + 5] = lz;

    curbPos[cBase + 6] = rx;
    curbPos[cBase + 7] = wallTop;
    curbPos[cBase + 8] = rz;
    curbPos[cBase + 9] = p.x - nx * (halfW + curbW);
    curbPos[cBase + 10] = wallBot;
    curbPos[cBase + 11] = p.z - nz * (halfW + curbW);

    if (i < n - 1) {
      const a = i * 4;
      const b = a + 1;
      const e = a + 4;
      const f = a + 5;
      curbIdx.push(a, e, b, b, e, f);

      const c = a + 2;
      const d = a + 3;
      const g = a + 6;
      const h = a + 7;
      curbIdx.push(c, g, d, d, g, h);
    }
  }

  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.BufferAttribute(roadPos, 3));
  roadGeo.setAttribute('uv', new THREE.BufferAttribute(roadUv, 2));
  roadGeo.setIndex(roadIdx);
  roadGeo.computeVertexNormals();

  const curbGeo = new THREE.BufferGeometry();
  curbGeo.setAttribute('position', new THREE.BufferAttribute(curbPos, 3));
  curbGeo.setIndex(curbIdx);
  curbGeo.computeVertexNormals();

  return { roadGeo, curbGeo };
}

function ViewfinderTripodMarker({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.78, 0]} castShadow>
        <boxGeometry args={[0.24, 0.18, 0.24]} />
        <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.78, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.14, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.85} />
      </mesh>
      {[0, 2.09, 4.18].map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * 0.16, 0.36, Math.sin(a) * 0.16]}
          rotation={[Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22]}
        >
          <cylinderGeometry args={[0.02, 0.025, 0.76, 6]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.7} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.85, 1.05, 28]} />
        <meshBasicMaterial color="#f2b866" polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
}

export function AmerFortAndMaota({ timeOfDay }: AmerFortAndMaotaProps) {
  const climbTrunkRef = useRef<THREE.InstancedMesh>(null);
  const climbCrownRef = useRef<THREE.InstancedMesh>(null);
  const climbCrownTopRef = useRef<THREE.InstancedMesh>(null);

  const textures = useMemo(() => {
    const cobble = createPromenadeStoneTexture(1, 1);
    const buffSandstone = createSandstoneTexture('#ddb177', '#c9975d', '#9b7042', 8, 2);
    const redSandstone = createSandstoneTexture('#c0624d', '#a64d3b', '#7b3529', 8, 2);
    const ganeshFresco = createPatrikaFrescoTexture('#c2410c', '#0e7490', '#f59e0b');
    return { cobble, buffSandstone, redSandstone, ganeshFresco };
  }, []);

  const materials = useMemo(() => {
    const cobbleMat = new THREE.MeshStandardMaterial({
      map: textures.cobble,
      color: '#ada296',
      roughness: 0.88,
      metalness: 0.03,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const buffMat = new THREE.MeshStandardMaterial({
      map: textures.buffSandstone,
      roughness: 0.78,
      metalness: 0.04,
    });
    const redMat = new THREE.MeshStandardMaterial({
      map: textures.redSandstone,
      roughness: 0.8,
      metalness: 0.04,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      color: '#f5efe6',
      roughness: 0.44,
      metalness: 0.08,
    });
    const mirrorMat = new THREE.MeshStandardMaterial({
      color: '#f7e9c6',
      roughness: 0.14,
      metalness: 0.9,
      emissive: new THREE.Color('#ffd380'),
      emissiveIntensity: 0.12,
    });
    const rampartMat = new THREE.MeshStandardMaterial({
      color: '#c2996d',
      roughness: 0.86,
      metalness: 0.03,
    });
    const ganeshMat = new THREE.MeshStandardMaterial({
      map: textures.ganeshFresco,
      roughness: 0.65,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: '#4e2d1a',
      roughness: 0.8,
    });
    const maotaWaterMat = new THREE.MeshPhysicalMaterial({
      color: '#116882',
      roughness: 0.12,
      metalness: 0.3,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: '#fff3d4',
      emissive: new THREE.Color('#ffba52'),
      emissiveIntensity: 0.2,
    });
    const saffronMat = new THREE.MeshStandardMaterial({
      color: '#ea580c',
      roughness: 0.78,
    });
    const gardenMat = new THREE.MeshStandardMaterial({
      color: '#2e6b34',
      roughness: 0.86,
    });
    const foliageTopMat = new THREE.MeshStandardMaterial({
      color: '#468c3d',
      roughness: 0.83,
    });
    const trunkMat = new THREE.MeshStandardMaterial({
      color: '#5a4332',
      roughness: 0.92,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#e5b84b',
      roughness: 0.28,
      metalness: 0.85,
    });

    return {
      cobbleMat,
      buffMat,
      redMat,
      marbleMat,
      mirrorMat,
      rampartMat,
      ganeshMat,
      woodMat,
      maotaWaterMat,
      lanternMat,
      saffronMat,
      gardenMat,
      foliageTopMat,
      trunkMat,
      goldMat,
    };
  }, [textures]);

  useEffect(() => {
    materials.lanternMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.2 : timeOfDay === 'sunset' ? 1.5 : 0.15;
    materials.mirrorMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 0.55 : timeOfDay === 'sunset' ? 0.3 : 0.1;
  }, [timeOfDay, materials.lanternMat, materials.mirrorMat]);

  const { roadGeo, curbGeo } = useMemo(() => buildClimbRoadGeometries(), []);

  useEffect(() => {
    return () => {
      roadGeo.dispose();
      curbGeo.dispose();
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [roadGeo, curbGeo, textures, materials]);

  // Heritage milestones / sandstone lantern posts along BOTH outer curbs of the Western Climb Road
  const roadLanterns = useMemo(() => {
    const pts: Array<{ x: number; y: number; z: number }> = [];
    for (let i = 4; i < AMER_ROAD_SAMPLES.length - 5; i += 8) {
      const p = AMER_ROAD_SAMPLES[i];
      const nx = -p.tz;
      const nz = p.tx;
      pts.push({ x: p.x + nx * 5.65, y: p.y, z: p.z + nz * 5.65 });
      if (i % 16 === 4) {
        pts.push({ x: p.x - nx * 5.65, y: p.y, z: p.z - nz * 5.65 });
      }
    }
    return pts;
  }, []);

  // Abundant shade trees lining BOTH sides of the Western Amer Road & Climb Ascent
  const climbTrees = useMemo(() => {
    const trees: Array<{ x: number; y: number; z: number; scale: number }> = [];
    for (let i = 3; i < AMER_ROAD_SAMPLES.length - 14; i += 5) {
      const p = AMER_ROAD_SAMPLES[i];
      const nx = -p.tz;
      const nz = p.tx;
      for (const side of [-1, 1]) {
        const tx = p.x + nx * side * 8.2;
        const tz = p.z + nz * side * 8.2;
        // Skip overlapping Maota Lake water ellipse or West Esplanade plaza
        const mNormX = (tx + 10) / 42;
        const mNormZ = (tz + 196) / 30;
        if (Math.hypot(mNormX, mNormZ) < 1.05) continue;
        if (tx >= -102 && tx <= -50 && tz >= -186 && tz <= -156) continue;
        const ty = p.y - 0.15;
        trees.push({ x: tx, y: ty, z: tz, scale: 0.92 + ((i + (side > 0 ? 3 : 0)) % 5) * 0.08 });
      }
    }
    return trees;
  }, []);

  useEffect(() => {
    if (!climbTrunkRef.current || !climbCrownRef.current || !climbCrownTopRef.current) return;
    const dummy = new THREE.Object3D();
    climbTrees.forEach((tr, idx) => {
      const yaw = idx * 0.7;
      dummy.position.set(tr.x, tr.y + 1.7 * tr.scale, tr.z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(tr.scale);
      dummy.updateMatrix();
      climbTrunkRef.current!.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(tr.x, tr.y + 4.0 * tr.scale, tr.z);
      dummy.scale.set(tr.scale * 1.12, tr.scale * 0.92, tr.scale * 1.12);
      dummy.updateMatrix();
      climbCrownRef.current!.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(
        tr.x + Math.cos(yaw) * 0.65 * tr.scale,
        tr.y + 5.1 * tr.scale,
        tr.z + Math.sin(yaw) * 0.65 * tr.scale,
      );
      dummy.scale.setScalar(tr.scale * 0.78);
      dummy.updateMatrix();
      climbCrownTopRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    climbTrunkRef.current.instanceMatrix.needsUpdate = true;
    climbTrunkRef.current.computeBoundingSphere();
    climbCrownRef.current.instanceMatrix.needsUpdate = true;
    climbCrownRef.current.computeBoundingSphere();
    climbCrownTopRef.current.instanceMatrix.needsUpdate = true;
    climbCrownTopRef.current.computeBoundingSphere();
  }, [climbTrees]);

  // Star-shaped Kesar Kyari angles
  const starAngles = [0, Math.PI / 4];

  return (
    <group>
      {/* 1. WESTERN COBBLESTONE CLIMB ROAD, STONE PARAPETS & DUAL-SIDE ROADSIDE TREES */}
      <mesh geometry={roadGeo} material={materials.cobbleMat} receiveShadow />
      <mesh geometry={curbGeo} material={materials.rampartMat} receiveShadow />

      <instancedMesh
        ref={climbTrunkRef}
        args={[undefined, materials.trunkMat, Math.max(1, climbTrees.length)]}
        castShadow={false}
      >
        <cylinderGeometry args={[0.22, 0.34, 3.4, 7]} />
      </instancedMesh>
      <instancedMesh
        ref={climbCrownRef}
        args={[undefined, materials.gardenMat, Math.max(1, climbTrees.length)]}
        castShadow={false}
      >
        <dodecahedronGeometry args={[1.9, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={climbCrownTopRef}
        args={[undefined, materials.foliageTopMat, Math.max(1, climbTrees.length)]}
        castShadow={false}
      >
        <dodecahedronGeometry args={[1.55, 1]} />
      </instancedMesh>

      {roadLanterns.map((pt, i) => (
        <group key={`rl-${i}`} position={[pt.x, pt.y, pt.z]}>
          <mesh position={[0, 1.4, 0]} material={materials.buffMat}>
            <cylinderGeometry args={[0.14, 0.2, 2.8, 8]} />
          </mesh>
          <mesh position={[0, 2.95, 0]} material={materials.lanternMat}>
            <cylinderGeometry args={[0.2, 0.16, 0.36, 6]} />
          </mesh>
          <mesh position={[0, 3.22, 0]} material={materials.redMat}>
            <coneGeometry args={[0.28, 0.24, 6]} />
          </mesh>
        </group>
      ))}

      {/* 2. MAOTA LAKE, DILARAM BAGH ARCADED TERRACE WALL & WATER-EDGE CHHATRI */}
      <group position={[MAOTA_LAKE_POS.x, 0, MAOTA_LAKE_POS.z]}>
        {/* Submerged deep lakebed */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]} scale={[43, 31, 1]}>
          <circleGeometry args={[1, 36]} />
          <meshStandardMaterial color="#072c40" roughness={0.95} />
        </mesh>
        {/* Emerald-sapphire Maota Lake water */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, MAOTA_WATER_Y, 0]}
          scale={[40, 28, 1]}
          material={materials.maotaWaterMat}
          receiveShadow
        >
          <circleGeometry args={[1, 36]} />
        </mesh>

        {/* Star-shaped Kesar Kyari Saffron Garden floating on Maota Lake */}
        <group position={[2, MAOTA_WATER_Y + 0.08, -2]}>
          {starAngles.map((ang, i) => (
            <group key={`star-${i}`} rotation={[0, ang, 0]}>
              <mesh position={[0, 0.18, 0]} material={materials.buffMat} receiveShadow>
                <boxGeometry args={[17.5, 0.48, 17.5]} />
              </mesh>
              <mesh position={[0, 0.44, 0]} material={materials.gardenMat} receiveShadow>
                <boxGeometry args={[16.2, 0.12, 16.2]} />
              </mesh>
              <mesh position={[0, 0.52, 0]} material={materials.saffronMat}>
                <boxGeometry args={[11.2, 0.12, 11.2]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.72, 0]} material={materials.marbleMat}>
            <cylinderGeometry args={[2.1, 2.3, 0.45, 8]} />
          </mesh>
          <mesh position={[0, 2.35, 0]} material={materials.marbleMat}>
            <sphereGeometry args={[1.35, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          </mesh>
          {[0, 1.57, 3.14, 4.71].map((ca, ci) => (
            <mesh
              key={`cyp-${ci}`}
              position={[Math.cos(ca) * 6.8, 1.5, Math.sin(ca) * 6.8]}
              material={materials.gardenMat}
              castShadow
            >
              <coneGeometry args={[0.75, 2.2, 7]} />
            </mesh>
          ))}
        </group>

        {/* Terracotta & Ochre Arcaded Lakeside Wall along North-West Dilaram Bagh Shore (per Ref Photo) */}
        <group position={[-12, MAOTA_WATER_Y, -24]} rotation={[0, 0.24, 0]}>
          <mesh position={[0, 2.3, 0]} material={materials.redMat} castShadow receiveShadow>
            <boxGeometry args={[52, 4.6, 2.2]} />
          </mesh>
          <mesh position={[0, 4.75, 0]} material={materials.buffMat}>
            <boxGeometry args={[52.6, 0.45, 2.5]} />
          </mesh>
          {/* Decorative blind wall niches */}
          {[-20, -14, -8, -2, 4, 10, 16, 22].map((nx, ni) => (
            <mesh key={`dn-${ni}`} position={[nx, 2.0, 1.15]} material={materials.buffMat}>
              <boxGeometry args={[3.4, 2.8, 0.18]} />
            </mesh>
          ))}
          {/* Corner Water-Edge White & Ochre Domed Chhatri Pavilion */}
          <group position={[-25, 4.8, 0.4]}>
            <mesh position={[0, -2.4, 0]} material={materials.redMat} castShadow>
              <cylinderGeometry args={[2.5, 2.8, 5.2, 8]} />
            </mesh>
            {[0, 1.57, 3.14, 4.71].map((a, pi) => (
              <mesh
                key={`wc-${pi}`}
                position={[Math.cos(a) * 1.5, 1.2, Math.sin(a) * 1.5]}
                material={materials.marbleMat}
              >
                <cylinderGeometry args={[0.16, 0.2, 2.4, 8]} />
              </mesh>
            ))}
            <mesh position={[0, 2.5, 0]} material={materials.buffMat}>
              <cylinderGeometry args={[2.3, 2.1, 0.4, 8]} />
            </mesh>
            <mesh position={[0, 3.0, 0]} material={materials.marbleMat}>
              <sphereGeometry args={[1.65, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            </mesh>
          </group>
        </group>

        {/* Stone causeway linking Kesar Kyari toward Maota West Esplanade */}
        <mesh position={[-22, MAOTA_WATER_Y + 0.18, 12]} rotation={[0, -0.4, 0]} material={materials.buffMat}>
          <boxGeometry args={[30, 0.55, 2.6]} />
        </mesh>
      </group>

      {/* Maota Lake Western & Dilaram Bagh Viewing Esplanade (X: -102..-50, Z: -186..-156, Y = 2.3) */}
      <group>
        <mesh position={[-76, 1.15, -171]} material={materials.buffMat} receiveShadow>
          <boxGeometry args={[52, 2.3, 30]} />
        </mesh>
        {/* Seamless flush sandstone entry apron joining lakeside Amer Road (-114..-102) */}
        <mesh position={[-108, 1.15, -169]} material={materials.cobbleMat} receiveShadow>
          <boxGeometry args={[12, 2.3, 26]} />
        </mesh>
        {/* Ghat steps descending cleanly into Maota Lake on East Edge (X = -50) */}
        {[0, 1, 2].map((s) => (
          <mesh
            key={`ghat-${s}`}
            position={[-49.5 + s * 0.75, 1.9 - s * 0.3, -173]}
            material={materials.redMat}
          >
            <boxGeometry args={[0.9, 0.35, 24]} />
          </mesh>
        ))}
        {/* Lakeside viewing sandstone Chhatri pavilion on West Esplanade */}
        <group position={[-86, 2.3, -163]}>
          {[-1.5, 1.5].map((px) =>
            [-1.5, 1.5].map((pz) => (
              <mesh
                key={`mc-${px}-${pz}`}
                position={[px, 1.4, pz]}
                material={materials.marbleMat}
                castShadow
              >
                <cylinderGeometry args={[0.15, 0.18, 2.8, 8]} />
              </mesh>
            )),
          )}
          <mesh position={[0, 2.9, 0]} material={materials.buffMat} castShadow>
            <boxGeometry args={[3.9, 0.34, 3.9]} />
          </mesh>
          <mesh position={[0, 3.3, 0]} material={materials.marbleMat}>
            <sphereGeometry args={[1.65, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          </mesh>
        </group>
        <ViewfinderTripodMarker position={[MAOTA_PHOTO_POS.x, MAOTA_PHOTO_POS.y, MAOTA_PHOTO_POS.z]} />
      </group>

      {/* 3. SWEEPING DIAGONAL FORTIFICATION RAMPARTS & SENTRY BASTIONS (matching Ref Photo ascent) */}
      {[
        { x: -56, y: 6.5, z: -222, rot: 0.34, len: 54, h: 6.2 },
        { x: -12, y: 12.2, z: -236, rot: 0.3, len: 62, h: 6.8 },
        { x: 34, y: 18.0, z: -256, rot: 0.42, len: 48, h: 7.4 },
        { x: -64, y: 15.8, z: -268, rot: -0.35, len: 54, h: 7.5 },
        { x: 64, y: 16.0, z: -232, rot: -0.48, len: 48, h: 6.8 },
      ].map((wall, idx) => (
        <group key={`ramp-${idx}`} position={[wall.x, wall.y, wall.z]} rotation={[0, wall.rot, 0]}>
          <mesh position={[0, wall.h * 0.5, 0]} material={materials.rampartMat} castShadow receiveShadow>
            <boxGeometry args={[wall.len, wall.h, 3.0]} />
          </mesh>
          <mesh position={[0, wall.h + 0.42, 0]} material={materials.buffMat}>
            <boxGeometry args={[wall.len + 0.8, 0.9, 3.4]} />
          </mesh>
          {/* Watchtower bastion with domed cupola */}
          <mesh position={[wall.len * 0.46, wall.h * 0.64, 0]} material={materials.buffMat} castShadow>
            <cylinderGeometry args={[3.1, 3.7, wall.h * 1.38, 10]} />
          </mesh>
          <mesh position={[wall.len * 0.46, wall.h * 1.34, 0]} material={materials.marbleMat}>
            <sphereGeometry args={[2.5, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          </mesh>
        </group>
      ))}

      {/* JAIGARH FORT CROWN ON UPPER GREEN RIDGE BEHIND AMER FORT (Ref Photo Top-Left Crest) */}
      <group position={[-60, 44.5, -386]} rotation={[0, 0.14, 0]}>
        <mesh position={[0, 3.4, 0]} material={materials.rampartMat} castShadow>
          <boxGeometry args={[108, 6.8, 12]} />
        </mesh>
        <mesh position={[0, 7.1, 0]} material={materials.buffMat}>
          <boxGeometry args={[110, 0.9, 13.2]} />
        </mesh>
        {/* Diya Burj Watchtower & Corner Chhatris */}
        {[-44, -14, 18, 46].map((jx, ji) => (
          <group key={`jg-${ji}`} position={[jx, 0, 5.2]}>
            <mesh position={[0, 4.4, 0]} material={materials.buffMat}>
              <cylinderGeometry args={[3.2, 3.8, 8.8, 10]} />
            </mesh>
            <mesh position={[0, 9.2, 0]} material={materials.marbleMat}>
              <sphereGeometry args={[2.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. MONUMENTAL AMER FORT GOLDEN-BUFF UPPER PALACE CREST + 6 CHHATRI TURRET TOWERS + JALEB CHOWK */}
      <group>
        {/* Towering Hilltop Bedrock Retaining Plinth rising steeply above Maota Lake */}
        <mesh position={[1, AMER_COURTYARD_Y * 0.5 - 0.1, -300]} material={materials.rampartMat} receiveShadow>
          <boxGeometry args={[86, AMER_COURTYARD_Y, 78]} />
        </mesh>
        {/* Walkable & Drivable Jaleb Chowk Courtyard Paving */}
        <mesh position={[1, AMER_COURTYARD_Y - 0.06, -300]} material={materials.cobbleMat} receiveShadow>
          <boxGeometry args={[76, 0.14, 72]} />
        </mesh>

        {/* ICONIC WIDE SOUTH-FACING UPPER PALACE FACADE OVERLOOKING MAOTA LAKE & MAN SAGAR (Ref Photo Match) */}
        <group position={[1, AMER_COURTYARD_Y, -266.5]}>
          {/* Main golden-buff sandstone upper palace facade wall (76m monumental span!) */}
          <mesh position={[0, 8.6, 0]} material={materials.buffMat} castShadow receiveShadow>
            <boxGeometry args={[78, 17.2, 6.2]} />
          </mesh>
          {/* Stepped palace wing extension on left/west ridge (Sukh Niwas / Zenana terrace) */}
          <mesh position={[-46, 5.4, -4.5]} material={materials.buffMat} castShadow receiveShadow>
            <boxGeometry args={[20, 10.8, 11]} />
          </mesh>
          <mesh position={[-46, 11.1, -4.5]} material={materials.marbleMat}>
            <boxGeometry args={[20.8, 0.48, 11.8]} />
          </mesh>

          {/* White chunam stringcourse moldings & overhanging chhajja eaves */}
          <mesh position={[0, 5.8, 0.2]} material={materials.marbleMat}>
            <boxGeometry args={[79, 0.42, 6.9]} />
          </mesh>
          <mesh position={[0, 11.4, 0.2]} material={materials.marbleMat}>
            <boxGeometry args={[79, 0.42, 6.9]} />
          </mesh>
          <mesh position={[0, 17.35, 0.2]} material={materials.marbleMat}>
            <boxGeometry args={[79.6, 0.62, 7.2]} />
          </mesh>

          {/* Vertical recessed sandstone colonnade & jharokha gallery across the entire south face */}
          {[-34, -27, -20, -13, -6, 1, 8, 15, 22, 29, 36].map((bx, bi) => (
            <group key={`pal-bay-${bi}`} position={[bx, 0, 3.15]}>
              <mesh position={[0, 3.1, 0]} material={materials.redMat}>
                <boxGeometry args={[3.6, 4.4, 0.32]} />
              </mesh>
              <mesh position={[0, 8.5, 0]} material={materials.redMat}>
                <boxGeometry args={[3.6, 4.0, 0.32]} />
              </mesh>
              <mesh position={[0, 14.3, 0]} material={materials.marbleMat}>
                <boxGeometry args={[4.1, 3.6, 0.38]} />
              </mesh>
            </group>
          ))}

          {/* SIX PROMINENT OCTAGONAL TURRET TOWERS TOPPED WITH DOMED WHITE CHHATRIS */}
          {[-35, -21, -7, 7, 21, 35].map((tx, ti) => (
            <group key={`turret-${ti}`} position={[tx, 0, 1.55]}>
              <mesh position={[0, 9.2, 0]} material={materials.buffMat} castShadow receiveShadow>
                <cylinderGeometry args={[3.25, 3.7, 18.4, 8]} />
              </mesh>
              <mesh position={[0, 18.6, 0]} material={materials.marbleMat}>
                <cylinderGeometry args={[3.6, 3.4, 0.55, 8]} />
              </mesh>
              {[0, 1, 2, 3, 4, 5].map((pi) => {
                const a = (pi / 6) * Math.PI * 2;
                return (
                  <mesh
                    key={`tp-${pi}`}
                    position={[Math.cos(a) * 2.2, 20.2, Math.sin(a) * 2.2]}
                    material={materials.marbleMat}
                  >
                    <cylinderGeometry args={[0.17, 0.21, 2.9, 6]} />
                  </mesh>
                );
              })}
              <mesh position={[0, 21.75, 0]} material={materials.buffMat}>
                <cylinderGeometry args={[2.65, 3.3, 0.48, 8]} />
              </mesh>
              <mesh position={[0, 22.3, 0]} material={materials.marbleMat} castShadow>
                <sphereGeometry args={[2.25, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              </mesh>
              <mesh position={[0, 24.65, 0]} material={materials.goldMat}>
                <coneGeometry args={[0.2, 1.05, 8]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Suraj Pol (Sun Gate) East Monumental Entrance at X=34, Z=-299.5 */}
        <group position={[34, AMER_COURTYARD_Y, -299.5]}>
          <mesh position={[0, 5.2, -20.5]} material={materials.buffMat} castShadow receiveShadow>
            <boxGeometry args={[5.8, 10.4, 29]} />
          </mesh>
          <mesh position={[0, 5.2, 20.5]} material={materials.buffMat} castShadow receiveShadow>
            <boxGeometry args={[5.8, 10.4, 29]} />
          </mesh>
          <mesh position={[0, 8.6, 0]} material={materials.buffMat} castShadow>
            <boxGeometry args={[5.5, 5.8, 12.2]} />
          </mesh>
          <mesh position={[0, 11.7, 0]} material={materials.marbleMat}>
            <boxGeometry args={[6.2, 0.48, 72]} />
          </mesh>
          {[-4.4, 4.4].map((cz, ci) => (
            <group key={`sp-${ci}`} position={[0, 12.0, cz]}>
              <mesh position={[0, 1.35, 0]} material={materials.marbleMat}>
                <cylinderGeometry args={[1.4, 1.55, 2.5, 8]} />
              </mesh>
              <mesh position={[0, 2.8, 0]} material={materials.marbleMat}>
                <sphereGeometry args={[1.55, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              </mesh>
            </group>
          ))}
          <mesh position={[-2.2, 2.6, -4.6]} rotation={[0, 0.25, 0]} material={materials.woodMat}>
            <boxGeometry args={[0.25, 5.2, 2.5]} />
          </mesh>
          <mesh position={[-2.2, 2.6, 4.6]} rotation={[0, -0.25, 0]} material={materials.woodMat}>
            <boxGeometry args={[0.25, 5.2, 2.5]} />
          </mesh>
        </group>

        {/* North Jaleb Chowk Arched Colonnade Wing */}
        <group position={[1, AMER_COURTYARD_Y, -334.0]}>
          <mesh position={[0, 4.5, 0]} material={materials.buffMat} castShadow receiveShadow>
            <boxGeometry args={[72, 9.0, 5.6]} />
          </mesh>
          <mesh position={[0, 9.2, 0]} material={materials.marbleMat}>
            <boxGeometry args={[72.8, 0.48, 6.2]} />
          </mesh>
          {[-30, -22, -14, -6, 2, 10, 18, 26].map((bx, bi) => (
            <mesh key={`bay-${bi}`} position={[bx, 2.3, 2.85]} material={materials.redMat}>
              <boxGeometry args={[5.4, 4.0, 0.28]} />
            </mesh>
          ))}
        </group>

        {/* Diwan-i-Aam (Hall of Public Audience) on North-West Terrace */}
        <group position={[-10, AMER_COURTYARD_Y, -323]}>
          <mesh position={[0, 0.45, 0]} material={materials.redMat} receiveShadow>
            <boxGeometry args={[22, 0.9, 10]} />
          </mesh>
          {[-9, -4.5, 0, 4.5, 9].map((px) =>
            [-3.4, 3.4].map((pz) => (
              <mesh
                key={`dia-${px}-${pz}`}
                position={[px, 3.1, pz]}
                material={px === 0 || Math.abs(px) === 9 ? materials.redMat : materials.marbleMat}
                castShadow
              >
                <cylinderGeometry args={[0.32, 0.38, 4.4, 8]} />
              </mesh>
            )),
          )}
          <mesh position={[0, 5.5, 0]} material={materials.buffMat} castShadow>
            <boxGeometry args={[23, 0.8, 11]} />
          </mesh>
          <mesh position={[0, 6.2, 0]} material={materials.marbleMat}>
            <boxGeometry args={[23.8, 0.4, 11.8]} />
          </mesh>
        </group>

        {/* Richly Painted Ganesh Pol Gateway (West end of Jaleb Chowk at X = -33.5, Z = -299) */}
        <group position={[-33.5, AMER_COURTYARD_Y, -299]}>
          <mesh position={[0, 6.5, 0]} material={materials.buffMat} castShadow receiveShadow>
            <boxGeometry args={[6.8, 13.0, 66]} />
          </mesh>
          <mesh position={[3.5, 5.4, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.ganeshMat}>
            <planeGeometry args={[13.6, 10.2]} />
          </mesh>
          <mesh position={[3.6, 3.0, 0]} material={materials.woodMat}>
            <boxGeometry args={[0.25, 5.4, 4.8]} />
          </mesh>
          <mesh position={[1.5, 13.6, 0]} material={materials.marbleMat}>
            <boxGeometry args={[4.4, 1.5, 17]} />
          </mesh>
          {[-5.5, 0, 5.5].map((dz, di) => (
            <mesh key={`gp-dome-${di}`} position={[1.5, 14.9, dz]} material={materials.marbleMat}>
              <sphereGeometry args={[1.55, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            </mesh>
          ))}
        </group>

        {/* Sheesh Mahal (Mirror Palace) Upper Pavilion inside Upper Palace Terrace */}
        <group position={[-10, AMER_COURTYARD_Y, -276]}>
          <mesh position={[0, 4.6, 0]} material={materials.marbleMat} castShadow receiveShadow>
            <boxGeometry args={[24, 9.2, 6]} />
          </mesh>
          {[-7.5, 0, 7.5].map((sx, si) => (
            <mesh key={`sm-${si}`} position={[sx, 3.8, -3.1]} material={materials.mirrorMat}>
              <boxGeometry args={[4.2, 5.2, 0.2]} />
            </mesh>
          ))}
          <mesh position={[0, 10.4, 0]} material={materials.mirrorMat}>
            <sphereGeometry args={[3.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          </mesh>
        </group>

        {/* Amer Fort Photo Viewfinder Spot */}
        <ViewfinderTripodMarker position={[AMER_PHOTO_POS.x, AMER_PHOTO_POS.y, AMER_PHOTO_POS.z]} />
      </group>

      {/* Reference origin helper anchor (unused transform reference) */}
      <group position={[AMER_FORT_POS.x, groundHeightAt(AMER_FORT_POS.x, AMER_FORT_POS.z), AMER_FORT_POS.z]} />
    </group>
  );
}
