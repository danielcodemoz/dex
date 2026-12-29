import type { CommandUsage, Tab } from '../types';

export interface DexCommand {
  id: string;
  title: string;
  subtitle: string;
  keywords: string[];
  tab?: Tab;
  action: 'tab' | 'images' | 'translate' | 'rewrite' | 'copy-calc';
}

export const COMMANDS: DexCommand[] = [
  {
    id: 'images',
    title: 'Pesquisar imagens',
    subtitle: 'Pesquisa federada legal com licença e atribuição',
    keywords: ['imagens', 'images', 'fotos', 'capa', 'openverse'],
    tab: 'images',
    action: 'images',
  },
  {
    id: 'translate',
    title: 'Traduzir texto',
    subtitle: 'IA gratuita por defeito, ou a sua chave',
    keywords: ['traduzir', 'translate', 'ia', 'idioma'],
    tab: 'ai',
    action: 'translate',
  },
  {
    id: 'rewrite',
    title: 'Reescrever texto',
    subtitle: 'Tom formal, casual, profissional ou criativo',
    keywords: ['reescrever', 'rewrite', 'tom', 'estilo'],
    tab: 'ai',
    action: 'rewrite',
  },
  {
    id: 'snippets',
    title: 'Snippets',
    subtitle: 'Modelos rápidos para copiar',
    keywords: ['snippets', 'modelos', 'texto'],
    tab: 'snippets',
    action: 'tab',
  },
  {
    id: 'clipboard',
    title: 'Histórico do clipboard',
    subtitle: 'Últimos textos copiados nesta sessão',
    keywords: ['clipboard', 'copiar', 'histórico'],
    tab: 'clipboard',
    action: 'tab',
  },
  {
    id: 'settings',
    title: 'Definições',
    subtitle: 'Atalho, tema, APIs e chaves locais',
    keywords: ['definições', 'settings', 'tema', 'atalho'],
    tab: 'settings',
    action: 'tab',
  },
];

export function rankCommands(query: string, usage: CommandUsage[]): DexCommand[] {
  const needle = query.trim().toLowerCase();
  const usageMap = new Map(usage.map((item) => [item.id, item]));

  const scored = COMMANDS.map((command) => {
    const haystack = [command.title, command.subtitle, ...command.keywords].join(' ').toLowerCase();
    const matches = !needle || haystack.includes(needle) || command.keywords.some((word) => word.startsWith(needle));
    const stats = usageMap.get(command.id);
    const recency = stats ? Math.max(0, 20 - (Date.now() - stats.lastUsed) / 86_400_000) : 0;
    const score = (stats?.count ?? 0) * 4 + recency;
    return { command, matches, score };
  })
    .filter((item) => item.matches)
    .sort((a, b) => b.score - a.score || a.command.title.localeCompare(b.command.title, 'pt'));

  return scored.map((item) => item.command);
}

export function bumpUsage(usage: CommandUsage[], id: string): CommandUsage[] {
  const existing = usage.find((item) => item.id === id);
  const next = existing
    ? usage.map((item) =>
        item.id === id ? { ...item, count: item.count + 1, lastUsed: Date.now() } : item,
      )
    : [...usage, { id, count: 1, lastUsed: Date.now() }];
  return next.sort((a, b) => b.lastUsed - a.lastUsed).slice(0, 30);
}
