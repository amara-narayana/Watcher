import React, { useEffect } from 'react';
import { useAppStore } from './store/useStore';
import Dashboard from './popup/Dashboard';
import Settings from './popup/Settings';

type Page = 'dashboard' | 'settings';

function App() {
  const [currentPage, setCurrentPage] = React.useState<Page>('dashboard');
  const { theme, loadAnalytics } = useAppStore();
  
  useEffect(() => {
    // Load initial data
    loadAnalytics();
    
    // Set theme on mount
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    // Listen for data updates from background script
    const handleMessage = (message: { type: string }) => {
      if (message.type === 'DATA_UPDATED') {
        loadAnalytics();
      }
    };
    
    chrome.runtime.onMessage.addListener(handleMessage);
    
    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);
  
  return (
    <div className="w-[420px] min-h-[500px] bg-gray-50 dark:bg-dark-bg transition-colors duration-200">
      {currentPage === 'dashboard' ? (
        <Dashboard onNavigateSettings={() => setCurrentPage('settings')} />
      ) : (
        <Settings onBack={() => setCurrentPage('dashboard')} />
      )}
    </div>
  );
}

export default App;
