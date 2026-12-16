import React from 'react';
import {
  Camera,
  Code2,
  Compass,
  Cpu,
  Eye,
  Gamepad2,
  Layers,
  Navigation,
  RotateCcw,
  RotateCw,
  Tag,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useJetbotStore } from '../store/useJetbotStore';
import { AppMode, CameraPreset } from '../types/jetbot';

const MODE_TABS: Array<{ id: AppMode; label: string; icon: React.ReactNode }> = [
  { id: 'explore', label: 'Khám phá cấu tạo', icon: <Compass className="w-4 h-4" /> },
  { id: 'explode', label: 'Tháo rời linh kiện', icon: <Layers className="w-4 h-4" /> },
  { id: 'drive', label: 'Điều khiển robot', icon: <Gamepad2 className="w-4 h-4" /> },
  { id: 'autonomous', label: 'Mô phỏng tự hành', icon: <Navigation className="w-4 h-4" /> },
  { id: 'code', label: 'Nhập code Python', icon: <Code2 className="w-4 h-4" /> },
  { id: 'specs', label: 'Sơ đồ kỹ thuật', icon: <Cpu className="w-4 h-4" /> },
];

const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'iso', label: 'Chuẩn 3/4' },
  { id: 'front', label: 'Trước' },
  { id: 'rear', label: 'Sau' },
  { id: 'side', label: 'Cạnh cổng' },
  { id: 'top', label: 'Trên' },
  { id: 'bottom', label: 'Gầm xe' },
];

export const TopNavbar: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const setMode = useJetbotStore((s) => s.setMode);
  const xRayMode = useJetbotStore((s) => s.xRayMode);
  const chassisTransparent = useJetbotStore((s) => s.chassisTransparent);
  const showLabels = useJetbotStore((s) => s.showLabels);
  const autoRotate = useJetbotStore((s) => s.autoRotate);
  const soundEnabled = useJetbotStore((s) => s.soundEnabled);
  const cameraPreset = useJetbotStore((s) => s.cameraPreset);

  const toggleXRay = useJetbotStore((s) => s.toggleXRay);
  const toggleChassisTransparent = useJetbotStore((s) => s.toggleChassisTransparent);
  const toggleLabels = useJetbotStore((s) => s.toggleLabels);
  const toggleAutoRotate = useJetbotStore((s) => s.toggleAutoRotate);
  const toggleSound = useJetbotStore((s) => s.toggleSound);
  const setCameraPreset = useJetbotStore((s) => s.setCameraPreset);
  const setShowReferenceGallery = useJetbotStore((s) => s.setShowReferenceGallery);

  const isInspectMode = mode === 'explore' || mode === 'explode' || mode === 'specs';

  return (
    <header className="relative z-30 border-b border-slate-800/90 bg-[#0b111b]/95 text-slate-100">
      {/* Row 1: Brand + 6 Primary Modes + Reference Gallery CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-6">
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-300">
            <Cpu className="w-4 h-4" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
            JETBOT AI LAB
          </span>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto lab-scroll py-0.5">
          {MODE_TABS.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/50'
                    : 'bg-transparent text-slate-300 border-transparent hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowReferenceGallery(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Ảnh thực tế</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? 'Tắt âm thanh mô phỏng' : 'Bật âm thanh mô phỏng'}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              soundEnabled
                ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Row 2: Inspection Tools & Camera Presets (shown when exploring/exploding) */}
      {isInspectMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 border-t border-slate-800/70 bg-slate-950/60 lg:px-6">
          <div className="flex items-center gap-1.5 overflow-x-auto lab-scroll">
            <button
              type="button"
              onClick={toggleXRay}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                xRayMode
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>X-Ray</span>
            </button>

            <button
              type="button"
              onClick={toggleChassisTransparent}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chassisTransparent
                  ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60'
                  : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              Trong suốt khung
            </button>

            <button
              type="button"
              onClick={toggleLabels}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showLabels
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Nhãn 3D</span>
            </button>

            <button
              type="button"
              onClick={toggleAutoRotate}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoRotate
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                  : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Tự xoay</span>
            </button>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto lab-scroll">
            <span className="text-[11px] text-slate-400 mr-1 whitespace-nowrap">Góc nhìn:</span>
            {CAMERA_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setCameraPreset(p.id)}
                className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  cameraPreset === p.id
                    ? 'bg-slate-800 text-cyan-300 border-cyan-500/40'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800/80 hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCameraPreset('iso')}
              title="Đặt lại góc nhìn chuẩn"
              className="p-1 ml-1 rounded border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
