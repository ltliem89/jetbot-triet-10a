import React from 'react';
import { ArrowRight, Camera, Cpu, Disc, Gauge, Navigation, Radar, Sliders } from 'lucide-react';
import { COMPONENT_LIST } from '../data/componentsData';
import { useJetbotStore } from '../store/useJetbotStore';
import { ComponentId } from '../types/jetbot';

const PIPELINE_STAGES: Array<{
  title: string;
  sub: string;
  compId: ComponentId;
  icon: React.ReactNode;
}> = [
  {
    title: 'Camera IMX219 & RPLIDAR',
    sub: 'Thu ảnh 160° + quét laser 360°',
    compId: 'camera',
    icon: <Camera className="w-5 h-5 text-cyan-300" />,
  },
  {
    title: 'NVIDIA Jetson Nano',
    sub: 'Xử lý ảnh CSI & điểm LiDAR',
    compId: 'jetson_nano',
    icon: <Cpu className="w-5 h-5 text-emerald-300" />,
  },
  {
    title: 'Thuật toán A* / Mô phỏng AI',
    sub: 'Tìm đường & tính góc lái',
    compId: 'rplidar',
    icon: <Navigation className="w-5 h-5 text-cyan-300" />,
  },
  {
    title: 'Bo mạch Waveshare HAT',
    sub: 'Giải mã I2C → xung PWM',
    compId: 'expansion_board',
    icon: <Sliders className="w-5 h-5 text-amber-300" />,
  },
  {
    title: 'Động cơ DC giảm tốc',
    sub: 'Chuyển đổi điện năng → mô-men',
    compId: 'motor_left',
    icon: <Gauge className="w-5 h-5 text-slate-200" />,
  },
  {
    title: 'Hai bánh xe chủ động',
    sub: 'Di chuyển vi sai trên mặt sàn',
    compId: 'wheel_left',
    icon: <Disc className="w-5 h-5 text-sky-400" />,
  },
];

export const SystemSpecsView: React.FC = () => {
  const mode = useJetbotStore((s) => s.mode);
  const robotPose = useJetbotStore((s) => s.robotPose);
  const lidarRays = useJetbotStore((s) => s.lidarRays);
  const laneFollowing = useJetbotStore((s) => s.laneFollowing);
  const autoRunning = useJetbotStore((s) => s.autoRunning);
  const selectComponent = useJetbotStore((s) => s.selectComponent);
  const setMode = useJetbotStore((s) => s.setMode);

  if (mode !== 'specs') return null;

  let minObstacleDist = 8.0;
  for (const r of lidarRays) {
    if (r.hit && r.distance < minObstacleDist) minObstacleDist = r.distance;
  }

  return (
    <div className="fixed inset-x-0 top-24 bottom-0 z-20 overflow-y-auto lab-scroll bg-[#090d14]/94 px-4 py-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Pipeline Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="font-display text-xl font-bold text-white">
              Kiến trúc hệ thống & Luồng dữ liệu NVIDIA JetBot
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Nhấp vào bất kỳ khối chức năng hoặc linh kiện nào bên dưới để xem chi tiết trên mô hình 3D.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMode('explore')}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 cursor-pointer"
          >
            Quay lại mô hình 3D
          </button>
        </div>

        {/* 6-Stage Data Flow Diagram */}
        <section>
          <h2 className="text-xs font-semibold text-cyan-400 mb-3">
            Sơ đồ khối luồng dữ liệu (Dataflow Pipeline)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            {PIPELINE_STAGES.map((stage, idx) => (
              <div key={stage.title} className="relative flex items-stretch">
                <button
                  type="button"
                  onClick={() => {
                    setMode('explore');
                    selectComponent(stage.compId, true);
                  }}
                  className="w-full text-left rounded-xl border border-slate-800 bg-[#0d1421] p-3.5 hover:border-cyan-500/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-tech text-[11px] text-slate-400">0{idx + 1}</span>
                    {stage.icon}
                  </div>
                  <div className="text-xs font-semibold text-white leading-snug">{stage.title}</div>
                  <div className="mt-1 text-[11px] text-slate-400 leading-snug">{stage.sub}</div>
                </button>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <ArrowRight className="hidden lg:block w-4 h-4 text-cyan-500/50 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Live Simulated Telemetry Summary */}
        <section className="rounded-xl border border-slate-800 bg-[#0d1421] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Radar className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-semibold text-white">
                Thông số trạng thái hệ thống (Giá trị mô phỏng)
              </h2>
            </div>
            <span className="text-[11px] text-amber-300">
              Toàn bộ số liệu bên dưới được tính toán từ môi trường mô phỏng 3D
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs">
            <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-slate-400">Camera giả lập</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-emerald-300">Sẵn sàng (130°)</div>
            </div>
            <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-slate-400">RPM Trái / Phải</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-cyan-300 tabular-nums">
                {robotPose.leftRpm} / {robotPose.rightRpm}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-slate-400">Góc hướng Robot</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-slate-100 tabular-nums">
                {Math.round(((robotPose.heading * 180) / Math.PI + 360) % 360)}°
              </div>
            </div>
            <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-slate-400">Khoảng cách vật cản</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-slate-100 tabular-nums">
                {lidarRays.length > 0 ? `${minObstacleDist.toFixed(2)} m` : 'Chưa quét'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-slate-400">Bám làn đường</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-slate-100">
                {laneFollowing ? 'Đang bật' : 'Tắt'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-2.5">
              <div className="text-[11px] text-slate-400">Chế độ điều khiển</div>
              <div className="mt-0.5 font-mono-tech font-semibold text-cyan-300">
                {autoRunning ? 'Tự hành A*' : 'Thủ công'}
              </div>
            </div>
          </div>
        </section>

        {/* Full 16 Component Directory */}
        <section>
          <h2 className="text-xs font-semibold text-slate-300 mb-3">
            Danh mục toàn bộ 16 linh kiện đã dựng hình 3D
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pb-6">
            {COMPONENT_LIST.map((comp) => (
              <button
                key={comp.id}
                type="button"
                onClick={() => {
                  setMode('explore');
                  selectComponent(comp.id, true);
                }}
                className="text-left rounded-xl border border-slate-800 bg-[#0d1421] p-3.5 hover:border-cyan-500/50 transition-colors cursor-pointer"
              >
                <div className="text-[11px] text-cyan-400 font-medium">{comp.category}</div>
                <div className="mt-0.5 text-sm font-semibold text-white">{comp.vietnameseName}</div>
                <div className="text-[11px] text-slate-400">{comp.englishName}</div>
                <p className="mt-2 text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {comp.functionDesc}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
