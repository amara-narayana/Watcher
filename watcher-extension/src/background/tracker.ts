import { 
  startTrackingTab, 
  stopTrackingTab, 
  setTabActive, 
  setTabInactive,
  updateTabUrl,
} from './storage';
import { isChromeInternalUrl } from '../utils/helpers';

/**
 * Tracker service - manages tab and window tracking
 */

let currentActiveTabId: number | null = null;
let idleState: 'active' | 'idle' | 'locked' = 'active';

/**
 * Initialize the tracker with all necessary listeners
 */
export function initializeTracker(): void {
  // Track tab updates
  chrome.tabs.onCreated.addListener(handleTabCreated);
  chrome.tabs.onUpdated.addListener(handleTabUpdated);
  chrome.tabs.onActivated.addListener(handleTabActivated);
  chrome.tabs.onRemoved.addListener(handleTabRemoved);
  
  // Track window focus
  chrome.windows.onFocusChanged.addListener(handleWindowFocusChanged);
  
  // Track idle state
  setupIdleDetection();
  
  // Get initial active tab
  initCurrentActiveTab();
}

/**
 * Initialize current active tab on startup
 */
async function initCurrentActiveTab(): Promise<void> {
  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab && activeTab.url) {
      currentActiveTabId = activeTab.id ?? null;
      
      if (!isChromeInternalUrl(activeTab.url)) {
        startTrackingTab(activeTab.id!, activeTab.url);
        setTabActive(activeTab.id!);
      }
    }
  } catch (error) {
    console.error('Failed to initialize active tab:', error);
  }
}

/**
 * Handle new tab creation
 */
function handleTabCreated(tab: chrome.tabs.Tab): void {
  if (tab.url && !isChromeInternalUrl(tab.url)) {
    startTrackingTab(tab.id!, tab.url);
  }
}

/**
 * Handle tab URL updates
 */
async function handleTabUpdated(
  tabId: number,
  changeInfo: chrome.tabs.TabChangeInfo,
  tab: chrome.tabs.Tab
): Promise<void> {
  if (changeInfo.url) {
    if (isChromeInternalUrl(changeInfo.url)) {
      // Stop tracking for internal pages
      if (currentActiveTabId === tabId) {
        await setTabInactive(tabId);
      }
    } else {
      // Update or start tracking
      await updateTabUrl(tabId, changeInfo.url);
      
      // If this is the active tab, mark as active
      if (currentActiveTabId === tabId && idleState === 'active') {
        setTabActive(tabId);
      }
    }
  }
}

/**
 * Handle tab activation (user switched tabs)
 */
async function handleTabActivated(activeInfo: chrome.tabs.ActiveInfo): Promise<void> {
  // Mark previous active tab as inactive
  if (currentActiveTabId !== null && currentActiveTabId !== activeInfo.tabId) {
    await setTabInactive(currentActiveTabId);
  }
  
  currentActiveTabId = activeInfo.tabId;
  
  // Get the tab details
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    
    if (tab.url && !isChromeInternalUrl(tab.url) && idleState === 'active') {
      // Ensure tracking is started
      startTrackingTab(tab.id!, tab.url);
      setTabActive(tab.id!);
    }
  } catch (error) {
    console.error('Failed to get activated tab:', error);
  }
}

/**
 * Handle tab close
 */
export async function handleTabRemoved(tabId: number): Promise<void> {
  if (currentActiveTabId === tabId) {
    currentActiveTabId = null;
  }
  
  await stopTrackingTab(tabId);
}

/**
 * Handle window focus changes
 */
async function handleWindowFocusChanged(windowId: number): Promise<void> {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    // Browser lost focus - mark current tab as inactive
    if (currentActiveTabId !== null) {
      await setTabInactive(currentActiveTabId);
    }
  } else {
    // Browser gained focus - mark current tab as active if not idle
    if (currentActiveTabId !== null && idleState === 'active') {
      setTabActive(currentActiveTabId);
    }
  }
}

/**
 * Setup idle detection using chrome.idle API
 */
function setupIdleDetection(): void {
  // Check idle state every 10 seconds
  setInterval(checkIdleState, 10000);
  
  // Initial check
  checkIdleState();
}

/**
 * Check current idle state and update tracking accordingly
 */
async function checkIdleState(): Promise<void> {
  try {
    // Get idle state with 60 second threshold (can be customized)
    const state = await chrome.idle.queryState(60);
    
    const prevState = idleState;
    idleState = state;
    
    // Handle state transitions
    if (prevState !== 'idle' && state === 'idle') {
      // User became idle - pause active tracking
      if (currentActiveTabId !== null) {
        await setTabInactive(currentActiveTabId);
      }
    } else if (prevState === 'idle' && state === 'active') {
      // User became active again - resume tracking
      if (currentActiveTabId !== null) {
        setTabActive(currentActiveTabId);
      }
    }
  } catch (error) {
    console.error('Failed to check idle state:', error);
  }
}

/**
 * Get current tracking state (for debugging)
 */
export function getTrackerState(): {
  activeTabId: number | null;
  idleState: 'active' | 'idle' | 'locked';
} {
  return {
    activeTabId: currentActiveTabId,
    idleState,
  };
}
