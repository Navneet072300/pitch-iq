import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Target, Shield, TrendingUp, Users, ChevronRight } from 'lucide-react';
// players removed
// extended removed

const fixtures = [
  { id: 0, home: 'Arsenal', away: 'Man City', competition: 'Premier League', date: 'GW32', badge: '🔴' },
  { id: 1, home: 'Real Madrid', away: 'Barcelona', competition: 'La Liga', date: 'GW28', badge: '⚪' },
  { id: 2, home: 'Liverpool', away: 'Man Utd', competition: 'Premier League', date: 'GW33', badge: '🔴' },
];

const clashCategories = [
  { key: 'pressing', label: 'Pressing Intensity', icon: Zap, color: '#00ff87' },
  { key: 'build', label: 'Build-up Quality', icon: TrendingUp, color: '#00d4ff' },
  { key: 'defense', label: 'Defensive Line', icon: Shield, color: '#7b2fff' },
  { key: 'transition', label: 'Transition Speed', icon: ChevronRight, color: '#f59e0b' },
  { key: 'setpiece', label: 'Set Piece Threat', icon: Target, color: '#ef4444' },
];

const mockClashScores = [
  { pressing: [72, 85], build: [88, 74], defense: [81, 79], transition: [76, 90], setpiece: [83, 68] },
  { pressing: [90, 77], build: [82, 91], defense: [74, 86], transition: [88, 83], setpiece: [70, 75] },
  { pressing: [78, 65], build: [85, 70], defense: [88, 73], transition: [80, 72], setpiece: [76, 80] },
];

const keyBattleZones = [
  [
    { zone: 'Left Half-Space', edge: 'Arsenal', reason: 'Saka dominates this corridor vs most right backs' },
    { zone: 'High Press Line', edge: 'Man City', reason: 'City\'s press triggers more turnovers per 90' },
    { zone: 'Box Deliveries', edge: 'Arsenal', reason: 'More crosses completed per game, better conversion' },
  ],
  [
    { zone: 'Right Wing', edge: 'Real Madrid', reason: 'Vinicius causes chaos in 1v1 situations' },
    { zone: 'Midfield Press', edge: 'Barcelona', reason: 'Pedri-Frenkie pivot outpresses in tight spaces' },
    { zone: 'Penalty Box', edge: 'Real Madrid', reason: 'Mbappé movement creates space for crosses' },
  ],
  [
    { zone: 'High Press', edge: 'Liverpool', reason: 'Klopp press disrupts United\'s build-up' },
    { zone: 'Wide Areas', edge: 'Liverpool', reason: 'Salah/Díaz width stretches United\'s flat 4-4-2' },
    { zone: 'Second Balls', edge: 'Man Utd', reason: 'United win aerial duels at higher rate' },
  ],
];

const matchups = [
  [
    { player1Id: 4, player2Id: 6, context: 'Saka vs Rashford — inverted duel on right half-space' },
    { player1Id: 5, player2Id: 10, context: 'Rodri vs Rice — midfield engine room battle' },
    { player1Id: 1, player2Id: 9, context: 'Haaland vs Van Dijk — the striker vs sweeper showdown' },
  ],
  [
    { player1Id: 2, player2Id: 15, context: 'Mbappé vs Yamal — generational pace on opposite flanks' },
    { player1Id: 3, player2Id: 16, context: 'Bellingham vs Pedri — box-to-box master class' },
    { player1Id: 17, player2Id: 19, context: 'Kane vs Vinicius — striker hunts, winger counter-attacks' },
  ],
  [
    { player1Id: 12, player2Id: 11, context: 'Salah vs Rice — England internationals clash' },
    { player1Id: 3, player2Id: 5, context: 'Bellingham vs Rodri — when worlds collide' },
    { player1Id: 1, player2Id: 9, context: 'Haaland vs Van Dijk — the rematch' },
  ],
];

function WinProbabilityDial({ probs, homeTeam, awayTeam }) {
  const { win, draw, loss } = probs;
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const size = 200;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const cx = size / 2, cy = size / 2, r = 80;
    const startAngle = Math.PI;
    const total = 360;

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0);
    ctx.strokeStyle = '#1e1e3f';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Win segment (green)
    const winAngle = (win / 100) * Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, Math.PI + winAngle);
    ctx.strokeStyle = '#00ff87';
    ctx.lineWidth = 14;
    ctx.shadowColor = '#00ff87';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw segment (amber)
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI + winAngle, Math.PI + winAngle + (draw / 100) * Math.PI);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 14;
    ctx.stroke();

    // Loss segment (red)
    const lossStart = Math.PI + winAngle + (draw / 100) * Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, r, lossStart, 2 * Math.PI);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 14;
    ctx.stroke();

    // Center text
    ctx.fillStyle = '#00ff87';
    ctx.font = `bold 28px 'Bebas Neue', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`${win}%`, cx, cy - 6);
    ctx.fillStyle = '#9ca3af';
    ctx.font = `11px 'Barlow Condensed', sans-serif`;
    ctx.fillText('WIN PROB', cx, cy + 12);

  }, [probs]);

  return (
    <div className="flex flex-col items-center gap-2">
      <canvas ref={canvasRef} />
      <div className="flex gap-4 text-xs">
        <div className="text-center">
          <div className="text-neon-green font-mono font-bold text-base">{win}%</div>
          <div className="text-gray-500">Home Win</div>
        </div>
        <div className="text-center">
          <div className="text-amber-400 font-mono font-bold text-base">{draw}%</div>
          <div className="text-gray-500">Draw</div>
        </div>
        <div className="text-center">
          <div className="text-red-400 font-mono font-bold text-base">{loss}%</div>
          <div className="text-gray-500">Away Win</div>
        </div>
      </div>
    </div>
  );
}

function TacticalClashBar({ label, scores, color, icon: Icon }) {
  const [home, away] = scores;
  const edge = home > away ? 'home' : away > home ? 'away' : 'even';

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5 text-sm">
          <Icon size={13} style={{ color }} />
          <span className="text-gray-300 font-barlow">{label}</span>
        </div>
        <div className="text-xs font-mono text-gray-400">{home} vs {away}</div>
      </div>
      <div className="flex gap-0.5 h-2.5 rounded-full overflow-hidden">
        <motion.div
          className="rounded-l-full"
          style={{ background: color, width: `${home}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${home}%` }}
          transition={{ duration: 0.7 }}
        />
        <div className="flex-1 bg-white/5" />
        <motion.div
          className="rounded-r-full bg-white/30"
          style={{ width: `${away}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${away}%` }}
          transition={{ duration: 0.7, delay: 0.1 }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
        <span>Home</span><span>Away</span>
      </div>
    </div>
  );
}

function PlayerMatchupCard({ matchup, teams }) {
  const p1 = players.find(p => p.id === matchup.player1Id);
  const p2 = players.find(p => p.id === matchup.player2Id);
  if (!p1 || !p2) return null;

  return (
    <div className="rounded-xl border border-white/10 p-4" style={{ background: 'rgba(255,255,255,0.03)' }}>
      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 text-center">
          <img
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(p1.name)}&background=001a0d&color=00ff87&size=44&bold=true`}
            className="w-11 h-11 rounded-full border-2 border-neon-green/40 mx-auto mb-1"
            alt={p1.name}
          />
          <div className="text-white text-sm font-bebas">{p1.name}</div>
          <div className="text-xs text-gray-400">{p1.position} · {p1.rating}</div>
        </div>
        <div className="text-neon-cyan font-bebas text-xl">VS</div>
        <div className="flex-1 text-center">
          <img
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(p2.name)}&background=001520&color=00d4ff&size=44&bold=true`}
            className="w-11 h-11 rounded-full border-2 border-neon-cyan/40 mx-auto mb-1"
            alt={p2.name}
          />
          <div className="text-white text-sm font-bebas">{p2.name}</div>
          <div className="text-xs text-gray-400">{p2.position} · {p2.rating}</div>
        </div>
      </div>
      <div className="text-xs text-gray-400 text-center border-t border-white/10 pt-2">{matchup.context}</div>
    </div>
  );
}

export default function PreMatch() {
  const [fixtureIdx, setFixtureIdx] = useState(0);
  const fixture = fixtures[fixtureIdx];
  const pred = predictions[fixtureIdx] || predictions[0];
  const clashScores = mockClashScores[fixtureIdx];
  const zones = keyBattleZones[fixtureIdx];
  const matchupList = matchups[fixtureIdx];

  const probs = pred?.winProbability || { win: 52, draw: 24, loss: 24 };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">🔮</span>
          <div>
            <h1 className="font-bebas text-4xl tracking-widest text-neon-cyan">Pre-Match Intel</h1>
            <p className="text-gray-400 text-sm">Tactical clash scores · Matchup spotlight · Win probability engine</p>
          </div>
        </div>
      </motion.div>

      {/* Fixture selector */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}
        className="flex flex-wrap gap-2">
        {fixtures.map((f, i) => (
          <button
            key={f.id}
            onClick={() => setFixtureIdx(i)}
            className={`px-4 py-2 rounded-xl font-barlow font-semibold text-sm transition-all ${
              fixtureIdx === i
                ? 'bg-neon-cyan text-dark-900'
                : 'glass-card text-gray-300 hover:text-white'
            }`}
          >
            {f.badge} {f.home} vs {f.away}
          </button>
        ))}
      </motion.div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Win Probability + Clash Scores */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-1 space-y-4"
        >
          <div className="glass-card p-5">
            <h3 className="font-bebas text-xl tracking-wider text-white mb-4">Win Probability</h3>
            <WinProbabilityDial probs={probs} homeTeam={fixture.home} awayTeam={fixture.away} />
          </div>

          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={16} className="text-neon-green" />
              <h3 className="font-bebas text-xl tracking-wider text-white">Tactical Clash Scores</h3>
            </div>
            {clashCategories.map(cat => (
              <TacticalClashBar
                key={cat.key}
                label={cat.label}
                scores={clashScores[cat.key]}
                color={cat.color}
                icon={cat.icon}
              />
            ))}
          </div>
        </motion.div>

        {/* Key battle zones + matchups */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="lg:col-span-2 space-y-4"
        >
          {/* Key battle zones */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Target size={16} className="text-neon-purple" />
              <h3 className="font-bebas text-xl tracking-wider text-white">Key Battle Zones</h3>
            </div>
            <div className="relative bg-[#0d2a14] rounded-xl overflow-hidden" style={{ paddingBottom: '62%' }}>
              {/* Pitch markings */}
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 62" preserveAspectRatio="none">
                <rect width="100" height="62" fill="#0d2a14" />
                <rect x="2" y="2" width="96" height="58" rx="1" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
                <line x1="50" y1="2" x2="50" y2="60" stroke="#1e4a2a" strokeWidth="0.5" />
                <circle cx="50" cy="31" r="9" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
                <rect x="2" y="16" width="16" height="30" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
                <rect x="82" y="16" width="16" height="30" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
                <rect x="2" y="23" width="7" height="16" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
                <rect x="91" y="23" width="7" height="16" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
              </svg>

              {/* Battle zone markers */}
              {zones.map((zone, i) => {
                const positions = [
                  { left: '20%', top: '30%' },
                  { left: '50%', top: '55%' },
                  { left: '75%', top: '20%' },
                ];
                const edgeColor = zone.edge === fixture.home ? '#00ff87' : '#00d4ff';
                return (
                  <div
                    key={i}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                    style={{ left: positions[i].left, top: positions[i].top }}
                  >
                    <motion.div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-xs font-bold border-2 text-center leading-tight"
                      style={{
                        background: edgeColor + '20',
                        borderColor: edgeColor,
                        color: edgeColor,
                        fontSize: '9px',
                      }}
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
                    >
                      ZONE {i + 1}
                    </motion.div>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none w-44">
                      <div className="glass-card p-2 text-xs border border-white/10">
                        <div className="font-bebas text-sm mb-0.5" style={{ color: edgeColor }}>{zone.zone}</div>
                        <div className="text-gray-300">{zone.reason}</div>
                        <div className="mt-1 text-[10px]" style={{ color: edgeColor }}>Edge: {zone.edge}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 space-y-2">
              {zones.map((zone, i) => {
                const edgeColor = zone.edge === fixture.home ? '#00ff87' : '#00d4ff';
                return (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <span className="font-mono text-xs px-1.5 py-0.5 rounded" style={{ background: edgeColor + '20', color: edgeColor }}>
                      Z{i + 1}
                    </span>
                    <div>
                      <span className="font-barlow font-semibold text-white">{zone.zone}</span>
                      <span className="text-gray-400 ml-2 text-xs">{zone.reason}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Player matchups */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Users size={16} className="text-amber-400" />
              <h3 className="font-bebas text-xl tracking-wider text-white">Player Matchup Spotlight</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {matchupList.map((m, i) => (
                <PlayerMatchupCard key={i} matchup={m} teams={[fixture.home, fixture.away]} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Key factor card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="glass-card-cyan p-5"
      >
        <div className="flex items-start gap-3">
          <div className="text-3xl">🎯</div>
          <div>
            <div className="font-bebas text-xl text-neon-cyan tracking-wider mb-1">Key Factor</div>
            <div className="text-gray-300 text-sm">{pred?.keyFactor || 'Midfield control will dictate this match. The team that wins the second balls and dominates the press will create the most clear-cut opportunities.'}</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
