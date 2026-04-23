import { create } from 'zustand';
import { getMatchesByDate, getLiveMatches } from '../services/footballApi';

const todayStr = () => new Date().toISOString().split('T')[0];

export const useMatchesStore = create((set, get) => ({
  // Date navigation
  currentDate: todayStr(),
  setCurrentDate: (d) => { set({ currentDate: d, matches: [], loading: true }); get().fetchMatches(d); },

  // Status tab
  statusTab: 'LIVE',
  setStatusTab: (tab) => set({ statusTab: tab }),

  // Matches
  matches: [],
  loading: false,
  error: null,
  fetchMatches: async (date) => {
    const d = date || get().currentDate;
    set({ loading: true, error: null });
    try {
      const data = await getMatchesByDate(d);
      set({ matches: data, loading: false });
    } catch (e) {
      set({ error: e.message, loading: false });
    }
  },

  // Selected match for detail panel
  selectedMatch: null,
  setSelectedMatch: (match) => set({ selectedMatch: match }),
  clearSelectedMatch: () => set({ selectedMatch: null }),

  // League filter (starred leagues)
  starredLeagues: new Set(['PL', 'CL', 'PD', 'BL1']),
  toggleStarLeague: (id) => set(s => {
    const next = new Set(s.starredLeagues);
    next.has(id) ? next.delete(id) : next.add(id);
    return { starredLeagues: next };
  }),
  myLeaguesOnly: false,
  setMyLeaguesOnly: (v) => set({ myLeaguesOnly: v }),

  // Favourite matches
  favouriteMatches: new Set(),
  toggleFavouriteMatch: (id) => set(s => {
    const next = new Set(s.favouriteMatches);
    next.has(id) ? next.delete(id) : next.add(id);
    return { favouriteMatches: next };
  }),

  // Odds toggle
  showOdds: false,
  toggleOdds: () => set(s => ({ showOdds: !s.showOdds })),

  // Search
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),

  // Collapsed competitions
  collapsedComps: new Set(),
  toggleCollapse: (id) => set(s => {
    const next = new Set(s.collapsedComps);
    next.has(id) ? next.delete(id) : next.add(id);
    return { collapsedComps: next };
  }),

  // Live match count (for nav badge)
  liveCount: 0,
  updateLiveCount: (count) => set({ liveCount: count }),

  // Toast notifications
  toasts: [],
  addToast: (toast) => set(s => ({
    toasts: [...s.toasts, { id: Date.now(), ...toast }].slice(-5),
  })),
  removeToast: (id) => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),

  // Notifications panel
  notificationPanelOpen: false,
  setNotificationPanelOpen: (v) => set({ notificationPanelOpen: v }),
  notifications: [
    { id: 1, type: 'goal',    text: '⚽ GOAL! Arsenal 2–1 Tottenham — 67\'', time: '2 min ago', read: false },
    { id: 2, type: 'match',   text: '🔔 Man City vs Real Madrid kicks off in 15 mins', time: '14 min ago', read: false },
    { id: 3, type: 'analysis',text: '📊 Post-match analysis ready: Man City 4–1 Burnley', time: '1h ago', read: true },
    { id: 4, type: 'transfer',text: '💰 Transfer: Bellingham linked with summer move', time: '2h ago', read: true },
    { id: 5, type: 'rating',  text: '📈 Haaland rated 9.2 — highest rating this season', time: '3h ago', read: true },
  ],
  markAllRead: () => set(s => ({ notifications: s.notifications.map(n => ({ ...n, read: true })) })),
  dismissNotification: (id) => set(s => ({ notifications: s.notifications.filter(n => n.id !== id) })),

  // Search overlay
  searchOverlayOpen: false,
  setSearchOverlayOpen: (v) => set({ searchOverlayOpen: v }),

}));
