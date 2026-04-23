# Pitch IQ ⚽

Next-gen football analytics dashboard for the culture. Live data, tournament brackets, league tables, and AI-powered match insights.

## Features

- **Live Matches** — Real-time scores across Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Champions League & more
- **League Tables** — Live standings with form, goal difference, and qualification zones. Switch between 5 top leagues
- **UCL Bracket** — Symmetric knockout bracket with live results, aggregate scores, and team path highlighting
- **AI Insights** — Claude-powered match analysis, tactical breakdowns, and live commentary
- **Player Search** — TheSportsDB integration for player lookup with photos

## Tech Stack

- React 18 + Vite 5
- Tailwind CSS + Framer Motion
- Zustand (state management)
- football-data.org API (live match & standings data)
- TheSportsDB (player search)
- Claude API (AI insights)

## Setup

```bash
npm install
```

Create `.env.local`:
```env
VITE_FOOTBALL_DATA_KEY=your_key_here
VITE_API_FOOTBALL_KEY=your_key_here
VITE_RAPIDAPI_KEY=your_key_here
VITE_CLAUDE_API_KEY=your_key_here
```

```bash
npm run dev
```

## Data Sources

- [football-data.org](https://www.football-data.org/) — matches, standings, scorers, UCL bracket
- [TheSportsDB](https://www.thesportsdb.com/) — player search & photos (free, no key required)
- [Fotmob CDN](https://www.fotmob.com/) — team & league logos
