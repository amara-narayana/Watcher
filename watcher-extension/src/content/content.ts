/**
 * Content script for engagement detection
 * Lightweight tracking of user activity on pages
 */

import { extractDomain, isChromeInternalUrl } from '../utils/helpers';

// Track scroll activity
let lastScrollTime = Date.now();
let scrollCount = 0;

// Track click activity
let clickCount = 0;

// Track visibility
let isVisible = !document.hidden;
let visibleStartTime = isVisible ? Date.now() : 0;

/**
 * Send engagement signal to background
 */
function sendEngagementSignal(): void {
  const domain = extractDomain(window.location.href);
  
  if (domain !== 'unknown' && !isChromeInternalUrl(window.location.href)) {
    chrome.runtime.sendMessage({
      type: 'ENGAGEMENT_SIGNAL',
      payload: {
        domain,
        scrollCount,
        clickCount,
        timestamp: Date.now(),
      },
    }).catch(() => {
      // Silently fail - content script messaging can fail
    });
  }
}

/**
 * Handle scroll events
 */
function handleScroll(): void {
  lastScrollTime = Date.now();
  scrollCount++;
  
  // Batch scroll events - send signal every 10 scrolls
  if (scrollCount % 10 === 0) {
    sendEngagementSignal();
  }
}

/**
 * Handle click events
 */
function handleClick(): void {
  clickCount++;
  
  // Batch click events - send signal every 5 clicks
  if (clickCount % 5 === 0) {
    sendEngagementSignal();
  }
}

/**
 * Handle visibility change
 */
function handleVisibilityChange(): void {
  if (document.hidden) {
    // Page became hidden
    visibleStartTime = 0;
  } else {
    // Page became visible
    visibleStartTime = Date.now();
  }
  
  isVisible = !document.hidden;
}

/**
 * Periodic activity check
 */
function checkActivity(): void {
  const now = Date.now();
  
  // If page is visible and has recent activity, send heartbeat
  if (isVisible && (now - lastScrollTime < 30000)) {
    sendEngagementSignal();
  }
}

// Initialize listeners
function initialize(): void {
  // Skip for Chrome internal pages
  if (isChromeInternalUrl(window.location.href)) {
    return;
  }
  
  // Add event listeners
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('click', handleClick, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);
  
  // Start periodic activity check (every 30 seconds)
  setInterval(checkActivity, 30000);
  
  // Send initial page view signal
  setTimeout(sendEngagementSignal, 1000);
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}

console.log('Watcher content script loaded');
