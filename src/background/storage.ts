import { db, addSession, upsertDailyStats } from '../db/dexie';
import { Session, DailyStats } from '../types';
import { getTodayDate, getCategoryForDomain } from '../utils/helpers';

class StorageService {
  private sessionBuffer: Session[] = [];
  private flushTimeout: number | null = null;
  
  async saveSession(session: Session): Promise<void> {
    this.sessionBuffer.push(session);
    
    // Debounce database writes - flush after 2 seconds of no new sessions
    if (this.flushTimeout) {
      clearTimeout(this.flushTimeout);
    }
    
    this.flushTimeout = window.setTimeout(() => {
      this.flushBuffer();
    }, 2000);
  }
  
  private async flushBuffer(): Promise<void> {
    if (this.sessionBuffer.length === 0) return;
    
    const sessionsToSave = [...this.sessionBuffer];
    this.sessionBuffer = [];
    
    try {
      // Save individual sessions
      for (const session of sessionsToSave) {
        await addSession(session);
      }
      
      // Update daily stats
      await this.updateDailyStats(sessionsToSave);
      
      // Notify popup about updated data
      chrome.runtime.sendMessage({ type: 'DATA_UPDATED' });
    } catch (error) {
      console.error('Error flushing session buffer:', error);
      // Re-add failed sessions to buffer
      this.sessionBuffer.unshift(...sessionsToSave);
    }
  }
  
  private async updateDailyStats(sessions: Session[]): Promise<void> {
    const today = getTodayDate();
    
    // Get existing daily stats for today
    const allStats = await db.daily_stats.toArray();
    let todayStats = allStats.find(s => s.date === today);
    
    if (!todayStats) {
      todayStats = {
        date: today,
        productiveTime: 0,
        distractionTime: 0,
        totalOpenTime: 0,
        totalActiveTime: 0,
      };
    }
    
    // Update stats with new sessions
    for (const session of sessions) {
      todayStats.totalActiveTime += session.activeDuration;
      todayStats.totalOpenTime += session.openDuration;
      
      const category = getCategoryForDomain(session.domain);
      if (category === 'productive') {
        todayStats.productiveTime += session.activeDuration;
      } else if (category === 'distraction') {
        todayStats.distractionTime += session.activeDuration;
      }
    }
    
    await upsertDailyStats(todayStats);
  }
  
  async forceFlush(): Promise<void> {
    if (this.flushTimeout) {
      clearTimeout(this.flushTimeout);
      this.flushTimeout = null;
    }
    await this.flushBuffer();
  }
}

export const storageService = new StorageService();
