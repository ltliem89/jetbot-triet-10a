import React, { useState } from 'react';
import {
  Box,
  Flag,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Route,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { useJetbotStore } from '../store/useJetbotStore';
import { AutonomousStatus } from '../types/jetbot';
import { RplidarWidget } from './RplidarWidget';

const STATUS_LABELS: Record<AutonomousStatus, { text: string; color: string }> = {
  idle: { text: 'Đang quan sát', color: 'text-slate-300' },
  observing: { text: 'Tạm dừng / Quan sát', color: 'text-amber-300' },
  planning: { text: 'Đang tìm đường A*', color: 'text-cyan-300' },
  moving: { text: 'Đang di chuyển', color: 'text-emerald-300' },
  obstacle: { text: 'Phát hiện vật cản', color: 'text-rose-400' },
  completed: { text: 'Hoàn thành lộ trình', color: 'text-emerald-400' },
};

export const AutonomousHUD: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const autoStatus = useJetbotStore((s) => s.autoStatus);
  const autoRunning = useJetbotStore((s) => s.autoRunning);
  const arenaTool = useJetbotStore((s) => s.arenaTool);
  const laneFollowing = useJetbotStore((s) => s.laneFollowing);
  const obstacleAvoidance = useJetbotStore((s) => s.obstacleAvoidance);
  const plannedPath = useJetbotStore((s) => s.plannedPath);
  const slamCoverage = useJetbotStore((s) => s.slamCoverage);
  const detectedObjects = useJetbotStore((s) => s.detectedObjects);
  const robotPose = useJetbotStore((s) => s.robotPose);

  const setArenaTool = useJetbotStore((s) => s.setArenaTool);
  const setLaneFollowing = useJetbotStore((s) => s.setLaneFollowing);
  const setObstacleAvoidance = useJetbotStore((s) => s.setObstacleAvoidance);
  const startAutonomous = useJetbotStore((s) => s.startAutonomous);
  const pauseAutonomous = useJetbotStore((s) => s.pauseAutonomous);
  const stopAutonomous = useJetbotStore((s) => s.stopAutonomous);
  const resetObstacles = useJetbotStore((s) => s.resetObstacles);

  const [pipTab, setPipTab] = useState<'camera' | 'radar'>('camera');

  if (mode !== 'autonomous') return null;

  const statusMeta = STATUS_LABELS[autoStatus];

  return (
    <>
      {/* Left Control Panel */}
      <div className="fixed left-3 top-16 z-20 w-[min(300px,calc(100vw-24px))] rounded-xl border border-slate-700/80 bg-[#0b111b]/94 p-3.5 shadow-2xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-white">AUTONOMOUS MODE</span>
          <span className={`text-xs font-semibold ${statusMeta.color}`}>{statusMeta.text}</span>
        </div>

        {/* Transport Controls */}
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={autoRunning ? pauseAutonomous : startAutonomous}
            className={`flex items-center justify-center gap-1 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              autoRunning
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                : 'bg-cyan-500 text-slate-950 border-cyan-300 hover:bg-cyan-400'
            }`}
          >
            {autoRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{autoRunning ? 'Pause' : 'Start'}</span>
          </button>

          <button
            type="button"
            onClick={stopAutonomous}
            className="flex items-center justify-center gap-1 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:text-white cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
            <span>Stop</span>
          </button>

          <button
            type="button"
            onClick={resetObstacles}
            title="Khôi phục vật cản mặc định"
            className="flex items-center justify-center gap-1 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Arena Click Tools */}
        <div>
          <div className="text-[11px] text-slate-400 mb-1.5">
            Nhấp chuột vào sàn 3D để thao tác:
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'target' as const, label: 'Đặt đích', icon: <Flag className="w-3.5 h-3.5" /> },
              { id: 'start' as const, label: 'Xuất phát', icon: <MapPin className="w-3.5 h-3.5" /> },
              { id: 'obstacle' as const, label: 'Vật cản', icon: <Box className="w-3.5 h-3.5" /> },
            ].map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => setArenaTool(tool.id)}
                className={`flex flex-col items-center gap-1 py-1.5 px-1 text-[11px] font-medium rounded-lg border cursor-pointer ${
                  arenaTool === tool.id
                    ? 'bg-cyan-500/15 text-cyan-200 border-cyan-400/50'
                    : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {tool.icon}
                <span>{tool.label}</span>
              </button>
            ))}
          </div>
          {arenaTool === 'obstacle' && (
            <p className="mt-1 text-[10px] text-slate-400">
              Nhấp sàn để thêm vật cản · Nhấp vào vật cản để xóa
            </p>
          )}
        </div>

        {/* Algorithm Switches */}
        <div className="space-y-1.5 border-t border-slate-800 pt-2.5">
          <button
            type="button"
            onClick={() => setLaneFollowing(!laneFollowing)}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer ${
              laneFollowing
                ? 'bg-amber-500/15 text-amber-200 border-amber-400/40'
                : 'bg-slate-900/70 text-slate-300 border-slate-800'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Route className="w-3.5 h-3.5" />
              <span>Chế độ bám đường (Oval)</span>
            </span>
            <span className="font-mono-tech text-[11px]">{laneFollowing ? 'BẬT' : 'TẮT'}</span>
          </button>

          <button
            type="button"
            onClick={() => setObstacleAvoidance(!obstacleAvoidance)}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg border cursor-pointer ${
              obstacleAvoidance
                ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/40'
                : 'bg-slate-900/70 text-slate-300 border-slate-800'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Tránh vật cản tự động</span>
            </span>
            <span className="font-mono-tech text-[11px]">{obstacleAvoidance ? 'BẬT' : 'TẮT'}</span>
          </button>
        </div>

        {/* Path & SLAM Metrics */}
        <div className="border-t border-slate-800 pt-2 text-[11px] space-y-1">
          <div className="flex justify-between text-slate-300">
            <span>Thuật toán:</span>
            <span className="font-mono-tech text-cyan-300">
              {laneFollowing ? 'Bám làn mô phỏng' : `A* 2D (${plannedPath.length} điểm)`}
            </span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Độ phủ bản đồ SLAM:</span>
            <span className="font-mono-tech text-emerald-300 tabular-nums">
              {Math.round(slamCoverage)}%
            </span>
          </div>
          <p className="text-[10px] text-slate-400 leading-snug pt-1">
            Lưu ý: Đây là mô phỏng thuật toán tìm đường A* & cảm biến hình học, không chạy mô hình AI thị giác huấn luyện thực.
          </p>
        </div>
      </div>

      {/* Top-Right Dual HUD: Simulated Forward Camera + RPLIDAR 360 Scope */}
      <div className="fixed right-3 top-16 z-20 w-[min(310px,calc(100vw-24px))] rounded-xl border border-slate-700/80 bg-[#0b111b]/94 p-3 shadow-2xl">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800 mb-2.5">
          <button
            type="button"
            onClick={() => setPipTab('camera')}
            className={`py-1 text-[11px] font-medium rounded cursor-pointer ${
              pipTab === 'camera' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-white'
            }`}
          >
            Camera giả lập
          </button>
          <button
            type="button"
            onClick={() => setPipTab('radar')}
            className={`py-1 text-[11px] font-medium rounded cursor-pointer ${
              pipTab === 'radar' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-white'
            }`}
          >
            RPLIDAR 360°
          </button>
        </div>

        {pipTab === 'camera' ? (
          <div>
            {/* Simulated 160° Camera Preview Window */}
            <div className="relative w-full h-40 rounded-lg overflow-hidden border border-slate-700 bg-gradient-to-b from-[#0b1322] via-[#111c2e] to-[#0a1019]">
              {/* Horizon & Perspective Grid Lines */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-cyan-500/30" />
              <div
                className="absolute inset-x-0 bottom-0 top-1/2 opacity-30"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(34,211,238,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.2) 1px, transparent 1px)',
                  backgroundSize: '26px 20px',
                }}
              />

              {/* Bounding Boxes from Real 3D Obstacles in Camera FOV */}
              {detectedObjects.map((obj) => (
                <div
                  key={obj.id}
                  style={{
                    left: `${obj.bbox.x * 100}%`,
                    top: `${obj.bbox.y * 100}%`,
                    width: `${obj.bbox.w * 100}%`,
                    height: `${obj.bbox.h * 100}%`,
                  }}
                  className={`absolute border-2 rounded-sm ${
                    obj.distance < 1.5 ? 'border-rose-400 bg-rose-500/15' : 'border-cyan-400 bg-cyan-500/10'
                  }`}
                >
                  <span className="absolute -top-4 left-0 px-1 text-[9px] font-mono-tech bg-slate-950/90 text-cyan-200 whitespace-nowrap">
                    {obj.label} {obj.distance}m
                  </span>
                </div>
              ))}

              {detectedObjects.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-[11px] text-slate-400">
                  Vùng nhìn phía trước thông thoáng
                </div>
              )}

              <div className="absolute bottom-1.5 left-2 right-2 flex justify-between text-[10px] font-mono-tech text-slate-300">
                <span>CSI FOV ~130° (Giả lập)</span>
                <span>v={robotPose.linearSpeed.toFixed(1)} m/s</span>
              </div>
            </div>
          </div>
        ) : (
          <RplidarWidget size={172} />
        )}
      </div>
    </>
  );
};
