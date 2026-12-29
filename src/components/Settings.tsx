import { useState, type KeyboardEvent } from 'react';
import { useAppState } from '../context/AppState';
import type { EnabledProviders } from '../types';

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-dex-purple-600' : 'bg-slate-300 dark:bg-slate-600'}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${checked ? 'left-5' : 'left-0.5'}`}
      />
    </button>
  );
}

export default function Settings() {
  const { settings, updateSettings, theme, setTheme } = useAppState();
  const [recording, setRecording] = useState(false);
  const [draftHotkey, setDraftHotkey] = useState('');

  const onHotkeyKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!recording) return;
    event.preventDefault();
    const parts: string[] = [];
    if (event.ctrlKey) parts.push('Ctrl');
    if (event.altKey) parts.push('Alt');
    if (event.shiftKey) parts.push('Shift');
    if (event.metaKey) parts.push('Super');
    if (!['Control', 'Alt', 'Shift', 'Meta'].includes(event.key)) {
      parts.push(event.key === ' ' ? 'Space' : event.key.length === 1 ? event.key.toUpperCase() : event.key);
      setDraftHotkey(parts.join('+'));
    }
  };

  const toggleProvider = (provider: keyof EnabledProviders) => {
    void updateSettings({
      enabledProviders: {
        ...settings.enabledProviders,
        [provider]: !settings.enabledProviders[provider],
      },
    });
  };

  return (
    <div className="mx-auto h-full max-w-3xl overflow-auto p-4 md:p-6">
      <h1 className="mb-6 text-2xl font-semibold">Definições</h1>

      <section className="mb-6 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-medium">Tema</div>
            <div className="text-sm text-slate-500">{theme === 'dark' ? 'Escuro' : 'Claro'}</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => void setTheme('light')}
              className={`rounded-lg px-3 py-1.5 text-sm ${theme === 'light' ? 'bg-dex-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}
            >
              Claro
            </button>
            <button
              onClick={() => void setTheme('dark')}
              className={`rounded-lg px-3 py-1.5 text-sm ${theme === 'dark' ? 'bg-dex-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}
            >
              Escuro
            </button>
          </div>
        </div>
      </section>

      <section className="mb-6 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
        <div className="mb-3 font-medium">Atalho global</div>
        <div className="mb-3 font-mono text-sm text-slate-500">{settings.hotkey}</div>
        {recording ? (
          <div>
            <input
              autoFocus
              readOnly
              value={draftHotkey || 'Prima a combinação…'}
              onKeyDown={onHotkeyKeyDown}
              className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
            />
            <div className="flex gap-2">
              <button
                disabled={!draftHotkey}
                onClick={() => {
                  void updateSettings({ hotkey: draftHotkey });
                  setRecording(false);
                  setDraftHotkey('');
                }}
                className="rounded-lg bg-dex-purple-600 px-3 py-2 text-sm text-white disabled:opacity-50"
              >
                Guardar
              </button>
              <button
                onClick={() => {
                  setRecording(false);
                  setDraftHotkey('');
                }}
                className="rounded-lg px-3 py-2 text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setRecording(true)}
            className="rounded-lg bg-dex-purple-600 px-3 py-2 text-sm text-white"
          >
            Alterar atalho
          </button>
        )}
      </section>

      <section className="mb-6 space-y-3">
        <h2 className="font-semibold">Bancos de imagens (APIs oficiais)</h2>
        {(
          [
            ['openverse', 'Openverse', 'Sem chave · CC e domínio público', settings.openverseApiKey, 'openverseApiKey'],
            ['wikimedia', 'Wikimedia Commons', 'Sem chave · pessoas, eventos, mapas', undefined, undefined],
            ['pixabay', 'Pixabay', 'Chave gratuita', settings.pixabayApiKey, 'pixabayApiKey'],
            ['pexels', 'Pexels', 'Chave gratuita', settings.pexelsApiKey, 'pexelsApiKey'],
            ['unsplash', 'Unsplash', 'Chave gratuita', settings.unsplashApiKey, 'unsplashApiKey'],
          ] as const
        ).map(([id, title, help, value, field]) => (
          <div key={id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <div className="font-medium">{title}</div>
                <div className="text-xs text-slate-500">{help}</div>
              </div>
              <Toggle checked={settings.enabledProviders[id]} onChange={() => toggleProvider(id)} />
            </div>
            {field && (
              <input
                type="password"
                value={value || ''}
                onChange={(event) => void updateSettings({ [field]: event.target.value })}
                placeholder="Chave local (nunca sai deste computador)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            )}
          </div>
        ))}

        <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="font-medium">Google Programmable Search</div>
              <div className="text-xs text-slate-500">API oficial JSON · sem scraping de HTML</div>
            </div>
            <Toggle
              checked={settings.enabledProviders.google}
              onChange={() => toggleProvider('google')}
            />
          </div>
          <input
            type="password"
            value={settings.googleApiKey || ''}
            onChange={(event) => void updateSettings({ googleApiKey: event.target.value })}
            placeholder="API Key"
            className="mb-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            value={settings.googleCx || ''}
            onChange={(event) => void updateSettings({ googleCx: event.target.value })}
            placeholder="Search Engine ID (CX)"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </section>

      <section className="mb-8 space-y-3">
        <h2 className="font-semibold">IA</h2>
        <p className="text-sm text-slate-500">
          Sem chave, o Dex usa tradução MyMemory e reescrita Pollinations. As chaves personalizadas ficam só nas
          definições locais.
        </p>
        <input
          value={settings.openaiBaseUrl || ''}
          onChange={(event) => void updateSettings({ openaiBaseUrl: event.target.value })}
          placeholder="Base URL (Groq, Gemini, OpenAI…)"
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="password"
          value={settings.openaiApiKey || ''}
          onChange={(event) => void updateSettings({ openaiApiKey: event.target.value })}
          placeholder="API Key"
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          value={settings.openaiModel || ''}
          onChange={(event) => void updateSettings({ openaiModel: event.target.value })}
          placeholder="Modelo"
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </section>
    </div>
  );
}
