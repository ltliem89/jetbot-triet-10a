import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { ThreeEvent } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { useJetbotStore } from '../store/useJetbotStore';
import { ArenaObstacle } from '../types/jetbot';
import { buildLaneFollowingPath } from '../utils/pathfinding';
import { createArenaFloorTexture } from './proceduralTextures';

const ObstacleMesh: React.FC<{
  obs: ArenaObstacle;
  canDelete: boolean;
  onDelete: (id: string) => void;
}> = ({ obs, canDelete, onDelete }) => {
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!canDelete) return;
    e.stopPropagation();
    onDelete(obs.id);
  };

  if (obs.kind === 'cone') {
    return (
      <group
        position={[obs.x, 0, obs.z]}
        onClick={handleClick}
        onPointerOver={() => {
          if (canDelete) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[obs.width, 0.08, obs.depth]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh position={[0, obs.height * 0.5 + 0.04, 0]} castShadow>
          <coneGeometry args={[obs.width * 0.38, obs.height, 20]} />
          <meshStandardMaterial color="#f97316" roughness={0.45} metalness={0.1} />
        </mesh>
        <mesh position={[0, obs.height * 0.52, 0]}>
          <cylinderGeometry args={[obs.width * 0.2, obs.width * 0.25, 0.16, 20]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (obs.kind === 'barrier') {
    return (
      <group
        position={[obs.x, 0, obs.z]}
        onClick={handleClick}
        onPointerOver={() => {
          if (canDelete) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, obs.height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[obs.width, obs.height, obs.depth]} />
          <meshStandardMaterial color="#334155" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0, obs.height - 0.12, 0]}>
          <boxGeometry args={[obs.width + 0.02, 0.12, obs.depth + 0.02]} />
          <meshStandardMaterial color="#eab308" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  return (
    <group
      position={[obs.x, 0, obs.z]}
      onClick={handleClick}
      onPointerOver={() => {
        if (canDelete) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh position={[0, obs.height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[obs.width, obs.height, obs.depth]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.25} />
      </mesh>
      <mesh position={[0, obs.height / 2, 0]}>
        <boxGeometry args={[obs.width + 0.02, obs.height * 0.16, obs.depth + 0.02]} />
        <meshStandardMaterial color="#0ea5e9" roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
};

export const ArenaEnvironment: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const obstacles = useJetbotStore((s) => s.obstacles);
  const arenaTool = useJetbotStore((s) => s.arenaTool);
  const startPoint = useJetbotStore((s) => s.startPoint);
  const targetPoint = useJetbotStore((s) => s.targetPoint);
  const plannedPath = useJetbotStore((s) => s.plannedPath);
  const laneFollowing = useJetbotStore((s) => s.laneFollowing);
  const lidarRays = useJetbotStore((s) => s.lidarRays);
  const robotPose = useJetbotStore((s) => s.robotPose);

  const setTargetPoint = useJetbotStore((s) => s.setTargetPoint);
  const setStartPoint = useJetbotStore((s) => s.setStartPoint);
  const addObstacleAt = useJetbotStore((s) => s.addObstacleAt);
  const removeObstacleById = useJetbotStore((s) => s.removeObstacleById);

  const floorTexture = useMemo(() => createArenaFloorTexture(), []);
  useEffect(() => {
    return () => floorTexture.dispose();
  }, [floorTexture]);

  const activePathPoints = useMemo(() => {
    const pts = laneFollowing ? buildLaneFollowingPath(obstacles) : plannedPath;
    return pts.map((p) => [p.x, 0.04, p.z] as [number, number, number]);
  }, [laneFollowing, plannedPath, obstacles]);

  const lidarHitPoints = useMemo(() => {
    if (mode !== 'autonomous' && mode !== 'drive') return null;
    if (lidarRays.length === 0) return null;
    const arr = new Float32Array(lidarRays.length * 3);
    lidarRays.forEach((ray, i) => {
      const worldAng = robotPose.heading + (ray.angleDeg * Math.PI) / 180;
      arr[i * 3] = robotPose.x + Math.sin(worldAng) * ray.distance;
      arr[i * 3 + 1] = 0.09;
      arr[i * 3 + 2] = robotPose.z + Math.cos(worldAng) * ray.distance;
    });
    return arr;
  }, [lidarRays, robotPose.x, robotPose.z, robotPose.heading, mode]);

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    if (mode !== 'autonomous') return;
    e.stopPropagation();
    const { x, z } = e.point;
    if (Math.abs(x) > 8.8 || Math.abs(z) > 8.8) return;

    if (arenaTool === 'target') {
      setTargetPoint({ x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) });
    } else if (arenaTool === 'start') {
      setStartPoint({ x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) });
    } else if (arenaTool === 'obstacle') {
      addObstacleAt(x, z);
    }
  };

  return (
    <group name="arena-environment">
      {/* 20m x 20m Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={handleFloorClick}
      >
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial map={floorTexture} roughness={0.78} metalness={0.12} />
      </mesh>

      {/* Low Arena Perimeter Curbs */}
      {[
        { pos: [0, 0.25, 10] as [number, number, number], size: [20.4, 0.5, 0.4] as [number, number, number] },
        { pos: [0, 0.25, -10] as [number, number, number], size: [20.4, 0.5, 0.4] as [number, number, number] },
        { pos: [10, 0.25, 0] as [number, number, number], size: [0.4, 0.5, 20] as [number, number, number] },
        { pos: [-10, 0.25, 0] as [number, number, number], size: [0.4, 0.5, 20] as [number, number, number] },
      ].map((wall, idx) => (
        <mesh key={idx} position={wall.pos} receiveShadow castShadow>
          <boxGeometry args={wall.size} />
          <meshStandardMaterial color="#182232" roughness={0.65} metalness={0.25} />
        </mesh>
      ))}

      {/* Arena Obstacles */}
      {obstacles.map((obs) => (
        <ObstacleMesh
          key={obs.id}
          obs={obs}
          canDelete={mode === 'autonomous' && arenaTool === 'obstacle'}
          onDelete={removeObstacleById}
        />
      ))}

      {/* Autonomous Visualizations */}
      {mode === 'autonomous' && (
        <>
          {/* Start Pad */}
          <group position={[startPoint.x, 0.02, startPoint.z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.38, 0.52, 28]} />
              <meshBasicMaterial color="#22c55e" transparent opacity={0.75} side={THREE.DoubleSide} />
            </mesh>
          </group>

          {/* Target Beacon */}
          {!laneFollowing && (
            <group position={[targetPoint.x, 0.02, targetPoint.z]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.35, 0.54, 32]} />
                <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 0.48, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.95, 12]} />
                <meshStandardMaterial color="#22d3ee" emissive="#0891b2" emissiveIntensity={0.6} />
              </mesh>
              <mesh position={[0.16, 0.82, 0]}>
                <boxGeometry args={[0.32, 0.2, 0.03]} />
                <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.45} />
              </mesh>
            </group>
          )}

          {/* Planned A* / Lane Path in Cyan */}
          {activePathPoints.length >= 2 && (
            <Line
              points={activePathPoints}
              color={laneFollowing ? '#facc15' : '#22d3ee'}
              lineWidth={3}
              transparent
              opacity={0.88}
            />
          )}

          {/* Camera 60 deg FOV Ground Cone */}
          <mesh
            position={[robotPose.x, 0.03, robotPose.z]}
            rotation={[-Math.PI / 2, 0, robotPose.heading - Math.PI / 2]}
          >
            <circleGeometry args={[3.4, 24, -0.55, 1.1]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.11}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {/* Real-time RPLIDAR Hit Points on Floor Plane */}
      {lidarHitPoints && (
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[lidarHitPoints, 3]}
            />
          </bufferGeometry>
          <pointsMaterial color="#22d3ee" size={0.13} sizeAttenuation transparent opacity={0.85} />
        </points>
      )}
    </group>
  );
};
