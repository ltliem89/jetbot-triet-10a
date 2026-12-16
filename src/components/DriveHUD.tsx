import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  OctagonAlert,
  RotateCcw,
} from 'lucide-react';
import { useJetbotStore } from '../store/useJetbotStore';
import { DriveCameraMode } from '../types/jetbot';
import { RplidarWidget } from './RplidarWidget';

const CAM_MODES: Array<{ id: DriveCameraMode; label: string }> = [
  { id: 'chase', label: 'Bám đuôi' },
  { id: 'free', label: 'Tự do' },
  { id: 'topdown', label: 'Từ trên cao' },
  { id: 'fpv', label: 'Góc nhìn Robot' },
];

export const DriveHUD: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const pose = useJetbotStore((s) => s.robotPose);
  const driveSpeedLimit = useJetbotStore((s) => s.driveSpeedLimit);
  const turnSensitivity = useJetbotStore((s) => s.turnSensitivity);
  const driveCameraMode = useJetbotStore((s) => s.driveCameraMode);
  const activeInputs = useJetbotStore((s) => s.activeInputs);

  const setInputKey = useJetbotStore((s) => s.setInputKey);
  const clearInputs = useJetbotStore((s) => s.clearInputs);
  const resetRobotPose = useJetbotStore((s) => s.resetRobotPose);
  const setDriveSpeedLimit = useJetbotStore((s) => s.setDriveSpeedLimit);
  const setTurnSensitivity = useJetbotStore((s) => s.setTurnSensitivity);
  const setDriveCameraMode = useJetbotStore((s) => s.setDriveCameraMode);

  if (mode !== 'drive') return null;

  const headingDeg = Math.round(((pose.heading * 180) / Math.PI + 360) % 360);

  const holdButtonProps = (key: 'forward' | 'backward' | 'left' | 'right') => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      setInputKey(key, true);
    },
    onPointerUp: () => setInputKey(key, false),
    onPointerLeave: () => setInputKey(key, false),
    onPointerCancel: () => setInputKey(key, false),
  });

  return (
    <>
      {/* Top-Left Telemetry & Live RPLIDAR Scope */}
      <div className="fixed left-3 top-16 z-20 w-60 rounded-xl border border-slate-700/80 bg-[#0b111b]/92 p-3 shadow-2xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-white">DRIVE SIMULATOR</span>
          <span className="text-[11px] font-mono-tech text-slate-400">
            {pose.isColliding ? (
              <span className="text-rose-400 font-semibold">VA CHẠM</span>
            ) : (
              'Sẵn sàng'
            )}
          </span>
        </div>

        <RplidarWidget size={150} />

        <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px] border-t border-slate-800 pt-2">
          <div className="bg-slate-900/70 rounded px-2 py-1">
            <div className="text-slate-400">Tốc độ</div>
            <div className="font-mono-tech font-semibold text-cyan-300 tabular-nums">
              {pose.linearSpeed.toFixed(2)} m/s
            </div>
          </div>
          <div className="bg-slate-900/70 rounded px-2 py-1">
            <div className="text-slate-400">Góc hướng</div>
            <div className="font-mono-tech font-semibold text-slate-100 tabular-nums">
              {headingDeg}°
            </div>
          </div>
          <div className="bg-slate-900/70 rounded px-2 py-1">
            <div className="text-slate-400">Bánh Trái / Phải</div>
            <div className="font-mono-tech font-semibold text-emerald-300 tabular-nums">
              {pose.leftRpm} / {pose.rightRpm}
            </div>
          </div>
          <div className="bg-slate-900/70 rounded px-2 py-1">
            <div className="text-slate-400">Pin (mô phỏng)</div>
            <div className="font-mono-tech font-semibold text-amber-300 tabular-nums">
              {pose.batteryVoltage.toFixed(2)} V
            </div>
          </div>
        </div>
        <div className="mt-1.5 text-[10px] font-mono-tech text-slate-400 flex justify-between">
          <span>Tọa độ: ({pose.x.toFixed(1)}, {pose.z.toFixed(1)}) m</span>
          <span>R: Đặt lại</span>
        </div>
      </div>

      {/* Camera & Tuning Strip (top-right on mobile, bottom-center on desktop) */}
      <div className="fixed right-3 top-16 md:top-auto md:bottom-4 md:right-auto md:left-1/2 md:-translate-x-1/2 z-20 flex flex-col md:flex-row items-end md:items-center gap-2 md:gap-4 rounded-xl border border-slate-700/80 bg-[#0b111b]/92 px-3 py-2 md:px-4 md:py-2.5 shadow-2xl max-w-[calc(100vw-24px)]">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Camera className="w-3.5 h-3.5 text-cyan-400 hidden sm:block" />
          {CAM_MODES.map((cm) => (
            <button
              key={cm.id}
              type="button"
              onClick={() => setDriveCameraMode(cm.id)}
              className={`px-2 py-1 text-[11px] md:text-xs font-medium rounded-md border cursor-pointer whitespace-nowrap ${
                driveCameraMode === cm.id
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              {cm.label}
            </button>
          ))}
        </div>

        <div className="hidden md:block h-6 w-px bg-slate-800" />

        <label className="flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap">
          <span>Tốc độ</span>
          <input
            type="range"
            min={0.8}
            max={3.5}
            step={0.1}
            value={driveSpeedLimit}
            onChange={(e) => setDriveSpeedLimit(Number(e.target.value))}
            className="lab-slider w-20"
          />
          <span className="font-mono-tech text-cyan-300 w-9 tabular-nums">{driveSpeedLimit.toFixed(1)}</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap">
          <span>Độ nhạy rẽ</span>
          <input
            type="range"
            min={0.5}
            max={1.8}
            step={0.1}
            value={turnSensitivity}
            onChange={(e) => setTurnSensitivity(Number(e.target.value))}
            className="lab-slider w-20"
          />
          <span className="font-mono-tech text-cyan-300 w-8 tabular-nums">{turnSensitivity.toFixed(1)}</span>
        </label>
      </div>

      {/* Bottom-Right On-Screen D-Pad & Emergency Stop */}
      <div className="fixed right-4 bottom-4 z-20 rounded-xl border border-slate-700/80 bg-[#0b111b]/92 p-3 shadow-2xl select-none">
        <div className="grid grid-cols-3 gap-1.5 w-36">
          <button
            type="button"
            onClick={() => resetRobotPose(0, -6.5, 0)}
            title="Đặt lại vị trí (R)"
            className="flex items-center justify-center h-10 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            {...holdButtonProps('forward')}
            aria-label="Tiến"
            className={`flex items-center justify-center h-10 rounded-lg border cursor-pointer ${
              activeInputs.forward
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-cyan-500/50'
            }`}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              clearInputs();
              setInputKey('brake', true);
              setTimeout(() => setInputKey('brake', false), 220);
            }}
            title="Dừng khẩn cấp (Space)"
            className="flex items-center justify-center h-10 rounded-lg border border-rose-500/50 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
          >
            <OctagonAlert className="w-4 h-4" />
          </button>

          <button
            type="button"
            {...holdButtonProps('left')}
            aria-label="Quay trái"
            className={`flex items-center justify-center h-10 rounded-lg border cursor-pointer ${
              activeInputs.left
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-cyan-500/50'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            {...holdButtonProps('backward')}
            aria-label="Lùi"
            className={`flex items-center justify-center h-10 rounded-lg border cursor-pointer ${
              activeInputs.backward
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-cyan-500/50'
            }`}
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            {...holdButtonProps('right')}
            aria-label="Quay phải"
            className={`flex items-center justify-center h-10 rounded-lg border cursor-pointer ${
              activeInputs.right
                ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-cyan-500/50'
            }`}
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-2 text-[10px] text-center text-slate-400">
          Phím: W/A/S/D · Space: Phanh · Shift: Tăng tốc
        </div>
      </div>
    </>
  );
};
