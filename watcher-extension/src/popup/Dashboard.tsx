import React from 'react';
import { useStore } from '../store/useStore';
import { formatTime, formatTimeDetailed, calculateProductivityScore } from '../utils/helpers';
import Charts from './Charts';
import SiteTable from './SiteTable';

interface DashboardProps {
  onRefresh: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onRefresh }) => {
  const { 
    todayActiveTime, 
    todayOpenTime, 
    todayProductiveTime, 
    todayDistractionTime,
    topSites,
    isLoading 
  } = useStore();

  const productivityScore = calculateProductivityScore(todayProductiveTime, todayActiveTime);
  const entertainmentTime = todayActiveTime - todayProductiveTime - todayDistractionTime;

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <div className="h-32 glass-card rounded-xl shimmer"></div>
        <div className="h-24 glass-card rounded-xl shimmer"></div>
        <div className="h-48 glass-card rounded-xl shimmer"></div>
      </div>
    );
  }

  const hasData = todayActiveTime > 0 || todayOpenTime > 0;

  return (
    <div className="p-4 space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          title="Active Time"
          value={formatTime(todayActiveTime)}
          subtitle="Focused browsing"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="blue"
        />
        
        <SummaryCard
          title="Open Time"
          value={formatTime(todayOpenTime)}
          subtitle="Total tabs open"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
            </svg>
          }
          color="purple"
        />
      </div>

      {/* Productivity Score */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Productivity Score
          </h3>
          <span className={`text-2xl font-bold ${getScoreColor(productivityScore)}`}>
            {productivityScore}%
          </span>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-dark-border rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${getScoreBgColor(productivityScore)}`}
            style={{ width: `${productivityScore}%` }}
          ></div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">Productive</p>
            <p className="text-sm font-semibold text-green-600 dark:text-green-400">
              {formatTime(todayProductiveTime)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">Entertainment</p>
            <p className="text-sm font-semibold text-yellow-600 dark:text-yellow-400">
              {formatTime(Math.max(0, entertainmentTime))}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">Distractions</p>
            <p className="text-sm font-semibold text-red-600 dark:text-red-400">
              {formatTime(todayDistractionTime)}
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <Charts />

      {/* Top Sites */}
      {hasData && topSites.length > 0 ? (
        <SiteTable sites={topSites} />
      ) : (
        <EmptyState />
      )}
    </div>
  );
};

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: 'blue' | 'purple' | 'green' | 'red';
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, subtitle, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
  };

  return (
    <div className="glass-card rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className={`${colorClasses[color]} p-1.5 rounded-lg text-white`}>
          {icon}
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400">{title}</span>
      </div>
      <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtitle}</p>
    </div>
  );
};

const EmptyState: React.FC = () => (
  <div className="glass-card rounded-xl p-8 text-center">
    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-dark-card flex items-center justify-center">
      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    </div>
    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
      Start Browsing
    </h3>
    <p className="text-sm text-gray-500 dark:text-gray-400">
      Your browsing activity will appear here once you start visiting websites.
    </p>
  </div>
);

function getScoreColor(score: number): string {
  if (score >= 70) return 'text-green-600 dark:text-green-400';
  if (score >= 40) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
}

function getScoreBgColor(score: number): string {
  if (score >= 70) return 'bg-green-500';
  if (score >= 40) return 'bg-yellow-500';
  return 'bg-red-500';
}

export default Dashboard;
