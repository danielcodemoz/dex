import { useAppState } from '../context/AppState';

export function useTheme() {
  const { theme, setTheme } = useAppState();
  const toggleTheme = async () => {
    await setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  return { theme, setTheme, toggleTheme };
}
