import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createGreenAnodizedTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#2d8a56';
  ctx.fillRect(0, 0, 512, 512);

  // Anodized fine metallic bead-blasted texture
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const alpha = 0.04 + Math.random() * 0.07;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(8,35,18,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Subtle directional brushed streaks
  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 512; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  return finalizeColorTexture(canvas, 2, 2);
}

export function createTireTreadTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 256);
  ctx.fillStyle = '#17191d';
  ctx.fillRect(0, 0, 512, 256);

  // Off-road tread block pattern matching reference photos
  const cols = 16;
  const stepX = 512 / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * stepX;
    ctx.fillStyle = '#272b33';
    ctx.fillRect(x + 4, 14, stepX - 10, 62);
    ctx.fillRect(x + 12, 92, stepX - 10, 72);
    ctx.fillRect(x + 4, 180, stepX - 10, 62);

    ctx.fillStyle = '#0d0f12';
    ctx.fillRect(x, 0, 4, 256);
  }
  return finalizeColorTexture(canvas, 3, 1);
}

export function createRplidarCapTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#16181d';
  ctx.fillRect(0, 0, 512, 512);

  // Matte plastic grain
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Concentric groove ring
  ctx.strokeStyle = '#0c0d10';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 256, 125, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#2a2e37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(256, 256, 128, 0, Math.PI * 2);
  ctx.stroke();

  // Embossed RPLIDAR text
  ctx.save();
  ctx.translate(256, 256);
  ctx.fillStyle = '#383d48';
  ctx.font = 'bold 42px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RPLIDAR', 0, 1);
  ctx.fillStyle = '#0e1014';
  ctx.fillText('RPLIDAR', 0, -1);
  ctx.restore();

  return finalizeColorTexture(canvas, 1, 1);
}

export function createRibbonCableTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 512);
  ctx.fillStyle = '#e8edf2';
  ctx.fillRect(0, 0, 256, 512);

  // Subtle vertical conductor ribs
  for (let i = 0; i < 15; i++) {
    const x = 14 + i * 15.5;
    ctx.fillStyle = 'rgba(180, 192, 206, 0.45)';
    ctx.fillRect(x, 0, 4, 512);
  }

  // Printed AWM 20706 technical markings like the front photo
  ctx.save();
  ctx.fillStyle = '#3f4754';
  ctx.font = 'bold 15px monospace';
  for (let y = 32; y < 500; y += 72) {
    ctx.save();
    ctx.translate(128, y);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('AWM 20706 105C 60V VW-1', -110, 0);
    ctx.restore();
  }
  ctx.restore();

  // Blue stiffener tabs at both ends
  ctx.fillStyle = '#1d6ce0';
  ctx.fillRect(0, 0, 256, 26);
  ctx.fillRect(0, 486, 256, 26);

  return finalizeColorTexture(canvas, 1, 1);
}

export function createPcbTexture(label: 'waveshare' | 'jetson'): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = label === 'waveshare' ? '#171a20' : '#12161c';
  ctx.fillRect(0, 0, 512, 512);

  // Copper trace grid lines
  ctx.strokeStyle = label === 'waveshare' ? 'rgba(34, 197, 94, 0.14)' : 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 2;
  for (let i = 24; i < 500; i += 24) {
    ctx.beginPath();
    ctx.moveTo(20, i);
    ctx.lineTo(492, i);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i, 20);
    ctx.lineTo(i, 492);
    ctx.stroke();
  }

  // Gold solder pads around edges
  ctx.fillStyle = '#d4a64a';
  for (let i = 36; i < 480; i += 28) {
    ctx.beginPath();
    ctx.arc(i, 26, 4, 0, Math.PI * 2);
    ctx.arc(i, 486, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // White silkscreen text
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 20px monospace';
  if (label === 'waveshare') {
    ctx.fillText('Waveshare JetBot HAT', 28, 465);
    ctx.font = '15px monospace';
    ctx.fillText('BOOT  RESET   A1 PWR   12.6V', 28, 435);
    ctx.fillText('I2C MOTOR & INA219 POWER', 28, 60);
  } else {
    ctx.fillText('NVIDIA JETSON NANO', 28, 465);
    ctx.font = '15px monospace';
    ctx.fillText('J41 40-PIN GPIO   MIPI CSI-2', 28, 56);
  }

  return finalizeColorTexture(canvas, 1, 1);
}

export function createOledTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 96);
  ctx.fillStyle = '#030812';
  ctx.fillRect(0, 0, 256, 96);

  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 248, 88);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('JETBOT AI  12.4V', 16, 30);
  ctx.fillStyle = '#67e8f9';
  ctx.font = '15px monospace';
  ctx.fillText('WLAN: 192.168.1.42', 16, 56);
  ctx.fillText('RPLIDAR: 6.0Hz OK', 16, 78);

  return finalizeColorTexture(canvas, 1, 1);
}

export function createArenaFloorTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 1024);
  ctx.fillStyle = '#0d131d';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle 1m metric grid (20m arena => 1 cell = 51.2px)
  const step = 1024 / 20;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.10)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 20; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(1024, p);
    ctx.stroke();
  }

  // Major 5m lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 20; i += 5) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(1024, p);
    ctx.stroke();
  }

  // Oval test track lane markings
  ctx.save();
  ctx.translate(512, 512);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.48)';
  ctx.lineWidth = 7;
  ctx.setLineDash([22, 16]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.2 * step, 5.2 * step, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Outer & inner lane borders
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.85 * step, 5.85 * step, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 5.55 * step, 4.55 * step, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  return finalizeColorTexture(canvas, 1, 1);
}

export function createStudentFlagTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 512);

  // Deep navy-obsidian banner background
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#0b1c36');
  grad.addColorStop(0.55, '#102a4f');
  grad.addColorStop(1, '#09162b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Hoist stripe & gold/cyan double border
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(0, 0, 32, 512);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 18, 984, 476);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 34, 952, 444);

  // Subtle corner tech accents
  ctx.fillStyle = '#facc15';
  ctx.fillRect(36, 34, 34, 8);
  ctx.fillRect(954, 470, 34, 8);

  // Main Vietnamese text: Trần Nguyễn Minh Triết / Lớp 10A
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.font = '700 66px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Trần Nguyễn Minh Triết', 530, 198);

  ctx.fillStyle = '#ffffff';
  ctx.fillText('Trần Nguyễn Minh Triết', 526, 194);

  // Divider line
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(210, 266);
  ctx.lineTo(842, 266);
  ctx.stroke();

  // Class line
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.font = '700 62px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.fillText('Lớp 10A', 530, 344);

  ctx.fillStyle = '#facc15';
  ctx.fillText('Lớp 10A', 526, 340);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

