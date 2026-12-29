import { useState } from 'react';
import { useAppState } from '../context/AppState';
import { aiProviderLabel, rewriteText, translateText } from '../lib/ai';
import { LANGUAGE_OPTIONS } from '../lib/defaults';
import { copyText } from '../lib/tauri';
import type { RewriteStyle } from '../types';

export default function AITools() {
  const { settings, aiMode, setAiMode, showToast, rememberClipboard } = useAppState();
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [rewriteStyle, setRewriteStyle] = useState<RewriteStyle>('professional');

  const run = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result =
        aiMode === 'translate'
          ? await translateText(inputText, targetLanguage, settings)
          : await rewriteText(inputText, rewriteStyle, settings);
      setOutputText(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar texto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex h-full max-w-5xl flex-col p-4 md:p-5">
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setAiMode('translate')}
          className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold ${
            aiMode === 'translate' ? 'bg-dex-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
          }`}
        >
          Traduzir
        </button>
        <button
          onClick={() => setAiMode('rewrite')}
          className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold ${
            aiMode === 'rewrite' ? 'bg-dex-purple-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
          }`}
        >
          Reescrever
        </button>
      </div>

      <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">{aiProviderLabel(settings)}</p>

      {aiMode === 'translate' ? (
        <label className="mb-4 block text-sm">
          <span className="mb-2 block font-medium">Idioma de destino</span>
          <select
            value={targetLanguage}
            onChange={(event) => setTargetLanguage(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          >
            {LANGUAGE_OPTIONS.map((language) => (
              <option key={language.code} value={language.code}>
                {language.label}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
          {(['formal', 'casual', 'professional', 'creative'] as RewriteStyle[]).map((style) => (
            <button
              key={style}
              onClick={() => setRewriteStyle(style)}
              className={`rounded-xl px-3 py-2 text-sm ${
                rewriteStyle === style ? 'bg-dex-cyan-500 text-slate-950' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              {style === 'formal' && 'Formal'}
              {style === 'casual' && 'Casual'}
              {style === 'professional' && 'Profissional'}
              {style === 'creative' && 'Criativo'}
            </button>
          ))}
        </div>
      )}

      <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-2">
        <textarea
          data-search-input="ai"
          value={inputText}
          onChange={(event) => setInputText(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') void run();
          }}
          placeholder="Cole o texto aqui…"
          className="min-h-[220px] rounded-2xl border border-slate-200 bg-white p-3 outline-none focus:ring-2 focus:ring-dex-purple-500 dark:border-slate-700 dark:bg-slate-900"
        />
        <textarea
          value={outputText}
          readOnly
          placeholder="O resultado aparece aqui…"
          className="min-h-[220px] rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {error && <p className="mt-3 text-sm text-rose-600 dark:text-rose-300">{error}</p>}

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => void run()}
          disabled={loading || !inputText.trim()}
          className="flex-1 rounded-xl bg-dex-purple-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'A processar…' : aiMode === 'translate' ? 'Traduzir' : 'Reescrever'}
        </button>
        {outputText && (
          <button
            onClick={async () => {
              await copyText(outputText);
              await rememberClipboard(outputText);
              showToast('Resultado copiado');
            }}
            className="rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold dark:bg-slate-700"
          >
            Copiar
          </button>
        )}
      </div>
    </div>
  );
}
