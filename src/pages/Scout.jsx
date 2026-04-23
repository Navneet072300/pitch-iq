import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Star, TrendingUp, Zap, Eye, ChevronUp, ChevronDown } from 'lucide-react';
// players removed
// extended removed

const positions = ['All', 'GK', 'CB', 'LB', 'RB', 'CM', 'CAM', 'CDM', 'LW', 'RW', 'ST'];
const leagues = ['All Leagues', 'Premier League', 'La Liga', 'Bundesliga', 'Ligue 1', 'Serie A'];
const ageRanges = ['All Ages', 'U21', 'U23', 'U25', '25+'];

function GemScore({ score }) {
  const color = score >= 85 ? '#00ff87' : score >= 75 ? '#00d4ff' : score >= 65 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex flex-col items-center justify-center w-12 h-12 rounded-full border-2" style={{ borderColor: color + '80', background: color + '15' }}>
      <span className="font-bebas text-lg leading-none" style={{ color }}>{score}</span>
      <span className="text-[8px] text-gray-500">GEM</span>
    </div>
  );
}

function TrendArrow({ trend }) {
  if (trend === 'up') return <ChevronUp size={14} className="text-neon-green" />;
  if (trend === 'down') return <ChevronDown size={14} className="text-red-400" />;
  return <span className="text-gray-500 text-xs">—</span>;
}

function SparkMini({ data, color = '#00ff87' }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 60, h = 24;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = h - ((v - min) / range) * h;
        return i === data.length - 1 ? (
          <circle key={i} cx={x} cy={y} r="2.5" fill={color} />
        ) : null;
      })}
    </svg>
  );
}

function HiddenGemCard({ gem }) {
  const [expanded, setExpanded] = useState(false);
  const formTrend = gem.form && gem.form.length >= 2
    ? gem.form[gem.form.length - 1] > gem.form[gem.form.length - 2] ? 'up' : 'down'
    : 'flat';

  return (
    <motion.div
      layout
      className="glass-card p-4 cursor-pointer hover:border-white/20 transition-colors"
      onClick={() => setExpanded(!expanded)}
      whileHover={{ y: -2 }}
    >
      <div className="flex items-start gap-3">
        <GemScore score={gem.gemScore} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-bebas text-base text-white">{gem.name}</span>
            <TrendArrow trend={formTrend} />
            {gem.badge && (
              <span className="text-xs px-1.5 py-0.5 rounded font-mono"
                style={{ background: gem.badge === '🌟' ? '#7b2fff20' : '#00ff8720', color: gem.badge === '🌟' ? '#7b2fff' : '#00ff87' }}>
                {gem.badge}
              </span>
            )}
          </div>
          <div className="text-xs text-gray-400 mb-2">
            {gem.position} · {gem.team} · Age {gem.age} · €{gem.value}M
          </div>
          <div className="flex items-center gap-4">
            {gem.form && <SparkMini data={gem.form} color="#00ff87" />}
            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs">
              <span className="text-gray-500">Rating</span>
              <span className="text-neon-green font-mono">{gem.rating}</span>
              {gem.stats?.goals !== undefined && (
                <>
                  <span className="text-gray-500">Goals</span>
                  <span className="text-white font-mono">{gem.stats.goals}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-3 gap-2">
              {gem.attributes && Object.entries(gem.attributes).slice(0, 6).map(([key, val]) => (
                <div key={key} className="text-center">
                  <div className="font-mono text-sm text-neon-cyan">{val}</div>
                  <div className="text-[10px] text-gray-500 capitalize">{key}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Eye size={12} className="text-neon-cyan" />
              <span className="text-xs text-gray-400">{gem.scoutNote || 'Exceptional talent at an exceptional price point.'}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function SimilarPlayerEngine() {
  const [selected, setSelected] = useState(players[0]);
  const [query, setQuery] = useState('');

  const similar = useMemo(() => {
    return players
      .filter(p => p.id !== selected.id && p.position === selected.position)
      .slice(0, 4)
      .map(p => ({
        ...p,
        similarity: Math.round(75 + ((p.id * selected.id * 7) % 20)),
      }))
      .sort((a, b) => b.similarity - a.similarity);
  }, [selected]);

  const filtered = players.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Search size={16} className="text-neon-cyan" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Similar Player Engine</h3>
      </div>

      <div className="relative mb-4">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search player..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-neon-cyan/40"
        />
        {query && (
          <div className="absolute top-full left-0 right-0 mt-1 glass-card border border-white/10 rounded-lg overflow-hidden z-10">
            {filtered.slice(0, 5).map(p => (
              <button
                key={p.id}
                className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors flex items-center gap-2"
                onClick={() => { setSelected(p); setQuery(''); }}
              >
                <span className="font-barlow">{p.name}</span>
                <span className="text-xs text-gray-500">{p.position} · {p.team}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 mb-4 p-3 rounded-xl" style={{ background: 'rgba(0,255,135,0.05)', border: '1px solid rgba(0,255,135,0.2)' }}>
        <img
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(selected.name)}&background=001a0d&color=00ff87&size=40&bold=true`}
          className="w-10 h-10 rounded-full border border-neon-green/40"
          alt={selected.name}
        />
        <div>
          <div className="font-bebas text-base text-neon-green">{selected.name}</div>
          <div className="text-xs text-gray-400">{selected.position} · {selected.team} · Rating {selected.rating}</div>
        </div>
        <div className="ml-auto text-neon-green font-bebas text-2xl">{selected.rating}</div>
      </div>

      <div className="space-y-2">
        {similar.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-colors"
            onClick={() => setSelected(p)}
          >
            <span className="text-gray-600 text-xs font-mono w-4">{i + 1}</span>
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=0a0a0f&color=00d4ff&size=32&bold=true`}
              className="w-8 h-8 rounded-full border border-neon-cyan/30"
              alt={p.name}
            />
            <div className="flex-1">
              <div className="text-white font-barlow font-medium text-sm">{p.name}</div>
              <div className="text-xs text-gray-500">{p.team} · €{p.value}M</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-sm font-bold text-neon-cyan">{p.similarity}%</div>
              <div className="text-[10px] text-gray-500">match</div>
            </div>
            <div className="w-16 h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-neon-cyan/60 rounded-full" style={{ width: `${p.similarity}%` }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function WonderkidTracker() {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Star size={16} className="text-neon-purple" />
        <h3 className="font-bebas text-xl tracking-wider text-white">Wonderkid Tracker</h3>
        <span className="ml-auto text-xs text-neon-purple bg-neon-purple/10 px-2 py-0.5 rounded font-mono">U21</span>
      </div>
      <div className="space-y-4">
        {wonderkids.map((kid, i) => {
          const last = kid.trajectory[kid.trajectory.length - 1];
          const prev = kid.trajectory[kid.trajectory.length - 2] || last;
          const rising = last > prev;
          const trendColor = rising ? '#00ff87' : '#ef4444';

          return (
            <motion.div
              key={kid.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-3 p-3 rounded-xl border border-white/10 hover:border-white/20 transition-colors"
            >
              <div className="text-xl">{kid.badge || '⭐'}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bebas text-base text-white">{kid.name}</span>
                  <span className="text-xs font-mono px-1.5 py-0.5 rounded" style={{ background: trendColor + '20', color: trendColor }}>
                    Age {kid.age}
                  </span>
                </div>
                <div className="text-xs text-gray-400">{kid.position} · {kid.team} · {kid.nationality}</div>
                <div className="mt-2">
                  <SparkMini data={kid.trajectory} color={trendColor} />
                </div>
              </div>
              <div className="text-right">
                <div className="font-bebas text-2xl" style={{ color: trendColor }}>{last}</div>
                <div className="text-[10px] text-gray-500 flex items-center justify-end gap-0.5">
                  {rising ? <ChevronUp size={10} style={{ color: trendColor }} /> : <ChevronDown size={10} style={{ color: trendColor }} />}
                  trajectory
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default function Scout() {
  const [posFilter, setPosFilter] = useState('All');
  const [ageFilter, setAgeFilter] = useState('All Ages');
  const [searchQuery, setSearchQuery] = useState('');
  const [tab, setTab] = useState('gems');

  const filteredGems = useMemo(() => {
    return hiddenGems.filter(g => {
      const matchPos = posFilter === 'All' || g.position === posFilter;
      const matchAge = ageFilter === 'All Ages'
        || (ageFilter === 'U21' && g.age < 21)
        || (ageFilter === 'U23' && g.age < 23)
        || (ageFilter === 'U25' && g.age < 25)
        || (ageFilter === '25+' && g.age >= 25);
      const matchSearch = !searchQuery || g.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchPos && matchAge && matchSearch;
    });
  }, [posFilter, ageFilter, searchQuery]);

  const tabs = [
    { key: 'gems', label: 'Hidden Gems', icon: Zap },
    { key: 'similar', label: 'Similar Players', icon: Search },
    { key: 'wonderkids', label: 'Wonderkids', icon: Star },
  ];

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">🔭</span>
          <div>
            <h1 className="font-bebas text-4xl tracking-widest text-neon-purple">Scout Mode</h1>
            <p className="text-gray-400 text-sm">Hidden gems · Similar player engine · Wonderkid tracker</p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}
        className="flex gap-2 p-1 glass-card rounded-xl w-fit">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-barlow font-semibold text-sm transition-all ${
                tab === t.key ? 'bg-neon-purple text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon size={14} />
              {t.label}
            </button>
          );
        })}
      </motion.div>

      <AnimatePresence mode="wait">
        {tab === 'gems' && (
          <motion.div key="gems" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-4">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search gems..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-neon-purple/40"
                />
              </div>
              <div className="flex gap-1 flex-wrap">
                {['All', 'ST', 'LW', 'RW', 'CM', 'CB'].map(pos => (
                  <button
                    key={pos}
                    onClick={() => setPosFilter(pos)}
                    className={`px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                      posFilter === pos ? 'bg-neon-purple text-white' : 'glass-card text-gray-400 hover:text-white'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
              <div className="flex gap-1 flex-wrap">
                {ageRanges.map(age => (
                  <button
                    key={age}
                    onClick={() => setAgeFilter(age)}
                    className={`px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                      ageFilter === age ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30' : 'glass-card text-gray-400 hover:text-white'
                    }`}
                  >
                    {age}
                  </button>
                ))}
              </div>
              <div className="ml-auto text-xs text-gray-500 self-center font-mono">{filteredGems.length} found</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredGems.map((gem, i) => (
                <motion.div
                  key={gem.id || i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <HiddenGemCard gem={gem} />
                </motion.div>
              ))}
              {filteredGems.length === 0 && (
                <div className="col-span-3 text-center py-16 text-gray-500">
                  <div className="text-4xl mb-3">🔭</div>
                  <div className="font-bebas text-xl">No gems found</div>
                  <div className="text-sm">Adjust your filters</div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {tab === 'similar' && (
          <motion.div key="similar" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <SimilarPlayerEngine />
          </motion.div>
        )}

        {tab === 'wonderkids' && (
          <motion.div key="wonderkids" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <WonderkidTracker />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
