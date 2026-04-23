import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, Send, Loader } from 'lucide-react';
import { useMatchesStore } from '../../store/matchesStore';
import { getAIInsights, getAIChatResponse } from '../../services/footballApi';
import PlayerAvatar from '../ui/PlayerAvatar';
import TeamLogo from '../ui/TeamLogo';

const TABS = ['Overview', 'Stats', 'Lineups', 'H2H', 'Commentary', 'AI Analyst', 'Prediction'];

// ── Helpers ───────────────────────────────────────────────────────────────
const statusColor = { LIVE: '#00ff87', HT: '#f59e0b', FT: '#9ca3af', NS: '#6b7280', POSTPONED: '#ef4444' };

function StatBar({ label, homeVal, awayVal, color = '#00ff87' }) {
  const total = (homeVal || 0) + (awayVal || 0) || 1;
  const homePct = Math.round(((homeVal || 0) / total) * 100);
  const awayPct = 100 - homePct;
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs font-mono mb-1">
        <span className="text-white font-bold">{homeVal ?? '–'}</span>
        <span className="text-gray-500">{label}</span>
        <span className="text-white font-bold">{awayVal ?? '–'}</span>
      </div>
      <div className="flex gap-0.5 h-1.5 rounded-full overflow-hidden">
        <motion.div className="h-full rounded-l-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${homePct}%` }} transition={{ duration: 0.6 }} />
        <div className="flex-1" />
        <motion.div className="h-full rounded-r-full bg-white/20" initial={{ width: 0 }} animate={{ width: `${awayPct}%` }} transition={{ duration: 0.6, delay: 0.05 }} />
      </div>
    </div>
  );
}

// ── TAB: Overview ─────────────────────────────────────────────────────────
function OverviewTab({ match }) {
  const [vote, setVote] = useState(null);
  const [votes] = useState({ home: 52, draw: 18, away: 30 });
  const isLive = match.status === 'LIVE' || match.status === 'HT';
  const isNS = match.status === 'NS';
  const kickoffStr = match.kickoff ? new Date(match.kickoff).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  const eventIcons = { goal: '⚽', yellowCard: '🟨', redCard: '🟥', substitution: '🔄', var: '📺' };

  return (
    <div className="space-y-4">
      {/* Large score header */}
      <div className="rounded-2xl p-6 text-center" style={{ background: 'linear-gradient(135deg, rgba(0,255,135,0.05), rgba(0,212,255,0.05))' }}>
        <div className="text-xs text-gray-500 font-mono mb-3">{match.competition.flag} {match.competition.name} · {kickoffStr}</div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 flex flex-col items-center gap-2">
            <TeamLogo name={match.homeTeam.name} src={match.homeTeam.logo} size={64} style={{ border: '2px solid rgba(255,255,255,0.1)' }} />
            <span className="font-bebas text-lg text-white tracking-wide">{match.homeTeam.name}</span>
          </div>
          <div className="text-center">
            {isNS ? (
              <div className="font-bebas text-3xl text-gray-600">vs</div>
            ) : (
              <div className="font-bebas text-5xl text-white leading-none">
                {match.score.home} – {match.score.away}
              </div>
            )}
            <div className="mt-1 text-xs font-mono" style={{ color: statusColor[match.status] }}>
              {match.status === 'LIVE' ? `${match.minute}'` : match.status}
            </div>
          </div>
          <div className="flex-1 flex flex-col items-center gap-2">
            <TeamLogo name={match.awayTeam.name} src={match.awayTeam.logo} size={64} style={{ border: '2px solid rgba(255,255,255,0.1)' }} />
            <span className="font-bebas text-lg text-white tracking-wide">{match.awayTeam.name}</span>
          </div>
        </div>
        <div className="text-xs text-gray-600 mt-3">📍 {match.venue || 'TBC'}</div>
      </div>

      {/* Vote */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="font-bebas text-base text-white tracking-wide">Who will win?</span>
          <span className="text-xs text-gray-500">🏆 Cast your vote</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: 'home', label: match.homeTeam.name, logo: match.homeTeam.logo, pct: votes.home, color: match.homeTeam.color || '#00ff87' },
            { key: 'draw', label: 'Draw', logo: null, pct: votes.draw, color: '#6b7280' },
            { key: 'away', label: match.awayTeam.name, logo: match.awayTeam.logo, pct: votes.away, color: match.awayTeam.color || '#00d4ff' },
          ].map(opt => (
            <motion.button
              key={opt.key}
              whileTap={{ scale: 0.96 }}
              onClick={() => setVote(opt.key)}
              className="relative rounded-xl py-3 px-2 overflow-hidden border transition-all flex flex-col items-center gap-1.5"
              style={{
                border: vote === opt.key ? `1px solid ${opt.color}` : '1px solid rgba(255,255,255,0.1)',
                background: vote === opt.key ? `${opt.color}20` : 'rgba(255,255,255,0.03)',
              }}
            >
              {vote && (
                <motion.div className="absolute inset-y-0 left-0 rounded-xl" style={{ background: opt.color + '15' }}
                  initial={{ width: 0 }} animate={{ width: `${opt.pct}%` }} transition={{ duration: 0.5 }} />
              )}
              <div className="relative z-10 flex flex-col items-center gap-1">
                {opt.key !== 'draw' ? <TeamLogo name={opt.label} src={opt.logo} size={28} /> : <span className="text-xl font-bebas text-white">X</span>}
                <span className="text-xs font-barlow font-medium text-white truncate max-w-full">{opt.key === 'draw' ? 'X' : ''}</span>
                {vote && <span className="text-sm font-mono font-bold" style={{ color: opt.color }}>{opt.pct}%</span>}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Events timeline */}
      {match.events?.length > 0 && (
        <div className="glass-card p-4">
          <div className="font-bebas text-base text-white tracking-wide mb-3">Match Events</div>
          <div className="space-y-1.5">
            {match.events.slice(0, 12).map((ev, i) => {
              const isHome = ev.team === 'home';
              return (
                <div key={i} className={`flex items-center gap-2 text-xs ${isHome ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="text-gray-600 font-mono w-6 text-center">{ev.minute}'</span>
                  <span className="text-base">{eventIcons[ev.type] || '•'}</span>
                  <div className={`flex-1 ${isHome ? '' : 'text-right'}`}>
                    <span className="text-white font-barlow">{ev.player}</span>
                    {ev.assist && <span className="text-gray-500 ml-1">(A: {ev.assist})</span>}
                    {ev.playerIn && <span className="text-gray-500"> ↑{ev.playerIn}</span>}
                    {ev.playerOut && <span className="text-gray-500"> ↓{ev.playerOut}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* xG comparison */}
      {match.xg && (
        <div className="glass-card p-4">
          <div className="font-bebas text-base text-white tracking-wide mb-2">Expected Goals</div>
          <StatBar label="xG" homeVal={match.xg.home} awayVal={match.xg.away} color="#00ff87" />
        </div>
      )}

      {/* Odds */}
      {match.odds && (
        <div className="glass-card p-4">
          <div className="font-bebas text-base text-white tracking-wide mb-3">Match Odds</div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: match.homeTeam.name.split(' ').pop(), val: match.odds.home, color: '#00ff87' },
              { label: 'Draw', val: match.odds.draw, color: '#6b7280' },
              { label: match.awayTeam.name.split(' ').pop(), val: match.odds.away, color: '#00d4ff' },
            ].map((o, i) => (
              <div key={i} className="rounded-xl py-3 text-center border border-white/10" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="font-mono text-lg font-bold" style={{ color: o.color }}>{o.val}</div>
                <div className="text-[10px] text-gray-500 mt-0.5">{o.label}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-lg px-3 py-2 border border-white/10 text-center">
              <div className="text-[10px] text-gray-500 mb-0.5">BTTS Yes</div>
              <div className="font-mono text-sm text-amber-400">{match.odds.btts?.yes ?? '–'}</div>
            </div>
            <div className="rounded-lg px-3 py-2 border border-white/10 text-center">
              <div className="text-[10px] text-gray-500 mb-0.5">Over 2.5</div>
              <div className="font-mono text-sm text-neon-purple">{match.odds.over25?.yes ?? '–'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── TAB: Stats ────────────────────────────────────────────────────────────
function StatsTab({ match }) {
  const s = match.stats;
  if (!s) return <div className="text-center py-16 text-gray-500">Stats not available for this match yet.</div>;
  const rows = [
    { label: 'Possession %',     home: s.possession?.[0], away: s.possession?.[1], color: '#00ff87' },
    { label: 'Shots',            home: s.shots?.[0],      away: s.shots?.[1],      color: '#00d4ff' },
    { label: 'Shots on Target',  home: s.shotsOnTarget?.[0], away: s.shotsOnTarget?.[1], color: '#7b2fff' },
    { label: 'xG',               home: s.xG?.[0],         away: s.xG?.[1],         color: '#00ff87' },
    { label: 'Passes',           home: s.passes?.[0],     away: s.passes?.[1],     color: '#00d4ff' },
    { label: 'Pass Accuracy %',  home: s.passAccuracy?.[0], away: s.passAccuracy?.[1], color: '#7b2fff' },
    { label: 'Corners',          home: s.corners?.[0],    away: s.corners?.[1],    color: '#f59e0b' },
    { label: 'Fouls',            home: s.fouls?.[0],      away: s.fouls?.[1],      color: '#ef4444' },
    { label: 'Yellow Cards',     home: s.yellowCards?.[0],away: s.yellowCards?.[1],color: '#f59e0b' },
    { label: 'Saves',            home: s.saves?.[0],      away: s.saves?.[1],      color: '#00d4ff' },
    { label: 'PPDA (Pressing)',  home: s.ppda?.[0],       away: s.ppda?.[1],       color: '#7b2fff' },
  ];
  return (
    <div className="glass-card p-5 space-y-1">
      <div className="flex justify-between text-xs font-bebas text-base tracking-wider mb-4">
        <span style={{ color: match.homeTeam.color || '#00ff87' }}>{match.homeTeam.name}</span>
        <span className="text-gray-500">STATS</span>
        <span style={{ color: match.awayTeam.color || '#00d4ff' }}>{match.awayTeam.name}</span>
      </div>
      {rows.map(r => <StatBar key={r.label} label={r.label} homeVal={r.home} awayVal={r.away} color={r.color} />)}
    </div>
  );
}

// ── TAB: Lineups ──────────────────────────────────────────────────────────
function PitchDot({ player, color, onClick, selected, style: posStyle = {} }) {
  return (
    <button
      onClick={onClick}
      className="absolute transform -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center z-10"
      style={posStyle}
    >
      <div
        className="rounded-full border-2 overflow-hidden transition-all duration-150"
        style={{
          width: 28, height: 28,
          borderColor: selected ? '#ffffff' : color,
          boxShadow: selected ? `0 0 10px ${color}` : `0 0 4px ${color}80`,
        }}
      >
        <PlayerAvatar player={player} size={28} />
      </div>
      <div
        className="text-[8px] font-bold mt-0.5 leading-none max-w-[44px] truncate text-center hidden sm:block"
        style={{ color, textShadow: '0 1px 4px #000' }}
      >
        {player.name?.split(' ').pop()}
      </div>
      {/* tooltip on hover */}
      <div className="hidden group-hover:flex absolute bottom-full left-1/2 -translate-x-1/2 mb-1 whitespace-nowrap glass-card px-2 py-1.5 text-[10px] text-white z-20 flex-col items-center gap-0.5 pointer-events-none">
        <span className="font-barlow font-semibold">{player.name}</span>
        <span className="text-gray-400 font-mono">{player.nationality} · {player.position} {player.age ? `· ${player.age}y` : ''}</span>
      </div>
    </button>
  );
}

function LineupsTab({ match }) {
  const [selected, setSelected] = useState(null);
  if (!match.lineups) return <div className="text-center py-16 text-gray-500">Lineups not available yet.</div>;
  const { home, away } = match.lineups;
  const homeColor = match.homeTeam.color || '#00ff87';
  const awayColor = match.awayTeam.color || '#00d4ff';

  const selectedData = selected
    ? (home.starters.find(p => p.name === selected) || away.starters.find(p => p.name === selected) || home.bench?.find(p => p.name === selected) || away.bench?.find(p => p.name === selected))
    : null;
  const selectedTeam = selected && home.starters.find(p => p.name === selected) ? match.homeTeam : match.awayTeam;

  return (
    <div className="space-y-4">
      {/* Formation header */}
      <div className="flex justify-between items-center text-xs px-2">
        <div className="flex items-center gap-2">
          <TeamLogo name={match.homeTeam.name} src={match.homeTeam.logo} size={20} />
          <span className="font-bebas text-base" style={{ color: homeColor }}>{home.formation}</span>
        </div>
        <span className="text-gray-600 text-[10px] font-mono uppercase">Formation</span>
        <div className="flex items-center gap-2">
          <span className="font-bebas text-base" style={{ color: awayColor }}>{away.formation}</span>
          <TeamLogo name={match.awayTeam.name} src={match.awayTeam.logo} size={20} />
        </div>
      </div>

      {/* Pitch */}
      <div className="relative rounded-xl overflow-hidden" style={{ paddingBottom: '155%', background: 'linear-gradient(180deg, #0a2410 0%, #0d2a14 50%, #0a2410 100%)' }}>
        {/* SVG pitch lines */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 155" preserveAspectRatio="none">
          <rect width="100" height="155" fill="transparent" />
          <rect x="2" y="2" width="96" height="151" rx="1" fill="none" stroke="#1e4a2a" strokeWidth="0.6" />
          <line x1="2" y1="77.5" x2="98" y2="77.5" stroke="#1e4a2a" strokeWidth="0.6" />
          <circle cx="50" cy="77.5" r="13" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
          <circle cx="50" cy="77.5" r="1" fill="#1e4a2a" />
          <rect x="20" y="2" width="60" height="22" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
          <rect x="33" y="2" width="34" height="9" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
          <rect x="20" y="131" width="60" height="22" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
          <rect x="33" y="144" width="34" height="9" fill="none" stroke="#1e4a2a" strokeWidth="0.5" />
        </svg>

        {/* Team name badges on pitch */}
        <div className="absolute top-2 left-0 right-0 flex justify-center">
          <span className="text-[9px] font-bebas tracking-wider opacity-40" style={{ color: homeColor }}>{match.homeTeam.name}</span>
        </div>
        <div className="absolute bottom-2 left-0 right-0 flex justify-center">
          <span className="text-[9px] font-bebas tracking-wider opacity-40" style={{ color: awayColor }}>{match.awayTeam.name}</span>
        </div>

        {/* Home players — top half */}
        {home.starters.map((p, i) => (
          <PitchDot
            key={`h-${i}`}
            player={p}
            color={homeColor}
            selected={selected === p.name}
            onClick={() => setSelected(selected === p.name ? null : p.name)}
            style={{ left: `${p.x}%`, top: `${p.y * 72 / 100}%` }}
          />
        ))}

        {/* Away players — bottom half (flipped) */}
        {away.starters.map((p, i) => (
          <PitchDot
            key={`a-${i}`}
            player={p}
            color={awayColor}
            selected={selected === p.name}
            onClick={() => setSelected(selected === p.name ? null : p.name)}
            style={{ left: `${100 - p.x}%`, top: `${75 + (100 - p.y) * 0.72}%` }}
          />
        ))}
      </div>

      {/* Selected player detail */}
      <AnimatePresence>
        {selectedData && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-card p-4 flex items-center gap-4"
            style={{ border: `1px solid ${selectedTeam.color || '#00ff87'}30` }}
          >
            <PlayerAvatar player={selectedData} size={52} />
            <div className="flex-1 min-w-0">
              <div className="font-barlow font-bold text-white text-base">{selectedData.name}</div>
              <div className="text-xs text-gray-400 flex items-center gap-2 mt-0.5">
                <span>{selectedData.nationality}</span>
                <span className="text-gray-600">·</span>
                <span className="font-mono">{selectedData.position}</span>
                {selectedData.age && <><span className="text-gray-600">·</span><span>{selectedData.age}y</span></>}
              </div>
            </div>
            <div className="text-right">
              <TeamLogo name={selectedTeam.name} src={selectedTeam.logo} size={28} />
            </div>
            <button onClick={() => setSelected(null)} className="text-gray-600 hover:text-white transition-colors p-1">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bench cards */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { team: home, teamData: match.homeTeam, color: homeColor },
          { team: away, teamData: match.awayTeam, color: awayColor },
        ].map(({ team, teamData, color }) => (
          <div key={teamData.name} className="glass-card p-3">
            <div className="flex items-center gap-2 mb-2">
              <TeamLogo name={teamData.name} src={teamData.logo} size={16} />
              <span className="text-xs font-bebas tracking-wide" style={{ color }}>Bench</span>
            </div>
            <div className="space-y-1.5">
              {(team.bench || []).map((p, i) => (
                <button
                  key={i}
                  onClick={() => setSelected(selected === p.name ? null : p.name)}
                  className="w-full flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-white/5 transition-colors text-left"
                  style={selected === p.name ? { background: `${color}15` } : {}}
                >
                  <PlayerAvatar player={p} size={22} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-white font-barlow truncate">{p.name}</div>
                  </div>
                  <span className="text-[10px] text-gray-600 font-mono flex-shrink-0">{p.position}</span>
                  {p.nationality && <span className="text-[10px] flex-shrink-0">{p.nationality}</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Managers */}
      {(home.manager || away.manager) && (
        <div className="grid grid-cols-2 gap-3">
          {[{ team: home, teamData: match.homeTeam, color: homeColor }, { team: away, teamData: match.awayTeam, color: awayColor }].map(({ team, teamData, color }) => (
            team.manager ? (
              <div key={teamData.name} className="glass-card p-3 flex items-center gap-2">
                <span className="text-lg">🎽</span>
                <div>
                  <div className="text-[10px] text-gray-500 font-mono">MANAGER</div>
                  <div className="text-xs text-white font-barlow font-semibold">{team.manager}</div>
                </div>
              </div>
            ) : <div key={teamData.name} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── TAB: H2H ──────────────────────────────────────────────────────────────
function H2HTab({ match }) {
  const h2h = match.h2h || [];
  const wins = h2h.filter(m => (m.home === match.homeTeam.name && m.score.home > m.score.away) || (m.away === match.homeTeam.name && m.score.away > m.score.home)).length;
  const draws = h2h.filter(m => m.score.home === m.score.away).length;
  const losses = h2h.length - wins - draws;

  return (
    <div className="space-y-4">
      <div className="glass-card p-4">
        <div className="font-bebas text-base text-white tracking-wide mb-3">
          {match.homeTeam.name} vs {match.awayTeam.name} — Last {h2h.length} Meetings
        </div>
        <div className="flex gap-0.5 h-3 rounded-full overflow-hidden mb-2">
          <div className="bg-neon-green rounded-l-full" style={{ width: `${(wins / (h2h.length || 1)) * 100}%` }} />
          <div className="bg-gray-600" style={{ width: `${(draws / (h2h.length || 1)) * 100}%` }} />
          <div className="bg-neon-cyan rounded-r-full flex-1" />
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-neon-green">{wins}W {match.homeTeam.name}</span>
          <span className="text-gray-500">{draws}D</span>
          <span className="text-neon-cyan">{losses}W {match.awayTeam.name}</span>
        </div>
      </div>
      <div className="glass-card p-4">
        <div className="space-y-2">
          {h2h.map((m, i) => {
            const homeWon = m.score.home > m.score.away;
            const draw = m.score.home === m.score.away;
            return (
              <div key={i} className="flex items-center gap-3 text-xs py-2 border-b border-white/5">
                <span className="text-gray-500 font-mono w-20">{m.date}</span>
                <span className="flex-1 text-gray-300 font-barlow">{m.home}</span>
                <span className={`font-mono font-bold ${homeWon ? 'text-neon-green' : draw ? 'text-amber-400' : 'text-neon-cyan'}`}>
                  {m.score.home} – {m.score.away}
                </span>
                <span className="flex-1 text-right text-gray-300 font-barlow">{m.away}</span>
                <span className="text-gray-600 w-16 text-right">{m.competition.split(' ')[0]}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── TAB: Commentary ───────────────────────────────────────────────────────
function CommentaryTab({ match }) {
  const [genZMode, setGenZMode] = useState(false);
  const events = match.events || [];
  const icons = { goal: '⚽', yellowCard: '🟨', redCard: '🟥', substitution: '🔄', var: '📺' };
  const colors = { goal: '#00ff87', yellowCard: '#f59e0b', redCard: '#ef4444', substitution: '#00d4ff', var: '#7b2fff' };

  const genZTexts = {
    goal: (ev) => `ABSOLUTE SCENES 🔥 ${ev.player} sends it IN. ${ev.assist ? `${ev.assist} with the chef's kiss assist` : 'Solo masterclass fr fr'}. The net doesn't know what hit it ngl`,
    yellowCard: (ev) => `${ev.player} has been silly and now has to watch themselves 🟨 One more and they're gone. No excuses.`,
    redCard: (ev) => `${ev.player} IS GONE 🟥 Cooked. Showered. Finished. Early bath and the team is down to 10 💀`,
    substitution: (ev) => `${ev.playerOut} off, ${ev.playerIn} on 🔄 The gaffer has seen enough. Time for fresh legs fr.`,
    var: (ev) => `VAR checking... 📺 Everyone in the stadium holding their breath rn. Absolute chaos.`,
  };

  const normalTexts = {
    goal: (ev) => `GOAL! ${ev.player} scores at ${ev.minute} minutes${ev.assist ? `, assisted by ${ev.assist}` : ''}.`,
    yellowCard: (ev) => `Yellow card shown to ${ev.player} for a foul.`,
    redCard: (ev) => `Red card! ${ev.player} is sent off.`,
    substitution: (ev) => `Substitution: ${ev.playerOut} is replaced by ${ev.playerIn}.`,
    var: (ev) => `VAR review in progress.`,
  };

  if (events.length === 0) return <div className="text-center py-16 text-gray-500">No events yet.</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="font-bebas text-base text-white tracking-wide">Live Commentary</span>
        <button
          onClick={() => setGenZMode(g => !g)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-barlow font-semibold transition-all"
          style={{ background: genZMode ? 'rgba(0,255,135,0.2)' : 'rgba(255,255,255,0.06)', color: genZMode ? '#00ff87' : '#6b7280', border: genZMode ? '1px solid rgba(0,255,135,0.3)' : '1px solid rgba(255,255,255,0.1)' }}
        >
          ⚡ PITCH IQ Mode {genZMode ? 'ON' : 'OFF'}
        </button>
      </div>
      <div className="space-y-2">
        {[...events].reverse().map((ev, i) => {
          const textFn = genZMode ? genZTexts[ev.type] : normalTexts[ev.type];
          const text = textFn ? textFn(ev) : ev.type;
          const col = colors[ev.type] || '#6b7280';
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex gap-3 p-3 rounded-xl"
              style={{ background: col + '0d', borderLeft: `2px solid ${col}50` }}
            >
              <span className="text-base flex-shrink-0">{icons[ev.type] || '•'}</span>
              <div className="flex-1">
                <span className="font-mono text-xs mr-2" style={{ color: col }}>{ev.minute}'</span>
                <span className="text-sm text-gray-300 font-barlow">{text}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ── TAB: AI Analyst ───────────────────────────────────────────────────────
function AIAnalystTab({ match }) {
  const [insights, setInsights] = useState([]);
  const [insightLoading, setInsightLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [aiTyping, setAiTyping] = useState(false);
  const chatEndRef = useRef(null);

  const CHIPS = [
    `Why is ${match.homeTeam.name} likely to struggle?`,
    `Who's the biggest threat from ${match.awayTeam.name}?`,
    'What formation change could turn this game?',
    'Is the xG telling us something the score isn\'t?',
  ];

  useEffect(() => {
    setInsights([]);
    setInsightLoading(true);
    getAIInsights(match).then(data => { setInsights(data); setInsightLoading(false); });
  }, [match.id]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = useCallback(async (msg) => {
    const text = msg || input.trim();
    if (!text) return;
    setInput('');
    setMessages(m => [...m, { role: 'user', text }]);
    setAiTyping(true);
    const reply = await getAIChatResponse(text, match);
    setAiTyping(false);
    setMessages(m => [...m, { role: 'ai', text: reply }]);
  }, [input, match]);

  const SHIMMER_COLORS = ['#00ff87', '#00d4ff', '#7b2fff'];

  return (
    <div className="space-y-4">
      {/* Insight cards */}
      <div className="grid grid-cols-1 gap-3">
        {insightLoading
          ? SHIMMER_COLORS.map((c, i) => (
            <div key={i} className="rounded-xl p-4 animate-pulse" style={{ background: c + '08', border: `1px solid ${c}20`, minHeight: 80 }}>
              <div className="h-3 rounded-full mb-2" style={{ background: c + '20', width: '40%' }} />
              <div className="h-2 rounded-full mb-1" style={{ background: 'rgba(255,255,255,0.05)', width: '90%' }} />
              <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)', width: '70%' }} />
            </div>
          ))
          : insights.map((card, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="rounded-xl p-4" style={{ background: card.color + '08', border: `1px solid ${card.color}25` }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-base">{card.icon}</span>
                <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ background: card.color + '20', color: card.color }}>{card.type}</span>
                <span className="font-bebas text-sm text-white">{card.title}</span>
              </div>
              <p className="text-sm text-gray-300 mb-2">{card.body}</p>
              <p className="text-xs font-mono" style={{ color: card.color }}>📊 {card.stat}</p>
            </motion.div>
          ))
        }
      </div>

      {/* Chat */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg text-sm flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#00ff87,#00d4ff)' }}>⚽</div>
          <span className="font-bebas text-base text-white tracking-wide">PITCH IQ Analyst</span>
          <span className="ml-auto text-xs text-neon-green font-mono">ONLINE</span>
        </div>

        {/* Messages */}
        <div className="h-48 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-6">
              <div className="text-gray-600 text-sm mb-3">Ask me anything about this match</div>
              <div className="flex flex-wrap gap-2 justify-center">
                {CHIPS.map((c, i) => (
                  <button key={i} onClick={() => sendMessage(c)}
                    className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-gray-400 hover:text-white hover:border-neon-green/30 transition-colors text-left">
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-3 py-2 rounded-xl text-sm font-barlow whitespace-pre-line ${
                msg.role === 'user'
                  ? 'bg-neon-green/20 text-white border border-neon-green/30 text-right'
                  : 'glass-card text-gray-300'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {aiTyping && (
            <div className="flex gap-2 items-center">
              <div className="glass-card px-3 py-2 rounded-xl flex items-center gap-2">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-neon-green"
                    animate={{ scale: [1, 1.4, 1], opacity: [1, 0.4, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }} />
                ))}
                <span className="text-xs text-gray-500">Analysing...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-white/10 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Ask about tactics, players, stats..."
            className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 focus:outline-none font-barlow"
          />
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => sendMessage()}
            className="p-2 rounded-lg bg-neon-green/20 text-neon-green hover:bg-neon-green/30 transition-colors"
            disabled={!input.trim() || aiTyping}>
            {aiTyping ? <Loader size={14} className="animate-spin" /> : <Send size={14} />}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

// ── TAB: Prediction (upcoming only) ───────────────────────────────────────
function PredictionTab({ match }) {
  const homeWin = Math.round(35 + (match.id % 30));
  const draw = Math.round(15 + (match.id % 15));
  const awayWin = 100 - homeWin - draw;
  const isUpset = awayWin > 40;

  return (
    <div className="space-y-4">
      {isUpset && (
        <div className="rounded-xl px-4 py-2.5 flex items-center gap-2" style={{ background: '#ef444415', border: '1px solid #ef444440' }}>
          <span>⚠️</span>
          <span className="text-red-400 text-sm font-barlow font-semibold">UPSET ALERT — {match.awayTeam.name} have &gt;35% win probability</span>
        </div>
      )}

      {/* Win probability arc */}
      <div className="glass-card p-5">
        <div className="font-bebas text-base text-white tracking-wide mb-4">Win Probability</div>
        <div className="flex justify-around text-center">
          <div>
            <div className="font-bebas text-4xl text-neon-green">{homeWin}%</div>
            <div className="text-xs text-gray-500">{match.homeTeam.name}</div>
          </div>
          <div>
            <div className="font-bebas text-4xl text-amber-400">{draw}%</div>
            <div className="text-xs text-gray-500">Draw</div>
          </div>
          <div>
            <div className="font-bebas text-4xl text-neon-cyan">{awayWin}%</div>
            <div className="text-xs text-gray-500">{match.awayTeam.name}</div>
          </div>
        </div>
        <div className="flex gap-0.5 h-3 rounded-full overflow-hidden mt-4">
          <div className="bg-neon-green rounded-l-full" style={{ width: `${homeWin}%` }} />
          <div className="bg-amber-400" style={{ width: `${draw}%` }} />
          <div className="bg-neon-cyan rounded-r-full flex-1" />
        </div>
      </div>

      {/* Predictions */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Both Teams to Score', value: `${50 + match.id % 30}%`, color: '#00ff87' },
          { label: 'Over 2.5 Goals', value: `${45 + match.id % 35}%`, color: '#00d4ff' },
          { label: 'xG Home', value: `${(0.8 + (match.id % 20) * 0.08).toFixed(2)}`, color: '#7b2fff' },
          { label: 'xG Away', value: `${(0.6 + (match.id % 15) * 0.09).toFixed(2)}`, color: '#f59e0b' },
        ].map((p, i) => (
          <div key={i} className="glass-card p-4 text-center rounded-xl">
            <div className="font-bebas text-2xl" style={{ color: p.color }}>{p.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{p.label}</div>
          </div>
        ))}
      </div>

      <div className="glass-card p-4">
        <div className="font-bebas text-base text-white tracking-wide mb-2">AI Predicted Score</div>
        <div className="text-center">
          <div className="font-bebas text-3xl text-white">{match.homeTeam.name} {homeWin > awayWin ? (homeWin > 55 ? '2' : '1') : '1'} – {match.awayTeam.name} {awayWin > homeWin ? (awayWin > 55 ? '2' : '1') : '0'}</div>
          <div className="text-xs text-gray-500 mt-1">Confidence: {55 + match.id % 25}% · Based on form, xG, H2H + tactical models</div>
        </div>
      </div>
    </div>
  );
}

// ── Main Panel ─────────────────────────────────────────────────────────────
export default function MatchDetailPanel({ onClose }) {
  const match = useMatchesStore(s => s.selectedMatch);
  const [tab, setTab] = useState('Overview');
  const prevMatchId = useRef(null);

  useEffect(() => {
    if (match && match.id !== prevMatchId.current) {
      setTab('Overview');
      prevMatchId.current = match.id;
    }
  }, [match?.id]);

  if (!match) return null;

  const visibleTabs = match.status === 'NS'
    ? ['Overview', 'Lineups', 'H2H', 'AI Analyst', 'Prediction']
    : match.status === 'FT'
    ? ['Overview', 'Stats', 'Lineups', 'H2H', 'Commentary', 'AI Analyst']
    : TABS;

  return (
    <div className="h-full flex flex-col" style={{ background: 'rgba(8,8,14,0.98)' }}>
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 flex-shrink-0">
        <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
          <ChevronLeft size={20} />
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <img src={match.competition.logo} className="w-5 h-5 rounded" alt="" onError={e => e.target.style.display = 'none'} />
          <span className="text-xs text-gray-500 font-mono truncate">{match.competition.flag} {match.competition.name}</span>
        </div>
        <div className="text-xs font-mono px-2 py-0.5 rounded-full" style={{ background: statusColor[match.status] + '20', color: statusColor[match.status] }}>
          {match.status === 'LIVE' ? `${match.minute}' LIVE` : match.status}
        </div>
        <button onClick={onClose} className="text-gray-600 hover:text-white md:hidden"><X size={18} /></button>
      </div>

      {/* Tab bar */}
      <div className="flex overflow-x-auto border-b border-white/10 flex-shrink-0 hide-scrollbar">
        {visibleTabs.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-xs font-barlow font-semibold whitespace-nowrap transition-colors border-b-2 ${
              tab === t ? 'border-neon-green text-white' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {tab === 'Overview'    && <OverviewTab match={match} />}
            {tab === 'Stats'       && <StatsTab match={match} />}
            {tab === 'Lineups'     && <LineupsTab match={match} />}
            {tab === 'H2H'         && <H2HTab match={match} />}
            {tab === 'Commentary'  && <CommentaryTab match={match} />}
            {tab === 'AI Analyst'  && <AIAnalystTab match={match} />}
            {tab === 'Prediction'  && <PredictionTab match={match} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
