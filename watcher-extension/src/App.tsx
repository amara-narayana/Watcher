import React, { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import Header from './popup/Header';
import Dashboard from './popup/Dashboard';
import Settings from './popup/Settings';
import type { Settings as SettingsType } from './types';

type View = 'dashboard' | 'settings';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const { settings, setSettings, setLoading } = useStore();
  const [isDark, setIsDark] = useState(false);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Apply theme
  useEffect(() => {
    if (settings?.theme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }
  }, [settings?.theme]);

  async function loadInitialData(): Promise<void> {
    try {
      // Get settings
      const settingsResponse = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      setSettings(settingsResponse as SettingsType);

      // Get stats
      await loadStats();
    } catch (error) {
      console.error('Failed to load initial data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats(): Promise<void> {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_STATS' });
      const { dailyStats, topSites } = response as {
        dailyStats: {
          totalActiveTime: number;
          totalOpenTime: number;
          productiveTime: number;
          distractionTime: number;
        } | null;
        topSites: Array<{ domain: string; activeTime: number; openTime: number }>;
      };

      if (dailyStats) {
        useStore.getState().setTodayStats({
          activeTime: dailyStats.totalActiveTime,
          openTime: dailyStats.totalOpenTime,
          productiveTime: dailyStats.productiveTime,
          distractionTime: dailyStats.distractionTime,
        });
      }

      // Process top sites with categories
      const processedSites = await Promise.all(
        topSites.slice(0, 10).map(async (site) => {
          const category = await getCategoryForDomain(site.domain);
          const productivityScore = calculateProductivityScore(category);
          
          return {
            domain: site.domain,
            activeTime: site.activeTime,
            openTime: site.openTime,
            category,
            productivityScore,
          };
        })
      );

      useStore.getState().setTopSites(processedSites);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  async function getCategoryForDomain(domain: string): Promise<'productive' | 'entertainment' | 'distraction' | 'neutral'> {
    const { db } = await import('./db/dexie');
    const category = await db.site_categories.where('domain').equals(domain).first();
    return category?.category ?? 'neutral';
  }

  function calculateProductivityScore(category: string): number {
    switch (category) {
      case 'productive':
        return 100;
      case 'entertainment':
        return 50;
      case 'distraction':
        return 0;
      default:
        return 50;
    }
  }

  return (
    <div className="w-[420px] min-h-[500px] max-h-[600px] overflow-hidden bg-gray-50 dark:bg-dark-bg transition-colors duration-200">
      <Header 
        currentView={currentView} 
        onViewChange={setCurrentView}
        isDark={isDark}
      />
      
      <div className="overflow-y-auto" style={{ height: 'calc(100% - 60px)' }}>
        {currentView === 'dashboard' ? (
          <Dashboard onRefresh={loadStats} />
        ) : (
          <Settings />
        )}
      </div>
    </div>
  );
}

export default App;
