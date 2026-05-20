import { create } from 'zustand';
import type { Settings, SiteData, ProductivitySummary, WeeklyData } from '../types';

interface AppState {
  // Today's stats
  todayActiveTime: number;
  todayOpenTime: number;
  todayProductiveTime: number;
  todayDistractionTime: number;
  
  // Top sites
  topSites: SiteData[];
  
  // Weekly data
  weeklyData: WeeklyData[];
  
  // Settings
  settings: Settings | null;
  
  // Loading state
  isLoading: boolean;
  
  // Actions
  setTodayStats: (stats: { activeTime: number; openTime: number; productiveTime: number; distractionTime: number }) => void;
  setTopSites: (sites: SiteData[]) => void;
  setWeeklyData: (data: WeeklyData[]) => void;
  setSettings: (settings: Settings) => void;
  setLoading: (loading: boolean) => void;
  resetAll: () => void;
}

export const useStore = create<AppState>((set) => ({
  // Initial state
  todayActiveTime: 0,
  todayOpenTime: 0,
  todayProductiveTime: 0,
  todayDistractionTime: 0,
  topSites: [],
  weeklyData: [],
  settings: null,
  isLoading: true,
  
  // Actions
  setTodayStats: (stats) => set({
    todayActiveTime: stats.activeTime,
    todayOpenTime: stats.openTime,
    todayProductiveTime: stats.productiveTime,
    todayDistractionTime: stats.distractionTime,
  }),
  
  setTopSites: (sites) => set({ topSites: sites }),
  
  setWeeklyData: (data) => set({ weeklyData: data }),
  
  setSettings: (settings) => set({ settings }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  resetAll: () => set({
    todayActiveTime: 0,
    todayOpenTime: 0,
    todayProductiveTime: 0,
    todayDistractionTime: 0,
    topSites: [],
    weeklyData: [],
  }),
}));
