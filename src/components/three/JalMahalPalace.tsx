import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import { PALACE_POS } from '../../world/colliders';
import { createSandstoneTexture } from '../../world/textures';

interface JalMahalPalaceProps {
  timeOfDay: TimeOfDay;
}

/**
 * Reusable Rajasthani Chhatri (octagonal pillared pavilion + bulbous dome + kalash finial).
 */
function CornerChhatri({
  position,
  scale = 1,
  sandstoneMat,
  creamMat,
  brassMat,
  glowMat,
}: {
  position: [number, number, number];
  scale?: number;
  sandstoneMat: THREE.Material;
  creamMat: THREE.Material;
  brassMat: THREE.Material;
  glowMat: THREE.MeshStandardMaterial;
}) {
  const domeGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.55, 0.05),
      new THREE.Vector2(1.75, 0.55),
      new THREE.Vector2(1.62, 1.15),
      new THREE.Vector2(1.12, 1.72),
      new THREE.Vector2(0.45, 2.15),
      new THREE.Vector2(0.18, 2.38),
      new THREE.Vector2(0.0, 2.42),
    ];
    return new THREE.LatheGeometry(pts, 16);
  }, []);

  useEffect(() => {
    return () => domeGeo.dispose();
  }, [domeGeo]);

  const pillarAngles = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4);

  return (
    <group position={position} scale={scale}>
      {/* Plinth */}
      <mesh position={[0, 0.35, 0]} material={sandstoneMat} castShadow receiveShadow>
        <cylinderGeometry args={[1.9, 2.05, 0.7, 8]} />
      </mesh>

      {/* 8 slender carved columns */}
      {pillarAngles.map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * 1.48, 1.75, Math.sin(a) * 1.48]}
          material={creamMat}
          castShadow
        >
          <cylinderGeometry args={[0.1, 0.13, 2.15, 8]} />
        </mesh>
      ))}

      {/* Inner warm lantern glow core for twilight */}
      <mesh position={[0, 1.95, 0]} material={glowMat}>
        <cylinderGeometry args={[0.75, 0.75, 1.3, 8]} />
      </mesh>

      {/* Sloping stone chhajja overhang */}
      <mesh position={[0, 2.9, 0]} material={sandstoneMat} castShadow>
        <cylinderGeometry args={[1.8, 2.55, 0.42, 8]} />
      </mesh>

      {/* Drum */}
      <mesh position={[0, 3.3, 0]} material={creamMat}>
        <cylinderGeometry args={[1.55, 1.65, 0.45, 12]} />
      </mesh>

      {/* Bulbous fluted dome */}
      <mesh position={[0, 3.48, 0]} geometry={domeGeo} material={creamMat} castShadow />

      {/* Brass Kalash finial */}
      <mesh position={[0, 6.2, 0]} material={brassMat}>
        <cylinderGeometry args={[0.04, 0.18, 0.75, 8]} />
      </mesh>
      <mesh position={[0, 6.1, 0]} material={brassMat}>
        <sphereGeometry args={[0.2, 10, 8]} />
      </mesh>
    </group>
  );
}

/**
 * Curved Bangla vaulted pavilion seen at the center top of Jal Mahal's main facade.
 */
function BanglaPavilion({
  position,
  rotationY = 0,
  sandstoneMat,
  creamMat,
  brassMat,
  glowMat,
}: {
  position: [number, number, number];
  rotationY?: number;
  sandstoneMat: THREE.Material;
  creamMat: THREE.Material;
  brassMat: THREE.Material;
  glowMat: THREE.MeshStandardMaterial;
}) {
  const roofGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-3.4, 0);
    shape.quadraticCurveTo(0, 2.4, 3.4, 0);
    shape.lineTo(3.1, -0.35);
    shape.quadraticCurveTo(0, 1.75, -3.1, -0.35);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 4.8,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -2.4);
    return geo;
  }, []);

  useEffect(() => {
    return () => roofGeo.dispose();
  }, [roofGeo]);

  const cols = [-2.4, -0.85, 0.85, 2.4];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Pavilion platform */}
      <mesh position={[0, 0.25, 0]} material={sandstoneMat} castShadow receiveShadow>
        <boxGeometry args={[6.6, 0.5, 4.6]} />
      </mesh>

      {/* Columns */}
      {cols.map((cx, i) => (
        <group key={i}>
          <mesh position={[cx, 1.75, 1.9]} material={creamMat} castShadow>
            <cylinderGeometry args={[0.12, 0.15, 2.5, 8]} />
          </mesh>
          <mesh position={[cx, 1.75, -1.9]} material={creamMat} castShadow>
            <cylinderGeometry args={[0.12, 0.15, 2.5, 8]} />
          </mesh>
        </group>
      ))}

      {/* Inner warm glow at twilight */}
      <mesh position={[0, 1.75, 0]} material={glowMat}>
        <boxGeometry args={[4.4, 1.9, 2.8]} />
      </mesh>

      {/* Sloping chhajja eave */}
      <mesh position={[0, 3.1, 0]} material={sandstoneMat}>
        <boxGeometry args={[7.2, 0.24, 5.2]} />
      </mesh>

      {/* Curved Bangla vaulted roof */}
      <mesh position={[0, 3.3, 0]} geometry={roofGeo} material={creamMat} castShadow />

      {/* Three brass finials along crest */}
      {[-1.5, 0, 1.5].map((fx, i) => (
        <mesh key={i} position={[fx, 4.75, 0]} material={brassMat}>
          <coneGeometry args={[0.14, 0.65, 8]} />
        </mesh>
      ))}
    </group>
  );
}

export function JalMahalPalace({ timeOfDay }: JalMahalPalaceProps) {
  const floodLight1Ref = useRef<THREE.PointLight>(null);
  const floodLight2Ref = useRef<THREE.PointLight>(null);

  const { sandstoneTex, sandstoneMat, creamMat, darkArchMat, brassMat, glowMat, treeMat, woodMat } =
    useMemo(() => {
      const tex = createSandstoneTexture('#dda26b', '#cf8d58', '#a96e3f', 6, 3);
      const sMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.82,
        metalness: 0.04,
      });
      const cMat = new THREE.MeshStandardMaterial({
        color: '#ebd3b2',
        roughness: 0.68,
        metalness: 0.05,
      });
      const dMat = new THREE.MeshStandardMaterial({
        color: '#2c1d16',
        roughness: 0.9,
        metalness: 0.0,
        emissive: new THREE.Color('#ff9d3b'),
        emissiveIntensity: 0.0,
      });
      const bMat = new THREE.MeshStandardMaterial({
        color: '#e5b84b',
        roughness: 0.28,
        metalness: 0.88,
      });
      const gMat = new THREE.MeshStandardMaterial({
        color: '#3a2417',
        roughness: 0.85,
        emissive: new THREE.Color('#ffb347'),
        emissiveIntensity: 0.0,
      });
      const tMat = new THREE.MeshStandardMaterial({
        color: '#2f5928',
        roughness: 0.88,
        metalness: 0.0,
      });
      const wMat = new THREE.MeshStandardMaterial({
        color: '#5a3822',
        roughness: 0.85,
      });
      return {
        sandstoneTex: tex,
        sandstoneMat: sMat,
        creamMat: cMat,
        darkArchMat: dMat,
        brassMat: bMat,
        glowMat: gMat,
        treeMat: tMat,
        woodMat: wMat,
      };
    }, []);

  // Diagonal staircase wing facade geometry (distinctive feature in Ref Photos 2, 3, 4)
  const diagWingGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-15.5, 0);
    shape.lineTo(-15.5, 0.9);
    shape.lineTo(-4.8, 4.7);
    shape.lineTo(4.8, 4.7);
    shape.lineTo(15.5, 0.9);
    shape.lineTo(15.5, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 2.2,
      bevelEnabled: false,
    });
    geo.translate(0, 0, -1.1);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      sandstoneTex.dispose();
      sandstoneMat.dispose();
      creamMat.dispose();
      darkArchMat.dispose();
      brassMat.dispose();
      glowMat.dispose();
      treeMat.dispose();
      woodMat.dispose();
      diagWingGeo.dispose();
    };
  }, [sandstoneTex, sandstoneMat, creamMat, darkArchMat, brassMat, glowMat, treeMat, woodMat, diagWingGeo]);

  // Smoothly animate twilight floodlights (matching Photo 3 illuminated Jal Mahal)
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.exp(-3.0 * dt);
    const targetGlow = timeOfDay === 'twilight' ? 2.4 : timeOfDay === 'sunset' ? 0.65 : 0.0;
    const targetArchGlow = timeOfDay === 'twilight' ? 1.5 : timeOfDay === 'sunset' ? 0.35 : 0.0;
    const targetLight = timeOfDay === 'twilight' ? 85 : timeOfDay === 'sunset' ? 22 : 0.0;

    glowMat.emissiveIntensity = THREE.MathUtils.lerp(glowMat.emissiveIntensity, targetGlow, k);
    darkArchMat.emissiveIntensity = THREE.MathUtils.lerp(
      darkArchMat.emissiveIntensity,
      targetArchGlow,
      k,
    );
    if (floodLight1Ref.current) {
      floodLight1Ref.current.intensity = THREE.MathUtils.lerp(
        floodLight1Ref.current.intensity,
        targetLight,
        k,
      );
    }
    if (floodLight2Ref.current) {
      floodLight2Ref.current.intensity = THREE.MathUtils.lerp(
        floodLight2Ref.current.intensity,
        targetLight,
        k,
      );
    }
  });

  // 9 arch bay offsets along the 34m palace facade
  const archOffsets = [-12.8, -9.6, -6.4, -3.2, 0, 3.2, 6.4, 9.6, 12.8];
  const cornerOffsets: [number, number][] = [
    [-17.2, 17.2],
    [17.2, 17.2],
    [-17.2, -17.2],
    [17.2, -17.2],
  ];

  return (
    <group position={[PALACE_POS.x, PALACE_POS.y, PALACE_POS.z]}>
      {/* Submerged lower palace base rising out of Man Sagar Lake */}
      <mesh position={[0, 1.8, 0]} material={sandstoneMat} castShadow receiveShadow>
        <boxGeometry args={[35.5, 4.8, 35.5]} />
      </mesh>

      {/* Carved cornice band above lower arcade */}
      <mesh position={[0, 4.25, 0]} material={creamMat} receiveShadow>
        <boxGeometry args={[36.4, 0.36, 36.4]} />
      </mesh>

      {/* Main upper perimeter courtyard walls */}
      <mesh position={[0, 6.3, 0]} material={sandstoneMat} castShadow receiveShadow>
        <boxGeometry args={[34.2, 4.0, 34.2]} />
      </mesh>

      {/* Lower waterline arched colonnade recesses on all 4 facades */}
      {archOffsets.map((offset, idx) => (
        <group key={idx}>
          {/* Front (+Z, facing promenade) */}
          <mesh position={[offset, 1.65, 17.82]} material={darkArchMat}>
            <boxGeometry args={[1.65, 2.8, 0.25]} />
          </mesh>
          <mesh position={[offset, 3.05, 17.82]} material={darkArchMat} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.82, 0.82, 0.25, 12, 1, false, 0, Math.PI]} />
          </mesh>
          {/* Back (-Z) */}
          <mesh position={[offset, 1.65, -17.82]} material={darkArchMat}>
            <boxGeometry args={[1.65, 2.8, 0.25]} />
          </mesh>
          {/* Left (-X) & Right (+X) */}
          <mesh position={[-17.82, 1.65, offset]} material={darkArchMat}>
            <boxGeometry args={[0.25, 2.8, 1.65]} />
          </mesh>
          <mesh position={[17.82, 1.65, offset]} material={darkArchMat}>
            <boxGeometry args={[0.25, 2.8, 1.65]} />
          </mesh>
        </group>
      ))}

      {/* Symmetrical Diagonal Stepped Wing Facades (Front +Z and Rear -Z) */}
      <mesh position={[0, 4.35, 17.05]} geometry={diagWingGeo} material={sandstoneMat} castShadow />
      <mesh position={[0, 4.35, -17.05]} geometry={diagWingGeo} material={sandstoneMat} castShadow />

      {/* Central recessed Jharokha balcony on front facade */}
      <mesh position={[0, 6.1, 18.2]} material={glowMat}>
        <boxGeometry args={[5.4, 2.2, 0.35]} />
      </mesh>
      <mesh position={[0, 4.9, 18.45]} material={creamMat}>
        <boxGeometry args={[5.8, 0.55, 0.45]} />
      </mesh>

      {/* Upper terrace floor & Chameli Bagh greenery */}
      <mesh position={[0, 8.35, 0]} material={creamMat} receiveShadow>
        <boxGeometry args={[32.6, 0.3, 32.6]} />
      </mesh>
      <mesh position={[0, 8.75, 0]} material={sandstoneMat}>
        <boxGeometry args={[33.8, 0.55, 33.8]} />
      </mesh>

      {/* Chameli Bagh rooftop trees visible above palace parapet (from Ref Photos 2, 3, 4) */}
      {[
        [-8.5, 9.5, 4.5, 3.1],
        [-3.0, 9.7, -4.0, 3.5],
        [4.5, 9.6, 3.5, 3.3],
        [9.0, 9.4, -3.5, 3.0],
        [0, 9.5, -8.5, 3.2],
      ].map(([tx, ty, tz, r], i) => (
        <group key={i} position={[tx, ty, tz]}>
          <mesh position={[0, 1.5, 0]} material={woodMat}>
            <cylinderGeometry args={[0.35, 0.5, 3.0, 8]} />
          </mesh>
          <mesh position={[0, 3.2, 0]} material={treeMat} castShadow>
            <dodecahedronGeometry args={[r, 1]} />
          </mesh>
          <mesh position={[r * 0.45, 2.7, r * 0.3]} material={treeMat} castShadow>
            <dodecahedronGeometry args={[r * 0.72, 1]} />
          </mesh>
        </group>
      ))}

      {/* 4 Corner Bastion Turrets + Octagonal Domed Chhatris */}
      {cornerOffsets.map(([cx, cz], i) => (
        <group key={i} position={[cx, 0, cz]}>
          <mesh position={[0, 4.4, 0]} material={sandstoneMat} castShadow receiveShadow>
            <boxGeometry args={[4.4, 9.2, 4.4]} />
          </mesh>
          <mesh position={[0, 9.05, 0]} material={creamMat}>
            <boxGeometry args={[4.8, 0.3, 4.8]} />
          </mesh>
          {/* Turret arched windows */}
          <mesh position={[0, 6.2, cx > 0 ? 2.22 : -2.22]} material={glowMat}>
            <boxGeometry args={[1.1, 1.7, 0.15]} />
          </mesh>
          <CornerChhatri
            position={[0, 9.2, 0]}
            scale={1.08}
            sandstoneMat={sandstoneMat}
            creamMat={creamMat}
            brassMat={brassMat}
            glowMat={glowMat}
          />
        </group>
      ))}

      {/* Central Bangla Curved-Roof Pavilion on south (+Z) and north (-Z) terrace edges */}
      <BanglaPavilion
        position={[0, 9.0, 13.8]}
        sandstoneMat={sandstoneMat}
        creamMat={creamMat}
        brassMat={brassMat}
        glowMat={glowMat}
      />
      <BanglaPavilion
        position={[0, 9.0, -13.8]}
        rotationY={Math.PI}
        sandstoneMat={sandstoneMat}
        creamMat={creamMat}
        brassMat={brassMat}
        glowMat={glowMat}
      />

      {/* Two Inner Side Domed Chhatris (seen flanking central pavilion in Ref Photos 2 & 3) */}
      <CornerChhatri
        position={[-11.5, 9.0, 7.0]}
        scale={1.25}
        sandstoneMat={sandstoneMat}
        creamMat={creamMat}
        brassMat={brassMat}
        glowMat={glowMat}
      />
      <CornerChhatri
        position={[11.5, 9.0, 7.0]}
        scale={1.25}
        sandstoneMat={sandstoneMat}
        creamMat={creamMat}
        brassMat={brassMat}
        glowMat={glowMat}
      />

      {/* Small wooden moored boat at front-right corner (from Ref Photo 4) */}
      <group position={[19.8, 0.15, 16.5]} rotation={[0, -0.35, 0]}>
        <mesh material={woodMat}>
          <boxGeometry args={[1.3, 0.5, 4.6]} />
        </mesh>
        <mesh position={[0, 0.25, 2.3]} rotation={[0, Math.PI / 4, 0]} material={woodMat}>
          <boxGeometry args={[0.92, 0.48, 0.92]} />
        </mesh>
      </group>

      {/* Twilight architectural floodlight wash (fades on in Sunset/Twilight) */}
      <pointLight
        ref={floodLight1Ref}
        position={[-10, 4.5, 25]}
        color="#ffaa48"
        intensity={0}
        distance={65}
        decay={1.6}
      />
      <pointLight
        ref={floodLight2Ref}
        position={[10, 4.5, 25]}
        color="#ffaa48"
        intensity={0}
        distance={65}
        decay={1.6}
      />
    </group>
  );
}
