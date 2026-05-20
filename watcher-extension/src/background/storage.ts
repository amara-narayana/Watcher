import { db } from '../db/dexie';
import type { Session, DailyStats, SiteCategory, CategoryType } from '../types';
import { getCurrentDate, extractDomain } from '../utils/helpers';

/**
 * Storage manager for tracking data
 * Handles batching and periodic persistence
 */

// In-memory cache for active sessions
const activeSessions: Map<number, { 
  domain: string; 
  startTime: number; 
  activeStartTime: number | null;
  activeDuration: number;
  openDuration: number;
}> = new Map();

// Batch update interval (30 seconds)
const BATCH_INTERVAL = 30000;

// Pending updates to be persisted
let pendingUpdates: Array<{ domain: string; activeTime: number; openTime: number }> = [];

/**
 * Start tracking a tab
 */
export function startTrackingTab(tabId: number, url: string): void {
  const domain = extractDomain(url);
  
  if (domain === 'unknown') return;
  
  activeSessions.set(tabId, {
    domain,
    startTime: Date.now(),
    activeStartTime: null,
    activeDuration: 0,
    openDuration: 0,
  });
}

/**
 * Stop tracking a tab and persist data
 */
export async function stopTrackingTab(tabId: number): Promise<void> {
  const session = activeSessions.get(tabId);
  if (!session) return;
  
  // Calculate final durations
  const now = Date.now();
  const openDuration = Math.floor((now - session.startTime) / 1000);
  let activeDuration = session.activeDuration;
  
  // If currently active, add time until close
  if (session.activeStartTime !== null) {
    activeDuration += Math.floor((now - session.activeStartTime) / 1000);
  }
  
  // Add to pending updates
  pendingUpdates.push({
    domain: session.domain,
    activeTime: activeDuration,
    openTime: openDuration,
  });
  
  // Create session record
  const dateStr = getCurrentDate();
  await db.sessions.add({
    domain: session.domain,
    startTime: session.startTime,
    endTime: now,
    activeDuration,
    openDuration,
    date: dateStr,
  } as Session);
  
  // Update daily stats
  await updateDailyStats(session.domain, activeDuration, openDuration, dateStr);
  
  // Remove from active sessions
  activeSessions.delete(tabId);
}

/**
 * Mark tab as active (for active watch time)
 */
export function setTabActive(tabId: number): void {
  const session = activeSessions.get(tabId);
  if (!session) return;
  
  session.activeStartTime = Date.now();
}

/**
 * Mark tab as inactive
 */
export async function setTabInactive(tabId: number): Promise<void> {
  const session = activeSessions.get(tabId);
  if (!session || !session.activeStartTime) return;
  
  const now = Date.now();
  session.activeDuration += Math.floor((now - session.activeStartTime) / 1000);
  session.activeStartTime = null;
}

/**
 * Update tab URL
 */
export async function updateTabUrl(tabId: number, newUrl: string): Promise<void> {
  // Stop tracking old URL
  if (activeSessions.has(tabId)) {
    await stopTrackingTab(tabId);
  }
  
  // Start tracking new URL
  startTrackingTab(tabId, newUrl);
}

/**
 * Update daily statistics
 */
async function updateDailyStats(
  domain: string, 
  activeTime: number, 
  openTime: number, 
  dateStr: string
): Promise<void> {
  const category = await getCategoryForDomain(domain);
  
  let dailyStats = await db.daily_stats.where('date').equals(dateStr).first();
  
  if (!dailyStats) {
    dailyStats = {
      id: 0,
      date: dateStr,
      productiveTime: 0,
      distractionTime: 0,
      totalOpenTime: 0,
      totalActiveTime: 0,
    };
  }
  
  dailyStats.totalActiveTime += activeTime;
  dailyStats.totalOpenTime += openTime;
  
  if (category === 'productive') {
    dailyStats.productiveTime += activeTime;
  } else if (category === 'distraction') {
    dailyStats.distractionTime += activeTime;
  }
  
  if (dailyStats.id) {
    await db.daily_stats.update(dailyStats.id, dailyStats);
  } else {
    await db.daily_stats.add(dailyStats as DailyStats);
  }
}

/**
 * Get category for a domain
 */
export async function getCategoryForDomain(domain: string): Promise<CategoryType> {
  const category = await db.site_categories.where('domain').equals(domain).first();
  return category?.category ?? 'neutral';
}

/**
 * Batch save pending updates (called periodically)
 */
export async function batchSave(): Promise<void> {
  if (pendingUpdates.length === 0) return;
  
  const dateStr = getCurrentDate();
  
  // Aggregate updates by domain
  const aggregated = new Map<string, { active: number; open: number }>();
  
  for (const update of pendingUpdates) {
    const existing = aggregated.get(update.domain) || { active: 0, open: 0 };
    existing.active += update.activeTime;
    existing.open += update.openTime;
    aggregated.set(update.domain, existing);
  }
  
  // Create session records for each domain
  const now = Date.now();
  const sessionsToAdd: Session[] = [];
  
  for (const [domain, times] of aggregated.entries()) {
    sessionsToAdd.push({
      domain,
      startTime: now - times.open * 1000,
      endTime: now,
      activeDuration: times.active,
      openDuration: times.open,
      date: dateStr,
    });
    
    await updateDailyStats(domain, times.active, times.open, dateStr);
  }
  
  if (sessionsToAdd.length > 0) {
    await db.sessions.bulkAdd(sessionsToAdd);
  }
  
  pendingUpdates = [];
}

/**
 * Get all active sessions (for debugging/sync)
 */
export function getActiveSessions(): typeof activeSessions {
  return activeSessions;
}

/**
 * Clear all tracking data
 */
export async function clearAllData(): Promise<void> {
  await db.sessions.clear();
  await db.daily_stats.clear();
  pendingUpdates = [];
  activeSessions.clear();
}

/**
 * Export all data as JSON
 */
export async function exportData(): Promise<string> {
  const sessions = await db.sessions.toArray();
  const dailyStats = await db.daily_stats.toArray();
  const categories = await db.site_categories.toArray();
  
  const data = {
    exportDate: new Date().toISOString(),
    version: '1.0.0',
    sessions,
    dailyStats,
    categories,
  };
  
  return JSON.stringify(data, null, 2);
}

/**
 * Import data from JSON
 */
export async function importData(jsonString: string): Promise<void> {
  try {
    const data = JSON.parse(jsonString);
    
    if (data.sessions) {
      await db.sessions.clear();
      await db.sessions.bulkAdd(data.sessions);
    }
    
    if (data.dailyStats) {
      await db.daily_stats.clear();
      await db.daily_stats.bulkAdd(data.dailyStats);
    }
    
    if (data.categories) {
      await db.site_categories.clear();
      await db.site_categories.bulkAdd(data.categories);
    }
  } catch (error) {
    console.error('Failed to import data:', error);
    throw new Error('Invalid data format');
  }
}

// Start periodic batch save
setInterval(batchSave, BATCH_INTERVAL);
