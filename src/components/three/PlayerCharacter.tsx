import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableSimState } from '../../types/game';

interface PlayerCharacterProps {
  simRef: MutableRefObject<MutableSimState>;
  isFirstPerson?: boolean;
}

export function PlayerCharacter({ simRef, isFirstPerson = false }: PlayerCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const leftArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);

  const leftLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);

  const paniPuriPropRef = useRef<THREE.Group>(null);
  const chaiCupPropRef = useRef<THREE.Group>(null);
  const trayPropRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);

  const materials = useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({
      color: '#c98e67',
      roughness: 0.62,
      metalness: 0.02,
    });
    const hair = new THREE.MeshStandardMaterial({
      color: '#1b1817',
      roughness: 0.85,
    });
    // Casual modern Indian streetwear: Indigo-slate overshirt over warm ivory tee
    const jacket = new THREE.MeshStandardMaterial({
      color: '#2b4a6f',
      roughness: 0.78,
      metalness: 0.03,
    });
    const innerTee = new THREE.MeshStandardMaterial({
      color: '#f2ede4',
      roughness: 0.82,
    });
    const jeans = new THREE.MeshStandardMaterial({
      color: '#262b34',
      roughness: 0.85,
    });
    const sneaker = new THREE.MeshStandardMaterial({
      color: '#ece8df',
      roughness: 0.55,
    });
    const sole = new THREE.MeshStandardMaterial({
      color: '#c9935b',
      roughness: 0.75,
    });
    const watch = new THREE.MeshStandardMaterial({
      color: '#c0c5cc',
      roughness: 0.25,
      metalness: 0.85,
    });
    return { skin, hair, jacket, innerTee, jeans, sneaker, sole, watch };
  }, []);

  const contactTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(0,0,0,0.45)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    return () => {
      contactTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [contactTex, materials]);

  useFrame((state) => {
    const sim = simRef.current;
    if (!rootRef.current || !bodyRef.current) return;

    const t = state.clock.elapsedTime;
    rootRef.current.position.set(sim.playerX, sim.playerY, sim.playerZ);
    rootRef.current.rotation.y = sim.playerYaw;

    // Hide character head/body in first-person cockpit/walk camera so nothing clips the near plane
    if (headRef.current) {
      headRef.current.visible = !isFirstPerson;
    }
    if (torsoRef.current) {
      torsoRef.current.visible = !(isFirstPerson && sim.activeVehicle === 'none');
    }

    // Show contact shadow only when standing/walking on ground
    if (shadowRef.current) {
      shadowRef.current.visible = sim.activeVehicle === 'none';
    }

    const isSeatedCafe =
      sim.actionMode === 'sit_eat' ||
      (sim.activeInterior !== null &&
        (sim.actionMode === 'eating' || sim.actionMode === 'drinking'));
    const isHoldingTray =
      sim.activeVehicle === 'none' &&
      sim.activeCafeOrder?.stage === 'holding_tray' &&
      !isSeatedCafe &&
      sim.actionMode !== 'eating' &&
      sim.actionMode !== 'drinking';

    // Show interactive hand props during eating/drinking/carrying-tray
    if (paniPuriPropRef.current) {
      paniPuriPropRef.current.visible =
        sim.actionMode === 'eating' || sim.actionMode === 'sit_eat';
    }
    if (chaiCupPropRef.current) {
      chaiCupPropRef.current.visible = sim.actionMode === 'drinking';
    }
    if (trayPropRef.current) {
      trayPropRef.current.visible = isHoldingTray;
    }

    // Reset default joint offsets before applying pose
    let bodyY = 0.88;
    let bodyPitch = 0;
    let bodyRoll = 0;
    let torsoPitch = 0;
    let headPitch = 0;
    let headYaw = 0;

    let lLegX = 0;
    let lShinX = 0;
    let rLegX = 0;
    let rShinX = 0;
    let lArmX = 0;
    let lArmZ = 0.1;
    let lForeX = -0.15;
    let rArmX = 0;
    let rArmZ = -0.1;
    let rForeX = -0.15;

    if (sim.actionMode === 'driving_car') {
      if (sim.activeVehicle === 'bus') {
        // Seated inside high-floor JCTSL City Bus RHD driver cab
        bodyY = 1.46;
        bodyPitch = sim.busPitch;
        bodyRoll = sim.busRoll;
        torsoPitch = 0.06;
        headYaw = sim.busSteer * 0.35;
        lLegX = -1.3;
        lShinX = 1.25;
        rLegX = -1.3;
        rShinX = 1.25;
        lArmX = -1.0 + sim.busSteer * 0.25;
        lArmZ = 0.16;
        lForeX = -0.35;
        rArmX = -1.0 - sim.busSteer * 0.25;
        rArmZ = -0.16;
        rForeX = -0.35;
      } else if (sim.activeVehicle === 'auto') {
        // Seated inside Bajaj RE Auto-Rickshaw upright driver saddle holding wide handlebars
        bodyY = 0.72;
        bodyPitch = sim.autoPitch;
        bodyRoll = sim.autoRoll;
        torsoPitch = 0.1;
        headYaw = sim.autoSteer * 0.35;
        lLegX = -1.2;
        lShinX = 1.2;
        rLegX = -1.2;
        rShinX = 1.2;
        lArmX = -0.95 + sim.autoSteer * 0.25;
        lArmZ = 0.2;
        lForeX = -0.32;
        rArmX = -0.95 - sim.autoSteer * 0.25;
        rArmZ = -0.2;
        rForeX = -0.32;
      } else {
        // Seated inside Mahindra Thar right-hand driver bucket seat
        bodyY = 0.84;
        bodyPitch = sim.tharPitch;
        bodyRoll = sim.tharRoll;
        torsoPitch = 0.08;
        headYaw = sim.tharSteer * 0.35;
        lLegX = -1.32;
        lShinX = 1.25;
        rLegX = -1.32;
        rShinX = 1.25;
        lArmX = -1.05 + sim.tharSteer * 0.25;
        lArmZ = 0.15;
        lForeX = -0.35;
        rArmX = -1.05 - sim.tharSteer * 0.25;
        rArmZ = -0.15;
        rForeX = -0.35;
      }
    } else if (sim.actionMode === 'entering_car' || sim.actionMode === 'exiting_car') {
      const p = THREE.MathUtils.clamp(sim.actionTimer / Math.max(sim.actionDuration, 0.01), 0, 1);
      const liftY = sim.mountingTarget === 'bus' || sim.activeVehicle === 'bus' ? 1.15 : 0.86;
      bodyY = liftY + Math.sin(p * Math.PI) * 0.05;
      lLegX = -0.55 * Math.sin(p * Math.PI);
      rLegX = -0.35 * Math.sin(p * Math.PI);
      lArmX = -0.65;
      rArmX = -0.65;
    } else if (sim.actionMode === 'riding') {
      if (sim.activeVehicle === 'sportbike') {
        // Aggressive forward-leaning Sports Bike crouch onto clip-on handlebars & rearset footpegs
        bodyY = 0.72;
        bodyPitch = 0.16;
        bodyRoll = sim.bikeLean * 0.92;
        torsoPitch = 0.42;
        headPitch = -0.34;
        headYaw = sim.bikeSteer * 0.35;

        // Knees tucked back onto sporty rearsets
        lLegX = -0.78;
        lShinX = 1.48;
        rLegX = -0.78;
        rShinX = 1.48;

        // Wide forward grip onto clip-on bars
        lArmX = -1.12 + sim.bikeSteer * 0.22;
        lArmZ = 0.24;
        lForeX = -0.38;
        rArmX = -1.12 - sim.bikeSteer * 0.22;
        rArmZ = -0.24;
        rForeX = -0.38;
      } else if (sim.activeVehicle === 'bullet') {
        // Commanding upright cruiser thumper stance on Royal Enfield Bullet 350
        bodyY = 0.74;
        bodyPitch = 0.04;
        bodyRoll = sim.bulletLean * 0.88;
        torsoPitch = 0.1;
        headPitch = -0.06;
        headYaw = sim.bulletSteer * 0.35;

        lLegX = -0.96;
        lShinX = 1.24;
        rLegX = -0.96;
        rShinX = 1.24;

        // Wide relaxed cruiser handlebars
        lArmX = -0.92 + sim.bulletSteer * 0.24;
        lArmZ = 0.22;
        lForeX = -0.28;
        rArmX = -0.92 - sim.bulletSteer * 0.24;
        rArmZ = -0.22;
        rForeX = -0.28;
      } else {
        // Natural upright seated rider pose on the Honda Activa seat
        bodyY = 0.68;
        bodyPitch = 0.08;
        bodyRoll = sim.activaLean * 0.85;
        torsoPitch = 0.14;
        headPitch = -0.1;
        headYaw = sim.activaSteer * 0.35;

        // Knees bent forward over floorboard
        lLegX = -1.18;
        lShinX = 1.25;
        rLegX = -1.18;
        rShinX = 1.25;

        // Arms reaching forward to grip Activa handlebars
        lArmX = -0.95 + sim.activaSteer * 0.25;
        lArmZ = 0.16;
        lForeX = -0.35;
        rArmX = -0.95 - sim.activaSteer * 0.25;
        rArmZ = -0.16;
        rForeX = -0.35;
      }
    } else if (sim.actionMode === 'mounting' || sim.actionMode === 'dismounting') {
      const p = THREE.MathUtils.clamp(sim.actionTimer / Math.max(sim.actionDuration, 0.01), 0, 1);
      const lift = Math.sin(p * Math.PI);
      const isBike =
        sim.mountingTarget === 'sportbike' ||
        sim.activeVehicle === 'sportbike' ||
        sim.mountingTarget === 'bullet' ||
        sim.activeVehicle === 'bullet';
      bodyY = 0.84 - (sim.actionMode === 'mounting' ? p * (isBike ? 0.1 : 0.14) : (1 - p) * 0.14) + lift * 0.1;
      lLegX = -0.8 * lift;
      lShinX = 0.8 * lift;
      rLegX = -0.45 * p;
      rShinX = 0.55 * p;
      lArmX = -0.5;
      rArmX = -0.5;
    } else if (isSeatedCafe) {
      // Seated at indoor cafe table eating fresh food or sipping coffee/lassi
      const p = sim.actionTimer / Math.max(sim.actionDuration, 0.01);
      bodyY = 0.45;
      lLegX = -1.45;
      lShinX = 1.42;
      rLegX = -1.45;
      rShinX = 1.42;
      if (sim.actionMode === 'drinking') {
        const sip = Math.sin(p * Math.PI * 2);
        rArmX = -0.7 - Math.abs(sip) * 0.65;
        rArmZ = -0.12 + Math.abs(sip) * 0.22;
        rForeX = -0.75 - Math.abs(sip) * 0.8;
        headPitch = -0.15 * Math.abs(sip);
        lArmX = -0.45;
        lForeX = -0.45;
      } else {
        const chew = Math.sin(p * Math.PI * 6);
        const lift = Math.sin(Math.min(p * 1.4, 1) * Math.PI);
        lArmX = -0.62;
        lForeX = -0.58;
        rArmX = -0.9 - lift * 0.52;
        rArmZ = -0.18 + lift * 0.26;
        rForeX = -0.85 - lift * 0.65;
        headPitch = 0.1 - lift * 0.14 + chew * 0.04;
      }
    } else if (sim.actionMode === 'eating') {
      // Eating Pani Puri: raises right hand with crispy puri to mouth & chews
      const p = sim.actionTimer / Math.max(sim.actionDuration, 0.01);
      const chew = Math.sin(p * Math.PI * 6);
      const lift = Math.sin(Math.min(p * 1.4, 1) * Math.PI);
      lArmX = -0.75;
      lForeX = -0.65; // Holding dona leaf bowl
      rArmX = -0.95 - lift * 0.55;
      rArmZ = -0.18 + lift * 0.28;
      rForeX = -0.9 - lift * 0.65;
      headPitch = 0.12 - lift * 0.15 + chew * 0.04;
    } else if (sim.actionMode === 'drinking') {
      // Drinking Cutting Chai: brings warm glass to lips slowly
      const p = sim.actionTimer / Math.max(sim.actionDuration, 0.01);
      const sip = Math.sin(p * Math.PI);
      rArmX = -0.7 - sip * 0.7;
      rArmZ = -0.12 + sip * 0.22;
      rForeX = -0.75 - sip * 0.85;
      headPitch = -0.18 * sip;
      lArmX = -0.12;
    } else if (sim.actionMode === 'inspecting' || sim.actionMode === 'pickup_order') {
      // Browsing Craft Store or picking up order tray at cafe counter
      const p = sim.actionTimer / Math.max(sim.actionDuration, 0.01);
      const look = Math.sin(p * Math.PI * 2);
      torsoPitch = 0.08;
      headYaw = sim.actionMode === 'pickup_order' ? 0 : look * 0.28;
      headPitch = 0.1;
      rArmX = -0.75 - Math.abs(look) * 0.18;
      rForeX = -0.75;
      lArmX = -0.68;
      lForeX = -0.72;
    } else if (sim.actionMode === 'walk' || sim.actionMode === 'run') {
      const isRun = sim.actionMode === 'run';
      const amp = isRun ? 0.85 : 0.52;
      const freq = sim.gaitPhase;
      const swing = Math.sin(freq);
      const opp = Math.sin(freq + Math.PI);

      // Vertical stride bob
      bodyY = 0.88 + Math.abs(Math.sin(freq)) * (isRun ? 0.065 : 0.032);
      torsoPitch = isRun ? 0.16 : 0.05;

      lLegX = swing * amp;
      rLegX = opp * amp;
      lShinX = Math.max(0, -swing) * (isRun ? 1.05 : 0.65) + 0.08;
      rShinX = Math.max(0, -opp) * (isRun ? 1.05 : 0.65) + 0.08;

      if (isHoldingTray) {
        lArmX = -0.58;
        lArmZ = 0.08;
        lForeX = -0.88;
        rArmX = -0.58;
        rArmZ = -0.08;
        rForeX = -0.88;
      } else {
        lArmX = opp * (amp * 0.82);
        rArmX = swing * (amp * 0.82);
        lForeX = isRun ? -0.85 : -0.25 - Math.max(0, opp) * 0.2;
        rForeX = isRun ? -0.85 : -0.25 - Math.max(0, swing) * 0.2;
      }
    } else {
      // Idle subtle breathing & relaxed posture (or carrying cafe tray)
      bodyY = 0.88 + Math.sin(t * 2.1) * 0.008;
      if (isHoldingTray) {
        lArmX = -0.58;
        lArmZ = 0.08;
        lForeX = -0.88;
        rArmX = -0.58;
        rArmZ = -0.08;
        rForeX = -0.88;
      } else {
        lArmZ = 0.1 + Math.sin(t * 1.4) * 0.015;
        rArmZ = -0.1 - Math.sin(t * 1.4) * 0.015;
      }
      headYaw = Math.sin(t * 0.6) * 0.06;
    }

    bodyRef.current.position.y = bodyY;
    bodyRef.current.rotation.x = bodyPitch;
    bodyRef.current.rotation.z = bodyRoll;

    if (torsoRef.current) torsoRef.current.rotation.x = torsoPitch;
    if (headRef.current) {
      headRef.current.rotation.x = headPitch;
      headRef.current.rotation.y = headYaw;
    }

    if (leftLegRef.current) leftLegRef.current.rotation.x = lLegX;
    if (leftShinRef.current) leftShinRef.current.rotation.x = lShinX;
    if (rightLegRef.current) rightLegRef.current.rotation.x = rLegX;
    if (rightShinRef.current) rightShinRef.current.rotation.x = rShinX;

    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = lArmX;
      leftArmRef.current.rotation.z = lArmZ;
    }
    if (leftForearmRef.current) leftForearmRef.current.rotation.x = lForeX;

    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = rArmX;
      rightArmRef.current.rotation.z = rArmZ;
    }
    if (rightForearmRef.current) rightForearmRef.current.rotation.x = rForeX;
  });

  return (
    <group ref={rootRef}>
      {/* Contact shadow when on foot */}
      <mesh
        ref={shadowRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[0.75, 0.75]} />
        <meshBasicMaterial map={contactTex} transparent depthWrite={false} />
      </mesh>

      {/* Pelvis / Hip Pivot */}
      <group ref={bodyRef} position={[0, 0.88, 0]}>
        <mesh material={materials.jeans} castShadow>
          <boxGeometry args={[0.3, 0.16, 0.2]} />
        </mesh>

        {/* Cafe Serving Tray Held in Front of Torso when Carrying Counter Order */}
        <group ref={trayPropRef} position={[0, 0.22, 0.36]} visible={false}>
          <mesh castShadow>
            <cylinderGeometry args={[0.21, 0.18, 0.03, 14]} />
            <meshStandardMaterial color="#78350f" roughness={0.62} />
          </mesh>
          <mesh position={[-0.07, 0.06, 0.02]}>
            <cylinderGeometry args={[0.045, 0.036, 0.1, 10]} />
            <meshStandardMaterial color="#c26a3b" roughness={0.55} />
          </mesh>
          <mesh position={[0.08, 0.035, -0.02]}>
            <cylinderGeometry args={[0.065, 0.06, 0.03, 10]} />
            <meshStandardMaterial color="#f5efe6" roughness={0.35} />
          </mesh>
          <mesh position={[0.08, 0.06, -0.02]}>
            <boxGeometry args={[0.08, 0.03, 0.06]} />
            <meshStandardMaterial color="#d97706" roughness={0.65} />
          </mesh>
        </group>

        {/* Torso + Shoulders + Head */}
        <group ref={torsoRef} position={[0, 0.08, 0]}>
          {/* Inner tee + Open casual overshirt */}
          <mesh position={[0, 0.23, 0]} material={materials.jacket} castShadow>
            <boxGeometry args={[0.36, 0.46, 0.22]} />
          </mesh>
          <mesh position={[0, 0.24, 0.018]} material={materials.innerTee}>
            <boxGeometry args={[0.14, 0.42, 0.2]} />
          </mesh>

          {/* Neck & Head */}
          <group ref={headRef} position={[0, 0.52, 0]}>
            <mesh position={[0, 0.02, 0]} material={materials.skin} castShadow>
              <cylinderGeometry args={[0.055, 0.062, 0.1, 10]} />
            </mesh>
            <mesh position={[0, 0.15, 0]} material={materials.skin} castShadow>
              <sphereGeometry args={[0.115, 14, 12]} />
            </mesh>
            {/* Styled dark hair */}
            <mesh position={[0, 0.19, -0.015]} material={materials.hair} castShadow>
              <sphereGeometry args={[0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            </mesh>
            <mesh position={[0, 0.24, 0.04]} material={materials.hair}>
              <boxGeometry args={[0.15, 0.05, 0.09]} />
            </mesh>
          </group>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[-0.23, 0.42, 0]}>
            <mesh position={[0, -0.13, 0]} material={materials.jacket} castShadow>
              <cylinderGeometry args={[0.052, 0.045, 0.26, 8]} />
            </mesh>
            <group ref={leftForearmRef} position={[0, -0.26, 0]}>
              <mesh position={[0, -0.12, 0]} material={materials.skin} castShadow>
                <cylinderGeometry args={[0.042, 0.036, 0.24, 8]} />
              </mesh>
              <mesh position={[0, -0.21, 0]} material={materials.watch}>
                <cylinderGeometry args={[0.04, 0.04, 0.03, 10]} />
              </mesh>
              <mesh position={[0, -0.26, 0]} material={materials.skin}>
                <sphereGeometry args={[0.042, 8, 8]} />
              </mesh>
            </group>
          </group>

          {/* Right Arm + Interactive Food/Chai Props */}
          <group ref={rightArmRef} position={[0.23, 0.42, 0]}>
            <mesh position={[0, -0.13, 0]} material={materials.jacket} castShadow>
              <cylinderGeometry args={[0.052, 0.045, 0.26, 8]} />
            </mesh>
            <group ref={rightForearmRef} position={[0, -0.26, 0]}>
              <mesh position={[0, -0.12, 0]} material={materials.skin} castShadow>
                <cylinderGeometry args={[0.042, 0.036, 0.24, 8]} />
              </mesh>
              <mesh position={[0, -0.26, 0]} material={materials.skin}>
                <sphereGeometry args={[0.042, 8, 8]} />
              </mesh>

              {/* Pani Puri crisp sphere prop when eating */}
              <group ref={paniPuriPropRef} position={[0, -0.28, 0.05]} visible={false}>
                <mesh>
                  <sphereGeometry args={[0.038, 10, 8]} />
                  <meshStandardMaterial color="#dfa045" roughness={0.6} />
                </mesh>
              </group>

              {/* Cutting Chai glass cup prop when drinking */}
              <group ref={chaiCupPropRef} position={[0, -0.27, 0.06]} visible={false}>
                <mesh>
                  <cylinderGeometry args={[0.034, 0.025, 0.075, 10]} />
                  <meshStandardMaterial color="#b86b35" roughness={0.25} />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.1, -0.05, 0]}>
          <mesh position={[0, -0.2, 0]} material={materials.jeans} castShadow>
            <cylinderGeometry args={[0.072, 0.058, 0.42, 10]} />
          </mesh>
          <group ref={leftShinRef} position={[0, -0.41, 0]}>
            <mesh position={[0, -0.19, 0]} material={materials.jeans} castShadow>
              <cylinderGeometry args={[0.056, 0.046, 0.38, 10]} />
            </mesh>
            {/* Sneaker */}
            <mesh position={[0, -0.4, 0.04]} material={materials.sneaker} castShadow>
              <boxGeometry args={[0.1, 0.075, 0.22]} />
            </mesh>
            <mesh position={[0, -0.44, 0.04]} material={materials.sole}>
              <boxGeometry args={[0.105, 0.024, 0.23]} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.1, -0.05, 0]}>
          <mesh position={[0, -0.2, 0]} material={materials.jeans} castShadow>
            <cylinderGeometry args={[0.072, 0.058, 0.42, 10]} />
          </mesh>
          <group ref={rightShinRef} position={[0, -0.41, 0]}>
            <mesh position={[0, -0.19, 0]} material={materials.jeans} castShadow>
              <cylinderGeometry args={[0.056, 0.046, 0.38, 10]} />
            </mesh>
            {/* Sneaker */}
            <mesh position={[0, -0.4, 0.04]} material={materials.sneaker} castShadow>
              <boxGeometry args={[0.1, 0.075, 0.22]} />
            </mesh>
            <mesh position={[0, -0.44, 0.04]} material={materials.sole}>
              <boxGeometry args={[0.105, 0.024, 0.23]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
