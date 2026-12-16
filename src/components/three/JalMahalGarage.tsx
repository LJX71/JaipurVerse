import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import { ROAD_Y } from '../../world/colliders';
import { createPinkCityFacadeTexture, createSignTexture } from '../../world/textures';

interface JalMahalGarageProps {
  timeOfDay: TimeOfDay;
}

/**
 * Expanded Roadside Jaipur Heritage Royal Garage & Attached Transit Bay near Jal Mahal
 * (Amer Road South Side, X: 2.0..34.0, Z: 41.2..51.8).
 * Houses all 6 player vehicles: Activa, Bullet 350, Sports Bike, Auto-Rickshaw, Mahindra Thar 4x4,
 * and an attached high-clearance 4.9m City Bus Bay for the JCTSL Jaipur City Bus.
 */
export function JalMahalGarage({ timeOfDay }: JalMahalGarageProps) {
  const textures = useMemo(() => {
    const facadeTex = createPinkCityFacadeTexture(4, 1);
    const signTex = createSignTexture(
      'JAL MAHAL ROYAL GARAGE & TRANSIT BAY',
      'ACTIVA · BULLET · SUPERBIKE · AUTO · THAR · CITY BUS',
      '#1a1412',
      '#f2b866',
      '#fff8ed',
    );
    const baySignTex = createSignTexture(
      '1:ACTIVA   2:BULLET   3:SUPERBIKE   4:AUTO   5:THAR 4x4',
      'DRIVE IN / PRESS E TO RIDE OR BOARD ANY VEHICLE',
      '#241c17',
      '#d98a36',
      '#fde68a',
    );
    const busBaySignTex = createSignTexture(
      'BAY 6 · JCTSL CITY BUS',
      'JAL MAHAL ↔ WTP SERVICE',
      '#10212e',
      '#38bdf8',
      '#fde68a',
    );
    return { facadeTex, signTex, baySignTex, busBaySignTex };
  }, []);

  const materials = useMemo(() => {
    const wallMat = new THREE.MeshStandardMaterial({
      map: textures.facadeTex,
      roughness: 0.82,
      metalness: 0.04,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#f5ede2',
      roughness: 0.65,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#2c3138',
      roughness: 0.72,
      metalness: 0.08,
    });
    const apronMat = new THREE.MeshStandardMaterial({
      color: '#343941',
      roughness: 0.85,
      metalness: 0.05,
    });
    const bayPadMat = new THREE.MeshStandardMaterial({
      color: '#20242a',
      roughness: 0.64,
      metalness: 0.12,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: '#f2b866',
      roughness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const busStripeMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      roughness: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      color: '#4a3028',
      roughness: 0.72,
      metalness: 0.25,
    });
    const shutterMat = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      roughness: 0.42,
      metalness: 0.65,
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: '#1e242b',
      roughness: 0.45,
      metalness: 0.72,
    });
    const redCabinetMat = new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      roughness: 0.38,
      metalness: 0.45,
    });
    const woodBenchMat = new THREE.MeshStandardMaterial({
      color: '#784b2a',
      roughness: 0.78,
    });
    const tireRubberMat = new THREE.MeshStandardMaterial({
      color: '#16181c',
      roughness: 0.9,
    });
    const signMat = new THREE.MeshStandardMaterial({
      map: textures.signTex,
      emissive: new THREE.Color('#ffcb77'),
      emissiveMap: textures.signTex,
      emissiveIntensity: 0.28,
      roughness: 0.45,
    });
    const baySignMat = new THREE.MeshStandardMaterial({
      map: textures.baySignTex,
      roughness: 0.5,
    });
    const busBaySignMat = new THREE.MeshStandardMaterial({
      map: textures.busBaySignTex,
      emissive: new THREE.Color('#38bdf8'),
      emissiveMap: textures.busBaySignTex,
      emissiveIntensity: 0.4,
      roughness: 0.45,
    });
    const lightStripMat = new THREE.MeshStandardMaterial({
      color: '#fff9eb',
      emissive: new THREE.Color('#ffdca8'),
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });

    return {
      wallMat,
      trimMat,
      floorMat,
      apronMat,
      bayPadMat,
      stripeMat,
      busStripeMat,
      roofMat,
      shutterMat,
      darkSteelMat,
      redCabinetMat,
      woodBenchMat,
      tireRubberMat,
      signMat,
      baySignMat,
      busBaySignMat,
      lightStripMat,
    };
  }, [textures]);

  useEffect(() => {
    const night = timeOfDay === 'twilight';
    const dusk = timeOfDay === 'sunset';
    materials.signMat.emissiveIntensity = night ? 0.95 : dusk ? 0.55 : 0.2;
    materials.busBaySignMat.emissiveIntensity = night ? 1.15 : dusk ? 0.7 : 0.3;
    materials.lightStripMat.emissiveIntensity = night ? 2.6 : dusk ? 1.8 : 0.9;
  }, [timeOfDay, materials]);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  // Garage group origin centered at X = 18.0, Y = ROAD_Y, Z = 46.5 (World X: 2.0..34.0, Z: 41.2..51.8)
  // Bay 1 Activa: 5.2 (-12.8) | Bay 2 Bullet: 9.0 (-9.0) | Bay 3 Bike: 12.8 (-5.2) |
  // Bay 4 Auto: 17.0 (-1.0) | Bay 5 Thar: 22.0 (+4.0) | Bay 6 Bus: 29.6 (+11.6)
  return (
    <group position={[18.0, ROAD_Y, 46.5]}>
      {/* Flush Asphalt Driveway Apron bridging Amer Road Z=40.15 into Garage Threshold */}
      <mesh position={[0, -0.15, -5.85]} material={materials.apronMat} receiveShadow>
        <boxGeometry args={[32.0, 0.3, 1.5]} />
      </mesh>

      {/* Main Garage Concrete Workshop Slab (Main Bays + High Bus Bay) */}
      <mesh position={[0, -0.15, -0.05]} material={materials.floorMat} receiveShadow>
        <boxGeometry args={[32.0, 0.3, 10.9]} />
      </mesh>

      {/* 6 Painted Vehicle Bays */}
      {[
        { cx: -12.8, w: 3.0, d: 5.2, isBus: false },
        { cx: -9.0, w: 3.0, d: 5.2, isBus: false },
        { cx: -5.2, w: 3.0, d: 5.2, isBus: false },
        { cx: -1.0, w: 3.4, d: 5.4, isBus: false },
        { cx: 4.0, w: 4.2, d: 5.8, isBus: false },
        { cx: 11.6, w: 6.2, d: 9.0, isBus: true },
      ].map((bay, idx) => {
        const lineMat = bay.isBus ? materials.busStripeMat : materials.stripeMat;
        return (
          <group key={idx} position={[bay.cx, 0.008, bay.isBus ? 0.0 : 0.2]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} material={materials.bayPadMat} receiveShadow>
              <planeGeometry args={[bay.w, bay.d]} />
            </mesh>
            <mesh position={[-bay.w * 0.5, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
              <planeGeometry args={[0.1, bay.d]} />
            </mesh>
            <mesh position={[bay.w * 0.5, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
              <planeGeometry args={[0.1, bay.d]} />
            </mesh>
            <mesh position={[0, 0.004, -bay.d * 0.5]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
              <planeGeometry args={[bay.w + 0.1, 0.1]} />
            </mesh>
            <mesh position={[0, 0.004, bay.d * 0.5]} rotation={[-Math.PI / 2, 0, 0]} material={lineMat}>
              <planeGeometry args={[bay.w + 0.1, 0.1]} />
            </mesh>
            <mesh position={[0, 0.055, bay.d * 0.5 - 0.35]} material={materials.tireRubberMat}>
              <boxGeometry args={[bay.w * 0.65, 0.11, 0.18]} />
            </mesh>
          </group>
        );
      })}

      {/* --- MAIN 5-BAY GARAGE WING (Local X: -15.8..+7.2 => World 2.2..25.2, Height 4.5m) --- */}
      {/* West Wall (World 2.2) */}
      <mesh position={[-15.75, 2.25, 0]} material={materials.wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.6, 4.5, 10.6]} />
      </mesh>
      {/* Rear Wall across entire 32m complex (World Z = 51.3) */}
      <mesh position={[0, 2.4, 4.9]} material={materials.wallMat} castShadow receiveShadow>
        <boxGeometry args={[32.0, 4.8, 0.6]} />
      </mesh>

      {/* Open Front Structural Pillars dividing Main Bays (Local Z = -4.9 => World 41.6) */}
      {[-15.75, -10.85, -7.05, -3.15, 1.05].map((px, i) => (
        <group key={i} position={[px, 0, -4.9]}>
          <mesh position={[0, 2.25, 0]} material={materials.wallMat} castShadow receiveShadow>
            <boxGeometry args={[i === 0 ? 0.6 : 0.44, 4.5, 0.48]} />
          </mesh>
          <mesh position={[0, 0.22, 0]} material={materials.trimMat}>
            <boxGeometry args={[i === 0 ? 0.68 : 0.52, 0.44, 0.56]} />
          </mesh>
        </group>
      ))}

      {/* Main Wing Roof & Upper Lintel Header (Height 4.55m) */}
      <mesh position={[-4.3, 4.05, -4.9]} material={materials.wallMat} castShadow>
        <boxGeometry args={[23.4, 0.9, 0.52]} />
      </mesh>
      {[
        { sx: -13.3, w: 4.0 },
        { sx: -8.95, w: 3.1 },
        { sx: -5.1, w: 3.1 },
        { sx: -1.05, w: 3.5 },
        { sx: 4.15, w: 5.5 },
      ].map((sh, i) => (
        <group key={i} position={[sh.sx, 3.52, -4.85]}>
          <mesh material={materials.shutterMat} castShadow>
            <boxGeometry args={[sh.w, 0.26, 0.38]} />
          </mesh>
          <mesh position={[0, -0.14, 0]} material={materials.darkSteelMat}>
            <boxGeometry args={[sh.w, 0.05, 0.2]} />
          </mesh>
        </group>
      ))}

      {/* Prominent Main North-Facing Signboard */}
      <mesh position={[-4.3, 4.14, -5.18]} rotation={[0, Math.PI, 0]} material={materials.signMat}>
        <planeGeometry args={[17.2, 1.08]} />
      </mesh>

      {/* Interior Bay Header Sign along Back Wall */}
      <mesh position={[-4.3, 3.35, 4.56]} rotation={[0, Math.PI, 0]} material={materials.baySignMat}>
        <planeGeometry args={[18.6, 0.92]} />
      </mesh>

      {/* Main Wing Roof Slab + Cornice */}
      <mesh position={[-4.3, 4.62, 0]} material={materials.roofMat} castShadow receiveShadow>
        <boxGeometry args={[23.6, 0.28, 10.9]} />
      </mesh>
      <mesh position={[-4.3, 4.86, 0]} material={materials.trimMat}>
        <boxGeometry args={[23.8, 0.22, 11.1]} />
      </mesh>

      {/* --- ATTACHED HIGH-CLEARANCE 4.9m CITY BUS BAY (Local X: +7.2..+15.7 => World 25.2..33.7) --- */}
      {/* Divider Column + High Bus-Bay Outer East Wall */}
      <mesh position={[7.2, 2.55, -4.9]} material={materials.wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.56, 5.1, 0.56]} />
      </mesh>
      <mesh position={[15.65, 2.55, 0]} material={materials.wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.6, 5.1, 10.6]} />
      </mesh>
      <mesh position={[15.65, 2.55, -4.9]} material={materials.wallMat} castShadow receiveShadow>
        <boxGeometry args={[0.6, 5.1, 0.56]} />
      </mesh>
      {/* Bus Bay High Lintel & Roof (4.9m clear opening) */}
      <mesh position={[11.45, 5.18, -4.9]} material={materials.wallMat} castShadow>
        <boxGeometry args={[9.0, 0.72, 0.56]} />
      </mesh>
      <mesh position={[11.45, 5.56, 0]} material={materials.roofMat} castShadow receiveShadow>
        <boxGeometry args={[9.2, 0.28, 10.9]} />
      </mesh>
      <mesh position={[11.45, 5.78, 0]} material={materials.trimMat}>
        <boxGeometry args={[9.4, 0.22, 11.1]} />
      </mesh>
      <mesh position={[11.45, 5.18, -5.2]} rotation={[0, Math.PI, 0]} material={materials.busBaySignMat}>
        <planeGeometry args={[6.8, 0.85]} />
      </mesh>

      {/* Rooftop Chhatri Domes across Corners */}
      {[-15.3, 6.8, 15.2].map((cx, i) => (
        <group key={i} position={[cx, i === 2 ? 5.9 : 4.98, -4.5]}>
          <mesh position={[0, 0.62, 0]} material={materials.trimMat}>
            <cylinderGeometry args={[0.75, 0.85, 1.2, 8]} />
          </mesh>
          <mesh position={[0, 1.38, 0]} material={materials.wallMat}>
            <sphereGeometry args={[0.82, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          </mesh>
        </group>
      ))}

      {/* Interior Overhead Workshop Light Strips illuminating all 6 Bays */}
      {[-12.8, -9.0, -5.2, -1.0, 4.0].map((lx, i) => (
        <group key={i} position={[lx, 4.38, 0]}>
          <mesh material={materials.darkSteelMat}>
            <boxGeometry args={[0.24, 0.08, 3.6]} />
          </mesh>
          <mesh position={[0, -0.05, 0]} material={materials.lightStripMat}>
            <boxGeometry args={[0.16, 0.04, 3.4]} />
          </mesh>
        </group>
      ))}
      <group position={[11.6, 5.3, 0]}>
        <mesh material={materials.darkSteelMat}>
          <boxGeometry args={[0.28, 0.08, 6.4]} />
        </mesh>
        <mesh position={[0, -0.05, 0]} material={materials.lightStripMat}>
          <boxGeometry args={[0.2, 0.04, 6.2]} />
        </mesh>
      </group>

      {/* Workshop Details along Back Wall */}
      <group position={[-4.5, 0, 4.1]}>
        <mesh position={[0, 0.48, 0]} material={materials.darkSteelMat} castShadow>
          <boxGeometry args={[3.2, 0.9, 0.72]} />
        </mesh>
        <mesh position={[0, 0.96, 0]} material={materials.woodBenchMat} castShadow>
          <boxGeometry args={[3.3, 0.08, 0.78]} />
        </mesh>
        <mesh position={[2.25, 0.56, 0]} material={materials.redCabinetMat} castShadow>
          <boxGeometry args={[0.92, 1.12, 0.65]} />
        </mesh>
      </group>

      <group position={[6.1, 0, 3.8]}>
        {[0.18, 0.52, 0.86].map((ty, i) => (
          <mesh key={i} position={[0, ty, 0]} material={materials.tireRubberMat} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.32, 14]} />
          </mesh>
        ))}
      </group>

      <group position={[-14.5, 0, 3.9]}>
        <mesh position={[0, 0.36, 0]} material={materials.darkSteelMat} castShadow>
          <boxGeometry args={[0.85, 0.72, 0.6]} />
        </mesh>
        <mesh position={[-0.2, 0.86, 0]} material={materials.redCabinetMat}>
          <boxGeometry args={[0.2, 0.28, 0.14]} />
        </mesh>
        <mesh position={[0.2, 0.86, 0]} material={materials.stripeMat}>
          <boxGeometry args={[0.2, 0.28, 0.14]} />
        </mesh>
      </group>

      {/* Warm Workshop Point Lights for Sunset & Twilight gleam */}
      <pointLight
        position={[-4.0, 3.9, -0.4]}
        color="#ffdba8"
        intensity={timeOfDay === 'twilight' ? 20 : timeOfDay === 'sunset' ? 11 : 3.5}
        distance={26}
        decay={1.8}
      />
      <pointLight
        position={[11.4, 4.6, -0.2]}
        color="#e0f2fe"
        intensity={timeOfDay === 'twilight' ? 14 : timeOfDay === 'sunset' ? 7 : 2.5}
        distance={18}
        decay={1.8}
      />
    </group>
  );
}
