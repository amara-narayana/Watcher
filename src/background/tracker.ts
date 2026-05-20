import { extractDomain, getTodayDate } from '../utils/helpers';

interface ActiveTab {
  tabId: number;
  domain: string;
  openStartTime: number;
  activeStartTime: number | null;
  activeDuration: number;
  openDuration: number;
}

class TrackerService {
  private activeTabs: Map<number, ActiveTab> = new Map();
  private currentActiveTabId: number | null = null;
  private isIdle: boolean = false;
  private isBrowserFocused: boolean = true;
  private idleTimeout: number = 60;
  private saveInterval: number | null = null;
  
  constructor() {
    this.startPeriodicSave();
  }
  
  startPeriodicSave(): void {
    // Save state every 30 seconds to prevent data loss
    if (this.saveInterval) {
      clearInterval(this.saveInterval);
    }
    this.saveInterval = window.setInterval(() => {
      this.persistCurrentSessions();
    }, 30000);
  }
  
  setIdleTimeout(timeout: number): void {
    this.idleTimeout = timeout;
  }
  
  async handleTabCreated(tab: chrome.tabs.Tab): Promise<void> {
    if (!tab.id || !tab.url) return;
    
    // Skip chrome:// pages and extensions
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      return;
    }
    
    const domain = extractDomain(tab.url);
    const now = Date.now();
    
    this.activeTabs.set(tab.id, {
      tabId: tab.id,
      domain,
      openStartTime: now,
      activeStartTime: null,
      activeDuration: 0,
      openDuration: 0,
    });
  }
  
  async handleTabUpdated(tabId: number, changeInfo: chrome.tabs.TabChangeInfo, tab: chrome.tabs.Tab): Promise<void> {
    if (!tab.url) return;
    
    // Skip chrome:// pages
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      this.activeTabs.delete(tabId);
      return;
    }
    
    const domain = extractDomain(tab.url);
    const existingTab = this.activeTabs.get(tabId);
    
    if (existingTab) {
      // Update domain if URL changed
      if (existingTab.domain !== domain) {
        // Save the session for the old domain before updating
        await this.closeSession(tabId);
        
        const now = Date.now();
        this.activeTabs.set(tabId, {
          tabId,
          domain,
          openStartTime: now,
          activeStartTime: null,
          activeDuration: 0,
          openDuration: 0,
        });
      }
    } else {
      // Tab wasn't being tracked, start tracking it
      const now = Date.now();
      this.activeTabs.set(tabId, {
        tabId,
        domain,
        openStartTime: now,
        activeStartTime: null,
        activeDuration: 0,
        openDuration: 0,
      });
    }
    
    // If this tab became active, update current active tab
    if (changeInfo.status === 'complete' && tab.active) {
      await this.handleTabActivated(tabId);
    }
  }
  
  async handleTabRemoved(tabId: number): Promise<void> {
    await this.closeSession(tabId);
  }
  
  async handleTabActivated(activeInfo: chrome.tabs.ActiveInfo): Promise<void> {
    // Pause previous active tab
    if (this.currentActiveTabId !== null) {
      await this.pauseActiveTimer(this.currentActiveTabId);
    }
    
    // Start timer for new active tab
    this.currentActiveTabId = activeInfo.tabId;
    await this.resumeActiveTimer(activeInfo.tabId);
  }
  
  async handleWindowFocusChanged(windowId: number): Promise<void> {
    this.isBrowserFocused = true;
    
    // Resume active timer if not idle
    if (!this.isIdle && this.currentActiveTabId !== null) {
      await this.resumeActiveTimer(this.currentActiveTabId);
    }
  }
  
  async handleWindowFocusLost(): Promise<void> {
    this.isBrowserFocused = false;
    
    // Pause active timer
    if (this.currentActiveTabId !== null) {
      await this.pauseActiveTimer(this.currentActiveTabId);
    }
  }
  
  async handleIdleStateChanged(state: chrome.idle.IdleState): Promise<void> {
    const wasIdle = this.isIdle;
    this.isIdle = state !== 'active';
    
    // If transitioning from idle to active and browser is focused, resume timer
    if (wasIdle && !this.isIdle && this.isBrowserFocused && this.currentActiveTabId !== null) {
      await this.resumeActiveTimer(this.currentActiveTabId);
    }
    
    // If transitioning to idle, pause timer
    if (!wasIdle && this.isIdle && this.currentActiveTabId !== null) {
      await this.pauseActiveTimer(this.currentActiveTabId);
    }
  }
  
  private async resumeActiveTimer(tabId: number): Promise<void> {
    const tab = this.activeTabs.get(tabId);
    if (tab && tab.activeStartTime === null) {
      tab.activeStartTime = Date.now();
    }
  }
  
  private async pauseActiveTimer(tabId: number): Promise<void> {
    const tab = this.activeTabs.get(tabId);
    if (tab && tab.activeStartTime !== null) {
      const now = Date.now();
      const duration = Math.floor((now - tab.activeStartTime) / 1000);
      tab.activeDuration += duration;
      tab.activeStartTime = null;
    }
  }
  
  private async closeSession(tabId: number): Promise<void> {
    const tab = this.activeTabs.get(tabId);
    if (!tab) return;
    
    // Pause active timer if running
    await this.pauseActiveTimer(tabId);
    
    // Calculate final durations
    const now = Date.now();
    const openDuration = tab.openDuration + Math.floor((now - tab.openStartTime) / 1000);
    
    // Create session record
    const session = {
      domain: tab.domain,
      startTime: tab.openStartTime,
      endTime: now,
      activeDuration: tab.activeDuration,
      openDuration: openDuration,
      date: getTodayDate(),
    };
    
    // Send to background for storage
    chrome.runtime.sendMessage({
      type: 'SAVE_SESSION',
      session,
    });
    
    // Remove from active tabs
    this.activeTabs.delete(tabId);
    
    // Clear current active tab if it was this one
    if (this.currentActiveTabId === tabId) {
      this.currentActiveTabId = null;
    }
  }
  
  private async persistCurrentSessions(): Promise<void> {
    // Update durations for all active tabs
    const now = Date.now();
    
    for (const [tabId, tab] of this.activeTabs.entries()) {
      tab.openDuration = Math.floor((now - tab.openStartTime) / 1000);
      
      // Update active duration if timer is running
      if (tab.activeStartTime !== null && !this.isIdle && this.isBrowserFocused) {
        tab.activeDuration = Math.floor((now - tab.activeStartTime) / 1000);
      }
    }
  }
  
  getCurrentStats(): { domain: string; activeTime: number; openTime: number }[] {
    const now = Date.now();
    const stats: { domain: string; activeTime: number; openTime: number }[] = [];
    
    for (const tab of this.activeTabs.values()) {
      const openTime = tab.openDuration + Math.floor((now - tab.openStartTime) / 1000);
      let activeTime = tab.activeDuration;
      
      if (tab.activeStartTime !== null && !this.isIdle && this.isBrowserFocused) {
        activeTime += Math.floor((now - tab.activeStartTime) / 1000);
      }
      
      stats.push({
        domain: tab.domain,
        activeTime,
        openTime,
      });
    }
    
    return stats;
  }
}

export const trackerService = new TrackerService();
