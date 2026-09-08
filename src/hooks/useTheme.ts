import { useState, useEffect } from 'react';
import { Store } from '@tauri-apps/plugin-store';

type Theme = 'light' | 'dark';

const store = new Store('settings.json');

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>('dark');

  useEffect(() => {
    // Load theme from store
    const loadTheme = async () => {
      const savedTheme = await store.get<Theme>('theme');
      if (savedTheme) {
        setThemeState(savedTheme);
      }
    };
    loadTheme();
  }, []);

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    await store.set('theme', newTheme);
    await store.save();
  };

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    await setTheme(newTheme);
  };

  return { theme, setTheme, toggleTheme };
}
