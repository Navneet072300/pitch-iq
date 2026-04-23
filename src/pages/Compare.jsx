import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ThumbsUp, Share2 } from 'lucide-react';
// players removed
import RadarChart from '../components/charts/RadarChart';
import StatBar from '../components/ui/StatBar';
import Sparkline from '../components/ui/Sparkline';
import { useAppStore } from '../store/appStore';

const attrKeys = ['pace', 'shooting', 'passing', 'dribbling', 'defending', 'physicality'];
const attrLabels = { pace: 'Pace', shooting: 'Shooting', passing: 'Passing', dribbling: 'Dribbling', defending: 'Defending', physicality: 'Physicality' };

const compareStats = [
  { key: 'goals', label: 'Goals' },
  { key: 'assists', label: 'Assists' },
  { key: 'xG', label: 'xG', decimals: 1 },
  { key: 'passAccuracy', label: 'Pass %', suffix: '%' },
  { key: 'sprintSpeed', label: 'Sprint (km/h)', decimals: 1 },
  { key: 'pressureIntensity', label: 'Press Intensity' },
];

const posColors = { ST: '#ef4444', LW: '#ef4444', RW: '#ef4444', CAM: '#f59e0b', CM: '#f59e0b', CDM: '#f59e0b', CB: '#3b82f6', LB: '#3b82f6', RB: '#3b82f6', GK: '#8b5cf6' };

function PlayerSearch({ label, selected, onSelect, onClear, exclude }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const filtered = query.length > 0
    ? players.filter(p => p.id !== exclude?.id && p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : [];

  return (
    <div className="relative">
      {selected ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-5 relative"
          style={{ border: '1px solid rgba(0,255,135,0.3)' }}
        >
          <button onClick={onClear} className="absolute top-3 right-3 p-1 rounded-lg hover:bg-[rgba(255,255,255,0.05)] transition-colors">
            <X size={14} className="text-gray-400" />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
              style={{ background: `${posColors[selected.position] || '#6b7280'}22`, border: `2px solid ${posColors[selected.position] || '#6b7280'}44` }}>
              {selected.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <p className="text-xl font-bebas text-white" style={{ fontFamily: 'Bebas Neue, cursive' }}>{selected.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 rounded font-bold font-mono"
                  style={{ background: `${posColors[selected.position] || '#6b7280'}22`, color: posColors[selected.position] || '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                  {selected.position}
                </span>
                <span className="text-xs text-gray-500">{selected.team}</span>
              </div>
            </div>
            <div className="ml-auto text-right">
              <div className="text-4xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>{selected.rating}</div>
              <div className="text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>OVR</div>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="glass-card p-5" style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
          <p className="text-xs text-gray-500 font-mono mb-3 uppercase tracking-wider" style={{ fontFamily: 'DM Mono, monospace' }}>{label}</p>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 200)}
              placeholder="Search player..."
              className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,255,135,0.2)', fontFamily: 'Barlow Condensed, sans-serif' }}
            />
          </div>
          <AnimatePresence>
            {open && filtered.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="absolute left-0 right-0 mt-2 z-50 rounded-xl overflow-hidden"
                style={{ background: '#0f0f1a', border: '1px solid rgba(0,255,135,0.2)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
              >
                {filtered.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { onSelect(p); setQuery(''); setOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[rgba(0,255,135,0.05)] transition-colors text-left"
                  >
                    <span className="text-xs px-2 py-0.5 rounded font-mono font-bold"
                      style={{ background: `${posColors[p.position] || '#6b7280'}22`, color: posColors[p.position] || '#6b7280', fontFamily: 'DM Mono, monospace' }}>
                      {p.position}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>{p.name}</p>
                      <p className="text-xs text-gray-500">{p.team}</p>
                    </div>
                    <span className="text-lg font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>{p.rating}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default function Compare() {
  const { selectedPlayer1, selectedPlayer2, setPlayer1, setPlayer2, voteResult, setVoteResult } = useAppStore();
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-1 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #00ff87, #00d4ff)' }} />
          <h1 className="text-4xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>PLAYER COMPARE</h1>
        </div>
        <p className="text-gray-500 text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
          Pick your fighters and see who actually goes harder
        </p>
      </div>

      {/* Player selectors */}
      <div className="grid md:grid-cols-2 gap-4">
        <PlayerSearch
          label="Player 1"
          selected={selectedPlayer1}
          onSelect={setPlayer1}
          onClear={() => setPlayer1(null)}
          exclude={selectedPlayer2}
        />
        <PlayerSearch
          label="Player 2"
          selected={selectedPlayer2}
          onSelect={setPlayer2}
          onClear={() => setPlayer2(null)}
          exclude={selectedPlayer1}
        />
      </div>

      {selectedPlayer1 && selectedPlayer2 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {/* Radar + attributes */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-card p-6 flex items-center justify-center"
              style={{ border: '1px solid rgba(0,255,135,0.2)' }}>
              <RadarChart player1={selectedPlayer1} player2={selectedPlayer2} size={280} />
            </div>

            <div className="glass-card p-6" style={{ border: '1px solid rgba(0,212,255,0.2)' }}>
              <h3 className="text-lg font-bebas gradient-text mb-5" style={{ fontFamily: 'Bebas Neue, cursive' }}>
                ATTRIBUTE BATTLE
              </h3>
              <div className="space-y-5">
                {attrKeys.map((key) => {
                  const v1 = selectedPlayer1.attributes[key];
                  const v2 = selectedPlayer2.attributes[key];
                  const winner = v1 > v2 ? 1 : v2 > v1 ? 2 : 0;
                  return (
                    <div key={key}>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className={`text-lg font-bebas ${winner === 1 ? 'neon-text' : 'text-gray-400'}`}
                          style={{ fontFamily: 'Bebas Neue, cursive' }}>{v1}</span>
                        <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest" style={{ fontFamily: 'DM Mono, monospace' }}>
                          {attrLabels[key]}
                        </span>
                        <span className={`text-lg font-bebas ${winner === 2 ? 'neon-text-cyan' : 'text-gray-400'}`}
                          style={{ fontFamily: 'Bebas Neue, cursive' }}>{v2}</span>
                      </div>
                      <div className="flex gap-1 h-1.5">
                        <div className="flex-1 rounded-l-full overflow-hidden bg-[rgba(255,255,255,0.05)]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${v1}%` }}
                            transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
                            className="h-full rounded-l-full ml-auto"
                            style={{ background: '#00ff87', boxShadow: winner === 1 ? '0 0 8px #00ff87' : 'none' }}
                          />
                        </div>
                        <div className="flex-1 rounded-r-full overflow-hidden bg-[rgba(255,255,255,0.05)]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${v2}%` }}
                            transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
                            className="h-full rounded-r-full"
                            style={{ background: '#00d4ff', boxShadow: winner === 2 ? '0 0 8px #00d4ff' : 'none' }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stats comparison */}
          <div className="glass-card p-6" style={{ border: '1px solid rgba(123,47,255,0.2)' }}>
            <h3 className="text-lg font-bebas gradient-text-purple mb-5" style={{ fontFamily: 'Bebas Neue, cursive' }}>
              SEASON STATS HEAD-TO-HEAD
            </h3>
            <div className="space-y-4">
              {compareStats.map((stat) => {
                const v1 = selectedPlayer1.stats[stat.key] || 0;
                const v2 = selectedPlayer2.stats[stat.key] || 0;
                const maxVal = Math.max(v1, v2, 1);
                const winner = v1 > v2 ? 1 : v2 > v1 ? 2 : 0;
                return (
                  <div key={stat.key} className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className={`text-sm font-bold font-mono ${winner === 1 ? 'text-[#00ff87]' : 'text-gray-400'}`}
                          style={{ fontFamily: 'DM Mono, monospace' }}>
                          {stat.decimals ? v1.toFixed(stat.decimals) : v1}{stat.suffix || ''}
                        </span>
                      </div>
                      <div className="h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(v1 / maxVal) * 100}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ background: '#00ff87', boxShadow: winner === 1 ? '0 0 8px #00ff87' : 'none', marginLeft: 'auto' }}
                        />
                      </div>
                    </div>

                    <div className="text-center">
                      <span className="text-[10px] text-gray-500 font-mono uppercase" style={{ fontFamily: 'DM Mono, monospace', whiteSpace: 'nowrap' }}>
                        {stat.label}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-end">
                        <span className={`text-sm font-bold font-mono ${winner === 2 ? 'text-[#00d4ff]' : 'text-gray-400'}`}
                          style={{ fontFamily: 'DM Mono, monospace' }}>
                          {stat.decimals ? v2.toFixed(stat.decimals) : v2}{stat.suffix || ''}
                        </span>
                      </div>
                      <div className="h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(v2 / maxVal) * 100}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ background: '#00d4ff', boxShadow: winner === 2 ? '0 0 8px #00d4ff' : 'none' }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form comparison */}
          <div className="grid md:grid-cols-2 gap-6">
            {[selectedPlayer1, selectedPlayer2].map((player, idx) => (
              <div key={player.id} className="glass-card p-5"
                style={{ border: `1px solid ${idx === 0 ? 'rgba(0,255,135,0.2)' : 'rgba(0,212,255,0.2)'}` }}>
                <div className="flex items-center justify-between mb-4">
                  <p className="font-bebas text-white" style={{ fontFamily: 'Bebas Neue, cursive' }}>{player.name}</p>
                  <span className="text-xs font-mono text-gray-500" style={{ fontFamily: 'DM Mono, monospace' }}>LAST 5 GAMES</span>
                </div>
                <Sparkline data={player.form} color={idx === 0 ? '#00ff87' : '#00d4ff'} height={48} />
                <div className="flex justify-between mt-3">
                  {player.form.map((v, i) => (
                    <div key={i} className="text-center">
                      <div className="text-sm font-bold font-mono" style={{ color: v >= 8 ? '#00ff87' : v >= 6.5 ? '#f59e0b' : '#ef4444', fontFamily: 'DM Mono, monospace' }}>
                        {v}
                      </div>
                      <div className="text-[9px] text-gray-600 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>GW{i + 31}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Who would you pick vote */}
          <div className="glass-card p-6 text-center"
            style={{ border: '1px solid rgba(123,47,255,0.3)', background: 'linear-gradient(135deg, rgba(123,47,255,0.05), rgba(0,212,255,0.05))' }}>
            <h3 className="text-2xl font-bebas gradient-text-purple mb-2" style={{ fontFamily: 'Bebas Neue, cursive' }}>
              WHO WOULD YOU PICK? 🔥
            </h3>
            <p className="text-gray-500 text-sm font-mono mb-6" style={{ fontFamily: 'DM Mono, monospace' }}>
              fr fr, no stats, just vibes — who&apos;s starting?
            </p>
            {!voteResult ? (
              <div className="flex gap-4 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setVoteResult(1)}
                  className="px-8 py-4 rounded-xl font-bebas text-xl"
                  style={{ background: 'rgba(0,255,135,0.1)', border: '2px solid rgba(0,255,135,0.4)', color: '#00ff87', fontFamily: 'Bebas Neue, cursive', boxShadow: '0 0 20px rgba(0,255,135,0.2)' }}
                >
                  <ThumbsUp size={16} className="inline mr-2" />
                  {selectedPlayer1.name.split(' ').slice(-1)[0]}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setVoteResult(2)}
                  className="px-8 py-4 rounded-xl font-bebas text-xl"
                  style={{ background: 'rgba(0,212,255,0.1)', border: '2px solid rgba(0,212,255,0.4)', color: '#00d4ff', fontFamily: 'Bebas Neue, cursive', boxShadow: '0 0 20px rgba(0,212,255,0.2)' }}
                >
                  <ThumbsUp size={16} className="inline mr-2" />
                  {selectedPlayer2.name.split(' ').slice(-1)[0]}
                </motion.button>
              </div>
            ) : (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="space-y-3">
                <div className="text-4xl">🔥</div>
                <p className="text-xl font-bebas gradient-text" style={{ fontFamily: 'Bebas Neue, cursive' }}>
                  {voteResult === 1 ? selectedPlayer1.name : selectedPlayer2.name} GOES HARDER FR
                </p>
                <p className="text-gray-500 text-sm font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                  no cap, that&apos;s the correct answer bestie ✅
                </p>
                <button onClick={() => setVoteResult(null)}
                  className="text-xs text-gray-600 hover:text-gray-400 transition-colors font-mono mt-2 block mx-auto" style={{ fontFamily: 'DM Mono, monospace' }}>
                  vote again
                </button>
              </motion.div>
            )}
          </div>

          {/* Share button */}
          <div className="text-center">
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-barlow font-bold"
              style={{ background: 'linear-gradient(135deg, #00ff87, #00d4ff)', color: '#0a0a0f', fontFamily: 'Barlow Condensed, sans-serif', boxShadow: '0 0 20px rgba(0,255,135,0.4)' }}
            >
              <Share2 size={16} />
              {copied ? 'LINK COPIED! ✓' : 'SHARE COMPARISON'}
            </motion.button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="text-6xl mb-4">⚔️</div>
          <p className="text-xl font-bebas text-gray-500 mb-2" style={{ fontFamily: 'Bebas Neue, cursive' }}>
            SELECT TWO PLAYERS TO COMPARE
          </p>
          <p className="text-sm text-gray-600 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
            the data doesn&apos;t lie, but the drama is real 💀
          </p>

          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {players.slice(0, 4).map(p => (
              <motion.button key={p.id} whileHover={{ y: -4 }} whileTap={{ scale: 0.95 }}
                onClick={() => !selectedPlayer1 ? setPlayer1(p) : !selectedPlayer2 ? setPlayer2(p) : null}
                className="glass-card p-3 text-center"
                style={{ border: '1px solid rgba(0,255,135,0.1)' }}>
                <div className="text-xs font-bold font-mono mb-1" style={{ color: '#00ff87', fontFamily: 'DM Mono, monospace' }}>{p.rating}</div>
                <div className="text-sm font-barlow font-bold text-white truncate" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
                  {p.name.split(' ').slice(-1)[0]}
                </div>
                <div className="text-xs text-gray-500">{p.position}</div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
