import Dexie, { Table } from 'dexie';
import type { Session, DailyStats, SiteCategory, Settings } from '../types';

class WatcherDB extends Dexie {
  sessions!: Table<Session>;
  daily_stats!: Table<DailyStats>;
  site_categories!: Table<SiteCategory>;
  settings!: Table<Settings>;

  constructor() {
    super('WatcherDB');
    
    this.version(1).stores({
      sessions: '++id, domain, startTime, endTime, date',
      daily_stats: '++id, date',
      site_categories: 'domain',
      settings: 'key',
    });
  }
}

export const db = new WatcherDB();

// Initialize default categories
export async function initializeDefaultCategories(): Promise<void> {
  const defaultCategories: SiteCategory[] = [
    // Productive
    { domain: 'github.com', category: 'productive' },
    { domain: 'stackoverflow.com', category: 'productive' },
    { domain: 'gitlab.com', category: 'productive' },
    { domain: 'bitbucket.org', category: 'productive' },
    { domain: 'docs.google.com', category: 'productive' },
    { domain: 'notion.so', category: 'productive' },
    { domain: 'linear.app', category: 'productive' },
    { domain: 'figma.com', category: 'productive' },
    { domain: 'canva.com', category: 'productive' },
    { domain: 'google.com', category: 'productive' },
    { domain: 'wikipedia.org', category: 'productive' },
    { domain: 'medium.com', category: 'productive' },
    { domain: 'dev.to', category: 'productive' },
    { domain: 'hashnode.com', category: 'productive' },
    { domain: 'cursor.sh', category: 'productive' },
    { domain: 'replit.com', category: 'productive' },
    { domain: 'codesandbox.io', category: 'productive' },
    
    // Entertainment
    { domain: 'youtube.com', category: 'entertainment' },
    { domain: 'netflix.com', category: 'entertainment' },
    { domain: 'spotify.com', category: 'entertainment' },
    { domain: 'twitch.tv', category: 'entertainment' },
    { domain: 'hulu.com', category: 'entertainment' },
    { domain: 'disneyplus.com', category: 'entertainment' },
    { domain: 'primevideo.com', category: 'entertainment' },
    { domain: 'reddit.com', category: 'entertainment' },
    { domain: 'tiktok.com', category: 'entertainment' },
    
    // Distractions
    { domain: 'twitter.com', category: 'distraction' },
    { domain: 'x.com', category: 'distraction' },
    { domain: 'facebook.com', category: 'distraction' },
    { domain: 'instagram.com', category: 'distraction' },
    { domain: 'linkedin.com', category: 'distraction' },
    { domain: 'pinterest.com', category: 'distraction' },
    { domain: 'snapchat.com', category: 'distraction' },
    { domain: 'whatsapp.com', category: 'distraction' },
    { domain: 'messenger.com', category: 'distraction' },
    { domain: 'telegram.org', category: 'distraction' },
    
    // Neutral
    { domain: 'amazon.com', category: 'neutral' },
    { domain: 'ebay.com', category: 'neutral' },
    { domain: 'news.ycombinator.com', category: 'neutral' },
  ];

  // Check if categories already exist
  const existingCount = await db.site_categories.count();
  
  if (existingCount === 0) {
    await db.site_categories.bulkAdd(defaultCategories);
  }
}

// Initialize default settings
export async function initializeDefaultSettings(): Promise<void> {
  const existingSettings = await db.settings.get('main');
  
  if (!existingSettings) {
    await db.settings.add({
      key: 'main' as unknown as string,
      theme: 'light',
      idleTimeout: 60,
    } as unknown as Settings);
  }
}
