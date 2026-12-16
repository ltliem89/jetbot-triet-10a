import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { JETBOT_COMPONENTS } from '../data/componentsData';
import { useJetbotStore } from '../store/useJetbotStore';
import { labAudio } from '../utils/audioEngine';
import {
  buildLaneFollowingPath,
  computeAStarPath,
  resolveRobotCollision,
  simulateCameraDetections,
  simulateLidarScan,
} from '../utils/pathfinding';
import { ArenaEnvironment } from './ArenaEnvironment';
import { JetBotModel } from './JetBotModel';

const PRESET_VIEWS = {
  iso: { pos: new THREE.Vector3(3.1, 2.35, 3.3), target: new THREE.Vector3(0, 0.78, 0) },
  front: { pos: new THREE.Vector3(0, 1.1, 4.1), target: new THREE.Vector3(0, 0.78, 0) },
  rear: { pos: new THREE.Vector3(0, 1.15, -4.1), target: new THREE.Vector3(0, 0.78, 0) },
  top: { pos: new THREE.Vector3(0, 4.6, 0.01), target: new THREE.Vector3(0, 0.7, 0) },
  side: { pos: new THREE.Vector3(-4.2, 1.2, 0), target: new THREE.Vector3(0, 0.78, 0) },
  bottom: { pos: new THREE.Vector3(0.4, -3.2, 1.8), target: new THREE.Vector3(0, 0.3, 0) },
};

const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

const SimulationAndCameraController: React.FC<{
  robotGroupRef: React.RefObject<THREE.Group | null>;
}> = ({ robotGroupRef }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const mode = useJetbotStore((s) => s.mode);
  const autoRotate = useJetbotStore((s) => s.autoRotate);
  const cameraPreset = useJetbotStore((s) => s.cameraPreset);
  const cameraPresetNonce = useJetbotStore((s) => s.cameraPresetNonce);
  const focusNonce = useJetbotStore((s) => s.focusNonce);
  const driveCameraMode = useJetbotStore((s) => s.driveCameraMode);

  const transitionActiveRef = useRef(false);
  const targetCamPosRef = useRef(new THREE.Vector3(3.1, 2.35, 3.3));
  const targetLookAtRef = useRef(new THREE.Vector3(0, 0.78, 0));

  const waypointIdxRef = useRef(0);
  const sensorTimerRef = useRef(0);
  const replanTimerRef = useRef(0);
  const prevCollidingRef = useRef(false);
  const scriptProgressRef = useRef<{ id: number; elapsed: number; startHeading: number }>({
    id: -1,
    elapsed: 0,
    startHeading: 0,
  });

  // Trigger camera transition on preset button
  useEffect(() => {
    if (mode === 'drive' || mode === 'autonomous' || mode === 'code') return;
    const preset = PRESET_VIEWS[cameraPreset];
    targetCamPosRef.current.copy(preset.pos);
    targetLookAtRef.current.copy(preset.target);
    transitionActiveRef.current = true;
  }, [cameraPreset, cameraPresetNonce, mode]);

  // Trigger camera transition on component focus
  useEffect(() => {
    const selectedId = useJetbotStore.getState().selectedComponentId;
    if (!selectedId) return;
    if (mode !== 'explore' && mode !== 'explode' && mode !== 'specs') return;

    const comp = JETBOT_COMPONENTS[selectedId];
    const explodeVal = useJetbotStore.getState().explodeProgress;
    const t = Math.max(
      0,
      Math.min(1, (explodeVal - comp.explodeRange[0]) / Math.max(0.01, comp.explodeRange[1] - comp.explodeRange[0]))
    );
    const smoothT = t * t * (3 - 2 * t);
    const anchor = new THREE.Vector3(
      comp.anchorLocal[0] + comp.explodeVector[0] * smoothT,
      comp.anchorLocal[1] + comp.explodeVector[1] * smoothT,
      comp.anchorLocal[2] + comp.explodeVector[2] * smoothT
    );
    targetLookAtRef.current.copy(anchor);
    targetCamPosRef.current.set(
      anchor.x + comp.focusOffset[0],
      anchor.y + comp.focusOffset[1],
      anchor.z + comp.focusOffset[2]
    );
    transitionActiveRef.current = true;
  }, [focusNonce, mode]);

  // Reset camera nicely when entering Drive / Autonomous / Code modes
  useEffect(() => {
    if (mode === 'drive' || mode === 'autonomous' || mode === 'code') {
      transitionActiveRef.current = false;
      waypointIdxRef.current = 0;
      const pose = useJetbotStore.getState().robotPose;
      if (driveCameraMode === 'free') {
        camera.position.set(pose.x - 4.2, 4.8, pose.z - 5.2);
        controlsRef.current?.target.set(pose.x, 0.5, pose.z);
        controlsRef.current?.update();
      }
    } else {
      targetCamPosRef.current.copy(PRESET_VIEWS.iso.pos);
      targetLookAtRef.current.copy(PRESET_VIEWS.iso.target);
      transitionActiveRef.current = true;
    }
  }, [mode, camera, driveCameraMode]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = useJetbotStore.getState();
    const currentMode = state.mode;

    // 1. Inspection / Exploded camera preset transition
    if (currentMode === 'explore' || currentMode === 'explode' || currentMode === 'specs') {
      if (robotGroupRef.current) {
        robotGroupRef.current.position.set(0, 0, 0);
        robotGroupRef.current.rotation.set(0, 0, 0);
      }
      labAudio.updateMotorHum(0);

      if (transitionActiveRef.current && controlsRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPosRef.current.x, 6.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPosRef.current.y, 6.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPosRef.current.z, 6.5, dt);

        controlsRef.current.target.x = THREE.MathUtils.damp(controlsRef.current.target.x, targetLookAtRef.current.x, 7.5, dt);
        controlsRef.current.target.y = THREE.MathUtils.damp(controlsRef.current.target.y, targetLookAtRef.current.y, 7.5, dt);
        controlsRef.current.target.z = THREE.MathUtils.damp(controlsRef.current.target.z, targetLookAtRef.current.z, 7.5, dt);
        controlsRef.current.update();

        if (
          camera.position.distanceTo(targetCamPosRef.current) < 0.03 &&
          controlsRef.current.target.distanceTo(targetLookAtRef.current) < 0.02
        ) {
          transitionActiveRef.current = false;
        }
      }
      return;
    }

    // 2. Arena Kinematics (Drive / Autonomous / Code Lab)
    let { x, z, heading, leftWheelAngle, rightWheelAngle, batteryVoltage } = state.robotPose;
    let targetLinear = 0;
    let targetAngular = 0;

    if (currentMode === 'drive') {
      const inp = state.activeInputs;
      const boost = inp.boost ? 1.45 : 1.0;
      const speedCap = state.driveSpeedLimit * boost;
      const turnRate = 2.45 * state.turnSensitivity;

      if (!inp.brake) {
        if (inp.forward) targetLinear += speedCap;
        if (inp.backward) targetLinear -= speedCap * 0.72;
        if (inp.left) targetAngular += turnRate;
        if (inp.right) targetAngular -= turnRate;
      }
    } else if (currentMode === 'autonomous') {
      if (state.autoRunning) {
        const pathPts = state.laneFollowing
          ? buildLaneFollowingPath(state.obstacles)
          : state.plannedPath;

        if (pathPts.length === 0) {
          state.setAutoStatus('obstacle');
        } else {
          // Check front RPLIDAR cone (-32..+32 deg)
          let minFrontDist = 8.0;
          for (const ray of state.lidarRays) {
            const ang = ray.angleDeg > 180 ? ray.angleDeg - 360 : ray.angleDeg;
            if (Math.abs(ang) <= 32 && ray.distance < minFrontDist) {
              minFrontDist = ray.distance;
            }
          }

          if (state.obstacleAvoidance && minFrontDist < 0.92 && !state.laneFollowing) {
            state.setAutoStatus('obstacle');
            replanTimerRef.current += dt;
            if (replanTimerRef.current > 0.45) {
              replanTimerRef.current = 0;
              const newPath = computeAStarPath({ x, z }, state.targetPoint, state.obstacles);
              useJetbotStore.setState({ plannedPath: newPath });
              waypointIdxRef.current = 0;
            }
          }

          if (waypointIdxRef.current >= pathPts.length) {
            waypointIdxRef.current = state.laneFollowing ? 0 : pathPts.length - 1;
          }
          const wp = pathPts[waypointIdxRef.current];
          const dx = wp.x - x;
          const dz = wp.z - z;
          const dist = Math.hypot(dx, dz);

          if (dist < 0.48) {
            if (waypointIdxRef.current < pathPts.length - 1) {
              waypointIdxRef.current += 1;
            } else if (state.laneFollowing) {
              waypointIdxRef.current = 0;
            } else {
              useJetbotStore.setState({ autoRunning: false, autoStatus: 'completed' });
              targetLinear = 0;
              targetAngular = 0;
            }
          }

          if (useJetbotStore.getState().autoRunning) {
            const desiredAngle = Math.atan2(dx, dz);
            let angleDiff = desiredAngle - heading;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            targetAngular = THREE.MathUtils.clamp(angleDiff * 3.1, -2.5, 2.5);
            const turnSlowdown = Math.max(0.25, 1 - Math.abs(angleDiff) / 1.5);
            targetLinear = 1.95 * turnSlowdown;

            if (minFrontDist < 0.85 && state.obstacleAvoidance) {
              targetLinear *= 0.35;
              state.setAutoStatus('obstacle');
            } else {
              state.setAutoStatus('moving');
            }
          }
        }
      }
    } else if (currentMode === 'code') {
      const cmd = state.activeScriptCmd;
      if (cmd) {
        if (scriptProgressRef.current.id !== cmd.id) {
          scriptProgressRef.current = { id: cmd.id, elapsed: 0, startHeading: heading };
        }
        scriptProgressRef.current.elapsed += dt;
        if (cmd.type === 'forward') {
          targetLinear = (cmd.speed ?? 0.6) * 2.2;
        } else if (cmd.type === 'backward') {
          targetLinear = -(cmd.speed ?? 0.6) * 2.2;
        } else if (cmd.type === 'turn_left') {
          targetAngular = 2.4;
        } else if (cmd.type === 'turn_right') {
          targetAngular = -2.4;
        } else if (cmd.type === 'set_motors') {
          const l = cmd.leftSpeed ?? 0;
          const r = cmd.rightSpeed ?? 0;
          targetLinear = ((l + r) * 0.5) * 2.2;
          targetAngular = ((r - l) / 0.85) * 1.8;
        } else if (cmd.type === 'stop') {
          targetLinear = 0;
          targetAngular = 0;
        }
      }
    }

    // Smooth acceleration damping
    const v = THREE.MathUtils.damp(state.robotPose.linearSpeed, targetLinear, 8.5, dt);
    const omega = THREE.MathUtils.damp(state.robotPose.angularSpeed, targetAngular, 9.5, dt);

    heading += omega * dt;
    while (heading > Math.PI) heading -= Math.PI * 2;
    while (heading < -Math.PI) heading += Math.PI * 2;

    const nextX = x + Math.sin(heading) * v * dt;
    const nextZ = z + Math.cos(heading) * v * dt;
    const resolved = resolveRobotCollision(nextX, nextZ, state.obstacles);

    if (resolved.collided && !prevCollidingRef.current) {
      labAudio.playAlert();
    }
    prevCollidingRef.current = resolved.collided;

    // Differential drive wheel velocities & rotations (wheelBase = 1.76, wheelRadius = 0.34)
    const wheelHalfTrack = 0.88;
    const wheelRadius = 0.34;
    const vLeft = v - omega * wheelHalfTrack;
    const vRight = v + omega * wheelHalfTrack;

    leftWheelAngle += (vLeft / wheelRadius) * dt;
    rightWheelAngle += (vRight / wheelRadius) * dt;

    const leftRpm = Math.round(((vLeft / (2 * Math.PI * wheelRadius)) * 60) * 10) / 10;
    const rightRpm = Math.round(((vRight / (2 * Math.PI * wheelRadius)) * 60) * 10) / 10;
    const loadDrop = Math.min(0.45, (Math.abs(v) + Math.abs(omega) * 0.3) * 0.14);
    batteryVoltage = Number((12.48 - loadDrop).toFixed(2));

    labAudio.updateMotorHum(Math.max(Math.abs(v) / 2.2, Math.abs(omega) / 2.5));

    state.setRobotPose({
      x: resolved.x,
      z: resolved.z,
      heading,
      linearSpeed: resolved.collided ? v * 0.25 : v,
      angularSpeed: omega,
      leftRpm,
      rightRpm,
      leftWheelAngle,
      rightWheelAngle,
      isColliding: resolved.collided,
      batteryVoltage,
    });

    if (robotGroupRef.current) {
      robotGroupRef.current.position.set(resolved.x, 0, resolved.z);
      robotGroupRef.current.rotation.set(0, heading, 0);
    }

    // Throttled Sensor Telemetry (~10 Hz)
    sensorTimerRef.current += dt;
    if (sensorTimerRef.current >= 0.1) {
      sensorTimerRef.current = 0;
      const rays = simulateLidarScan(resolved.x, resolved.z, heading, state.obstacles, 72, 8.0);
      const detections = simulateCameraDetections(resolved.x, resolved.z, heading, state.obstacles);
      const coverageInc = Math.abs(v) > 0.1 || Math.abs(omega) > 0.1 ? 0.35 : 0;
      state.updateSensorTelemetry(rays, detections, coverageInc);
    }

    // 3. Drive / Autonomous Camera Choreography
    const camMode = currentMode === 'drive' ? state.driveCameraMode : 'chase';
    if (camMode === 'chase' && controlsRef.current) {
      const distBack = 4.0;
      _desiredCamPos.set(
        resolved.x - Math.sin(heading) * distBack,
        2.35,
        resolved.z - Math.cos(heading) * distBack
      );
      _desiredTarget.set(
        resolved.x + Math.sin(heading) * 1.1,
        0.68,
        resolved.z + Math.cos(heading) * 1.1
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 5.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 5.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 5.5, dt);
      controlsRef.current.target.lerp(_desiredTarget, 0.18);
      controlsRef.current.update();
    } else if (camMode === 'topdown' && controlsRef.current) {
      _desiredCamPos.set(resolved.x, 12.5, resolved.z - 0.5);
      _desiredTarget.set(resolved.x, 0, resolved.z);
      camera.position.lerp(_desiredCamPos, 0.14);
      controlsRef.current.target.lerp(_desiredTarget, 0.18);
      controlsRef.current.update();
    } else if (camMode === 'fpv' && controlsRef.current) {
      _desiredCamPos.set(
        resolved.x + Math.sin(heading) * 0.98,
        0.74,
        resolved.z + Math.cos(heading) * 0.98
      );
      _desiredTarget.set(
        resolved.x + Math.sin(heading) * 5.2,
        0.48,
        resolved.z + Math.cos(heading) * 5.2
      );
      camera.position.copy(_desiredCamPos);
      controlsRef.current.target.copy(_desiredTarget);
      controlsRef.current.update();
    }
  });

  const allowOrbit =
    mode === 'explore' ||
    mode === 'explode' ||
    mode === 'specs' ||
    (mode === 'drive' && driveCameraMode === 'free') ||
    mode === 'autonomous' ||
    mode === 'code';

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={allowOrbit}
      enableDamping
      dampingFactor={0.07}
      autoRotate={autoRotate && (mode === 'explore' || mode === 'explode' || mode === 'specs')}
      autoRotateSpeed={1.3}
      minDistance={1.4}
      maxDistance={26}
      maxPolarAngle={mode === 'drive' || mode === 'autonomous' ? Math.PI * 0.485 : Math.PI * 0.92}
      onStart={() => {
        transitionActiveRef.current = false;
      }}
    />
  );
};

export const LabScene: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const selectComponent = useJetbotStore((s) => s.selectComponent);
  const robotGroupRef = useRef<THREE.Group | null>(null);
  const isArenaMode = mode === 'drive' || mode === 'autonomous' || mode === 'code';

  // Global keyboard shortcuts for Drive Simulator
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable)) {
        return;
      }

      const store = useJetbotStore.getState();
      if (store.mode !== 'drive') return;

      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        store.setInputKey('forward', true);
      } else if (k === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        store.setInputKey('backward', true);
      } else if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        store.setInputKey('left', true);
      } else if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        store.setInputKey('right', true);
      } else if (e.key === ' ') {
        e.preventDefault();
        store.setInputKey('brake', true);
      } else if (e.key === 'Shift') {
        store.setInputKey('boost', true);
      } else if (k === 'r') {
        store.resetRobotPose(0, -6.5, 0);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const store = useJetbotStore.getState();
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') store.setInputKey('forward', false);
      else if (k === 's' || e.key === 'ArrowDown') store.setInputKey('backward', false);
      else if (k === 'a' || e.key === 'ArrowLeft') store.setInputKey('left', false);
      else if (k === 'd' || e.key === 'ArrowRight') store.setInputKey('right', false);
      else if (e.key === ' ') store.setInputKey('brake', false);
      else if (e.key === 'Shift') store.setInputKey('boost', false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', () => useJetbotStore.getState().clearInputs());

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#090d14]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [3.1, 2.35, 3.3], fov: 42, near: 0.08, far: 120 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
        onPointerMissed={() => {
          if (mode === 'explore' || mode === 'explode' || mode === 'specs') {
            selectComponent(null, false);
          }
        }}
      >
        <color attach="background" args={[isArenaMode ? '#080d14' : '#0b1019']} />
        <fog attach="fog" args={[isArenaMode ? '#080d14' : '#0b1019', isArenaMode ? 18 : 10, isArenaMode ? 48 : 26]} />

        {/* Procedural Studio Environment Map for Brushed Metal & Glass Reflections */}
        <Environment resolution={256} frames={1}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="rect" intensity={2.4} position={[0, 5, -5]} scale={[10, 4, 1]} color="#f8fafc" />
            <Lightformer form="rect" intensity={1.8} position={[-6, 3, 2]} scale={[6, 3, 1]} color="#38bdf8" />
            <Lightformer form="rect" intensity={1.6} position={[6, 2, 3]} scale={[6, 3, 1]} color="#fff7ed" />
            <Lightformer form="ring" intensity={1.2} position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 12, 1]} color="#cbd5e1" />
          </group>
        </Environment>

        {/* Three-Point Warm/Cool Lab Lighting */}
        <hemisphereLight args={['#bae6fd', '#0f172a', 0.65]} />
        <directionalLight
          position={[6, 10, 6]}
          intensity={1.9}
          color="#fffbeb"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-camera-near={1}
          shadow-camera-far={34}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
        />
        <directionalLight position={[-6, 4, -5]} intensity={0.85} color="#38bdf8" />

        {/* Pedestal for Inspection / Explode Modes */}
        {!isArenaMode && (
          <group name="lab-pedestal">
            <mesh position={[0, -0.055, 0]} receiveShadow>
              <cylinderGeometry args={[1.65, 1.82, 0.11, 64]} />
              <meshStandardMaterial color="#111827" roughness={0.55} metalness={0.45} />
            </mesh>
            <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.54, 1.58, 64]} />
              <meshBasicMaterial color="#06b6d4" transparent opacity={0.48} side={THREE.DoubleSide} />
            </mesh>
            <ContactShadows
              position={[0, 0.004, 0]}
              opacity={0.58}
              scale={6}
              blur={2.1}
              far={2.5}
              resolution={512}
            />
          </group>
        )}

        {/* Full 20m x 20m Robotics Arena for Drive / Autonomous / Code Modes */}
        {isArenaMode && <ArenaEnvironment />}

        {/* Robot Assembly */}
        <group ref={robotGroupRef}>
          <JetBotModel />
        </group>

        <SimulationAndCameraController robotGroupRef={robotGroupRef} />
      </Canvas>
    </div>
  );
};
