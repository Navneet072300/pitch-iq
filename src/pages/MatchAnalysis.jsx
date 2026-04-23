import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
// matches removed
import PitchHeatmap from '../components/charts/PitchHeatmap';
import Sparkline from '../components/ui/Sparkline';
import { useAppStore } from '../store/appStore';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';

const gradeColors = { 'A+': '#00ff87', A: '#00ff87', 'A-': '#66ff87', 'B+': '#00d4ff', B: '#00d4ff', 'B-': '#6dd4ff', 'C+': '#f59e0b', C: '#f59e0b', 'C-': '#fbbf24', D: '#ef4444', F: '#dc2626' };

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-2 text-xs font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
        <p className="text-gray-400">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.fill }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

function StatComparisonBar({ label, home, away, homeTeam, awayTeam }) {
  const total = (home + away) || 1;
  const homePct = (home / total) * 100;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-bold font-mono" style={{ color: '#00ff87', fontFamily: 'DM Mono, monospace' }}>{home}</span>
        <span className="text-xs text-gray-500 font-mono uppercase" style={{ fontFamily: 'DM Mono, monospace' }}>{label}</span>
        <span className="font-bold font-mono" style={{ color: '#00d4ff', fontFamily: 'DM Mono, monospace' }}>{away}</span>
      </div>
      <div className="flex h-1.5 rounded-full overflow-hidden gap-0.5">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${homePct}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="rounded-l-full"
          style={{ background: '#00ff87', boxShadow: '0 0 6px rgba(0,255,135,0.5)' }}
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${100 - homePct}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="rounded-r-full"
          style={{ background: '#00d4ff', boxShadow: '0 0 6px rgba(0,212,255,0.5)' }}
        />
      </div>
    </div>
  );
}

export default function MatchAnalysis() {
  const { selectedMatch, setSelectedMatch } = useAppStore();
  const [open, setOpen] = useState(false);
  const match = selectedMatch || matches[0];

  const matchBarData = [
    { name: 'Shots', home: match.shots.home, away: match.shots.away },
    { name: 'On Target', home: match.shotsOnTarget.home, away: match.shotsOnTarget.away },
    { name: 'Corners', home: match.corners.home, away: match.corners.away },
    { name: 'Fouls', home: match.fouls.home, away: match.fouls.away },
  ];

  const momentumData = match.vibesCheck.momentum.map((v, i) => ({ min: `${i * 9}'`, val: v }));

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #7b2fff, #00d4ff)' }} />
          <h1 className="text-4xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>MATCH ANALYSIS</h1>
        </div>
        <p className="text-gray-500 text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
          full breakdown, no filter, pure data
        </p>
      </div>

      {/* Match selector */}
      <div className="relative">
        <button onClick={() => setOpen(o => !o)}
          className="w-full glass-card p-4 flex items-center justify-between"
          style={{ border: '1px solid rgba(123,47,255,0.3)' }}>
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-bebas text-2xl text-white" style={{ fontFamily: 'Bebas Neue, cursive' }}>
                  {match.homeTeam.name}
                </span>
                <span className="text-xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>
                  {match.homeTeam.score} — {match.awayTeam.score}
                </span>
                <span className="font-bebas text-2xl text-white" style={{ fontFamily: 'Bebas Neue, cursive' }}>
                  {match.awayTeam.name}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{match.date}</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono"
                  style={{ background: 'rgba(123,47,255,0.2)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>{match.competition}</span>
              </div>
            </div>
          </div>
          <ChevronDown size={16} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="absolute left-0 right-0 mt-2 z-50 rounded-xl overflow-hidden"
            style={{ background: '#0f0f1a', border: '1px solid rgba(123,47,255,0.3)', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
            {matches.map(m => (
              <button key={m.id} onClick={() => { setSelectedMatch(m); setOpen(false); }}
                className="w-full flex items-center justify-between px-5 py-3 hover:bg-[rgba(123,47,255,0.08)] transition-colors text-left">
                <div className="flex items-center gap-3">
                  <span className="font-barlow font-bold text-white" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                    {m.homeTeam.name} {m.homeTeam.score}–{m.awayTeam.score} {m.awayTeam.name}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                    style={{ background: 'rgba(123,47,255,0.15)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>{m.competition}</span>
                </div>
                <span className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{m.date}</span>
              </button>
            ))}
          </motion.div>
        )}
      </div>

      {/* Stats overview */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Possession + stats */}
        <div className="glass-card p-6" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
          <h3 className="text-lg font-bebas gradient-text mb-5" style={{ fontFamily: 'Bebas Neue, cursive' }}>MATCH STATS</h3>
          <div className="space-y-4">
            <StatComparisonBar label="Possession %" home={match.possession.home} away={match.possession.away} />
            <StatComparisonBar label="Pass Accuracy %" home={match.passAccuracy.home} away={match.passAccuracy.away} />
            <StatComparisonBar label="Shots" home={match.shots.home} away={match.shots.away} />
            <StatComparisonBar label="On Target" home={match.shotsOnTarget.home} away={match.shotsOnTarget.away} />
            <StatComparisonBar label="Corners" home={match.corners.home} away={match.corners.away} />
          </div>
          <div className="flex justify-between mt-4 pt-4 border-t border-[rgba(255,255,255,0.05)]">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: '#00ff87', boxShadow: '0 0 8px #00ff87' }} />
              <span className="text-xs font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{match.homeTeam.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{match.awayTeam.name}</span>
              <div className="w-3 h-3 rounded-full" style={{ background: '#00d4ff', boxShadow: '0 0 8px #00d4ff' }} />
            </div>
          </div>
        </div>

        {/* xG bars */}
        <div className="glass-card p-6" style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
          <h3 className="text-lg font-bebas neon-text-cyan mb-5" style={{ fontFamily: 'Bebas Neue, cursive' }}>xG BREAKDOWN</h3>
          <div className="space-y-4 mb-6">
            {[match.homeTeam, match.awayTeam].map((team, idx) => (
              <div key={team.name}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{team.name}</span>
                  <span className="text-2xl font-bebas" style={{ color: idx === 0 ? '#00ff87' : '#00d4ff', fontFamily: 'Bebas Neue, cursive' }}>
                    {match.xG[idx === 0 ? 'home' : 'away'].toFixed(2)} xG
                  </span>
                </div>
                <div className="h-2 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(match.xG[idx === 0 ? 'home' : 'away'] / 5) * 100}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: idx * 0.2 }}
                    className="h-full rounded-full"
                    style={{ background: idx === 0 ? '#00ff87' : '#00d4ff', boxShadow: `0 0 10px ${idx === 0 ? '#00ff87' : '#00d4ff'}66` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <h4 className="text-sm font-bebas text-gray-400 mb-3" style={{ fontFamily: 'Bebas Neue, cursive' }}>STAT BREAKDOWN</h4>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={matchBarData} barGap={4}>
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#6b7280', fontFamily: 'DM Mono, monospace' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="home" name={match.homeTeam.name} fill="#00ff87" radius={[4, 4, 0, 0]} />
              <Bar dataKey="away" name={match.awayTeam.name} fill="#00d4ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Heatmap */}
      <div className="glass-card p-6" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
        <h3 className="text-xl font-bebas gradient-text mb-6" style={{ fontFamily: 'Bebas Neue, cursive' }}>PITCH HEATMAP</h3>
        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div>
            <div className="flex items-center justify-between mb-3">
              <PitchHeatmap
                strongZones={match.heatmap.strongZones}
                weakZones={match.heatmap.weakZones}
                width={300}
                height={188}
              />
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full" style={{ background: '#00ff87', boxShadow: '0 0 6px #00ff87' }} />
                <h4 className="text-sm font-bebas neon-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>WHERE WE SHINED</h4>
              </div>
              <div className="space-y-2">
                {match.heatmap.strongZones.map(zone => (
                  <div key={zone} className="flex items-center gap-2 px-3 py-2 rounded-lg"
                    style={{ background: 'rgba(0,255,135,0.08)', border: '1px solid rgba(0,255,135,0.15)' }}>
                    <span className="text-xs font-mono capitalize text-[#00ff87]" style={{ fontFamily: 'DM Mono, monospace' }}>
                      ↑ {zone.replace(/-/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full" style={{ background: '#ef4444', boxShadow: '0 0 6px #ef4444' }} />
                <h4 className="text-sm font-bebas text-red-400" style={{ fontFamily: 'Bebas Neue, cursive' }}>WHERE WE LACKED</h4>
              </div>
              <div className="space-y-2">
                {match.heatmap.weakZones.map(zone => (
                  <div key={zone} className="flex items-center gap-2 px-3 py-2 rounded-lg"
                    style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                    <span className="text-xs font-mono capitalize text-red-400" style={{ fontFamily: 'DM Mono, monospace' }}>
                      ↓ {zone.replace(/-/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Player report cards */}
      <div className="glass-card p-6" style={{ border: '1px solid rgba(123,47,255,0.2)' }}>
        <h3 className="text-xl font-bebas gradient-text-purple mb-6" style={{ fontFamily: 'Bebas Neue, cursive' }}>PLAYER REPORT CARDS</h3>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {match.playerRatings.map((pr) => (
            <motion.div key={pr.playerId} whileHover={{ y: -4 }}
              className="p-4 rounded-xl flex items-center gap-4"
              style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${gradeColors[pr.grade] || '#6b7280'}33` }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold font-bebas flex-shrink-0"
                style={{ background: `${gradeColors[pr.grade] || '#6b7280'}22`, color: gradeColors[pr.grade] || '#6b7280', fontFamily: 'Bebas Neue, cursive', boxShadow: `0 0 15px ${gradeColors[pr.grade] || '#6b7280'}44` }}>
                {pr.grade}
              </div>
              <div>
                <p className="font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{pr.name}</p>
                <p className="text-xs font-mono" style={{ color: gradeColors[pr.grade], fontFamily: 'DM Mono, monospace' }}>Rating: {pr.rating}/10</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Momentum chart */}
      <div className="glass-card p-6" style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
        <h3 className="text-xl font-bebas neon-text-cyan mb-6" style={{ fontFamily: 'Bebas Neue, cursive' }}>MATCH MOMENTUM</h3>
        <Sparkline data={match.vibesCheck.momentum} color="#00d4ff" height={80} />
        <div className="flex justify-between mt-2">
          <span className="text-[10px] text-gray-600 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>KO</span>
          <span className="text-[10px] text-gray-600 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>HT</span>
          <span className="text-[10px] text-gray-600 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>FT</span>
        </div>
      </div>

      {/* Vibes check */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-purple p-6 relative overflow-hidden"
        style={{ boxShadow: '0 0 40px rgba(123,47,255,0.15)' }}
      >
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #7b2fff, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🔥</span>
            <h3 className="text-xl font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>VIBES CHECK</h3>
            <span className="text-xs px-2 py-0.5 rounded-full font-mono"
              style={{ background: 'rgba(123,47,255,0.3)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>AI SUMMARY</span>
          </div>
          <p className="text-gray-200 text-base leading-relaxed font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif', fontSize: '17px' }}>
            {match.vibesCheck.summary}
          </p>
          <div className="flex gap-4 mt-4">
            {match.goals.slice(0, 3).map((g, i) => (
              <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-lg"
                style={{ background: g.team === 'home' ? 'rgba(0,255,135,0.1)' : 'rgba(0,212,255,0.1)' }}>
                <span className="text-sm">⚽</span>
                <span className="text-xs font-mono font-bold"
                  style={{ color: g.team === 'home' ? '#00ff87' : '#00d4ff', fontFamily: 'DM Mono, monospace' }}>
                  {g.scorer} {g.minute}&apos;
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
