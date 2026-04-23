import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { getStandings, getTopScorers } from '../services/footballApi';
import TeamLogo from '../components/ui/TeamLogo';

const COMPETITIONS = [
  { id: 'PL',  name: 'Premier League', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { id: 'PD',  name: 'La Liga',        flag: '🇪🇸' },
  { id: 'BL1', name: 'Bundesliga',     flag: '🇩🇪' },
  { id: 'SA',  name: 'Serie A',        flag: '🇮🇹' },
  { id: 'FL1', name: 'Ligue 1',        flag: '🇫🇷' },
];

const ZONE_STYLE = {
  cl:  { color: '#00d4ff', label: 'CL' },
  el:  { color: '#f59e0b', label: 'EL' },
  ecl: { color: '#00ff87', label: 'ECL' },
  rel: { color: '#ef4444', label: 'REL' },
};

const formColors = { W: '#00ff87', D: '#f59e0b', L: '#ef4444' };

function FormBadge({ result }) {
  return (
    <span className="w-5 h-5 rounded text-[9px] font-bold flex items-center justify-center flex-shrink-0"
      style={{ background: (formColors[result] || '#374151') + '30', color: formColors[result] || '#374151' }}>
      {result}
    </span>
  );
}

function StandingsTable({ standings }) {
  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="grid text-[10px] text-gray-600 font-mono uppercase px-4 py-2 border-b border-white/10"
        style={{ gridTemplateColumns: '32px 1fr 28px 28px 28px 28px 28px 28px 36px 36px 72px' }}>
        <span>#</span><span>Team</span><span className="text-center">P</span><span className="text-center">W</span>
        <span className="text-center">D</span><span className="text-center">L</span><span className="text-center">GF</span>
        <span className="text-center">GA</span><span className="text-center">GD</span><span className="text-center">Pts</span>
        <span className="text-center">Form</span>
      </div>

      {standings.map((row, i) => {
        const zone = ZONE_STYLE[row.zone];
        return (
          <motion.div
            key={row.team}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="grid items-center px-4 py-2.5 hover:bg-white/5 transition-colors cursor-pointer border-b border-white/5"
            style={{
              gridTemplateColumns: '32px 1fr 28px 28px 28px 28px 28px 28px 36px 36px 72px',
              borderLeft: zone ? `2px solid ${zone.color}` : '2px solid transparent',
            }}
          >
            <span className="font-mono text-sm text-gray-500">{row.pos}</span>
            <div className="flex items-center gap-2 min-w-0">
              <TeamLogo name={row.team} src={row.logo} size={20} />
              <span className="text-sm font-barlow text-white truncate">{row.team}</span>
              {zone && <span className="text-[9px] font-mono hidden lg:inline" style={{ color: zone.color }}>{zone.label}</span>}
            </div>
            {[row.p, row.w, row.d, row.l, row.gf, row.ga].map((val, vi) => (
              <span key={vi} className="text-xs font-mono text-gray-400 text-center">{val}</span>
            ))}
            <span className={`text-xs font-mono text-center ${row.gd > 0 ? 'text-neon-green' : row.gd < 0 ? 'text-red-400' : 'text-gray-400'}`}>
              {row.gd > 0 ? '+' : ''}{row.gd}
            </span>
            <span className="text-sm font-bebas text-white text-center">{row.pts}</span>
            <div className="flex gap-0.5 justify-center">
              {(row.form || []).slice(0, 5).map((f, fi) => <FormBadge key={fi} result={f} />)}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function LeaderboardCard({ title, icon, data, statKey, statLabel }) {
  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{icon}</span>
        <span className="font-bebas text-base text-white tracking-wide">{title}</span>
      </div>
      <div className="space-y-2">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs font-mono text-gray-600 w-4">{i + 1}</span>
            <img src={item.logo} className="w-6 h-6 rounded-full" alt={item.player} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-barlow text-white truncate">{item.player}</div>
              <div className="text-[10px] text-gray-500">{item.team}</div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold text-neon-green text-sm">{item[statKey]}</div>
              <div className="text-[10px] text-gray-600">{statLabel}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function LeagueTable() {
  const [comp, setComp] = useState('PL');
  const [standings, setStandings] = useState([]);
  const [scorers, setScorers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getStandings(comp),
      getTopScorers(comp, 10),
    ]).then(([s, sc]) => {
      setStandings(s);
      setScorers(sc);
      setLoading(false);
    });
  }, [comp]);

  const currentComp = COMPETITIONS.find(c => c.id === comp);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-wrap items-center gap-3 mb-1">
          <span className="text-3xl">🏆</span>
          <div>
            <h1 className="font-bebas text-4xl tracking-widest gradient-text">League Tables</h1>
            <p className="text-gray-400 text-sm">Live standings · Top stats · Season insights</p>
          </div>
        </div>
      </motion.div>

      {/* Competition selector */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}
        className="flex flex-wrap gap-2">
        {COMPETITIONS.map(c => (
          <button
            key={c.id}
            onClick={() => setComp(c.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-barlow font-semibold transition-all ${comp === c.id ? 'bg-neon-green text-dark-900' : 'glass-card text-gray-300 hover:text-white'}`}
          >
            {c.flag} {c.name}
          </button>
        ))}
      </motion.div>

      {/* Zone legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        {Object.values(ZONE_STYLE).map(z => (
          <div key={z.label} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm" style={{ background: z.color + '40', border: `2px solid ${z.color}` }} />
            <span className="text-gray-500">{z.label === 'CL' ? 'Champions League' : z.label === 'EL' ? 'Europa League' : z.label === 'ECL' ? 'Conference League' : 'Relegation'}</span>
          </div>
        ))}
      </div>

      {/* Standings table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        {loading
          ? <div className="space-y-2">{Array.from({ length: 20 }).map((_, i) => <div key={i} className="h-10 rounded-xl animate-pulse" style={{ background: 'rgba(255,255,255,0.04)' }} />)}</div>
          : <StandingsTable standings={standings} />
        }
      </motion.div>

      {/* Top stats leaderboards */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-neon-green" />
          <h2 className="font-bebas text-xl tracking-wider text-white">Season Leaders</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LeaderboardCard title="Top Scorers" icon="⚽" data={scorers} statKey="goals" statLabel="goals" />
          <LeaderboardCard title="Most Assists" icon="🅰️" data={scorers.filter(s => s.assists > 0).sort((a,b) => b.assists - a.assists)} statKey="assists" statLabel="assists" />
        </div>
      </motion.div>

      {/* AI Season insights */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg">🤖</span>
          <h2 className="font-bebas text-xl tracking-wider text-white">Season Insights</h2>
          <span className="text-xs text-neon-green bg-neon-green/10 px-2 py-0.5 rounded font-mono">AI</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'Title Race', icon: '🏆', color: '#00ff87', body: `${currentComp?.name} title race is heating up — a 4-point gap at the top with 5 games to go. Historical data says the leader wins it 73% of the time from this position, but the schedule favours the chasing pack. This one's going to the wire fr.` },
            { title: 'Surprise Team', icon: '⭐', color: '#7b2fff', body: `Brighton are the story of this season. Overperforming xG by +18 points total, their pressing intensity ranks top 3 in Europe — and they're doing it with the 7th lowest wage bill in the league. Actual Cinderella story ngl.` },
            { title: 'Most Improved', icon: '📈', color: '#00d4ff', body: `Musiala's numbers have gone through the roof this season — from 0.28 xG+xA per 90 last season to 0.54 this campaign. The Bundesliga's answer to Bellingham, and only getting better. World class incoming.` },
          ].map((card, i) => (
            <div key={i} className="rounded-xl p-4" style={{ background: card.color + '08', border: `1px solid ${card.color}20` }}>
              <div className="flex items-center gap-2 mb-2">
                <span>{card.icon}</span>
                <span className="font-bebas text-base text-white">{card.title}</span>
              </div>
              <p className="text-sm text-gray-300">{card.body}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
