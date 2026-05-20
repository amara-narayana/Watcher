import React, { useState } from 'react';
import { useAppStore } from '../store/useStore';
import { ArrowLeft, Moon, Sun, Download, Upload, Trash2, Shield } from 'lucide-react';

interface SettingsProps {
  onBack: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack }) => {
  const { theme, idleTimeout, setTheme, setIdleTimeout, resetAllData, exportData, importData } = useAppStore();
  const [idleTimeoutLocal, setIdleTimeoutLocal] = useState(idleTimeout);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleIdleTimeoutChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setIdleTimeoutLocal(value);
  };

  const handleIdleTimeoutSave = () => {
    if (idleTimeoutLocal >= 10 && idleTimeoutLocal <= 300) {
      setIdleTimeout(idleTimeoutLocal);
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `watcher-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        await importData(data);
        alert('Data imported successfully!');
      } catch (error) {
        console.error('Import failed:', error);
        alert('Failed to import data. Please check the file format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = async () => {
    await resetAllData();
    setShowResetConfirm(false);
  };

  return (
    <div className="w-[420px] min-h-[500px] bg-gray-50 dark:bg-dark-bg animate-fade-in">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">Settings</h1>
      </header>

      <div className="p-4 space-y-4 max-h-[calc(600px-60px)] overflow-y-auto">
        {/* Theme Toggle */}
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Appearance</h3>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Theme</span>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`p-2 rounded-lg flex items-center gap-2 ${
                  theme === 'light' 
                    ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span className="text-xs font-medium">Light</span>
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`p-2 rounded-lg flex items-center gap-2 ${
                  theme === 'dark' 
                    ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span className="text-xs font-medium">Dark</span>
              </button>
            </div>
          </div>
        </div>

        {/* Idle Timeout */}
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Tracking</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Idle Detection (seconds)</span>
              <input
                type="number"
                value={idleTimeoutLocal}
                onChange={handleIdleTimeoutChange}
                onBlur={handleIdleTimeoutSave}
                min="10"
                max="300"
                className="w-20 px-2 py-1 text-sm border border-gray-200 dark:border-dark-border rounded bg-white dark:bg-dark-card text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Time before you're considered idle (10-300 seconds)
            </p>
          </div>
        </div>

        {/* Data Management */}
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Data Management</h3>
          <div className="space-y-3">
            <button
              onClick={handleExport}
              className="w-full flex items-center justify-between px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Export Data</span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">JSON</span>
            </button>

            <label className="w-full flex items-center justify-between px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors cursor-pointer">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">Import Data</span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
            </label>

            {!showResetConfirm ? (
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span className="text-sm font-medium">Reset All Data</span>
              </button>
            ) : (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <p className="text-xs text-red-600 dark:text-red-400 mb-2">
                  Are you sure? This will delete all tracking data permanently.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleReset}
                    className="flex-1 px-3 py-1.5 bg-red-500 text-white text-xs font-medium rounded hover:bg-red-600"
                  >
                    Delete All
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="flex-1 px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium rounded hover:bg-gray-300 dark:hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="card p-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-green-800 dark:text-green-300 mb-1">Privacy First</h4>
              <p className="text-xs text-green-700 dark:text-green-400">
                All your browsing data stays on your device. We don't collect, store, or transmit any information to external servers. Your privacy is our priority.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
