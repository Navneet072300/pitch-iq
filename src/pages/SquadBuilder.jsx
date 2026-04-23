import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, TrendingUp, Star, Zap, Calendar, AlertTriangle } from 'lucide-react';
import { formations } from '../data/formations';
// players removed — real player data requires premium API
// extended data removed
import StatBar from '../components/ui/StatBar';
import Sparkline from '../components/ui/Sparkline';
import { useAppStore } from '../store/appStore';

const posColors = { ST: '#ef4444', LW: '#ef4444', RW: '#ef4444', CAM: '#f59e0b', CM: '#f59e0b', CDM: '#f59e0b', AM: '#f59e0b', DM: '#f59e0b', CB: '#3b82f6', LB: '#3b82f6', RB: '#3b82f6', LWB: '#3b82f6', RWB: '#3b82f6', GK: '#8b5cf6', RM: '#ef4444', LM: '#ef4444' };
const riskColors = { green: '#00ff87', amber: '#f59e0b', red: '#ef4444' };

const aiSuggestions = {
  1: { weakPos: 'Right Back', analysis: "Your RB situation is genuinely not it rn. Zero depth, zero quality. The data says upgrade or suffer fr fr 💀", suggestions: [players.find(p => p.id === 6)].filter(Boolean), chemistryScore: 84, overall: 86 },
  2: { weakPos: 'Left Back', analysis: "Left flank is the only thing stopping Madrid from being completely unbeatable. Vinicius needs a proper LB to overlap fr 🔥", suggestions: [players.find(p => p.id === 11)].filter(Boolean), chemistryScore: 91, overall: 91 },
  3: { weakPos: 'Centre Back', analysis: "CB partnership has more questionmarks than answers rn. One injury away from disaster. Data says fix before UCL no cap 💀", suggestions: [players.find(p => p.id === 9), players.find(p => p.id === 14)].filter(Boolean), chemistryScore: 87, overall: 89 },
  4: { weakPos: 'Creative Midfielder', analysis: "Without a proper #10 your attack depends too much on individual brilliance. One creative midfielder = title contender fr", suggestions: [players.find(p => p.id === 10)].filter(Boolean), chemistryScore: 89, overall: 88 },
  5: { weakPos: 'Centre Back', analysis: "Bro the defense ships goals like Amazon ships packages. Elite CB needed immediately no cap 💀", suggestions: [players.find(p => p.id === 14)].filter(Boolean), chemistryScore: 83, overall: 87 },
};

const stressTestResults = {
  'High Press': { win: 48, draw: 28, loss: 24, weakness: "Their pressure will force turnovers — your CB distribution under pressure is the weak link" },
  'Low Block': { win: 62, draw: 24, loss: 14, weakness: "Patient build-up can break them but squad lacks creative options to unlock deep blocks" },
  'Counter-attack': { win: 55, draw: 22, loss: 23, weakness: "Pace in behind on transitions — fullbacks pushed too high for counter-attack vulnerability" },
};

const contractStatus = {
  1: 'expires2026', 2: 'expires2028', 3: 'expires2025', 4: 'expires2027',
  5: 'expires2028', 6: 'expires2025', 7: 'expires2026', 8: 'expires2027',
  9: 'expires2025', 10: 'expires2025', 11: 'expires2028', 12: 'expires2026',
};

const ageStatus = (age) => age >= 30 ? 'too-old' : age >= 24 ? 'prime' : 'young';
const ageColor = { 'too-old': '#ef4444', 'prime': '#00ff87', 'young': '#00d4ff' };

// Chemistry connection lines overlay
function ChemistryPitch({ formation, squad, onLineClick }) {
  const canvasRef = useRef(null);
  const [selectedLine, setSelectedLine] = useState(null);
  const positions = formations[formation]?.positions || [];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !positions.length) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const w = rect.width;
    const h = rect.height;
    const pairs = [[0,4],[1,2],[2,3],[3,4],[5,6],[6,7],[8,9],[9,10],[1,5],[4,7],[6,9]];

    pairs.forEach(([i, j]) => {
      const posA = positions[i];
      const posB = positions[j];
      if (!posA || !posB) return;
      const pid1 = squad[i]?.id || i + 1;
      const pid2 = squad[j]?.id || j + 1;
      const chem = getChemistry(pid1, pid2);
      const color = chem >= 80 ? '#00ff87' : chem >= 65 ? '#f59e0b' : '#ef4444';
      const alpha = 0.25 + (chem / 100) * 0.35;

      const x1 = (posA.x / 100) * w;
      const y1 = (posA.y / 100) * h;
      const x2 = (posB.x / 100) * w;
      const y2 = (posB.y / 100) * h;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = chem >= 80 ? 2 : 1;
      ctx.globalAlpha = alpha;
      ctx.shadowColor = color;
      ctx.shadowBlur = chem >= 80 ? 6 : 2;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    });
  }, [formation, squad, positions]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }} />;
}

export default function SquadBuilder() {
  const [selectedTeam, setSelectedTeam] = useState(teams[0]);
  const [budget, setBudget] = useState(150);
  const [showFix, setShowFix] = useState(false);
  const [dream11, setDream11] = useState(null);
  const [tab, setTab] = useState('overview'); // overview | chemistry | stress | next-season
  const [stressResult, setStressResult] = useState(null);
  const [stressDone, setStressDone] = useState(false);
  const { selectedFormation, setFormation } = useAppStore();

  const teamPlayers = players.filter(p => p.team === selectedTeam.name);
  const suggestion = aiSuggestions[selectedTeam.id] || aiSuggestions[1];
  const formationPositions = formations[selectedFormation]?.positions || [];
  const squad = formationPositions.map((pos, i) => teamPlayers[i] || players[i]);
  const overallChem = Math.round(squad.slice(0,5).reduce((acc, p, i) => acc + (squad[i+1] ? getChemistry(p?.id || i, squad[i+1]?.id || i+1) : 80), 0) / 5);

  const generateDream11 = () => {
    const gk = players.filter(p => p.position === 'GK').sort((a, b) => b.rating - a.rating)[0];
    const defs = players.filter(p => ['CB', 'LB', 'RB'].includes(p.position)).sort((a, b) => b.rating - a.rating).slice(0, 4);
    const mids = players.filter(p => ['CM', 'CDM', 'CAM'].includes(p.position)).sort((a, b) => b.rating - a.rating).slice(0, 3);
    const fwds = players.filter(p => ['ST', 'LW', 'RW'].includes(p.position)).sort((a, b) => b.rating - a.rating).slice(0, 3);
    setDream11([gk, ...defs, ...mids, ...fwds]);
  };

  const runStressTest = () => {
    setStressDone(false);
    setTimeout(() => setStressDone(true), 1200);
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'chemistry', label: 'Chemistry' },
    { id: 'stress', label: 'Stress Test' },
    { id: 'next-season', label: 'Next Season' },
  ];

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #f59e0b, #ef4444)' }} />
          <h1 className="text-4xl font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', background: 'linear-gradient(135deg, #f59e0b, #ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SQUAD BUILDER 2.0</h1>
        </div>
        <p className="text-gray-500 text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>chemistry engine · stress test · transfer planner · next season</p>
      </div>

      {/* Team selector */}
      <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
        {teams.map(team => (
          <motion.button key={team.id} whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }}
            onClick={() => { setSelectedTeam(team); setShowFix(false); setDream11(null); setStressDone(false); }}
            className="flex-shrink-0 px-4 py-2.5 rounded-xl font-bebas text-base transition-all"
            style={{ fontFamily: 'Bebas Neue, cursive', background: selectedTeam.id === team.id ? `${team.color}22` : 'rgba(255,255,255,0.03)', border: `2px solid ${selectedTeam.id === team.id ? team.color : 'rgba(255,255,255,0.06)'}`, color: selectedTeam.id === team.id ? team.color : '#6b7280', boxShadow: selectedTeam.id === team.id ? `0 0 16px ${team.color}44` : 'none' }}>
            {team.shortName}
          </motion.button>
        ))}
      </div>

      {/* Tab nav */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="px-4 py-2 rounded-xl text-sm font-bold font-barlow flex-shrink-0 transition-all"
            style={{ fontFamily: 'Barlow Condensed, sans-serif', background: tab === t.id ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.03)', color: tab === t.id ? '#f59e0b' : '#6b7280', border: `1px solid ${tab === t.id ? 'rgba(245,158,11,0.35)' : 'rgba(255,255,255,0.06)'}` }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: OVERVIEW */}
      {tab === 'overview' && (
        <AnimatePresence mode="wait">
          <motion.div key="overview" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Team stats + strengths */}
            <div className="grid md:grid-cols-3 gap-5">
              <div className="md:col-span-2 glass-card p-5" style={{ border: `1px solid ${selectedTeam.color}33` }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bebas text-white" style={{ fontFamily: 'Bebas Neue, cursive' }}>{selectedTeam.name}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 rounded font-mono" style={{ background: `${selectedTeam.color}22`, color: selectedTeam.color, fontFamily: 'DM Mono, monospace' }}>{selectedTeam.league}</span>
                      <span className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{selectedTeam.formation}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', color: selectedTeam.color }}>{selectedTeam.overallRating}</div>
                    <div className="text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>OVR</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[{ l: 'W', v: selectedTeam.stats.wins, c: '#00ff87' }, { l: 'D', v: selectedTeam.stats.draws, c: '#f59e0b' }, { l: 'L', v: selectedTeam.stats.losses, c: '#ef4444' }].map(s => (
                    <div key={s.l} className="text-center p-2 rounded-xl" style={{ background: `${s.c}11`, border: `1px solid ${s.c}22` }}>
                      <div className="text-2xl font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', color: s.c }}>{s.v}</div>
                      <div className="text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{s.l}</div>
                    </div>
                  ))}
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] text-gray-500 font-mono mb-1.5 uppercase" style={{ fontFamily: 'DM Mono, monospace' }}>Strengths ✅</p>
                    {selectedTeam.strengths.map((s, i) => (
                      <div key={i} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg mb-1" style={{ background: 'rgba(0,255,135,0.05)', border: '1px solid rgba(0,255,135,0.1)' }}>
                        <span className="text-[#00ff87] text-xs font-bold">+</span>
                        <span className="text-xs text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{s}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500 font-mono mb-1.5 uppercase" style={{ fontFamily: 'DM Mono, monospace' }}>Weaknesses ❌</p>
                    {selectedTeam.weaknesses.map((w, i) => (
                      <div key={i} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg mb-1" style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.1)' }}>
                        <span className="text-red-400 text-xs font-bold">–</span>
                        <span className="text-xs text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{w}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="glass-card p-4" style={{ border: '1px solid rgba(0,255,135,0.12)' }}>
                <h3 className="text-sm font-bebas gradient-text mb-3" style={{ fontFamily: 'Bebas Neue, cursive' }}>SEASON STATS</h3>
                <div className="space-y-3">
                  <StatBar label="Points" value={selectedTeam.stats.points} max={114} />
                  <StatBar label="Goals For" value={selectedTeam.stats.goalsFor} max={100} />
                  <StatBar label="Goals Against" value={selectedTeam.stats.goalsAgainst} max={60} color="#ef4444" />
                </div>
                <div className="mt-4 p-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                  <p className="text-[10px] font-bold text-red-400 font-mono mb-1" style={{ fontFamily: 'DM Mono, monospace' }}>WEAK LINK: {selectedTeam.weakestPosition}</p>
                  <p className="text-xs text-gray-500 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>Needs urgent attention next window</p>
                </div>
              </div>
            </div>

            {/* Squad players */}
            {teamPlayers.length > 0 && (
              <div className="glass-card p-5" style={{ border: '1px solid rgba(0,212,255,0.12)' }}>
                <h3 className="text-lg font-bebas neon-text-cyan mb-4" style={{ fontFamily: 'Bebas Neue, cursive' }}>SQUAD OVERVIEW</h3>
                <div className="space-y-2">
                  {teamPlayers.map(player => {
                    const fat = playerFatigue[player.id];
                    return (
                      <motion.div key={player.id} whileHover={{ x: 3 }}
                        className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(0,212,255,0.06)' }}>
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                          style={{ background: `${posColors[player.position] || '#6b7280'}18`, color: posColors[player.position] || '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                          {player.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-white text-sm font-barlow truncate" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{player.name}</p>
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-mono flex-shrink-0"
                              style={{ background: `${posColors[player.position] || '#6b7280'}18`, color: posColors[player.position] || '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                              {player.position}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                            <span>G:{player.stats.goals}</span><span>A:{player.stats.assists}</span><span>xG:{player.stats.xG}</span>
                          </div>
                        </div>
                        {fat && (
                          <div className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ background: riskColors[fat.risk], boxShadow: `0 0 6px ${riskColors[fat.risk]}` }} title={fat.risk} />
                        )}
                        <div className="hidden sm:block w-20 flex-shrink-0">
                          <Sparkline data={player.form} color={player.badge === 'in-form' ? '#00ff87' : player.badge === 'rising' ? '#00d4ff' : '#ef4444'} height={20} />
                        </div>
                        <div className="text-xl font-bebas gradient-text flex-shrink-0" style={{ fontFamily: 'Bebas Neue, cursive' }}>{player.rating}</div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AI Fix + Dream XI */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="glass-card p-5" style={{ border: '1px solid rgba(123,47,255,0.25)', background: 'linear-gradient(135deg, rgba(123,47,255,0.04), rgba(0,212,255,0.02))' }}>
                <div className="flex items-center gap-2 mb-3">
                  <Wand2 size={16} color="#7b2fff" />
                  <h3 className="text-lg font-bebas gradient-text-purple" style={{ fontFamily: 'Bebas Neue, cursive' }}>FIX YOUR SQUAD</h3>
                  <span className="text-[9px] px-1.5 py-0.5 rounded font-mono" style={{ background: 'rgba(123,47,255,0.2)', color: '#7b2fff', fontFamily: 'DM Mono, monospace' }}>AI</span>
                </div>
                <div className="flex gap-2 mb-3 flex-wrap">
                  {[50,100,150,250].map(b => (
                    <button key={b} onClick={() => setBudget(b)} className="px-3 py-1 rounded-lg text-xs font-mono transition-all"
                      style={{ background: budget === b ? 'rgba(0,255,135,0.12)' : 'rgba(255,255,255,0.03)', border: `1px solid ${budget === b ? 'rgba(0,255,135,0.3)' : 'rgba(255,255,255,0.06)'}`, color: budget === b ? '#00ff87' : '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                      €{b}M
                    </button>
                  ))}
                </div>
                {!showFix ? (
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setShowFix(true)}
                    className="w-full py-2.5 rounded-xl font-bebas text-base"
                    style={{ background: 'linear-gradient(135deg, #7b2fff, #00d4ff)', color: '#0a0a0f', fontFamily: 'Bebas Neue, cursive' }}>
                    ANALYZE SQUAD
                  </motion.button>
                ) : (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                    <div className="p-3 rounded-xl" style={{ background: 'rgba(123,47,255,0.1)', border: '1px solid rgba(123,47,255,0.2)' }}>
                      <p className="text-[10px] font-bold text-[#7b2fff] font-mono mb-1" style={{ fontFamily: 'DM Mono, monospace' }}>NEED: {suggestion.weakPos.toUpperCase()}</p>
                      <p className="text-xs text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{suggestion.analysis}</p>
                    </div>
                    {suggestion.suggestions.filter(p => p && parseInt(p.value?.replace(/[€M]/g,'') || 200) <= budget).map(p => p && (
                      <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl"
                        style={{ background: 'rgba(0,255,135,0.04)', border: '1px solid rgba(0,255,135,0.12)' }}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                          style={{ background: `${posColors[p.position] || '#6b7280'}18`, color: posColors[p.position] || '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                          {p.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-white text-sm font-barlow truncate" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{p.name}</p>
                          <p className="text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{p.team} · {p.position} · {p.value}</p>
                        </div>
                        <div className="text-xl font-bebas gradient-text flex-shrink-0" style={{ fontFamily: 'Bebas Neue, cursive' }}>{p.rating}</div>
                      </div>
                    ))}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(0,255,135,0.06)', border: '1px solid rgba(0,255,135,0.12)' }}>
                        <div className="text-3xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>{suggestion.chemistryScore}</div>
                        <div className="text-[9px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>CHEMISTRY</div>
                      </div>
                      <div className="p-3 rounded-xl text-center" style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.12)' }}>
                        <div className="text-3xl font-bebas neon-text-cyan" style={{ fontFamily: 'Bebas Neue, cursive' }}>{suggestion.overall}</div>
                        <div className="text-[9px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>PROJ OVR</div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="glass-card p-5" style={{ border: '1px solid rgba(245,158,11,0.2)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Star size={15} color="#f59e0b" />
                    <h3 className="text-lg font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', color: '#f59e0b' }}>DREAM XI</h3>
                  </div>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={generateDream11}
                    className="px-4 py-1.5 rounded-xl font-bebas text-sm"
                    style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', color: '#0a0a0f', fontFamily: 'Bebas Neue, cursive' }}>
                    GENERATE
                  </motion.button>
                </div>
                {dream11 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-1.5">
                    {dream11.map((p, i) => (
                      <div key={p.id} className="flex items-center gap-2 py-1.5 px-2 rounded-lg"
                        style={{ background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.08)' }}>
                        <span className="text-[10px] font-bold w-4 font-mono text-center" style={{ color: '#f59e0b', fontFamily: 'DM Mono, monospace' }}>{i + 1}</span>
                        <span className="text-[9px] px-1 py-0.5 rounded font-mono" style={{ background: `${posColors[p.position] || '#6b7280'}18`, color: posColors[p.position] || '#6b7280', fontFamily: 'DM Mono, monospace', minWidth: 28, textAlign: 'center' }}>{p.position}</span>
                        <span className="flex-1 text-sm font-bold text-white font-barlow truncate" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{p.name}</span>
                        <span className="text-base font-bebas" style={{ color: '#f59e0b', fontFamily: 'Bebas Neue, cursive' }}>{p.rating}</span>
                      </div>
                    ))}
                    <div className="text-center mt-2 pt-2 border-t border-[rgba(245,158,11,0.1)]">
                      <span className="text-xs text-gray-400 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                        Avg: <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>{(dream11.reduce((a, p) => a + p.rating, 0) / dream11.length).toFixed(1)}</span> — goes absolutely CRAZY fr 🔥
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <div className="flex items-center justify-center h-32 text-gray-600">
                    <p className="text-sm font-mono text-center" style={{ fontFamily: 'DM Mono, monospace' }}>hit generate to build your all-time dream team fr</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Tab: CHEMISTRY */}
      {tab === 'chemistry' && (
        <AnimatePresence mode="wait">
          <motion.div key="chemistry" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {/* Squad chemistry ring */}
            <div className="glass-card p-5 flex items-center gap-6" style={{ border: '1px solid rgba(0,255,135,0.2)' }}>
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                  <motion.circle cx="50" cy="50" r="42" fill="none" stroke="#00ff87" strokeWidth="8"
                    strokeDasharray={`${(overallChem / 100) * 263.9} 263.9`} strokeLinecap="round"
                    initial={{ strokeDasharray: '0 263.9' }}
                    animate={{ strokeDasharray: `${(overallChem / 100) * 263.9} 263.9` }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    style={{ filter: 'drop-shadow(0 0 8px #00ff87)' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>{overallChem}</span>
                  <span className="text-[8px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>CHEM</span>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bebas gradient-text mb-1" style={{ fontFamily: 'Bebas Neue, cursive' }}>SQUAD CHEMISTRY SCORE</h3>
                <p className="text-sm text-gray-400 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                  {overallChem >= 80 ? 'Elite chemistry — this squad plays like they were born together fr fr 🔥' :
                   overallChem >= 65 ? 'Decent chemistry — some strong partnerships, a few rough edges to smooth out' :
                   'Chemistry issues detected — squad needs relationship-building. Some duos are just not clicking ngl 💀'}
                </p>
              </div>
            </div>

            {/* Pitch with chemistry lines */}
            <div className="glass-card overflow-hidden" style={{ border: '1px solid rgba(0,255,135,0.12)' }}>
              <div className="relative" style={{ paddingTop: '62%', background: 'linear-gradient(180deg, #0a1a0f 0%, #061208 100%)' }}>
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="none">
                  <rect x="2" y="2" width="96" height="58" fill="none" stroke="rgba(0,255,135,0.15)" strokeWidth="0.4" />
                  <line x1="50" y1="2" x2="50" y2="60" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                  <circle cx="50" cy="31" r="10" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                  <rect x="30" y="2" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                  <rect x="30" y="46" width="40" height="14" fill="none" stroke="rgba(0,255,135,0.1)" strokeWidth="0.3" />
                </svg>
                <ChemistryPitch formation={selectedFormation} squad={squad} />
                {formationPositions.map((pos, i) => {
                  const p = squad[i];
                  const posColor = posColors[pos.label] || '#6b7280';
                  return (
                    <div key={pos.id} className="absolute flex flex-col items-center" style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%,-50%)', zIndex: 10 }}>
                      <div className="w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center text-[9px] font-bold"
                        style={{ background: `${posColor}22`, border: `2px solid ${posColor}`, boxShadow: `0 0 10px ${posColor}55`, color: posColor, fontFamily: 'DM Mono, monospace' }}>
                        {p ? p.name.split(' ').slice(-1)[0].slice(0, 4).toUpperCase() : pos.label}
                      </div>
                      {p && <div className="mt-0.5 text-[8px] font-bold px-1 rounded" style={{ background: `${posColor}22`, color: posColor, fontFamily: 'DM Mono, monospace' }}>{p.rating}</div>}
                    </div>
                  );
                })}
              </div>
              <div className="p-3 flex items-center gap-4 border-t border-[rgba(0,255,135,0.08)]">
                <div className="flex items-center gap-1.5"><div className="w-4 h-0.5 rounded" style={{ background: '#00ff87' }} /><span className="text-[9px] text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>High chem (80+)</span></div>
                <div className="flex items-center gap-1.5"><div className="w-4 h-0.5 rounded" style={{ background: '#f59e0b' }} /><span className="text-[9px] text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>Medium (65–79)</span></div>
                <div className="flex items-center gap-1.5"><div className="w-4 h-0.5 rounded" style={{ background: '#ef4444' }} /><span className="text-[9px] text-gray-400 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>Low (&lt;65)</span></div>
              </div>
            </div>

            {/* Chemistry highlights */}
            <div className="glass-card p-5" style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
              <h3 className="text-lg font-bebas neon-text-cyan mb-3" style={{ fontFamily: 'Bebas Neue, cursive' }}>CHEMISTRY HIGHLIGHTS</h3>
              <div className="space-y-3">
                {Object.entries(chemistryDetails).map(([key, data]) => {
                  const [id1, id2] = key.split('-').map(Number);
                  const p1 = players.find(p => p.id === id1);
                  const p2 = players.find(p => p.id === id2);
                  if (!p1 || !p2) return null;
                  const chem = getChemistry(id1, id2);
                  const color = chem >= 80 ? '#00ff87' : '#f59e0b';
                  return (
                    <div key={key} className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: `${color}08`, border: `1px solid ${color}20` }}>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-xs font-bold text-white font-barlow truncate" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{p1.name.split(' ').slice(-1)[0]}</span>
                        <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-full" style={{ background: `${color}22`, color, fontFamily: 'DM Mono, monospace' }}>{chem}%</span>
                        <span className="text-xs font-bold text-white font-barlow truncate" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{p2.name.split(' ').slice(-1)[0]}</span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-mono hidden md:block max-w-[200px] truncate" style={{ fontFamily: 'DM Mono, monospace' }}>{data.bestMoment}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Tab: STRESS TEST */}
      {tab === 'stress' && (
        <AnimatePresence mode="wait">
          <motion.div key="stress" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <div className="glass-card p-5" style={{ border: '1px solid rgba(239,68,68,0.2)' }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bebas text-red-400" style={{ fontFamily: 'Bebas Neue, cursive' }}>FORMATION STRESS TEST</h3>
                  <p className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>how does your squad handle different opponent archetypes?</p>
                </div>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={runStressTest}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bebas text-base"
                  style={{ background: 'linear-gradient(135deg, #ef4444, #f59e0b)', color: '#0a0a0f', fontFamily: 'Bebas Neue, cursive' }}>
                  <Zap size={14} />
                  STRESS TEST
                </motion.button>
              </div>

              <AnimatePresence>
                {stressDone && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    {Object.entries(stressTestResults).map(([scenario, result], i) => (
                      <motion.div key={scenario}
                        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.12 }}
                        className="p-4 rounded-xl"
                        style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>vs {scenario}</span>
                          <span className="text-xs font-mono text-gray-500" style={{ fontFamily: 'DM Mono, monospace' }}>{result.win + result.draw + result.loss} scenarios</span>
                        </div>
                        <div className="flex gap-0.5 h-2 rounded-full overflow-hidden mb-1.5">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${result.win}%` }}
                            transition={{ duration: 1, ease: 'easeOut', delay: i * 0.1 }}
                            style={{ background: '#00ff87', boxShadow: '0 0 6px #00ff8766' }} />
                          <motion.div initial={{ width: 0 }} animate={{ width: `${result.draw}%` }}
                            transition={{ duration: 1, ease: 'easeOut', delay: i * 0.1 + 0.1 }}
                            style={{ background: '#f59e0b' }} />
                          <motion.div initial={{ width: 0 }} animate={{ width: `${result.loss}%` }}
                            transition={{ duration: 1, ease: 'easeOut', delay: i * 0.1 + 0.2 }}
                            style={{ background: '#ef4444' }} />
                        </div>
                        <div className="flex gap-4 text-[10px] font-mono mb-2" style={{ fontFamily: 'DM Mono, monospace' }}>
                          <span style={{ color: '#00ff87' }}>W {result.win}%</span>
                          <span style={{ color: '#f59e0b' }}>D {result.draw}%</span>
                          <span style={{ color: '#ef4444' }}>L {result.loss}%</span>
                        </div>
                        <p className="text-xs text-gray-400 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                          <span className="text-yellow-400">⚠️ </span>{result.weakness}
                        </p>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
              {!stressDone && (
                <div className="flex items-center justify-center h-24 text-gray-600">
                  <p className="text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>hit stress test to see how your squad performs fr</p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Tab: NEXT SEASON */}
      {tab === 'next-season' && (
        <AnimatePresence mode="wait">
          <motion.div key="next-season" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <div className="glass-card p-5" style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
              <div className="flex items-center gap-2 mb-5">
                <Calendar size={16} color="#00d4ff" />
                <h3 className="text-xl font-bebas neon-text-cyan" style={{ fontFamily: 'Bebas Neue, cursive' }}>NEXT SEASON PLANNER</h3>
              </div>
              <div className="space-y-2">
                {players.filter(p => p.team === selectedTeam.name || teamPlayers.length === 0).slice(0, 8).map(p => {
                  const contract = contractStatus[p.id] || 'expires2027';
                  const isExpiring = contract === 'expires2025' || contract === 'expires2026';
                  const ageS = ageStatus(p.age);
                  const fat = playerFatigue[p.id];
                  return (
                    <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(0,212,255,0.06)' }}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
                        style={{ background: `${posColors[p.position] || '#6b7280'}15`, color: posColors[p.position] || '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                        {p.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-bold text-white font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{p.name}</p>
                          {isExpiring && <span className="text-[8px] px-1.5 py-0.5 rounded font-mono" style={{ background: 'rgba(245,158,11,0.2)', color: '#f59e0b', fontFamily: 'DM Mono, monospace' }}>⏰ {contract.replace('expires', 'EXP ')}</span>}
                          <span className="text-[8px] px-1.5 py-0.5 rounded font-mono"
                            style={{ background: `${ageColor[ageS]}18`, color: ageColor[ageS], fontFamily: 'DM Mono, monospace' }}>
                            {ageS === 'too-old' ? '📉 AGING' : ageS === 'prime' ? '🔥 PRIME' : '🌱 YOUNG'} {p.age}
                          </span>
                          {fat && fat.risk === 'red' && <span className="text-[8px] px-1.5 py-0.5 rounded font-mono" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontFamily: 'DM Mono, monospace' }}>⚡ HIGH LOAD</span>}
                        </div>
                        <p className="text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{p.position} · Rating: {p.rating}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-base font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', color: ageColor[ageS] }}>{p.value}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="glass-card p-5" style={{ border: '1px solid rgba(123,47,255,0.2)', background: 'rgba(123,47,255,0.04)' }}>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🤖</span>
                <div>
                  <p className="font-bold text-white font-bebas text-lg mb-1" style={{ fontFamily: 'Bebas Neue, cursive' }}>AI RECOMMENDATION</p>
                  <p className="text-sm text-gray-300 font-barlow" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                    Your biggest need next season is a <span className="text-[#00ff87] font-bold">{selectedTeam.weakestPosition}</span>. Current option rated <span className="text-red-400">6.2 avg</span> — well below squad standard.
                    Contract concerns at 2 positions could mean free transfers available. Prioritize extending <span className="text-[#00d4ff]">your best performers</span> before window opens fr fr.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
