import Dexie, { Table } from 'dexie';
import { Session, DailyStats, Settings, SiteCategory } from '../types';

class WatcherDB extends Dexie {
  sessions!: Table<Session>;
  daily_stats!: Table<DailyStats>;
  settings!: Table<Settings>;
  site_categories!: Table<SiteCategory>;

  constructor() {
    super('WatcherDB');
    
    this.version(1).stores({
      sessions: '++id, domain, startTime, endTime, date',
      daily_stats: '++id, date',
      settings: '++id',
      site_categories: '++id, domain',
    });
  }
}

export const db = new WatcherDB();

// Helper functions for database operations
export async function addSession(session: Session): Promise<number> {
  return await db.sessions.add(session);
}

export async function getSessionsByDate(date: string): Promise<Session[]> {
  return await db.sessions.where('date').equals(date).toArray();
}

export async function getDailyStats(): Promise<DailyStats[]> {
  return await db.daily_stats.toArray();
}

export async function upsertDailyStats(stats: DailyStats): Promise<number> {
  const existing = await db.daily_stats.where('date').equals(stats.date).first();
  if (existing && existing.id) {
    await db.daily_stats.update(existing.id, stats);
    return existing.id;
  }
  return await db.daily_stats.add(stats);
}

export async function getSettings(): Promise<Settings | undefined> {
  return await db.settings.limit(1).first();
}

export async function saveSettings(settings: Settings): Promise<number> {
  const existing = await getSettings();
  if (existing && existing.id) {
    await db.settings.update(existing.id, settings);
    return existing.id;
  }
  return await db.settings.add(settings);
}

export async function getSiteCategories(): Promise<SiteCategory[]> {
  return await db.site_categories.toArray();
}

export async function upsertSiteCategory(category: SiteCategory): Promise<number> {
  const existing = await db.site_categories.where('domain').equals(category.domain).first();
  if (existing && existing.id) {
    await db.site_categories.update(existing.id, category);
    return existing.id;
  }
  return await db.site_categories.add(category);
}

export async function deleteAllData(): Promise<void> {
  await db.sessions.clear();
  await db.daily_stats.clear();
  await db.site_categories.clear();
}

export async function exportAllData(): Promise<object> {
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
  };
}

export async function importData(data: any): Promise<void> {
  if (data.sessions) {
    await db.sessions.clear();
    await db.sessions.bulkAdd(data.sessions);
  }
  if (data.dailyStats) {
    await db.daily_stats.clear();
    await db.daily_stats.bulkAdd(data.dailyStats);
  }
  if (data.settings) {
    await db.settings.clear();
    await db.settings.bulkAdd(data.settings);
  }
  if (data.siteCategories) {
    await db.site_categories.clear();
    await db.site_categories.bulkAdd(data.siteCategories);
  }
}
