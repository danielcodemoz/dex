import { useState, useEffect } from 'react';
import { Store } from '@tauri-apps/plugin-store';
import { Settings } from '../types';

let storeInstance: Store | null = null;

const defaultSettings: Settings = {
  hotkey: 'Ctrl+Alt+Space',
  theme: 'dark',
  enabledProviders: {
    openverse: true,
    wikimedia: true,
    pixabay: true,
    pexels: true,
    unsplash: true,
    google: true,
    serper: true,
    serpapi: true,
  },
};

export function useSettings() {
  const [settings, setSettingsState] = useState<Settings>(defaultSettings);

  useEffect(() => {
    // Load settings from store
    const loadSettings = async () => {
      if (!storeInstance) {
        storeInstance = await Store.load('settings.json');
      }
      const saved = await storeInstance.get<Settings>('settings');
      if (saved) {
        setSettingsState({ 
          ...defaultSettings, 
          ...saved,
          enabledProviders: {
            ...defaultSettings.enabledProviders,
            ...(saved.enabledProviders || {}),
          },
        });
      }
    };
    loadSettings();
  }, []);

  const updateSettings = async (updates: Partial<Settings>) => {
    const newSettings = { ...settings, ...updates };
    setSettingsState(newSettings);
    if (!storeInstance) {
      storeInstance = await Store.load('settings.json');
    }
    await storeInstance.set('settings', newSettings);
    await storeInstance.save();
  };

  return { settings, updateSettings };
}
