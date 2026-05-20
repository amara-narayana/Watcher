import React from 'react';
import { useStore } from '../store/useStore';
import { formatTime, getFaviconUrl } from '../utils/helpers';
import type { SiteData } from '../types';

interface SiteTableProps {
  sites: SiteData[];
}

const SiteTable: React.FC<SiteTableProps> = ({ sites }) => {
  const [sortBy, setSortBy] = React.useState<'active' | 'open'>('active');

  const sortedSites = [...sites].sort((a, b) => {
    if (sortBy === 'active') {
      return b.activeTime - a.activeTime;
    }
    return b.openTime - a.openTime;
  });

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-dark-border">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
            Top Websites
          </h3>
          <div className="flex items-center gap-1 text-xs">
            <button
              onClick={() => setSortBy('active')}
              className={`px-2 py-1 rounded ${
                sortBy === 'active'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-card'
              }`}
            >
              Active Time
            </button>
            <button
              onClick={() => setSortBy('open')}
              className={`px-2 py-1 rounded ${
                sortBy === 'open'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-card'
              }`}
            >
              Open Time
            </button>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-dark-border max-h-64 overflow-y-auto">
        {sortedSites.map((site, index) => (
          <SiteRow key={site.domain} site={site} rank={index + 1} />
        ))}
      </div>
    </div>
  );
};

interface SiteRowProps {
  site: SiteData;
  rank: number;
}

const SiteRow: React.FC<SiteRowProps> = ({ site, rank }) => {
  const categoryColors = {
    productive: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    entertainment: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    distraction: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    neutral: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  };

  return (
    <div className="p-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-dark-card/50 transition-colors">
      <span className="w-5 text-xs font-medium text-gray-400 text-center">
        {rank}
      </span>
      
      <img
        src={getFaviconUrl(site.domain)}
        alt=""
        className="w-6 h-6 rounded"
        onError={(e) => {
          (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%239CA3AF"><circle cx="12" cy="12" r="10"/></svg>';
        }}
      />
      
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {site.domain}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className={`text-xs px-1.5 py-0.5 rounded ${categoryColors[site.category]}`}>
            {site.category}
          </span>
          <span className="text-xs text-gray-400">
            {site.productivityScore}% productivity
          </span>
        </div>
      </div>
      
      <div className="text-right">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">
          {formatTime(sortBy === 'active' ? site.activeTime : site.openTime)}
        </p>
        <p className="text-xs text-gray-400">
          {formatTime(sortBy === 'active' ? site.openTime : site.activeTime)}
        </p>
      </div>
    </div>
  );
};

export default SiteTable;
