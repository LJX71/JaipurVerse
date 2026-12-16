import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { GraphicsQuality } from '../../types/game';
import { aravalliHeightAt, sampleAmerClimbRoad, terrainFbm } from '../../world/colliders';

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

interface AravalliMountainsProps {
  graphicsQuality: GraphicsQuality;
}

export function AravalliMountains({ graphicsQuality }: AravalliMountainsProps) {
  const scrubRef = useRef<THREE.InstancedMesh>(null);
  const rockRef = useRef<THREE.InstancedMesh>(null);

  const terrainGeo = useMemo(() => {
    const width = 1640;
    const depth = 1780;
    const segX = graphicsQuality === 'max' ? 340 : graphicsQuality === 'high' ? 260 : 200;
    const segZ = graphicsQuality === 'max' ? 360 : graphicsQuality === 'high' ? 280 : 220;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    // Covers Z from -470 (behind Amer Fort ridges) to +1310 (past WTP) and X across western climb valley
    geo.translate(-20, 0, 420);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      let y = aravalliHeightAt(x, z);
      const inAmerPlateau = x >= -56 && x <= 56 && z >= -346 && z <= -256;
      const inCentralCorridor = x > -90 && x < 75 && z > -265;
      const road = z < 40 || x < -140 ? sampleAmerClimbRoad(x, z) : null;

      // Sharp craggy ridge detail on high distant Aravalli peaks while keeping sightlines/roads completely clear
      if (z < -150 && y > 16 && !inAmerPlateau && !inCentralCorridor && (!road || road.dist > 24)) {
        const ridgeN = terrainFbm(x * 0.022 + 3.1, z * 0.022 - 1.7);
        const ridge = Math.pow(1 - Math.abs(ridgeN * 2 - 1), 1.8);
        const ridgeFade = THREE.MathUtils.clamp((y - 16) / 22, 0, 1);
        y += ridge * 8.5 * ridgeFade;
      }

      if (road && road.dist < 13.0) {
        y = Math.min(y, road.elevation - 0.45);
      }
      pos.setY(i, y);
    }

    geo.computeVertexNormals();
    const norm = geo.attributes.normal as THREE.BufferAttribute;

    const cShore = new THREE.Color('#6a644e');
    const cUrbanEarth = new THREE.Color('#70685f');
    const cScrub = new THREE.Color('#416632');
    const cDryScrub = new THREE.Color('#667c44');
    const cRock = new THREE.Color('#7f6956');
    const cCliff = new THREE.Color('#584d45');
    const cQuartz = new THREE.Color('#978471');
    const cTmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = norm.getY(i);

      const patch = terrainFbm(x * 0.045, z * 0.045);
      const strata = 0.5 + 0.5 * Math.sin(y * 0.45 + patch * 3.0);
      if (z >= 25) {
        cTmp.copy(cUrbanEarth).lerp(cShore, patch * 0.35);
      } else if (x >= -50 && x <= 50 && z >= -340 && z <= -262) {
        // Amer Fort hilltop sandstone bedrock
        cTmp.copy(cRock).lerp(cShore, patch * 0.45);
      } else if (y < 2.2) {
        cTmp.copy(cShore);
      } else if (ny < 0.72) {
        cTmp.copy(cCliff).lerp(cRock, patch * 0.65).lerp(cQuartz, strata * 0.22);
      } else {
        cTmp.copy(cScrub).lerp(cDryScrub, patch);
        if (y > 32) {
          cTmp.lerp(cRock, THREE.MathUtils.clamp((y - 32) / 38, 0, 0.78));
        }
      }

      colors[i * 3] = cTmp.r;
      colors[i * 3 + 1] = cTmp.g;
      colors[i * 3 + 2] = cTmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [graphicsQuality]);

  // Scatter Aravalli scrub & boulders snapped cleanly to terrain heightmap (Z <= 2 only, zero floating clusters)
  const { scrubMatrices, scrubColors, rockMatrices } = useMemo(() => {
    const sMats: THREE.Matrix4[] = [];
    const sCols: THREE.Color[] = [];
    const rMats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    const palette = [
      new THREE.Color('#3b5a32'),
      new THREE.Color('#4a6a3a'),
      new THREE.Color('#5c723c'),
      new THREE.Color('#435e36'),
    ];

    const isRestrictedArea = (x: number, z: number): boolean => {
      if (z > 2) return true;
      // Keep Maota Lake basin & Western Viewing Esplanade clean
      if (Math.hypot((x + 10) / 43, (z + 196) / 31) < 1.15) return true;
      if (x >= -114 && x <= -48 && z >= -190 && z <= -152) return true;
      // Keep Monumental Amer Fort Jaleb Chowk plateau clean
      if (x >= -52 && x <= 52 && z >= -350 && z <= -256) return true;
      // Keep Direct Lakeside Amer Climb Road + stone parapet + shade tree corridor clean
      if (sampleAmerClimbRoad(x, z).dist < 14.5) return true;
      return false;
    };

    const snappedTerrainY = (x: number, z: number): number =>
      Math.min(
        aravalliHeightAt(x, z),
        aravalliHeightAt(x + 2.2, z),
        aravalliHeightAt(x - 2.2, z),
        aravalliHeightAt(x, z + 2.2),
        aravalliHeightAt(x, z - 2.2),
      );

    const scrubCount = graphicsQuality === 'max' ? 620 : graphicsQuality === 'high' ? 480 : 360;
    for (let i = 0; i < scrubCount; i++) {
      const angle = Math.PI + hash(i * 3 + 1) * Math.PI * 1.24 - 0.12 * Math.PI;
      const dist = 148 + hash(i * 7 + 2) * 255;
      const x = -22 + Math.cos(angle) * dist * 1.2;
      const z = -95 + Math.sin(angle) * dist * 0.98;

      if (isRestrictedArea(x, z)) continue;
      const y = snappedTerrainY(x, z);
      if (y < 1.8 || y > 62) continue;

      const s = 0.85 + hash(i * 11 + 3) * 0.55;
      dummy.position.set(x, y - 0.5, z);
      dummy.rotation.set(0, hash(i * 13) * Math.PI * 2, 0);
      dummy.scale.set(s * 1.4, s * 1.15, s * 1.4);
      dummy.updateMatrix();
      sMats.push(dummy.matrix.clone());
      sCols.push(palette[Math.floor(hash(i * 17) * palette.length)]);
    }

    // Lush trees on the small green island inside Man Sagar Lake (-42, -118)
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + hash(i * 19) * 0.45;
      const r = 1.5 + hash(i * 23) * 8.5;
      const x = -42 + Math.cos(a) * r;
      const z = -118 + Math.sin(a) * r;
      const y = aravalliHeightAt(x, z);
      if (y > 0.45) {
        const s = 0.95 + hash(i * 29) * 0.55;
        dummy.position.set(x, y - 0.3, z);
        dummy.rotation.set(0, hash(i * 31) * Math.PI * 2, 0);
        dummy.scale.set(s * 1.25, s * 1.25, s * 1.25);
        dummy.updateMatrix();
        sMats.push(dummy.matrix.clone());
        sCols.push(palette[i % palette.length]);
      }
    }

    // Boulders strictly grounded on northern lake & Amer slopes (Z <= 2)
    const rockCount = graphicsQuality === 'max' ? 130 : graphicsQuality === 'high' ? 96 : 72;
    for (let i = 0; i < rockCount; i++) {
      const angle = Math.PI + hash(i * 5 + 91) * Math.PI * 1.15;
      const dist = 152 + hash(i * 9 + 41) * 195;
      const x = -18 + Math.cos(angle) * dist * 1.15;
      const z = -95 + Math.sin(angle) * dist * 0.95;

      if (isRestrictedArea(x, z)) continue;
      const y = snappedTerrainY(x, z);
      if (y < 1.8 || y > 58) continue;

      const s = 0.8 + hash(i * 37) * 1.35;
      dummy.position.set(x, y - 0.45, z);
      dummy.rotation.set(hash(i * 41), hash(i * 43), hash(i * 47));
      dummy.scale.set(s * 1.3, s * 0.8, s);
      dummy.updateMatrix();
      rMats.push(dummy.matrix.clone());
    }

    return { scrubMatrices: sMats, scrubColors: sCols, rockMatrices: rMats };
  }, [graphicsQuality]);

  useEffect(() => {
    if (scrubRef.current) {
      for (let i = 0; i < scrubMatrices.length; i++) {
        scrubRef.current.setMatrixAt(i, scrubMatrices[i]);
        scrubRef.current.setColorAt(i, scrubColors[i]);
      }
      scrubRef.current.instanceMatrix.needsUpdate = true;
      if (scrubRef.current.instanceColor) scrubRef.current.instanceColor.needsUpdate = true;
      scrubRef.current.computeBoundingSphere();
    }
    if (rockRef.current) {
      for (let i = 0; i < rockMatrices.length; i++) {
        rockRef.current.setMatrixAt(i, rockMatrices[i]);
      }
      rockRef.current.instanceMatrix.needsUpdate = true;
      rockRef.current.computeBoundingSphere();
    }
  }, [scrubMatrices, scrubColors, rockMatrices]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
    };
  }, [terrainGeo]);

  return (
    <group>
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
      </mesh>

      <instancedMesh
        ref={scrubRef}
        args={[undefined, undefined, scrubMatrices.length]}
        castShadow={false}
        receiveShadow={false}
      >
        <dodecahedronGeometry args={[1.6, 1]} />
        <meshStandardMaterial roughness={0.88} metalness={0.0} />
      </instancedMesh>

      <instancedMesh
        ref={rockRef}
        args={[undefined, undefined, rockMatrices.length]}
        castShadow={false}
        receiveShadow={false}
      >
        <dodecahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial color="#786352" roughness={0.92} metalness={0.04} />
      </instancedMesh>
    </group>
  );
}
