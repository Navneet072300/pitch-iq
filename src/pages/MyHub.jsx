import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Star, Shield, Crosshair, Plus, X, Clock, TrendingUp, TrendingDown, Zap, ChevronRight, Check } from 'lucide-react';
import { useAppStore } from '../store/appStore';
// players removed
// extended removed

const teams = ['Arsenal', 'Real Madrid', 'Man City', 'Liverpool', 'Barcelona', 'Bayern Munich', 'PSG', 'Juventus', 'Inter Milan', 'AC Milan'];

const myResults = [
  { opp: 'Liverpool', result: 'W', score: '3-2', venue: 'H', competition: 'PL' },
  { opp: 'Man City', result: 'D', score: '1-1', venue: 'A', competition: 'PL' },
  { opp: 'Chelsea', result: 'W', score: '2-0', venue: 'H', competition: 'PL' },
  { opp: 'Tottenham', result: 'W', score: '4-1', venue: 'H', competition: 'FAC' },
  { opp: 'Man Utd', result: 'L', score: '0-1', venue: 'A', competition: 'PL' },
];

const upcomingFixtures = [
  { opp: 'Tottenham', date: 'Apr 27', venue: 'H', competition: 'PL', difficulty: 3 },
  { opp: 'Man City', date: 'May 3', venue: 'A', competition: 'PL', difficulty: 5 },
  { opp: 'Chelsea', date: 'May 11', venue: 'H', competition: 'PL', difficulty: 3 },
];

const alertTypes = [
  { key: 'goal', label: 'Goal Alert', icon: '⚽', color: '#00ff87' },
  { key: 'injury', label: 'Injury Update', icon: '🏥', color: '#ef4444' },
  { key: 'lineup', label: 'Team Sheet', icon: '📋', color: '#00d4ff' },
  { key: 'transfer', label: 'Transfer News', icon: '💰', color: '#f59e0b' },
  { key: 'form', label: 'Form Alert', icon: '📈', color: '#7b2fff' },
];

const resultColors = { W: '#00ff87', D: '#f59e0b', L: '#ef4444' };
const difficultyColors = ['', '#00ff87', '#7bc47f', '#f59e0b', '#f87171', '#ef4444'];

function TeamSelector({ myTeam, setMyTeam }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-4 py-2 glass-card rounded-xl text-sm font-barlow font-semibold text-white hover:border-white/20 transition-colors"
      >
        <Shield size={14} className="text-neon-green" />
        {myTeam}
        <ChevronRight size={12} className={`text-gray-400 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full left-0 mt-2 glass-card border border-white/10 rounded-xl overflow-hidden z-20 min-w-[160px]"
          >
            {teams.map(t => (
              <button
                key={t}
                onClick={() => { setMyTeam(t); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-sm font-barlow transition-colors ${
                  myTeam === t ? 'text-neon-green bg-neon-green/10' : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {myTeam === t && <Check size={12} className="inline mr-2 text-neon-green" />}
                {t}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MyTeamHub({ myTeam }) {
  const recentForm = myResults.slice(0, 5);
  const pts = recentForm.reduce((acc, r) => acc + (r.result === 'W' ? 3 : r.result === 'D' ? 1 : 0), 0);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-3 mb-4">
        <Shield size={18} className="text-neon-green" />
        <h3 className="font-bebas text-xl tracking-wider text-white">{myTeam} Hub</h3>
        <div className="ml-auto flex gap-1">
          {recentForm.map((r, i) => (
            <span
              key={i}
              className="w-6 h-6 rounded text-[10px] font-bold flex items-center justify-center"
              style={{ background: resultColors[r.result] + '30', color: resultColors[r.result], border: `1px solid ${resultColors[r.result]}40` }}
            >
              {r.result}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Position', value: '2nd', color: '#00d4ff' },
          { label: 'Points', value: 71, color: '#00ff87' },
          { label: 'Last 5 Pts', value: pts, color: '#f59e0b' },
        ].map((s, i) => (
          <div key={i} className="text-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
            <div className="font-bebas text-2xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <h4 className="text-xs text-gray-500 font-mono mb-3">RECENT RESULTS</h4>
      <div className="space-y-2 mb-5">
        {myResults.map((r, i) => (
          <div key={i} className="flex items-center gap-3 text-sm">
            <span className="w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center flex-shrink-0"
              style={{ background: resultColors[r.result] + '30', color: resultColors[r.result] }}>
              {r.result}
            </span>
            <span className="text-gray-300 flex-1 font-barlow">{myTeam} vs {r.opp}</span>
            <span className="font-mono text-white text-xs">{r.score}</span>
            <span className="text-xs text-gray-600">{r.venue} · {r.competition}</span>
          </div>
        ))}
      </div>

      <h4 className="text-xs text-gray-500 font-mono mb-3">UPCOMING FIXTURES</h4>
      <div className="space-y-2">
        {upcomingFixtures.map((f, i) => (
          <div key={i} className="flex items-center gap-3 text-sm">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, d) => (
                <div key={d} className="w-2 h-2 rounded-full"
                  style={{ background: d < f.difficulty ? difficultyColors[f.difficulty] : 'rgba(255,255,255,0.1)' }}
                />
              ))}
            </div>
            <span className="text-gray-300 flex-1 font-barlow">{myTeam} vs {f.opp}</span>
            <span className="text-xs text-gray-500">{f.venue} · {f.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AlertBuilder() {
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'goal', target: 'Haaland', enabled: true },
    { id: 2, type: 'injury', target: 'Saka', enabled: true },
    { id: 3, type: 'lineup', target: 'Arsenal', enabled: false },
  ]);
  const [adding, setAdding] = useState(false);
  const [newType, setNewType] = useState('goal');
  const [newTarget, setNewTarget] = useState('');

  const handleAdd = () => {
    if (!newTarget.trim()) return;
    setAlerts(a => [...a, { id: Date.now(), type: newType, target: newTarget, enabled: true }]);
    setNewTarget('');
    setAdding(false);
  };

  const toggleAlert = (id) => {
    setAlerts(a => a.map(al => al.id === id ? { ...al, enabled: !al.enabled } : al));
  };

  const removeAlert = (id) => {
    setAlerts(a => a.filter(al => al.id !== id));
  };

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Bell size={16} className="text-neon-cyan" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Custom Alerts</h3>
        <button
          onClick={() => setAdding(true)}
          className="ml-auto flex items-center gap-1 px-3 py-1.5 rounded-lg bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 text-xs font-barlow font-semibold hover:bg-neon-cyan/30 transition-colors"
        >
          <Plus size={12} /> New Alert
        </button>
      </div>

      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-4"
          >
            <div className="p-4 rounded-xl border border-neon-cyan/20" style={{ background: 'rgba(0,212,255,0.05)' }}>
              <div className="text-xs text-gray-400 font-mono mb-3">NEW ALERT</div>
              <div className="flex flex-wrap gap-2 mb-3">
                {alertTypes.map(at => (
                  <button
                    key={at.key}
                    onClick={() => setNewType(at.key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-barlow font-medium transition-all ${
                      newType === at.key
                        ? 'text-white'
                        : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                    style={newType === at.key ? { background: at.color + '30', border: `1px solid ${at.color}50`, color: at.color } : {}}
                  >
                    {at.icon} {at.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Player or team name..."
                  value={newTarget}
                  onChange={e => setNewTarget(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAdd()}
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-neon-cyan/40"
                />
                <button onClick={handleAdd} className="px-4 py-2 rounded-lg bg-neon-cyan text-dark-900 text-sm font-barlow font-bold">Add</button>
                <button onClick={() => setAdding(false)} className="px-3 py-2 rounded-lg glass-card text-gray-400 hover:text-white text-sm">✕</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        {alerts.map((alert, i) => {
          const alertType = alertTypes.find(at => at.key === alert.type) || alertTypes[0];
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-3 p-3 rounded-xl border border-white/10 hover:border-white/20 transition-colors"
            >
              <span className="text-lg">{alertType.icon}</span>
              <div className="flex-1">
                <div className="text-white text-sm font-barlow font-medium">{alert.target}</div>
                <div className="text-xs" style={{ color: alertType.color }}>{alertType.label}</div>
              </div>
              <button
                onClick={() => toggleAlert(alert.id)}
                className={`relative w-10 h-5 rounded-full transition-colors ${alert.enabled ? 'bg-neon-green' : 'bg-white/10'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${alert.enabled ? 'left-5' : 'left-0.5'}`} />
              </button>
              <button onClick={() => removeAlert(alert.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function RivalTracker({ myTeam }) {
  const [timeLeft, setTimeLeft] = useState({ days: 12, hours: 7, mins: 34, secs: 21 });
  const rivalRaw = rivalData?.[myTeam] || {
    rival: 'Tottenham',
    weakZones: ['Left Half-Space', 'Set Pieces'],
    h2hRecord: { wins: 8, draws: 3, losses: 4 },
    nextDerby: '2025-05-03',
    howToBeat: 'Press their CBs early, exploit the right channel, and target set pieces.',
    weakestZoneThisSeason: 'Right Back',
  };
  const rival = {
    ...rivalRaw,
    h2hRecord: {
      w: rivalRaw.h2hRecord.wins ?? rivalRaw.h2hRecord.w ?? 8,
      d: rivalRaw.h2hRecord.draws ?? rivalRaw.h2hRecord.d ?? 3,
      l: rivalRaw.h2hRecord.losses ?? rivalRaw.h2hRecord.l ?? 4,
    },
    howToBeatList: typeof rivalRaw.howToBeat === 'string'
      ? rivalRaw.howToBeat.split('. ').filter(Boolean)
      : rivalRaw.howToBeat,
    weakZones: rivalRaw.weakZones.map(z => z.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())),
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(t => {
        let { days, hours, mins, secs } = t;
        secs--;
        if (secs < 0) { secs = 59; mins--; }
        if (mins < 0) { mins = 59; hours--; }
        if (hours < 0) { hours = 23; days--; }
        if (days < 0) return t;
        return { days, hours, mins, secs };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const total = rival.h2hRecord.w + rival.h2hRecord.d + rival.h2hRecord.l || 1;

  return (
    <div className="glass-card-purple p-5">
      <div className="flex items-center gap-2 mb-4">
        <Crosshair size={16} className="text-neon-purple" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Rival Tracker</h3>
        <span className="ml-auto text-neon-purple font-bebas text-lg">{myTeam} vs {rival.rival}</span>
      </div>

      {/* Countdown */}
      <div className="rounded-xl p-4 mb-4 text-center" style={{ background: 'rgba(123,47,255,0.1)', border: '1px solid rgba(123,47,255,0.3)' }}>
        <div className="text-xs text-gray-500 font-mono mb-2">NEXT DERBY</div>
        <div className="flex justify-center gap-4">
          {[
            { val: timeLeft.days, label: 'DAYS' },
            { val: timeLeft.hours, label: 'HRS' },
            { val: timeLeft.mins, label: 'MIN' },
            { val: timeLeft.secs, label: 'SEC' },
          ].map(({ val, label }) => (
            <div key={label} className="text-center">
              <div className="font-bebas text-3xl text-neon-purple leading-none">{String(val).padStart(2, '0')}</div>
              <div className="text-[10px] text-gray-600 font-mono">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* H2H Record */}
      <div className="mb-4">
        <div className="text-xs text-gray-500 font-mono mb-2">HEAD-TO-HEAD (last {total})</div>
        <div className="flex gap-2 h-3 rounded-full overflow-hidden">
          <div className="bg-neon-green rounded-l-full" style={{ width: `${(rival.h2hRecord.w / total) * 100}%` }} />
          <div className="bg-amber-400" style={{ width: `${(rival.h2hRecord.d / total) * 100}%` }} />
          <div className="bg-red-500 rounded-r-full" style={{ width: `${(rival.h2hRecord.l / total) * 100}%` }} />
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span className="text-neon-green">{rival.h2hRecord.w}W</span>
          <span className="text-amber-400">{rival.h2hRecord.d}D</span>
          <span className="text-red-400">{rival.h2hRecord.l}L</span>
        </div>
      </div>

      {/* How to beat */}
      <div className="mb-4">
        <div className="text-xs text-gray-500 font-mono mb-2">HOW TO BEAT {rival.rival.toUpperCase()}</div>
        <div className="space-y-1.5">
          {rival.howToBeatList.slice(0, 3).map((tip, i) => (
            <div key={i} className="flex items-start gap-2 text-sm">
              <span className="w-5 h-5 rounded-full bg-neon-purple/20 text-neon-purple text-xs flex items-center justify-center font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
              <span className="text-gray-300">{tip.trim()}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Weak zones */}
      <div>
        <div className="text-xs text-gray-500 font-mono mb-2">THEIR WEAK ZONES</div>
        <div className="flex flex-wrap gap-2">
          {rival.weakZones.map((zone, i) => (
            <span key={i} className="px-3 py-1 rounded-lg text-xs font-mono text-neon-purple bg-neon-purple/10 border border-neon-purple/20">
              ⚠ {zone}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function MyHub() {
  const myTeam = useAppStore(s => s.myTeam);
  const setMyTeam = useAppStore(s => s.setMyTeam);
  const favPlayers = players.slice(0, 5);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-wrap items-center gap-3 mb-1">
          <span className="text-3xl">🏠</span>
          <div>
            <h1 className="font-bebas text-4xl tracking-widest gradient-text-purple">My Hub</h1>
            <p className="text-gray-400 text-sm">Personalised dashboard · Alerts · Rival tracker</p>
          </div>
          <div className="ml-auto">
            <TeamSelector myTeam={myTeam} setMyTeam={setMyTeam} />
          </div>
        </div>
      </motion.div>

      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl p-5 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(0,255,135,0.1) 0%, rgba(0,212,255,0.08) 50%, rgba(123,47,255,0.1) 100%)', border: '1px solid rgba(0,255,135,0.15)' }}
      >
        <div className="relative z-10">
          <div className="font-bebas text-2xl text-white mb-1">
            Your {myTeam} season is 🔥
          </div>
          <div className="text-gray-400 text-sm">71 points · 2nd place · Next up: Tottenham (H) on Apr 27</div>
        </div>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 font-bebas text-8xl opacity-5 text-neon-green select-none">
          {myTeam.slice(0, 3).toUpperCase()}
        </div>
      </motion.div>

      {/* Favourite players */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="flex items-center gap-2 mb-3">
          <Star size={14} className="text-amber-400" />
          <span className="text-xs text-gray-400 font-mono">MY FAVOURITE PLAYERS</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {favPlayers.map(p => (
            <div key={p.id} className="flex-shrink-0 glass-card px-4 py-3 rounded-xl flex items-center gap-3 min-w-[160px]">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=0a0a0f&color=00ff87&size=32&bold=true`}
                className="w-8 h-8 rounded-full border border-neon-green/30"
                alt={p.name}
              />
              <div>
                <div className="font-bebas text-sm text-white">{p.name.split(' ').pop()}</div>
                <div className="text-neon-green font-mono text-xs">{p.rating}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* 3-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <MyTeamHub myTeam={myTeam} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <AlertBuilder />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <RivalTracker myTeam={myTeam} />
        </motion.div>
      </div>
    </div>
  );
}
