import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { defaultSettings } from '../lib/defaults';
import {
  loadClipboard,
  loadCommandUsage,
  loadSettings,
  loadSnippets,
  saveClipboard,
  saveCommandUsage,
  saveSettings,
  saveSnippets,
} from '../lib/storage';
import { invokeSafe, isTauri } from '../lib/tauri';
import { bumpUsage } from '../lib/commands';
import type {
  AIMode,
  ClipboardItem,
  CommandUsage,
  Settings,
  Snippet,
  Tab,
  Theme,
} from '../types';

interface AppStateValue {
  ready: boolean;
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
  theme: Theme;
  setTheme: (theme: Theme) => Promise<void>;
  tab: Tab;
  setTab: (tab: Tab) => void;
  query: string;
  setQuery: (query: string) => void;
  snippets: Snippet[];
  upsertSnippet: (snippet: Snippet) => Promise<void>;
  removeSnippet: (id: string) => Promise<void>;
  clipboard: ClipboardItem[];
  captureClipboard: () => Promise<void>;
  rememberClipboard: (text: string) => Promise<void>;
  usage: CommandUsage[];
  rememberCommand: (id: string) => Promise<void>;
  aiMode: AIMode;
  setAiMode: (mode: AIMode) => void;
  hotkeyConflict: string | null;
  setHotkeyConflict: (value: string | null) => void;
  toast: string | null;
  showToast: (message: string) => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [tab, setTab] = useState<Tab>('home');
  const [query, setQuery] = useState('');
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [clipboard, setClipboard] = useState<ClipboardItem[]>([]);
  const [usage, setUsage] = useState<CommandUsage[]>([]);
  const [aiMode, setAiMode] = useState<AIMode>('translate');
  const [hotkeyConflict, setHotkeyConflict] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const saveTimer = useRef<number | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [nextSettings, nextSnippets, nextClipboard, nextUsage] = await Promise.all([
        loadSettings(),
        loadSnippets(),
        loadClipboard(),
        loadCommandUsage(),
      ]);
      if (cancelled) return;
      setSettings(nextSettings);
      setSnippets(nextSnippets);
      setClipboard(nextClipboard);
      setUsage(nextUsage);
      setReady(true);
    })().catch((error) => {
      console.error(error);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    document.documentElement.style.colorScheme = settings.theme;
  }, [settings.theme]);

  useEffect(() => {
    if (!ready) return;
    const register = async () => {
      if (!isTauri()) return;
      try {
        await invokeSafe('register_hotkey', { shortcut: settings.hotkey });
        setHotkeyConflict(null);
      } catch (error) {
        setHotkeyConflict(String(error));
      }
    };
    void register();
  }, [ready, settings.hotkey]);

  const persistSettings = useCallback((next: Settings) => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void saveSettings(next);
    }, 180);
  }, []);

  const updateSettings = useCallback(
    async (updates: Partial<Settings>) => {
      const next = {
        ...settingsRef.current,
        ...updates,
        enabledProviders: {
          ...settingsRef.current.enabledProviders,
          ...(updates.enabledProviders ?? {}),
        },
      };
      setSettings(next);
      persistSettings(next);
    },
    [persistSettings],
  );

  const setTheme = useCallback(
    async (theme: Theme) => {
      await updateSettings({ theme });
    },
    [updateSettings],
  );

  const upsertSnippet = useCallback(async (snippet: Snippet) => {
    setSnippets((current) => {
      const exists = current.some((item) => item.id === snippet.id);
      const next = exists
        ? current.map((item) => (item.id === snippet.id ? snippet : item))
        : [snippet, ...current];
      void saveSnippets(next);
      return next;
    });
  }, []);

  const removeSnippet = useCallback(async (id: string) => {
    setSnippets((current) => {
      const next = current.filter((item) => item.id !== id);
      void saveSnippets(next);
      return next;
    });
  }, []);

  const rememberClipboard = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setClipboard((current) => {
      const next = [
        { id: `clip-${Date.now()}`, text: trimmed, capturedAt: Date.now() },
        ...current.filter((item) => item.text !== trimmed),
      ].slice(0, 40);
      void saveClipboard(next);
      return next;
    });
  }, []);

  const captureClipboard = useCallback(async () => {
    try {
      let text = '';
      if (isTauri()) {
        text = await invokeSafe<string>('read_clipboard_text');
      } else if (navigator.clipboard?.readText) {
        text = await navigator.clipboard.readText();
      }
      if (text) await rememberClipboard(text);
    } catch {
      // Clipboard permission may be denied in the browser preview.
    }
  }, [rememberClipboard]);

  const rememberCommand = useCallback(async (id: string) => {
    setUsage((current) => {
      const next = bumpUsage(current, id);
      void saveCommandUsage(next);
      return next;
    });
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const value = useMemo<AppStateValue>(
    () => ({
      ready,
      settings,
      updateSettings,
      theme: settings.theme,
      setTheme,
      tab,
      setTab,
      query,
      setQuery,
      snippets,
      upsertSnippet,
      removeSnippet,
      clipboard,
      captureClipboard,
      rememberClipboard,
      usage,
      rememberCommand,
      aiMode,
      setAiMode,
      hotkeyConflict,
      setHotkeyConflict,
      toast,
      showToast,
    }),
    [
      ready,
      settings,
      updateSettings,
      setTheme,
      tab,
      query,
      snippets,
      upsertSnippet,
      removeSnippet,
      clipboard,
      captureClipboard,
      rememberClipboard,
      usage,
      rememberCommand,
      aiMode,
      hotkeyConflict,
      toast,
      showToast,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext);
  if (!value) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return value;
}
