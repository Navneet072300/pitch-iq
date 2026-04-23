import { create } from 'zustand';

export const useAppStore = create((set) => ({
  activeNav: 'home',
  setActiveNav: (nav) => set({ activeNav: nav }),

  selectedPlayer1: null,
  selectedPlayer2: null,
  setPlayer1: (player) => set({ selectedPlayer1: player }),
  setPlayer2: (player) => set({ selectedPlayer2: player }),

  selectedMatch: null,
  setSelectedMatch: (match) => set({ selectedMatch: match }),

  selectedTeam: null,
  setSelectedTeam: (team) => set({ selectedTeam: team }),

  selectedFormation: '4-3-3',
  setFormation: (formation) => set({ selectedFormation: formation }),

  selectedPlayerDNA: null,
  setSelectedPlayerDNA: (player) => set({ selectedPlayerDNA: player }),

  myTeam: 'Arsenal',
  setMyTeam: (team) => set({ myTeam: team }),

  easterEggCount: 0,
  incrementEasterEgg: () => set((state) => ({ easterEggCount: state.easterEggCount + 1 })),
  resetEasterEgg: () => set({ easterEggCount: 0 }),

  voteResult: null,
  setVoteResult: (result) => set({ voteResult: result }),

  fanRatings: {},
  setFanRating: (matchId, playerId, rating) => set((state) => ({
    fanRatings: { ...state.fanRatings, [`${matchId}-${playerId}`]: rating }
  })),

  managerPicks: { formation: null, xi: [], subs: [] },
  setManagerPicks: (picks) => set({ managerPicks: picks }),
}));
