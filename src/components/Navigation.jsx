import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Activity, Users, Target, Briefcase, BarChart2, Zap,
  Search, MessageSquare, Settings, Radio, Trophy, Bell, Globe,
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useMatchesStore } from '../store/matchesStore';

const navItems = [
  { id: 'matches',    label: 'Live',        icon: Radio,         color: '#ef4444', badge: 'live' },
  { id: 'home',       label: 'Home',        icon: Home,          color: '#00ff87' },
  { id: 'match',      label: 'Analysis',    icon: Activity,      color: '#00d4ff' },
  { id: 'players',    label: 'Players',     icon: Users,         color: '#7b2fff' },
  { id: 'compare',    label: 'Compare',     icon: BarChart2,     color: '#00d4ff' },
  { id: 'tactics',    label: 'Tactics',     icon: Target,        color: '#00d4ff' },
  { id: 'squad',      label: 'Squad',       icon: Briefcase,     color: '#f59e0b' },
  { id: 'season',     label: 'Season Arc',  icon: BarChart2,     color: '#00ff87' },
  { id: 'prematch',   label: 'Pre-Match',   icon: Zap,           color: '#7b2fff' },
  { id: 'scout',      label: 'Scout',       icon: Search,        color: '#00d4ff' },
  { id: 'league',     label: 'Tables',      icon: Globe,         color: '#00ff87' },
  { id: 'tournament', label: 'Tournaments', icon: Trophy,        color: '#f59e0b' },
  { id: 'community',  label: 'Community',   icon: MessageSquare, color: '#f59e0b' },
  { id: 'hub',        label: 'My Hub',      icon: Settings,      color: '#00ff87' },
];

const mobileNav = [
  { id: 'matches',    label: 'Live',    icon: Radio,   color: '#ef4444', badge: 'live' },
  { id: 'home',       label: 'Home',    icon: Home,    color: '#00ff87' },
  { id: 'players',    label: 'Players', icon: Users,   color: '#7b2fff' },
  { id: 'tournament', label: 'Cups',    icon: Trophy,  color: '#f59e0b' },
  { id: 'hub',        label: 'My Hub',  icon: Settings,color: '#00ff87' },
];

export default function Navigation() {
  const { activeNav, setActiveNav } = useAppStore();
  const liveCount = useMatchesStore(s => s.liveCount);
  const unreadNotifs = useMatchesStore(s => s.notifications.filter(n => !n.read).length);
  const setNotifOpen = useMatchesStore(s => s.setNotificationPanelOpen);
  const setSearchOpen = useMatchesStore(s => s.setSearchOverlayOpen);

  return (
    <>
      {/* ── Desktop sidebar ────────────────────────────────────────────── */}
      <aside
        className="hidden md:flex fixed left-0 top-0 h-full w-60 flex-col z-50"
        style={{ background: 'rgba(8,8,14,0.98)', borderRight: '1px solid rgba(0,255,135,0.08)', backdropFilter: 'blur(20px)' }}
      >
        {/* Logo */}
        <div className="p-5 border-b border-[rgba(0,255,135,0.08)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #00ff87, #00d4ff)', boxShadow: '0 0 16px rgba(0,255,135,0.4)' }}>
              ⚽
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bebas tracking-widest gradient-text leading-none">PITCH IQ</h1>
              <p className="text-[9px] text-gray-600 font-mono">ELITE · v3.0</p>
            </div>
            <button onClick={() => setSearchOpen(true)} title="Search (⌘K)"
              className="p-1.5 rounded-lg text-gray-600 hover:text-white hover:bg-white/10 transition-colors">
              <Search size={14} />
            </button>
            <button onClick={() => setNotifOpen(true)}
              className="relative p-1.5 rounded-lg text-gray-600 hover:text-white hover:bg-white/10 transition-colors">
              <Bell size={14} />
              {unreadNotifs > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-red-500 text-[8px] font-bold text-white flex items-center justify-center">
                  {unreadNotifs > 9 ? '9+' : unreadNotifs}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            const isLiveItem = item.badge === 'live';

            return (
              <motion.button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.97 }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left relative overflow-hidden"
                style={isActive ? { background: `${item.color}18`, border: `1px solid ${item.color}30` } : { background: 'transparent', border: '1px solid transparent' }}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                    style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }}
                  />
                )}
                <div className="relative flex items-center justify-center w-7 h-7 rounded-lg flex-shrink-0"
                  style={isActive ? { background: `${item.color}22` } : {}}>
                  <Icon size={15} color={isActive ? item.color : '#4b5563'} strokeWidth={isActive ? 2.5 : 1.5} />
                  {isLiveItem && liveCount > 0 && !isActive && (
                    <motion.div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500"
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
                      transition={{ duration: 1.4, repeat: Infinity }} />
                  )}
                </div>
                <span className="text-sm font-semibold tracking-wide transition-colors flex-1"
                  style={{ color: isActive ? item.color : '#6b7280', fontFamily: 'Barlow Condensed, sans-serif', textShadow: isActive ? `0 0 12px ${item.color}66` : 'none' }}>
                  {item.label}
                </span>
                {isLiveItem && liveCount > 0 && (
                  <motion.span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold"
                    style={{ background: '#ef4444', color: '#fff' }}
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}>
                    {liveCount}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-[rgba(0,255,135,0.08)]">
          <button onClick={() => setSearchOpen(true)}
            className="w-full glass-card px-3 py-2 rounded-xl flex items-center gap-2 text-xs text-gray-600 hover:text-gray-400 transition-colors mb-2">
            <Search size={12} />
            <span className="flex-1 text-left">Search anything...</span>
            <kbd className="text-[9px] text-gray-700 border border-gray-800 rounded px-1">⌘K</kbd>
          </button>
          <div className="glass-card p-3">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[10px] text-gray-600 font-mono">SEASON 25/26</p>
                <p className="text-xs font-bold gradient-text" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>GW 33 · UCL QF</p>
              </div>
              {liveCount > 0 && (
                <div className="flex items-center gap-1">
                  <motion.div className="w-1.5 h-1.5 rounded-full bg-red-500"
                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0.4, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }} />
                  <span className="text-[9px] text-red-400 font-mono">{liveCount} LIVE</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* ── Mobile bottom bar ─────────────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around px-1 py-1"
        style={{ background: 'rgba(8,8,14,0.98)', borderTop: '1px solid rgba(0,255,135,0.12)', backdropFilter: 'blur(20px)' }}>
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          const isLiveItem = item.badge === 'live';
          return (
            <motion.button key={item.id} onClick={() => setActiveNav(item.id)} whileTap={{ scale: 0.88 }}
              className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl min-w-[52px] relative">
              <AnimatePresence>
                {isActive && (
                  <motion.div layoutId="mobile-pill" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 rounded-xl"
                    style={{ background: `${item.color}15`, border: `1px solid ${item.color}25` }} />
                )}
              </AnimatePresence>
              <div className="relative z-10">
                <Icon size={18} color={isActive ? item.color : '#4b5563'} strokeWidth={isActive ? 2.5 : 1.5} />
                {isLiveItem && liveCount > 0 && (
                  <motion.div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-500 text-[8px] font-bold text-white flex items-center justify-center"
                    animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
                    {liveCount > 9 ? '9' : liveCount}
                  </motion.div>
                )}
              </div>
              <span className="text-[9px] font-semibold relative z-10 transition-colors"
                style={{ color: isActive ? item.color : '#4b5563', fontFamily: 'Barlow Condensed, sans-serif' }}>
                {item.label}
              </span>
            </motion.button>
          );
        })}
        {/* Bell for mobile */}
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => setNotifOpen(true)}
          className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl min-w-[52px] relative">
          <div className="relative">
            <Bell size={18} color={unreadNotifs > 0 ? '#ef4444' : '#4b5563'} strokeWidth={1.5} />
            {unreadNotifs > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-500 text-[8px] font-bold text-white flex items-center justify-center">
                {unreadNotifs}
              </span>
            )}
          </div>
          <span className="text-[9px] font-semibold text-[#4b5563]" style={{ fontFamily: 'Barlow Condensed, sans-serif' }}>Alerts</span>
        </motion.button>
      </nav>
    </>
  );
}
