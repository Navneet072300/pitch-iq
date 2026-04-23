import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, AlertTriangle, Activity, Calendar, BarChart3, Zap, Shield } from 'lucide-react';
// players removed
// extended removed

const MATCHWEEKS = 38;

const resultColors = {
  W: { bg: '#00ff87', text: '#0a0a0f', label: 'W' },
  D: { bg: '#f59e0b', text: '#0a0a0f', label: 'D' },
  L: { bg: '#ef4444', text: '#fff', label: 'L' },
  '-': { bg: '#1a1a2e', text: '#444', label: '-' },
};

// Seeded pseudo-random form for determinism
function seedRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function generateTeamForm() {
  const rand = seedRandom(42);
  return Array.from({ length: MATCHWEEKS }, (_, i) => {
    const r = rand();
    if (r < 0.52) return 'W';
    if (r < 0.72) return 'D';
    return 'L';
  });
}

function getRatingColor(rating) {
  if (rating >= 8) return '#00ff87';
  if (rating >= 6.5) return '#f59e0b';
  if (rating >= 1) return '#ef4444';
  return '#1e1e3f';
}

function generatePlayerGridRatings(playerId) {
  const rand = seedRandom(playerId * 97 + 13);
  return Array.from({ length: MATCHWEEKS }, () => {
    const r = rand();
    if (r < 0.15) return 0; // not played
    return +(6 + rand() * 3.2).toFixed(1);
  });
}

const teamForm = generateTeamForm();

const patterns = [
  { icon: AlertTriangle, color: '#ef4444', title: 'Late Conceder', body: 'Squad concedes 71% of goals after the 70th minute — fitness & focus crisis.', stat: '71% goals 70-90\'', tag: 'RISK' },
  { icon: TrendingUp, color: '#00ff87', title: 'Home Fortress', body: 'Win rate at home: 84%. Away form drops to 51% — classic home-comfort syndrome.', stat: '84% home win rate', tag: 'STRENGTH' },
  { icon: Zap, color: '#00d4ff', title: 'Quick Starter', body: 'Score inside 15 mins in 63% of matches. First goal scored = 89% win rate.', stat: '63% early goal rate', tag: 'PATTERN' },
  { icon: TrendingDown, color: '#f59e0b', title: 'Post-UCL Dip', body: 'League form drops by avg 1.8 pts per game the matchweek after a UCL fixture.', stat: '-1.8 pts UCL hangover', tag: 'RISK' },
  { icon: Shield, color: '#7b2fff', title: 'Big Game Hunters', body: 'Record vs Top 6: W8 D3 L2. Only 2 defeats against title rivals all season.', stat: '73% vs Top 6', tag: 'STRENGTH' },
  { icon: Activity, color: '#00ff87', title: 'xG Overperformers', body: 'Scoring 0.4 goals above xG per game — clinical finishing across the squad.', stat: '+0.4 xG margin', tag: 'STRENGTH' },
];

const restRecommendations = {
  1: 'Rotate for next 2 fixtures — load at 91%, injury risk elevated.',
  2: 'Monitor closely. 340 mins in last 10 — on the limit.',
  3: 'No immediate concern. Consistent load management paying off.',
  4: 'Fresh. Can handle back-to-back fixtures comfortably.',
  5: 'Consider rotation in cup — league games must be prioritised.',
};

function FormGrid() {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-3 mb-4">
        <Calendar size={18} className="text-neon-green" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Form DNA — 38 Matchweeks</h3>
        <div className="ml-auto flex gap-2 text-xs">
          {['W', 'D', 'L'].map(r => (
            <span key={r} className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ background: resultColors[r].bg }} />
              <span className="text-gray-400">{r === 'W' ? 'Win' : r === 'D' ? 'Draw' : 'Loss'}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${MATCHWEEKS}, minmax(0, 1fr))` }}>
        {teamForm.map((result, i) => {
          const col = resultColors[result];
          return (
            <div
              key={i}
              className="relative group cursor-pointer"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <motion.div
                className="rounded-sm text-center font-mono font-bold text-[8px] leading-5 h-5 transition-transform"
                style={{ background: col.bg, color: col.text }}
                whileHover={{ scaleY: 1.4, scaleX: 1.1 }}
              >
                {col.label}
              </motion.div>
              <AnimatePresence>
                {hovered === i && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: -8 }}
                    exit={{ opacity: 0 }}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 z-20 pointer-events-none"
                  >
                    <div className="glass-card px-2 py-1 text-xs whitespace-nowrap text-white border border-white/10">
                      <div className="font-bebas text-sm" style={{ color: col.bg }}>GW {i + 1}</div>
                      <div>{result === 'W' ? '3-1 Win' : result === 'D' ? '1-1 Draw' : '0-2 Loss'}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex gap-6 text-sm">
        {['W', 'D', 'L'].map(r => {
          const count = teamForm.filter(x => x === r).length;
          const pct = Math.round((count / MATCHWEEKS) * 100);
          return (
            <div key={r} className="flex items-center gap-2">
              <span style={{ color: resultColors[r].bg }} className="font-bebas text-lg">{count}</span>
              <span className="text-gray-400 text-xs">{r === 'W' ? 'Wins' : r === 'D' ? 'Draws' : 'Losses'} ({pct}%)</span>
            </div>
          );
        })}
        <div className="ml-auto text-gray-400 text-xs">
          Pts: <span className="text-neon-green font-bold">
            {teamForm.filter(x => x === 'W').length * 3 + teamForm.filter(x => x === 'D').length}
          </span>
        </div>
      </div>
    </div>
  );
}

function PatternDetector() {
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-3 mb-4">
        <Zap size={18} className="text-neon-cyan" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Pattern Detector</h3>
        <span className="ml-auto text-xs text-neon-cyan bg-neon-cyan/10 px-2 py-0.5 rounded font-mono">AI INSIGHTS</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {patterns.map((p, i) => {
          const Icon = p.icon;
          const isOpen = expanded === i;
          return (
            <motion.div
              key={i}
              className="rounded-xl border border-white/10 p-4 cursor-pointer hover:border-white/20 transition-colors"
              style={{ background: 'rgba(255,255,255,0.03)' }}
              onClick={() => setExpanded(isOpen ? null : i)}
              layout
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg" style={{ background: p.color + '20' }}>
                  <Icon size={16} style={{ color: p.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bebas text-base text-white">{p.title}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: p.color + '20', color: p.color }}>{p.tag}</span>
                  </div>
                  <div className="text-neon-green font-mono text-xs">{p.stat}</div>
                </div>
              </div>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 pt-3 border-t border-white/10 text-sm text-gray-300">{p.body}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function PlayerHeatmapGrid({ selectedPlayer }) {
  const ratings = generatePlayerGridRatings(selectedPlayer.id);
  const [hovered, setHovered] = useState(null);

  const weeks = Array.from({ length: MATCHWEEKS }, (_, i) => i);
  const cols = 10;

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-3 mb-4">
        <BarChart3 size={18} className="text-neon-purple" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Player Season Heatmap</h3>
        <div className="ml-auto flex gap-2 text-xs text-gray-400">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-neon-green inline-block" /> 8+</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" /> 6.5–7.9</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" /> &lt;6.5</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: '#1e1e3f' }} /> DNP</span>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <img
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(selectedPlayer.name)}&background=0a0a0f&color=00ff87&size=32&bold=true`}
          className="w-8 h-8 rounded-full border border-neon-green/30"
          alt={selectedPlayer.name}
        />
        <div>
          <div className="font-bebas text-base text-white">{selectedPlayer.name}</div>
          <div className="text-xs text-gray-400">{selectedPlayer.team} · {selectedPlayer.position}</div>
        </div>
        <div className="ml-auto text-right">
          <div className="text-neon-green font-mono text-sm font-bold">
            {ratings.filter(r => r > 0).reduce((a, b) => a + b, 0).toFixed(0)} total pts
          </div>
          <div className="text-xs text-gray-400">
            {ratings.filter(r => r > 0).length} apps · avg {(ratings.filter(r => r > 0).reduce((a, b) => a + b, 0) / (ratings.filter(r => r > 0).length || 1)).toFixed(1)}
          </div>
        </div>
      </div>

      <div className="grid gap-1.5 relative" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {weeks.map(i => {
          const rating = ratings[i];
          const color = getRatingColor(rating);
          return (
            <div
              key={i}
              className="relative group"
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            >
              <motion.div
                className="rounded aspect-square cursor-pointer"
                style={{ background: color, opacity: rating === 0 ? 0.3 : 0.85 }}
                whileHover={{ scale: 1.2, opacity: 1 }}
              />
              <AnimatePresence>
                {hovered === i && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: -8 }}
                    exit={{ opacity: 0 }}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 z-20 pointer-events-none"
                  >
                    <div className="glass-card px-2 py-1 text-xs whitespace-nowrap border border-white/10">
                      <div className="font-bebas" style={{ color }}>GW {i + 1}</div>
                      <div className="text-white">{rating === 0 ? 'Did not play' : `Rating: ${rating}`}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InjuryRiskDashboard() {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-3 mb-4">
        <Activity size={18} className="text-red-400" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Injury Risk Dashboard</h3>
        <span className="ml-auto text-xs text-gray-400 font-mono">LOAD MANAGEMENT</span>
      </div>
      <div className="space-y-3">
        {players.slice(0, 8).map(p => {
          const fatigue = playerFatigue[p.id];
          if (!fatigue) return null;
          const riskColor = fatigue.risk === 'red' ? '#ef4444' : fatigue.risk === 'amber' ? '#f59e0b' : '#00ff87';
          const loadPct = Math.min(100, Math.round((fatigue.loadScore / 100) * 100));
          const rec = restRecommendations[p.id] || 'Load within acceptable range. Continue monitoring.';

          return (
            <motion.div
              key={p.id}
              className="rounded-xl p-3 border border-white/10 hover:border-white/20 transition-colors"
              style={{ background: 'rgba(255,255,255,0.03)' }}
              whileHover={{ x: 2 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=0a0a0f&color=00ff87&size=28&bold=true`}
                  className="w-7 h-7 rounded-full border"
                  style={{ borderColor: riskColor + '60' }}
                  alt={p.name}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-barlow font-bold text-white text-sm">{p.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full uppercase"
                      style={{ background: riskColor + '20', color: riskColor }}>
                      {fatigue.risk} risk
                    </span>
                  </div>
                  <div className="text-xs text-gray-400">{fatigue.minutesLast10} mins last 10 games</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm font-bold" style={{ color: riskColor }}>{fatigue.loadScore}</div>
                  <div className="text-[10px] text-gray-500">load score</div>
                </div>
              </div>

              <div className="h-1.5 rounded-full bg-white/5 mb-2">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: riskColor }}
                  initial={{ width: 0 }}
                  animate={{ width: `${loadPct}%` }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <AlertTriangle size={10} style={{ color: riskColor }} />
                <span>{rec}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default function SeasonArc() {
  const [selectedPlayer, setSelectedPlayer] = useState(players[0]);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">📊</span>
          <div>
            <h1 className="font-bebas text-4xl tracking-widest gradient-text">Season Arc</h1>
            <p className="text-gray-400 text-sm">Full campaign DNA · Pattern intelligence · Load management</p>
          </div>
          <div className="ml-auto glass-card px-3 py-1.5 text-xs font-mono text-neon-green">
            2024/25 Season
          </div>
        </div>
      </motion.div>

      {/* Form DNA Grid */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <FormGrid />
      </motion.div>

      {/* Stats vault quick row */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
      >
        {[
          { label: 'Goals Scored', value: 87, color: '#00ff87' },
          { label: 'Goals Conceded', value: 34, color: '#ef4444' },
          { label: 'Clean Sheets', value: 16, color: '#00d4ff' },
          { label: 'xG Overperform', value: '+12.4', color: '#7b2fff' },
        ].map((s, i) => (
          <div key={i} className="glass-card p-4 text-center">
            <div className="font-bebas text-3xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Pattern Detector */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <PatternDetector />
      </motion.div>

      {/* Player selector + heatmap */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <div className="flex flex-wrap gap-2 mb-3">
          {players.slice(0, 10).map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedPlayer(p)}
              className={`px-3 py-1.5 rounded-lg text-sm font-barlow font-medium transition-all ${
                selectedPlayer.id === p.id
                  ? 'bg-neon-green text-dark-900'
                  : 'glass-card text-gray-300 hover:text-white'
              }`}
            >
              {p.name.split(' ').pop()}
            </button>
          ))}
        </div>
        <PlayerHeatmapGrid selectedPlayer={selectedPlayer} />
      </motion.div>

      {/* Injury Risk Dashboard */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <InjuryRiskDashboard />
      </motion.div>
    </div>
  );
}
