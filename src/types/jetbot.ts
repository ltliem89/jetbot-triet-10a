export type AppMode =
  | 'explore'
  | 'explode'
  | 'drive'
  | 'autonomous'
  | 'code'
  | 'specs';

export type CameraPreset =
  | 'iso'
  | 'front'
  | 'rear'
  | 'top'
  | 'side'
  | 'bottom';

export type DriveCameraMode = 'chase' | 'free' | 'topdown' | 'fpv';

export type AutonomousStatus =
  | 'idle'
  | 'observing'
  | 'planning'
  | 'moving'
  | 'obstacle'
  | 'completed';

export type ArenaTool = 'target' | 'start' | 'obstacle';

export type ComponentId =
  | 'chassis'
  | 'wheel_left'
  | 'wheel_right'
  | 'motor_left'
  | 'motor_right'
  | 'casters'
  | 'battery'
  | 'expansion_board'
  | 'jetson_nano'
  | 'ports'
  | 'heatsink_fan'
  | 'rplidar'
  | 'camera'
  | 'ribbon_cable'
  | 'antennas'
  | 'wiring_standoffs';

export interface ComponentSpecItem {
  label: string;
  value: string;
}

export interface JetbotComponentInfo {
  id: ComponentId;
  vietnameseName: string;
  englishName: string;
  category: 'Cơ khí & Khung' | 'Truyền động & Nguồn' | 'Điện toán & Điều khiển' | 'Cảm biến & Kết nối';
  shortLabel: string;
  functionDesc: string;
  workingPrinciple: string;
  aiRole: string;
  systemPosition: string;
  relations: string[];
  realWorldApps: string[];
  specs: ComponentSpecItem[];
  isSimulatedNote?: string;
  explodeVector: [number, number, number];
  explodeRange: [number, number]; // [start, end] within 0..1 slider
  anchorLocal: [number, number, number]; // local anchor point for label & focus
  focusOffset: [number, number, number]; // relative camera offset when focusing
}

export interface ArenaObstacle {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  kind: 'crate' | 'cone' | 'barrier';
  label: string;
}

export interface Point2D {
  x: number;
  z: number;
}

export interface RobotPose {
  x: number;
  z: number;
  heading: number; // radians, 0 = +Z (front of robot)
  linearSpeed: number; // m/s
  angularSpeed: number; // rad/s
  leftRpm: number;
  rightRpm: number;
  leftWheelAngle: number;
  rightWheelAngle: number;
  isColliding: boolean;
  batteryVoltage: number;
}

export interface DetectedObject {
  id: string;
  label: string;
  confidence: number;
  distance: number;
  bearingDeg: number;
  bbox: { x: number; y: number; w: number; h: number }; // normalized 0..1 in camera preview
}

export interface LidarRay {
  angleDeg: number;
  distance: number;
  hit: boolean;
}

export interface ReferencePhoto {
  id: string;
  title: string;
  angle: string;
  url: string;
  description: string;
  highlightedComponents: ComponentId[];
}

export interface ConsoleLogEntry {
  id: string;
  time: string;
  type: 'info' | 'output' | 'warn' | 'error' | 'success';
  text: string;
}
