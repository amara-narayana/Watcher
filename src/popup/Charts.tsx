import React from 'react';
import { SiteAnalytics } from '../types';
import { DailyStats } from '../types';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { getColorForCategory, formatDuration } from '../utils/helpers';

interface ChartsProps {
  sites: SiteAnalytics[];
  last7Days: DailyStats[];
}

const Charts: React.FC<ChartsProps> = ({ sites, last7Days }) => {
  // Prepare pie chart data (top 5 sites by active time)
  const pieData = sites.slice(0, 5).map(site => ({
    name: site.domain.length > 15 ? site.domain.substring(0, 15) + '...' : site.domain,
    value: site.activeTime,
    color: getColorForCategory(site.category),
  }));

  // Prepare bar chart data for weekly activity
  const barData = last7Days.map(day => ({
    date: day.date.substring(5), // MM-DD format
    activeTime: Math.round(day.totalActiveTime / 60), // minutes
  }));

  if (sites.length === 0 && last7Days.every(d => d.totalActiveTime === 0)) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Weekly Activity Chart */}
      {last7Days.some(d => d.totalActiveTime > 0) && (
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={barData}>
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10 }} 
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                hide
                domain={[0, 'auto']}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: 'none', 
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [formatDuration(value * 60), 'Active Time']}
              />
              <Bar 
                dataKey="activeTime" 
                fill="#0ea5e9" 
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Category Breakdown Pie Chart */}
      {pieData.length > 0 && (
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Top Sites Breakdown</h3>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={60}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: 'none', 
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [formatDuration(value), 'Active Time']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {pieData.map((entry, index) => (
              <div key={index} className="flex items-center gap-1">
                <div 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-xs text-gray-600 dark:text-gray-400">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Charts;
