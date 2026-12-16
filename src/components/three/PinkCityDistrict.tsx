import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { SignalPhase, TimeOfDay } from '../../types/game';
import {
  PROMENADE_Y,
  ROAD_Y,
  STREETLIGHT_POSITIONS,
  TREE_POSITIONS,
} from '../../world/colliders';
import {
  createAsphaltTexture,
  createJaaliBalustradeTexture,
  createPinkCityBazaarSignTexture,
  createPinkCityFacadeTexture,
  createPromenadeStoneTexture,
  createSignTexture,
} from '../../world/textures';

interface PinkCityDistrictProps {
  timeOfDay: TimeOfDay;
  signalPhase: SignalPhase;
}

/**
 * Signal Pole mounted at Badi Chaupar & Johari-Bapu intersections.
 */
function TrafficSignalPost({
  position,
  rotationY = 0,
  isGreen,
  isAmber,
}: {
  position: [number, number, number];
  rotationY?: number;
  isGreen: boolean;
  isAmber: boolean;
}) {
  const isRed = !isGreen && !isAmber;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 2.3, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 4.6, 8]} />
        <meshStandardMaterial color="#25292e" roughness={0.45} metalness={0.7} />
      </mesh>
      <mesh position={[0, 4.2, 0.65]}>
        <boxGeometry args={[0.1, 0.1, 1.3]} />
        <meshStandardMaterial color="#25292e" roughness={0.45} metalness={0.7} />
      </mesh>
      <mesh position={[0, 4.15, 1.25]}>
        <boxGeometry args={[0.32, 0.92, 0.24]} />
        <meshStandardMaterial color="#181a1d" roughness={0.5} />
      </mesh>
      <mesh position={[0, 4.42, 1.38]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial
          color={isRed ? '#ff3b30' : '#3a1412'}
          emissive="#ff2a1f"
          emissiveIntensity={isRed ? 3.2 : 0.05}
        />
      </mesh>
      <mesh position={[0, 4.15, 1.38]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial
          color={isAmber ? '#ffcc00' : '#3d3010'}
          emissive="#ffaa00"
          emissiveIntensity={isAmber ? 3.2 : 0.05}
        />
      </mesh>
      <mesh position={[0, 3.88, 1.38]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial
          color={isGreen ? '#22c55e' : '#0f2f1c'}
          emissive="#16a34a"
          emissiveIntensity={isGreen ? 3.2 : 0.05}
        />
      </mesh>
    </group>
  );
}

/**
 * Multi-Part 3D Jaipur Heritage Building Module Row:
 * - Upper Pink Sandstone Massing + Cornice & Crenellated Parapet
 * - Ground-Floor Recessed Arched Shop Colonnade (piers + warm lit shop bays + shutter doors)
 * - Sculpted 3D Projecting Jharokha Windows, Carved Sandstone Frames, Balconies & Chhajja Eaves
 * - Zero flat painted rectangles for windows!
 */
function HeritageArcadeRow({
  positions,
  rotationY,
  facadeMat,
  trimMat,
  awningMat,
  woodMat,
  jaaliMat,
  shopGlowMat,
}: {
  positions: Array<[number, number, number]>;
  rotationY: number;
  facadeMat: THREE.Material;
  trimMat: THREE.Material;
  awningMat: THREE.Material;
  woodMat: THREE.Material;
  jaaliMat: THREE.Material;
  shopGlowMat: THREE.Material;
}) {
  // Primary building core (slightly recessed on ground floor for real arcade depth)
  const upperBodyGeo = useMemo(() => new THREE.BoxGeometry(9.0, 4.9, 13.6), []);
  const groundBackGeo = useMemo(() => new THREE.BoxGeometry(7.6, 3.8, 13.6), []);
  const trimGeo = useMemo(() => new THREE.BoxGeometry(9.7, 0.34, 14.0), []);
  const parapetGeo = useMemo(() => new THREE.BoxGeometry(9.4, 0.55, 13.8), []);
  const awningGeo = useMemo(() => new THREE.BoxGeometry(2.15, 0.14, 11.4), []);
  const pierGeo = useMemo(() => new THREE.BoxGeometry(1.1, 3.8, 1.05), []);
  const balconyGeo = useMemo(() => new THREE.BoxGeometry(1.05, 0.16, 4.4), []);
  const balconyRailGeo = useMemo(() => new THREE.BoxGeometry(0.1, 0.78, 4.3), []);
  const jharokhaFrameGeo = useMemo(() => new THREE.BoxGeometry(0.45, 1.55, 1.35), []);
  const jharokhaEaveGeo = useMemo(() => new THREE.BoxGeometry(0.85, 0.16, 1.65), []);
  const jharokhaShutterGeo = useMemo(() => new THREE.BoxGeometry(0.18, 1.25, 0.92), []);
  const shopDoorGeo = useMemo(() => new THREE.BoxGeometry(0.14, 2.55, 2.45), []);
  const chhatriDomeGeo = useMemo(
    () => new THREE.SphereGeometry(0.95, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    [],
  );

  useEffect(() => {
    return () => {
      upperBodyGeo.dispose();
      groundBackGeo.dispose();
      trimGeo.dispose();
      parapetGeo.dispose();
      awningGeo.dispose();
      pierGeo.dispose();
      balconyGeo.dispose();
      balconyRailGeo.dispose();
      jharokhaFrameGeo.dispose();
      jharokhaEaveGeo.dispose();
      jharokhaShutterGeo.dispose();
      shopDoorGeo.dispose();
      chhatriDomeGeo.dispose();
    };
  }, [
    upperBodyGeo,
    groundBackGeo,
    trimGeo,
    parapetGeo,
    awningGeo,
    pierGeo,
    balconyGeo,
    balconyRailGeo,
    jharokhaFrameGeo,
    jharokhaEaveGeo,
    jharokhaShutterGeo,
    shopDoorGeo,
    chhatriDomeGeo,
  ]);

  const setInst = (
    mesh: THREE.InstancedMesh | null,
    ox: number,
    oy: number,
    oz = 0,
    tiltZ = 0,
    stride = 1,
  ) => {
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let writeIdx = 0;
    for (let i = 0; i < positions.length; i++) {
      if (stride > 1 && i % stride !== 0) continue;
      const [x, y, z] = positions[i];
      dummy.position.set(x, y + oy, z);
      dummy.rotation.set(0, rotationY, tiltZ);
      dummy.translateX(ox);
      dummy.translateZ(oz);
      dummy.updateMatrix();
      mesh.setMatrixAt(writeIdx++, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  const count = positions.length;
  const domeCount = Math.ceil(count / 2);

  return (
    <group>
      {/* Ground-Floor Recessed Shop Wall + Warm Interior Shop Glow */}
      <instancedMesh
        ref={(el) => setInst(el, -0.65, 1.9)}
        args={[groundBackGeo, facadeMat, count]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={(el) => setInst(el, 3.16, 1.35, -3.1)}
        args={[shopDoorGeo, shopGlowMat, count]}
      />
      <instancedMesh
        ref={(el) => setInst(el, 3.16, 1.35, 3.1)}
        args={[shopDoorGeo, woodMat, count]}
      />

      {/* Ground-Floor Colonnade Sandstone Piers (3 piers per bay for deep arched veranda) */}
      {[-5.9, 0.0, 5.9].map((pz, idx) => (
        <instancedMesh
          key={`pier-${idx}`}
          ref={(el) => setInst(el, 3.95, 1.9, pz)}
          args={[pierGeo, facadeMat, count]}
          castShadow
        />
      ))}

      {/* Upper Storey Pink Sandstone Massing, White Chunam Cornice, Parapet & Slanted Market Awning */}
      <instancedMesh
        ref={(el) => setInst(el, 0, 6.25)}
        args={[upperBodyGeo, facadeMat, count]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={(el) => setInst(el, 0, 3.88)}
        args={[trimGeo, trimMat, count]}
      />
      <instancedMesh
        ref={(el) => setInst(el, 0, 8.85)}
        args={[trimGeo, trimMat, count]}
      />
      <instancedMesh
        ref={(el) => setInst(el, 0, 9.25)}
        args={[parapetGeo, facadeMat, count]}
      />
      <instancedMesh
        ref={(el) => setInst(el, 5.15, 3.45, 0, -0.22)}
        args={[awningGeo, awningMat, count]}
      />

      {/* Sculpted 3D Projecting Jharokha Windows (3 per building bay) with Sandstone Frames, Recessed Shutters & Eaves */}
      {[-4.2, 0.0, 4.2].map((wz, idx) => (
        <group key={`win-${idx}`}>
          <instancedMesh
            ref={(el) => setInst(el, 4.55, 6.45, wz)}
            args={[jharokhaFrameGeo, trimMat, count]}
          />
          <instancedMesh
            ref={(el) => setInst(el, 4.72, 6.45, wz)}
            args={[jharokhaShutterGeo, idx === 1 ? jaaliMat : woodMat, count]}
          />
          <instancedMesh
            ref={(el) => setInst(el, 4.82, 7.3, wz)}
            args={[jharokhaEaveGeo, trimMat, count]}
          />
        </group>
      ))}

      {/* Projecting Ornamental Balconies with Carved Jaali Railings */}
      <instancedMesh
        ref={(el) => setInst(el, 4.95, 5.25, 0)}
        args={[balconyGeo, trimMat, count]}
      />
      <instancedMesh
        ref={(el) => setInst(el, 5.42, 5.7, 0)}
        args={[balconyRailGeo, jaaliMat, count]}
      />

      {/* Rooftop Chhatri Pavilion Domes on Alternate Heritage Buildings */}
      <instancedMesh
        ref={(el) => setInst(el, 2.8, 9.55, 0, 0, 2)}
        args={[chhatriDomeGeo, trimMat, domeCount]}
      />
    </group>
  );
}

/**
 * Reusable Detailed Market Shopfront Stall (Signboard + Display Props + Awning)
 */
function HeritageShopDisplay({
  position,
  rotationY = 0,
  signTex,
  colorA,
  colorB,
}: {
  position: [number, number, number];
  rotationY?: number;
  signTex: THREE.CanvasTexture;
  colorA: string;
  colorB: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Vivid Painted Shop Signboard mounted above veranda */}
      <mesh position={[0, 4.12, -0.35]}>
        <planeGeometry args={[5.8, 1.6]} />
        <meshStandardMaterial map={signTex} roughness={0.48} />
      </mesh>
      {/* Display Counter + Colorful Goods */}
      <mesh position={[0, 0.45, 0.35]} castShadow>
        <boxGeometry args={[3.2, 0.9, 0.95]} />
        <meshStandardMaterial color="#59331f" roughness={0.82} />
      </mesh>
      {[-1.0, -0.35, 0.35, 1.0].map((px, i) => (
        <mesh key={i} position={[px, 1.02, 0.35]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 0.28, 10]} />
          <meshStandardMaterial color={i % 2 === 0 ? colorA : colorB} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

export function PinkCityDistrict({ timeOfDay, signalPhase }: PinkCityDistrictProps) {
  const nsMedianRef = useRef<THREE.InstancedMesh>(null);
  const laneDashRef = useRef<THREE.InstancedMesh>(null);
  const zebraRef = useRef<THREE.InstancedMesh>(null);
  const cityTreeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const cityTreeCrownRef = useRef<THREE.InstancedMesh>(null);
  const cityTreeCrownSideRef = useRef<THREE.InstancedMesh>(null);
  const cityTreeCrownTopRef = useRef<THREE.InstancedMesh>(null);
  const cityLampPostRef = useRef<THREE.InstancedMesh>(null);
  const cityLampLanternRef = useRef<THREE.InstancedMesh>(null);

  const textures = useMemo(() => {
    const asphalt = createAsphaltTexture(20, 2);
    const pavement = createPromenadeStoneTexture(18, 4);
    const pinkFacade = createPinkCityFacadeTexture(2, 1);
    const jaali = createJaaliBalustradeTexture();

    const johariSign = createPinkCityBazaarSignTexture(
      'जौहरी बाज़ार · कुंदन व रत्न',
      'JOHARI BAZAAR · KUNDAN & POLKI',
    );
    const sareeSign = createPinkCityBazaarSignTexture(
      'राजपूताना साड़ी केंद्र',
      'RAJPUTANA SAREES · LEHERIYA & SILK',
    );
    const craftSign = createPinkCityBazaarSignTexture(
      'हवा महल हस्तशिल्प',
      'HAWA HANDICRAFTS · BLUE POTTERY',
    );
    const sweetSign = createPinkCityBazaarSignTexture(
      'लक्ष्मी मिष्ठान भंडार',
      'LAXMI MISHTHAN · GHEVAR & LASSI',
    );
    const mojariSign = createPinkCityBazaarSignTexture(
      'जयपुर मोजरी हाउस',
      'JAIPUR MOJARI · TRADITIONAL JUTTI',
    );
    const souvenirSign = createPinkCityBazaarSignTexture(
      'गुलाबी नगर स्मृति चिन्ह',
      'PINK CITY SOUVENIRS · LAC BANGLES',
    );
    const dirHawa = createSignTexture(
      '← HAWA MAHAL',
      'JOHARI & BAPU BAZAAR ↓',
      '#4d1b18',
      '#f2b866',
      '#ffffff',
    );
    const dirChaupar = createSignTexture(
      'BADI CHAUPAR',
      '↓ JLN MARG · PATRIKA GATE · WTP',
      '#4d1b18',
      '#f2b866',
      '#ffffff',
    );
    return {
      asphalt,
      pavement,
      pinkFacade,
      jaaliMap: jaali.map,
      jaaliAlpha: jaali.alphaMap,
      johariSign,
      sareeSign,
      craftSign,
      sweetSign,
      mojariSign,
      souvenirSign,
      dirHawa,
      dirChaupar,
    };
  }, []);

  const materials = useMemo(() => {
    const roadMat = new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.88 });
    const sideMat = new THREE.MeshStandardMaterial({ map: textures.pavement, roughness: 0.85 });
    const pinkMat = new THREE.MeshStandardMaterial({ map: textures.pinkFacade, roughness: 0.82 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#f5ece0', roughness: 0.65 });
    const woodMat = new THREE.MeshStandardMaterial({ color: '#4d2b1a', roughness: 0.8 });
    const jaaliMat = new THREE.MeshStandardMaterial({
      map: textures.jaaliMap,
      alphaMap: textures.jaaliAlpha,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.78,
    });
    const shopGlowMat = new THREE.MeshStandardMaterial({
      color: '#3a241c',
      emissive: new THREE.Color('#ffba5c'),
      emissiveIntensity: 0.25,
      roughness: 0.7,
    });
    const awningRed = new THREE.MeshStandardMaterial({ color: '#a8362c', roughness: 0.78 });
    const awningOchre = new THREE.MeshStandardMaterial({ color: '#c77c2e', roughness: 0.78 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5a4332', roughness: 0.92 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#316029', roughness: 0.84 });
    const leafAltMat = new THREE.MeshStandardMaterial({ color: '#457b36', roughness: 0.83 });
    const leafTopMat = new THREE.MeshStandardMaterial({ color: '#538a3d', roughness: 0.82 });
    const ironMat = new THREE.MeshStandardMaterial({ color: '#22282d', roughness: 0.42, metalness: 0.75 });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: '#fff2cf',
      emissive: new THREE.Color('#ffba52'),
      emissiveIntensity: 0.15,
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#f0c056', roughness: 0.25, metalness: 0.88 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#cdebf5',
      transparent: true,
      opacity: 0.42,
      roughness: 0.1,
    });
    const dividerMat = new THREE.MeshStandardMaterial({ roughness: 0.72 });
    const laneStripeMat = new THREE.MeshStandardMaterial({
      color: '#f2efe9',
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    return {
      roadMat,
      sideMat,
      pinkMat,
      trimMat,
      woodMat,
      jaaliMat,
      shopGlowMat,
      awningRed,
      awningOchre,
      trunkMat,
      leafMat,
      leafAltMat,
      leafTopMat,
      ironMat,
      lanternMat,
      goldMat,
      glassMat,
      dividerMat,
      laneStripeMat,
    };
  }, [textures]);

  useEffect(() => {
    materials.lanternMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.0 : timeOfDay === 'sunset' ? 1.4 : 0.1;
    materials.shopGlowMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 1.5 : timeOfDay === 'sunset' ? 0.65 : 0.12;
  }, [timeOfDay, materials.lanternMat, materials.shopGlowMat]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  // Heritage Building Row Coordinates (cleanly carved for City Palace / Jantar Mantar Gates, walk-in shops & MI Road)
  const westMainBuildings = useMemo<Array<[number, number, number]>>(() => {
    const arr: Array<[number, number, number]> = [];
    for (let z = 54; z <= 146; z += 15.2) {
      if (Math.abs(z - 81) <= 7.5 || Math.abs(z - 129) <= 7.5) continue;
      arr.push([145.5, PROMENADE_Y, z]);
    }
    for (let z = 244; z <= 346; z += 15.2) {
      if (Math.abs(z - 290) <= 8) continue;
      arr.push([145.5, PROMENADE_Y, z]);
    }
    return arr;
  }, []);

  const eastMainBuildings = useMemo<Array<[number, number, number]>>(() => {
    const arr: Array<[number, number, number]> = [];
    for (let z = 36; z <= 156; z += 15.2) {
      if (z > 139 && z < 163) continue;
      arr.push([184.8, PROMENADE_Y, z]);
    }
    for (let z = 196; z <= 210; z += 14) arr.push([184.8, PROMENADE_Y, z]);
    for (let z = 244; z <= 368; z += 15.2) arr.push([184.8, PROMENADE_Y, z]);
    return arr;
  }, []);

  const bapuNorthBuildings = useMemo<Array<[number, number, number]>>(() => {
    const arr: Array<[number, number, number]> = [];
    for (let x = 44; x <= 142; x += 15.2) {
      if (Math.abs(x - 95) <= 8) continue;
      arr.push([x, PROMENADE_Y, 349.5]);
    }
    return arr;
  }, []);

  const bapuSouthBuildings = useMemo<Array<[number, number, number]>>(() => {
    const arr: Array<[number, number, number]> = [];
    for (let x = 22; x <= 142; x += 15.2) {
      arr.push([x, PROMENADE_Y, 380.5]);
    }
    return arr;
  }, []);

  const westStreetOuter = useMemo<Array<[number, number, number]>>(() => {
    const arr: Array<[number, number, number]> = [];
    for (let z = 220; z <= 368; z += 15.2) {
      if (z >= 282 && z <= 322) continue;
      arr.push([9.5, PROMENADE_Y, z]);
    }
    return arr;
  }, []);

  const westStreetInner = useMemo<Array<[number, number, number]>>(() => {
    const arr: Array<[number, number, number]> = [];
    for (let z = 244; z <= 346; z += 15.2) arr.push([40.5, PROMENADE_Y, z]);
    return arr;
  }, []);

  const tripoliaNorth = useMemo<Array<[number, number, number]>>(() => {
    const arr: Array<[number, number, number]> = [];
    for (let x = 22; x <= 142; x += 15.2) {
      if (Math.abs(x - 79.5) <= 9.0 || Math.abs(x - 109.0) <= 12.0) continue;
      arr.push([x, PROMENADE_Y, 209.5]);
    }
    return arr;
  }, []);

  const tripoliaSouth = useMemo<Array<[number, number, number]>>(() => {
    const arr: Array<[number, number, number]> = [];
    for (let x = 44; x <= 142; x += 15.2) arr.push([x, PROMENADE_Y, 240.5]);
    return arr;
  }, []);

  // Concrete road median divider blocks down Sireh Deori / Johari Ave (skipping intersections & crosswalks)
  const nsMedianBlocks = useMemo(() => {
    const arr: number[] = [];
    for (let z = 48; z <= 350; z += 2.3) {
      if ((z > 168 && z < 184) || (z > 213 && z < 237)) continue;
      arr.push(z);
    }
    return arr;
  }, []);

  const cityTrees = useMemo(() => TREE_POSITIONS.filter((t) => t.z >= 50 && t.z < 395), []);
  const cityLamps = useMemo(() => STREETLIGHT_POSITIONS.filter((l) => l.z >= 50 && l.z < 395), []);

  const laneDashes = useMemo(() => {
    const arr: Array<{ x: number; z: number; rotY: number }> = [];
    for (let i = 0; i < 20; i++) {
      const x = 33 + i * 6.5;
      arr.push({ x, z: 225, rotY: 0 });
      arr.push({ x, z: 365, rotY: 0 });
    }
    for (let i = 0; i < 19; i++) {
      arr.push({ x: 25, z: 235 + i * 6.8, rotY: Math.PI / 2 });
    }
    return arr;
  }, []);

  const zebraStripes = useMemo(() => {
    const centers = [
      { x: 165, z: 216, rot: 0 },
      { x: 165, z: 234, rot: 0 },
      { x: 156, z: 225, rot: Math.PI / 2 },
      { x: 165, z: 356, rot: 0 },
      { x: 156, z: 365, rot: Math.PI / 2 },
      { x: 25, z: 234, rot: 0 },
      { x: 25, z: 356, rot: 0 },
    ];
    const offsets = [-4.2, -2.5, -0.8, 0.8, 2.5, 4.2];
    const items: Array<{ x: number; z: number; rot: number }> = [];
    for (const cw of centers) {
      const cos = Math.cos(cw.rot);
      const sin = Math.sin(cw.rot);
      for (const ox of offsets) {
        items.push({ x: cw.x + ox * cos, z: cw.z - ox * sin, rot: cw.rot });
      }
    }
    return items;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (nsMedianRef.current) {
      const cYellow = new THREE.Color('#eab308');
      const cDark = new THREE.Color('#26292e');
      nsMedianBlocks.forEach((z, idx) => {
        dummy.position.set(165, ROAD_Y + 0.17, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        nsMedianRef.current!.setMatrixAt(idx, dummy.matrix);
        nsMedianRef.current!.setColorAt(idx, idx % 2 === 0 ? cYellow : cDark);
      });
      nsMedianRef.current.instanceMatrix.needsUpdate = true;
      if (nsMedianRef.current.instanceColor) nsMedianRef.current.instanceColor.needsUpdate = true;
      nsMedianRef.current.computeBoundingSphere();
    }

    if (laneDashRef.current) {
      laneDashes.forEach((d, idx) => {
        dummy.position.set(d.x, ROAD_Y + 0.045, d.z);
        dummy.rotation.set(-Math.PI / 2, 0, d.rotY);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        laneDashRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      laneDashRef.current.instanceMatrix.needsUpdate = true;
      laneDashRef.current.computeBoundingSphere();
    }

    if (zebraRef.current) {
      zebraStripes.forEach((s, idx) => {
        dummy.position.set(s.x, ROAD_Y + 0.048, s.z);
        dummy.rotation.set(-Math.PI / 2, 0, s.rot);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        zebraRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      zebraRef.current.instanceMatrix.needsUpdate = true;
      zebraRef.current.computeBoundingSphere();
    }

    if (
      cityTreeTrunkRef.current &&
      cityTreeCrownRef.current &&
      cityTreeCrownSideRef.current &&
      cityTreeCrownTopRef.current
    ) {
      cityTrees.forEach((t, idx) => {
        const yaw = idx * 0.85;
        dummy.position.set(t.x, PROMENADE_Y + 1.75 * t.scale, t.z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        cityTreeTrunkRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(t.x, PROMENADE_Y + 4.45 * t.scale, t.z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(1.06 * t.scale, 0.92 * t.scale, 1.04 * t.scale);
        dummy.updateMatrix();
        cityTreeCrownRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(
          t.x + Math.cos(yaw) * 0.92 * t.scale,
          PROMENADE_Y + 3.95 * t.scale,
          t.z + Math.sin(yaw) * 0.92 * t.scale,
        );
        dummy.rotation.set(0.1, yaw + 0.5, 0);
        dummy.scale.setScalar(0.78 * t.scale);
        dummy.updateMatrix();
        cityTreeCrownSideRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(
          t.x - Math.cos(yaw) * 0.35 * t.scale,
          PROMENADE_Y + 5.25 * t.scale,
          t.z - Math.sin(yaw) * 0.35 * t.scale,
        );
        dummy.rotation.set(0, yaw + 1.1, 0);
        dummy.scale.setScalar(0.72 * t.scale);
        dummy.updateMatrix();
        cityTreeCrownTopRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      cityTreeTrunkRef.current.instanceMatrix.needsUpdate = true;
      cityTreeTrunkRef.current.computeBoundingSphere();
      cityTreeCrownRef.current.instanceMatrix.needsUpdate = true;
      cityTreeCrownRef.current.computeBoundingSphere();
      cityTreeCrownSideRef.current.instanceMatrix.needsUpdate = true;
      cityTreeCrownSideRef.current.computeBoundingSphere();
      cityTreeCrownTopRef.current.instanceMatrix.needsUpdate = true;
      cityTreeCrownTopRef.current.computeBoundingSphere();
    }

    if (cityLampPostRef.current && cityLampLanternRef.current) {
      cityLamps.forEach((l, idx) => {
        dummy.position.set(l.x, PROMENADE_Y + 2.1, l.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cityLampPostRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(l.x, PROMENADE_Y + 4.25, l.z);
        dummy.updateMatrix();
        cityLampLanternRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      cityLampPostRef.current.instanceMatrix.needsUpdate = true;
      cityLampPostRef.current.computeBoundingSphere();
      cityLampLanternRef.current.instanceMatrix.needsUpdate = true;
      cityLampLanternRef.current.computeBoundingSphere();
    }
  }, [nsMedianBlocks, laneDashes, zebraStripes, cityTrees, cityLamps]);

  const nsGreen = signalPhase === 'NS_GREEN';
  const nsAmber = signalPhase === 'NS_AMBER';
  const ewGreen = signalPhase === 'EW_GREEN';
  const ewAmber = signalPhase === 'EW_AMBER';

  return (
    <group>
      {/* 1. CONTINUOUS PAVED ASPHALT ROAD NETWORK (Zero overlapping intersection boxes) */}
      <mesh position={[165, ROAD_Y - 0.15, 200]} material={materials.roadMat} receiveShadow>
        <boxGeometry args={[14.4, 0.3, 348]} />
      </mesh>
      <mesh position={[94.9, ROAD_Y - 0.15, 225]} material={materials.roadMat} receiveShadow>
        <boxGeometry args={[125.8, 0.3, 14.0]} />
      </mesh>
      <mesh position={[94.9, ROAD_Y - 0.15, 365]} material={materials.roadMat} receiveShadow>
        <boxGeometry args={[125.8, 0.3, 14.0]} />
      </mesh>
      <mesh position={[25, ROAD_Y - 0.15, 295]} material={materials.roadMat} receiveShadow>
        <boxGeometry args={[14.0, 0.3, 154]} />
      </mesh>

      {/* Instanced Concrete Median Divider Blocks down Sireh Deori & Johari Bazaar */}
      <instancedMesh
        ref={nsMedianRef}
        args={[undefined, materials.dividerMat, nsMedianBlocks.length]}
        receiveShadow
      >
        <boxGeometry args={[0.42, 0.34, 1.95]} />
      </instancedMesh>

      {/* Instanced Lane Markings & Zebra Crosswalks */}
      <instancedMesh
        ref={laneDashRef}
        args={[undefined, materials.laneStripeMat, laneDashes.length]}
      >
        <planeGeometry args={[2.8, 0.18]} />
      </instancedMesh>
      <instancedMesh
        ref={zebraRef}
        args={[undefined, materials.laneStripeMat, zebraStripes.length]}
      >
        <planeGeometry args={[0.68, 2.4]} />
      </instancedMesh>

      {/* 2. PINK CITY SIDEWALKS & CENTRAL WALLED CITY BASE */}
      <mesh position={[154, PROMENADE_Y - 0.16, 130]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[8, 0.3, 178]} />
      </mesh>
      <mesh position={[154, PROMENADE_Y - 0.16, 295]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[8, 0.3, 126]} />
      </mesh>
      <mesh position={[176, PROMENADE_Y - 0.16, 200]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[8, 0.3, 355]} />
      </mesh>
      <mesh position={[95, PROMENADE_Y - 0.16, 214.5]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[144, 0.3, 7]} />
      </mesh>
      <mesh position={[95, PROMENADE_Y - 0.16, 295]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[126, 0.3, 126]} />
      </mesh>
      <mesh position={[95, PROMENADE_Y - 0.16, 375.5]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[168, 0.3, 7]} />
      </mesh>
      <mesh position={[14.5, PROMENADE_Y - 0.16, 295]} material={materials.sideMat} receiveShadow>
        <boxGeometry args={[7, 0.3, 168]} />
      </mesh>

      {/* 3. REAL 3D JAIPUR HERITAGE ARCHITECTURE ROWS (Recessed Arcades, Jharokha Windows & Balconies) */}
      <HeritageArcadeRow
        positions={westMainBuildings}
        rotationY={0}
        facadeMat={materials.pinkMat}
        trimMat={materials.trimMat}
        awningMat={materials.awningRed}
        woodMat={materials.woodMat}
        jaaliMat={materials.jaaliMat}
        shopGlowMat={materials.shopGlowMat}
      />
      <HeritageArcadeRow
        positions={eastMainBuildings}
        rotationY={Math.PI}
        facadeMat={materials.pinkMat}
        trimMat={materials.trimMat}
        awningMat={materials.awningOchre}
        woodMat={materials.woodMat}
        jaaliMat={materials.jaaliMat}
        shopGlowMat={materials.shopGlowMat}
      />
      <HeritageArcadeRow
        positions={bapuNorthBuildings}
        rotationY={-Math.PI / 2}
        facadeMat={materials.pinkMat}
        trimMat={materials.trimMat}
        awningMat={materials.awningOchre}
        woodMat={materials.woodMat}
        jaaliMat={materials.jaaliMat}
        shopGlowMat={materials.shopGlowMat}
      />
      <HeritageArcadeRow
        positions={bapuSouthBuildings}
        rotationY={Math.PI / 2}
        facadeMat={materials.pinkMat}
        trimMat={materials.trimMat}
        awningMat={materials.awningRed}
        woodMat={materials.woodMat}
        jaaliMat={materials.jaaliMat}
        shopGlowMat={materials.shopGlowMat}
      />
      <HeritageArcadeRow
        positions={westStreetOuter}
        rotationY={0}
        facadeMat={materials.pinkMat}
        trimMat={materials.trimMat}
        awningMat={materials.awningRed}
        woodMat={materials.woodMat}
        jaaliMat={materials.jaaliMat}
        shopGlowMat={materials.shopGlowMat}
      />
      <HeritageArcadeRow
        positions={westStreetInner}
        rotationY={Math.PI}
        facadeMat={materials.pinkMat}
        trimMat={materials.trimMat}
        awningMat={materials.awningOchre}
        woodMat={materials.woodMat}
        jaaliMat={materials.jaaliMat}
        shopGlowMat={materials.shopGlowMat}
      />
      <HeritageArcadeRow
        positions={tripoliaNorth}
        rotationY={-Math.PI / 2}
        facadeMat={materials.pinkMat}
        trimMat={materials.trimMat}
        awningMat={materials.awningOchre}
        woodMat={materials.woodMat}
        jaaliMat={materials.jaaliMat}
        shopGlowMat={materials.shopGlowMat}
      />
      <HeritageArcadeRow
        positions={tripoliaSouth}
        rotationY={Math.PI / 2}
        facadeMat={materials.pinkMat}
        trimMat={materials.trimMat}
        awningMat={materials.awningRed}
        woodMat={materials.woodMat}
        jaaliMat={materials.jaaliMat}
        shopGlowMat={materials.shopGlowMat}
      />

      {/* 4. HAWA MAHAL MARKET SHOPS ON BOTH SIDES (Sireh Deori Bazaar: Jewellery, Sarees, Handicrafts, Sweets, Mojari, Souvenirs) */}
      <HeritageShopDisplay
        position={[151.0, PROMENADE_Y, 102.0]}
        rotationY={Math.PI / 2}
        signTex={textures.sareeSign}
        colorA="#be185d"
        colorB="#f59e0b"
      />
      <HeritageShopDisplay
        position={[179.0, PROMENADE_Y, 118.0]}
        rotationY={-Math.PI / 2}
        signTex={textures.craftSign}
        colorA="#0284c7"
        colorB="#facc15"
      />
      <HeritageShopDisplay
        position={[151.0, PROMENADE_Y, 143.0]}
        rotationY={Math.PI / 2}
        signTex={textures.souvenirSign}
        colorA="#dc2626"
        colorB="#0d9488"
      />
      <HeritageShopDisplay
        position={[179.0, PROMENADE_Y, 134.0]}
        rotationY={-Math.PI / 2}
        signTex={textures.sweetSign}
        colorA="#f59e0b"
        colorB="#fef3c7"
      />
      <HeritageShopDisplay
        position={[179.0, PROMENADE_Y, 200.0]}
        rotationY={-Math.PI / 2}
        signTex={textures.mojariSign}
        colorA="#b45309"
        colorB="#e11d48"
      />

      {/* 5. JOHARI BAZAAR & BAPU BAZAAR DECORATIVE SHOWFRONTS (Walk-in interiors handled in EnterableInteriors) */}
      <HeritageShopDisplay
        position={[179.0, PROMENADE_Y, 260.0]}
        rotationY={-Math.PI / 2}
        signTex={textures.sareeSign}
        colorA="#db2777"
        colorB="#eab308"
      />
      <mesh position={[179.8, PROMENADE_Y + 4.1, 282]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[6.4, 1.8]} />
        <meshStandardMaterial map={textures.johariSign} roughness={0.5} />
      </mesh>
      <HeritageShopDisplay
        position={[151.0, PROMENADE_Y, 326.0]}
        rotationY={Math.PI / 2}
        signTex={textures.sweetSign}
        colorA="#f59e0b"
        colorB="#fde68a"
      />
      <HeritageShopDisplay
        position={[130.0, PROMENADE_Y, 375.5]}
        rotationY={Math.PI}
        signTex={textures.mojariSign}
        colorA="#d97706"
        colorB="#dc2626"
      />

      {/* 7. DIRECTIONAL HERITAGE ROAD SIGNS & STREET VENDORS */}
      <group position={[157.5, PROMENADE_Y, 44.5]} rotation={[0, -Math.PI / 4, 0]}>
        <mesh position={[0, 1.6, 0]} material={materials.ironMat}>
          <cylinderGeometry args={[0.06, 0.08, 3.2, 8]} />
        </mesh>
        <mesh position={[0, 2.9, 0]}>
          <boxGeometry args={[2.8, 1.0, 0.1]} />
          <meshStandardMaterial map={textures.dirHawa} roughness={0.5} />
        </mesh>
      </group>

      <group position={[152.5, PROMENADE_Y, 217.5]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 1.6, 0]} material={materials.ironMat}>
          <cylinderGeometry args={[0.06, 0.08, 3.2, 8]} />
        </mesh>
        <mesh position={[0, 2.9, 0]}>
          <boxGeometry args={[2.8, 1.0, 0.1]} />
          <meshStandardMaterial map={textures.dirChaupar} roughness={0.5} />
        </mesh>
      </group>

      {/* Street Vendor Carts (Flowers, Lac Bangles & Chai) */}
      <group position={[177.2, PROMENADE_Y, 276.0]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[1.1, 0.64, 2.0]} />
          <meshStandardMaterial color="#6e3f23" roughness={0.82} />
        </mesh>
        {[-0.45, 0, 0.45].map((mz, i) => (
          <mesh key={i} position={[0, 0.9, mz]} castShadow>
            <cylinderGeometry args={[0.26, 0.2, 0.22, 10]} />
            <meshStandardMaterial color={i === 1 ? '#f59e0b' : '#ea580c'} roughness={0.7} />
          </mesh>
        ))}
      </group>
      <group position={[112.0, PROMENADE_Y, 355.0]}>
        <mesh position={[0, 0.46, 0]} castShadow>
          <boxGeometry args={[1.8, 0.62, 0.95]} />
          <meshStandardMaterial color="#5c3621" roughness={0.82} />
        </mesh>
        {[-0.5, 0, 0.5].map((bx, i) => (
          <mesh key={i} position={[bx, 0.86, 0]} rotation={[0.4, 0, 0]}>
            <torusGeometry args={[0.14, 0.04, 8, 14]} />
            <meshStandardMaterial color={['#e11d48', '#eab308', '#0284c7'][i]} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* 8. TRAFFIC SIGNALS AT BADI CHAUPAR & JOHARI-BAPU INTERSECTIONS */}
      <TrafficSignalPost position={[157.6, PROMENADE_Y, 217.6]} rotationY={0} isGreen={nsGreen} isAmber={nsAmber} />
      <TrafficSignalPost position={[172.4, PROMENADE_Y, 232.4]} rotationY={Math.PI} isGreen={nsGreen} isAmber={nsAmber} />
      <TrafficSignalPost position={[157.6, PROMENADE_Y, 232.4]} rotationY={Math.PI / 2} isGreen={ewGreen} isAmber={ewAmber} />
      <TrafficSignalPost position={[157.6, PROMENADE_Y, 357.6]} rotationY={0} isGreen={nsGreen} isAmber={nsAmber} />
      <TrafficSignalPost position={[157.6, PROMENADE_Y, 372.4]} rotationY={Math.PI / 2} isGreen={ewGreen} isAmber={ewAmber} />

      {/* 9. INSTANCED PINK CITY TREES & HERITAGE STREETLIGHTS */}
      <instancedMesh
        ref={cityTreeTrunkRef}
        args={[undefined, materials.trunkMat, cityTrees.length]}
      >
        <cylinderGeometry args={[0.2, 0.32, 3.5, 7]} />
      </instancedMesh>
      <instancedMesh
        ref={cityTreeCrownRef}
        args={[undefined, materials.leafMat, cityTrees.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1.65, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={cityTreeCrownSideRef}
        args={[undefined, materials.leafAltMat, cityTrees.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1.45, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={cityTreeCrownTopRef}
        args={[undefined, materials.leafTopMat, cityTrees.length]}
        castShadow
      >
        <dodecahedronGeometry args={[1.35, 1]} />
      </instancedMesh>

      <instancedMesh
        ref={cityLampPostRef}
        args={[undefined, materials.ironMat, cityLamps.length]}
      >
        <cylinderGeometry args={[0.07, 0.12, 4.2, 7]} />
      </instancedMesh>
      <instancedMesh
        ref={cityLampLanternRef}
        args={[undefined, materials.lanternMat, cityLamps.length]}
      >
        <cylinderGeometry args={[0.18, 0.12, 0.36, 6]} />
      </instancedMesh>
    </group>
  );
}
