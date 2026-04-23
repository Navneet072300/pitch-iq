import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronRight } from 'lucide-react';
// players removed
// extended removed
import Sparkline from '../components/ui/Sparkline';
import { useAppStore } from '../store/appStore';
import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, ReferenceLine,
  ComposedChart, Bar, CartesianGrid, Area
} from 'recharts';

const roles = ['Gegenpressing Winger', 'Deep-lying Playmaker', 'Box-to-Box CM', 'False 9', 'Inverted Fullback', 'Sweeper Keeper'];
const roleIcons = { 'Gegenpressing Winger': '⚡', 'Deep-lying Playmaker': '🧠', 'Box-to-Box CM': '🔄', 'False 9': '🎯', 'Inverted Fullback': '↩️', 'Sweeper Keeper': '🧤' };

const riskColors = { green: '#00ff87', amber: '#f59e0b', red: '#ef4444' };
const riskLabels = { green: 'FRESH', amber: 'FATIGUED', red: 'HIGH RISK' };

const posColors = { ST: '#ef4444', LW: '#ef4444', RW: '#ef4444', CAM: '#f59e0b', CM: '#f59e0b', CDM: '#f59e0b', CB: '#3b82f6', LB: '#3b82f6', RB: '#3b82f6', GK: '#8b5cf6' };

function RoleCompatibilityRing({ role, score, isHovered, onClick }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const color = score >= 80 ? '#00ff87' : score >= 60 ? '#00d4ff' : score >= 40 ? '#f59e0b' : '#ef4444';
  const dash = (score / 100) * circ;

  return (
    <motion.div
      whileHover={{ scale: 1.08 }}
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 cursor-pointer"
    >
      <div className="relative w-16 h-16">
        <svg viewBox="0 0 70 70" className="w-full h-full -rotate-90">
          <circle cx="35" cy="35" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
          <motion.circle
            cx="35" cy="35" r={r}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${circ}` }}
            animate={{ strokeDasharray: `${dash} ${circ - dash}` }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
            style={{ filter: isHovered ? `drop-shadow(0 0 6px ${color})` : 'none' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold font-mono" style={{ color, fontFamily: 'DM Mono, monospace' }}>{score}</span>
        </div>
      </div>
      <span className="text-[9px] text-center text-gray-500 font-mono leading-tight" style={{ fontFamily: 'DM Mono, monospace', maxWidth: 64 }}>
        {roleIcons[role]} {role.split(' ').slice(-1)[0]}
      </span>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card p-2 text-xs font-mono" style={{ fontFamily: 'DM Mono, monospace', border: '1px solid rgba(0,255,135,0.2)' }}>
        <p className="text-gray-400 mb-1">GW {label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || p.fill }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

export default function PlayerDNA() {
  const { selectedPlayerDNA, setSelectedPlayerDNA, setActiveNav, setPlayer1 } = useAppStore();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [hoveredRole, setHoveredRole] = useState(null);

  const player = selectedPlayerDNA || players[0];
  const compat = roleCompatibility[player.id] || roleCompatibility[1];
  const fatigue = playerFatigue[player.id] || playerFatigue[1];
  const timeline = seasonTimeline[player.id] || seasonTimeline[1];
  const pressure = pressureIndex[player.id] || pressureIndex[1];

  const filtered = query.length > 0
    ? players.filter(p => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : [];

  const seasonData = timeline.ratings.map((r, i) => ({ gw: i + 1, rating: r, minutes: fatigue.minutesLast10[i % 10] || 90 }));
  const peakIdx = timeline.ratings.indexOf(Math.max(...timeline.ratings));
  const dipIdx = timeline.ratings.indexOf(Math.min(...timeline.ratings));

  const pressureData = pressure ? [
    { tier: 'Top 4', rating: pressure.top4 },
    { tier: 'Mid-Table', rating: pressure.midTable },
    { tier: 'Bottom 6', rating: pressure.bottom6 },
    { tier: 'Cup/KO', rating: pressure.cup },
    { tier: 'Derby', rating: pressure.derby },
  ] : [];

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #7b2fff, #00d4ff)' }} />
          <h1 className="text-4xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>PLAYER DNA</h1>
        </div>
        <p className="text-gray-500 text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>deep profile — roles, pressure, fatigue, trajectory</p>
      </div>

      {/* Player search */}
      <div className="relative">
        <div className="glass-card p-4" style={{ border: '1px solid rgba(123,47,255,0.2)' }}>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 200)}
              placeholder="Search player for DNA analysis..."
              className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(123,47,255,0.2)', fontFamily: 'Barlow Condensed, sans-serif' }}
            />
          </div>
          {open && filtered.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="absolute left-4 right-4 mt-1 z-50 rounded-xl overflow-hidden"
              style={{ background: '#0f0f1a', border: '1px solid rgba(123,47,255,0.2)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
              {filtered.map(p => (
                <button key={p.id} onClick={() => { setSelectedPlayerDNA(p); setQuery(''); setOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[rgba(123,47,255,0.08)] transition-colors text-left">
                  <span className="text-xs px-1.5 py-0.5 rounded font-mono font-bold"
                    style={{ background: `${posColors[p.position] || '#6b7280'}22`, color: posColors[p.position] || '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                    {p.position}
                  </span>
                  <span className="flex-1 font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{p.name}</span>
                  <span className="text-lg font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>{p.rating}</span>
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Player hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 relative overflow-hidden"
        style={{ border: `1px solid ${posColors[player.position] || '#6b7280'}44`, boxShadow: `0 0 40px ${posColors[player.position] || '#6b7280'}15` }}>
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10"
          style={{ background: `radial-gradient(circle, ${posColors[player.position] || '#6b7280'}, transparent)`, transform: 'translate(30%,-30%)' }} />
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold flex-shrink-0"
            style={{ background: `${posColors[player.position] || '#6b7280'}22`, border: `2px solid ${posColors[player.position] || '#6b7280'}66`, fontFamily: 'DM Mono, monospace', color: posColors[player.position] || '#6b7280' }}>
            {player.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="flex-1">
            <h2 className="text-3xl font-bebas text-white" style={{ fontFamily: 'Bebas Neue, cursive' }}>{player.name}</h2>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className="text-xs px-2 py-0.5 rounded font-mono font-bold"
                style={{ background: `${posColors[player.position] || '#6b7280'}22`, color: posColors[player.position] || '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                {player.position}
              </span>
              <span className="text-sm text-gray-400 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{player.team} · {player.nationality} · {player.age}y/o</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>{player.rating}</div>
            <div className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>OVR</div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {/* Role Compatibility */}
        <motion.div variants={item} className="glass-card p-6" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
          <h3 className="text-xl font-bebas gradient-text mb-2" style={{ fontFamily: 'Bebas Neue, cursive' }}>ROLE COMPATIBILITY SCORE</h3>
          <p className="text-xs text-gray-500 font-mono mb-5" style={{ fontFamily: 'DM Mono, monospace' }}>click any ring for explanation</p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mb-4">
            {roles.map(role => (
              <RoleCompatibilityRing
                key={role}
                role={role}
                score={compat[role] || 50}
                isHovered={hoveredRole === role}
                onClick={() => setHoveredRole(hoveredRole === role ? null : role)}
              />
            ))}
          </div>
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: hoveredRole ? 'auto' : 0, opacity: hoveredRole ? 1 : 0 }}
            className="overflow-hidden"
          >
            {hoveredRole && (
              <div className="p-4 rounded-xl mt-2"
                style={{ background: compat[hoveredRole] >= 80 ? 'rgba(0,255,135,0.08)' : compat[hoveredRole] >= 60 ? 'rgba(0,212,255,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${compat[hoveredRole] >= 80 ? 'rgba(0,255,135,0.2)' : compat[hoveredRole] >= 60 ? 'rgba(0,212,255,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
                <div className="flex items-center gap-2 mb-1">
                  <span>{roleIcons[hoveredRole]}</span>
                  <span className="font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{hoveredRole}</span>
                  <span className="text-lg font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>{compat[hoveredRole]}%</span>
                </div>
                <p className="text-sm text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                  {compat.tips?.[hoveredRole] || (hoveredRole === compat.bestRole ? `This is ${player.name}'s best role — born to play here fr` : `Not an ideal fit for ${player.name}'s profile`)}
                </p>
              </div>
            )}
          </motion.div>
          <div className="flex gap-4 mt-3 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(0,255,135,0.1)', border: '1px solid rgba(0,255,135,0.2)' }}>
              <span className="text-[10px] font-bold text-[#00ff87] font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>BEST ROLE: {compat.bestRole}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <span className="text-[10px] font-bold text-red-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>WORST ROLE: {compat.worstRole}</span>
            </div>
          </div>
        </motion.div>

        {/* Pressure Performance Index */}
        {pressure && (
          <motion.div variants={item} className="glass-card p-6" style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
            <h3 className="text-xl font-bebas neon-text-cyan mb-1" style={{ fontFamily: 'Bebas Neue, cursive' }}>PRESSURE PERFORMANCE INDEX</h3>
            <p className="text-xs text-gray-500 font-mono mb-4" style={{ fontFamily: 'DM Mono, monospace' }}>rating vs opponent tier — does {player.name.split(' ')[0]} show up in big games?</p>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={pressureData} margin={{ top: 8, right: 16, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="tier" tick={{ fontSize: 9, fill: '#6b7280', fontFamily: 'DM Mono, monospace' }} axisLine={false} tickLine={false} />
                <YAxis domain={[5, 10]} tick={{ fontSize: 9, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={8} stroke="rgba(0,255,135,0.2)" strokeDasharray="4 4" />
                <Line
                  type="monotone" dataKey="rating" name="Rating" stroke="#00d4ff"
                  strokeWidth={2.5} dot={{ fill: '#00d4ff', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#00d4ff', stroke: '#00d4ff66', strokeWidth: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-2">
              {pressure && (
                <p className="text-xs text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                  <span className="text-[#00ff87]">Best</span> vs {Object.entries(pressure).sort((a,b)=>b[1]-a[1])[0]?.[0]?.replace(/([A-Z])/g,' $1').trim()}: {Math.max(...Object.values(pressure))} avg
                </p>
              )}
            </div>
          </motion.div>
        )}

        {/* Fatigue Curve + Tank */}
        <motion.div variants={item} className="glass-card p-6" style={{ border: '1px solid rgba(245,158,11,0.2)' }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', color: '#f59e0b' }}>FATIGUE CURVE</h3>
              <p className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>season rating vs minutes played overlay</p>
            </div>
            {/* Tank gauge */}
            <div className="flex flex-col items-center gap-1">
              <div className="relative w-14 h-14">
                <svg viewBox="0 0 60 60" className="w-full h-full -rotate-90">
                  <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
                  <motion.circle
                    cx="30" cy="30" r="24" fill="none"
                    stroke={riskColors[fatigue.risk]}
                    strokeWidth="5"
                    strokeDasharray={`${(fatigue.tankLevel / 100) * 150.8} ${150.8}`}
                    strokeLinecap="round"
                    initial={{ strokeDasharray: `0 150.8` }}
                    animate={{ strokeDasharray: `${(fatigue.tankLevel / 100) * 150.8} 150.8` }}
                    transition={{ duration: 1.4, ease: 'easeOut' }}
                    style={{ filter: `drop-shadow(0 0 6px ${riskColors[fatigue.risk]})` }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold font-mono" style={{ color: riskColors[fatigue.risk], fontFamily: 'DM Mono, monospace' }}>{fatigue.tankLevel}%</span>
                </div>
              </div>
              <span className="text-[9px] font-bold font-mono" style={{ color: riskColors[fatigue.risk], fontFamily: 'DM Mono, monospace' }}>
                {riskLabels[fatigue.risk]}
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <ComposedChart data={seasonData.slice(0, 20)} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <Bar dataKey="minutes" fill="rgba(245,158,11,0.12)" radius={[2, 2, 0, 0]} name="Minutes" />
              <Line type="monotone" dataKey="rating" stroke="#f59e0b" strokeWidth={2} dot={false} name="Rating" />
              <XAxis dataKey="gw" tick={{ fontSize: 9, fill: '#6b7280' }} axisLine={false} tickLine={false} interval={4} />
              <YAxis hide domain={[5, 10]} />
              <Tooltip content={<CustomTooltip />} />
              {peakIdx < 20 && <ReferenceLine x={peakIdx + 1} stroke="rgba(0,255,135,0.4)" strokeDasharray="3 3" label={{ value: 'PEAK', fontSize: 8, fill: '#00ff87' }} />}
              {dipIdx < 20 && <ReferenceLine x={dipIdx + 1} stroke="rgba(239,68,68,0.4)" strokeDasharray="3 3" label={{ value: 'DIP', fontSize: 8, fill: '#ef4444' }} />}
            </ComposedChart>
          </ResponsiveContainer>
          <div className="flex gap-3 mt-3 flex-wrap">
            {[{ label: `PEAK: ${timeline.peakMonth}`, color: '#00ff87' }, { label: `DIP: ${timeline.dipMonth}`, color: '#ef4444' }, { label: `RECOVERY: ${timeline.recoveryMonth}`, color: '#f59e0b' }].map(badge => (
              <span key={badge.label} className="text-[10px] px-2 py-1 rounded-lg font-mono"
                style={{ background: `${badge.color}15`, color: badge.color, border: `1px solid ${badge.color}30`, fontFamily: 'DM Mono, monospace' }}>
                {badge.label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Career trajectory */}
        <motion.div variants={item} className="glass-card p-6" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
          <h3 className="text-xl font-bebas gradient-text mb-1" style={{ fontFamily: 'Bebas Neue, cursive' }}>CAREER TRAJECTORY</h3>
          <p className="text-xs text-gray-500 font-mono mb-4" style={{ fontFamily: 'DM Mono, monospace' }}>season-by-season rating from debut to now</p>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={player.careerStats.map(s => ({ season: s.season, rating: s.rating, goals: s.goals }))} margin={{ top: 4, right: 16, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="season" tick={{ fontSize: 9, fill: '#6b7280', fontFamily: 'DM Mono, monospace' }} axisLine={false} tickLine={false} />
              <YAxis domain={[70, 95]} tick={{ fontSize: 9, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <defs>
                <linearGradient id="careerGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#7b2fff" />
                  <stop offset="100%" stopColor="#00ff87" />
                </linearGradient>
              </defs>
              <Line
                type="monotone" dataKey="rating" name="Rating" stroke="url(#careerGrad)"
                strokeWidth={2.5} dot={{ fill: '#00ff87', r: 4, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
          {/* Trend arrow */}
          <div className="flex items-center gap-2 mt-3">
            {player.careerStats.length >= 2 && (
              <div className="flex items-center gap-2">
                <span className="text-xl">
                  {player.careerStats[player.careerStats.length - 1].rating > player.careerStats[player.careerStats.length - 2].rating ? '📈' : '📉'}
                </span>
                <span className="text-xs text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                  {player.careerStats[player.careerStats.length - 1].rating > player.careerStats[player.careerStats.length - 2].rating
                    ? 'Trending UP this season — form is elite rn'
                    : 'Slight dip from peak — still elite though ngl'}
                </span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Peak Zone insight */}
        <motion.div variants={item} className="glass-card p-6" style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
          <h3 className="text-xl font-bebas neon-text-cyan mb-2" style={{ fontFamily: 'Bebas Neue, cursive' }}>PEAK ZONE INSIGHT</h3>
          <div className="flex gap-4 mb-4">
            <div className="flex-1 p-4 rounded-xl" style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)' }}>
              <p className="text-[10px] text-gray-500 font-mono mb-1 uppercase" style={{ fontFamily: 'DM Mono, monospace' }}>Deployed In</p>
              <p className="text-sm font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                {player.position === 'RW' || player.position === 'LW' ? 'Wide flank — stays out wide most of the match' :
                 player.position === 'CM' || player.position === 'CAM' ? 'Central areas — box-to-box coverage' :
                 player.position === 'ST' ? 'Central striker zone — penalty area focused' :
                 player.position === 'CB' ? 'Wide defensive zone — rarely steps out' : 'Defensive third — sweeping and organizing'}
              </p>
            </div>
            <div className="flex-1 p-4 rounded-xl" style={{ background: 'rgba(0,255,135,0.06)', border: '1px solid rgba(0,255,135,0.15)' }}>
              <p className="text-[10px] text-gray-500 font-mono mb-1 uppercase" style={{ fontFamily: 'DM Mono, monospace' }}>Performs Best In</p>
              <p className="text-sm font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                {player.attributes.dribbling > 85 ? 'Left half-space — 89% dribble success when cutting inside' :
                 player.attributes.passing > 85 ? 'Deep midfield — 94% pass accuracy when given time and space' :
                 player.attributes.shooting > 85 ? 'Penalty area & 18-yard box — clinical from close range' :
                 'Defensive third — dominates ground duels and aerial battles'}
              </p>
            </div>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
            <p className="text-xs text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
              <span className="text-yellow-400 font-bold">⚠️ Gap: </span>
              {player.attributes.dribbling > 85
                ? `Underutilised in left half-space — ${player.attributes.dribbling}% dribble success there vs. deployed more wide. Coaches should look at this fr`
                : player.attributes.passing > 85
                ? `Best passing output is from deeper positions but pushed too high up the pitch — dropping 10m would unlock full playmaking ability`
                : `Positional deployment matches performance profile reasonably well. Minor adjustments possible.`}
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* CTA */}
      <div className="flex gap-4 flex-wrap">
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          onClick={() => { setPlayer1(player); setActiveNav('compare'); }}
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-bebas text-lg"
          style={{ background: 'rgba(0,255,135,0.12)', color: '#00ff87', border: '1px solid rgba(0,255,135,0.3)', fontFamily: 'Bebas Neue, cursive' }}>
          Compare Player <ChevronRight size={14} />
        </motion.button>
      </div>
    </div>
  );
}
