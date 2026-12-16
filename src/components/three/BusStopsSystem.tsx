import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { TimeOfDay } from '../../types/game';
import { BUS_STOP_SPECS, PROMENADE_Y } from '../../world/colliders';
import { createBusDestinationTexture } from '../../world/textures';

interface BusStopsSystemProps {
  timeOfDay: TimeOfDay;
}

/**
 * 6 Sheltered JCTSL Pink-Sandstone & Glass Jaipur City Bus Stops along Jal Mahal -> WTP corridor.
 */
export function BusStopsSystem({ timeOfDay }: BusStopsSystemProps) {
  const stopTextures = useMemo(() => {
    return BUS_STOP_SPECS.map((stop) => createBusDestinationTexture('09A', stop.name.toUpperCase()));
  }, []);

  const materials = useMemo(() => {
    const steel = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.42,
      metalness: 0.72,
    });
    const sandstone = new THREE.MeshStandardMaterial({
      color: '#d47c6d',
      roughness: 0.8,
      metalness: 0.04,
    });
    const roof = new THREE.MeshStandardMaterial({
      color: '#ea580c',
      roughness: 0.55,
      metalness: 0.25,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.35,
      clearcoat: 0.85,
    });
    const bench = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      roughness: 0.4,
      metalness: 0.65,
    });
    const poleLight = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: new THREE.Color('#fbbf24'),
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const bayStripe = new THREE.MeshStandardMaterial({
      color: '#facc15',
      roughness: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const signMats = stopTextures.map(
      (tex) =>
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: new THREE.Color('#fbbf24'),
          emissiveMap: tex,
          emissiveIntensity: 0.65,
          roughness: 0.38,
        }),
    );
    return { steel, sandstone, roof, glass, bench, poleLight, bayStripe, signMats };
  }, [stopTextures]);

  useEffect(() => {
    const night = timeOfDay === 'twilight';
    const dusk = timeOfDay === 'sunset';
    materials.poleLight.emissiveIntensity = night ? 2.4 : dusk ? 1.5 : 0.75;
    materials.signMats.forEach((m) => {
      m.emissiveIntensity = night ? 1.3 : dusk ? 0.85 : 0.45;
    });
  }, [timeOfDay, materials]);

  useEffect(() => {
    return () => {
      stopTextures.forEach((t) => t.dispose());
      materials.steel.dispose();
      materials.sandstone.dispose();
      materials.roof.dispose();
      materials.glass.dispose();
      materials.bench.dispose();
      materials.poleLight.dispose();
      materials.bayStripe.dispose();
      materials.signMats.forEach((m) => m.dispose());
    };
  }, [stopTextures, materials]);

  return (
    <group>
      {BUS_STOP_SPECS.map((stop, idx) => (
        <group key={stop.id} position={[stop.shelterX, PROMENADE_Y, stop.shelterZ]} rotation={[0, stop.shelterYaw, 0]}>
          {/* Sandstone Raised Kerb Plinth */}
          <mesh position={[0, 0.05, 0]} material={materials.sandstone} receiveShadow>
            <boxGeometry args={[6.4, 0.1, 2.2]} />
          </mesh>

          {/* Back Glass Screen + Steel Uprights */}
          {[-2.8, 0, 2.8].map((px, i) => (
            <mesh key={i} position={[px, 1.35, 0.75]} material={materials.steel} castShadow>
              <cylinderGeometry args={[0.065, 0.065, 2.6, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 1.42, 0.75]} material={materials.glass}>
            <boxGeometry args={[5.5, 2.05, 0.05]} />
          </mesh>

          {/* Cantilevered JCTSL Orange-Capped Shelter Roof */}
          <mesh position={[0, 2.72, 0.1]} material={materials.sandstone} castShadow receiveShadow>
            <boxGeometry args={[6.3, 0.16, 2.1]} />
          </mesh>
          <mesh position={[0, 2.84, 0.1]} material={materials.roof} castShadow>
            <boxGeometry args={[6.45, 0.12, 2.22]} />
          </mesh>

          {/* Under-roof Lit Shelter Strip */}
          <mesh position={[0, 2.62, 0.1]} material={materials.poleLight}>
            <boxGeometry args={[4.6, 0.04, 0.16]} />
          </mesh>

          {/* Steel Bench for Waiting Commuters */}
          <mesh position={[0, 0.52, 0.25]} material={materials.bench} castShadow>
            <boxGeometry args={[3.4, 0.08, 0.56]} />
          </mesh>
          {[-1.3, 1.3].map((bx, i) => (
            <mesh key={i} position={[bx, 0.28, 0.25]} material={materials.steel}>
              <boxGeometry args={[0.1, 0.45, 0.42]} />
            </mesh>
          ))}

          {/* Illuminated Timetable Header Board on Shelter */}
          <mesh position={[0, 2.24, 0.68]} rotation={[0, Math.PI, 0]} material={materials.signMats[idx]}>
            <planeGeometry args={[2.6, 0.54]} />
          </mesh>

          {/* Roadside Tall JCTSL Totem Sign Pole */}
          <group position={[-3.35, 0, -0.55]}>
            <mesh position={[0, 1.65, 0]} material={materials.steel} castShadow>
              <cylinderGeometry args={[0.055, 0.07, 3.3, 8]} />
            </mesh>
            <mesh position={[0, 2.85, 0]} material={materials.signMats[idx]}>
              <boxGeometry args={[1.35, 0.52, 0.08]} />
            </mesh>
            <mesh position={[0, 3.3, 0]} material={materials.poleLight}>
              <sphereGeometry args={[0.11, 10, 8]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
