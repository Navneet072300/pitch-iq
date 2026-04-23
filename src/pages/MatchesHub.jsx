import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, ChevronUp, Star, X, Filter } from 'lucide-react';
import { useMatchesStore } from '../store/matchesStore';
import MatchRow from '../components/matches/MatchRow';
import MatchDetailPanel from '../components/matches/MatchDetailPanel';

// ── Date helpers ───────────────────────────────────────────────────────────
function dateStr(offset) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
}
function formatDateLabel(str) {
  const today = dateStr(0), yesterday = dateStr(-1), tomorrow = dateStr(1);
  if (str === today) return 'Today';
  if (str === yesterday) return 'Yesterday';
  if (str === tomorrow) return 'Tomorrow';
  return new Date(str + 'T00:00:00').toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

// ── League sidebar data ────────────────────────────────────────────────────
const LEAGUES_BY_REGION = [
  { region: '🌍 Europe', leagues: [
    { id: 'PL', name: 'Premier League', country: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 England' },
    { id: 'PD', name: 'La Liga', country: '🇪🇸 Spain' },
    { id: 'BL1', name: 'Bundesliga', country: '🇩🇪 Germany' },
    { id: 'SA', name: 'Serie A', country: '🇮🇹 Italy' },
    { id: 'FL1', name: 'Ligue 1', country: '🇫🇷 France' },
    { id: 'CL', name: 'Champions League', country: '🇪🇺 UEFA' },
    { id: 'EL', name: 'Europa League', country: '🇪🇺 UEFA' },
    { id: 'EC', name: 'Conference League', country: '🇪🇺 UEFA' },
    { id: 'FA', name: 'FA Cup', country: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 England' },
    { id: 'DED', name: 'Eredivisie', country: '🇳🇱 Netherlands' },
  ]},
  { region: '🌎 Americas', leagues: [
    { id: 'MLS', name: 'MLS', country: '🇺🇸 USA' },
    { id: 'CLI', name: 'Copa Libertadores', country: '🌎 South America' },
    { id: 'BSA', name: 'Brasileirao', country: '🇧🇷 Brazil' },
  ]},
  { region: '🌏 Asia & Others', leagues: [
    { id: 'ISL', name: 'ISL', country: '🇮🇳 India' },
  ]},
];

// ── Competition group component ────────────────────────────────────────────
function CompetitionGroup({ compId, compName, compFlag, matches, showOdds }) {
  const { collapsedComps, toggleCollapse } = useMatchesStore();
  const isCollapsed = collapsedComps.has(compId);

  return (
    <div className="mb-2">
      <button
        onClick={() => toggleCollapse(compId)}
        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <span className="text-sm">{compFlag}</span>
        <span className="font-bebas text-base text-white tracking-wide flex-1 text-left">{compName}</span>
        <span className="text-xs text-gray-600 font-mono">{matches.length}</span>
        {isCollapsed ? <ChevronDown size={14} className="text-gray-600" /> : <ChevronUp size={14} className="text-gray-600" />}
      </button>
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            {matches.map(m => <MatchRow key={m.id} match={m} showOdds={showOdds} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────
function LeagueSidebar({ sidebarOpen, setSidebarOpen }) {
  const { starredLeagues, toggleStarLeague, myLeaguesOnly, setMyLeaguesOnly } = useMatchesStore();

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <motion.div
          initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
          className="fixed inset-0 z-40 flex md:static md:z-auto md:flex-none"
        >
          {/* Mobile backdrop */}
          <div className="md:hidden fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />

          <div className="relative z-50 w-64 md:w-52 h-full md:h-auto flex-shrink-0 overflow-y-auto"
            style={{ background: 'rgba(8,8,14,0.99)', borderRight: '1px solid rgba(255,255,255,0.08)' }}>

            <div className="p-4 border-b border-white/10 flex items-center gap-2">
              <Star size={14} className="text-neon-green" />
              <span className="font-bebas text-base text-white tracking-wide">Leagues</span>
              <button
                onClick={() => setMyLeaguesOnly(!myLeaguesOnly)}
                className={`ml-auto text-xs px-2 py-1 rounded font-barlow font-medium transition-all ${myLeaguesOnly ? 'bg-neon-green/20 text-neon-green' : 'text-gray-500 hover:text-gray-300'}`}
              >My Leagues</button>
              <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-600 hover:text-white ml-1"><X size={16} /></button>
            </div>

            {/* Starred pinned section */}
            {[...starredLeagues].length > 0 && (
              <div className="p-3 border-b border-white/10">
                <div className="text-[10px] text-gray-600 font-mono uppercase mb-2">Pinned</div>
                {LEAGUES_BY_REGION.flatMap(r => r.leagues).filter(l => starredLeagues.has(l.id)).map(l => (
                  <div key={l.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg mb-0.5 cursor-pointer hover:bg-white/5">
                    <Star size={11} fill="#f59e0b" color="#f59e0b" />
                    <span className="text-sm text-white font-barlow flex-1">{l.name}</span>
                  </div>
                ))}
              </div>
            )}

            {/* All leagues grouped */}
            {LEAGUES_BY_REGION.map(region => (
              <div key={region.region} className="p-3 border-b border-white/10">
                <div className="text-[10px] text-gray-600 font-mono uppercase mb-2">{region.region}</div>
                {region.leagues.map(l => {
                  const isStarred = starredLeagues.has(l.id);
                  return (
                    <div key={l.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg mb-0.5 hover:bg-white/5 cursor-pointer group">
                      <div className="flex-1">
                        <div className="text-sm text-gray-300 font-barlow group-hover:text-white transition-colors">{l.name}</div>
                        <div className="text-[10px] text-gray-600">{l.country}</div>
                      </div>
                      <button onClick={() => toggleStarLeague(l.id)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <Star size={12} fill={isStarred ? '#f59e0b' : 'none'} color={isStarred ? '#f59e0b' : '#6b7280'} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function MatchesHub() {
  const {
    matches, loading, error, fetchMatches,
    currentDate, setCurrentDate,
    statusTab, setStatusTab,
    selectedMatch, clearSelectedMatch,
    showOdds, toggleOdds,
    searchQuery, setSearchQuery,
    myLeaguesOnly, starredLeagues,
    liveCount, updateLiveCount,
  } = useMatchesStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pollingRef = useRef(null);

  // Initial fetch
  useEffect(() => {
    fetchMatches(currentDate);
  }, []);

  // Polling for live updates (every 30s)
  useEffect(() => {
    pollingRef.current = setInterval(() => {
      if (statusTab === 'LIVE') fetchMatches(currentDate);
    }, 30_000);
    return () => clearInterval(pollingRef.current);
  }, [statusTab, currentDate]);

  // Update live count
  useEffect(() => {
    const count = matches.filter(m => m.status === 'LIVE' || m.status === 'HT').length;
    updateLiveCount(count);
  }, [matches]);

  // Date navigation
  const navigateDate = useCallback((dir) => {
    const d = new Date(currentDate + 'T00:00:00');
    d.setDate(d.getDate() + dir);
    setCurrentDate(d.toISOString().split('T')[0]);
  }, [currentDate, setCurrentDate]);

  // Filter + group matches
  const filtered = matches.filter(m => {
    if (statusTab === 'LIVE' && m.status !== 'LIVE' && m.status !== 'HT') return false;
    if (statusTab === 'FT' && m.status !== 'FT') return false;
    if (statusTab === 'UPCOMING' && m.status !== 'NS') return false;
    if (myLeaguesOnly && !starredLeagues.has(m.competition.id)) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return m.homeTeam.name.toLowerCase().includes(q) || m.awayTeam.name.toLowerCase().includes(q) || m.competition.name.toLowerCase().includes(q);
    }
    return true;
  });

  // Group by competition
  const grouped = filtered.reduce((acc, m) => {
    const key = m.competition.id;
    if (!acc[key]) acc[key] = { name: m.competition.name, flag: m.competition.flag, matches: [] };
    acc[key].matches.push(m);
    return acc;
  }, {});

  const liveMatches = matches.filter(m => m.status === 'LIVE' || m.status === 'HT');

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Live banner */}
      {liveMatches.length > 0 && (
        <motion.div
          initial={{ height: 0 }} animate={{ height: 'auto' }}
          className="flex-shrink-0 overflow-hidden"
          style={{ background: 'linear-gradient(90deg, rgba(0,255,135,0.15), rgba(0,212,255,0.08))', borderBottom: '1px solid rgba(0,255,135,0.2)' }}
        >
          <div className="flex items-center gap-3 px-4 py-2">
            <motion.div className="w-2 h-2 rounded-full bg-neon-green flex-shrink-0"
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
            <span className="text-neon-green text-xs font-mono font-bold">{liveMatches.length} LIVE NOW</span>
            <div className="flex gap-3 overflow-x-auto hide-scrollbar text-xs text-gray-400">
              {liveMatches.slice(0, 4).map(m => (
                <button key={m.id} onClick={() => useMatchesStore.getState().setSelectedMatch(m)}
                  className="whitespace-nowrap hover:text-white transition-colors">
                  {m.homeTeam.name} <span className="text-neon-green font-mono">{m.score.home}-{m.score.away}</span> {m.awayTeam.name}
                  <span className="ml-1 text-neon-green">{m.minute}'</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Top bar */}
      <div className="flex-shrink-0 px-4 py-3 border-b border-white/10 space-y-3"
        style={{ background: 'rgba(8,8,14,0.95)' }}>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Tab pills */}
          <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
            {(['LIVE', 'FT', 'UPCOMING']).map(t => {
              const count = matches.filter(m => t === 'LIVE' ? (m.status === 'LIVE' || m.status === 'HT') : t === 'FT' ? m.status === 'FT' : m.status === 'NS').length;
              return (
                <button
                  key={t}
                  onClick={() => setStatusTab(t)}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-barlow font-bold transition-all ${statusTab === t ? 'bg-white/15 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  {t === 'LIVE' && (
                    <motion.div className="w-1.5 h-1.5 rounded-full bg-red-500"
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
                  )}
                  {t}
                  {count > 0 && <span className="text-[10px] font-mono px-1.5 rounded-full" style={{ background: t === 'LIVE' ? '#ef4444' : 'rgba(255,255,255,0.1)', color: t === 'LIVE' ? '#fff' : '#9ca3af' }}>{count}</span>}
                </button>
              );
            })}
          </div>

          {/* Date navigator */}
          <div className="flex items-center gap-2 ml-auto">
            <button onClick={() => navigateDate(-1)} className="text-gray-500 hover:text-white transition-colors px-1">‹</button>
            <span className="text-sm font-barlow font-medium text-white min-w-[70px] text-center">{formatDateLabel(currentDate)}</span>
            <button onClick={() => navigateDate(1)} className="text-gray-500 hover:text-white transition-colors px-1">›</button>
          </div>

          {/* Odds toggle */}
          <button
            onClick={toggleOdds}
            className={`text-xs px-3 py-1.5 rounded-lg font-barlow font-semibold transition-all ${showOdds ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30' : 'glass-card text-gray-500 hover:text-gray-300'}`}
          >
            Odds {showOdds ? 'ON' : 'OFF'}
          </button>

          {/* Sidebar toggle */}
          <button onClick={() => setSidebarOpen(s => !s)} className="text-gray-500 hover:text-white p-2 rounded-lg hover:bg-white/5 transition-colors">
            <Filter size={15} />
          </button>
        </div>

        {/* Search bar */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search team or competition..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-neon-green/30"
          />
          {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-white"><X size={14} /></button>}
        </div>

      </div>

      {/* Body: sidebar + match list + detail panel */}
      <div className="flex-1 flex overflow-hidden">
        <LeagueSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {/* Match list */}
        <div className={`flex-1 overflow-y-auto transition-all ${selectedMatch ? 'hidden lg:block lg:w-1/2' : 'w-full'}`}
          style={{ borderRight: selectedMatch ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>

          {loading && (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-12 rounded-xl animate-pulse" style={{ background: 'rgba(255,255,255,0.04)', animationDelay: `${i * 60}ms` }} />
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="py-24 text-center text-gray-500">
              <div className="text-4xl mb-3">⚽</div>
              <div className="font-bebas text-2xl">No matches found</div>
              <div className="text-sm mt-1">{statusTab === 'LIVE' ? 'No live matches right now' : 'Try a different filter or date'}</div>
            </div>
          )}

          {!loading && Object.entries(grouped).map(([compId, comp]) => (
            <CompetitionGroup
              key={compId}
              compId={compId}
              compName={comp.name}
              compFlag={comp.flag}
              matches={comp.matches}
              showOdds={showOdds}
            />
          ))}
        </div>

        {/* Detail panel */}
        <AnimatePresence>
          {selectedMatch && (
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="w-full lg:w-1/2 overflow-hidden flex-shrink-0 border-l border-white/10"
              style={{ maxWidth: '580px' }}
            >
              <MatchDetailPanel onClose={clearSelectedMatch} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
