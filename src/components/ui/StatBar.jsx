import { useEffect, useRef, useState } from 'react';

export default function StatBar({ label, value, max = 100, color = '#00ff87', delay = 0 }) {
  const [width, setWidth] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setWidth((value / max) * 100), delay);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, max, delay]);

  return (
    <div ref={ref} className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-gray-400 text-xs font-mono uppercase tracking-wider" style={{ fontFamily: 'DM Mono, monospace' }}>
          {label}
        </span>
        <span className="text-white text-sm font-bold font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
          {value}
        </span>
      </div>
      <div className="stat-bar">
        <div
          className="stat-bar-fill"
          style={{
            width: `${width}%`,
            background: `linear-gradient(90deg, ${color}, ${color}aa)`,
            boxShadow: `0 0 8px ${color}66`,
            transition: `width 1.2s cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms`,
          }}
        />
      </div>
    </div>
  );
}
