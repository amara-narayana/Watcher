import React from 'react';
import { useAppStore } from '../store/useStore';
import Header from './Header';
import TodaySummary from './TodaySummary';
import SiteTable from './SiteTable';
import Charts from './Charts';
import Footer from './Footer';

interface DashboardProps {
  onNavigateSettings: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigateSettings }) => {
  const { analytics, isLoading } = useAppStore();
  
  if (isLoading) {
    return (
      <div className="w-[420px] min-h-[500px] flex items-center justify-center bg-gray-50 dark:bg-dark-bg">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Loading analytics...</p>
        </div>
      </div>
    );
  }
  
  if (!analytics) {
    return (
      <div className="w-[420px] min-h-[500px] bg-gray-50 dark:bg-dark-bg">
        <Header onNavigateSettings={onNavigateSettings} />
        <div className="p-4">
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-sm">No data yet. Start browsing to see your analytics!</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }
  
  return (
    <div className="w-[420px] min-h-[500px] bg-gray-50 dark:bg-dark-bg animate-fade-in">
      <Header onNavigateSettings={onNavigateSettings} />
      
      <div className="p-4 space-y-4 max-h-[calc(600px-140px)] overflow-y-auto">
        {/* Today's Summary */}
        <TodaySummary
          totalActiveTime={analytics.today.totalActiveTime}
          totalOpenTime={analytics.today.totalOpenTime}
          productiveTime={analytics.today.productiveTime}
          distractionTime={analytics.today.distractionTime}
        />
        
        {/* Charts */}
        <Charts 
          sites={analytics.today.sites}
          last7Days={analytics.last7Days}
        />
        
        {/* Top Sites Table */}
        <SiteTable sites={analytics.today.sites} />
      </div>
      
      <Footer />
    </div>
  );
};

export default Dashboard;
