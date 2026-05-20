import { create } from 'zustand';
import { Session, DailyStats, Settings, SiteCategory, AnalyticsData, SiteAnalytics } from '../types';
import { db, getSessionsByDate, getDailyStats, getSettings, saveSettings, getSiteCategories, upsertSiteCategory } from '../db/dexie';
import { getTodayDate, getYesterdayDate, getLast7DaysDates, getCategoryForDomain, calculateProductivityScore } from '../utils/helpers';

interface AppState {
  // Settings
  theme: 'light' | 'dark';
  idleTimeout: number;
  
  // Site categories (user customizations)
  siteCategories: Map<string, 'productive' | 'entertainment' | 'distraction' | 'other'>;
  
  // Analytics data
  analytics: AnalyticsData | null;
  isLoading: boolean;
  
  // Actions
  setTheme: (theme: 'light' | 'dark') => Promise<void>;
  setIdleTimeout: (timeout: number) => Promise<void>;
  updateSiteCategory: (domain: string, category: 'productive' | 'entertainment' | 'distraction' | 'other') => Promise<void>;
  loadAnalytics: () => Promise<void>;
  resetAllData: () => Promise<void>;
  exportData: () => Promise<object>;
  importData: (data: object) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: 'light',
  idleTimeout: 60,
  siteCategories: new Map(),
  analytics: null,
  isLoading: true,
  
  setTheme: async (theme) => {
    await saveSettings({ theme, idleTimeout: get().idleTimeout });
    set({ theme });
    
    // Update document class for Tailwind dark mode
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },
  
  setIdleTimeout: async (idleTimeout) => {
    await saveSettings({ theme: get().theme, idleTimeout });
    set({ idleTimeout });
    
    // Notify background script about idle timeout change
    chrome.runtime.sendMessage({ type: 'IDLE_TIMEOUT_CHANGED', idleTimeout });
  },
  
  updateSiteCategory: async (domain, category) => {
    await upsertSiteCategory({ domain, category });
    
    set((state) => ({
      siteCategories: new Map(state.siteCategories).set(domain, category),
    }));
    
    // Reload analytics to reflect category change
    await get().loadAnalytics();
  },
  
  loadAnalytics: async () => {
    set({ isLoading: true });
    
    try {
      const today = getTodayDate();
      const yesterday = getYesterdayDate();
      const last7Days = getLast7DaysDates();
      
      // Load sessions for today and yesterday
      const todaySessions = await getSessionsByDate(today);
      const yesterdaySessions = await getSessionsByDate(yesterday);
      
      // Load daily stats
      const allDailyStats = await getDailyStats();
      
      // Load site categories
      const siteCategories = await getSiteCategories();
      const categoryMap = new Map(
        siteCategories.map(sc => [sc.domain, sc.category])
      );
      
      // Also include default categories
      Object.entries(getCategoryForDomain).forEach(() => {}); // placeholder
      
      // Calculate today's analytics
      const todaySites = new Map<string, SiteAnalytics>();
      let todayTotalActiveTime = 0;
      let todayTotalOpenTime = 0;
      let todayProductiveTime = 0;
      let todayDistractionTime = 0;
      
      todaySessions.forEach(session => {
        const existing = todaySites.get(session.domain);
        const category = categoryMap.get(session.domain) || getCategoryForDomain(session.domain);
        const isProductive = category === 'productive';
        const isDistraction = category === 'distraction';
        
        todaySites.set(session.domain, {
          domain: session.domain,
          activeTime: (existing?.activeTime || 0) + session.activeDuration,
          openTime: (existing?.openTime || 0) + session.openDuration,
          category,
          productivityScore: 0, // calculated later
        });
        
        todayTotalActiveTime += session.activeDuration;
        todayTotalOpenTime += session.openDuration;
        
        if (isProductive) {
          todayProductiveTime += session.activeDuration;
        } else if (isDistraction) {
          todayDistractionTime += session.activeDuration;
        }
      });
      
      // Calculate yesterday's analytics
      const yesterdaySites = new Map<string, SiteAnalytics>();
      let yesterdayTotalActiveTime = 0;
      let yesterdayTotalOpenTime = 0;
      let yesterdayProductiveTime = 0;
      let yesterdayDistractionTime = 0;
      
      yesterdaySessions.forEach(session => {
        const existing = yesterdaySites.get(session.domain);
        const category = categoryMap.get(session.domain) || getCategoryForDomain(session.domain);
        
        yesterdaySites.set(session.domain, {
          domain: session.domain,
          activeTime: (existing?.activeTime || 0) + session.activeDuration,
          openTime: (existing?.openTime || 0) + session.openDuration,
          category,
          productivityScore: 0,
        });
        
        yesterdayTotalActiveTime += session.activeDuration;
        yesterdayTotalOpenTime += session.openDuration;
        
        if (category === 'productive') {
          yesterdayProductiveTime += session.activeDuration;
        } else if (category === 'distraction') {
          yesterdayDistractionTime += session.activeDuration;
        }
      });
      
      // Convert maps to arrays and sort by active time
      const todaySitesArray = Array.from(todaySites.values())
        .sort((a, b) => b.activeTime - a.activeTime);
      const yesterdaySitesArray = Array.from(yesterdaySites.values())
        .sort((a, b) => b.activeTime - a.activeTime);
      
      // Get last 7 days stats
      const last7DaysStats = last7Days.map(date => {
        return allDailyStats.find(ds => ds.date === date) || {
          date,
          productiveTime: 0,
          distractionTime: 0,
          totalOpenTime: 0,
          totalActiveTime: 0,
        };
      });
      
      set({
        siteCategories: categoryMap,
        analytics: {
          today: {
            totalActiveTime: todayTotalActiveTime,
            totalOpenTime: todayTotalOpenTime,
            productiveTime: todayProductiveTime,
            distractionTime: todayDistractionTime,
            sites: todaySitesArray,
          },
          yesterday: {
            totalActiveTime: yesterdayTotalActiveTime,
            totalOpenTime: yesterdayTotalOpenTime,
            productiveTime: yesterdayProductiveTime,
            distractionTime: yesterdayDistractionTime,
            sites: yesterdaySitesArray,
          },
          last7Days: last7DaysStats,
        },
        isLoading: false,
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
      set({ isLoading: false });
    }
  },
  
  resetAllData: async () => {
    await db.sessions.clear();
    await db.daily_stats.clear();
    await db.site_categories.clear();
    
    set({
      siteCategories: new Map(),
      analytics: null,
    });
    
    // Reload empty analytics
    await get().loadAnalytics();
  },
  
  exportData: async () => {
    const sessions = await db.sessions.toArray();
    const dailyStats = await db.daily_stats.toArray();
    const settings = await db.settings.toArray();
    const siteCategories = await db.site_categories.toArray();
    
    return {
      sessions,
      dailyStats,
      settings,
      siteCategories,
      exportDate: new Date().toISOString(),
      version: '1.0.0',
    };
  },
  
  importData: async (data: any) => {
    if (data.sessions) {
      await db.sessions.clear();
      if (data.sessions.length > 0) {
        await db.sessions.bulkAdd(data.sessions);
      }
    }
    if (data.dailyStats) {
      await db.daily_stats.clear();
      if (data.dailyStats.length > 0) {
        await db.daily_stats.bulkAdd(data.dailyStats);
      }
    }
    if (data.settings && data.settings.length > 0) {
      await db.settings.clear();
      await db.settings.bulkAdd(data.settings);
      const firstSetting = data.settings[0];
      set({ 
        theme: firstSetting.theme,
        idleTimeout: firstSetting.idleTimeout,
      });
    }
    if (data.siteCategories) {
      await db.site_categories.clear();
      if (data.siteCategories.length > 0) {
        await db.site_categories.bulkAdd(data.siteCategories);
      }
    }
    
    // Reload analytics after import
    await get().loadAnalytics();
  },
}));
