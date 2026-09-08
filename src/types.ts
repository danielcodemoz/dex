export interface ImageResult {
  id: string;
  url: string;
  thumbnail: string;
  width: number;
  height: number;
  source: 'openverse' | 'wikimedia' | 'pixabay' | 'pexels' | 'unsplash' | 'google' | 'serper' | 'serpapi';
  title?: string;
  photographer?: string;
  photographerUrl?: string;
  downloadUrl?: string;
  license?: string;
  attribution?: string;
  sourceUrl?: string;
  score?: number;
}

export interface Settings {
  hotkey: string;
  theme: 'light' | 'dark';
  // Image Search Providers
  enabledProviders: {
    openverse: boolean;
    wikimedia: boolean;
    pixabay: boolean;
    pexels: boolean;
    unsplash: boolean;
    google: boolean;
    serper: boolean;
    serpapi: boolean;
  };
  openverseApiKey?: string; // Optional, works without
  pixabayApiKey?: string;
  pexelsApiKey?: string;
  unsplashApiKey?: string;
  googleApiKey?: string;
  googleCx?: string;
  serperApiKey?: string;
  serpapiApiKey?: string;
  // AI
  openaiBaseUrl?: string;
  openaiApiKey?: string;
  openaiModel?: string;
}

export interface TranslateRequest {
  text: string;
  targetLanguage: string;
}

export interface RewriteRequest {
  text: string;
  style: 'formal' | 'casual' | 'professional' | 'creative';
}
