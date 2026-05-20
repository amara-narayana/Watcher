import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="px-4 py-3 border-t border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card">
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>Watcher v1.0.0</span>
        <span>All data stays on your device</span>
      </div>
    </footer>
  );
};

export default Footer;
