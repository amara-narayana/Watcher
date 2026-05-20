import React from 'react';
import { Bell, Settings as SettingsIcon } from 'lucide-react';

interface HeaderProps {
  onNavigateSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ onNavigateSettings }) => {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
          <Bell className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Watcher</h1>
      </div>
      
      <button
        onClick={onNavigateSettings}
        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        aria-label="Settings"
      >
        <SettingsIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      </button>
    </header>
  );
};

export default Header;
