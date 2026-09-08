import { useState, useEffect } from 'react';
import { Store } from '@tauri-apps/plugin-store';

type Theme = 'light' | 'dark';

let storeInstance: Store | null = null;

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>('dark');

  useEffect(() => {
    // Load theme from store
    const loadTheme = async () => {
      if (!storeInstance) {
        storeInstance = await Store.load('settings.json');
      }
      const savedTheme = await storeInstance.get<Theme>('theme');
      if (savedTheme) {
        setThemeState(savedTheme);
      }
    };
    loadTheme();
  }, []);

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    if (!storeInstance) {
      storeInstance = await Store.load('settings.json');
    }
    await storeInstance.set('theme', newTheme);
    await storeInstance.save();
  };

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    await setTheme(newTheme);
  };

  return { theme, setTheme, toggleTheme };
}
