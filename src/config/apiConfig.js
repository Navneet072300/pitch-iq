// Route through Vite dev proxy to fix CORS (football-data.org only allows http://localhost, not :5173)
export const FOOTBALL_DATA_BASE = '/api/fd/v4';
export const API_FOOTBALL_BASE = 'https://v3.football.api-sports.io';
export const RAPIDAPI_FOOTBALL_BASE = 'https://free-api-live-football-data.p.rapidapi.com';
export const RAPIDAPI_FOOTBALL_HOST = 'free-api-live-football-data.p.rapidapi.com';

// Fotmob public CDN — no auth needed, used for player photos + team/league logos
export const FOTMOB_CDN = 'https://images.fotmob.com/image_resources';
export const fotmobPlayer = (id) => `${FOTMOB_CDN}/playerimages/${id}.png`;
export const fotmobTeam   = (id) => `${FOTMOB_CDN}/logo/teamlogo/${id}_xsmall.png`;
export const fotmobLeague = (id) => `${FOTMOB_CDN}/logo/leaguelogo/dark/${id}.png`;

export const FOOTBALL_DATA_KEY = import.meta.env.VITE_FOOTBALL_DATA_KEY || '';
export const API_FOOTBALL_KEY  = import.meta.env.VITE_API_FOOTBALL_KEY  || '';
export const RAPIDAPI_KEY      = import.meta.env.VITE_RAPIDAPI_KEY      || '';
export const CLAUDE_API_KEY    = import.meta.env.VITE_CLAUDE_API_KEY    || '';

export const IS_DEMO_MODE = !FOOTBALL_DATA_KEY && !API_FOOTBALL_KEY;

export const COMPETITIONS = {
  PL:  { name: 'Premier League',    country: 'England',      flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', color: '#3D195B', source: 'fd', fdCode: 'PL'  },
  PD:  { name: 'La Liga',           country: 'Spain',        flag: '🇪🇸', color: '#D4A017', source: 'fd', fdCode: 'PD'  },
  BL1: { name: 'Bundesliga',        country: 'Germany',      flag: '🇩🇪', color: '#D20515', source: 'fd', fdCode: 'BL1' },
  SA:  { name: 'Serie A',           country: 'Italy',        flag: '🇮🇹', color: '#024494', source: 'fd', fdCode: 'SA'  },
  FL1: { name: 'Ligue 1',           country: 'France',       flag: '🇫🇷', color: '#091C3E', source: 'fd', fdCode: 'FL1' },
  CL:  { name: 'Champions League',  country: 'Europe',       flag: '🇪🇺', color: '#001E62', source: 'fd', fdCode: 'CL'  },
  EL:  { name: 'Europa League',     country: 'Europe',       flag: '🇪🇺', color: '#FF6700', source: 'fd', fdCode: 'EL'  },
  EC:  { name: 'Conference League', country: 'Europe',       flag: '🇪🇺', color: '#00A650', source: 'fd', fdCode: 'EC'  },
  FA:  { name: 'FA Cup',            country: 'England',      flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', color: '#3D195B', source: 'af', afCode: 45   },
  MLS: { name: 'MLS',               country: 'USA',          flag: '🇺🇸', color: '#002B5C', source: 'af', afCode: 253  },
  ISL: { name: 'ISL',               country: 'India',        flag: '🇮🇳', color: '#FF6D01', source: 'af', afCode: 323  },
  COPA:{ name: 'Copa Libertadores', country: 'South America',flag: '🌎', color: '#FFC72C', source: 'af', afCode: 13   },
  CLI: { name: 'Copa Libertadores', country: 'South America',flag: '🌎', color: '#FFC72C', source: 'fd', fdCode: 'CLI' },
  BSA: { name: 'Brasileirao',       country: 'Brazil',       flag: '🇧🇷', color: '#009C3B', source: 'fd', fdCode: 'BSA' },
  DED: { name: 'Eredivisie',        country: 'Netherlands',  flag: '🇳🇱', color: '#F36F21', source: 'fd', fdCode: 'DED' },
};

export const CACHE_TTL = {
  LIVE:    60_000,   // 60 seconds
  FIXTURE: 300_000,  // 5 minutes
  RESULT:  600_000,  // 10 minutes
};

export const POLL_INTERVAL = {
  LIST:       30_000,
  DETAIL:     15_000,
  COMMENTARY: 10_000,
};

// Unified fetchMatch helper with rate limiting
let lastFetchTime = 0;
const RATE_LIMIT_DELAY = 200;

export async function rateLimitedFetch(url, headers = {}) {
  const now = Date.now();
  const wait = RATE_LIMIT_DELAY - (now - lastFetchTime);
  if (wait > 0) await new Promise(r => setTimeout(r, wait));
  lastFetchTime = Date.now();
  return fetch(url, { headers });
}
