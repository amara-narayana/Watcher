import React from 'react';
import { Clock, Eye, TrendingUp, Award } from 'lucide-react';
import { formatDuration, calculateProductivityScore } from '../utils/helpers';

interface SummaryCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, icon, color }) => (
  <div className="bg-white dark:bg-dark-card rounded-xl p-4 border border-gray-200 dark:border-dark-border flex items-center gap-3">
    <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-lg font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  </div>
);

interface TodaySummaryProps {
  totalActiveTime: number;
  totalOpenTime: number;
  productiveTime: number;
  distractionTime: number;
}

const TodaySummary: React.FC<TodaySummaryProps> = ({
  totalActiveTime,
  totalOpenTime,
  productiveTime,
  distractionTime,
}) => {
  const productivityScore = calculateProductivityScore(productiveTime, totalActiveTime);
  
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 px-1">Today's Summary</h2>
      
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          title="Active Time"
          value={formatDuration(totalActiveTime)}
          icon={<Eye className="w-5 h-5 text-white" />}
          color="bg-blue-500"
        />
        
        <SummaryCard
          title="Open Time"
          value={formatDuration(totalOpenTime)}
          icon={<Clock className="w-5 h-5 text-white" />}
          color="bg-purple-500"
        />
        
        <SummaryCard
          title="Productive"
          value={formatDuration(productiveTime)}
          icon={<TrendingUp className="w-5 h-5 text-white" />}
          color="bg-green-500"
        />
        
        <SummaryCard
          title="Distractions"
          value={formatDuration(distractionTime)}
          icon={<Award className="w-5 h-5 text-white" />}
          color="bg-red-500"
        />
      </div>
      
      {/* Productivity Score */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-4 text-white">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Productivity Score</span>
          <span className="text-2xl font-bold">{productivityScore}%</span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-2">
          <div 
            className="bg-white rounded-full h-2 transition-all duration-500"
            style={{ width: `${productivityScore}%` }}
          />
        </div>
        <p className="text-xs mt-2 text-white/80">
          {productivityScore >= 70 ? '🎉 Great focus today!' : productivityScore >= 40 ? '💪 Keep improving!' : '🎯 Let\'s be more productive!'}
        </p>
      </div>
    </div>
  );
};

export default TodaySummary;
