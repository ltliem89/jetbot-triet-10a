import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { COMPONENT_LIST, JETBOT_COMPONENTS } from '../data/componentsData';
import { useJetbotStore } from '../store/useJetbotStore';
import { ComponentId } from '../types/jetbot';
import {
  createGreenAnodizedTexture,
  createOledTexture,
  createPcbTexture,
  createRibbonCableTexture,
  createRplidarCapTexture,
  createStudentFlagTexture,
  createTireTreadTexture,
} from './proceduralTextures';

function smoothStepRange(val: number, min: number, max: number): number {
  if (max <= min) return val >= max ? 1 : 0;
  const t = Math.max(0, Math.min(1, (val - min) / (max - min)));
  return t * t * (3 - 2 * t);
}

// Create curved flat ribbon BufferGeometry along a CatmullRomCurve3
function buildFlatRibbonGeometry(curve: THREE.CatmullRomCurve3, width = 0.22, segments = 32): THREE.BufferGeometry {
  const pts = curve.getPoints(segments);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const p = pts[i];
    const t = i / segments;
    positions.push(p.x - width / 2, p.y, p.z);
    positions.push(p.x + width / 2, p.y, p.z);
    uvs.push(0, t, 1, t);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface PartGroupProps {
  id: ComponentId;
  children: React.ReactNode;
  explodeRef: React.MutableRefObject<number>;
}

const PartGroup: React.FC<PartGroupProps> = ({ id, children, explodeRef }) => {
  const groupRef = useRef<THREE.Group>(null);
  const selectedId = useJetbotStore((s) => s.selectedComponentId);
  const hoveredId = useJetbotStore((s) => s.hoveredComponentId);
  const isolatedMode = useJetbotStore((s) => s.isolatedMode);
  const mode = useJetbotStore((s) => s.mode);
  const showLabels = useJetbotStore((s) => s.showLabels);
  const selectComponent = useJetbotStore((s) => s.selectComponent);
  const setHoveredComponent = useJetbotStore((s) => s.setHoveredComponent);

  const info = JETBOT_COMPONENTS[id];
  const isSelected = selectedId === id;
  const isHovered = hoveredId === id;
  const isInspectable = mode === 'explore' || mode === 'explode' || mode === 'specs';
  const hiddenByIsolate = isolatedMode && selectedId !== null && selectedId !== id;

  useFrame(() => {
    if (!groupRef.current) return;
    const p = explodeRef.current;
    const factor = smoothStepRange(p, info.explodeRange[0], info.explodeRange[1]);
    groupRef.current.position.set(
      info.explodeVector[0] * factor,
      info.explodeVector[1] * factor,
      info.explodeVector[2] * factor
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!isInspectable) return;
    e.stopPropagation();
    selectComponent(id, true);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!isInspectable) return;
    e.stopPropagation();
    setHoveredComponent(id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (!isInspectable) return;
    e.stopPropagation();
    if (useJetbotStore.getState().hoveredComponentId === id) {
      setHoveredComponent(null);
      document.body.style.cursor = 'auto';
    }
  };

  return (
    <group
      ref={groupRef}
      name={id}
      visible={!hiddenByIsolate}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {children}

      {(isSelected || isHovered) && isInspectable && (
        <mesh position={info.anchorLocal} renderOrder={20}>
          <boxGeometry args={[0.36, 0.24, 0.36]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          <Edges
            scale={1.15}
            threshold={15}
            color={isSelected ? '#22d3ee' : '#67e8f9'}
          />
        </mesh>
      )}

      {showLabels && isInspectable && !hiddenByIsolate && (
        <Html
          position={[info.anchorLocal[0], info.anchorLocal[1] + 0.14, info.anchorLocal[2]]}
          center
          distanceFactor={5.2}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              selectComponent(id, true);
            }}
            className={`px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap transition-colors shadow-lg ${
              isSelected
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-950/90 text-slate-100 border-cyan-500/40 hover:border-cyan-300'
            }`}
          >
            {info.shortLabel}
          </button>
        </Html>
      )}
    </group>
  );
};

interface WheelMeshProps {
  side: 'left' | 'right';
  wheelSpinRef: React.MutableRefObject<THREE.Group | null>;
  tireTex: THREE.CanvasTexture;
  xRayMode: boolean;
  isDimmed: boolean;
}

const WheelAssembly: React.FC<WheelMeshProps> = ({
  side,
  wheelSpinRef,
  tireTex,
  xRayMode,
  isDimmed,
}) => {
  const xPos = side === 'left' ? 0.88 : -0.88;
  const outerSign = side === 'left' ? 1 : -1;
  const spokes = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), []);
  const lugs = useMemo(() => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2), []);

  const opacity = xRayMode ? 0.38 : isDimmed ? 0.35 : 1;
  const transparent = xRayMode || isDimmed;

  return (
    <group position={[xPos, 0.34, 0]}>
      <group ref={wheelSpinRef}>
        {/* Rubber Tire Body */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.325, 0.325, 0.148, 36]} />
          <meshStandardMaterial
            map={tireTex}
            color="#1c2026"
            roughness={0.86}
            metalness={0.05}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>

        {/* 24 Off-Road Tread Blocks */}
        {lugs.map((angle, idx) => (
          <mesh
            key={idx}
            position={[
              (idx % 2 === 0 ? 0.032 : -0.032),
              Math.cos(angle) * 0.332,
              Math.sin(angle) * 0.332,
            ]}
            rotation={[angle, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.068, 0.022, 0.05]} />
            <meshStandardMaterial
              color="#14171c"
              roughness={0.9}
              metalness={0.04}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        ))}

        {/* Electric Blue Metallic Outer Rim Lip */}
        <mesh position={[outerSign * 0.068, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.215, 0.022, 12, 32]} />
          <meshStandardMaterial
            color="#1685f4"
            metalness={0.88}
            roughness={0.18}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>

        {/* Inner Blue Rim Barrel */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.21, 0.21, 0.135, 28, 1, true]} />
          <meshStandardMaterial
            color="#0e5fb8"
            metalness={0.84}
            roughness={0.22}
            side={THREE.DoubleSide}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>

        {/* 12 Curved Turbine Spokes */}
        {spokes.map((angle, idx) => (
          <group key={idx} rotation={[angle, 0, 0]}>
            <mesh
              position={[outerSign * 0.062, 0.125, 0]}
              rotation={[0.24 * outerSign, 0, 0]}
              castShadow
            >
              <boxGeometry args={[0.018, 0.175, 0.032]} />
              <meshStandardMaterial
                color="#1f92ff"
                metalness={0.9}
                roughness={0.16}
                transparent={transparent}
                opacity={opacity}
              />
            </mesh>
          </group>
        ))}

        {/* Blue Center Hub + Silver Screw */}
        <mesh position={[outerSign * 0.062, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.058, 0.064, 0.032, 20]} />
          <meshStandardMaterial
            color="#1685f4"
            metalness={0.88}
            roughness={0.18}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
        <mesh position={[outerSign * 0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 0.016, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.15} />
        </mesh>
      </group>
    </group>
  );
};

export const JetBotModel: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const explodeProgressTarget = useJetbotStore((s) => s.explodeProgress);
  const selectedId = useJetbotStore((s) => s.selectedComponentId);
  const xRayMode = useJetbotStore((s) => s.xRayMode);
  const chassisTransparent = useJetbotStore((s) => s.chassisTransparent);
  const stepAutoExplode = useJetbotStore((s) => s.stepAutoExplode);

  const smoothExplodeRef = useRef(0);
  const leftWheelSpinRef = useRef<THREE.Group | null>(null);
  const rightWheelSpinRef = useRef<THREE.Group | null>(null);
  const fanRotorRef = useRef<THREE.Group | null>(null);
  const lidarTurretRef = useRef<THREE.Group | null>(null);
  const lidarPulleyRef = useRef<THREE.Mesh | null>(null);
  const scanBeamRef = useRef<THREE.Mesh | null>(null);
  const flagPivotRef = useRef<THREE.Group | null>(null);

  const textures = useMemo(() => {
    return {
      greenMetal: createGreenAnodizedTexture(),
      tireTread: createTireTreadTexture(),
      rplidarCap: createRplidarCapTexture(),
      ribbon: createRibbonCableTexture(),
      wavesharePcb: createPcbTexture('waveshare'),
      jetsonPcb: createPcbTexture('jetson'),
      oled: createOledTexture(),
      studentFlag: createStudentFlagTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  // Custom circular chassis plate geometry with symmetric rectangular wheel cutouts
  const chassisGeometry = useMemo(() => {
    const r = 1.04;
    const cutX = 0.72;
    const cutZ = 0.34;
    const theta = Math.asin(cutZ / r);

    const shape = new THREE.Shape();
    // Start at front-right cutout intersection (x = cutX, y = cutZ in 2D shape => z after rotateX)
    shape.moveTo(cutX, cutZ);
    shape.lineTo(r * Math.cos(theta), cutZ);
    shape.absarc(0, 0, r, theta, Math.PI - theta, false);
    shape.lineTo(-cutX, cutZ);
    shape.lineTo(-cutX, -cutZ);
    shape.lineTo(-r * Math.cos(theta), -cutZ);
    shape.absarc(0, 0, r, Math.PI + theta, Math.PI * 2 - theta, false);
    shape.lineTo(cutX, -cutZ);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 48,
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  // Curved white FFC ribbon cable geometry
  const ribbonGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.76, 0.90),
      new THREE.Vector3(0, 1.18, 0.88),
      new THREE.Vector3(0, 1.44, 0.65),
      new THREE.Vector3(0, 1.32, 0.42),
      new THREE.Vector3(0, 0.86, 0.34),
    ]);
    return buildFlatRibbonGeometry(curve, 0.21, 36);
  }, []);

  // Antenna coaxial U.FL cables
  const coaxCables = useMemo(() => {
    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.54, 0.36, -0.78),
      new THREE.Vector3(0.50, 0.26, -0.84),
      new THREE.Vector3(0.28, 0.56, -0.68),
      new THREE.Vector3(0.08, 0.83, -0.45),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.54, 0.36, -0.78),
      new THREE.Vector3(-0.50, 0.26, -0.84),
      new THREE.Vector3(-0.28, 0.56, -0.68),
      new THREE.Vector3(-0.08, 0.83, -0.45),
    ]);
    return {
      left: new THREE.TubeGeometry(leftCurve, 24, 0.009, 8, false),
      right: new THREE.TubeGeometry(rightCurve, 24, 0.009, 8, false),
    };
  }, []);

  // Power & USB wiring harnesses
  const harnessGeometries = useMemo(() => {
    const powerWireRed = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.32, 0.68, -0.42),
        new THREE.Vector3(0.25, 0.96, -0.46),
        new THREE.Vector3(-0.05, 1.02, -0.35),
      ]),
      20,
      0.011,
      8,
      false
    );
    const powerWireYellow = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.28, 0.68, -0.42),
        new THREE.Vector3(0.22, 0.94, -0.42),
        new THREE.Vector3(-0.08, 1.0, -0.32),
      ]),
      20,
      0.011,
      8,
      false
    );
    const lidarPowerCable = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.14, 1.38, -0.22),
        new THREE.Vector3(-0.34, 1.24, 0.12),
        new THREE.Vector3(-0.48, 0.96, 0.14),
      ]),
      20,
      0.014,
      8,
      false
    );
    return { powerWireRed, powerWireYellow, lidarPowerCable };
  }, []);

  // Drive belt geometry wrapping RPLIDAR turret and rear motor pulley
  const beltGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    // Arc around front turret (center 0, 1.44, 0.02, radius 0.365)
    for (let i = 0; i <= 20; i++) {
      const a = -Math.PI * 0.25 + (i / 20) * (Math.PI * 1.5);
      pts.push(new THREE.Vector3(Math.cos(a) * 0.365, 1.44, 0.02 + Math.sin(a) * 0.365));
    }
    // Wrap around rear motor pulley (center 0, 1.44, -0.38, radius 0.075)
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.8 + (i / 10) * (Math.PI * 1.4);
      pts.push(new THREE.Vector3(Math.cos(a) * 0.075, 1.44, -0.38 + Math.sin(a) * 0.075));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 64, 0.011, 8, true);
  }, []);

  useEffect(() => {
    return () => {
      chassisGeometry.dispose();
      ribbonGeometry.dispose();
      coaxCables.left.dispose();
      coaxCables.right.dispose();
      harnessGeometries.powerWireRed.dispose();
      harnessGeometries.powerWireYellow.dispose();
      harnessGeometries.lidarPowerCable.dispose();
      beltGeometry.dispose();
    };
  }, [chassisGeometry, ribbonGeometry, coaxCables, harnessGeometries, beltGeometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    stepAutoExplode(dt);

    smoothExplodeRef.current = THREE.MathUtils.damp(
      smoothExplodeRef.current,
      useJetbotStore.getState().explodeProgress,
      7.5,
      dt
    );

    const pose = useJetbotStore.getState().robotPose;
    if (leftWheelSpinRef.current) {
      leftWheelSpinRef.current.rotation.x = pose.leftWheelAngle;
    }
    if (rightWheelSpinRef.current) {
      rightWheelSpinRef.current.rotation.x = pose.rightWheelAngle;
    }

    if (fanRotorRef.current) {
      fanRotorRef.current.rotation.y += dt * 26;
    }
    if (lidarTurretRef.current) {
      lidarTurretRef.current.rotation.y += dt * 6.0;
    }
    if (lidarPulleyRef.current) {
      lidarPulleyRef.current.rotation.y += dt * 24.0;
    }
    if (scanBeamRef.current) {
      scanBeamRef.current.rotation.y += dt * 6.0;
    }
    if (flagPivotRef.current) {
      flagPivotRef.current.rotation.y = -0.25 + Math.sin(performance.now() * 0.0028) * 0.09;
    }
  });

  const isDimmed = (id: ComponentId) =>
    selectedId !== null && selectedId !== id && (mode === 'explore' || mode === 'explode' || mode === 'specs');

  const matProps = (id: ComponentId, baseOpacity = 1) => {
    const dimmed = isDimmed(id);
    const transparent = xRayMode || dimmed || baseOpacity < 1;
    const opacity = xRayMode ? 0.36 : dimmed ? 0.35 : baseOpacity;
    return { transparent, opacity };
  };

  const standoffCoords: [number, number][] = [
    [0.39, 0.39],
    [-0.39, 0.39],
    [0.39, -0.45],
    [-0.39, -0.45],
  ];

  const showScanRing = mode === 'drive' || mode === 'autonomous' || mode === 'code';

  return (
    <group name="jetbot-root">
      {/* 1. GREEN ANODIZED CHASSIS */}
      <PartGroup id="chassis" explodeRef={smoothExplodeRef}>
        <mesh
          geometry={chassisGeometry}
          position={[0, 0.386, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={textures.greenMetal}
            color="#36a664"
            roughness={0.4}
            metalness={0.5}
            transparent={xRayMode || chassisTransparent || isDimmed('chassis')}
            opacity={xRayMode ? 0.25 : chassisTransparent ? 0.28 : isDimmed('chassis') ? 0.35 : 1}
          />
        </mesh>
        {/* Top Phillips mounting screws on green chassis */}
        {[
          [0.18, 0.85],
          [-0.18, 0.85],
          [0.18, -0.78],
          [-0.18, -0.78],
          [0.14, -0.58],
          [-0.14, -0.58],
        ].map(([sx, sz], idx) => (
          <mesh key={idx} position={[sx, 0.39, sz]}>
            <cylinderGeometry args={[0.022, 0.022, 0.012, 12]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}
      </PartGroup>

      {/* 2. LEFT & RIGHT DRIVE WHEELS */}
      <PartGroup id="wheel_left" explodeRef={smoothExplodeRef}>
        <WheelAssembly
          side="left"
          wheelSpinRef={leftWheelSpinRef}
          tireTex={textures.tireTread}
          xRayMode={xRayMode}
          isDimmed={isDimmed('wheel_left')}
        />
      </PartGroup>

      <PartGroup id="wheel_right" explodeRef={smoothExplodeRef}>
        <WheelAssembly
          side="right"
          wheelSpinRef={rightWheelSpinRef}
          tireTex={textures.tireTread}
          xRayMode={xRayMode}
          isDimmed={isDimmed('wheel_right')}
        />
      </PartGroup>

      {/* 3. DUAL DC GEARMOTORS + BRASS HEX COUPLERS */}
      <PartGroup id="motor_left" explodeRef={smoothExplodeRef}>
        <group position={[0.41, 0.245, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.135, 0.135, 0.44, 24]} />
            <meshStandardMaterial
              color="#bcc4ce"
              metalness={0.86}
              roughness={0.28}
              {...matProps('motor_left')}
            />
          </mesh>
          {/* Green Motor Mount Flange */}
          <mesh position={[0.21, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.145, 0.145, 0.02, 20]} />
            <meshStandardMaterial color="#36a664" metalness={0.5} roughness={0.4} {...matProps('motor_left')} />
          </mesh>
          {/* Brass Hexagonal Shaft Coupler */}
          <mesh position={[0.31, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.056, 0.056, 0.16, 6]} />
            <meshStandardMaterial color="#d4a64a" metalness={0.9} roughness={0.22} {...matProps('motor_left')} />
          </mesh>
          {/* Motor Shaft */}
          <mesh position={[0.41, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.12, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.18} />
          </mesh>
          {/* Rear Encoder Cap & White JST Plug */}
          <mesh position={[-0.23, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.125, 0.125, 0.04, 20]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          <mesh position={[-0.22, -0.04, 0.08]}>
            <boxGeometry args={[0.06, 0.045, 0.07]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
          </mesh>
        </group>
      </PartGroup>

      <PartGroup id="motor_right" explodeRef={smoothExplodeRef}>
        <group position={[-0.41, 0.245, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.135, 0.135, 0.44, 24]} />
            <meshStandardMaterial
              color="#bcc4ce"
              metalness={0.86}
              roughness={0.28}
              {...matProps('motor_right')}
            />
          </mesh>
          <mesh position={[-0.21, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.145, 0.145, 0.02, 20]} />
            <meshStandardMaterial color="#36a664" metalness={0.5} roughness={0.4} {...matProps('motor_right')} />
          </mesh>
          <mesh position={[-0.31, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.056, 0.056, 0.16, 6]} />
            <meshStandardMaterial color="#d4a64a" metalness={0.9} roughness={0.22} {...matProps('motor_right')} />
          </mesh>
          <mesh position={[-0.41, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.12, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.95} roughness={0.18} />
          </mesh>
          <mesh position={[0.23, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.125, 0.125, 0.04, 20]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          <mesh position={[0.22, -0.04, -0.08]}>
            <boxGeometry args={[0.06, 0.045, 0.07]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
          </mesh>
        </group>
      </PartGroup>

      {/* 4. DUAL FRONT & REAR CHROME SWIVEL CASTERS */}
      <PartGroup id="casters" explodeRef={smoothExplodeRef}>
        {[0.76, -0.76].map((cz, idx) => (
          <group key={idx} position={[0, 0, cz]}>
            {/* Chrome Mounting Plate */}
            <mesh position={[0, 0.345, 0]} castShadow>
              <boxGeometry args={[0.26, 0.016, 0.24]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} {...matProps('casters')} />
            </mesh>
            {/* Swivel Bearing Cup */}
            <mesh position={[0, 0.31, 0]}>
              <cylinderGeometry args={[0.08, 0.09, 0.05, 20]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} {...matProps('casters')} />
            </mesh>
            {/* Chrome Fork Arms */}
            {[-0.065, 0.065].map((fx, fi) => (
              <mesh key={fi} position={[fx, 0.2, -0.02]} rotation={[0.28, 0, 0]} castShadow>
                <boxGeometry args={[0.016, 0.2, 0.08]} />
                <meshStandardMaterial color="#dbeafe" metalness={0.92} roughness={0.16} {...matProps('casters')} />
              </mesh>
            ))}
            {/* Gray Rubber Caster Wheel touching Y=0 */}
            <mesh position={[0, 0.105, -0.045]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.105, 0.105, 0.085, 24]} />
              <meshStandardMaterial color="#475569" roughness={0.85} metalness={0.05} {...matProps('casters')} />
            </mesh>
            {/* Caster Axle Bolt */}
            <mesh position={[0, 0.105, -0.045]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.14, 12]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </PartGroup>

      {/* 5. 3S 18650 BATTERY PACK */}
      <PartGroup id="battery" explodeRef={smoothExplodeRef}>
        <group position={[0, 0.505, -0.06]}>
          {/* Black ABS Battery Holder */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.66, 0.21, 0.68]} />
            <meshStandardMaterial color="#181b21" roughness={0.75} metalness={0.1} {...matProps('battery')} />
          </mesh>
          {/* 3 Teal-Blue 18650 Cells visible on rear/sides */}
          {[-0.2, 0, 0.2].map((bx, i) => (
            <mesh key={i} position={[bx, 0, -0.01]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.088, 0.088, 0.64, 16]} />
              <meshStandardMaterial color="#23849e" roughness={0.35} metalness={0.2} {...matProps('battery')} />
            </mesh>
          ))}
          {/* White 4-pin JST Balance/Power Plug */}
          <mesh position={[0.02, 0.08, -0.35]}>
            <boxGeometry args={[0.13, 0.055, 0.045]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>
        </group>
      </PartGroup>

      {/* 6. WAVESHARE JETBOT EXPANSION BOARD (HAT) */}
      <PartGroup id="expansion_board" explodeRef={smoothExplodeRef}>
        <group position={[0, 0.645, -0.03]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.04, 0.026, 1.12]} />
            <meshStandardMaterial
              map={textures.wavesharePcb}
              color="#1e242c"
              roughness={0.5}
              metalness={0.3}
              {...matProps('expansion_board')}
            />
          </mesh>
          {/* Rear-left Slide Power Switch */}
          <group position={[0.34, 0.038, -0.49]}>
            <mesh>
              <boxGeometry args={[0.11, 0.05, 0.075]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0.015, 0, -0.045]}>
              <boxGeometry args={[0.04, 0.032, 0.035]} />
              <meshStandardMaterial color="#0f172a" roughness={0.7} />
            </mesh>
          </group>
          {/* Rear-center Mini OLED Screen */}
          <group position={[0.02, 0.028, -0.50]}>
            <mesh>
              <boxGeometry args={[0.28, 0.03, 0.11]} />
              <meshStandardMaterial color="#090d14" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.25, 0.085]} />
              <meshBasicMaterial map={textures.oled} />
            </mesh>
          </group>
          {/* Rear-right DC 12.6V Barrel Jack */}
          <mesh position={[-0.27, 0.042, -0.49]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.048, 0.048, 0.11, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.5} />
          </mesh>
          {/* BOOT / RESET Tactile Micro Switches on side */}
          {[-0.24, -0.36].map((bz, bi) => (
            <mesh key={bi} position={[0.49, 0.025, bz]}>
              <boxGeometry args={[0.045, 0.03, 0.055]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
        </group>
      </PartGroup>

      {/* 7. NVIDIA JETSON NANO DEVELOPER KIT */}
      <PartGroup id="jetson_nano" explodeRef={smoothExplodeRef}>
        <group position={[0, 0.805, -0.03]}>
          {/* Carrier Board PCB */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.96, 0.024, 0.98]} />
            <meshStandardMaterial
              map={textures.jetsonPcb}
              color="#151b23"
              roughness={0.48}
              metalness={0.32}
              {...matProps('jetson_nano')}
            />
          </mesh>
          {/* Jetson Nano SoM Module */}
          <mesh position={[0.02, 0.055, 0.05]} castShadow>
            <boxGeometry args={[0.72, 0.045, 0.56]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.45} {...matProps('jetson_nano')} />
          </mesh>
          {/* 40-Pin Gold GPIO Header facing rear */}
          <group position={[0.04, 0.035, -0.39]}>
            <mesh>
              <boxGeometry args={[0.64, 0.025, 0.07]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} />
            </mesh>
            {Array.from({ length: 20 }, (_, i) => (
              <React.Fragment key={i}>
                <mesh position={[-0.295 + i * 0.031, 0.042, -0.015]}>
                  <boxGeometry args={[0.01, 0.065, 0.01]} />
                  <meshStandardMaterial color="#eab308" metalness={0.92} roughness={0.2} />
                </mesh>
                <mesh position={[-0.295 + i * 0.031, 0.042, 0.015]}>
                  <boxGeometry args={[0.01, 0.065, 0.01]} />
                  <meshStandardMaterial color="#eab308" metalness={0.92} roughness={0.2} />
                </mesh>
              </React.Fragment>
            ))}
          </group>
          {/* CSI Camera Connector at front */}
          <mesh position={[0, 0.026, 0.42]}>
            <boxGeometry args={[0.25, 0.028, 0.05]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
        </group>
      </PartGroup>

      {/* 8. I/O PORTS CLUSTER (USB 3.0, RJ45 ETHERNET, HDMI/DP) */}
      <PartGroup id="ports" explodeRef={smoothExplodeRef}>
        <group position={[-0.45, 0.87, 0.03]}>
          {/* DisplayPort + HDMI Stacked Cage */}
          <mesh position={[0, 0.02, 0.25]} castShadow>
            <boxGeometry args={[0.14, 0.13, 0.15]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.22} {...matProps('ports')} />
          </mesh>
          <mesh position={[-0.068, 0.05, 0.25]}>
            <boxGeometry args={[0.015, 0.036, 0.105]} />
            <meshStandardMaterial color="#090d14" roughness={0.8} />
          </mesh>
          <mesh position={[-0.068, -0.01, 0.25]}>
            <boxGeometry args={[0.015, 0.032, 0.105]} />
            <meshStandardMaterial color="#090d14" roughness={0.8} />
          </mesh>

          {/* Dual USB 3.0 Stack #1 & #2 with Blue Tongues */}
          {[0.06, -0.12].map((pz, idx) => (
            <group key={idx} position={[0, 0.02, pz]}>
              <mesh castShadow>
                <boxGeometry args={[0.14, 0.135, 0.14]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.22} {...matProps('ports')} />
              </mesh>
              {[0.032, -0.032].map((py, yIdx) => (
                <group key={yIdx} position={[-0.068, py, 0]}>
                  <mesh>
                    <boxGeometry args={[0.015, 0.042, 0.105]} />
                    <meshStandardMaterial color="#0b1120" roughness={0.7} />
                  </mesh>
                  <mesh position={[-0.002, 0.006, 0]}>
                    <boxGeometry args={[0.012, 0.014, 0.09]} />
                    <meshStandardMaterial color="#2563eb" roughness={0.35} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}

          {/* Gigabit Ethernet RJ45 */}
          <group position={[0, 0.018, -0.31]}>
            <mesh castShadow>
              <boxGeometry args={[0.15, 0.13, 0.16]} />
              <meshStandardMaterial color="#d1d5db" metalness={0.92} roughness={0.2} {...matProps('ports')} />
            </mesh>
            <mesh position={[-0.073, 0, 0]}>
              <boxGeometry args={[0.012, 0.085, 0.105]} />
              <meshStandardMaterial color="#0f172a" roughness={0.7} />
            </mesh>
            <mesh position={[-0.075, 0.048, 0.042]}>
              <boxGeometry args={[0.01, 0.016, 0.016]} />
              <meshBasicMaterial color="#22c55e" />
            </mesh>
            <mesh position={[-0.075, 0.048, -0.042]}>
              <boxGeometry args={[0.01, 0.016, 0.016]} />
              <meshBasicMaterial color="#f59e0b" />
            </mesh>
          </group>
        </group>
      </PartGroup>

      {/* 9. ANODIZED FINNED HEATSINK & 40x40mm COOLING FAN */}
      <PartGroup id="heatsink_fan" explodeRef={smoothExplodeRef}>
        <group position={[0.02, 0.96, 0.04]}>
          {/* Heatsink Base */}
          <mesh position={[0, -0.055, 0]} castShadow>
            <boxGeometry args={[0.68, 0.03, 0.56]} />
            <meshStandardMaterial color="#181c24" metalness={0.7} roughness={0.35} {...matProps('heatsink_fan')} />
          </mesh>
          {/* 8 Horizontal Cooling Fins */}
          {Array.from({ length: 8 }, (_, i) => (
            <mesh key={i} position={[0, -0.03 + i * 0.016, 0]} castShadow>
              <boxGeometry args={[0.68, 0.009, 0.56]} />
              <meshStandardMaterial color="#1f242e" metalness={0.72} roughness={0.32} {...matProps('heatsink_fan')} />
            </mesh>
          ))}
          {/* 40x40mm Square Fan Shroud */}
          <mesh position={[0, 0.135, 0]} castShadow>
            <boxGeometry args={[0.42, 0.085, 0.42]} />
            <meshStandardMaterial color="#13161b" roughness={0.65} metalness={0.15} {...matProps('heatsink_fan')} />
          </mesh>
          {/* Fan Circular Cutout Ring */}
          <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.175, 0.015, 10, 28]} />
            <meshStandardMaterial color="#272c36" roughness={0.5} />
          </mesh>
          {/* Spinning 7-Blade Fan Rotor */}
          <group ref={fanRotorRef} position={[0, 0.145, 0]}>
            <mesh>
              <cylinderGeometry args={[0.055, 0.055, 0.05, 16]} />
              <meshStandardMaterial color="#2d3340" roughness={0.5} />
            </mesh>
            {Array.from({ length: 7 }, (_, i) => (
              <group key={i} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
                <mesh position={[0.105, 0, 0]} rotation={[0.45, 0, 0]}>
                  <boxGeometry args={[0.11, 0.008, 0.042]} />
                  <meshStandardMaterial color="#3b4252" roughness={0.45} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </PartGroup>

      {/* 10. MIDDLE ACRYLIC DECK + SLAMTEC RPLIDAR A1 360° RADAR */}
      <PartGroup id="rplidar" explodeRef={smoothExplodeRef}>
        <group>
          {/* Black Acrylic Middle Support Plate */}
          <mesh position={[0, 1.195, -0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.024, 0.94]} />
            <meshStandardMaterial color="#161920" roughness={0.36} metalness={0.22} {...matProps('rplidar')} />
          </mesh>
          {/* 4 Black Nylon Standoffs supporting RPLIDAR tray */}
          {[
            [0.34, 0.25],
            [-0.34, 0.25],
            [0.34, -0.35],
            [-0.34, -0.35],
          ].map(([sx, sz], idx) => (
            <mesh key={idx} position={[sx, 1.29, sz]}>
              <cylinderGeometry args={[0.024, 0.024, 0.17, 8]} />
              <meshStandardMaterial color="#111318" roughness={0.6} />
            </mesh>
          ))}
          {/* RPLIDAR Mounting Base Plate */}
          <mesh position={[0, 1.385, -0.05]} castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.024, 0.88]} />
            <meshStandardMaterial color="#171a21" roughness={0.42} metalness={0.2} {...matProps('rplidar')} />
          </mesh>
          {/* Silver RF-500TB-12560 Drive Motor hanging under rear */}
          <mesh position={[0, 1.29, -0.38]} castShadow>
            <cylinderGeometry args={[0.145, 0.145, 0.18, 24]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.24} {...matProps('rplidar')} />
          </mesh>
          {/* Rear Motor Pulley */}
          <mesh ref={lidarPulleyRef} position={[0, 1.44, -0.38]} castShadow>
            <cylinderGeometry args={[0.072, 0.072, 0.036, 20]} />
            <meshStandardMaterial color="#1e222b" roughness={0.5} {...matProps('rplidar')} />
          </mesh>
          {/* Elastic Rubber Drive Belt */}
          <mesh geometry={beltGeometry}>
            <meshStandardMaterial color="#0e1014" roughness={0.88} {...matProps('rplidar')} />
          </mesh>

          {/* Rotating RPLIDAR A1 Optical Turret */}
          <group ref={lidarTurretRef} position={[0, 1.545, 0.02]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.37, 0.37, 0.21, 36]} />
              <meshStandardMaterial color="#191c23" roughness={0.52} metalness={0.18} {...matProps('rplidar')} />
            </mesh>
            {/* Top Cap with Embossed RPLIDAR Logo */}
            <mesh position={[0, 0.107, 0]} rotation={[-Math.PI / 2, 0, Math.PI]}>
              <circleGeometry args={[0.365, 36]} />
              <meshStandardMaterial
                map={textures.rplidarCap}
                roughness={0.48}
                metalness={0.18}
                {...matProps('rplidar')}
              />
            </mesh>
            {/* 3 Recessed Hex Cap Screws on Lidar Top */}
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
              <mesh key={i} position={[Math.cos(ang) * 0.24, 0.108, Math.sin(ang) * 0.24]}>
                <cylinderGeometry args={[0.018, 0.018, 0.008, 12]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
              </mesh>
            ))}
            {/* Dual Optical Laser Emitter / Receiver Windows on opposing sides */}
            {[1, -1].map((side, i) => (
              <group key={i} position={[side * 0.352, 0.005, 0]}>
                <mesh>
                  <boxGeometry args={[0.04, 0.095, 0.16]} />
                  <meshStandardMaterial color="#05070a" roughness={0.2} metalness={0.6} />
                </mesh>
                <mesh position={[side * 0.01, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.036, 0.036, 0.02, 16]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Subtle Active 360° Laser Sweep Plane in Drive / Autonomous / Code modes */}
          {showScanRing && (
            <mesh ref={scanBeamRef} position={[0, 1.545, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.39, 1.45, 48, 1, 0, Math.PI / 2.5]} />
              <meshBasicMaterial
                color="#22d3ee"
                transparent
                opacity={0.14}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Top Student Name Flag: Trần Nguyễn Minh Triết - Lớp 10A */}
          <group position={[-0.33, 1.395, -0.37]}>
            {/* Metal Mounting Collar */}
            <mesh position={[0, 0.025, 0]} castShadow>
              <cylinderGeometry args={[0.036, 0.042, 0.05, 16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.22} {...matProps('rplidar')} />
            </mesh>
            {/* Tall Flagpole Mast */}
            <mesh position={[0, 0.49, 0]} castShadow>
              <cylinderGeometry args={[0.015, 0.018, 0.96, 14]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.18} {...matProps('rplidar')} />
            </mesh>
            {/* Gold Finial Top Cap */}
            <mesh position={[0, 0.985, 0]} castShadow>
              <sphereGeometry args={[0.03, 16, 16]} />
              <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.22} {...matProps('rplidar')} />
            </mesh>
            {/* Double-Sided Waving Flag Banner */}
            <group ref={flagPivotRef} position={[0, 0.77, 0]}>
              {/* Thin Cloth Core */}
              <mesh position={[0.42, 0, 0]} castShadow>
                <boxGeometry args={[0.82, 0.41, 0.008]} />
                <meshStandardMaterial color="#0b1c36" roughness={0.6} metalness={0.08} {...matProps('rplidar')} />
              </mesh>
              {/* Front Printed Face (+Z) */}
              <mesh position={[0.42, 0, 0.005]}>
                <planeGeometry args={[0.82, 0.41]} />
                <meshStandardMaterial map={textures.studentFlag} roughness={0.55} metalness={0.05} {...matProps('rplidar')} />
              </mesh>
              {/* Back Printed Face (-Z, rotated 180° around Y so Vietnamese text reads left-to-right on both sides) */}
              <mesh position={[0.42, 0, -0.005]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.82, 0.41]} />
                <meshStandardMaterial map={textures.studentFlag} roughness={0.55} metalness={0.05} {...matProps('rplidar')} />
              </mesh>
            </group>
          </group>
        </group>
      </PartGroup>

      {/* 11. FRONT WIDE-ANGLE 160° CAMERA & GREEN L-BRACKET */}
      <PartGroup id="camera" explodeRef={smoothExplodeRef}>
        <group position={[0, 0.405, 0.88]}>
          {/* Green Anodized L-Bracket Base Foot */}
          <mesh position={[0, 0, -0.05]} castShadow>
            <boxGeometry args={[0.25, 0.022, 0.16]} />
            <meshStandardMaterial map={textures.greenMetal} color="#36a664" metalness={0.52} roughness={0.38} {...matProps('camera')} />
          </mesh>
          {/* Vertical Arm */}
          <mesh position={[0, 0.165, 0.02]} rotation={[-0.1, 0, 0]} castShadow>
            <boxGeometry args={[0.21, 0.34, 0.024]} />
            <meshStandardMaterial map={textures.greenMetal} color="#36a664" metalness={0.52} roughness={0.38} {...matProps('camera')} />
          </mesh>
          {/* Side Tilt Pivot Ears & Screws */}
          {[-0.125, 0.125].map((ex, i) => (
            <mesh key={i} position={[ex, 0.28, 0.04]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, 0.025, 16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
          {/* Green Camera PCB */}
          <mesh position={[0, 0.28, 0.06]} castShadow>
            <boxGeometry args={[0.24, 0.2, 0.022]} />
            <meshStandardMaterial color="#1d7a46" roughness={0.45} metalness={0.25} {...matProps('camera')} />
          </mesh>
          {/* M12 Wide-Angle Fisheye Lens Barrel */}
          <mesh position={[0, 0.275, 0.125]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.078, 0.088, 0.11, 24]} />
            <meshStandardMaterial color="#14171c" roughness={0.42} metalness={0.35} {...matProps('camera')} />
          </mesh>
          {/* Optical Glass Lens */}
          <mesh position={[0, 0.275, 0.18]}>
            <sphereGeometry args={[0.056, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
            <meshPhysicalMaterial
              color="#0b1b33"
              roughness={0.05}
              metalness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          </mesh>
        </group>
      </PartGroup>

      {/* 12. WHITE FFC RIBBON CABLE (AWM 20706) */}
      <PartGroup id="ribbon_cable" explodeRef={smoothExplodeRef}>
        <mesh geometry={ribbonGeometry} castShadow>
          <meshStandardMaterial
            map={textures.ribbon}
            roughness={0.55}
            metalness={0.05}
            side={THREE.DoubleSide}
            {...matProps('ribbon_cable')}
          />
        </mesh>
      </PartGroup>

      {/* 13. DUAL BAND WI-FI ANTENNAS & GOLD SMA MOUNTS */}
      <PartGroup id="antennas" explodeRef={smoothExplodeRef}>
        {[0.54, -0.54].map((ax, idx) => (
          <group key={idx} position={[ax, 0.39, -0.78]}>
            {/* Brass SMA Bulkhead Hex Nut */}
            <mesh position={[0, 0.025, 0]} castShadow>
              <cylinderGeometry args={[0.042, 0.042, 0.045, 6]} />
              <meshStandardMaterial color="#d4a64a" metalness={0.92} roughness={0.2} {...matProps('antennas')} />
            </mesh>
            {/* Knurled Antenna Hinge Base */}
            <mesh position={[0, 0.11, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.042, 0.12, 16]} />
              <meshStandardMaterial color="#1b1f26" roughness={0.55} metalness={0.15} {...matProps('antennas')} />
            </mesh>
            {/* Long Tapered Matte Black Antenna Mast */}
            <mesh position={[0, 0.68, 0]} castShadow>
              <cylinderGeometry args={[0.021, 0.038, 1.05, 16]} />
              <meshStandardMaterial color="#16191f" roughness={0.52} metalness={0.1} {...matProps('antennas')} />
            </mesh>
            {/* Rounded Antenna Tip */}
            <mesh position={[0, 1.21, 0]}>
              <sphereGeometry args={[0.021, 12, 12]} />
              <meshStandardMaterial color="#16191f" roughness={0.5} />
            </mesh>
          </group>
        ))}
        {/* Coaxial U.FL black cables routing under chassis to Jetson */}
        <mesh geometry={coaxCables.left}>
          <meshStandardMaterial color="#111318" roughness={0.7} {...matProps('antennas')} />
        </mesh>
        <mesh geometry={coaxCables.right}>
          <meshStandardMaterial color="#111318" roughness={0.7} {...matProps('antennas')} />
        </mesh>
      </PartGroup>

      {/* 14. BRASS M3 STANDOFFS, SCREWS & WIRING HARNESSES */}
      <PartGroup id="wiring_standoffs" explodeRef={smoothExplodeRef}>
        {/* 4 Lower Brass Hex Standoffs (Chassis -> Waveshare HAT) */}
        {standoffCoords.map(([sx, sz], i) => (
          <mesh key={`low-${i}`} position={[sx, 0.515, sz]} castShadow>
            <cylinderGeometry args={[0.026, 0.026, 0.24, 6]} />
            <meshStandardMaterial color="#c99c43" metalness={0.9} roughness={0.24} {...matProps('wiring_standoffs')} />
          </mesh>
        ))}
        {/* 4 Middle Brass Hex Standoffs (Waveshare HAT -> Middle Acrylic Plate) */}
        {standoffCoords.map(([sx, sz], i) => (
          <mesh key={`mid-${i}`} position={[sx, 0.92, sz]} castShadow>
            <cylinderGeometry args={[0.026, 0.026, 0.54, 6]} />
            <meshStandardMaterial color="#c99c43" metalness={0.9} roughness={0.24} {...matProps('wiring_standoffs')} />
          </mesh>
        ))}
        {/* Power & LiDAR Wiring Harnesses */}
        <mesh geometry={harnessGeometries.powerWireRed}>
          <meshStandardMaterial color="#dc2626" roughness={0.6} {...matProps('wiring_standoffs')} />
        </mesh>
        <mesh geometry={harnessGeometries.powerWireYellow}>
          <meshStandardMaterial color="#eab308" roughness={0.6} {...matProps('wiring_standoffs')} />
        </mesh>
        <mesh geometry={harnessGeometries.lidarPowerCable}>
          <meshStandardMaterial color="#181b21" roughness={0.7} {...matProps('wiring_standoffs')} />
        </mesh>
      </PartGroup>
    </group>
  );
};
