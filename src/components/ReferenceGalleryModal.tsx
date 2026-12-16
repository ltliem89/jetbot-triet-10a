import React, { useState } from 'react';
import { Camera, Crosshair, X } from 'lucide-react';
import { JETBOT_COMPONENTS, REFERENCE_PHOTOS } from '../data/componentsData';
import { useJetbotStore } from '../store/useJetbotStore';
import { ComponentId } from '../types/jetbot';

export const ReferenceGalleryModal: React.FC = () => {
  const show = useJetbotStore((s) => s.showReferenceGallery);
  const setShow = useJetbotStore((s) => s.setShowReferenceGallery);
  const selectComponent = useJetbotStore((s) => s.selectComponent);
  const setMode = useJetbotStore((s) => s.setMode);
  const mode = useJetbotStore((s) => s.mode);

  const [activeIdx, setActiveIdx] = useState(0);

  if (!show) return null;

  const photo = REFERENCE_PHOTOS[activeIdx] || REFERENCE_PHOTOS[0];

  const handleInspectFromPhoto = (id: ComponentId) => {
    setShow(false);
    if (mode !== 'explore' && mode !== 'explode') {
      setMode('explore');
    }
    selectComponent(id, true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700 bg-[#0b111b] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <Camera className="w-4 h-4 text-emerald-400" />
            <div>
              <h2 className="font-display text-sm font-bold text-white">
                Đối chiếu ảnh chụp robot thực tế ({REFERENCE_PHOTOS.length} góc nhìn)
              </h2>
              <p className="text-[11px] text-slate-400">
                Chọn linh kiện gắn thẻ bên dưới ảnh để chuyển ngay sang góc nhìn 3D tương ứng
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShow(false)}
            aria-label="Đóng thư viện ảnh"
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Viewer + Thumbnails */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lab-scroll">
          {/* Active Photo */}
          <div className="lg:col-span-7 bg-[#06090f] flex items-center justify-center p-4 border-b lg:border-b-0 lg:border-r border-slate-800">
            <img
              src={photo.url}
              alt={photo.title}
              referrerPolicy="no-referrer"
              className="max-h-[58vh] w-auto rounded-lg object-contain border border-slate-800"
            />
          </div>

          {/* Info & Component Jump Links */}
          <div className="lg:col-span-5 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="text-xs font-medium text-emerald-400">{photo.angle}</div>
              <h3 className="font-display text-base font-bold text-white">{photo.title}</h3>
              <p className="text-xs leading-relaxed text-slate-300">{photo.description}</p>

              <div className="pt-2 border-t border-slate-800">
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  Linh kiện nổi bật trong ảnh (nhấp để phóng to 3D):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {photo.highlightedComponents.map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => handleInspectFromPhoto(cid)}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
                    >
                      <Crosshair className="w-3 h-3" />
                      <span>{JETBOT_COMPONENTS[cid].shortLabel}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="pt-3 border-t border-slate-800">
              <div className="text-[11px] text-slate-400 mb-2">Chọn góc chụp thực tế:</div>
              <div className="grid grid-cols-4 gap-2">
                {REFERENCE_PHOTOS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`relative rounded-lg overflow-hidden border aspect-square cursor-pointer transition-opacity ${
                      activeIdx === idx
                        ? 'border-cyan-400 ring-2 ring-cyan-500/30 opacity-100'
                        : 'border-slate-800 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.angle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
