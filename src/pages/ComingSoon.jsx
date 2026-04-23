import { motion } from 'framer-motion';
import { useAppStore } from '../store/appStore';

const FEATURE_INFO = {
  match:      { icon: '📊', name: 'Match Analysis',    desc: 'Deep dive stats, xG, heatmaps and player ratings for any match.' },
  debrief:    { icon: '🤖', name: 'AI Debrief',        desc: 'AI-powered post-match breakdown with momentum graphs and tactical insights.' },
  players:    { icon: '🧬', name: 'Player DNA',         desc: 'Full player profile — attributes, fatigue, pressure index, role compatibility.' },
  compare:    { icon: '⚔️',  name: 'Player Compare',    desc: 'Head-to-head stat comparison with radar charts across any two players.' },
  tactics:    { icon: '♟️',  name: 'Tactics Board',     desc: 'Formation builder with player placement and tactical annotation tools.' },
  sandbox:    { icon: '🎮', name: 'Tactical Sandbox',   desc: 'Interactive pitch — drag players, draw press zones, animate set pieces.' },
  squad:      { icon: '🧩', name: 'Squad Builder',      desc: 'Build your best XI, check chemistry and find the weakest position.' },
  season:     { icon: '📈', name: 'Season Arc',         desc: 'Full season timeline — form runs, fatigue peaks and key turning points.' },
  prematch:   { icon: '🔮', name: 'Pre-Match Intel',    desc: 'Head-to-head history, predicted lineups and win probability models.' },
  scout:      { icon: '🔍', name: 'Scout Hub',          desc: 'Hidden gems and wonderkid rankings powered by underlying performance data.' },
  community:  { icon: '💬', name: 'Community',          desc: 'Live debates, polls and fan reactions from the Pitch IQ community.' },
  hub:        { icon: '🏠', name: 'My Hub',             desc: 'Your personalised feed — favourite teams, players and match alerts.' },
};

export default function ComingSoon({ pageKey }) {
  const setActiveNav = useAppStore(s => s.setActiveNav);
  const info = FEATURE_INFO[pageKey] || { icon: '🚧', name: pageKey, desc: 'This feature is coming soon.' };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full text-center"
      >
        <div className="text-6xl mb-6">{info.icon}</div>
        <h1 className="font-bebas text-4xl gradient-text mb-2">{info.name}</h1>
        <p className="text-gray-400 font-barlow text-base mb-8">{info.desc}</p>

        <div className="glass-card p-6 rounded-2xl mb-8 text-left"
          style={{ border: '1px solid rgba(0,255,135,0.15)' }}>
          <div className="text-xs text-neon-green font-mono mb-3">COMING SOON</div>
          <p className="text-gray-400 text-sm leading-relaxed">
            This feature requires real player statistics (xG, progressive passes, pressures, etc.)
            from a premium data provider. Integration is in progress.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['Player Stats API', 'FBRef Data', 'Understat xG', 'StatsBomb Events'].map(tag => (
              <span key={tag} className="text-[10px] font-mono px-2 py-1 rounded"
                style={{ background: 'rgba(123,47,255,0.15)', color: '#7b2fff', border: '1px solid rgba(123,47,255,0.2)' }}>
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-3 justify-center">
          <button onClick={() => setActiveNav('matches')}
            className="px-6 py-2.5 rounded-xl font-barlow font-semibold text-sm transition-all"
            style={{ background: 'rgba(0,255,135,0.15)', color: '#00ff87', border: '1px solid rgba(0,255,135,0.3)' }}>
            ⚽ Live Matches
          </button>
          <button onClick={() => setActiveNav('table')}
            className="px-6 py-2.5 rounded-xl font-barlow font-semibold text-sm glass-card text-gray-300 hover:text-white transition-all">
            🏆 League Table
          </button>
        </div>
      </motion.div>
    </div>
  );
}
