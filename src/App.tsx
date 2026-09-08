import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import ImageSearch from './components/ImageSearch';
import AITools from './components/AITools';
import Settings from './components/Settings';
import HotkeyConflictDialog from './components/HotkeyConflictDialog';
import { useTheme } from './hooks/useTheme';
import { useSettings } from './hooks/useSettings';

type Tab = 'images' | 'ai' | 'settings';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('images');
  const [hotkeyConflict, setHotkeyConflict] = useState<string | null>(null);
  const { theme } = useTheme();
  const { settings, updateSettings } = useSettings();

  useEffect(() => {
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    // Register global hotkey
    const registerHotkey = async () => {
      try {
        await invoke('register_hotkey', { 
          shortcut: settings.hotkey || 'Ctrl+Alt+Space' 
        });
      } catch (error) {
        console.error('Failed to register hotkey:', error);
        setHotkeyConflict(error as string);
      }
    };

    registerHotkey();

    // Listen for hotkey conflict events from backend
    const unlisten = () => {};
    
    return () => {
      unlisten();
    };
  }, [settings.hotkey]);

  const handleCloseConflict = () => {
    setHotkeyConflict(null);
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <button
          onClick={() => setActiveTab('images')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'images'
              ? 'text-dex-purple-600 dark:text-dex-purple-400 border-b-2 border-dex-purple-600 dark:border-dex-purple-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Imagens
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'ai'
              ? 'text-dex-purple-600 dark:text-dex-purple-400 border-b-2 border-dex-purple-600 dark:border-dex-purple-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          IA
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'settings'
              ? 'text-dex-purple-600 dark:text-dex-purple-400 border-b-2 border-dex-purple-600 dark:border-dex-purple-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          Configurações
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'images' && <ImageSearch />}
        {activeTab === 'ai' && <AITools />}
        {activeTab === 'settings' && <Settings />}
      </div>

      {/* Hotkey Conflict Dialog */}
      {hotkeyConflict && (
        <HotkeyConflictDialog
          conflict={hotkeyConflict}
          onClose={handleCloseConflict}
          onChangeHotkey={() => setActiveTab('settings')}
        />
      )}
    </div>
  );
}

export default App;
