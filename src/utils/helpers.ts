// Default productivity category mappings for common websites
export const DEFAULT_CATEGORIES: { [domain: string]: 'productive' | 'entertainment' | 'distraction' | 'other' } = {
  // Productive
  'github.com': 'productive',
  'stackoverflow.com': 'productive',
  'docs.google.com': 'productive',
  'drive.google.com': 'productive',
  'notion.so': 'productive',
  'linear.app': 'productive',
  'figma.com': 'productive',
  'canva.com': 'productive',
  'trello.com': 'productive',
  'asana.com': 'productive',
  'monday.com': 'productive',
  'slack.com': 'productive',
  'zoom.us': 'productive',
  'meet.google.com': 'productive',
  'calendar.google.com': 'productive',
  'outlook.live.com': 'productive',
  'office.com': 'productive',
  'replit.com': 'productive',
  'codesandbox.io': 'productive',
  'gitlab.com': 'productive',
  'bitbucket.org': 'productive',
  'jira.atlassian.com': 'productive',
  'confluence.atlassian.com': 'productive',
  
  // Entertainment
  'youtube.com': 'entertainment',
  'netflix.com': 'entertainment',
  'spotify.com': 'entertainment',
  'hulu.com': 'entertainment',
  'disneyplus.com': 'entertainment',
  'primevideo.com': 'entertainment',
  'twitch.tv': 'entertainment',
  'vimeo.com': 'entertainment',
  'soundcloud.com': 'entertainment',
  'tiktok.com': 'entertainment',
  'instagram.com': 'entertainment',
  'pinterest.com': 'entertainment',
  'reddit.com': 'entertainment',
  
  // Distraction
  'twitter.com': 'distraction',
  'x.com': 'distraction',
  'facebook.com': 'distraction',
  'linkedin.com': 'distraction',
  'news.ycombinator.com': 'distraction',
  'medium.com': 'distraction',
  'substack.com': 'distraction',
  'cnn.com': 'distraction',
  'bbc.com': 'distraction',
  'nytimes.com': 'distraction',
  'washingtonpost.com': 'distraction',
  'theguardian.com': 'distraction',
  'espn.com': 'distraction',
  'amazon.com': 'distraction',
  'ebay.com': 'distraction',
};

export function getCategoryForDomain(domain: string): 'productive' | 'entertainment' | 'distraction' | 'other' {
  return DEFAULT_CATEGORIES[domain] || 'other';
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  
  return `${minutes}m ${remainingSeconds}s`;
}

export function formatDurationLong(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (remainingSeconds > 0 || parts.length === 0) parts.push(`${remainingSeconds}s`);
  
  return parts.join(' ');
}

export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function getYesterdayDate(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
}

export function getLast7DaysDates(): string[] {
  const dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
}

export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    // Remove www. prefix for cleaner display
    let hostname = urlObj.hostname.replace(/^www\./, '');
    return hostname;
  } catch {
    return url;
  }
}

export function calculateProductivityScore(productiveTime: number, totalTime: number): number {
  if (totalTime === 0) return 0;
  return Math.round((productiveTime / totalTime) * 100);
}

export function getColorForCategory(category: string): string {
  switch (category) {
    case 'productive':
      return '#22c55e'; // green-500
    case 'entertainment':
      return '#f59e0b'; // amber-500
    case 'distraction':
      return '#ef4444'; // red-500
    default:
      return '#6b7280'; // gray-500
  }
}

export function getFaviconUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
}
