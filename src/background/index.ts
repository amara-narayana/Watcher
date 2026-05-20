import { trackerService } from './tracker';
import { storageService } from './storage';

// Initialize default settings on install
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // Open welcome page or show notification
    chrome.storage.local.set({ 
      installedDate: Date.now(),
      idleTimeout: 60,
    });
  }
});

// Tab events
chrome.tabs.onCreated.addListener(async (tab) => {
  await trackerService.handleTabCreated(tab);
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  await trackerService.handleTabUpdated(tabId, changeInfo, tab);
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  await trackerService.handleTabRemoved(tabId);
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await trackerService.handleTabActivated(activeInfo);
});

// Window focus events
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId !== chrome.windows.WINDOW_ID_NONE) {
    await trackerService.handleWindowFocusChanged(windowId);
  } else {
    await trackerService.handleWindowFocusLost();
  }
});

// Idle state detection
let idleTimeoutSeconds = 60;

chrome.storage.local.get(['idleTimeout']).then((result) => {
  if (result.idleTimeout) {
    idleTimeoutSeconds = result.idleTimeout;
  }
});

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.idleTimeout) {
    idleTimeoutSeconds = changes.idleTimeout.newValue;
  }
});

chrome.idle.onStateChanged.addListener(async (state) => {
  await trackerService.handleIdleStateChanged(state);
});

// Set up idle threshold
chrome.idle.setDetectionInterval(idleTimeoutSeconds);

// Message handling from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'GET_CURRENT_STATS':
      const stats = trackerService.getCurrentStats();
      sendResponse({ stats });
      break;
      
    case 'SAVE_SESSION':
      storageService.saveSession(message.session);
      sendResponse({ success: true });
      break;
      
    case 'IDLE_TIMEOUT_CHANGED':
      idleTimeoutSeconds = message.idleTimeout;
      chrome.idle.setDetectionInterval(idleTimeoutSeconds);
      trackerService.setIdleTimeout(idleTimeoutSeconds);
      sendResponse({ success: true });
      break;
      
    case 'FORCE_FLUSH':
      storageService.forceFlush().then(() => {
        sendResponse({ success: true });
      });
      return true; // Keep channel open for async response
      
    case 'GET_REALTIME_DATA':
      const realtimeStats = trackerService.getCurrentStats();
      sendResponse({ stats: realtimeStats });
      break;
  }
  
  return false;
});

// Periodic cleanup - save all pending sessions when browser is about to close
// Note: Service workers don't have a reliable unload event, so we rely on periodic saves

// Daily reset alarm - clean up old data periodically
chrome.alarms.create('dailyCleanup', {
  periodInMinutes: 24 * 60, // Run once per day
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'dailyCleanup') {
    // Force flush any pending sessions
    await storageService.forceFlush();
    
    // Clean up very old sessions (older than 90 days)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    const cutoffDate = ninetyDaysAgo.toISOString().split('T')[0];
    
    // Note: Dexie doesn't have a direct way to delete old records efficiently
    // This would need to be implemented with a query and batch delete
  }
});

console.log('Watcher background service worker initialized');
