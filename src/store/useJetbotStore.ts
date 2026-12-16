import { create } from 'zustand';
import { DEFAULT_ARENA_OBSTACLES } from '../data/componentsData';
import {
  AppMode,
  ArenaObstacle,
  ArenaTool,
  AutonomousStatus,
  CameraPreset,
  ComponentId,
  ConsoleLogEntry,
  DetectedObject,
  DriveCameraMode,
  LidarRay,
  Point2D,
  RobotPose,
} from '../types/jetbot';
import { computeAStarPath } from '../utils/pathfinding';
import { labAudio } from '../utils/audioEngine';

export interface ActiveInputs {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  boost: boolean;
  brake: boolean;
}

export interface ScriptCommand {
  id: number;
  line: number;
  type: 'forward' | 'backward' | 'turn_left' | 'turn_right' | 'set_motors' | 'stop' | 'sleep';
  speed?: number;
  leftSpeed?: number;
  rightSpeed?: number;
  degrees?: number;
  durationSec?: number;
}

const DEFAULT_PYTHON_CODE = `# Code mẫu: Điều khiển JetBot tự động di chuyển & tránh vật cản
# Nhấn "Chạy code" (hoặc Ctrl + Enter) để robot tự chạy ngoài sân 3D

print("Khoi dong che do tu dong di chuyen JetBot...")
step = 0
while step < 16:
    front = lidar.front()
    left = lidar.left()
    right = lidar.right()
    print("Buoc " + str(step + 1) + " | Truoc:" + str(front) + "m Trai:" + str(left) + "m Phai:" + str(right) + "m")

    if front < 1.45:
        robot.stop()
        if left > right:
            print("Vat can phia truoc -> Tu dong re trai!")
            robot.turn_left(65)
        else:
            print("Vat can phia truoc -> Tu dong re phai!")
            robot.turn_right(65)
    else:
        robot.forward(0.75)
        time.sleep(0.7)

    step = step + 1

robot.stop()
print("Hoan thanh hanh trinh tu dong di chuyen!")`;

interface JetbotStore {
  mode: AppMode;
  setMode: (mode: AppMode) => void;

  // Component inspection
  selectedComponentId: ComponentId | null;
  hoveredComponentId: ComponentId | null;
  isolatedMode: boolean;
  selectComponent: (id: ComponentId | null, focus?: boolean) => void;
  setHoveredComponent: (id: ComponentId | null) => void;
  toggleIsolatedMode: () => void;

  // Exploded view
  explodeProgress: number; // 0..1
  isAutoExploding: boolean;
  autoExplodeDirection: 1 | -1;
  setExplodeProgress: (val: number) => void;
  setIsAutoExploding: (val: boolean) => void;
  stepAutoExplode: (delta: number) => void;
  resetExplode: () => void;

  // Visual flags
  xRayMode: boolean;
  chassisTransparent: boolean;
  showLabels: boolean;
  autoRotate: boolean;
  soundEnabled: boolean;
  toggleXRay: () => void;
  toggleChassisTransparent: () => void;
  toggleLabels: () => void;
  toggleAutoRotate: () => void;
  toggleSound: () => void;

  // Camera controls
  cameraPreset: CameraPreset;
  cameraPresetNonce: number;
  focusNonce: number;
  setCameraPreset: (preset: CameraPreset) => void;
  triggerFocusSelected: () => void;

  // Drive Simulator
  robotPose: RobotPose;
  driveSpeedLimit: number;
  turnSensitivity: number;
  driveCameraMode: DriveCameraMode;
  activeInputs: ActiveInputs;
  setRobotPose: (pose: Partial<RobotPose>) => void;
  resetRobotPose: (x?: number, z?: number, heading?: number) => void;
  setDriveSpeedLimit: (val: number) => void;
  setTurnSensitivity: (val: number) => void;
  setDriveCameraMode: (mode: DriveCameraMode) => void;
  setInputKey: (key: keyof ActiveInputs, active: boolean) => void;
  clearInputs: () => void;

  // Autonomous SLAM & A*
  autoStatus: AutonomousStatus;
  arenaTool: ArenaTool;
  startPoint: Point2D;
  targetPoint: Point2D;
  obstacles: ArenaObstacle[];
  plannedPath: Point2D[];
  laneFollowing: boolean;
  obstacleAvoidance: boolean;
  autoRunning: boolean;
  lidarRays: LidarRay[];
  slamCoverage: number;
  detectedObjects: DetectedObject[];
  setArenaTool: (tool: ArenaTool) => void;
  setStartPoint: (pt: Point2D) => void;
  setTargetPoint: (pt: Point2D) => void;
  addObstacleAt: (x: number, z: number) => void;
  removeObstacleById: (id: string) => void;
  resetObstacles: () => void;
  recomputePath: (fromPose?: boolean) => void;
  setLaneFollowing: (val: boolean) => void;
  setObstacleAvoidance: (val: boolean) => void;
  setAutoStatus: (status: AutonomousStatus) => void;
  startAutonomous: () => void;
  pauseAutonomous: () => void;
  stopAutonomous: () => void;
  updateSensorTelemetry: (rays: LidarRay[], detections: DetectedObject[], coverageDelta?: number) => void;

  // Code Lab
  codeText: string;
  isCodeRunning: boolean;
  activeCodeLine: number | null;
  consoleLogs: ConsoleLogEntry[];
  activeScriptCmd: ScriptCommand | null;
  setCodeText: (code: string) => void;
  setIsCodeRunning: (running: boolean) => void;
  setActiveCodeLine: (line: number | null) => void;
  setActiveScriptCmd: (cmd: ScriptCommand | null) => void;
  addConsoleLog: (type: ConsoleLogEntry['type'], text: string) => void;
  clearConsoleLogs: () => void;

  // UI Overlays & Modals
  showReferenceGallery: boolean;
  setShowReferenceGallery: (show: boolean) => void;
  dockCollapsed: boolean;
  setDockCollapsed: (collapsed: boolean) => void;
}

const initialStart: Point2D = { x: 0, z: -6.5 };
const initialTarget: Point2D = { x: 3.5, z: 6.5 };

export const useJetbotStore = create<JetbotStore>((set, get) => ({
  mode: 'explore',
  setMode: (mode) => {
    labAudio.playClick(580);
    const prev = get().mode;
    set({
      mode,
      isAutoExploding: false,
      isolatedMode: mode === 'explore' || mode === 'explode' ? get().isolatedMode : false,
    });
    if (mode === 'explode' && get().explodeProgress === 0 && prev !== 'explode') {
      set({ explodeProgress: 0.55 });
    }
    if (mode === 'explore' && prev === 'explode') {
      set({ explodeProgress: 0 });
    }
    if (mode === 'drive' || mode === 'autonomous' || mode === 'code') {
      set({ explodeProgress: 0, xRayMode: false, chassisTransparent: false });
    }
    if (mode === 'autonomous') {
      get().recomputePath(true);
    }
  },

  selectedComponentId: null,
  hoveredComponentId: null,
  isolatedMode: false,
  selectComponent: (id, focus = true) => {
    if (id !== get().selectedComponentId) {
      labAudio.playClick(id ? 720 : 480);
    }
    set((s) => ({
      selectedComponentId: id,
      isolatedMode: id ? s.isolatedMode : false,
      focusNonce: id && focus ? s.focusNonce + 1 : s.focusNonce,
    }));
  },
  setHoveredComponent: (id) => set({ hoveredComponentId: id }),
  toggleIsolatedMode: () => {
    labAudio.playClick(640);
    set((s) => ({ isolatedMode: !s.isolatedMode }));
  },

  explodeProgress: 0,
  isAutoExploding: false,
  autoExplodeDirection: 1,
  setExplodeProgress: (val) =>
    set({ explodeProgress: Math.max(0, Math.min(1, val)) }),
  setIsAutoExploding: (val) => {
    labAudio.playClick(620);
    set({ isAutoExploding: val });
  },
  stepAutoExplode: (delta) => {
    const { isAutoExploding, explodeProgress, autoExplodeDirection } = get();
    if (!isAutoExploding) return;
    let next = explodeProgress + autoExplodeDirection * delta * 0.34;
    let dir = autoExplodeDirection;
    if (next >= 1) {
      next = 1;
      dir = -1;
    } else if (next <= 0) {
      next = 0;
      dir = 1;
    }
    set({ explodeProgress: next, autoExplodeDirection: dir });
  },
  resetExplode: () => {
    labAudio.playClick(500);
    set({ explodeProgress: 0, isAutoExploding: false, autoExplodeDirection: 1 });
  },

  xRayMode: false,
  chassisTransparent: false,
  showLabels: false,
  autoRotate: false,
  soundEnabled: false,
  toggleXRay: () => {
    labAudio.playClick(660);
    set((s) => ({ xRayMode: !s.xRayMode }));
  },
  toggleChassisTransparent: () => {
    labAudio.playClick(660);
    set((s) => ({ chassisTransparent: !s.chassisTransparent }));
  },
  toggleLabels: () => {
    labAudio.playClick(640);
    set((s) => ({ showLabels: !s.showLabels }));
  },
  toggleAutoRotate: () => {
    labAudio.playClick(600);
    set((s) => ({ autoRotate: !s.autoRotate }));
  },
  toggleSound: () => {
    const next = !get().soundEnabled;
    labAudio.setEnabled(next);
    if (next) labAudio.playClick(760);
    set({ soundEnabled: next });
  },

  cameraPreset: 'iso',
  cameraPresetNonce: 0,
  focusNonce: 0,
  setCameraPreset: (preset) => {
    labAudio.playClick(560);
    set((s) => ({
      cameraPreset: preset,
      cameraPresetNonce: s.cameraPresetNonce + 1,
    }));
  },
  triggerFocusSelected: () => {
    labAudio.playClick(700);
    set((s) => ({ focusNonce: s.focusNonce + 1 }));
  },

  robotPose: {
    x: 0,
    z: -6.5,
    heading: 0,
    linearSpeed: 0,
    angularSpeed: 0,
    leftRpm: 0,
    rightRpm: 0,
    leftWheelAngle: 0,
    rightWheelAngle: 0,
    isColliding: false,
    batteryVoltage: 12.4,
  },
  driveSpeedLimit: 2.2,
  turnSensitivity: 1.0,
  driveCameraMode: 'chase',
  activeInputs: {
    forward: false,
    backward: false,
    left: false,
    right: false,
    boost: false,
    brake: false,
  },
  setRobotPose: (pose) =>
    set((s) => ({ robotPose: { ...s.robotPose, ...pose } })),
  resetRobotPose: (x = 0, z = -6.5, heading = 0) => {
    labAudio.playClick(520);
    set((s) => ({
      robotPose: {
        ...s.robotPose,
        x,
        z,
        heading,
        linearSpeed: 0,
        angularSpeed: 0,
        leftRpm: 0,
        rightRpm: 0,
        isColliding: false,
      },
    }));
  },
  setDriveSpeedLimit: (val) => set({ driveSpeedLimit: val }),
  setTurnSensitivity: (val) => set({ turnSensitivity: val }),
  setDriveCameraMode: (driveCameraMode) => {
    labAudio.playClick(590);
    set({ driveCameraMode });
  },
  setInputKey: (key, active) =>
    set((s) => {
      if (s.activeInputs[key] === active) return s;
      return { activeInputs: { ...s.activeInputs, [key]: active } };
    }),
  clearInputs: () =>
    set({
      activeInputs: {
        forward: false,
        backward: false,
        left: false,
        right: false,
        boost: false,
        brake: false,
      },
    }),

  autoStatus: 'idle',
  arenaTool: 'target',
  startPoint: initialStart,
  targetPoint: initialTarget,
  obstacles: DEFAULT_ARENA_OBSTACLES,
  plannedPath: computeAStarPath(initialStart, initialTarget, DEFAULT_ARENA_OBSTACLES),
  laneFollowing: false,
  obstacleAvoidance: true,
  autoRunning: false,
  lidarRays: [],
  slamCoverage: 14,
  detectedObjects: [],
  setArenaTool: (arenaTool) => {
    labAudio.playClick(600);
    set({ arenaTool });
  },
  setStartPoint: (startPoint) => {
    set((s) => ({
      startPoint,
      robotPose: { ...s.robotPose, x: startPoint.x, z: startPoint.z, linearSpeed: 0, angularSpeed: 0 },
    }));
    get().recomputePath(false);
  },
  setTargetPoint: (targetPoint) => {
    labAudio.playClick(740);
    set({ targetPoint });
    get().recomputePath(true);
  },
  addObstacleAt: (x, z) => {
    labAudio.playClick(520);
    const id = `obs-user-${Date.now()}`;
    const kinds: Array<'crate' | 'cone' | 'barrier'> = ['crate', 'cone', 'barrier'];
    const kind = kinds[get().obstacles.length % 3];
    const newObs: ArenaObstacle = {
      id,
      x: Number(x.toFixed(2)),
      z: Number(z.toFixed(2)),
      width: kind === 'barrier' ? 1.8 : kind === 'cone' ? 0.85 : 1.2,
      depth: kind === 'barrier' ? 0.65 : kind === 'cone' ? 0.85 : 1.2,
      height: kind === 'barrier' ? 0.85 : 0.95,
      kind,
      label: `Vật cản ${get().obstacles.length + 1}`,
    };
    set((s) => ({ obstacles: [...s.obstacles, newObs] }));
    get().recomputePath(true);
  },
  removeObstacleById: (id) => {
    labAudio.playClick(460);
    set((s) => ({ obstacles: s.obstacles.filter((o) => o.id !== id) }));
    get().recomputePath(true);
  },
  resetObstacles: () => {
    labAudio.playClick(520);
    set({ obstacles: DEFAULT_ARENA_OBSTACLES });
    get().recomputePath(true);
  },
  recomputePath: (fromPose = true) => {
    const { robotPose, startPoint, targetPoint, obstacles, laneFollowing } = get();
    if (laneFollowing) return;
    const origin = fromPose ? { x: robotPose.x, z: robotPose.z } : startPoint;
    const path = computeAStarPath(origin, targetPoint, obstacles);
    set({ plannedPath: path });
  },
  setLaneFollowing: (laneFollowing) => {
    labAudio.playClick(620);
    set({ laneFollowing });
    if (!laneFollowing) get().recomputePath(true);
  },
  setObstacleAvoidance: (obstacleAvoidance) => {
    labAudio.playClick(620);
    set({ obstacleAvoidance });
  },
  setAutoStatus: (autoStatus) => set({ autoStatus }),
  startAutonomous: () => {
    labAudio.playClick(760);
    get().recomputePath(true);
    set({ autoRunning: true, autoStatus: 'planning' });
  },
  pauseAutonomous: () => {
    labAudio.playClick(520);
    set({ autoRunning: false, autoStatus: 'observing' });
  },
  stopAutonomous: () => {
    labAudio.playClick(440);
    const { startPoint } = get();
    set((s) => ({
      autoRunning: false,
      autoStatus: 'idle',
      robotPose: {
        ...s.robotPose,
        x: startPoint.x,
        z: startPoint.z,
        heading: 0,
        linearSpeed: 0,
        angularSpeed: 0,
        leftRpm: 0,
        rightRpm: 0,
      },
    }));
    get().recomputePath(false);
  },
  updateSensorTelemetry: (lidarRays, detectedObjects, coverageDelta = 0) =>
    set((s) => ({
      lidarRays,
      detectedObjects,
      slamCoverage: Math.min(100, s.slamCoverage + coverageDelta),
    })),

  codeText: DEFAULT_PYTHON_CODE,
  isCodeRunning: false,
  activeCodeLine: null,
  consoleLogs: [
    {
      id: 'init-1',
      time: '00:00',
      type: 'info',
      text: 'Sẵn sàng thực thi lệnh Python mô phỏng trên JetBot 3D.',
    },
  ],
  activeScriptCmd: null,
  setCodeText: (codeText) => set({ codeText }),
  setIsCodeRunning: (isCodeRunning) => set({ isCodeRunning }),
  setActiveCodeLine: (activeCodeLine) => set({ activeCodeLine }),
  setActiveScriptCmd: (activeScriptCmd) => set({ activeScriptCmd }),
  addConsoleLog: (type, text) =>
    set((s) => {
      const now = new Date();
      const time = `${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      return {
        consoleLogs: [...s.consoleLogs.slice(-60), { id: `${Date.now()}-${Math.random()}`, time, type, text }],
      };
    }),
  clearConsoleLogs: () => set({ consoleLogs: [] }),

  showReferenceGallery: false,
  setShowReferenceGallery: (showReferenceGallery) => {
    labAudio.playClick(600);
    set({ showReferenceGallery });
  },
  dockCollapsed: false,
  setDockCollapsed: (dockCollapsed) => set({ dockCollapsed }),
}));
