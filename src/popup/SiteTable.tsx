import React, { useState } from 'react';
import { SiteAnalytics } from '../types';
import { formatDuration, getFaviconUrl, getColorForCategory } from '../utils/helpers';
import { useAppStore } from '../store/useStore';

type SortField = 'activeTime' | 'openTime';
type SortOrder = 'asc' | 'desc';

interface SiteTableProps {
  sites: SiteAnalytics[];
}

const SiteTable: React.FC<SiteTableProps> = ({ sites }) => {
  const [sortField, setSortField] = useState<SortField>('activeTime');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const { updateSiteCategory } = useAppStore();

  const sortedSites = [...sites].sort((a, b) => {
    const multiplier = sortOrder === 'desc' ? -1 : 1;
    return (b[sortField] - a[sortField]) * multiplier;
  });

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleCategoryChange = (domain: string, category: string) => {
    updateSiteCategory(domain, category as any);
  };

  if (sites.length === 0) {
    return null;
  }

  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-200 dark:border-dark-border flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Top Websites</h3>
        <div className="flex gap-2">
          <button
            onClick={() => handleSort('activeTime')}
            className={`text-xs px-2 py-1 rounded ${
              sortField === 'activeTime' 
                ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400' 
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Active {sortField === 'activeTime' && (sortOrder === 'desc' ? '↓' : '↑')}
          </button>
          <button
            onClick={() => handleSort('openTime')}
            className={`text-xs px-2 py-1 rounded ${
              sortField === 'openTime' 
                ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400' 
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Open {sortField === 'openTime' && (sortOrder === 'desc' ? '↓' : '↑')}
          </button>
        </div>
      </div>
      
      <div className="max-h-48 overflow-y-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800 sticky top-0">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Site</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Active</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Open</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400">Category</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-dark-border">
            {sortedSites.slice(0, 10).map((site) => (
              <tr key={site.domain} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <img 
                      src={getFaviconUrl(site.domain)} 
                      alt=""
                      className="w-4 h-4"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%239ca3af"><circle cx="12" cy="12" r="10"/></svg>';
                      }}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[120px]" title={site.domain}>
                      {site.domain}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                  {formatDuration(site.activeTime)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                  {formatDuration(site.openTime)}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={site.category}
                    onChange={(e) => handleCategoryChange(site.domain, e.target.value)}
                    className="text-xs px-2 py-1 rounded border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    style={{ color: getColorForCategory(site.category) }}
                  >
                    <option value="productive" style={{ color: '#22c55e' }}>Productive</option>
                    <option value="entertainment" style={{ color: '#f59e0b' }}>Entertainment</option>
                    <option value="distraction" style={{ color: '#ef4444' }}>Distraction</option>
                    <option value="other" style={{ color: '#6b7280' }}>Other</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SiteTable;
