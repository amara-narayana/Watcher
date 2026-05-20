import { initializeTracker } from './tracker';
import { 
  initializeDefaultCategories, 
  initializeDefaultSettings 
} from '../db/dexie';
import { exportData, importData, clearAllData } from './storage';

/**
 * Background Service Worker Entry Point
 */

// Initialize extension on startup
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('Watcher extension installed:', details.reason);
  
  // Initialize default data
  await initializeDefaultCategories();
  await initializeDefaultSettings();
});

// Initialize tracker when service worker starts
initializeTracker();

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse);
  return true; // Keep message channel open for async response
});

/**
 * Handle incoming messages
 */
async function handleMessage(
  message: { type: string; payload?: unknown },
  sender: chrome.runtime.MessageSender
): Promise<unknown> {
  const { type, payload } = message;
  
  switch (type) {
    case 'GET_STATS':
      return getStats(payload as { date?: string });
    
    case 'EXPORT_DATA':
      return exportData();
    
    case 'IMPORT_DATA':
      await importData(payload as string);
      return { success: true };
    
    case 'RESET_DATA':
      await clearAllData();
      return { success: true };
    
    case 'GET_SETTINGS':
      return getSettings();
    
    case 'UPDATE_SETTINGS':
      return updateSettings(payload as { theme?: string; idleTimeout?: number });
    
    default:
      console.warn('Unknown message type:', type);
      return { error: 'Unknown message type' };
  }
}

/**
 * Get statistics for a specific date or today
 */
async function getStats(options?: { date?: string }): Promise<unknown> {
  const { db } = await import('../db/dexie');
  const { getCurrentDate } = await import('../utils/helpers');
  
  const dateStr = options?.date ?? getCurrentDate();
  
  // Get daily stats
  const dailyStats = await db.daily_stats.where('date').equals(dateStr).first();
  
  // Get sessions for this date
  const sessions = await db.sessions.where('date').equals(dateStr).toArray();
  
  // Aggregate by domain
  const domainStats = new Map<
    string, 
    { activeTime: number; openTime: number }
  >();
  
  for (const session of sessions) {
    const existing = domainStats.get(session.domain) || { activeTime: 0, openTime: 0 };
    existing.activeTime += session.activeDuration;
    existing.openTime += session.openDuration;
    domainStats.set(session.domain, existing);
  }
  
  // Convert to array and sort by active time
  const topSites = Array.from(domainStats.entries())
    .map(([domain, times]) => ({
      domain,
      activeTime: times.activeTime,
      openTime: times.openTime,
    }))
    .sort((a, b) => b.activeTime - a.activeTime);
  
  return {
    dailyStats: dailyStats ?? null,
    topSites,
    sessions,
  };
}

/**
 * Get current settings
 */
async function getSettings(): Promise<unknown> {
  const { db } = await import('../db/dexie');
  
  const settings = await db.settings.get('main');
  return settings ?? { theme: 'light', idleTimeout: 60 };
}

/**
 * Update settings
 */
async function updateSettings(settings: { theme?: string; idleTimeout?: number }): Promise<unknown> {
  const { db } = await import('../db/dexie');
  
  const existing = await db.settings.get('main');
  
  if (existing) {
    await db.settings.update(existing.id!, {
      ...existing,
      ...settings,
    });
  } else {
    await db.settings.add({
      key: 'main',
      theme: settings.theme ?? 'light',
      idleTimeout: settings.idleTimeout ?? 60,
    });
  }
  
  return { success: true };
}

// Set up daily cleanup alarm
chrome.alarms.create('dailyCleanup', {
  periodInMinutes: 24 * 60, // Run every 24 hours
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'dailyCleanup') {
    console.log('Running daily cleanup...');
    // Future: Add cleanup logic for old data
  }
});

console.log('Watcher background service worker started');
