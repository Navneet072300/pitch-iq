import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Brain, Target, TrendingUp, ToggleLeft, ToggleRight } from 'lucide-react';
// matches removed
// extended removed
import PitchHeatmap from '../components/charts/PitchHeatmap';
import { useAppStore } from '../store/appStore';

const gradeColors = {
  S: '#00ff87', 'A+': '#00ff87', A: '#00ff87', 'A-': '#66dd77',
  'B+': '#00d4ff', B: '#00d4ff', 'B-': '#44b8e0',
  'C+': '#f59e0b', C: '#f59e0b', 'C-': '#d4870a',
  D: '#ef4444', F: '#dc2626',
};

const eventIcons = { goal: '⚽', sub: '🔄', 'red-card': '🟥', tactical: '🧠', chance: '🎯', halftime: '⏸️', end: '🏁' };

function MomentumTimeline({ events }) {
  const canvasRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !events?.length) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth;
    const h = 80;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.height = `${h}px`;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Build cumulative momentum line
    let momentum = 50;
    const points = events.map((ev, i) => {
      momentum = Math.min(95, Math.max(5, momentum + ev.shift * 4));
      return { x: (i / (events.length - 1)) * (w - 20) + 10, y: h - (momentum / 100) * (h - 10) - 5, ev };
    });

    // Gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0,255,135,0.3)');
    grad.addColorStop(1, 'rgba(0,255,135,0)');

    ctx.beginPath();
    points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, h);
    ctx.lineTo(points[0].x, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Animate line drawing
    let progress = 0;
    const animate = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = grad;
      const visiblePoints = points.slice(0, Math.ceil(progress * points.length));
      if (visiblePoints.length > 1) {
        ctx.beginPath();
        visiblePoints.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.lineTo(visiblePoints[visiblePoints.length - 1].x, h);
        ctx.lineTo(visiblePoints[0].x, h);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        visiblePoints.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = '#00ff87';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#00ff87';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      progress += 0.03;
      if (progress < 1) requestAnimationFrame(animate);
      else {
        // Draw event dots
        points.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
          ctx.fillStyle = p.ev.type === 'goal' ? '#00ff87' : p.ev.type === 'red-card' ? '#ef4444' : '#00d4ff';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      }
    };
    animate();
  }, [events]);

  return (
    <div className="relative">
      <canvas ref={canvasRef} className="w-full" style={{ height: 80 }}
        onMouseMove={e => {
          if (!events) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const idx = Math.round((x / rect.width) * (events.length - 1));
          if (events[idx]) setTooltip({ ...events[idx], x });
        }}
        onMouseLeave={() => setTooltip(null)}
      />
      <AnimatePresence>
        {tooltip && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="absolute bottom-full mb-2 glass-card p-2 text-xs pointer-events-none z-20 max-w-[200px]"
            style={{ left: Math.min(tooltip.x, 160), border: '1px solid rgba(0,255,135,0.3)', fontFamily: 'DM Mono, monospace' }}
          >
            <div className="flex items-center gap-1 mb-0.5">
              <span>{eventIcons[tooltip.type]}</span>
              <span className="text-[#00ff87] font-bold">{tooltip.minute}'</span>
            </div>
            <p className="text-gray-300">{tooltip.event}</p>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Minute markers */}
      <div className="flex justify-between mt-1">
        {[0, 15, 30, 45, 60, 75, 90].map(m => (
          <span key={m} className="text-[9px] text-gray-600 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{m}'</span>
        ))}
      </div>
    </div>
  );
}

const heatmapConfigs = {
  defensive: { strong: ['defensive-third', 'midfield', 'left-back', 'right-back'], weak: ['right-wing', 'left-wing'] },
  pressing: { strong: ['attacking-third', 'pressing-high', 'right-wing', 'left-wing'], weak: ['deep-midfield', 'defensive-third'] },
  creation: { strong: ['attacking-third', 'central-attack', 'penalty-box', 'right-channel'], weak: ['left-back', 'left-wing'] },
};

const allPlayers = [
  { name: 'Raya', pos: 'GK', rating: 7.8, grade: 'B+', bestStats: ['6 saves', '88% pass%', '2 sweeps'], worstStat: 'Claimed 0 crosses' },
  { name: 'Ben White', pos: 'RB', rating: 8.2, grade: 'A-', bestStats: ['4 key passes', '92% pass%', '3 tackles'], worstStat: 'Lost 2 aerial duels' },
  { name: 'Saliba', pos: 'CB', rating: 9.1, grade: 'A+', bestStats: ['6 clearances', '0 mistakes', '1 goal'], worstStat: 'None notable' },
  { name: 'Gabriel', pos: 'CB', rating: 8.4, grade: 'A-', bestStats: ['4 blocks', '88% pass%', '2 headers won'], worstStat: 'Caught offside once' },
  { name: 'Timber', pos: 'LB', rating: 7.6, grade: 'B', bestStats: ['3 tackles', '82% pass%', '1 assist'], worstStat: 'Overrun 4 times wide' },
  { name: 'Rice', pos: 'CDM', rating: 8.7, grade: 'A', bestStats: ['8 ball recoveries', '1 goal', '94% pass%'], worstStat: 'Booked' },
  { name: 'Ødegaard', pos: 'CAM', rating: 8.1, grade: 'A-', bestStats: ['3 key passes', '88% pass%', '2 chances created'], worstStat: 'Faded after 65\'' },
  { name: 'Havertz', pos: 'CM', rating: 7.2, grade: 'B-', bestStats: ['2 tackles', '7 pressures', '1 chance'], worstStat: 'Lost 5 duels, wasteful' },
  { name: 'Saka', pos: 'RW', rating: 9.4, grade: 'S', bestStats: ['1 goal', '4 dribbles', '2 assists'], worstStat: 'Nothing — cooked fr fr' },
  { name: 'Jesus', pos: 'ST', rating: 7.5, grade: 'B', bestStats: ['4 pressures', '2 link-up plays', '1 chance'], worstStat: 'Poor finishing, missed 2' },
  { name: 'Martinelli', pos: 'LW', rating: 7.8, grade: 'B+', bestStats: ['3 dribbles', '2 crosses', '1 shot'], worstStat: 'Subbed at 72\' (fatigue)' },
  { name: 'Trossard (sub)', pos: 'LW', rating: 7.4, grade: 'B', bestStats: ['2 chances', '1 key pass'], worstStat: 'Short on time' },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const cardItem = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function AIDebrief() {
  const { selectedMatch, setSelectedMatch, setActiveNav } = useAppStore();
  const [open, setOpen] = useState(false);
  const [heatmapMode, setHeatmapMode] = useState('defensive');
  const match = selectedMatch || matches[0];
  const debrief = matchDebriefs[match.id] || matchDebriefs[1];
  const events = momentumEvents[match.id] || momentumEvents[1];
  const heatmap = heatmapConfigs[heatmapMode];

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <Brain size={20} color="#7b2fff" />
          <h1 className="text-4xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>AI MATCH DEBRIEF</h1>
          <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ background: 'rgba(123,47,255,0.2)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>PITCH IQ INTELLIGENCE</span>
        </div>
        <p className="text-gray-500 text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>not just what happened — WHY it happened fr fr</p>
      </motion.div>

      {/* Match selector */}
      <div className="relative">
        <motion.button
          onClick={() => setOpen(o => !o)} whileHover={{ scale: 1.01 }}
          className="w-full glass-card p-4 flex items-center justify-between"
          style={{ border: '1px solid rgba(123,47,255,0.3)' }}
        >
          <div className="flex items-center gap-4">
            <span className="font-bebas text-xl text-white" style={{ fontFamily: 'Bebas Neue, cursive' }}>
              {match.homeTeam.name} <span className="gradient-text">{match.homeTeam.score}—{match.awayTeam.score}</span> {match.awayTeam.name}
            </span>
            <span className="text-xs px-2 py-0.5 rounded font-mono" style={{ background: 'rgba(123,47,255,0.2)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>{match.competition}</span>
          </div>
          <ChevronDown size={16} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </motion.button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="absolute left-0 right-0 mt-1 z-50 rounded-xl overflow-hidden"
              style={{ background: '#0f0f1a', border: '1px solid rgba(123,47,255,0.3)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
              {matches.map(m => (
                <button key={m.id} onClick={() => { setSelectedMatch(m); setOpen(false); }}
                  className="w-full flex items-center justify-between px-5 py-3 hover:bg-[rgba(123,47,255,0.08)] transition-colors text-left">
                  <span className="font-barlow font-bold text-white" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                    {m.homeTeam.name} {m.homeTeam.score}–{m.awayTeam.score} {m.awayTeam.name}
                  </span>
                  <span className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{m.date}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Why We Won/Lost */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card-purple p-6 relative overflow-hidden"
        style={{ boxShadow: '0 0 40px rgba(123,47,255,0.15)' }}>
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #7b2fff, transparent)', transform: 'translate(30%,-30%)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={16} color="#7b2fff" />
            <h2 className="text-xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>
              WHY {debrief.headline}
            </h2>
          </div>
          <p className="text-gray-200 leading-relaxed font-barlow text-base" style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '16px' }}>
            {debrief.whyText}
          </p>
        </div>
      </motion.div>

      {/* Momentum Timeline */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="glass-card p-6" style={{ border: '1px solid rgba(0,255,135,0.2)' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>MOMENTUM SHIFT DETECTOR</h2>
          <span className="text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>hover events to inspect</span>
        </div>
        <MomentumTimeline events={events} />
        {/* Event legend */}
        <div className="flex flex-wrap gap-3 mt-4">
          {events?.slice(0, 5).map((ev, i) => (
            <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-mono"
              style={{ background: ev.type === 'goal' ? 'rgba(0,255,135,0.1)' : ev.type === 'red-card' ? 'rgba(239,68,68,0.1)' : 'rgba(0,212,255,0.08)', border: `1px solid ${ev.type === 'goal' ? 'rgba(0,255,135,0.2)' : ev.type === 'red-card' ? 'rgba(239,68,68,0.2)' : 'rgba(0,212,255,0.15)'}`, fontFamily: 'DM Mono, monospace' }}>
              <span>{eventIcons[ev.type]}</span>
              <span className="text-gray-400">{ev.minute}'</span>
              <span className="text-gray-500 hidden md:inline truncate max-w-[120px]">{ev.event.split('—')[0]}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* What Changes Next Match */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp size={18} color="#00d4ff" />
          <h2 className="text-xl font-bebas neon-text-cyan" style={{ fontFamily: 'Bebas Neue, cursive' }}>WHAT CHANGES NEXT MATCH</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {debrief.nextMatch.map((rec, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.1 }}
              whileHover={{ y: -4, boxShadow: '0 16px 48px rgba(0,212,255,0.15)' }}
              className="glass-card-cyan p-5"
              style={{ border: '1px solid rgba(0,212,255,0.2)' }}>
              <div className="text-3xl mb-3">{rec.icon}</div>
              <h3 className="font-bebas text-white text-lg mb-2" style={{ fontFamily: 'Bebas Neue, cursive' }}>{rec.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{rec.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Weak Zone Heatmap */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="glass-card p-6" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>ZONE ANALYSIS</h2>
          <div className="flex gap-2">
            {Object.keys(heatmapConfigs).map(mode => (
              <button key={mode} onClick={() => setHeatmapMode(mode)}
                className="px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all capitalize"
                style={{
                  background: heatmapMode === mode ? 'rgba(0,255,135,0.15)' : 'rgba(255,255,255,0.03)',
                  color: heatmapMode === mode ? '#00ff87' : '#6b7280',
                  border: `1px solid ${heatmapMode === mode ? 'rgba(0,255,135,0.3)' : 'rgba(255,255,255,0.06)'}`,
                  fontFamily: 'DM Mono, monospace',
                }}>
                {mode}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-center">
          <PitchHeatmap strongZones={heatmap.strong} weakZones={heatmap.weak} width={360} height={225} />
        </div>
      </motion.div>

      {/* Player Report Cards */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <div className="flex items-center gap-3 mb-5">
          <Target size={18} color="#f59e0b" />
          <h2 className="text-xl font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', color: '#f59e0b' }}>PLAYER REPORT CARDS</h2>
        </div>
        <motion.div variants={container} initial="hidden" animate="show"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {allPlayers.map((player, i) => {
            const gradeColor = gradeColors[player.grade] || '#6b7280';
            return (
              <motion.div key={i} variants={cardItem}
                className="flip-card h-40 cursor-pointer">
                <div className="flip-card-inner relative w-full h-full">
                  {/* Front */}
                  <div className="flip-card-front absolute inset-0 rounded-xl p-3 flex flex-col"
                    style={{ background: 'rgba(15,15,26,0.8)', border: `1px solid ${gradeColor}33`, boxShadow: `0 0 20px ${gradeColor}22` }}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-xs font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{player.name}</p>
                        <span className="text-[9px] font-mono text-gray-500" style={{ fontFamily: 'DM Mono, monospace' }}>{player.pos}</span>
                      </div>
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bebas text-base flex-shrink-0"
                        style={{ background: `${gradeColor}22`, color: gradeColor, fontFamily: 'Bebas Neue, cursive', boxShadow: `0 0 12px ${gradeColor}44` }}>
                        {player.grade}
                      </div>
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                      <span className="text-4xl font-bebas" style={{ color: gradeColor, fontFamily: 'Bebas Neue, cursive', filter: `drop-shadow(0 0 8px ${gradeColor})` }}>
                        {player.rating}
                      </span>
                    </div>
                    <div className="text-[9px] text-gray-600 font-mono text-center" style={{ fontFamily: 'DM Mono, monospace' }}>flip for stats</div>
                  </div>
                  {/* Back */}
                  <div className="flip-card-back absolute inset-0 rounded-xl p-3"
                    style={{ background: 'rgba(15,15,26,0.9)', border: `1px solid rgba(0,212,255,0.2)` }}>
                    <p className="text-[10px] font-bold neon-text-cyan mb-2 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>BEST MOMENTS</p>
                    <div className="space-y-1 mb-2">
                      {player.bestStats.map((s, j) => (
                        <div key={j} className="flex items-center gap-1">
                          <span className="text-[#00ff87] text-[9px]">✓</span>
                          <span className="text-[9px] text-gray-300 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{s}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-[rgba(239,68,68,0.2)] pt-2">
                      <div className="flex items-start gap-1">
                        <span className="text-red-400 text-[9px]">✗</span>
                        <span className="text-[9px] text-red-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{player.worstStat}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>

      {/* Navigation CTA */}
      <div className="flex gap-4 flex-wrap">
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          onClick={() => setActiveNav('match')}
          className="px-6 py-3 rounded-xl font-bebas text-lg"
          style={{ background: 'rgba(123,47,255,0.15)', color: '#7b2fff', border: '1px solid rgba(123,47,255,0.3)', fontFamily: 'Bebas Neue, cursive' }}>
          ← Full Match Stats
        </motion.button>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          onClick={() => setActiveNav('sandbox')}
          className="px-6 py-3 rounded-xl font-bebas text-lg"
          style={{ background: 'rgba(0,212,255,0.15)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.3)', fontFamily: 'Bebas Neue, cursive' }}>
          Apply Tactics →
        </motion.button>
      </div>
    </div>
  );
}
