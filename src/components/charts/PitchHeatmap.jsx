import { useEffect, useRef } from 'react';

const zoneMap = {
  'right-wing': { x: 0.75, y: 0.3 },
  'left-wing': { x: 0.25, y: 0.3 },
  'attacking-third': { x: 0.5, y: 0.2 },
  'central-attack': { x: 0.5, y: 0.3 },
  'penalty-box': { x: 0.5, y: 0.15 },
  'left-back': { x: 0.15, y: 0.7 },
  'right-back': { x: 0.85, y: 0.7 },
  'deep-midfield': { x: 0.5, y: 0.6 },
  'midfield': { x: 0.5, y: 0.5 },
  'counter-attack': { x: 0.6, y: 0.25 },
  'left-channel': { x: 0.2, y: 0.4 },
  'right-channel': { x: 0.8, y: 0.4 },
  'pressing': { x: 0.5, y: 0.35 },
  'final-third': { x: 0.5, y: 0.25 },
  'transition': { x: 0.5, y: 0.45 },
  'pressing-high': { x: 0.5, y: 0.28 },
  'set-piece': { x: 0.5, y: 0.18 },
  'defensive-third': { x: 0.5, y: 0.8 },
  'high-press-recovery': { x: 0.5, y: 0.32 },
  'man-utd-defense': { x: 0.5, y: 0.75 },
  'man-utd-midfield': { x: 0.5, y: 0.55 },
  'madrid-counter': { x: 0.6, y: 0.3 },
  'bvb-right-back': { x: 0.8, y: 0.72 },
  'bvb-defensive-line': { x: 0.5, y: 0.78 },
  'city-right-back': { x: 0.8, y: 0.72 },
  'city-defensive-transition': { x: 0.5, y: 0.65 },
};

export default function PitchHeatmap({ strongZones = [], weakZones = [], width = 320, height = 200 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    // Pitch background
    ctx.fillStyle = '#0a1a0f';
    ctx.fillRect(0, 0, width, height);

    // Pitch lines
    ctx.strokeStyle = 'rgba(0,255,135,0.15)';
    ctx.lineWidth = 1;

    // Outline
    ctx.strokeRect(8, 8, width - 16, height - 16);

    // Center line
    ctx.beginPath();
    ctx.moveTo(8, height / 2);
    ctx.lineTo(width - 8, height / 2);
    ctx.stroke();

    // Center circle
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 28, 0, Math.PI * 2);
    ctx.stroke();

    // Center dot
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,255,135,0.3)';
    ctx.fill();

    // Penalty areas
    const paW = width * 0.38;
    const paH = height * 0.28;
    // Top
    ctx.strokeRect((width - paW) / 2, 8, paW, paH);
    // Bottom
    ctx.strokeRect((width - paW) / 2, height - 8 - paH, paW, paH);

    // Goal boxes
    const gbW = width * 0.2;
    const gbH = height * 0.12;
    ctx.strokeRect((width - gbW) / 2, 8, gbW, gbH);
    ctx.strokeRect((width - gbW) / 2, height - 8 - gbH, gbW, gbH);

    // Heatmap blobs for strong zones
    strongZones.forEach((zone) => {
      const pos = zoneMap[zone];
      if (!pos) return;
      const cx = pos.x * width;
      const cy = pos.y * height;
      const r = Math.min(width, height) * 0.22;

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, 'rgba(0,255,135,0.4)');
      grad.addColorStop(0.5, 'rgba(0,255,135,0.15)');
      grad.addColorStop(1, 'rgba(0,255,135,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Heatmap blobs for weak zones
    weakZones.forEach((zone) => {
      const pos = zoneMap[zone];
      if (!pos) return;
      const cx = pos.x * width;
      const cy = pos.y * height;
      const r = Math.min(width, height) * 0.2;

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, 'rgba(239,68,68,0.4)');
      grad.addColorStop(0.5, 'rgba(239,68,68,0.15)');
      grad.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    });

  }, [strongZones, weakZones, width, height]);

  return (
    <div className="relative">
      <canvas ref={canvasRef} className="rounded-xl" style={{ boxShadow: '0 0 30px rgba(0,255,135,0.1)' }} />
      <div className="flex gap-4 mt-2 justify-center">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: '#00ff87', opacity: 0.7 }} />
          <span className="text-xs text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>Strong Zones</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full" style={{ background: '#ef4444', opacity: 0.7 }} />
          <span className="text-xs text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>Weak Zones</span>
        </div>
      </div>
    </div>
  );
}
