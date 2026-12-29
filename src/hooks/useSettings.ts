import { useAppState } from '../context/AppState';

export function useSettings() {
  const { settings, updateSettings } = useAppState();
  return { settings, updateSettings };
}
