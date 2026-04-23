import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Clock, TrendingUp } from 'lucide-react';
import { useMatchesStore } from '../../store/matchesStore';
import { useAppStore } from '../../store/appStore';
import { search } from '../../services/footballApi';

const TRENDING = ['Haaland', 'El Clásico', 'Champions League', 'ISL', 'Vinicius'];
const RECENT_KEY = 'pitchiq_recent_searches';

function getRecent() {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch { return []; }
}
function saveRecent(q) {
  const prev = getRecent().filter(x => x !== q);
  localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...prev].slice(0, 6)));
}

export default function SearchOverlay() {
  const open = useMatchesStore(s => s.searchOverlayOpen);
  const setOpen = useMatchesStore(s => s.setSearchOverlayOpen);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ teams: [], matches: [], players: [], competitions: [] });
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState(getRecent);
  const inputRef = useRef(null);
  const setActiveNav = useAppStore(s => s.setActiveNav);

  // CMD+K shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen(true); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setOpen]);

  useEffect(() => {
    if (open) { setQuery(''); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  useEffect(() => {
    if (!query.trim()) { setResults({ teams: [], matches: [], players: [], competitions: [] }); return; }
    const t = setTimeout(async () => {
      setLoading(true);
      const r = await search(query);
      setResults(r);
      setLoading(false);
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  const handleSelect = (match) => {
    saveRecent(match.homeTeam.name + ' vs ' + match.awayTeam.name);
    setRecent(getRecent());
    useMatchesStore.getState().setSelectedMatch(match);
    setActiveNav('matches');
    setOpen(false);
  };

  const hasResults = results.teams.length + results.matches.length + results.players.length > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[300] flex items-start justify-center pt-20 px-4"
          style={{ background: 'rgba(5,5,10,0.88)', backdropFilter: 'blur(24px)' }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            className="w-full max-w-2xl rounded-2xl overflow-hidden"
            style={{ background: 'rgba(14,14,24,0.98)', border: '1px solid rgba(0,255,135,0.15)', boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
              <Search size={18} className="text-gray-500" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search teams, players, competitions..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-white text-base placeholder-gray-600 focus:outline-none font-barlow"
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-gray-600 hover:text-white">
                  <X size={16} />
                </button>
              )}
              <kbd className="hidden sm:flex items-center gap-1 px-2 py-1 rounded text-xs text-gray-600 border border-gray-800">ESC</kbd>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {!query && (
                <>
                  {/* Recent searches */}
                  {recent.length > 0 && (
                    <div className="mb-5">
                      <div className="flex items-center gap-2 mb-2 text-xs text-gray-500 font-mono uppercase">
                        <Clock size={11} /> Recent
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {recent.map((r, i) => (
                          <button key={i} onClick={() => setQuery(r)}
                            className="px-3 py-1.5 rounded-lg glass-card text-sm text-gray-300 hover:text-white transition-colors">
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Trending */}
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-xs text-gray-500 font-mono uppercase">
                      <TrendingUp size={11} /> Trending
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {TRENDING.map((t, i) => (
                        <button key={i} onClick={() => setQuery(t)}
                          className="px-3 py-1.5 rounded-lg text-sm font-barlow font-medium transition-colors"
                          style={{ background: 'rgba(0,255,135,0.08)', color: '#00ff87', border: '1px solid rgba(0,255,135,0.15)' }}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {query && loading && (
                <div className="py-8 text-center text-gray-500 text-sm">Searching...</div>
              )}

              {query && !loading && !hasResults && (
                <div className="py-8 text-center text-gray-500">
                  <div className="text-3xl mb-2">🔍</div>
                  <div className="text-sm">No results for "{query}"</div>
                </div>
              )}

              {/* Players — real results from RapidAPI with Fotmob photos */}
              {results.players.length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-gray-500 font-mono uppercase mb-2">👤 Players</div>
                  {results.players.map(pl => (
                    <div key={pl.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors cursor-default">
                      <img src={pl.photo} className="w-8 h-8 rounded-full object-cover bg-gray-800 flex-shrink-0"
                        alt={pl.name} onError={e => { e.target.src = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(pl.name)}&backgroundColor=1a1a2e&textColor=ffffff`; }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-white text-sm font-barlow font-semibold truncate">{pl.name}</div>
                        <div className="text-gray-500 text-[10px] font-mono">{pl.teamName}</div>
                      </div>
                      <img src={pl.teamLogo} className="w-5 h-5 rounded-full object-contain flex-shrink-0"
                        alt={pl.teamName} onError={e => e.target.style.display = 'none'} />
                    </div>
                  ))}
                </div>
              )}

              {/* Teams */}
              {results.teams.length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-gray-500 font-mono uppercase mb-2">🏟️ Teams</div>
                  {results.teams.map(team => (
                    <div key={team.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-colors">
                      <img src={team.logo} className="w-7 h-7 rounded-full object-contain" alt={team.name}
                        onError={e => e.target.style.display = 'none'} />
                      <span className="text-white text-sm font-barlow">{team.name}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Matches */}
              {results.matches.length > 0 && (
                <div>
                  <div className="text-xs text-gray-500 font-mono uppercase mb-2">⚽ Matches</div>
                  {results.matches.map(m => {
                    const isLive = m.status === 'LIVE' || m.status === 'HT';
                    const isFT = m.status === 'FT';
                    return (
                      <button key={m.id} onClick={() => handleSelect(m)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 cursor-pointer transition-colors text-left">
                        <img src={m.homeTeam.logo} className="w-6 h-6 rounded-full object-contain flex-shrink-0" alt={m.homeTeam.name} onError={e => e.target.style.display='none'} />
                        <span className="text-white text-sm font-barlow flex-1 truncate">{m.homeTeam.name}</span>
                        <span className="font-mono text-sm font-bold flex-shrink-0">
                          {isFT || isLive
                            ? <span className="text-white">{m.score.home}–{m.score.away}</span>
                            : <span className="text-gray-500">vs</span>}
                        </span>
                        <span className="text-white text-sm font-barlow flex-1 text-right truncate">{m.awayTeam.name}</span>
                        <img src={m.awayTeam.logo} className="w-6 h-6 rounded-full object-contain flex-shrink-0" alt={m.awayTeam.name} onError={e => e.target.style.display='none'} />
                        {isLive && <span className="text-[10px] text-neon-green font-mono px-1.5 py-0.5 rounded flex-shrink-0" style={{ background: 'rgba(0,255,135,0.15)' }}>LIVE</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="px-5 py-2.5 border-t border-white/10 flex items-center gap-4 text-xs text-gray-600">
              <span>↵ Select</span><span>↑↓ Navigate</span><span>ESC Close</span>
              <span className="ml-auto">⌘K to open</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
