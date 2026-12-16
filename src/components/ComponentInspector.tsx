import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Crosshair, EyeOff, Info, X } from 'lucide-react';
import { COMPONENT_LIST, JETBOT_COMPONENTS } from '../data/componentsData';
import { useJetbotStore } from '../store/useJetbotStore';

export const ComponentInspector: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const selectedId = useJetbotStore((s) => s.selectedComponentId);
  const isolatedMode = useJetbotStore((s) => s.isolatedMode);
  const selectComponent = useJetbotStore((s) => s.selectComponent);
  const toggleIsolatedMode = useJetbotStore((s) => s.toggleIsolatedMode);
  const triggerFocusSelected = useJetbotStore((s) => s.triggerFocusSelected);

  const [tab, setTab] = useState<'overview' | 'principle' | 'specs'>('overview');

  if (!selectedId || (mode !== 'explore' && mode !== 'explode' && mode !== 'specs')) {
    return null;
  }

  const info = JETBOT_COMPONENTS[selectedId];
  const currentIdx = COMPONENT_LIST.findIndex((c) => c.id === selectedId);
  const prevComp = COMPONENT_LIST[(currentIdx - 1 + COMPONENT_LIST.length) % COMPONENT_LIST.length];
  const nextComp = COMPONENT_LIST[(currentIdx + 1) % COMPONENT_LIST.length];

  return (
    <aside className="fixed right-3 top-28 bottom-24 z-20 w-[min(390px,calc(100vw-24px))] flex flex-col rounded-xl border border-slate-700/80 bg-[#0c1320]/96 shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/60">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-medium text-cyan-400">
              {info.category} · {currentIdx + 1}/{COMPONENT_LIST.length}
            </div>
            <h2 className="mt-0.5 font-display text-base font-bold text-white leading-snug">
              {info.vietnameseName}
            </h2>
            <p className="text-xs text-slate-400">{info.englishName}</p>
          </div>
          <button
            type="button"
            onClick={() => selectComponent(null, false)}
            aria-label="Đóng bảng thông tin"
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action row */}
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={triggerFocusSelected}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>Tập trung góc nhìn</span>
          </button>

          <button
            type="button"
            onClick={toggleIsolatedMode}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
              isolatedMode
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>{isolatedMode ? 'Đang cô lập' : 'Cô lập'}</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-3 grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-900/90 border border-slate-800">
          {[
            { id: 'overview', label: 'Chức năng & AI' },
            { id: 'principle', label: 'Nguyên lý' },
            { id: 'specs', label: 'Thông số' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-slate-800 text-cyan-300 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto lab-scroll p-4 space-y-4 text-sm">
        {info.isSimulatedNote && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 p-2.5 text-xs text-amber-200">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <span>{info.isSimulatedNote}</span>
          </div>
        )}

        {tab === 'overview' && (
          <>
            <div>
              <h3 className="text-xs font-semibold text-slate-400 mb-1">Mô tả chức năng</h3>
              <p className="text-xs leading-relaxed text-slate-200">{info.functionDesc}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-cyan-400 mb-1">Vai trò trong Robot AI</h3>
              <p className="text-xs leading-relaxed text-slate-200">{info.aiRole}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-400 mb-1">Vị trí trong hệ thống</h3>
              <p className="text-xs leading-relaxed text-slate-300">{info.systemPosition}</p>
            </div>
          </>
        )}

        {tab === 'principle' && (
          <>
            <div>
              <h3 className="text-xs font-semibold text-slate-400 mb-1">Nguyên lý hoạt động</h3>
              <p className="text-xs leading-relaxed text-slate-200">{info.workingPrinciple}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-cyan-400 mb-1.5">Quan hệ với các linh kiện khác</h3>
              <ul className="space-y-1.5">
                {info.relations.map((rel, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-200">
                    <span className="text-cyan-400 font-bold">·</span>
                    <span>{rel}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {tab === 'specs' && (
          <>
            <div>
              <h3 className="text-xs font-semibold text-slate-400 mb-2">Thông số kỹ thuật</h3>
              <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/50">
                {info.specs.map((sp, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                    <span className="text-slate-400">{sp.label}</span>
                    <span className="font-mono-tech text-slate-100 text-right">{sp.value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-emerald-400 mb-1.5">Ví dụ ứng dụng thực tế</h3>
              <ul className="space-y-1.5">
                {info.realWorldApps.map((app, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-200">
                    <span className="text-emerald-400 font-bold">·</span>
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>

      {/* Footer Prev/Next Navigation */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-slate-800 bg-slate-950/70">
        <button
          type="button"
          onClick={() => selectComponent(prevComp.id, true)}
          className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white rounded border border-slate-800 bg-slate-900 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="truncate max-w-[120px]">{prevComp.shortLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => selectComponent(nextComp.id, true)}
          className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white rounded border border-slate-800 bg-slate-900 cursor-pointer"
        >
          <span className="truncate max-w-[120px]">{nextComp.shortLabel}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
