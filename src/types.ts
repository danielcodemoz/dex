export type Theme = 'light' | 'dark';

export type Tab = 'home' | 'images' | 'ai' | 'snippets' | 'clipboard' | 'settings';

export type ImageSource =
  | 'openverse'
  | 'wikimedia'
  | 'pixabay'
  | 'pexels'
  | 'unsplash'
  | 'google';

export type ProviderFilter = 'all' | 'stock' | 'commons' | 'google';

export interface ImageResult {
  id: string;
  url: string;
  thumbnail: string;
  width: number;
  height: number;
  source: ImageSource;
  title?: string;
  photographer?: string;
  photographerUrl?: string;
  downloadUrl?: string;
  license: string;
  attribution: string;
  sourceUrl?: string;
  score?: number;
}

export interface EnabledProviders {
  openverse: boolean;
  wikimedia: boolean;
  pixabay: boolean;
  pexels: boolean;
  unsplash: boolean;
  google: boolean;
}

export interface Settings {
  hotkey: string;
  theme: Theme;
  hideOnBlur: boolean;
  enabledProviders: EnabledProviders;
  openverseApiKey?: string;
  pixabayApiKey?: string;
  pexelsApiKey?: string;
  unsplashApiKey?: string;
  googleApiKey?: string;
  googleCx?: string;
  openaiBaseUrl?: string;
  openaiApiKey?: string;
  openaiModel?: string;
}

export interface Snippet {
  id: string;
  title: string;
  body: string;
  updatedAt: number;
}

export interface ClipboardItem {
  id: string;
  text: string;
  capturedAt: number;
}

export interface CommandUsage {
  id: string;
  count: number;
  lastUsed: number;
}

export interface CalcResult {
  expression: string;
  value: string;
  kind: 'math' | 'convert';
}

export type RewriteStyle = 'formal' | 'casual' | 'professional' | 'creative';

export type AIMode = 'translate' | 'rewrite';
