import { useEffect, useMemo, useRef } from 'react';
import AITools from './components/AITools';
import ClipboardHistory from './components/ClipboardHistory';
import Home from './components/Home';
import HotkeyConflictDialog from './components/HotkeyConflictDialog';
import ImageSearch from './components/ImageSearch';
import Settings from './components/Settings';
import Snippets from './components/Snippets';
import { AppStateProvider, useAppState } from './context/AppState';
import { evaluateQuery } from './lib/calculator';
import { rankCommands } from './lib/commands';
import { copyText, hideWindow } from './lib/tauri';
import type { Tab } from './types';

const TABS: Array<{ id: Tab; label: string; hint: string }> = [
  { id: 'home', label: 'Início', hint: '1' },
  { id: 'images', label: 'Imagens', hint: '2' },
  { id: 'ai', label: 'IA', hint: '3' },
  { id: 'snippets', label: 'Snippets', hint: '4' },
  { id: 'clipboard', label: 'Clipboard', hint: '5' },
  { id: 'settings', label: 'Definições', hint: '6' },
];

function Shell() {
  const {
    ready,
    tab,
    setTab,
    query,
    setQuery,
    usage,
    rememberCommand,
    rememberClipboard,
    captureClipboard,
    setAiMode,
    hotkeyConflict,
    setHotkeyConflict,
    toast,
    showToast,
    theme,
    setTheme,
  } = useAppState();
  const inputRef = useRef<HTMLInputElement>(null);
  const commands = useMemo(() => rankCommands(query, usage), [query, usage]);
  const calc = evaluateQuery(query);

  useEffect(() => {
    inputRef.current?.focus();
    void captureClipboard();
    const onFocus = () => {
      void captureClipboard();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [captureClipboard]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (query) {
          setQuery('');
          return;
        }
        void hideWindow();
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        const index = TABS.findIndex((item) => item.id === tab);
        const next = event.shiftKey
          ? TABS[(index - 1 + TABS.length) % TABS.length]
          : TABS[(index + 1) % TABS.length];
        setTab(next.id);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
      if (!event.ctrlKey && !event.metaKey && !event.altKey && event.target === document.body) {
        const numeric = Number(event.key);
        if (numeric >= 1 && numeric <= 6) setTab(TABS[numeric - 1].id);
      }
      if (event.key === 'Enter' && tab === 'home') {
        event.preventDefault();
        if (calc) {
          void copyText(calc.value).then(() => rememberClipboard(calc.value));
          showToast('Resultado copiado');
          return;
        }
        const first = commands[0];
        if (first) {
          void rememberCommand(first.id);
          if (first.action === 'translate') setAiMode('translate');
          if (first.action === 'rewrite') setAiMode('rewrite');
          if (first.tab) setTab(first.tab);
        } else if (query.trim()) {
          setTab('images');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    tab,
    query,
    calc,
    commands,
    setTab,
    setQuery,
    rememberClipboard,
    rememberCommand,
    setAiMode,
    showToast,
  ]);

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-200">A abrir o Dex…</div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mb-3 flex items-center gap-3">
          <img src="/dex-icon.svg" alt="" className="h-8 w-8 rounded-xl" />
          <div className="relative flex-1">
            <input
              ref={inputRef}
              data-search-input="home"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Pesquisar comandos, calcular 12*8, converter 10 km to mi…"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-24 outline-none ring-dex-purple-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-white px-2 py-1 font-mono text-[11px] text-slate-400 dark:bg-slate-800">
              Ctrl K
            </kbd>
          </div>
          <button
            onClick={() => void setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700"
          >
            {theme === 'dark' ? 'Claro' : 'Escuro'}
          </button>
        </div>
        <nav className="flex gap-1 overflow-auto">
          {TABS.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3 py-1.5 text-sm ${
                tab === item.id
                  ? 'bg-dex-purple-600 text-white'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
              <span className="ml-2 font-mono text-[10px] opacity-70">{item.hint}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="min-h-0 flex-1 overflow-hidden">
        {tab === 'home' && <Home />}
        {tab === 'images' && <ImageSearch />}
        {tab === 'ai' && <AITools />}
        {tab === 'snippets' && <Snippets />}
        {tab === 'clipboard' && <ClipboardHistory />}
        {tab === 'settings' && <Settings />}
      </main>

      <footer className="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800">
        <span>Tab muda de vista · Enter executa · Esc limpa ou oculta · Setas nas imagens</span>
        <span className="font-mono">100% Open Source · MIT</span>
      </footer>

      {toast && (
        <div className="fixed bottom-12 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-white dark:text-slate-900">
          {toast}
        </div>
      )}

      {hotkeyConflict && (
        <HotkeyConflictDialog
          conflict={hotkeyConflict}
          onClose={() => setHotkeyConflict(null)}
          onChangeHotkey={() => setTab('settings')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <Shell />
    </AppStateProvider>
  );
}
