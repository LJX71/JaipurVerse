import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { GraphicsQuality, TimeOfDay } from '../../types/game';

interface AtmosphereProps {
  timeOfDay: TimeOfDay;
  isSoftwareGl: boolean;
  graphicsQuality: GraphicsQuality;
}

export interface SkyPresetConfig {
  zenith: THREE.Color;
  horizon: THREE.Color;
  cloud: THREE.Color;
  sunDir: THREE.Vector3;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  fogColor: THREE.Color;
  fogDensity: number;
  starAlpha: number;
}

export const SKY_PRESETS: Record<TimeOfDay, SkyPresetConfig> = {
  daylight: {
    zenith: new THREE.Color('#2474c4'),
    horizon: new THREE.Color('#a8d8f8'),
    cloud: new THREE.Color('#ffffff'),
    sunDir: new THREE.Vector3(0.48, 0.72, -0.45).normalize(),
    sunColor: new THREE.Color('#fff5e0'),
    sunIntensity: 2.35,
    hemiSky: new THREE.Color('#8bc8f5'),
    hemiGround: new THREE.Color('#c89c78'),
    hemiIntensity: 0.92,
    fogColor: new THREE.Color('#a5d2f2'),
    fogDensity: 0.00072,
    starAlpha: 0.0,
  },
  sunset: {
    zenith: new THREE.Color('#355387'),
    horizon: new THREE.Color('#f7a86b'),
    cloud: new THREE.Color('#ffd3a6'),
    sunDir: new THREE.Vector3(0.62, 0.22, -0.75).normalize(),
    sunColor: new THREE.Color('#ffaa5e'),
    sunIntensity: 2.2,
    hemiSky: new THREE.Color('#d48b78'),
    hemiGround: new THREE.Color('#734c3b'),
    hemiIntensity: 0.85,
    fogColor: new THREE.Color('#eba273'),
    fogDensity: 0.00092,
    starAlpha: 0.0,
  },
  twilight: {
    zenith: new THREE.Color('#0c1836'),
    horizon: new THREE.Color('#284c82'),
    cloud: new THREE.Color('#476294'),
    sunDir: new THREE.Vector3(-0.35, 0.35, -0.85).normalize(),
    sunColor: new THREE.Color('#9ab6eb'),
    sunIntensity: 0.78,
    hemiSky: new THREE.Color('#3c5c94'),
    hemiGround: new THREE.Color('#262228'),
    hemiIntensity: 0.72,
    fogColor: new THREE.Color('#1f3863'),
    fogDensity: 0.00105,
    starAlpha: 0.7,
  },
};

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uCloudColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uTime;
  uniform float uStarAlpha;

  varying vec3 vWorldDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float elev = clamp(dir.y, 0.0, 1.0);
    float grad = pow(elev, 0.55);
    vec3 sky = mix(uHorizon, uZenith, grad);

    // Sun glow + disc
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float corona = pow(sunDot, 12.0) * 0.42;
    float disc = smoothstep(0.9986, 0.9994, sunDot) * 1.4;
    sky += uSunColor * (corona + disc);

    // Domain-warped swirling Jaipur clouds above horizon (inspired by painted amber skybox)
    if (dir.y > 0.015) {
      vec2 baseUv = dir.xz / (dir.y + 0.17);
      vec2 flow = vec2(uTime * 0.0042, uTime * 0.0018);
      vec2 q = vec2(
        fbm(baseUv * 0.95 + flow),
        fbm(baseUv * 0.95 + vec2(5.2, 1.3) - flow * 0.65)
      );
      vec2 r = vec2(
        fbm(baseUv * 1.45 + 1.55 * q + vec2(1.7, 9.2) + flow * 0.5),
        fbm(baseUv * 1.45 + 1.55 * q + vec2(8.3, 2.8) - flow * 0.4)
      );
      float swirl = fbm(baseUv * 1.25 + 1.35 * r + flow * 0.25);
      float wisp = fbm(baseUv * 3.1 - 0.8 * r);
      float cloudMask = smoothstep(0.42, 0.78, swirl * 0.72 + wisp * 0.34);
      float sunRim = pow(max(sunDot, 0.0), 4.0);
      vec3 litCloud = mix(uCloudColor, uSunColor * 1.15 + vec3(0.18, 0.1, 0.03), sunRim * 0.58);
      float horizonFade = smoothstep(0.015, 0.16, dir.y);
      sky = mix(sky, litCloud, cloudMask * horizonFade * 0.88);
    }

    // Subtle stars at twilight
    if (uStarAlpha > 0.01 && dir.y > 0.12) {
      vec2 starUv = floor(dir.xz / (dir.y + 0.3) * 160.0);
      float s = hash(starUv);
      if (s > 0.994) {
        sky += vec3(0.9, 0.94, 1.0) * uStarAlpha * smoothstep(0.12, 0.4, dir.y);
      }
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export function Atmosphere({ timeOfDay, isSoftwareGl, graphicsQuality }: AtmosphereProps) {
  const { gl, scene, camera } = useThree();
  const skyMeshRef = useRef<THREE.Mesh>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);

  const shadowSize = useMemo(() => {
    if (isSoftwareGl) return 512;
    if (graphicsQuality === 'max') {
      return Math.min(4096, gl.capabilities.maxTextureSize || 2048);
    }
    if (graphicsQuality === 'high') return 2048;
    return 1024;
  }, [isSoftwareGl, graphicsQuality, gl.capabilities.maxTextureSize]);

  const frustum = useMemo(() => {
    if (isSoftwareGl) return 56;
    if (graphicsQuality === 'max') return 38;
    if (graphicsQuality === 'high') return 46;
    return 54;
  }, [isSoftwareGl, graphicsQuality]);

  // Build RoomEnvironment PMREM for realistic PBR reflections on chrome, glass & car clearcoat
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envTex = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envTex;
    room.dispose();
    pmrem.dispose();

    const fog = new THREE.FogExp2('#a5d2f2', 0.00072);
    scene.fog = fog;

    return () => {
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);

  const skyMaterial = useMemo(() => {
    const init = SKY_PRESETS.daylight;
    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: init.zenith.clone() },
        uHorizon: { value: init.horizon.clone() },
        uCloudColor: { value: init.cloud.clone() },
        uSunDir: { value: init.sunDir.clone() },
        uSunColor: { value: init.sunColor.clone() },
        uTime: { value: 0 },
        uStarAlpha: { value: 0 },
      },
    });
  }, []);

  useEffect(() => {
    const light = keyLightRef.current;
    if (!light) return;
    light.shadow.mapSize.set(shadowSize, shadowSize);
    if (light.shadow.map) {
      light.shadow.map.dispose();
      light.shadow.map = null;
    }
    light.shadow.camera.left = -frustum;
    light.shadow.camera.right = frustum;
    light.shadow.camera.top = frustum;
    light.shadow.camera.bottom = -frustum;
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.needsUpdate = true;
  }, [shadowSize, frustum]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
    };
  }, [skyMaterial]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const target = SKY_PRESETS[timeOfDay];
    const k = 1 - Math.exp(-3.2 * dt);

    if (skyMeshRef.current) {
      skyMeshRef.current.position.set(camera.position.x, 0, camera.position.z);
    }

    skyMaterial.uniforms.uTime.value += dt;
    skyMaterial.uniforms.uZenith.value.lerp(target.zenith, k);
    skyMaterial.uniforms.uHorizon.value.lerp(target.horizon, k);
    skyMaterial.uniforms.uCloudColor.value.lerp(target.cloud, k);
    skyMaterial.uniforms.uSunDir.value.lerp(target.sunDir, k).normalize();
    skyMaterial.uniforms.uSunColor.value.lerp(target.sunColor, k);
    skyMaterial.uniforms.uStarAlpha.value = THREE.MathUtils.lerp(
      skyMaterial.uniforms.uStarAlpha.value,
      target.starAlpha,
      k,
    );

    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(target.fogColor, k);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, target.fogDensity, k);
    }

    if (keyLightRef.current) {
      const texelWorld = (frustum * 2) / shadowSize;
      const snapStep = Math.max(0.5, texelWorld * 4);
      const cx = Math.round(camera.position.x / snapStep) * snapStep;
      const cy = Math.round(Math.max(0, camera.position.y - 4) * 0.5);
      const cz = Math.round(camera.position.z / snapStep) * snapStep;
      keyLightRef.current.target.position.set(cx, cy, cz);
      keyLightRef.current.target.updateMatrixWorld();
      keyLightRef.current.position
        .copy(skyMaterial.uniforms.uSunDir.value)
        .multiplyScalar(140)
        .add(keyLightRef.current.target.position);
      keyLightRef.current.color.lerp(target.sunColor, k);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        target.sunIntensity,
        k,
      );
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(target.hemiSky, k);
      hemiLightRef.current.groundColor.lerp(target.hemiGround, k);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        target.hemiIntensity,
        k,
      );
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        timeOfDay === 'twilight' ? 0.35 : 0.55,
        k,
      );
    }
  });

  return (
    <group>
      {/* Atmospheric Sky Dome */}
      <mesh ref={skyMeshRef} material={skyMaterial} frustumCulled={false}>
        <sphereGeometry args={[1200, 28, 20]} />
      </mesh>

      {/* Warm/Cool Outdoor 3-Point Lighting Rig */}
      <hemisphereLight
        ref={hemiLightRef}
        args={['#8bc8f5', '#c89c78', 0.92]}
        position={[0, 60, 0]}
      />

      <directionalLight
        ref={keyLightRef}
        position={[62, 94, -58]}
        intensity={2.35}
        color="#fff5e0"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-near={14}
        shadow-camera-far={240}
        shadow-camera-left={-frustum}
        shadow-camera-right={frustum}
        shadow-camera-top={frustum}
        shadow-camera-bottom={-frustum}
        shadow-bias={graphicsQuality === 'max' ? -0.00042 : -0.00058}
        shadow-normalBias={graphicsQuality === 'max' ? 0.024 : 0.034}
      />

      <directionalLight
        ref={rimLightRef}
        position={[-65, 35, 80]}
        intensity={0.55}
        color="#bcd9ff"
      />
    </group>
  );
}
