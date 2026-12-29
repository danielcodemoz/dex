import { defaultSettings, defaultSnippets } from './defaults';
import { isTauri } from './tauri';
import type { ClipboardItem, CommandUsage, Settings, Snippet } from '../types';

const SETTINGS_KEY = 'dex.settings';
const SNIPPETS_KEY = 'dex.snippets';
const CLIPBOARD_KEY = 'dex.clipboard';
const USAGE_KEY = 'dex.commandUsage';

type StoreLike = {
  get: <T>(key: string) => Promise<T | undefined | null>;
  set: (key: string, value: unknown) => Promise<void>;
  save: () => Promise<void>;
};

let storePromise: Promise<StoreLike> | null = null;

async function getStore(): Promise<StoreLike> {
  if (!storePromise) {
    storePromise = (async () => {
      if (isTauri()) {
        const { Store } = await import('@tauri-apps/plugin-store');
        const store = await Store.load('settings.json');
        return {
          get: async <T>(key: string) => (await store.get<T>(key)) ?? null,
          set: async (key, value) => {
            await store.set(key, value);
          },
          save: async () => {
            await store.save();
          },
        };
      }

      return {
        get: async <T>(key: string) => {
          const raw = localStorage.getItem(key);
          if (!raw) return null;
          try {
            return JSON.parse(raw) as T;
          } catch {
            return null;
          }
        },
        set: async (key, value) => {
          localStorage.setItem(key, JSON.stringify(value));
        },
        save: async () => undefined,
      };
    })();
  }
  return storePromise;
}

function mergeSettings(saved: Partial<Settings> | null | undefined): Settings {
  return {
    ...defaultSettings,
    ...(saved ?? {}),
    enabledProviders: {
      ...defaultSettings.enabledProviders,
      ...(saved?.enabledProviders ?? {}),
    },
  };
}

export async function loadSettings(): Promise<Settings> {
  const store = await getStore();
  const saved = await store.get<Partial<Settings>>(SETTINGS_KEY);
  const legacyTheme = await store.get<Settings['theme']>('theme');
  const merged = mergeSettings(saved);
  if (!saved?.theme && (legacyTheme === 'light' || legacyTheme === 'dark')) {
    merged.theme = legacyTheme;
  }
  return merged;
}

export async function saveSettings(settings: Settings): Promise<void> {
  const store = await getStore();
  await store.set(SETTINGS_KEY, settings);
  await store.set('theme', settings.theme);
  await store.save();
}

export async function loadSnippets(): Promise<Snippet[]> {
  const store = await getStore();
  const saved = await store.get<Snippet[]>(SNIPPETS_KEY);
  if (saved && saved.length > 0) return saved;
  return defaultSnippets;
}

export async function saveSnippets(snippets: Snippet[]): Promise<void> {
  const store = await getStore();
  await store.set(SNIPPETS_KEY, snippets);
  await store.save();
}

export async function loadClipboard(): Promise<ClipboardItem[]> {
  const store = await getStore();
  return (await store.get<ClipboardItem[]>(CLIPBOARD_KEY)) ?? [];
}

export async function saveClipboard(items: ClipboardItem[]): Promise<void> {
  const store = await getStore();
  await store.set(CLIPBOARD_KEY, items.slice(0, 40));
  await store.save();
}

export async function loadCommandUsage(): Promise<CommandUsage[]> {
  const store = await getStore();
  return (await store.get<CommandUsage[]>(USAGE_KEY)) ?? [];
}

export async function saveCommandUsage(usage: CommandUsage[]): Promise<void> {
  const store = await getStore();
  await store.set(USAGE_KEY, usage);
  await store.save();
}
