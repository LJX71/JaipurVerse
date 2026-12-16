import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import {
  GT_CENTRAL_POS,
  GT_WTP_PHOTO_POS,
  PROMENADE_Y,
  RAJ_MANDIR_PHOTO_POS,
  RAJ_MANDIR_POS,
  ROAD_Y,
  STATUE_CIRCLE_POS,
  STATUE_PHOTO_POS,
} from '../../world/colliders';
import {
  createAsphaltTexture,
  createModernGlassGridTexture,
  createPromenadeStoneTexture,
  createRajMandirMarqueeTexture,
  createSignTexture,
} from '../../world/textures';

interface NewJaipurLandmarksProps {
  timeOfDay: TimeOfDay;
}

const _bulbDummy = new THREE.Object3D();

function ViewfinderMarker({ position }: { position: [number, number, number] }) {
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

/**
 * Iconic Real-World Jaipur Urban Landmarks:
 * 1. Statue Circle Roundabout & Maharaja Sawai Jai Singh II Marble Canopy
 * 2. Raj Mandir Cinema Art Moderne Theatre & MI Road / Panch Batti Spur
 * 3. Gaurav Tower (GT Central Plaza) Opposite World Trade Park
 */
export function NewJaipurLandmarks({ timeOfDay }: NewJaipurLandmarksProps) {
  const stringBulbRef = useRef<THREE.InstancedMesh>(null);

  const textures = useMemo(() => {
    const asphalt = createAsphaltTexture(18, 2);
    const stone = createPromenadeStoneTexture(16, 4);
    const rajMarquee = createRajMandirMarqueeTexture();
    const glassCurtain = createModernGlassGridTexture(3, 5);
    const gtSign = createSignTexture(
      'GAURAV TOWER · GT CENTRAL',
      'MALVIYA NAGAR PLAZA · JAIPUR',
      '#0f172a',
      '#38bdf8',
      '#f8fafc',
    );
    return { asphalt, stone, rajMarquee, glassCurtain, gtSign };
  }, []);

  const materials = useMemo(() => {
    const roadMat = new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.88 });
    const stoneMat = new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.84 });
    const marbleMat = new THREE.MeshStandardMaterial({ color: '#faf6ef', roughness: 0.35, metalness: 0.08 });
    const lawnMat = new THREE.MeshStandardMaterial({ color: '#396d32', roughness: 0.9 });
    const waterFountainMat = new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      roughness: 0.12,
      metalness: 0.2,
      clearcoat: 1,
    });
    const rajPinkMat = new THREE.MeshStandardMaterial({ color: '#efb8c6', roughness: 0.65 });
    const rajCreamMat = new THREE.MeshStandardMaterial({ color: '#fbf4ea', roughness: 0.6 });
    const rajMarqueeMat = new THREE.MeshStandardMaterial({
      map: textures.rajMarquee,
      emissiveMap: textures.rajMarquee,
      emissive: new THREE.Color('#ffbfd6'),
      emissiveIntensity: 0.65,
      roughness: 0.35,
    });
    const gtGlassMat = new THREE.MeshStandardMaterial({
      map: textures.glassCurtain,
      roughness: 0.16,
      metalness: 0.65,
    });
    const gtSteelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.32, metalness: 0.78 });
    const gtSignMat = new THREE.MeshStandardMaterial({ map: textures.gtSign, roughness: 0.4 });
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: '#5c4331', roughness: 0.92 });
    const palmLeafMat = new THREE.MeshStandardMaterial({ color: '#2f6a2e', roughness: 0.8 });
    const canopyMidMat = new THREE.MeshStandardMaterial({ color: '#3b7a34', roughness: 0.82 });
    const canopyBrightMat = new THREE.MeshStandardMaterial({ color: '#4c8e3e', roughness: 0.82 });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: '#f1ede4',
      roughness: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const stringBulbMat = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: new THREE.Color('#ffbe55'),
      emissiveIntensity: 2.2,
    });

    return {
      roadMat,
      stoneMat,
      marbleMat,
      lawnMat,
      waterFountainMat,
      rajPinkMat,
      rajCreamMat,
      rajMarqueeMat,
      gtGlassMat,
      gtSteelMat,
      gtSignMat,
      treeTrunkMat,
      palmLeafMat,
      canopyMidMat,
      canopyBrightMat,
      stripeMat,
      stringBulbMat,
    };
  }, [textures]);

  useEffect(() => {
    materials.rajMarqueeMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 1.85 : timeOfDay === 'sunset' ? 1.05 : 0.42;
    materials.stringBulbMat.emissiveIntensity =
      timeOfDay === 'twilight' ? 3.2 : timeOfDay === 'sunset' ? 2.0 : 0.4;
  }, [timeOfDay, materials.rajMarqueeMat, materials.stringBulbMat]);

  // Populate string lights draped across GT Central plaza courtyard trees
  const stringBulbs = useMemo(() => {
    const arr: Array<[number, number, number]> = [];
    for (let z = 822; z <= 868; z += 11.5) {
      for (let i = 0; i < 6; i++) {
        const t = i / 5;
        const bx = THREE.MathUtils.lerp(127, 139, t);
        const sag = Math.sin(t * Math.PI) * 0.65;
        arr.push([bx, PROMENADE_Y + 4.8 - sag, z]);
      }
    }
    return arr;
  }, []);

  useEffect(() => {
    if (!stringBulbRef.current) return;
    stringBulbs.forEach(([x, y, z], idx) => {
      _bulbDummy.position.set(x, y, z);
      _bulbDummy.rotation.set(0, 0, 0);
      _bulbDummy.scale.set(1, 1, 1);
      _bulbDummy.updateMatrix();
      stringBulbRef.current!.setMatrixAt(idx, _bulbDummy.matrix);
    });
    stringBulbRef.current.instanceMatrix.needsUpdate = true;
    stringBulbRef.current.computeBoundingSphere();
  }, [stringBulbs]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  return (
    <group>
      {/* ==================================================================
          1. STATUE CIRCLE ROUNDABOUT & MAHARAJA SAWAI JAI SINGH II (115, 420)
          ================================================================== */}
      <group>
        {/* Broad 24m E-W Divided Boulevard linking Statue Circle cleanly to JLN Marg (X: 115..156, Z: 408..432) */}
        <mesh position={[135.5, ROAD_Y - 0.15, 420]} material={materials.roadMat} receiveShadow>
          <boxGeometry args={[41, 0.3, 24]} />
        </mesh>
        {/* North & South Stone Boulevard Sidewalks */}
        <mesh position={[135.5, PROMENADE_Y - 0.15, 405.75]} material={materials.stoneMat} receiveShadow>
          <boxGeometry args={[41, 0.3, 4.5]} />
        </mesh>
        <mesh position={[135.5, PROMENADE_Y - 0.15, 434.25]} material={materials.stoneMat} receiveShadow>
          <boxGeometry args={[41, 0.3, 4.5]} />
        </mesh>
        {/* Landscaped Central Boulevard Median Island (X: 133..153, Z = 420) */}
        <mesh position={[143, ROAD_Y + 0.14, 420]} material={materials.stoneMat} receiveShadow>
          <boxGeometry args={[19.5, 0.28, 1.5]} />
        </mesh>
        <mesh position={[143, ROAD_Y + 0.31, 420]} material={materials.lawnMat}>
          <boxGeometry args={[18.6, 0.1, 1.0]} />
        </mesh>
        {/* White Lane Edge Stripes & JLN Junction Zebra Crossing */}
        <mesh position={[135.5, ROAD_Y + 0.04, 408.6]} rotation={[-Math.PI / 2, 0, 0]} material={materials.stripeMat}>
          <planeGeometry args={[39, 0.16]} />
        </mesh>
        <mesh position={[135.5, ROAD_Y + 0.04, 431.4]} rotation={[-Math.PI / 2, 0, 0]} material={materials.stripeMat}>
          <planeGeometry args={[39, 0.16]} />
        </mesh>
        {[-9, -6.5, -4, -1.5, 1.5, 4, 6.5, 9].map((zo, zi) => (
          <mesh key={`sc-zx-${zi}`} position={[154.8, ROAD_Y + 0.045, 420 + zo]} rotation={[-Math.PI / 2, 0, 0]} material={materials.stripeMat}>
            <planeGeometry args={[2.1, 0.85]} />
          </mesh>
        ))}
        {/* Roundabout Circular Asphalt Ring (outerR 18.6, inner island 8.6) */}
        <mesh
          position={[STATUE_CIRCLE_POS.x, ROAD_Y + 0.025, STATUE_CIRCLE_POS.z]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.roadMat}
          receiveShadow
        >
          <ringGeometry args={[8.5, 18.6, 40]} />
        </mesh>

        {/* Central Landscaped Island + Fountain + White Marble Maharaja Canopy */}
        <group position={[STATUE_CIRCLE_POS.x, ROAD_Y, STATUE_CIRCLE_POS.z]}>
          <mesh position={[0, 0.2, 0]} material={materials.stoneMat} receiveShadow>
            <cylinderGeometry args={[8.5, 8.8, 0.4, 32]} />
          </mesh>
          <mesh position={[0, 0.42, 0]} material={materials.lawnMat} receiveShadow>
            <cylinderGeometry args={[7.8, 7.8, 0.08, 32]} />
          </mesh>
          {/* Fountain water ring */}
          <mesh position={[0, 0.48, 0]} material={materials.waterFountainMat}>
            <cylinderGeometry args={[5.4, 5.4, 0.1, 28]} />
          </mesh>
          {/* Carved Marble Canopy & Maharaja Sawai Jai Singh II Statue */}
          <mesh position={[0, 1.35, 0]} material={materials.marbleMat} castShadow>
            <cylinderGeometry args={[2.3, 2.7, 1.8, 8]} />
          </mesh>
          {/* Standing Marble Statue Silhouette */}
          <mesh position={[0, 3.15, 0]} material={materials.marbleMat} castShadow>
            <cylinderGeometry args={[0.38, 0.52, 1.85, 10]} />
          </mesh>
          <mesh position={[0, 4.25, 0]} material={materials.marbleMat} castShadow>
            <sphereGeometry args={[0.3, 10, 8]} />
          </mesh>
          {/* Four Marble Chhatri Pillars & Carved Cupola */}
          {[-1.55, 1.55].map((sx) =>
            [-1.55, 1.55].map((sz) => (
              <mesh
                key={`st-${sx}-${sz}`}
                position={[sx, 3.75, sz]}
                material={materials.marbleMat}
                castShadow
              >
                <cylinderGeometry args={[0.16, 0.2, 3.3, 8]} />
              </mesh>
            )),
          )}
          <mesh position={[0, 5.55, 0]} material={materials.marbleMat}>
            <boxGeometry args={[3.9, 0.35, 3.9]} />
          </mesh>
          <mesh position={[0, 6.2, 0]} material={materials.marbleMat} castShadow>
            <sphereGeometry args={[1.95, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          </mesh>

          {/* Surrounding Layered Ornamental Palms */}
          {[0.6, 2.2, 3.8, 5.3].map((pa, pi) => (
            <group key={`spalm-${pi}`} position={[Math.cos(pa) * 6.5, 0.4, Math.sin(pa) * 6.5]}>
              <mesh position={[0, 2.1, 0]} material={materials.treeTrunkMat}>
                <cylinderGeometry args={[0.16, 0.24, 4.2, 7]} />
              </mesh>
              <mesh position={[0, 4.2, 0]} material={materials.palmLeafMat}>
                <dodecahedronGeometry args={[1.3, 1]} />
              </mesh>
              <mesh position={[0.45, 4.55, 0.32]} material={materials.canopyMidMat}>
                <dodecahedronGeometry args={[0.92, 1]} />
              </mesh>
              <mesh position={[-0.38, 4.9, -0.26]} material={materials.canopyBrightMat}>
                <dodecahedronGeometry args={[0.78, 1]} />
              </mesh>
            </group>
          ))}
        </group>

        <ViewfinderMarker position={[STATUE_PHOTO_POS.x, STATUE_PHOTO_POS.y, STATUE_PHOTO_POS.z]} />
      </group>

      {/* ==================================================================
          3. RAJ MANDIR CINEMA & MI ROAD PANCH BATTI SPUR (-140, 310)
          ================================================================== */}
      <group>
        {/* MI Road Asphalt Spur connecting Pink City West Street cleanly at X=18 without overlap */}
        <mesh position={[-54, ROAD_Y - 0.15, 310]} material={materials.roadMat} receiveShadow>
          <boxGeometry args={[144, 0.3, 14]} />
        </mesh>
        <mesh position={[-120, PROMENADE_Y - 0.12, 310]} material={materials.stoneMat} receiveShadow>
          <boxGeometry args={[16, 0.24, 34]} />
        </mesh>

        {/* Raj Mandir Art Moderne Meringue Building (X: -158..-127, Z: 294..326) */}
        <group position={[RAJ_MANDIR_POS.x, PROMENADE_Y, RAJ_MANDIR_POS.z]}>
          {/* Stepped Entrance Plinth */}
          <mesh position={[12, 0.4, 0]} material={materials.rajCreamMat} receiveShadow>
            <boxGeometry args={[8, 0.8, 30]} />
          </mesh>
          {/* Main Auditorium & Lobby Mass */}
          <mesh position={[-2, 7.6, 0]} material={materials.rajPinkMat} castShadow receiveShadow>
            <boxGeometry args={[28, 14.2, 31]} />
          </mesh>
          {/* Art Moderne Curved Cream Cornice Bands & Vertical Fins */}
          <mesh position={[2, 15.0, 0]} material={materials.rajCreamMat}>
            <boxGeometry args={[24, 0.85, 32.2]} />
          </mesh>
          <mesh position={[8, 12.2, 0]} material={materials.rajCreamMat} castShadow>
            <cylinderGeometry args={[6.4, 6.8, 12.6, 16]} />
          </mesh>
          {[-11, -7, -3, 3, 7, 11].map((fz, fi) => (
            <mesh key={`rmf-${fi}`} position={[12.5, 7.8, fz]} material={materials.rajCreamMat} castShadow>
              <boxGeometry args={[1.4, 13.8, 0.7]} />
            </mesh>
          ))}
          {/* Grand Sweeping Canopy & Glowing Marquee Sign Facing East */}
          <mesh position={[14.2, 4.6, 0]} material={materials.rajCreamMat} castShadow>
            <boxGeometry args={[5.2, 0.85, 16.5]} />
          </mesh>
          <mesh position={[16.9, 5.2, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.rajMarqueeMat}>
            <planeGeometry args={[13.6, 3.6]} />
          </mesh>
        </group>

        <ViewfinderMarker
          position={[RAJ_MANDIR_PHOTO_POS.x, RAJ_MANDIR_PHOTO_POS.y, RAJ_MANDIR_PHOTO_POS.z]}
        />
      </group>

      {/* ==================================================================
          4. GAURAV TOWER / GT CENTRAL PLAZA (X=115, Z=845) OPPOSITE WTP
          ================================================================== */}
      <group>
        {/* Forecourt Stone Promenade & Asphalt Pull-In */}
        <mesh position={[146, ROAD_Y - 0.145, 845]} material={materials.roadMat} receiveShadow>
          <boxGeometry args={[20, 0.3, 58]} />
        </mesh>
        <mesh position={[124, PROMENADE_Y - 0.12, 845]} material={materials.stoneMat} receiveShadow>
          <boxGeometry args={[34, 0.25, 62]} />
        </mesh>

        {/* Contemporary Glass-and-Steel GT Central Twin Wings */}
        <group position={[GT_CENTRAL_POS.x, PROMENADE_Y, GT_CENTRAL_POS.z]}>
          <mesh position={[-4, 10.5, -14.5]} material={materials.gtGlassMat} castShadow receiveShadow>
            <boxGeometry args={[22, 21, 18]} />
          </mesh>
          <mesh position={[-4, 10.5, 14.5]} material={materials.gtGlassMat} castShadow receiveShadow>
            <boxGeometry args={[22, 21, 18]} />
          </mesh>
          {/* Steel Skybridge & Fascia Sign Facing JLN Marg & WTP */}
          <mesh position={[-2, 13.5, 0]} material={materials.gtSteelMat} castShadow>
            <boxGeometry args={[18, 4.4, 12]} />
          </mesh>
          <mesh position={[7.2, 13.8, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.gtSignMat}>
            <planeGeometry args={[11.2, 3.1]} />
          </mesh>
          {/* Plaza Courtyard Layered Trees */}
          {[-23, -11.5, 11.5, 23].map((tz, ti) => (
            <group key={`gt-tree-${ti}`} position={[15.5, 0, tz]}>
              <mesh position={[0, 1.9, 0]} material={materials.treeTrunkMat}>
                <cylinderGeometry args={[0.18, 0.26, 3.8, 7]} />
              </mesh>
              <mesh position={[0, 4.25, 0]} material={materials.palmLeafMat}>
                <dodecahedronGeometry args={[1.55, 1]} />
              </mesh>
              <mesh position={[0.62, 4.7, -0.42]} material={materials.canopyMidMat}>
                <dodecahedronGeometry args={[1.15, 1]} />
              </mesh>
              <mesh position={[-0.5, 5.2, 0.38]} material={materials.canopyBrightMat}>
                <dodecahedronGeometry args={[0.95, 1]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Warm String Lights Draped Across GT Central Courtyard */}
        <instancedMesh
          ref={stringBulbRef}
          args={[undefined, materials.stringBulbMat, stringBulbs.length]}
        >
          <sphereGeometry args={[0.11, 6, 6]} />
        </instancedMesh>

        <ViewfinderMarker
          position={[GT_WTP_PHOTO_POS.x, GT_WTP_PHOTO_POS.y, GT_WTP_PHOTO_POS.z]}
        />
      </group>
    </group>
  );
}
