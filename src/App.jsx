import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from './store/appStore';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import MatchesHub from './pages/MatchesHub';
import LeagueTable from './pages/LeagueTable';
import Tournament from './pages/Tournament';
import ComingSoon from './pages/ComingSoon';
import ParticleBackground from './components/ui/ParticleBackground';
import EasterEgg from './components/ui/EasterEgg';
import Toaster from './components/ui/Toaster';
import SearchOverlay from './components/ui/SearchOverlay';
import NotificationPanel from './components/ui/NotificationPanel';

const ANALYTICS_PAGES = new Set(['match', 'debrief', 'players', 'compare', 'tactics', 'sandbox', 'squad', 'season', 'prematch', 'scout', 'community', 'hub']);

const FULL_HEIGHT_PAGES = new Set(['matches']);

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -12, transition: { duration: 0.25 } },
};

export default function App() {
  const activeNav = useAppStore((s) => s.activeNav);
  const isFullHeight = FULL_HEIGHT_PAGES.has(activeNav);

  function getPage() {
    if (activeNav === 'home')       return <Home />;
    if (activeNav === 'matches')    return <MatchesHub />;
    if (activeNav === 'table')      return <LeagueTable />;
    if (activeNav === 'tournament') return <Tournament />;
    if (ANALYTICS_PAGES.has(activeNav)) return <ComingSoon pageKey={activeNav} />;
    return <Home />;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white relative">
      <div className="pitch-bg" />
      <ParticleBackground />
      <EasterEgg />
      <SearchOverlay />
      <NotificationPanel />
      <Toaster />

      <div className="relative z-10 flex flex-col md:flex-row min-h-screen">
        <Navigation />
        <main className={`flex-1 md:ml-60 pb-20 md:pb-0 ${isFullHeight ? 'h-screen overflow-hidden' : 'min-h-screen overflow-y-auto'}`}>
          {isFullHeight ? (
            getPage()
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNav}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="min-h-full"
              >
                {getPage()}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}
