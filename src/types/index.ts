export interface Session {
  id?: number;
  domain: string;
  startTime: number;
  endTime: number;
  activeDuration: number; // in seconds
  openDuration: number; // in seconds
  date: string; // YYYY-MM-DD
}

export interface DailyStats {
  id?: number;
  date: string; // YYYY-MM-DD
  productiveTime: number; // in seconds
  distractionTime: number; // in seconds
  totalOpenTime: number; // in seconds
  totalActiveTime: number; // in seconds
}

export interface Settings {
  id?: number;
  theme: 'light' | 'dark';
  idleTimeout: number; // in seconds
}

export interface SiteCategory {
  id?: number;
  domain: string;
  category: 'productive' | 'entertainment' | 'distraction' | 'other';
}

export interface TrackingState {
  currentTabId: number | null;
  currentDomain: string | null;
  tabOpenTime: Map<number, number>; // tabId -> timestamp
  activeStartTime: number | null;
  isIdle: boolean;
  isBrowserFocused: boolean;
}

export interface AnalyticsData {
  today: {
    totalActiveTime: number;
    totalOpenTime: number;
    productiveTime: number;
    distractionTime: number;
    sites: SiteAnalytics[];
  };
  yesterday: {
    totalActiveTime: number;
    totalOpenTime: number;
    productiveTime: number;
    distractionTime: number;
    sites: SiteAnalytics[];
  };
  last7Days: DailyStats[];
}

export interface SiteAnalytics {
  domain: string;
  activeTime: number;
  openTime: number;
  category: string;
  productivityScore: number;
}

export type ProductivityCategory = 'productive' | 'entertainment' | 'distraction' | 'other';

export interface CategoryMapping {
  [domain: string]: ProductivityCategory;
}
