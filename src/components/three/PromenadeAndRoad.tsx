import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import {
  BENCH_POSITIONS,
  PIER_POS,
  PROMENADE_Y,
  ROAD_Y,
  STREETLIGHT_POSITIONS,
  TREE_POSITIONS,
} from '../../world/colliders';
import {
  createAsphaltTexture,
  createDiagonalTerraceTexture,
  createJaaliBalustradeTexture,
  createPromenadeStoneTexture,
  createSandstoneTexture,
} from '../../world/textures';

interface PromenadeAndRoadProps {
  timeOfDay: TimeOfDay;
}

/**
 * Multi-part Rajasthani Shade Tree (Neem / Ashoka) with grounded bottom-center pivot.
 */
function PromenadeTree({
  position,
  scale,
  trunkMat,
  leafMat,
  leafAltMat,
}: {
  position: [number, number, number];
  scale: number;
  trunkMat: THREE.Material;
  leafMat: THREE.Material;
  leafAltMat: THREE.Material;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Tree pit planter ring */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[1.05, 1.12, 0.28, 12]} />
        <meshStandardMaterial color="#b96d5c" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 0.18, 12]} />
        <meshStandardMaterial color="#4e3d2d" roughness={0.95} />
      </mesh>

      {/* Main trunk + angled primary branches */}
      <mesh position={[0, 1.75, 0]} material={trunkMat} castShadow>
        <cylinderGeometry args={[0.2, 0.34, 3.5, 8]} />
      </mesh>
      <mesh position={[0.48, 3.2, 0.2]} rotation={[0.2, 0, -0.45]} material={trunkMat} castShadow>
        <cylinderGeometry args={[0.11, 0.18, 1.8, 7]} />
      </mesh>
      <mesh position={[-0.45, 3.3, -0.2]} rotation={[-0.2, 0, 0.42]} material={trunkMat} castShadow>
        <cylinderGeometry args={[0.1, 0.17, 1.7, 7]} />
      </mesh>

      {/* Multi-cluster layered neem/ashoka foliage crown */}
      <mesh position={[0, 4.75, 0]} material={leafMat} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.9, 1]} />
      </mesh>
      <mesh position={[1.2, 4.1, 0.58]} material={leafAltMat} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.4, 1]} />
      </mesh>
      <mesh position={[-1.15, 4.2, -0.48]} material={leafMat} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.35, 1]} />
      </mesh>
      <mesh position={[0.2, 4.0, -1.05]} material={leafAltMat} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.22, 1]} />
      </mesh>
      <mesh position={[-0.25, 4.1, 1.02]} material={leafMat} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.18, 1]} />
      </mesh>
      <mesh position={[0.12, 5.55, -0.35]} material={leafAltMat} castShadow>
        <dodecahedronGeometry args={[1.32, 1]} />
      </mesh>
    </group>
  );
}

/**
 * Carved pink-sandstone lakeside bench.
 */
function SandstoneBench({
  position,
  stoneMat,
  trimMat,
}: {
  position: [number, number, number];
  stoneMat: THREE.Material;
  trimMat: THREE.Material;
}) {
  return (
    <group position={position}>
      {/* Two carved side legs */}
      <mesh position={[-0.88, 0.24, 0]} material={stoneMat} castShadow receiveShadow>
        <boxGeometry args={[0.18, 0.48, 0.62]} />
      </mesh>
      <mesh position={[0.88, 0.24, 0]} material={stoneMat} castShadow receiveShadow>
        <boxGeometry args={[0.18, 0.48, 0.62]} />
      </mesh>
      {/* Seat slab */}
      <mesh position={[0, 0.5, 0]} material={trimMat} castShadow receiveShadow>
        <boxGeometry args={[2.18, 0.1, 0.68]} />
      </mesh>
      {/* Backrest facing lake (-Z) */}
      <mesh position={[0, 0.86, 0.28]} material={stoneMat} castShadow receiveShadow>
        <boxGeometry args={[2.12, 0.56, 0.1]} />
      </mesh>
    </group>
  );
}

/**
 * Ornate Jaipur cast-iron heritage streetlight.
 */
function HeritageStreetlight({
  position,
  ironMat,
  lanternMat,
}: {
  position: [number, number, number];
  ironMat: THREE.Material;
  lanternMat: THREE.MeshStandardMaterial;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} material={ironMat}>
        <cylinderGeometry args={[0.18, 0.26, 0.7, 8]} />
      </mesh>
      <mesh position={[0, 2.35, 0]} material={ironMat}>
        <cylinderGeometry args={[0.07, 0.12, 3.6, 8]} />
      </mesh>
      {/* Twin lantern crossarm */}
      <mesh position={[0, 4.05, 0]} material={ironMat}>
        <boxGeometry args={[1.05, 0.08, 0.08]} />
      </mesh>
      {[-0.45, 0.45].map((lx, idx) => (
        <group key={idx} position={[lx, 4.3, 0]}>
          <mesh material={lanternMat}>
            <cylinderGeometry args={[0.14, 0.1, 0.32, 6]} />
          </mesh>
          <mesh position={[0, 0.22, 0]} material={ironMat}>
            <coneGeometry args={[0.2, 0.2, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Balustrade segment with carved Jaipur pink-sandstone Jaali screen and turned posts (Ref Photo 1).
 */
function JaaliBalustradeRun({
  start,
  end,
  y,
  jaaliMat,
  railMat,
}: {
  start: [number, number];
  end: [number, number];
  y: number;
  jaaliMat: THREE.Material;
  railMat: THREE.Material;
}) {
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const cx = (start[0] + end[0]) * 0.5;
  const cz = (start[1] + end[1]) * 0.5;

  const postCount = Math.max(2, Math.round(length / 3.2) + 1);
  const posts = Array.from({ length: postCount }, (_, i) => {
    const t = i / (postCount - 1) - 0.5;
    return t * length;
  });

  return (
    <group position={[cx, y, cz]} rotation={[0, angle - Math.PI / 2, 0]}>
      {/* Lower curb */}
      <mesh position={[0, 0.14, 0]} material={railMat} receiveShadow>
        <boxGeometry args={[length, 0.28, 0.26]} />
      </mesh>
      {/* Carved Jaali lattice panel */}
      <mesh position={[0, 0.58, 0]} material={jaaliMat}>
        <boxGeometry args={[length - 0.1, 0.64, 0.1]} />
      </mesh>
      {/* Top handrail */}
      <mesh position={[0, 0.96, 0]} material={railMat} receiveShadow>
        <boxGeometry args={[length + 0.12, 0.13, 0.28]} />
      </mesh>
      {/* Turned sandstone pillars */}
      {posts.map((px, i) => (
        <group key={i} position={[px, 0, 0]}>
          <mesh position={[0, 0.56, 0]} material={railMat}>
            <boxGeometry args={[0.26, 1.12, 0.3]} />
          </mesh>
          <mesh position={[0, 1.2, 0]} material={railMat}>
            <sphereGeometry args={[0.1, 8, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function PromenadeAndRoad({ timeOfDay }: PromenadeAndRoadProps) {
  const dividerRef = useRef<THREE.InstancedMesh>(null);
  const poleShaftRef = useRef<THREE.InstancedMesh>(null);
  const poleArmRef = useRef<THREE.InstancedMesh>(null);
  const poleWireRef = useRef<THREE.InstancedMesh>(null);

  const textures = useMemo(() => {
    const promenadeTex = createPromenadeStoneTexture(34, 4);
    const terraceTex = createDiagonalTerraceTexture(5, 3);
    const asphaltTex = createAsphaltTexture(32, 3);
    const pinkStoneTex = createSandstoneTexture('#cf8174', '#be6d60', '#965146', 14, 2);
    const jaali = createJaaliBalustradeTexture();
    return { promenadeTex, terraceTex, asphaltTex, pinkStoneTex, jaali };
  }, []);

  const materials = useMemo(() => {
    const promenadeMat = new THREE.MeshStandardMaterial({
      map: textures.promenadeTex,
      roughness: 0.85,
      metalness: 0.02,
    });
    const terraceMat = new THREE.MeshStandardMaterial({
      map: textures.terraceTex,
      roughness: 0.72,
      metalness: 0.04,
    });
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: textures.asphaltTex,
      roughness: 0.88,
      metalness: 0.04,
    });
    const pinkWallMat = new THREE.MeshStandardMaterial({
      map: textures.pinkStoneTex,
      roughness: 0.84,
      metalness: 0.03,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: '#d48275',
      roughness: 0.78,
      metalness: 0.04,
    });
    const jaaliMat = new THREE.MeshStandardMaterial({
      map: textures.jaali.map,
      alphaMap: textures.jaali.alphaMap,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.8,
    });
    const benchTrimMat = new THREE.MeshStandardMaterial({
      color: '#e6beaa',
      roughness: 0.7,
    });
    const ironMat = new THREE.MeshStandardMaterial({
      color: '#22282d',
      roughness: 0.42,
      metalness: 0.75,
    });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: '#fff2cf',
      emissive: new THREE.Color('#ffba52'),
      emissiveIntensity: 0.15,
      roughness: 0.25,
    });
    const trunkMat = new THREE.MeshStandardMaterial({
      color: '#5a4332',
      roughness: 0.92,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#34632c',
      roughness: 0.84,
    });
    const leafAltMat = new THREE.MeshStandardMaterial({
      color: '#467a36',
      roughness: 0.84,
    });
    const whiteTrimMat = new THREE.MeshStandardMaterial({
      color: '#f5efe6',
      roughness: 0.65,
    });
    const dividerMat = new THREE.MeshStandardMaterial({ roughness: 0.72 });
    const poleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.85 });
    const poleArmMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.6, metalness: 0.5 });
    const wireMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: '#e5e2dc',
      roughness: 0.75,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    return {
      promenadeMat,
      terraceMat,
      asphaltMat,
      pinkWallMat,
      railMat,
      jaaliMat,
      benchTrimMat,
      ironMat,
      lanternMat,
      trunkMat,
      leafMat,
      leafAltMat,
      whiteTrimMat,
      dividerMat,
      poleMat,
      poleArmMat,
      wireMat,
      stripeMat,
    };
  }, [textures]);

  useEffect(() => {
    materials.lanternMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.0 : timeOfDay === 'sunset' ? 1.4 : 0.1;
  }, [timeOfDay, materials.lanternMat]);

  useEffect(() => {
    return () => {
      textures.promenadeTex.dispose();
      textures.terraceTex.dispose();
      textures.asphaltTex.dispose();
      textures.pinkStoneTex.dispose();
      textures.jaali.map.dispose();
      textures.jaali.alphaMap.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  // Concrete median divider blocks along broad Amer Road centerline (leaving U-turn, Garage driveway & cafe crossing gaps)
  const dividerBlocks = useMemo(() => {
    const arr: number[] = [];
    for (let x = -162; x <= 144; x += 2.3) {
      if (
        Math.abs(x) < 5.5 ||
        (x >= 1 && x <= 34) ||
        Math.abs(x - 59.5) < 5.5 ||
        Math.abs(x - 130) < 6.0
      ) {
        continue;
      }
      arr.push(x);
    }
    return arr;
  }, []);

  // Roadside utility electricity poles along south Amer Road sidewalk
  const electricPoles = useMemo(() => {
    const arr: number[] = [];
    for (let x = -152; x <= 116; x += 36) arr.push(x);
    return arr;
  }, []);

  // Jaipur Pink-City arcade bays along the south edge (skipping Garage X: 2..34 & cafe_jal_mahal X: 54..65)
  const arcadeBays = useMemo(() => {
    const arr: number[] = [];
    for (let x = -160; x <= 145; x += 10) {
      if ((x > -1 && x < 36) || (x > 52 && x < 67)) continue;
      arr.push(x);
    }
    return arr;
  }, []);

  // Only render Jal Mahal waterfront trees/lamps here; city trees & lamps are rendered in PinkCityDistrict
  const waterfrontTrees = useMemo(() => TREE_POSITIONS.filter((t) => t.z < 50), []);
  const waterfrontLamps = useMemo(() => STREETLIGHT_POSITIONS.filter((l) => l.z < 50), []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (dividerRef.current) {
      const cYellow = new THREE.Color('#eab308');
      const cDark = new THREE.Color('#26292e');
      dividerBlocks.forEach((dx, idx) => {
        dummy.position.set(dx, ROAD_Y + 0.17, 33.1);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        dividerRef.current!.setMatrixAt(idx, dummy.matrix);
        dividerRef.current!.setColorAt(idx, idx % 2 === 0 ? cYellow : cDark);
      });
      dividerRef.current.instanceMatrix.needsUpdate = true;
      if (dividerRef.current.instanceColor) dividerRef.current.instanceColor.needsUpdate = true;
      dividerRef.current.computeBoundingSphere();
    }

    if (poleShaftRef.current && poleArmRef.current && poleWireRef.current) {
      electricPoles.forEach((px, idx) => {
        dummy.position.set(px, PROMENADE_Y + 3.3, 41.2);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poleShaftRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(px, PROMENADE_Y + 6.1, 40.85);
        dummy.updateMatrix();
        poleArmRef.current!.setMatrixAt(idx, dummy.matrix);

        if (idx < electricPoles.length - 1) {
          dummy.position.set(px + 18, PROMENADE_Y + 6.15, 40.4);
          dummy.updateMatrix();
          poleWireRef.current!.setMatrixAt(idx * 2, dummy.matrix);

          dummy.position.set(px + 18, PROMENADE_Y + 6.15, 41.3);
          dummy.updateMatrix();
          poleWireRef.current!.setMatrixAt(idx * 2 + 1, dummy.matrix);
        }
      });
      poleShaftRef.current.instanceMatrix.needsUpdate = true;
      poleShaftRef.current.computeBoundingSphere();
      poleArmRef.current.instanceMatrix.needsUpdate = true;
      poleArmRef.current.computeBoundingSphere();
      poleWireRef.current.instanceMatrix.needsUpdate = true;
      poleWireRef.current.computeBoundingSphere();
    }
  }, [dividerBlocks, electricPoles]);

  return (
    <group>
      {/* 1. Left Waterfront Viewing Pier / Pavilion in Man Sagar Lake (from Ref Photo 1) */}
      <group position={[PIER_POS.x, 0, PIER_POS.z]}>
        {[-6.5, 0, 6.5].map((px, i) =>
          [-3.2, 3.2].map((pz, j) => (
            <mesh key={`${i}-${j}`} position={[px, 1.35, pz]} material={materials.pinkWallMat} castShadow>
              <boxGeometry args={[1.35, 3.6, 1.35]} />
            </mesh>
          )),
        )}
        <mesh position={[0, 3.25, 0]} material={materials.pinkWallMat} castShadow receiveShadow>
          <boxGeometry args={[15.8, 0.75, 9.2]} />
        </mesh>
        <mesh position={[0, 3.78, 0]} material={materials.benchTrimMat}>
          <boxGeometry args={[16.5, 0.28, 9.8]} />
        </mesh>
        <mesh position={[0, 4.25, 0]} material={materials.railMat}>
          <boxGeometry args={[15.8, 0.5, 9.0]} />
        </mesh>
      </group>

      {/* 2. Continuous Stone Lakeside Embankment Wall (closed behind Jal Mahal across X: -165..190) */}
      <mesh position={[12.5, 0.25, 11.7]} material={materials.pinkWallMat} receiveShadow>
        <boxGeometry args={[355, 3.2, 1.4]} />
      </mesh>

      {/* 3. Continuous Pedestrian Promenade Esplanade (Z: 12.2 to 26.0, X: -165..188) */}
      <mesh
        position={[11.5, PROMENADE_Y - 0.15, 19.1]}
        material={materials.promenadeMat}
        receiveShadow
      >
        <boxGeometry args={[353, 0.3, 13.8]} />
      </mesh>

      {/* 4. Three Diagonal-Tiled Jutting Viewing Terraces (matching Ref Photo 1 IMG_9100) */}
      {[
        { x: 0, w: 16.0, d: 3.6, z: 11.8 },
        { x: -33, w: 14.0, d: 3.1, z: 11.95 },
        { x: 35, w: 14.0, d: 3.1, z: 11.95 },
      ].map((t, idx) => (
        <group key={idx}>
          <mesh
            position={[t.x, PROMENADE_Y - 0.11, t.z]}
            material={materials.terraceMat}
            receiveShadow
          >
            <boxGeometry args={[t.w, 0.3, t.d]} />
          </mesh>
          <JaaliBalustradeRun
            start={[t.x - t.w * 0.5, t.z - t.d * 0.5 + 0.15]}
            end={[t.x + t.w * 0.5, t.z - t.d * 0.5 + 0.15]}
            y={PROMENADE_Y + 0.04}
            jaaliMat={materials.jaaliMat}
            railMat={materials.railMat}
          />
          <JaaliBalustradeRun
            start={[t.x - t.w * 0.5, t.z - t.d * 0.5 + 0.15]}
            end={[t.x - t.w * 0.5, 12.4]}
            y={PROMENADE_Y + 0.04}
            jaaliMat={materials.jaaliMat}
            railMat={materials.railMat}
          />
          <JaaliBalustradeRun
            start={[t.x + t.w * 0.5, t.z - t.d * 0.5 + 0.15]}
            end={[t.x + t.w * 0.5, 12.4]}
            y={PROMENADE_Y + 0.04}
            jaaliMat={materials.jaaliMat}
            railMat={materials.railMat}
          />
        </group>
      ))}

      {/* Main Promenade Jaali Balustrades continuous along Man Sagar shore */}
      <JaaliBalustradeRun start={[-164, 12.4]} end={[-40, 12.4]} y={PROMENADE_Y} jaaliMat={materials.jaaliMat} railMat={materials.railMat} />
      <JaaliBalustradeRun start={[-26, 12.4]} end={[-8, 12.4]} y={PROMENADE_Y} jaaliMat={materials.jaaliMat} railMat={materials.railMat} />
      <JaaliBalustradeRun start={[8, 12.4]} end={[28, 12.4]} y={PROMENADE_Y} jaaliMat={materials.jaaliMat} railMat={materials.railMat} />
      <JaaliBalustradeRun start={[42, 12.4]} end={[186, 12.4]} y={PROMENADE_Y} jaaliMat={materials.jaaliMat} railMat={materials.railMat} />

      {/* 5. Broad Lakeside Asphalt Road curving cleanly into Direct Lakeside Amer Climb (Amer Road: Z: 26.0..40.2, X: -158..174) */}
      <mesh position={[8, ROAD_Y - 0.15, 33.1]} material={materials.asphaltMat} receiveShadow>
        <boxGeometry args={[332, 0.3, 14.2]} />
      </mesh>
      <mesh position={[-6.5, ROAD_Y + 0.04, 26.05]} material={materials.railMat} receiveShadow>
        <boxGeometry args={[317, 0.12, 0.36]} />
      </mesh>
      {/* South Road Curb split cleanly for Expanded 6-Vehicle Royal Garage driveway (X: 2.0..34.0) */}
      <mesh position={[-81.5, ROAD_Y + 0.04, 40.15]} material={materials.railMat} receiveShadow>
        <boxGeometry args={[167.0, 0.12, 0.36]} />
      </mesh>
      <mesh position={[93.0, ROAD_Y + 0.04, 40.15]} material={materials.railMat} receiveShadow>
        <boxGeometry args={[118.0, 0.12, 0.36]} />
      </mesh>
      {/* Lane boundary edge stripes (with Z-fighting offset + elevated clearance) */}
      <mesh position={[-5, ROAD_Y + 0.045, 26.7]} rotation={[-Math.PI / 2, 0, 0]} material={materials.stripeMat}>
        <planeGeometry args={[314, 0.16]} />
      </mesh>
      <mesh position={[-80.0, ROAD_Y + 0.045, 39.5]} rotation={[-Math.PI / 2, 0, 0]} material={materials.stripeMat}>
        <planeGeometry args={[164.0, 0.16]} />
      </mesh>
      <mesh position={[93.0, ROAD_Y + 0.045, 39.5]} rotation={[-Math.PI / 2, 0, 0]} material={materials.stripeMat}>
        <planeGeometry args={[118.0, 0.16]} />
      </mesh>

      {/* Instanced Concrete Road Median Divider Blocks */}
      <instancedMesh
        ref={dividerRef}
        args={[undefined, materials.dividerMat, dividerBlocks.length]}
        receiveShadow
      >
        <boxGeometry args={[1.95, 0.34, 0.44]} />
      </instancedMesh>

      {/* Instanced Concrete Electricity Poles & Overhead Wires along Amer Road */}
      <instancedMesh
        ref={poleShaftRef}
        args={[undefined, materials.poleMat, electricPoles.length]}
      >
        <boxGeometry args={[0.2, 6.6, 0.2]} />
      </instancedMesh>
      <instancedMesh
        ref={poleArmRef}
        args={[undefined, materials.poleArmMat, electricPoles.length]}
      >
        <boxGeometry args={[0.1, 0.1, 1.3]} />
      </instancedMesh>
      <instancedMesh
        ref={poleWireRef}
        args={[undefined, materials.wireMat, Math.max(1, (electricPoles.length - 1) * 2)]}
      >
        <boxGeometry args={[36, 0.025, 0.025]} />
      </instancedMesh>

      {/* 6. South Sidewalk & Jaipur Pink-City Heritage Arcade Wall split around Garage (X: 2..34) & Lakeside Cafe (X: 54..65) */}
      <mesh position={[-81.5, PROMENADE_Y - 0.15, 42.6]} material={materials.promenadeMat} receiveShadow>
        <boxGeometry args={[167.0, 0.3, 4.8]} />
      </mesh>
      <mesh position={[92.5, PROMENADE_Y - 0.15, 42.6]} material={materials.promenadeMat} receiveShadow>
        <boxGeometry args={[117.0, 0.3, 4.8]} />
      </mesh>
      <mesh position={[-81.5, PROMENADE_Y + 1.85, 44.8]} material={materials.pinkWallMat} receiveShadow>
        <boxGeometry args={[167.0, 3.8, 0.8]} />
      </mesh>
      <mesh position={[44.0, PROMENADE_Y + 1.85, 44.8]} material={materials.pinkWallMat} receiveShadow>
        <boxGeometry args={[20.0, 3.8, 0.8]} />
      </mesh>
      <mesh position={[108.0, PROMENADE_Y + 1.85, 44.8]} material={materials.pinkWallMat} receiveShadow>
        <boxGeometry args={[86.0, 3.8, 0.8]} />
      </mesh>
      <mesh position={[-81.5, PROMENADE_Y + 3.85, 44.8]} material={materials.whiteTrimMat}>
        <boxGeometry args={[167.0, 0.22, 1.0]} />
      </mesh>
      <mesh position={[44.0, PROMENADE_Y + 3.85, 44.8]} material={materials.whiteTrimMat}>
        <boxGeometry args={[20.0, 0.22, 1.0]} />
      </mesh>
      <mesh position={[108.0, PROMENADE_Y + 3.85, 44.8]} material={materials.whiteTrimMat}>
        <boxGeometry args={[86.0, 0.22, 1.0]} />
      </mesh>
      {arcadeBays.map((bx, i) => (
        <group key={i} position={[bx, PROMENADE_Y, 44.3]}>
          <mesh position={[0, 1.9, 0]} material={materials.pinkWallMat}>
            <boxGeometry args={[0.9, 3.8, 0.6]} />
          </mesh>
          <mesh position={[5, 4.18, 0.48]} material={materials.whiteTrimMat}>
            <boxGeometry args={[1.6, 0.45, 0.4]} />
          </mesh>
        </group>
      ))}

      {/* Grand Pink-City Entrance Gateway straddling Amer Road at X = 132 (Z: 25.5..40.7) */}
      <group position={[132, PROMENADE_Y, 33.1]}>
        <mesh position={[0, 4.6, -8.5]} material={materials.pinkWallMat} castShadow>
          <boxGeometry args={[4.4, 9.2, 3.2]} />
        </mesh>
        <mesh position={[0, 4.6, 8.5]} material={materials.pinkWallMat} castShadow>
          <boxGeometry args={[4.4, 9.2, 3.2]} />
        </mesh>
        <mesh position={[0, 7.6, 0]} material={materials.pinkWallMat} castShadow>
          <boxGeometry args={[3.8, 3.2, 14.2]} />
        </mesh>
        <mesh position={[0, 9.35, 0]} material={materials.whiteTrimMat}>
          <boxGeometry args={[4.2, 0.25, 20.6]} />
        </mesh>
        {[-7.2, 7.2].map((cz, i) => (
          <group key={i} position={[0, 9.5, cz]}>
            <mesh position={[0, 1.0, 0]} material={materials.whiteTrimMat}>
              <cylinderGeometry args={[0.95, 1.05, 1.8, 8]} />
            </mesh>
            <mesh position={[0, 2.2, 0]} material={materials.benchTrimMat}>
              <sphereGeometry args={[1.05, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 7. Waterfront Shade Trees, Benches & Heritage Streetlights */}
      {waterfrontTrees.map((t, i) => (
        <PromenadeTree
          key={`tree-${i}`}
          position={[t.x, PROMENADE_Y, t.z]}
          scale={t.scale}
          trunkMat={materials.trunkMat}
          leafMat={materials.leafMat}
          leafAltMat={materials.leafAltMat}
        />
      ))}

      {BENCH_POSITIONS.map((b, i) => (
        <SandstoneBench
          key={`bench-${i}`}
          position={[b.x, PROMENADE_Y, b.z]}
          stoneMat={materials.railMat}
          trimMat={materials.benchTrimMat}
        />
      ))}

      {waterfrontLamps.map((l, i) => (
        <HeritageStreetlight
          key={`lamp-${i}`}
          position={[l.x, PROMENADE_Y, l.z]}
          ironMat={materials.ironMat}
          lanternMat={materials.lanternMat}
        />
      ))}
    </group>
  );
}
