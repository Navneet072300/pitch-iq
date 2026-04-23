// Team badge sources:
//   Primary  → Fotmob public CDN (real logos, hi-res, no auth)
//   Fallback → football-data.org SVG crests (also public)
const FM  = 'https://images.fotmob.com/image_resources/logo/teamlogo';
const FD  = 'https://crests.football-data.org';

// Fotmob team IDs (used for CDN logo URLs and the player search API)
export const FOTMOB_TEAM_IDS = {
  // ── Premier League ────────────────────────────────────────────────────────
  'Arsenal':         9825,
  'Man City':        8456,
  'Liverpool':       8650,
  'Chelsea':         8455,
  'Man Utd':         10260,
  'Tottenham':       8586,
  'Newcastle':       10261,
  'Aston Villa':     10252,
  'West Ham':        8654,
  'Brighton':        10204,
  'Brentford':       9937,
  'Wolves':          8602,
  'Crystal Palace':  8668,   // Note: Everton is also 8668; Crystal Palace ≈ 8656
  'Everton':         8668,
  'Fulham':          8659,
  'Burnley':         8618,
  'Sheffield Utd':   8560,
  // ── La Liga ───────────────────────────────────────────────────────────────
  'Real Madrid':     8633,
  'Barcelona':       8634,
  'Atletico':        9906,
  'Athletic Bilbao': 8315,
  'Real Betis':      9907,
  'Villarreal':      10205,
  // ── Bundesliga ────────────────────────────────────────────────────────────
  'Bayern':          9823,
  'Dortmund':        9789,
  'Leverkusen':      8178,
  // ── Serie A ───────────────────────────────────────────────────────────────
  'Inter':           8636,
  'Juventus':        9885,
  'Napoli':          9875,
  'Milan':           8564,
  // ── Ligue 1 ───────────────────────────────────────────────────────────────
  'PSG':             9847,
};

// Fotmob league IDs (for league logo URLs)
export const FOTMOB_LEAGUE_IDS = {
  'PL':   47,
  'PD':   87,
  'BL1':  54,
  'SA':   55,
  'FL1':  53,
  'CL':   42,
  'EL':   73,
  'FA':   132,
  'MLS':  130,
};

export const TEAM_BADGES = {
  // ── Premier League ──────────────────────────────────────────────────────
  'Arsenal':         `${FD}/57.svg`,
  'Man City':        `${FD}/65.svg`,
  'Liverpool':       `${FD}/64.svg`,
  'Chelsea':         `${FD}/61.svg`,
  'Man Utd':         `${FD}/66.svg`,
  'Tottenham':       `${FD}/73.svg`,
  'Newcastle':       `${FD}/67.svg`,
  'Aston Villa':     `${FD}/58.svg`,
  'West Ham':        `${FD}/563.svg`,
  'Brighton':        `${FD}/397.svg`,
  'Brentford':       `${FD}/402.svg`,
  'Wolves':          `${FD}/76.svg`,
  'Crystal Palace':  `${FD}/354.svg`,
  'Everton':         `${FD}/62.svg`,
  'Fulham':          `${FD}/63.svg`,
  'Burnley':         `${FD}/328.svg`,
  'Luton':           `${FD}/389.svg`,
  'Sheffield Utd':   `${FD}/356.svg`,
  // ── La Liga ─────────────────────────────────────────────────────────────
  'Real Madrid':     `${FD}/86.svg`,
  'Barcelona':       `${FD}/81.svg`,
  'Atletico':        `${FD}/78.svg`,
  'Sevilla':         `${FD}/559.svg`,
  'Villarreal':      `${FD}/250.svg`,
  'Athletic Bilbao': `${FD}/77.svg`,
  'Valencia':        `${FD}/95.svg`,
  'Real Betis':      `${FD}/90.svg`,
  'Girona':          `${FD}/298.svg`,
  'Almeria':         `${FD}/5631.svg`,
  // ── Bundesliga ───────────────────────────────────────────────────────────
  'Bayern':          `${FD}/5.svg`,
  'Dortmund':        `${FD}/4.svg`,
  'Leverkusen':      `${FD}/3.svg`,
  'RB Leipzig':      `${FD}/721.svg`,
  'Stuttgart':       `${FD}/10.svg`,
  'Frankfurt':       `${FD}/19.svg`,
  'Wolfsburg':       `${FD}/11.svg`,
  'Union Berlin':    `${FD}/28687.svg`,
  'Werder Bremen':   `${FD}/12.svg`,
  // ── Serie A ──────────────────────────────────────────────────────────────
  'Inter':           `${FD}/108.svg`,
  'Juventus':        `${FD}/109.svg`,
  'Napoli':          `${FD}/113.svg`,
  'Milan':           `${FD}/98.svg`,
  'Roma':            `${FD}/100.svg`,
  'Lazio':           `${FD}/110.svg`,
  'Atalanta':        `${FD}/107.svg`,
  'Fiorentina':      `${FD}/99.svg`,
  // ── Ligue 1 ─────────────────────────────────────────────────────────────
  'PSG':             `${FD}/524.svg`,
  'Lyon':            `${FD}/523.svg`,
  'Marseille':       `${FD}/516.svg`,
  'Monaco':          `${FD}/548.svg`,
  'Rennes':          `${FD}/529.svg`,
  'Lens':            `${FD}/546.svg`,
  // ── Eredivisie ───────────────────────────────────────────────────────────
  'Ajax':            `${FD}/678.svg`,
  'PSV':             `${FD}/674.svg`,
  'Feyenoord':       `${FD}/675.svg`,
  // ── South America ────────────────────────────────────────────────────────
  'Flamengo':        `${FD}/1747.svg`,
  'Palmeiras':       `${FD}/1783.svg`,
  'River Plate':     `${FD}/714.svg`,
  'Boca Juniors':    `${FD}/713.svg`,
  // ── MLS ──────────────────────────────────────────────────────────────────
  'Inter Miami':     `${FD}/5614.svg`,
  'LA Galaxy':       `${FD}/1659.svg`,
  'Atlanta United':  `${FD}/5596.svg`,
  'LAFC':            `${FD}/5597.svg`,
};

// Competition emblems (football-data.org public CDN)
export const COMP_LOGOS = {
  'PL':  `${FD}/PL.png`,
  'PD':  `${FD}/PD.png`,
  'BL1': `${FD}/BL1.png`,
  'SA':  `${FD}/SA.png`,
  'FL1': `${FD}/FL1.png`,
  'CL':  `${FD}/CL.png`,
  'EL':  `${FD}/EL.png`,
  'FA':  `${FD}/FAC.png`,
};

// Team brand colours
export const TEAM_COLORS = {
  'Arsenal': '#EF0107', 'Man City': '#6CABDD', 'Liverpool': '#C8102E',
  'Tottenham': '#132257', 'Chelsea': '#034694', 'Man Utd': '#DA291C',
  'Newcastle': '#241F20', 'Aston Villa': '#7B003A', 'Brighton': '#0057B8',
  'West Ham': '#7A263A', 'Fulham': '#CC0000', 'Brentford': '#E30613',
  'Wolves': '#FDB913', 'Everton': '#003399', 'Crystal Palace': '#1B458F',
  'Burnley': '#6C1D45', 'Luton': '#F78F1E', 'Sheffield Utd': '#EE2737',
  'Real Madrid': '#FEBE10', 'Barcelona': '#A50044', 'Atletico': '#CB3524',
  'Sevilla': '#D4000B', 'Villarreal': '#FFE000', 'Athletic Bilbao': '#EE2523',
  'Real Betis': '#00954C', 'Valencia': '#FF7F00', 'Girona': '#9B0000',
  'Bayern': '#DC052D', 'Dortmund': '#FDE100', 'Leverkusen': '#E32221',
  'RB Leipzig': '#DD0741', 'Stuttgart': '#E32221', 'Frankfurt': '#E1000F',
  'Wolfsburg': '#65B32E', 'Union Berlin': '#EB1923', 'Werder Bremen': '#1D9253',
  'Inter': '#010EA8', 'Juventus': '#000000', 'Napoli': '#12A0D7',
  'Milan': '#FB090B', 'Roma': '#AE0010', 'Lazio': '#8EB3E9',
  'Atalanta': '#1B77BC', 'Fiorentina': '#4C2F8A',
  'PSG': '#004170', 'Lyon': '#1B3FA0', 'Marseille': '#2FAEE0',
  'Monaco': '#E2002D', 'Rennes': '#DA291C', 'Lens': '#EABD00',
  'Atlanta United': '#80000A', 'Inter Miami': '#F7B5CD',
  'LA Galaxy': '#002F65', 'LAFC': '#C39E6D',
  'Mumbai City': '#E8532B', 'Mohun Bagan': '#1A5940',
  'Flamengo': '#CC1000', 'Palmeiras': '#006437',
  'River Plate': '#EB1A23', 'Boca Juniors': '#003DA5',
  'Ajax': '#CC0000', 'PSV': '#E62525', 'Feyenoord': '#C8101B',
};

// Maps football-data.org full team names → our short-name keys
export const FD_NAME_MAP = {
  // Premier League
  'Arsenal FC': 'Arsenal',
  'Manchester City FC': 'Man City',
  'Liverpool FC': 'Liverpool',
  'Chelsea FC': 'Chelsea',
  'Manchester United FC': 'Man Utd',
  'Tottenham Hotspur FC': 'Tottenham',
  'Newcastle United FC': 'Newcastle',
  'Aston Villa FC': 'Aston Villa',
  'West Ham United FC': 'West Ham',
  'Brighton & Hove Albion FC': 'Brighton',
  'Brentford FC': 'Brentford',
  'Wolverhampton Wanderers FC': 'Wolves',
  'Crystal Palace FC': 'Crystal Palace',
  'Everton FC': 'Everton',
  'Fulham FC': 'Fulham',
  'Burnley FC': 'Burnley',
  'Sheffield United FC': 'Sheffield Utd',
  'Luton Town FC': 'Luton',
  'Nottingham Forest FC': 'Nottingham',
  'AFC Bournemouth': 'Bournemouth',
  'Leicester City FC': 'Leicester',
  'Ipswich Town FC': 'Ipswich',
  'Sunderland AFC': 'Sunderland',
  'Leeds United FC': 'Leeds',
  // La Liga
  'Real Madrid CF': 'Real Madrid',
  'FC Barcelona': 'Barcelona',
  'Club Atlético de Madrid': 'Atletico',
  'Sevilla FC': 'Sevilla',
  'Villarreal CF': 'Villarreal',
  'Athletic Club': 'Athletic Bilbao',
  'Valencia CF': 'Valencia',
  'Real Betis Balompié': 'Real Betis',
  'Girona FC': 'Girona',
  // Bundesliga
  'FC Bayern München': 'Bayern',
  'Borussia Dortmund': 'Dortmund',
  'Bayer 04 Leverkusen': 'Leverkusen',
  'RB Leipzig': 'RB Leipzig',
  'VfB Stuttgart': 'Stuttgart',
  'Eintracht Frankfurt': 'Frankfurt',
  'VfL Wolfsburg': 'Wolfsburg',
  '1. FC Union Berlin': 'Union Berlin',
  'SV Werder Bremen': 'Werder Bremen',
  // Serie A
  'FC Internazionale Milano': 'Inter',
  'Juventus FC': 'Juventus',
  'SSC Napoli': 'Napoli',
  'AC Milan': 'Milan',
  'AS Roma': 'Roma',
  'SS Lazio': 'Lazio',
  'Atalanta BC': 'Atalanta',
  'ACF Fiorentina': 'Fiorentina',
  // Ligue 1
  'Paris Saint-Germain FC': 'PSG',
  'Olympique Lyonnais': 'Lyon',
  'Olympique de Marseille': 'Marseille',
  'AS Monaco FC': 'Monaco',
  'Stade Rennais FC 1901': 'Rennes',
  'Racing Club de Lens': 'Lens',
  // Eredivisie
  'AFC Ajax': 'Ajax',
  'PSV': 'PSV',
  'Feyenoord': 'Feyenoord',
};

// Normalize a football-data.org full name to our short key
export function normalizeName(name) {
  return FD_NAME_MAP[name] || name;
}

// Returns [primaryUrl, fallbackUrl] — TeamLogo tries primary first, then fallback
export function getTeamBadgeUrls(name) {
  const key = FD_NAME_MAP[name] || name;
  const fotmobId = FOTMOB_TEAM_IDS[key];
  const primary  = fotmobId ? `${FM}/${fotmobId}_xsmall.png` : null;
  const fallback = TEAM_BADGES[key] || null;
  return [primary, fallback].filter(Boolean);
}

export function getTeamColor(name) {
  const key = FD_NAME_MAP[name] || name;
  return TEAM_COLORS[key] || '#374151';
}

// Convenience single-URL getter (primary source)
export function getTeamBadge(name) {
  const fotmobId = FOTMOB_TEAM_IDS[name];
  return fotmobId ? `${FM}/${fotmobId}_xsmall.png` : (TEAM_BADGES[name] || null);
}

// Competition logo — Fotmob first, FD fallback
export function getCompLogo(compId) {
  const fmId = FOTMOB_LEAGUE_IDS[compId];
  return fmId
    ? `https://images.fotmob.com/image_resources/logo/leaguelogo/dark/${fmId}.png`
    : (COMP_LOGOS[compId] || null);
}
