import React from 'react';
import { ChevronDown, ChevronUp, Layers, Pause, Play, RotateCcw } from 'lucide-react';
import { useJetbotStore } from '../store/useJetbotStore';

const MILESTONES = [
  { pct: 0, label: 'Lắp ráp' },
  { pct: 25, label: 'Ngoại vi' },
  { pct: 50, label: 'Cụm điện tử' },
  { pct: 75, label: 'Linh kiện chính' },
  { pct: 100, label: 'Tách toàn bộ' },
];

export const ExplodedDock: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const explodeProgress = useJetbotStore((s) => s.explodeProgress);
  const isAutoExploding = useJetbotStore((s) => s.isAutoExploding);
  const dockCollapsed = useJetbotStore((s) => s.dockCollapsed);

  const setExplodeProgress = useJetbotStore((s) => s.setExplodeProgress);
  const setIsAutoExploding = useJetbotStore((s) => s.setIsAutoExploding);
  const resetExplode = useJetbotStore((s) => s.resetExplode);
  const setDockCollapsed = useJetbotStore((s) => s.setDockCollapsed);

  if (mode !== 'explore' && mode !== 'explode') return null;

  const pct = Math.round(explodeProgress * 100);

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 w-[min(860px,94vw)] -translate-x-1/2 flex flex-col items-center">
      <button
        type="button"
        onClick={() => setDockCollapsed(!dockCollapsed)}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg border border-slate-700/80 bg-[#0d1421]/95 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
      >
        {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>{dockCollapsed ? `Mở thanh tách linh kiện (${pct}%)` : 'Thu gọn thanh điều khiển'}</span>
      </button>

      {!dockCollapsed && (
        <div className="pointer-events-auto w-full rounded-xl border border-slate-700/80 bg-[#0c1320]/95 p-3.5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold text-slate-100">
                Tháo rời linh kiện (Exploded View)
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="font-mono-tech text-xs font-bold text-cyan-300 tabular-nums">
                {pct}%
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsAutoExploding(false);
                  setExplodeProgress(0);
                }}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-500/50 cursor-pointer whitespace-nowrap"
              >
                Lắp ráp
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAutoExploding(false);
                  setExplodeProgress(1);
                }}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-500/50 cursor-pointer whitespace-nowrap"
              >
                Tách toàn bộ
              </button>
              <button
                type="button"
                onClick={() => setIsAutoExploding(!isAutoExploding)}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer whitespace-nowrap ${
                  isAutoExploding
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                    : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-cyan-500/50'
                }`}
              >
                {isAutoExploding ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isAutoExploding ? 'Tạm dừng' : 'Diễn hoạt'}</span>
              </button>
              <button
                type="button"
                onClick={resetExplode}
                title="Đặt lại 0%"
                className="p-1.5 rounded-md border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={pct}
            onChange={(e) => {
              setIsAutoExploding(false);
              setExplodeProgress(Number(e.target.value) / 100);
            }}
            aria-label="Thanh kéo tháo rời linh kiện"
            className="lab-slider w-full"
          />

          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {MILESTONES.map((m) => {
              const isNear = Math.abs(pct - m.pct) <= 4;
              return (
                <button
                  key={m.pct}
                  type="button"
                  onClick={() => {
                    setIsAutoExploding(false);
                    setExplodeProgress(m.pct / 100);
                  }}
                  className={`px-2 py-1 text-[11px] rounded border text-center transition-colors cursor-pointer truncate ${
                    isNear
                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40 font-semibold'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span className="font-mono-tech">{m.pct}%</span> · {m.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
