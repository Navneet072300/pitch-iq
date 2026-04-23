import { useState } from 'react';

// Source chain:
//   1. fotmobId  → images.fotmob.com (public CDN, real player photos)
//   2. photo     → explicit URL (from API response)
//   3. DiceBear  → initials avatar (clean branded fallback)
export default function PlayerAvatar({ player = {}, size = 32, className = '', style = {} }) {
  const { name = '', fotmobId, photo } = player;

  const sources = [
    fotmobId && `https://images.fotmob.com/image_resources/playerimages/${fotmobId}.png`,
    photo,
    name && `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=1a1a2e&textColor=ffffff&fontFamily=Arial&fontSize=36`,
  ].filter(Boolean);

  const [idx, setIdx] = useState(0);

  if (!sources.length || idx >= sources.length) {
    const initials = name.split(' ').map(w => w[0] || '').join('').slice(0, 2).toUpperCase() || '?';
    return (
      <div
        className={`flex items-center justify-center rounded-full bg-gray-800 font-bold text-white select-none flex-shrink-0 ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.35, ...style }}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={sources[idx]}
      alt={name}
      className={`rounded-full object-cover flex-shrink-0 ${className}`}
      style={{ width: size, height: size, ...style }}
      onError={() => setIdx(i => i + 1)}
    />
  );
}
