import type { Settings, Snippet } from '../types';

export const DEFAULT_HOTKEY = 'Ctrl+Alt+Space';

export const defaultSettings: Settings = {
  hotkey: DEFAULT_HOTKEY,
  theme: 'dark',
  hideOnBlur: false,
  enabledProviders: {
    openverse: true,
    wikimedia: true,
    pixabay: true,
    pexels: true,
    unsplash: true,
    google: true,
  },
};

export const defaultSnippets: Snippet[] = [
  {
    id: 'snippet-email-pt',
    title: 'Saudação de e-mail',
    body: 'Olá,\n\nEspero que esteja bem.\n\nCumprimentos,\nDaniel',
    updatedAt: 0,
  },
  {
    id: 'snippet-caption',
    title: 'Legenda de capa',
    body: 'Fotografia: {autor} · Licença: {licenca} · Fonte: {url}',
    updatedAt: 0,
  },
  {
    id: 'snippet-meeting',
    title: 'Notas de reunião',
    body: 'Data:\nParticipantes:\nDecisões:\nPróximos passos:',
    updatedAt: 0,
  },
];

export const LANGUAGE_OPTIONS = [
  { code: 'pt', label: 'Português' },
  { code: 'en', label: 'Inglês' },
  { code: 'es', label: 'Espanhol' },
  { code: 'fr', label: 'Francês' },
  { code: 'de', label: 'Alemão' },
  { code: 'it', label: 'Italiano' },
  { code: 'ja', label: 'Japonês' },
  { code: 'zh', label: 'Chinês' },
] as const;
