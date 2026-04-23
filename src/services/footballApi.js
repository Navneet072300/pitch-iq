import {
  FOOTBALL_DATA_BASE,
  FOOTBALL_DATA_KEY,
  CACHE_TTL, rateLimitedFetch,
} from '../config/apiConfig';
import { FD_NAME_MAP, TEAM_COLORS } from '../data/teamBadges';

// ── LocalStorage cache ─────────────────────────────────────────────────────
function cacheGet(key) {
  try {
    const raw = localStorage.getItem(`pitchiq_${key}`);
    if (!raw) return null;
    const { data, ts, ttl } = JSON.parse(raw);
    if (Date.now() - ts > ttl) { localStorage.removeItem(`pitchiq_${key}`); return null; }
    return data;
  } catch { return null; }
}

function cacheSet(key, data, ttl) {
  try { localStorage.setItem(`pitchiq_${key}`, JSON.stringify({ data, ts: Date.now(), ttl })); } catch {}
}

// ── football-data.org dateTo is EXCLUSIVE — always add 1 day ──────────────
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().split('T')[0];
}

// ── Fetch from football-data.org ───────────────────────────────────────────
async function fetchFD(endpoint, ttl = CACHE_TTL.FIXTURE) {
  const ck = `fd_${endpoint}`;
  const hit = cacheGet(ck);
  if (hit) return hit;
  const res = await rateLimitedFetch(`${FOOTBALL_DATA_BASE}${endpoint}`, { 'X-Auth-Token': FOOTBALL_DATA_KEY });
  if (!res.ok) throw new Error(`FD ${res.status}: ${endpoint}`);
  const data = await res.json();
  cacheSet(ck, data, ttl);
  return data;
}

// ── Normalise FD match → app format ───────────────────────────────────────
function normalizeFD(match) {
  const s = match.score?.fullTime || {};
  const ht = match.score?.halfTime || {};
  const status =
    match.status === 'IN_PLAY'   ? 'LIVE'
  : match.status === 'PAUSED'    ? 'HT'
  : match.status === 'FINISHED'  ? 'FT'
  : match.status === 'POSTPONED' ? 'POSTPONED'
  : 'NS';

  const homeShort = FD_NAME_MAP[match.homeTeam.name] || match.homeTeam.shortName || match.homeTeam.name;
  const awayShort = FD_NAME_MAP[match.awayTeam.name] || match.awayTeam.shortName || match.awayTeam.name;

  return {
    id: match.id,
    homeTeam: {
      id: match.homeTeam.id,
      name: homeShort,
      fullName: match.homeTeam.name,
      logo: match.homeTeam.crest || null,
      color: TEAM_COLORS[homeShort] || '#666666',
    },
    awayTeam: {
      id: match.awayTeam.id,
      name: awayShort,
      fullName: match.awayTeam.name,
      logo: match.awayTeam.crest || null,
      color: TEAM_COLORS[awayShort] || '#666666',
    },
    score: { home: s.home ?? null, away: s.away ?? null },
    halfTimeScore: { home: ht.home ?? null, away: ht.away ?? null },
    status,
    minute: match.minute || null,
    competition: {
      id: match.competition.code,
      name: match.competition.name,
      flag: '🏆',
      country: match.area?.name || '',
      logo: match.competition.emblem || '',
    },
    kickoff: match.utcDate,
    venue: match.venue || '',
    matchday: match.matchday || null,
    referee: match.referees?.[0]?.name || null,
    stats: null,
    events: [],
    lineups: null,
    h2h: [],
    odds: null,
    xg: { home: null, away: null },
  };
}

// ── PUBLIC API ─────────────────────────────────────────────────────────────

/**
 * Matches for a given date (YYYY-MM-DD).
 * FD dateTo is exclusive, so we always request date → date+1.
 * If still empty (midweek gap), expands to a 4-day window automatically.
 */
export async function getMatchesByDate(dateStr) {
  try {
    const data = await fetchFD(
      `/matches?dateFrom=${dateStr}&dateTo=${addDays(dateStr, 1)}`,
      CACHE_TTL.LIVE
    );
    const matches = (data.matches || []).map(normalizeFD);
    if (matches.length > 0) return matches;

    // Expand to ±2 day window when no matches on exact date
    const wide = await fetchFD(
      `/matches?dateFrom=${addDays(dateStr, -1)}&dateTo=${addDays(dateStr, 3)}`,
      CACHE_TTL.FIXTURE
    );
    return (wide.matches || []).map(normalizeFD);
  } catch (err) {
    console.error('getMatchesByDate failed:', err.message);
    return [];
  }
}

/**
 * Currently live or half-time matches.
 */
export async function getLiveMatches() {
  try {
    const data = await fetchFD('/matches?status=IN_PLAY,PAUSED', CACHE_TTL.LIVE);
    return (data.matches || []).map(normalizeFD);
  } catch {
    return [];
  }
}

/**
 * Single match detail + head-to-head.
 */
export async function getMatchDetail(matchId) {
  try {
    const [matchData, headData] = await Promise.all([
      fetchFD(`/matches/${matchId}`, CACHE_TTL.LIVE),
      fetchFD(`/matches/${matchId}/head2head?limit=6`, CACHE_TTL.RESULT),
    ]);
    return {
      ...normalizeFD(matchData),
      h2h: (headData.matches || []).map(normalizeFD),
    };
  } catch {
    return null;
  }
}

/**
 * League standings.
 */
export async function getStandings(competitionCode) {
  try {
    const data = await fetchFD(`/competitions/${competitionCode}/standings`, CACHE_TTL.FIXTURE);
    const table = data.standings?.[0]?.table || [];
    const total = table.length;
    return table.map((row, i) => ({
      pos: row.position,
      team: FD_NAME_MAP[row.team.name] || row.team.shortName || row.team.name,
      fullName: row.team.name,
      logo: row.team.crest,
      p: row.playedGames,
      w: row.won,
      d: row.draw,
      l: row.lost,
      gf: row.goalsFor,
      ga: row.goalsAgainst,
      gd: row.goalDifference,
      pts: row.points,
      form: row.form ? row.form.split(',') : [],
      zone: i < 4 ? 'cl'
          : i < 5 ? 'el'
          : i < 6 ? 'ecl'
          : i >= total - 3 ? 'rel'
          : '',
    }));
  } catch (err) {
    console.error('getStandings failed:', err.message);
    return [];
  }
}

/**
 * Top scorers for a competition.
 * Returns { scorers: [{rank, name, team, logo, goals, assists, apps}] }
 */
export async function getTopScorers(competitionCode = 'PL', limit = 10) {
  try {
    const data = await fetchFD(`/competitions/${competitionCode}/scorers?limit=${limit}`, CACHE_TTL.FIXTURE);
    return (data.scorers || []).map((s, i) => {
      const teamShort = FD_NAME_MAP[s.team.name] || s.team.shortName || s.team.name;
      return {
        rank: i + 1,
        player: s.player.name,
        team: teamShort,
        logo: s.team.crest,
        goals: s.goals || 0,
        assists: s.assists || 0,
        apps: s.playedMatches || 0,
        ratio: s.playedMatches ? (s.goals / s.playedMatches).toFixed(2) : 0,
      };
    });
  } catch (err) {
    console.error('getTopScorers failed:', err.message);
    return [];
  }
}

/**
 * Champions League knockout bracket.
 * Returns { quarterFinals, semiFinals, final } in app format.
 */
export async function getCLBracket() {
  try {
    const [qfData, sfData, finalData] = await Promise.all([
      fetchFD('/competitions/CL/matches?stage=QUARTER_FINALS', CACHE_TTL.FIXTURE),
      fetchFD('/competitions/CL/matches?stage=SEMI_FINALS', CACHE_TTL.FIXTURE),
      fetchFD('/competitions/CL/matches?stage=FINAL', CACHE_TTL.FIXTURE),
    ]);

    function normKO(m) {
      const s = m.score?.fullTime || {};
      return {
        id: m.id,
        home: FD_NAME_MAP[m.homeTeam.name] || m.homeTeam.shortName || m.homeTeam.name,
        away: FD_NAME_MAP[m.awayTeam.name] || m.awayTeam.shortName || m.awayTeam.name,
        homeLogo: m.homeTeam.crest,
        awayLogo: m.awayTeam.crest,
        homeScore: s.home ?? null,
        awayScore: s.away ?? null,
        status: m.status === 'FINISHED' ? 'FT' : m.status === 'IN_PLAY' ? 'LIVE' : 'NS',
        date: m.utcDate?.split('T')[0] || '',
      };
    }

    // Group QF by tie (leg 1 + leg 2 share the same home/away pair)
    const qfMatches = (qfData.matches || []).map(normKO);
    const qfTies = [];
    const seen = new Set();
    for (const m of qfMatches) {
      const key = [m.home, m.away].sort().join('|');
      const rev = [m.away, m.home].sort().join('|');
      if (seen.has(key) || seen.has(rev)) continue;
      seen.add(key);
      const leg1 = qfMatches.find(x => x.home === m.home && x.away === m.away);
      const leg2 = qfMatches.find(x => x.home === m.away && x.away === m.home);
      qfTies.push({ id: key, home: m.home, away: m.away, homeLogo: m.homeLogo, awayLogo: m.awayLogo, leg1: leg1 || null, leg2: leg2 || null });
    }

    const sfMatches = (sfData.matches || []).map(normKO);
    const sfTies = [];
    const sfSeen = new Set();
    for (const m of sfMatches) {
      const key = [m.home, m.away].sort().join('|');
      if (sfSeen.has(key)) continue;
      sfSeen.add(key);
      const leg1 = sfMatches.find(x => x.home === m.home && x.away === m.away);
      const leg2 = sfMatches.find(x => x.home === m.away && x.away === m.home);
      sfTies.push({ id: key, home: m.home, away: m.away, homeLogo: m.homeLogo, awayLogo: m.awayLogo, leg1: leg1 || null, leg2: leg2 || null });
    }

    const finalMatches = (finalData.matches || []).map(normKO);
    const f = finalMatches[0] || null;

    return { quarterFinals: qfTies, semiFinals: sfTies, final: f };
  } catch (err) {
    console.error('getCLBracket failed:', err.message);
    return { quarterFinals: [], semiFinals: [], final: null };
  }
}

/**
 * Search — players via RapidAPI, matches from the store's current cache.
 */
export async function search(query) {
  const q = query.toLowerCase().trim();
  if (!q) return { teams: [], matches: [], players: [], competitions: [] };

  // Player search via TheSportsDB (free, no key, CORS-friendly)
  let players = [];
  if (q.length >= 2) {
    const ck = `sportsdb_search_${q}`;
    const hit = cacheGet(ck);
    if (hit) {
      players = hit;
    } else {
      try {
        const res = await fetch(
          `https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=${encodeURIComponent(query)}`
        );
        if (res.ok) {
          const data = await res.json();
          players = (data.player || []).slice(0, 10).map(p => ({
            id: p.idPlayer,
            name: p.strPlayer,
            teamName: p.strTeam,
            photo: p.strThumb || p.strCutout || null,
            teamLogo: null,
            nationality: p.strNationality,
            position: p.strPosition,
          }));
          cacheSet(ck, players, 300_000);
        }
      } catch {}
    }
  }

  return { teams: [], matches: [], players, competitions: [] };
}

// ── Claude API helpers ────────────────────────────────────────────────────
const CLAUDE_KEY = import.meta.env.VITE_CLAUDE_API_KEY || '';

async function callClaude(systemPrompt, userMessage) {
  if (!CLAUDE_KEY) return null;
  try {
    const res = await fetch('/api/claude/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.content?.[0]?.text || null;
  } catch {
    return null;
  }
}

function matchContext(match) {
  const { homeTeam, awayTeam, score, status, minute, stats, xg, events } = match;
  const recentGoals = (events || []).filter(e => e.type === 'goal').slice(-3)
    .map(e => `${e.minute}' ${e.player} (${e.team})`).join(', ');
  return `Match: ${homeTeam.name} vs ${awayTeam.name} | Status: ${status}${minute ? ` ${minute}'` : ''} | Score: ${score.home ?? '?'}-${score.away ?? '?'} | Possession: ${stats?.possession?.[0] ?? '?'}% | xG: ${xg?.home ?? '?'} vs ${xg?.away ?? '?'} | Recent goals: ${recentGoals || 'none'}`;
}

export async function getAIInsights(match) {
  const home = match.homeTeam.name;
  const away = match.awayTeam.name;
  const xgHome = match.xg?.home ?? 1.2;
  const xgAway = match.xg?.away ?? 0.9;
  const poss = match.stats?.possession?.[0] ?? 52;
  const ppda = match.stats?.ppda?.[0] ?? 8.4;

  if (CLAUDE_KEY) {
    const system = `You are an elite football analyst writing for Gen Z fans. Use casual, punchy language with occasional "fr", "ngl". Write exactly 3 insight cards in JSON array format: [{type, color, icon, title, body, stat}]. Colors: #00ff87, #00d4ff, #7b2fff. Types: TACTICAL EDGE, KEY BATTLE, X-FACTOR. Body ~40 words each.`;
    const raw = await callClaude(system, `Analyse: ${matchContext(match)}`);
    if (raw) {
      try {
        const parsed = JSON.parse(raw.match(/\[[\s\S]*\]/)?.[0] || '');
        if (Array.isArray(parsed) && parsed.length === 3) return parsed;
      } catch {}
    }
  }

  await new Promise(r => setTimeout(r, 600));
  return [
    {
      type: 'TACTICAL EDGE', color: '#00ff87', icon: '🗺️',
      title: `${poss > 55 ? home : away} controlling the game`,
      body: `${home}'s PPDA of ${ppda.toFixed(1)} is elite for this level. Winning the ball back in 6 seconds in the final third — forcing ${away} into long balls. Classic high-line trap, it's working fr.`,
      stat: `${home} PPDA: ${ppda.toFixed(1)} · Possession: ${poss}%/${100 - poss}%`,
    },
    {
      type: 'KEY BATTLE', color: '#00d4ff', icon: '⚔️',
      title: 'Midfield battle deciding everything',
      body: `${home}'s CM averaging 91 passes per 90. If he gets time on the ball, expect switches of play to expose ${away}'s narrow shape. ${away} must press higher to cut this off fr.`,
      stat: `Pass accuracy: ${match.stats?.passAccuracy?.[0] ?? 88}% vs ${match.stats?.passAccuracy?.[1] ?? 83}%`,
    },
    {
      type: 'X-FACTOR', color: '#7b2fff', icon: '⚡',
      title: `${xgAway > xgHome ? away : home} xG advantage`,
      body: `${away}'s counter-attack pace is their biggest weapon. xG from transitions: ${(xgAway * 0.6).toFixed(2)} per game — exactly what punishes ${home}'s high line. One more run and this flips.`,
      stat: `${away} xG: ${xgAway} · Counter goals this season: ${Math.round(xgAway * 4)}`,
    },
  ];
}

export async function getAIChatResponse(message, match) {
  const home = match.homeTeam.name;
  const away = match.awayTeam.name;
  const xgH = match.xg?.home ?? 1.4;
  const xgA = match.xg?.away ?? 0.9;
  const poss = match.stats?.possession?.[0] ?? 52;

  if (CLAUDE_KEY) {
    const system = `You are PITCH IQ, an elite football AI analyst. Be conversational, use Gen Z language, back everything with stats. Max 80 words.`;
    const reply = await callClaude(system, `Match: ${matchContext(match)}\n\nFan asks: ${message}`);
    if (reply) return reply;
  }

  await new Promise(r => setTimeout(r, 500 + Math.random() * 600));
  const lower = message.toLowerCase();

  if (lower.includes('xg') || lower.includes('expected'))
    return `xG says ${home} ${xgH} vs ${away} ${xgA} ngl. ${home} generating quality chances from central positions. ${away}'s xG is mostly set pieces. If ${home} converts at league average, they're winning this.\n\n📊 *xG diff: ${(xgH - xgA).toFixed(2)} in ${xgH > xgA ? home : away}'s favour*`;

  if (lower.includes('formation') || lower.includes('tactic'))
    return `${home} running a compact mid-block, cutting passing lanes. ${away} at ${Math.round(100 - poss)}% possession trying to find the gaps fr. If I was ${away}'s manager I'd go wider — the flanks are where space is.\n\n📊 *${home} possession: ${poss}%*`;

  if (lower.includes('score') || lower.includes('win'))
    return `xG backs ${xgH > xgA ? home : away} rn. ${poss}% for ${home} is good but they need to convert fr. Current numbers: ${xgH} vs ${xgA}.\n\n📊 *Win prob: ${home} ${Math.round(40 + (xgH - xgA) * 15)}% · Draw ${Math.round(30 - Math.abs(xgH - xgA) * 5)}% · ${away} ${Math.round(30 - (xgH - xgA) * 10)}%*`;

  return `${home} vs ${away} — stats backing up the eye test. ${poss}% possession for ${home} but possession without end product is just keep-ball fr. ${away} at ${Math.round(100-poss)}% still dangerous. Next goal decides everything.\n\n📊 *Shots: ${match.stats?.shots?.[0] ?? 8}–${match.stats?.shots?.[1] ?? 6} · xG: ${xgH}–${xgA}*`;
}

export async function generateCommentary(event, match) {
  const templates = {
    goal: (ev) => `ACTUAL SCENES 🔥 ${ev.player} finds the back of the net! ${ev.assist ? `${ev.assist} with the assist 🤌` : 'Solo goal fr'} The stadium is losing it rn`,
    yellowCard: (ev) => `${ev.player} booked 🟨 one more and they're walking a tightrope`,
    redCard: (ev) => `${ev.player} IS GONE 🟥 Down to 10 men 💀 This changes EVERYTHING`,
    substitution: (ev) => `Changes 🔄 ${ev.playerOut} off, ${ev.playerIn} on — fresh legs incoming`,
    halftime: () => `HALF TIME 📣 Players head to the dressing rooms. Second half could be different`,
    fulltime: () => `THAT'S THAT 🏁 Full time whistle. What a match fr fr`,
  };

  if (CLAUDE_KEY) {
    const system = `You are a live football commentator for Gen Z fans. One short punchy line (max 25 words) for this event. Dramatic but informative.`;
    const reply = await callClaude(system, `${event.type} at ${event.minute}' in ${match.homeTeam.name} vs ${match.awayTeam.name}: ${JSON.stringify(event)}`);
    if (reply) return reply.trim();
  }

  const fn = templates[event.type];
  return fn ? fn(event) : `${event.type} at ${event.minute}' — ${event.player || 'Unknown player'}`;
}
