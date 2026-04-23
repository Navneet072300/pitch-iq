import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, ChevronRight } from 'lucide-react';
import { useMatchesStore } from '../../store/matchesStore';
import TeamLogo from '../ui/TeamLogo';

const STATUS_PILL = {
  LIVE:      { label: 'LIVE',       bg: '#ef4444', text: '#fff', pulse: true },
  HT:        { label: 'HT',         bg: '#f59e0b', text: '#000' },
  FT:        { label: 'FT',         bg: '#374151', text: '#9ca3af' },
  NS:        { label: '',           bg: 'transparent', text: '#6b7280' },
  POSTPONED: { label: 'PST',        bg: '#374151', text: '#9ca3af' },
};

function ScoreOrTime({ match, showOdds }) {
  const { status, score, minute, kickoff, odds } = match;
  const time = kickoff ? new Date(kickoff).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
  const homeWin = status === 'FT' || status === 'LIVE' || status === 'HT';
  const homeLeads = homeWin && score.home > score.away;
  const awayLeads = homeWin && score.away > score.home;

  if (status === 'NS') {
    return (
      <div className="text-center min-w-[64px]">
        <div className="font-mono text-sm text-white">{time}</div>
        {showOdds && odds && (
          <div className="flex gap-1 mt-1 text-[10px] font-mono">
            <span className="px-1 py-0.5 rounded" style={{ background: 'rgba(0,255,135,0.1)', color: '#00ff87' }}>{odds.home}</span>
            <span className="px-1 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: '#9ca3af' }}>{odds.draw}</span>
            <span className="px-1 py-0.5 rounded" style={{ background: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}>{odds.away}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="text-center min-w-[64px]">
      <div className="font-bebas text-2xl leading-none">
        <span style={{ color: homeLeads ? '#fff' : '#6b7280' }}>{score.home ?? '–'}</span>
        <span className="mx-1 text-gray-700">–</span>
        <span style={{ color: awayLeads ? '#fff' : '#6b7280' }}>{score.away ?? '–'}</span>
      </div>
      {(status === 'LIVE' && minute) && (
        <div className="text-[10px] font-mono text-neon-green mt-0.5">{minute}'</div>
      )}
      {status === 'FT' && <div className="text-[10px] font-mono text-gray-600 mt-0.5">FT</div>}
      {status === 'HT' && <div className="text-[10px] font-mono text-amber-500 mt-0.5">HT</div>}
    </div>
  );
}

export default function MatchRow({ match, showOdds }) {
  const [hovered, setHovered] = useState(false);
  const { selectedMatch, setSelectedMatch, favouriteMatches, toggleFavouriteMatch } = useMatchesStore();
  const isSelected = selectedMatch?.id === match.id;
  const isFav = favouriteMatches.has(match.id);
  const isLive = match.status === 'LIVE' || match.status === 'HT';
  const isHomeWin = match.status === 'FT' && match.score.home > match.score.away;
  const isAwayWin = match.status === 'FT' && match.score.away > match.score.home;

  return (
    <motion.div
      layout
      className="relative cursor-pointer transition-colors"
      style={{
        borderLeft: isLive ? '2px solid #00ff87' : isSelected ? '2px solid #7b2fff' : '2px solid transparent',
        background: isSelected ? 'rgba(123,47,255,0.08)' : hovered ? 'rgba(255,255,255,0.04)' : 'transparent',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setSelectedMatch(match)}
    >
      {/* Live pulse overlay */}
      {isLive && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0.04, 0.1, 0.04] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{ background: 'linear-gradient(90deg, rgba(0,255,135,0.08) 0%, transparent 40%)' }}
        />
      )}

      <div className="flex items-center gap-3 px-4 py-2.5">
        {/* Status pill / time */}
        <div className="w-10 flex-shrink-0">
          {isLive ? (
            <div className="flex items-center gap-1">
              <motion.div
                className="w-1.5 h-1.5 rounded-full bg-neon-green"
                animate={{ scale: [1, 1.5, 1], opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <span className="text-[10px] font-mono text-neon-green">{match.minute || 'HT'}'</span>
            </div>
          ) : (
            <span className="text-[11px] font-mono text-gray-500">
              {match.status === 'FT' ? 'FT' : match.kickoff ? new Date(match.kickoff).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
            </span>
          )}
        </div>

        {/* Home team */}
        <div className={`flex items-center gap-2 flex-1 min-w-0 ${isHomeWin ? 'opacity-100' : isAwayWin ? 'opacity-40' : 'opacity-90'}`}>
          <TeamLogo name={match.homeTeam.name} src={match.homeTeam.logo} size={24} />
          <span className={`text-sm truncate font-barlow ${isHomeWin ? 'font-bold text-white' : 'text-gray-300'}`}>
            {match.homeTeam.name}
          </span>
        </div>

        {/* Score */}
        <ScoreOrTime match={match} showOdds={showOdds} />

        {/* Away team */}
        <div className={`flex items-center gap-2 flex-1 min-w-0 justify-end ${isAwayWin ? 'opacity-100' : isHomeWin ? 'opacity-40' : 'opacity-90'}`}>
          <span className={`text-sm truncate font-barlow text-right ${isAwayWin ? 'font-bold text-white' : 'text-gray-300'}`}>
            {match.awayTeam.name}
          </span>
          <TeamLogo name={match.awayTeam.name} src={match.awayTeam.logo} size={24} />
        </div>

        {/* Actions */}
        <button
          className="ml-2 flex-shrink-0 p-1 rounded transition-colors"
          onClick={e => { e.stopPropagation(); toggleFavouriteMatch(match.id); }}
        >
          <Star size={14} fill={isFav ? '#f59e0b' : 'none'} color={isFav ? '#f59e0b' : '#374151'} />
        </button>
      </div>

      {/* Hover quick stats strip */}
      {hovered && match.stats && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="px-4 pb-2 flex items-center gap-4 text-xs border-t border-white/5"
        >
          <span className="text-gray-500">xG: <span className="text-neon-green">{match.xg?.home ?? '–'}</span></span>
          <span className="text-gray-500">Poss: <span className="text-neon-cyan">{match.stats.possession?.[0] ?? '–'}%</span></span>
          <span className="text-gray-500">xG: <span className="text-neon-cyan">{match.xg?.away ?? '–'}</span></span>
          <button
            className="ml-auto flex items-center gap-1 text-xs text-neon-purple hover:text-white transition-colors"
            onClick={e => { e.stopPropagation(); setSelectedMatch(match); }}
          >
            Full Analysis <ChevronRight size={11} />
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
