// Session tracking types
export interface Session {
  id?: number;
  domain: string;
  startTime: number;
  endTime: number | null;
  activeDuration: number; // in seconds
  openDuration: number; // in seconds
  date: string; // YYYY-MM-DD format
}

// Daily statistics
export interface DailyStats {
  id?: number;
  date: string; // YYYY-MM-DD format
  productiveTime: number; // in seconds
  distractionTime: number; // in seconds
  totalOpenTime: number; // in seconds
  totalActiveTime: number; // in seconds
}

// Site category mapping
export interface SiteCategory {
  domain: string;
  category: CategoryType;
}

export type CategoryType = 'productive' | 'entertainment' | 'distraction' | 'neutral';

// Settings
export interface Settings {
  theme: 'light' | 'dark';
  idleTimeout: number; // in seconds
}

// Aggregated site data for display
export interface SiteData {
  domain: string;
  favicon?: string;
  activeTime: number; // in seconds
  openTime: number; // in seconds
  category: CategoryType;
  productivityScore: number; // 0-100
}

// Weekly analytics
export interface WeeklyData {
  date: string;
  activeTime: number;
  productiveTime: number;
  distractionTime: number;
}

// Tab state for tracking
export interface TabState {
  tabId: number;
  domain: string;
  startTime: number;
  activeStartTime: number | null;
  isActive: boolean;
  lastActiveDuration: number;
  lastOpenDuration: number;
}

// Message types for runtime communication
export interface Message {
  type: MessageType;
  payload?: unknown;
}

export type MessageType =
  | 'UPDATE_STATS'
  | 'GET_STATS'
  | 'TAB_CHANGED'
  | 'IDLE_STATE_CHANGED'
  | 'SYNC_SETTINGS'
  | 'EXPORT_DATA'
  | 'IMPORT_DATA'
  | 'RESET_DATA';

// Productivity summary
export interface ProductivitySummary {
  totalActiveTime: number;
  productiveTime: number;
  distractionTime: number;
  entertainmentTime: number;
  neutralTime: number;
  productivityScore: number;
}
