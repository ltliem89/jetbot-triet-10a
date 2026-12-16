import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Code2, Layers, RotateCcw, Sparkles } from 'lucide-react';
import { AutonomousHUD } from './components/AutonomousHUD';
import { CodeLabPanel } from './components/CodeLabPanel';
import { ComponentInspector } from './components/ComponentInspector';
import { DriveHUD } from './components/DriveHUD';
import { ExplodedDock } from './components/ExplodedDock';
import { ReferenceGalleryModal } from './components/ReferenceGalleryModal';
import { SystemSpecsView } from './components/SystemSpecsView';
import { TopNavbar } from './components/TopNavbar';
import { JETBOT_COMPONENTS } from './data/componentsData';
import { useJetbotStore } from './store/useJetbotStore';
import { LabScene } from './three/LabScene';

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D LabScene Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center w-full h-full bg-[#090d14] p-6 text-center">
          <div className="max-w-md rounded-xl border border-rose-500/40 bg-slate-900/90 p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-white">
              Không thể khởi tạo không gian 3D WebGL
            </h2>
            <p className="text-xs text-slate-300">
              {this.state.message || 'Trình duyệt hoặc GPU hiện không hỗ trợ WebGL.'}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Thử lại</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const mode = useJetbotStore((s) => s.mode);
  const selectedId = useJetbotStore((s) => s.selectedComponentId);
  const setMode = useJetbotStore((s) => s.setMode);

  const showExplorePrompt = mode === 'explore' && selectedId === null;

  return (
    <div className="relative flex flex-col w-screen h-screen overflow-hidden bg-[#090d14] text-slate-100">
      <TopNavbar />

      <main className="relative flex-1 min-h-0 w-full">
        <SceneErrorBoundary>
          <LabScene />
        </SceneErrorBoundary>

        {/* Subtle Onboarding Hint when no component is selected in Explore mode */}
        {showExplorePrompt && (
          <div className="pointer-events-none fixed top-28 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-3 rounded-xl border border-slate-700/80 bg-[#0c1320]/90 px-4 py-2 text-xs text-slate-200 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>
              Nhấp chuột trực tiếp vào bất kỳ bộ phận nào trên robot để xem chức năng & thông số, hoặc
            </span>
            <button
              type="button"
              onClick={() => setMode('explode')}
              className="pointer-events-auto flex items-center gap-1 font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Tháo rời linh kiện</span>
            </button>
            <span className="text-slate-600">|</span>
            <button
              type="button"
              onClick={() => setMode('code')}
              className="pointer-events-auto flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Ô nhập code tự động</span>
            </button>
          </div>
        )}

        {/* Active Inspector / Mode HUDs */}
        <ComponentInspector />
        <ExplodedDock />
        <DriveHUD />
        <AutonomousHUD />
        <CodeLabPanel />
        <SystemSpecsView />
      </main>

      {/* Modals */}
      <ReferenceGalleryModal />

      {/* Quiet Bottom-Left Status Readout in Explore/Explode */}
      {(mode === 'explore' || mode === 'explode') && selectedId && (
        <div className="pointer-events-none fixed left-4 bottom-4 z-10 hidden lg:block rounded-lg border border-slate-800 bg-[#0b111b]/90 px-3 py-1.5 text-[11px] text-slate-300">
          Đang chọn: <span className="font-semibold text-cyan-300">{JETBOT_COMPONENTS[selectedId].shortLabel}</span>
        </div>
      )}
    </div>
  );
}
