import { useState, useEffect } from 'react';
import { Store } from '@tauri-apps/plugin-store';
import { Settings } from '../types';

const store = new Store('settings.json');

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
      const saved = await store.get<Settings>('settings');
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
    await store.set('settings', newSettings);
    await store.save();
  };

  return { settings, updateSettings };
}
