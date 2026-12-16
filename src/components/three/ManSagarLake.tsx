import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import type { TimeOfDay } from '../../types/game';
import { createWaterNormalTexture } from '../../world/textures';
import { SKY_PRESETS } from './Atmosphere';

interface ManSagarLakeProps {
  timeOfDay: TimeOfDay;
  isSoftwareGl: boolean;
}

const WATER_COLOR_PRESETS: Record<TimeOfDay, THREE.Color> = {
  daylight: new THREE.Color('#0c639e'),
  sunset: new THREE.Color('#13517d'),
  twilight: new THREE.Color('#092c54'),
};

const _sunDir = new THREE.Vector3();

export function ManSagarLake({ timeOfDay, isSoftwareGl }: ManSagarLakeProps) {
  const { camera } = useThree();

  const { water, waterNormals } = useMemo(() => {
    const normals = createWaterNormalTexture(256);
    const geo = new THREE.PlaneGeometry(500, 196);
    // 512x512 on GPU gives crisp ripples & palace reflections at ~4x faster reflection pass
    const texRes = isSoftwareGl ? 256 : 512;

    const w = new Water(geo, {
      textureWidth: texRes,
      textureHeight: texRes,
      waterNormals: normals,
      sunDirection: SKY_PRESETS.daylight.sunDir.clone(),
      sunColor: 0xfff5dc,
      waterColor: 0x0c639e,
      distortionScale: 1.45,
      clipBias: 0.003,
      fog: true,
    });

    w.rotation.x = -Math.PI / 2;
    w.position.set(0, 0.02, -64);
    w.receiveShadow = false;
    w.material.uniforms['size'].value = 2.4;

    return { water: w, waterNormals: normals };
  }, [isSoftwareGl]);

  useEffect(() => {
    return () => {
      water.geometry.dispose();
      water.material.dispose();
      waterNormals.dispose();
    };
  }, [water, waterNormals]);

  useFrame((_, rawDelta) => {
    // Pause expensive planar reflection re-render pass when deep in urban Jaipur far from Man Sagar Lake
    const nearLake = camera.position.z < 170;
    water.visible = nearLake;
    if (!nearLake) return;

    const dt = Math.min(rawDelta, 0.05);
    const uniforms = water.material.uniforms;
    uniforms['time'].value += dt * 0.45;
    uniforms['eye'].value.copy(camera.position);

    const k = 1 - Math.exp(-3.2 * dt);
    const preset = SKY_PRESETS[timeOfDay];
    _sunDir.copy(uniforms['sunDirection'].value).lerp(preset.sunDir, k).normalize();
    uniforms['sunDirection'].value.copy(_sunDir);
    uniforms['sunColor'].value.lerp(preset.sunColor, k);
    uniforms['waterColor'].value.lerp(WATER_COLOR_PRESETS[timeOfDay], k);
  });

  return (
    <group>
      {/* Reflective Man Sagar Lake surface (active near Jal Mahal & Amer Road) */}
      <primitive object={water} />

      {/* Submerged lakebed base so edges look deep sapphire-teal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.8, -64]}>
        <planeGeometry args={[520, 210]} />
        <meshStandardMaterial color="#072c47" roughness={0.95} metalness={0.0} />
      </mesh>
    </group>
  );
}
