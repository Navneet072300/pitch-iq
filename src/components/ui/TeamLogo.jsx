import { useState } from 'react';
import { getTeamBadgeUrls, TEAM_COLORS } from '../../data/teamBadges';

// Source chain: Fotmob CDN → football-data.org SVG → colored initials
export default function TeamLogo({ name = '', src, size = 32, className = '', style = {} }) {
  const sources = src
    ? [src, ...getTeamBadgeUrls(name)]
    : getTeamBadgeUrls(name);

  const [idx, setIdx] = useState(0);
  const color = TEAM_COLORS[name] || '#374151';

  if (!sources.length || idx >= sources.length) {
    const initials = name.split(' ').map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || '?';
    return (
      <div
        className={`flex items-center justify-center rounded-full font-bold text-white select-none flex-shrink-0 ${className}`}
        style={{ width: size, height: size, background: color, fontSize: size * 0.38, ...style }}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={sources[idx]}
      alt={name}
      className={`rounded-full object-contain flex-shrink-0 ${className}`}
      style={{ width: size, height: size, ...style }}
      onError={() => setIdx(i => i + 1)}
    />
  );
}
