import { useEffect, useRef } from 'react';

const attributes = ['Pace', 'Shooting', 'Passing', 'Dribbling', 'Defending', 'Physicality'];
const attrKeys = ['pace', 'shooting', 'passing', 'dribbling', 'defending', 'physicality'];

function polarToCartesian(cx, cy, r, angleRad) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

export default function RadarChart({ player1, player2, size = 280 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.36;
    const levels = 5;
    const n = attrKeys.length;
    const angleStep = (Math.PI * 2) / n;
    const startAngle = -Math.PI / 2;

    ctx.clearRect(0, 0, size, size);

    // Draw grid
    for (let l = 1; l <= levels; l++) {
      const r = (maxR / levels) * l;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = startAngle + i * angleStep;
        const p = polarToCartesian(cx, cy, r, angle);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.strokeStyle = l === levels ? 'rgba(0,255,135,0.2)' : 'rgba(255,255,255,0.05)';
      ctx.lineWidth = l === levels ? 1.5 : 0.5;
      ctx.stroke();
    }

    // Draw axes
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const p = polarToCartesian(cx, cy, maxR, angle);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // Draw labels
    ctx.font = `bold 10px DM Mono, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const p = polarToCartesian(cx, cy, maxR + 20, angle);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText(attributes[i].toUpperCase(), p.x, p.y);
    }

    const drawShape = (attrs, color, alpha) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const val = attrs[attrKeys[i]] || 0;
        const r = (val / 100) * maxR;
        const angle = startAngle + i * angleStep;
        const p = polarToCartesian(cx, cy, r, angle);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fillStyle = color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // dots
      for (let i = 0; i < n; i++) {
        const val = attrs[attrKeys[i]] || 0;
        const r = (val / 100) * maxR;
        const angle = startAngle + i * angleStep;
        const p = polarToCartesian(cx, cy, r, angle);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    };

    if (player1) drawShape(player1.attributes, 'rgb(0,255,135)', 0.15);
    if (player2) drawShape(player2.attributes, 'rgb(0,212,255)', 0.15);
  }, [player1, player2, size]);

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas ref={canvasRef} className="radar-container" />
      {(player1 || player2) && (
        <div className="flex gap-6">
          {player1 && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: '#00ff87', boxShadow: '0 0 8px #00ff87' }} />
              <span className="text-xs text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                {player1.name.split(' ').slice(-1)[0]}
              </span>
            </div>
          )}
          {player2 && (
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: '#00d4ff', boxShadow: '0 0 8px #00d4ff' }} />
              <span className="text-xs text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                {player2.name.split(' ').slice(-1)[0]}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
