import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatTime } from '../utils/helpers';
import type { WeeklyData } from '../types';

const Charts: React.FC = () => {
  const { todayProductiveTime, todayDistractionTime, todayActiveTime } = useStore();
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);

  useEffect(() => {
    loadWeeklyData();
  }, []);

  async function loadWeeklyData(): Promise<void> {
    try {
      const { db } = await import('../db/dexie');
      const { getLastNDays } = await import('../utils/helpers');
      
      const dates = getLastNDays(7);
      const stats = await db.daily_stats.where('date').anyOf(...dates).toArray();
      
      // Fill in missing days with zeros
      const filledData = dates.map((date) => {
        const dayStats = stats.find((s) => s.date === date);
        return {
          date: date.slice(5), // MM-DD format for display
          activeTime: dayStats ? Math.round(dayStats.totalActiveTime / 60) : 0, // Convert to minutes
          productiveTime: dayStats ? Math.round(dayStats.productiveTime / 60) : 0,
          distractionTime: dayStats ? Math.round(dayStats.distractionTime / 60) : 0,
        };
      });
      
      setWeeklyData(filledData);
      useStore.getState().setWeeklyData(filledData);
    } catch (error) {
      console.error('Failed to load weekly data:', error);
    }
  }

  // Prepare pie chart data
  const entertainmentTime = Math.max(0, todayActiveTime - todayProductiveTime - todayDistractionTime);
  
  const pieData = [
    { name: 'Productive', value: Math.round(todayProductiveTime / 60), color: '#22c55e' },
    { name: 'Entertainment', value: Math.round(entertainmentTime / 60), color: '#eab308' },
    { name: 'Distraction', value: Math.round(todayDistractionTime / 60), color: '#ef4444' },
  ].filter((item) => item.value > 0);

  if (pieData.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Productivity Breakdown Pie Chart */}
      <div className="glass-card rounded-xl p-4">
        <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">
          Today's Breakdown
        </h3>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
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
                formatter={(value: number) => `${value} min`}
                contentStyle={{
                  backgroundColor: 'rgba(30, 41, 59, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly Activity Bar Chart */}
      {weeklyData.length > 0 && (
        <div className="glass-card rounded-xl p-4">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">
            Weekly Activity
          </h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  hide
                  label={{ value: 'Minutes', angle: -90, position: 'insideLeft', fontSize: 10 }}
                />
                <Tooltip
                  formatter={(value: number) => `${value} min`}
                  contentStyle={{
                    backgroundColor: 'rgba(30, 41, 59, 0.9)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar 
                  dataKey="activeTime" 
                  fill="#3b82f6" 
                  radius={[4, 4, 0, 0]}
                  name="Active Time"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default Charts;
