// Content script for additional engagement tracking
// This is optional and lightweight

interface EngagementState {
  lastScrollTime: number;
  lastClickTime: number;
  isVisible: boolean;
}

const state: EngagementState = {
  lastScrollTime: 0,
  lastClickTime: 0,
  isVisible: document.visibilityState === 'visible',
};

// Track scroll activity
document.addEventListener('scroll', () => {
  state.lastScrollTime = Date.now();
}, { passive: true });

// Track click activity
document.addEventListener('click', () => {
  state.lastClickTime = Date.now();
});

// Track visibility changes
document.addEventListener('visibilitychange', () => {
  state.isVisible = document.visibilityState === 'visible';
  
  // Notify background script about visibility change
  chrome.runtime.sendMessage({
    type: 'VISIBILITY_CHANGED',
    isVisible: state.isVisible,
    url: window.location.href,
  });
});

// Periodic engagement check
setInterval(() => {
  const now = Date.now();
  const wasActiveInLastMinute = 
    state.lastScrollTime > now - 60000 || 
    state.lastClickTime > now - 60000;
  
  if (state.isVisible && wasActiveInLastMinute) {
    // User is engaged with this page
    chrome.runtime.sendMessage({
      type: 'ENGAGEMENT_UPDATE',
      url: window.location.href,
      engaged: true,
    });
  }
}, 30000);

console.log('Watcher content script loaded');
