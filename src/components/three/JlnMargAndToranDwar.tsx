import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import {
  PROMENADE_Y,
  ROAD_Y,
  STREETLIGHT_POSITIONS,
  TORAN_DWAR_POS,
  TREE_POSITIONS,
} from '../../world/colliders';
import {
  createAsphaltTexture,
  createPromenadeStoneTexture,
  createSignTexture,
} from '../../world/textures';

interface JlnMargAndToranDwarProps {
  timeOfDay: TimeOfDay;
}

/**
 * Creates a single open cusped Rajasthani arch bay geometry (aligned in YZ plane, extruded along X)
 * so Toran Dwar's 5-tier pyramidal lattice has genuine open see-through scalloped arches.
 */
function createToranArchBayGeometry(
  bayWidth = 2.28,
  bayHeight = 2.85,
  depth = 1.25,
): THREE.ExtrudeGeometry {
  const hw = bayWidth * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, bayHeight);
  shape.lineTo(-hw, bayHeight);
  shape.closePath();

  // Open cusped Mughal/Rajput arch hole
  const aw = bayWidth * 0.34;
  const springY = bayHeight * 0.56;
  const apexY = bayHeight * 0.86;
  const hole = new THREE.Path();
  hole.moveTo(-aw, 0);
  hole.lineTo(-aw, springY);
  hole.quadraticCurveTo(-aw * 0.92, springY + 0.24, -aw * 0.52, springY + 0.36);
  hole.quadraticCurveTo(-aw * 0.34, apexY - 0.1, 0, apexY);
  hole.quadraticCurveTo(aw * 0.34, apexY - 0.1, aw * 0.52, springY + 0.36);
  hole.quadraticCurveTo(aw * 0.92, springY + 0.24, aw, springY);
  hole.lineTo(aw, 0);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 8,
  });
  // Center Z along thickness and rotate so arch opening faces East (+X) / West (-X)
  geo.translate(0, 0, -depth * 0.5);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Location 6:
 * - JLN Marg Divided Multi-Lane Boulevard (Z: 372..888)
 * - Toran Dwar Roadside Monument beside JLN Marg (X = 148.5, Z = 515) matching reference photo:
 *   Stepped grey-white stone terrace, 5-tier pyramidal open white cusped-arch lattice (11->9->7->5->4),
 *   flanking carved balustrades, paired white chhatri domes, and lush green tree backdrop.
 */
export function JlnMargAndToranDwar({ timeOfDay }: JlnMargAndToranDwarProps) {
  const dividerRef = useRef<THREE.InstancedMesh>(null);
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeCrownRef = useRef<THREE.InstancedMesh>(null);
  const treeCrownSideRef = useRef<THREE.InstancedMesh>(null);
  const treeCrownTopRef = useRef<THREE.InstancedMesh>(null);
  const lampPostRef = useRef<THREE.InstancedMesh>(null);
  const lampLanternRef = useRef<THREE.InstancedMesh>(null);
  const poleShaftRef = useRef<THREE.InstancedMesh>(null);
  const poleArmRef = useRef<THREE.InstancedMesh>(null);
  const poleWireRef = useRef<THREE.InstancedMesh>(null);

  const toranArchRef = useRef<THREE.InstancedMesh>(null);
  const toranPedestalRef = useRef<THREE.InstancedMesh>(null);
  const toranCapRef = useRef<THREE.InstancedMesh>(null);
  const backdropTrunkRef = useRef<THREE.InstancedMesh>(null);
  const backdropCrownRef = useRef<THREE.InstancedMesh>(null);
  const backdropCrownTopRef = useRef<THREE.InstancedMesh>(null);

  const textures = useMemo(() => {
    const asphalt = createAsphaltTexture(30, 3);
    const pavement = createPromenadeStoneTexture(24, 4);
    const jlnSign = createSignTexture(
      'JLN MARG · JAIPUR',
      'TORAN DWAR · PATRIKA GATE · WTP ↓',
      '#1e293b',
      '#f2b866',
      '#ffffff',
    );
    const toranSign = createSignTexture(
      'TORAN DWAR · JAIPUR',
      '108 CUSPED MARBLE ARCHES',
      '#f6f1e8',
      '#b45309',
      '#1e293b',
    );
    return { asphalt, pavement, jlnSign, toranSign };
  }, []);

  const materials = useMemo(() => {
    const roadMat = new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.88 });
    const sideMat = new THREE.MeshStandardMaterial({ map: textures.pavement, roughness: 0.85 });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: '#edeae4',
      roughness: 0.75,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const dividerMat = new THREE.MeshStandardMaterial({ roughness: 0.72 });
    const pinkWallMat = new THREE.MeshStandardMaterial({ color: '#d88373', roughness: 0.8 });
    const ironMat = new THREE.MeshStandardMaterial({ color: '#22282d', roughness: 0.42, metalness: 0.75 });
    const poleMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.82 });
    const wireMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: '#fff2cf',
      emissive: new THREE.Color('#ffba52'),
      emissiveIntensity: 0.15,
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#584130', roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#276124', roughness: 0.85 });
    const leafMidMat = new THREE.MeshStandardMaterial({ color: '#377a32', roughness: 0.83 });
    const leafTopMat = new THREE.MeshStandardMaterial({ color: '#4d913e', roughness: 0.82 });
    const backdropLeafMat = new THREE.MeshStandardMaterial({ color: '#225620', roughness: 0.86 });
    const backdropLeafTopMat = new THREE.MeshStandardMaterial({ color: '#34742d', roughness: 0.84 });

    // Toran Dwar crisp white Makrana marble / sculpted stone materials matching reference photo
    const marbleMat = new THREE.MeshStandardMaterial({
      color: '#f2efe9',
      roughness: 0.56,
      metalness: 0.04,
    });
    const marbleShadeMat = new THREE.MeshStandardMaterial({
      color: '#ded8ce',
      roughness: 0.68,
    });
    const terraceStoneMat = new THREE.MeshStandardMaterial({
      color: '#c8c4bc',
      roughness: 0.84,
    });
    const uplightMat = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.18,
    });
    const jlnSignMat = new THREE.MeshStandardMaterial({ map: textures.jlnSign, roughness: 0.45 });
    const toranSignMat = new THREE.MeshStandardMaterial({ map: textures.toranSign, roughness: 0.5 });

    return {
      roadMat,
      sideMat,
      stripeMat,
      dividerMat,
      pinkWallMat,
      ironMat,
      poleMat,
      wireMat,
      lanternMat,
      trunkMat,
      leafMat,
      leafMidMat,
      leafTopMat,
      backdropLeafMat,
      backdropLeafTopMat,
      marbleMat,
      marbleShadeMat,
      terraceStoneMat,
      uplightMat,
      jlnSignMat,
      toranSignMat,
    };
  }, [textures]);

  const toranArchGeo = useMemo(() => createToranArchBayGeometry(2.26, 2.82, 1.25), []);

  useEffect(() => {
    materials.lanternMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.2 : timeOfDay === 'sunset' ? 1.4 : 0.12;
    materials.uplightMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 2.4 : timeOfDay === 'sunset' ? 1.1 : 0.12;
  }, [timeOfDay, materials.lanternMat, materials.uplightMat]);

  useEffect(() => {
    return () => {
      toranArchGeo.dispose();
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [toranArchGeo, textures, materials]);

  // Concrete road median divider blocks along JLN Marg (Z: 378..880)
  const medianZList = useMemo(() => {
    const arr: number[] = [];
    for (let z = 378; z <= 880; z += 2.3) {
      if ((z > 654 && z < 716) || (z > 828 && z < 866)) continue;
      arr.push(z);
    }
    return arr;
  }, []);

  // Toran Dwar 5-Tier Pyramidal Arch Positions (11 -> 9 -> 7 -> 5 -> 4)
  const toranArches = useMemo(() => {
    const tierCounts = [11, 9, 7, 5, 4];
    const baySpacing = 2.26;
    const tierHeight = 2.98;
    const items: Array<{ y: number; z: number }> = [];
    tierCounts.forEach((count, tierIdx) => {
      const y = 0.72 + tierIdx * tierHeight;
      for (let i = 0; i < count; i++) {
        const z = (i - (count - 1) * 0.5) * baySpacing;
        items.push({ y, z });
      }
    });
    return items;
  }, []);

  // Balustrade posts flanking the 5-tier lattice on North and South terrace wings
  const balustradePosts = useMemo(() => {
    const items: number[] = [];
    for (let i = 0; i < 6; i++) items.push(-13.2 - i * 0.72);
    for (let i = 0; i < 6; i++) items.push(13.2 + i * 0.72);
    return items;
  }, []);

  // Lush tree grove backdrop directly behind Toran Dwar matching reference photo
  const backdropTrees = useMemo(
    () => [
      { x: -7.5, z: -22, scale: 1.55 },
      { x: -10.5, z: -15, scale: 1.75 },
      { x: -8.5, z: -8, scale: 1.9 },
      { x: -11.5, z: -1, scale: 2.1 },
      { x: -8.8, z: 6, scale: 1.95 },
      { x: -10.8, z: 13, scale: 1.8 },
      { x: -8.0, z: 20, scale: 1.65 },
      { x: -14.5, z: -18, scale: 2.15 },
      { x: -15.5, z: -6, scale: 2.35 },
      { x: -15.0, z: 7, scale: 2.25 },
      { x: -14.0, z: 18, scale: 2.0 },
    ],
    [],
  );

  const southTrees = useMemo(() => TREE_POSITIONS.filter((t) => t.z >= 395), []);
  const southLamps = useMemo(() => STREETLIGHT_POSITIONS.filter((l) => l.z >= 395), []);
  const electricPoles = useMemo(() => {
    const arr: number[] = [];
    for (let z = 398; z <= 868; z += 45) arr.push(z);
    return arr;
  }, []);

  // Populate median dividers, south trees, streetlights, electric poles & wires cleanly in InstancedMeshes
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (dividerRef.current) {
      const cYellow = new THREE.Color('#eab308');
      const cDark = new THREE.Color('#26292e');
      medianZList.forEach((z, idx) => {
        dummy.position.set(165, ROAD_Y + 0.17, z);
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

    if (treeTrunkRef.current && treeCrownRef.current && treeCrownSideRef.current && treeCrownTopRef.current) {
      southTrees.forEach((t, idx) => {
        const yaw = (idx * 1.1) % Math.PI;
        dummy.position.set(t.x, PROMENADE_Y + 1.85 * t.scale, t.z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        treeTrunkRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(t.x, PROMENADE_Y + 4.35 * t.scale, t.z);
        dummy.scale.set(t.scale * 1.12, t.scale * 0.92, t.scale * 1.12);
        dummy.updateMatrix();
        treeCrownRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(
          t.x + Math.cos(yaw) * 0.85 * t.scale,
          PROMENADE_Y + 4.8 * t.scale,
          t.z + Math.sin(yaw) * 0.85 * t.scale,
        );
        dummy.scale.setScalar(t.scale * 0.84);
        dummy.updateMatrix();
        treeCrownSideRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(
          t.x - Math.cos(yaw) * 0.45 * t.scale,
          PROMENADE_Y + 5.65 * t.scale,
          t.z - Math.sin(yaw) * 0.45 * t.scale,
        );
        dummy.scale.setScalar(t.scale * 0.68);
        dummy.updateMatrix();
        treeCrownTopRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      treeTrunkRef.current.instanceMatrix.needsUpdate = true;
      treeTrunkRef.current.computeBoundingSphere();
      treeCrownRef.current.instanceMatrix.needsUpdate = true;
      treeCrownRef.current.computeBoundingSphere();
      treeCrownSideRef.current.instanceMatrix.needsUpdate = true;
      treeCrownSideRef.current.computeBoundingSphere();
      treeCrownTopRef.current.instanceMatrix.needsUpdate = true;
      treeCrownTopRef.current.computeBoundingSphere();
    }

    if (lampPostRef.current && lampLanternRef.current) {
      southLamps.forEach((l, idx) => {
        dummy.position.set(l.x, PROMENADE_Y + 2.3, l.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lampPostRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(l.x, PROMENADE_Y + 4.65, l.z);
        dummy.updateMatrix();
        lampLanternRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      lampPostRef.current.instanceMatrix.needsUpdate = true;
      lampPostRef.current.computeBoundingSphere();
      lampLanternRef.current.instanceMatrix.needsUpdate = true;
      lampLanternRef.current.computeBoundingSphere();
    }

    if (poleShaftRef.current && poleArmRef.current && poleWireRef.current) {
      electricPoles.forEach((pz, idx) => {
        dummy.position.set(178.4, PROMENADE_Y + 3.4, pz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        poleShaftRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(178.0, PROMENADE_Y + 6.2, pz);
        dummy.updateMatrix();
        poleArmRef.current!.setMatrixAt(idx, dummy.matrix);

        if (idx < electricPoles.length - 1) {
          dummy.position.set(177.65, PROMENADE_Y + 6.26, pz + 22.5);
          dummy.updateMatrix();
          poleWireRef.current!.setMatrixAt(idx * 2, dummy.matrix);

          dummy.position.set(178.3, PROMENADE_Y + 6.26, pz + 22.5);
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
  }, [medianZList, southTrees, southLamps, electricPoles]);

  // Populate Toran Dwar arch lattice & lush tree grove
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (toranArchRef.current && toranPedestalRef.current && toranCapRef.current) {
      toranArches.forEach((item, idx) => {
        // Main open cusped arch bay
        dummy.position.set(0, item.y, item.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        toranArchRef.current!.setMatrixAt(idx, dummy.matrix);

        // Sculpted pier pedestal base below arch
        dummy.position.set(0, item.y - 0.1, item.z);
        dummy.updateMatrix();
        toranPedestalRef.current!.setMatrixAt(idx, dummy.matrix);

        // Tier crown cornice slab
        dummy.position.set(0, item.y + 2.86, item.z);
        dummy.updateMatrix();
        toranCapRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      toranArchRef.current.instanceMatrix.needsUpdate = true;
      toranArchRef.current.computeBoundingSphere();
      toranPedestalRef.current.instanceMatrix.needsUpdate = true;
      toranPedestalRef.current.computeBoundingSphere();
      toranCapRef.current.instanceMatrix.needsUpdate = true;
      toranCapRef.current.computeBoundingSphere();
    }

    if (backdropTrunkRef.current && backdropCrownRef.current && backdropCrownTopRef.current) {
      backdropTrees.forEach((bt, idx) => {
        dummy.position.set(bt.x, 2.2 * bt.scale, bt.z);
        dummy.rotation.set(0, idx * 0.9, 0);
        dummy.scale.setScalar(bt.scale);
        dummy.updateMatrix();
        backdropTrunkRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(bt.x, 5.2 * bt.scale, bt.z);
        dummy.scale.set(bt.scale * 1.15, bt.scale * 1.0, bt.scale * 1.25);
        dummy.updateMatrix();
        backdropCrownRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(bt.x + 0.5 * bt.scale, 6.6 * bt.scale, bt.z - 0.35 * bt.scale);
        dummy.scale.setScalar(bt.scale * 0.78);
        dummy.updateMatrix();
        backdropCrownTopRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      backdropTrunkRef.current.instanceMatrix.needsUpdate = true;
      backdropTrunkRef.current.computeBoundingSphere();
      backdropCrownRef.current.instanceMatrix.needsUpdate = true;
      backdropCrownRef.current.computeBoundingSphere();
      backdropCrownTopRef.current.instanceMatrix.needsUpdate = true;
      backdropCrownTopRef.current.computeBoundingSphere();
    }
  }, [toranArches, backdropTrees]);

  return (
    <group>
      {/* 1. MULTI-LANE JLN MARG BOULEVARD (Z: 372..888, X: 156..174) */}
      <mesh position={[165, ROAD_Y - 0.15, 630]} material={materials.roadMat} receiveShadow>
        <boxGeometry args={[18.0, 0.3, 516]} />
      </mesh>
      <mesh
        position={[156.6, ROAD_Y + 0.045, 630]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.stripeMat}
      >
        <planeGeometry args={[0.16, 514]} />
      </mesh>
      <mesh
        position={[173.4, ROAD_Y + 0.045, 630]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.stripeMat}
      >
        <planeGeometry args={[0.16, 514]} />
      </mesh>

      {/* Instanced Concrete Median Divider Blocks along JLN Marg */}
      <instancedMesh
        ref={dividerRef}
        args={[undefined, materials.dividerMat, medianZList.length]}
        receiveShadow
      >
        <boxGeometry args={[0.48, 0.34, 1.95]} />
      </instancedMesh>

      {/* West & East Sidewalks along JLN Marg (West Sidewalk split cleanly around 24m Statue Circle Boulevard Z: 408..432) */}
      <mesh position={[152.5, PROMENADE_Y - 0.16, 390]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[7.0, 0.3, 36]} />
      </mesh>
      <mesh position={[152.5, PROMENADE_Y - 0.16, 660]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[7.0, 0.3, 456]} />
      </mesh>
      <mesh position={[177.5, PROMENADE_Y - 0.16, 630]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[7.0, 0.3, 516]} />
      </mesh>

      {/* Low Heritage Garden Walls along JLN Marg (leaving Statue Circle Z=404..436 & Toran Dwar open!) */}
      <mesh position={[148.6, PROMENADE_Y + 0.85, 393]} material={materials.pinkWallMat} receiveShadow>
        <boxGeometry args={[0.8, 1.7, 22]} />
      </mesh>
      <mesh position={[148.6, PROMENADE_Y + 0.85, 460.5]} material={materials.pinkWallMat} receiveShadow>
        <boxGeometry args={[0.8, 1.7, 49]} />
      </mesh>
      <mesh position={[148.6, PROMENADE_Y + 0.85, 594]} material={materials.pinkWallMat} receiveShadow>
        <boxGeometry args={[0.8, 1.7, 102]} />
      </mesh>
      <mesh position={[181.4, PROMENADE_Y + 0.85, 590]} material={materials.pinkWallMat} receiveShadow>
        <boxGeometry args={[0.8, 1.7, 420]} />
      </mesh>

      {/* Instanced Electricity Poles & Overhead Wires along JLN Marg */}
      <instancedMesh
        ref={poleShaftRef}
        args={[undefined, materials.poleMat, electricPoles.length]}
      >
        <boxGeometry args={[0.22, 6.8, 0.22]} />
      </instancedMesh>
      <instancedMesh
        ref={poleArmRef}
        args={[undefined, materials.poleMat, electricPoles.length]}
      >
        <boxGeometry args={[1.2, 0.1, 0.1]} />
      </instancedMesh>
      <instancedMesh
        ref={poleWireRef}
        args={[undefined, materials.wireMat, Math.max(1, (electricPoles.length - 1) * 2)]}
      >
        <boxGeometry args={[0.025, 0.025, 45]} />
      </instancedMesh>

      {/* Highway Gantry Directional Signboard south of Statue Circle at Z = 442 */}
      <group position={[165, ROAD_Y, 442]}>
        <mesh position={[-9.5, 3.2, 0]} material={materials.ironMat}>
          <cylinderGeometry args={[0.12, 0.14, 6.4, 8]} />
        </mesh>
        <mesh position={[9.5, 3.2, 0]} material={materials.ironMat}>
          <cylinderGeometry args={[0.12, 0.14, 6.4, 8]} />
        </mesh>
        <mesh position={[0, 6.2, 0]} material={materials.ironMat}>
          <boxGeometry args={[19.4, 0.25, 0.25]} />
        </mesh>
        <mesh position={[0, 6.2, 0.2]} rotation={[0, Math.PI, 0]} material={materials.jlnSignMat}>
          <planeGeometry args={[7.2, 1.8]} />
        </mesh>
        <mesh position={[0, 6.2, -0.2]} material={materials.jlnSignMat}>
          <planeGeometry args={[7.2, 1.8]} />
        </mesh>
      </group>

      {/* ========================================================================
          2. TORAN DWAR — ROADSIDE 5-TIER WHITE ARCH MONUMENT (X = 148.5, Z = 515)
          Positioned beside JLN Marg matching reference photo (images-9_52690c08.jpeg)
         ======================================================================== */}
      <group position={[TORAN_DWAR_POS.x, PROMENADE_Y, TORAN_DWAR_POS.z]}>
        {/* Wide Raised Grey-White Stone Viewing Terrace Platform */}
        <mesh position={[-1.8, 0.22, 0]} material={materials.terraceStoneMat} receiveShadow>
          <boxGeometry args={[13.2, 0.44, 52.0]} />
        </mesh>
        {/* Front Curb Steps along JLN Marg edge */}
        <mesh position={[4.5, 0.12, 0]} material={materials.marbleShadeMat} receiveShadow>
          <boxGeometry args={[1.1, 0.24, 52.4]} />
        </mesh>

        {/* Continuous Stepped Base Pedestal beneath the 11-Arch Tier 1 */}
        <mesh position={[0, 0.56, 0]} material={materials.marbleMat} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.32, 26.2]} />
        </mesh>

        {/* 5-Tier Pyramidal Open White Cusped-Arch Lattice (11 -> 9 -> 7 -> 5 -> 4) */}
        <instancedMesh
          ref={toranArchRef}
          args={[toranArchGeo, materials.marbleMat, toranArches.length]}
          castShadow
          receiveShadow
        />
        <instancedMesh
          ref={toranPedestalRef}
          args={[undefined, materials.marbleShadeMat, toranArches.length]}
        >
          <boxGeometry args={[1.55, 0.2, 2.34]} />
        </instancedMesh>
        <instancedMesh
          ref={toranCapRef}
          args={[undefined, materials.marbleMat, toranArches.length]}
        >
          <boxGeometry args={[1.65, 0.22, 2.36]} />
        </instancedMesh>

        {/* Subtle Twilight Architectural Uplights along Base */}
        {[-8, -4, 0, 4, 8].map((uz, idx) => (
          <mesh key={`tu-${idx}`} position={[1.15, 0.48, uz]} material={materials.uplightMat}>
            <boxGeometry args={[0.18, 0.08, 0.8]} />
          </mesh>
        ))}

        {/* Monument Roadside Plaque */}
        <mesh position={[2.8, 1.35, -14.8]} rotation={[0, Math.PI / 2, 0]} material={materials.toranSignMat}>
          <planeGeometry args={[2.8, 1.05]} />
        </mesh>

        {/* Flanking White Carved Stone Colonnade Balustrades (North & South Wings) */}
        {[-15.0, 15.0].map((bz, sideIdx) => (
          <group key={`bal-${sideIdx}`} position={[0, 0.44, bz]}>
            <mesh position={[0, 0.16, 0]} material={materials.marbleShadeMat}>
              <boxGeometry args={[0.9, 0.32, 4.6]} />
            </mesh>
            <mesh position={[0, 1.85, 0]} material={materials.marbleMat}>
              <boxGeometry args={[0.95, 0.28, 4.8]} />
            </mesh>
          </group>
        ))}
        {balustradePosts.map((pz, idx) => (
          <mesh key={`bp-${idx}`} position={[0, 1.48, pz]} material={materials.marbleMat}>
            <boxGeometry args={[0.32, 1.45, 0.32]} />
          </mesh>
        ))}

        {/* Paired White Chhatri Pavilions on North Terrace Wing (Larger + Smaller Dome matching photo) */}
        {[
          { z: -21.2, scale: 1.18 },
          { z: -18.2, scale: 0.86 },
          { z: 19.6, scale: 0.96 },
        ].map((ch, idx) => (
          <group key={`tch-${idx}`} position={[0.4, 0.44, ch.z]} scale={ch.scale}>
            <mesh position={[0, 0.25, 0]} material={materials.marbleShadeMat}>
              <cylinderGeometry args={[1.45, 1.65, 0.5, 8]} />
            </mesh>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((pi) => {
              const ang = (pi / 8) * Math.PI * 2;
              return (
                <mesh
                  key={pi}
                  position={[Math.cos(ang) * 1.05, 1.25, Math.sin(ang) * 1.05]}
                  material={materials.marbleMat}
                >
                  <cylinderGeometry args={[0.09, 0.11, 1.65, 6]} />
                </mesh>
              );
            })}
            <mesh position={[0, 2.15, 0]} material={materials.marbleMat}>
              <cylinderGeometry args={[1.38, 1.25, 0.26, 8]} />
            </mesh>
            <mesh position={[0, 2.55, 0]} material={materials.marbleMat} castShadow>
              <sphereGeometry args={[1.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            </mesh>
            <mesh position={[0, 3.88, 0]} material={materials.marbleShadeMat}>
              <coneGeometry args={[0.14, 0.48, 8]} />
            </mesh>
          </group>
        ))}

        {/* Lush Green Tree Grove Backdrop Directly Behind Toran Dwar */}
        <instancedMesh
          ref={backdropTrunkRef}
          args={[undefined, materials.trunkMat, backdropTrees.length]}
        >
          <cylinderGeometry args={[0.24, 0.38, 4.4, 7]} />
        </instancedMesh>
        <instancedMesh
          ref={backdropCrownRef}
          args={[undefined, materials.backdropLeafMat, backdropTrees.length]}
        >
          <dodecahedronGeometry args={[2.5, 1]} />
        </instancedMesh>
        <instancedMesh
          ref={backdropCrownTopRef}
          args={[undefined, materials.backdropLeafTopMat, backdropTrees.length]}
        >
          <dodecahedronGeometry args={[2.1, 1]} />
        </instancedMesh>
      </group>

      {/* 3. INSTANCED JLN MARG ROADSIDE TREES & STREETLIGHTS */}
      <instancedMesh
        ref={treeTrunkRef}
        args={[undefined, materials.trunkMat, southTrees.length]}
      >
        <cylinderGeometry args={[0.2, 0.32, 3.7, 7]} />
      </instancedMesh>
      <instancedMesh
        ref={treeCrownRef}
        args={[undefined, materials.leafMat, southTrees.length]}
        castShadow
      >
        <dodecahedronGeometry args={[1.75, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={treeCrownSideRef}
        args={[undefined, materials.leafMidMat, southTrees.length]}
        castShadow
      >
        <dodecahedronGeometry args={[1.55, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={treeCrownTopRef}
        args={[undefined, materials.leafTopMat, southTrees.length]}
        castShadow
      >
        <dodecahedronGeometry args={[1.45, 1]} />
      </instancedMesh>

      <instancedMesh
        ref={lampPostRef}
        args={[undefined, materials.ironMat, southLamps.length]}
      >
        <cylinderGeometry args={[0.08, 0.13, 4.6, 7]} />
      </instancedMesh>
      <instancedMesh
        ref={lampLanternRef}
        args={[undefined, materials.lanternMat, southLamps.length]}
      >
        <cylinderGeometry args={[0.2, 0.14, 0.4, 6]} />
      </instancedMesh>
    </group>
  );
}
