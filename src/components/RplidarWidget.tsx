import React, { useEffect, useRef } from 'react';
import { useJetbotStore } from '../store/useJetbotStore';

export const RplidarWidget: React.FC<{ size?: number }> = ({ size = 168 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lidarRays = useJetbotStore((s) => s.lidarRays);

  let minDist = 8.0;
  let minAngle = 0;
  for (const r of lidarRays) {
    if (r.hit && r.distance < minDist) {
      minDist = r.distance;
      minAngle = r.angleDeg;
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = w * 0.44;

    ctx.clearRect(0, 0, w, h);

    // Background disc
    ctx.fillStyle = '#070b12';
    ctx.beginPath();
    ctx.arc(cx, cy, maxR + 4, 0, Math.PI * 2);
    ctx.fill();

    // Concentric 2m, 4m, 6m, 8m rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1].forEach((f) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * f, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - maxR, cy);
    ctx.lineTo(cx + maxR, cy);
    ctx.moveTo(cx, cy - maxR);
    ctx.lineTo(cx, cy + maxR);
    ctx.stroke();

    // Draw Lidar rays & hit dots (0 deg = UP / robot forward)
    if (lidarRays.length > 0) {
      for (const ray of lidarRays) {
        const rad = ((ray.angleDeg - 90) * Math.PI) / 180;
        const r = Math.min(1, ray.distance / 8.0) * maxR;
        const px = cx + Math.cos(rad) * r;
        const py = cy - Math.sin(rad) * r;

        ctx.strokeStyle = ray.distance < 1.2 ? 'rgba(244, 63, 94, 0.35)' : 'rgba(34, 211, 238, 0.16)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.stroke();

        if (ray.hit) {
          ctx.fillStyle = ray.distance < 1.2 ? '#fb7185' : '#22d3ee';
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Center robot triangle facing up
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx - 4.5, cy + 4);
    ctx.lineTo(cx + 4.5, cy + 4);
    ctx.closePath();
    ctx.fill();
  }, [lidarRays]);

  return (
    <div className="flex flex-col items-center">
      <canvas ref={canvasRef} width={size} height={size} className="rounded-full border border-cyan-500/30" />
      <div className="mt-1.5 flex items-center justify-between w-full text-[11px] font-mono-tech text-slate-300 tabular-nums">
        <span>RPLIDAR 360°</span>
        <span className={minDist < 1.1 ? 'text-rose-400 font-semibold' : 'text-cyan-300'}>
          Min {minDist.toFixed(2)}m @ {Math.round(minAngle)}°
        </span>
      </div>
    </div>
  );
};
