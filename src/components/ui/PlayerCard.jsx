import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Sparkline from './Sparkline';

const positionColors = {
  ST: '#ef4444', LW: '#ef4444', RW: '#ef4444',
  CAM: '#f59e0b', CM: '#f59e0b', CDM: '#f59e0b',
  CB: '#3b82f6', LB: '#3b82f6', RB: '#3b82f6',
  GK: '#8b5cf6',
};

const badgeConfig = {
  'in-form': { color: '#00ff87', label: 'IN FORM', icon: TrendingUp },
  'rising': { color: '#00d4ff', label: 'RISING', icon: TrendingUp },
  'struggling': { color: '#ef4444', label: 'STRUGGLING', icon: TrendingDown },
  default: { color: '#6b7280', label: 'STABLE', icon: Minus },
};

const getPlayerInitials = (name) =>
  name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

const getPositionColor = (pos) => positionColors[pos] || '#6b7280';

export default function PlayerCard({ player, onClick, compact = false }) {
  const [flipped, setFlipped] = useState(false);
  const badge = badgeConfig[player.badge] || badgeConfig.default;
  const BadgeIcon = badge.icon;
  const avgForm = (player.form.reduce((a, b) => a + b, 0) / player.form.length).toFixed(1);

  if (compact) {
    return (
      <motion.div
        whileHover={{ y: -4, boxShadow: '0 20px 60px rgba(0,255,135,0.2)' }}
        whileTap={{ scale: 0.97 }}
        onClick={onClick}
        className="glass-card p-4 cursor-pointer flex items-center gap-4"
        style={{ border: `1px solid ${badge.color}33` }}
      >
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0"
          style={{ background: `${getPositionColor(player.position)}22`, border: `1px solid ${getPositionColor(player.position)}44` }}>
          {getPlayerInitials(player.name)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-barlow font-bold text-white truncate" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>
            {player.name}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs px-1.5 py-0.5 rounded font-bold"
              style={{ background: `${getPositionColor(player.position)}22`, color: getPositionColor(player.position), fontFamily: 'DM Mono, monospace' }}>
              {player.position}
            </span>
            <span className="text-xs text-gray-500">{player.team}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', color: badge.color }}>
            {player.rating}
          </div>
          <div className="text-xs text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>OVR</div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flip-card h-64 w-44 cursor-pointer" onClick={() => setFlipped(f => !f)}>
      <div className={`flip-card-inner relative w-full h-full ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
        {/* Front */}
        <div className="flip-card-front absolute inset-0 glass-card overflow-hidden"
          style={{ border: `1px solid ${badge.color}44`, boxShadow: `0 0 20px ${badge.color}22` }}>
          <div className="h-full flex flex-col p-3">
            {/* Header */}
            <div className="flex justify-between items-start mb-2">
              <div className="flex flex-col items-center">
                <span className="text-3xl font-bebas" style={{ fontFamily: 'Bebas Neue, cursive', color: badge.color, lineHeight: 1 }}>
                  {player.rating}
                </span>
                <span className="text-xs font-bold px-1.5 py-0.5 rounded"
                  style={{ background: `${getPositionColor(player.position)}22`, color: getPositionColor(player.position), fontFamily: 'DM Mono, monospace', fontSize: '10px' }}>
                  {player.position}
                </span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 rounded-full"
                style={{ background: `${badge.color}22`, border: `1px solid ${badge.color}44` }}>
                <BadgeIcon size={10} color={badge.color} />
                <span className="text-[9px] font-bold" style={{ color: badge.color, fontFamily: 'DM Mono, monospace' }}>
                  {badge.label}
                </span>
              </div>
            </div>

            {/* Avatar */}
            <div className="flex-1 flex items-center justify-center">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold"
                style={{ background: `linear-gradient(135deg, ${badge.color}22, ${badge.color}44)`, border: `2px solid ${badge.color}66`, boxShadow: `0 0 20px ${badge.color}33` }}>
                {getPlayerInitials(player.name)}
              </div>
            </div>

            {/* Name & Team */}
            <div className="text-center">
              <p className="font-bebas text-lg text-white leading-tight" style={{ fontFamily: 'Bebas Neue, cursive' }}>
                {player.name.split(' ').slice(-1)[0].toUpperCase()}
              </p>
              <p className="text-xs text-gray-500">{player.team}</p>
            </div>

            {/* Form sparkline */}
            <div className="mt-2">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>FORM</span>
                <span className="text-[10px] font-bold" style={{ color: badge.color, fontFamily: 'DM Mono, monospace' }}>{avgForm}</span>
              </div>
              <Sparkline data={player.form} color={badge.color} height={24} />
            </div>
          </div>
        </div>

        {/* Back */}
        <div className="flip-card-back absolute inset-0 glass-card overflow-hidden"
          style={{ border: `1px solid #00d4ff44`, boxShadow: '0 0 20px rgba(0,212,255,0.15)' }}>
          <div className="h-full p-3 flex flex-col">
            <p className="text-xs font-bold text-center mb-3 gradient-text-purple" style={{ fontFamily: 'DM Mono, monospace' }}>
              {player.name.split(' ').slice(-1)[0].toUpperCase()} STATS
            </p>
            <div className="space-y-2 flex-1">
              {[
                { label: 'Goals', value: player.stats.goals },
                { label: 'Assists', value: player.stats.assists },
                { label: 'Pass%', value: player.stats.passAccuracy, suffix: '%' },
                { label: 'xG', value: player.stats.xG, decimals: 1 },
              ].map((stat) => (
                <div key={stat.label} className="flex justify-between items-center">
                  <span className="text-[10px] text-gray-500 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>{stat.label}</span>
                  <span className="text-sm font-bold neon-text-cyan font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                    {stat.decimals ? stat.value.toFixed(stat.decimals) : stat.value}{stat.suffix || ''}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-center mt-2">
              <span className="text-[9px] text-gray-600 font-mono" style={{ fontFamily: 'DM Mono, monospace' }}>
                #{player.number} · {player.nationality}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
