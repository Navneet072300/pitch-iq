import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Zap, TrendingUp, ChevronRight } from 'lucide-react';
// players removed
import PlayerCard from '../components/ui/PlayerCard';
import CountUp from '../components/ui/CountUp';
import { useAppStore } from '../store/appStore';
import { getStandings, getTopScorers } from '../services/footballApi';
import TeamLogo from '../components/ui/TeamLogo';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const formColors = { W: '#00ff87', D: '#f59e0b', L: '#ef4444' };

const COMP_TABS = [
  { id: 'PL',  name: 'Premier League', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', short: 'EPL' },
  { id: 'PD',  name: 'La Liga',        flag: '🇪🇸', short: 'LAL' },
  { id: 'BL1', name: 'Bundesliga',     flag: '🇩🇪', short: 'BUN' },
  { id: 'SA',  name: 'Serie A',        flag: '🇮🇹', short: 'SRA' },
  { id: 'FL1', name: 'Ligue 1',        flag: '🇫🇷', short: 'L1'  },
];

export default function Home() {
  const { setActiveNav, incrementEasterEgg } = useAppStore();
  const trendingPlayers = [];

  const [comp, setComp] = useState('PL');
  const [standings, setStandings] = useState([]);
  const [scorers, setScorers] = useState([]);
  const [loadingTable, setLoadingTable] = useState(true);

  useEffect(() => {
    setLoadingTable(true);
    Promise.all([getStandings(comp), getTopScorers(comp, 5)]).then(([s, sc]) => {
      setStandings(s.slice(0, 10));
      setScorers(sc);
      setLoadingTable(false);
    });
  }, [comp]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-2xl"
        style={{ background: 'linear-gradient(135deg, rgba(0,255,135,0.08) 0%, rgba(123,47,255,0.12) 50%, rgba(0,212,255,0.08) 100%)', border: '1px solid rgba(0,255,135,0.2)', minHeight: 200 }}
      >
        <div className="relative z-10 p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                className="flex items-center gap-3 mb-4">
                <motion.span className="text-4xl cursor-pointer" whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9, rotate: 360 }}
                  onClick={incrementEasterEgg} style={{ display: 'inline-block' }}>⚽</motion.span>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full font-mono"
                  style={{ background: 'rgba(0,255,135,0.15)', color: '#00ff87', border: '1px solid rgba(0,255,135,0.3)' }}>
                  SEASON 25/26 · LIVE DATA
                </span>
              </motion.div>
              <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                className="text-5xl md:text-7xl font-bebas gradient-text leading-none mb-2">
                PITCH IQ
              </motion.h1>
              <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
                className="text-gray-400 font-barlow text-lg">
                Next-gen football analytics for the culture ⚡
              </motion.p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'MATCHES', value: 380, suffix: '' },
                { label: 'GOALS', value: 1094, suffix: '' },
                { label: 'xG AVG', value: 2.88, suffix: '', decimals: 2 },
              ].map((stat) => (
                <div key={stat.label} className="text-center glass-card p-4" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
                  <div className="text-3xl font-bebas gradient-text">
                    <CountUp end={stat.value} decimals={stat.decimals || 0} suffix={stat.suffix} />
                  </div>
                  <div className="text-[10px] text-gray-500 font-mono mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Standings + Stats */}
      <motion.div variants={container} initial="hidden" animate="show" className="grid md:grid-cols-3 gap-6">
        {/* PL Standings */}
        <motion.div variants={item} className="md:col-span-2 glass-card p-6">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bebas gradient-text">
                {COMP_TABS.find(c => c.id === comp)?.name?.toUpperCase()}
              </h2>
              {loadingTable
                ? <span className="text-xs text-gray-600 font-mono animate-pulse">Loading...</span>
                : <span className="text-xs text-neon-green font-mono bg-neon-green/10 px-2 py-0.5 rounded">LIVE</span>
              }
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {COMP_TABS.map(c => (
                <button key={c.id} onClick={() => setComp(c.id)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all"
                  style={{
                    background: comp === c.id ? 'rgba(0,255,135,0.12)' : 'rgba(255,255,255,0.04)',
                    color: comp === c.id ? '#00ff87' : '#6b7280',
                    border: comp === c.id ? '1px solid rgba(0,255,135,0.3)' : '1px solid transparent',
                  }}>
                  {c.flag} {c.short}
                </button>
              ))}
            </div>
          </div>
          {loadingTable ? (
            <div className="space-y-2">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-9 rounded-lg animate-pulse" style={{ background: 'rgba(255,255,255,0.04)' }} />
              ))}
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-[10px] text-gray-500 font-mono uppercase border-b border-white/5">
                  <th className="text-left pb-2 w-6">#</th>
                  <th className="text-left pb-2">Team</th>
                  <th className="text-center pb-2">P</th>
                  <th className="text-center pb-2">W</th>
                  <th className="text-center pb-2">D</th>
                  <th className="text-center pb-2">L</th>
                  <th className="text-center pb-2">PTS</th>
                  <th className="text-left pb-2 pl-3 hidden sm:table-cell">Form</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {standings.map((row) => (
                  <motion.tr key={row.team} whileHover={{ backgroundColor: 'rgba(0,255,135,0.03)' }} className="transition-colors">
                    <td className="py-2.5">
                      <span className="text-sm font-bold font-mono"
                        style={{ color: row.pos <= 4 ? '#00ff87' : row.pos <= 6 ? '#f59e0b' : '#6b7280' }}>
                        {row.pos}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <TeamLogo name={row.team} src={row.logo} size={18} />
                        <span className="font-barlow font-semibold text-white text-sm">{row.team}</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-center text-xs text-gray-400 font-mono">{row.p}</td>
                    <td className="py-2.5 text-center text-xs text-gray-400 font-mono">{row.w}</td>
                    <td className="py-2.5 text-center text-xs text-gray-400 font-mono">{row.d}</td>
                    <td className="py-2.5 text-center text-xs text-gray-400 font-mono">{row.l}</td>
                    <td className="py-2.5 text-center">
                      <span className="text-base font-bebas gradient-text">{row.pts}</span>
                    </td>
                    <td className="py-2.5 pl-3 hidden sm:table-cell">
                      <div className="flex gap-0.5">
                        {(row.form || []).slice(0, 5).map((r, i) => (
                          <span key={i} className="w-4 h-4 rounded text-[8px] font-bold flex items-center justify-center"
                            style={{ background: `${formColors[r] || '#374151'}22`, color: formColors[r] || '#374151' }}>
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
          <button onClick={() => setActiveNav('table')} className="mt-4 text-xs text-gray-500 hover:text-neon-green transition-colors font-mono flex items-center gap-1">
            Full table <ChevronRight size={12} />
          </button>
        </motion.div>

        {/* Scorers + Assists */}
        <motion.div variants={item} className="space-y-4">
          <div className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={14} color="#f59e0b" />
              <span className="text-xs font-bold text-yellow-400 font-mono tracking-wider">TOP SCORERS</span>
            </div>
            {loadingTable ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => <div key={i} className="h-8 rounded animate-pulse" style={{ background: 'rgba(255,255,255,0.04)' }} />)}
              </div>
            ) : (
              <div className="space-y-2.5">
                {scorers.slice(0, 4).map((p, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs font-bold w-4 font-mono" style={{ color: i === 0 ? '#00ff87' : '#6b7280' }}>{i + 1}</span>
                    <TeamLogo name={p.team} src={p.logo} size={20} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate font-barlow">{p.player}</p>
                      <p className="text-[10px] text-gray-500">{p.team}</p>
                    </div>
                    <span className="text-xl font-bebas gradient-text">{p.goals}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={14} color="#00d4ff" />
              <span className="text-xs font-bold text-cyan-400 font-mono tracking-wider">MOST ASSISTS</span>
            </div>
            {loadingTable ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => <div key={i} className="h-8 rounded animate-pulse" style={{ background: 'rgba(255,255,255,0.04)' }} />)}
              </div>
            ) : (
              <div className="space-y-2.5">
                {scorers.filter(s => s.assists > 0).sort((a, b) => b.assists - a.assists).slice(0, 4).map((p, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs font-bold w-4 font-mono" style={{ color: i === 0 ? '#00d4ff' : '#6b7280' }}>{i + 1}</span>
                    <TeamLogo name={p.team} src={p.logo} size={20} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate font-barlow">{p.player}</p>
                      <p className="text-[10px] text-gray-500">{p.team}</p>
                    </div>
                    <span className="text-xl font-bebas neon-text-cyan">{p.assists}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Trending Players */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #00ff87, #00d4ff)' }} />
            <h2 className="text-2xl font-bebas gradient-text">TRENDING PLAYERS</h2>
          </div>
          <button onClick={() => setActiveNav('compare')}
            className="flex items-center gap-1 text-xs font-mono text-gray-400 hover:text-neon-green transition-colors">
            Compare <ChevronRight size={12} />
          </button>
        </div>
        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-4">
          {trendingPlayers.map((player) => (
            <div key={player.id} className="flex-shrink-0"><PlayerCard player={player} /></div>
          ))}
        </div>
      </motion.div>

      {/* Quick actions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Live Matches', icon: '⚽', nav: 'matches', color: '#00ff87' },
          { label: 'League Table', icon: '🏆', nav: 'table', color: '#00d4ff' },
          { label: 'UCL Bracket', icon: '🌟', nav: 'tournament', color: '#7b2fff' },
          { label: 'Squad Builder', icon: '🧩', nav: 'squad', color: '#f59e0b' },
        ].map(a => (
          <button key={a.nav} onClick={() => setActiveNav(a.nav)}
            className="glass-card p-4 text-center hover:bg-white/10 transition-all rounded-xl group"
            style={{ border: `1px solid ${a.color}20` }}>
            <div className="text-2xl mb-2">{a.icon}</div>
            <div className="text-sm font-barlow font-semibold text-gray-300 group-hover:text-white">{a.label}</div>
          </button>
        ))}
      </motion.div>
    </div>
  );
}
