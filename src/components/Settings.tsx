import { useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import { useTheme } from '../hooks/useTheme';

export default function Settings() {
  const { settings, updateSettings } = useSettings();
  const { theme, toggleTheme } = useTheme();
  const [isRecordingHotkey, setIsRecordingHotkey] = useState(false);
  const [newHotkey, setNewHotkey] = useState('');

  const handleHotkeyKeyDown = (e: React.KeyboardEvent) => {
    if (!isRecordingHotkey) return;
    
    e.preventDefault();
    const parts = [];
    if (e.ctrlKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    if (e.metaKey) parts.push('Super');
    
    if (e.key !== 'Control' && e.key !== 'Alt' && e.key !== 'Shift' && e.key !== 'Meta') {
      parts.push(e.key === ' ' ? 'Space' : e.key.toUpperCase());
      const hotkey = parts.join('+');
      setNewHotkey(hotkey);
    }
  };

  const handleSaveHotkey = async () => {
    if (newHotkey) {
      await updateSettings({ hotkey: newHotkey });
      setIsRecordingHotkey(false);
      setNewHotkey('');
    }
  };

  const toggleProvider = (provider: keyof typeof settings.enabledProviders) => {
    updateSettings({
      enabledProviders: {
        ...settings.enabledProviders,
        [provider]: !settings.enabledProviders[provider],
      },
    });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-8 text-gray-900 dark:text-gray-100">
        Configurações
      </h1>

      {/* Theme */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">
          Aparência
        </h2>
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div>
            <div className="font-medium text-gray-900 dark:text-gray-100">Tema</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {theme === 'dark' ? 'Escuro' : 'Claro'}
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="px-4 py-2 bg-dex-purple-600 text-white rounded hover:bg-dex-purple-700 transition-colors"
          >
            Alternar
          </button>
        </div>
      </section>

      {/* Hotkey */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">
          Atalho Global
        </h2>
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="mb-3">
            <div className="font-medium text-gray-900 dark:text-gray-100 mb-1">
              Atalho Atual
            </div>
            <div className="text-sm font-mono text-gray-600 dark:text-gray-400">
              {settings.hotkey}
            </div>
          </div>
          {isRecordingHotkey ? (
            <div>
              <input
                type="text"
                value={newHotkey || 'Pressione as teclas...'}
                onKeyDown={handleHotkeyKeyDown}
                autoFocus
                readOnly
                className="w-full px-3 py-2 mb-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSaveHotkey}
                  disabled={!newHotkey}
                  className="px-4 py-2 bg-dex-purple-600 text-white rounded hover:bg-dex-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Salvar
                </button>
                <button
                  onClick={() => {
                    setIsRecordingHotkey(false);
                    setNewHotkey('');
                  }}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsRecordingHotkey(true)}
              className="px-4 py-2 bg-dex-purple-600 text-white rounded hover:bg-dex-purple-700 transition-colors"
            >
              Alterar Atalho
            </button>
          )}
        </div>
      </section>

      {/* Image Search Providers */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">
          Fornecedores de Imagens
        </h2>
        
        <div className="space-y-4">
          {/* Openverse */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">Openverse</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Funciona sem chave (opcional para mais quotas)</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabledProviders.openverse}
                  onChange={() => toggleProvider('openverse')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-dex-purple-300 dark:peer-focus:ring-dex-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-dex-purple-600"></div>
              </label>
            </div>
            <input
              type="password"
              value={settings.openverseApiKey || ''}
              onChange={(e) => updateSettings({ openverseApiKey: e.target.value })}
              placeholder="Chave da API (opcional)"
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            <a
              href="https://api.openverse.org/register/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-dex-purple-600 dark:text-dex-purple-400 hover:underline mt-1 inline-block"
            >
              Obter chave (opcional) →
            </a>
          </div>

          {/* Wikimedia Commons */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">Wikimedia Commons</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Sem chave necessária · Pessoas, eventos, logos</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabledProviders.wikimedia}
                  onChange={() => toggleProvider('wikimedia')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-dex-purple-300 dark:peer-focus:ring-dex-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-dex-purple-600"></div>
              </label>
            </div>
          </div>

          {/* Pixabay */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">Pixabay</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Requer chave gratuita</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabledProviders.pixabay}
                  onChange={() => toggleProvider('pixabay')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-dex-purple-300 dark:peer-focus:ring-dex-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-dex-purple-600"></div>
              </label>
            </div>
            <input
              type="password"
              value={settings.pixabayApiKey || ''}
              onChange={(e) => updateSettings({ pixabayApiKey: e.target.value })}
              placeholder="Chave da API do Pixabay"
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            <a
              href="https://pixabay.com/api/docs/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-dex-purple-600 dark:text-dex-purple-400 hover:underline mt-1 inline-block"
            >
              Obter chave gratuita →
            </a>
          </div>

          {/* Pexels */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">Pexels</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Requer chave gratuita</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabledProviders.pexels}
                  onChange={() => toggleProvider('pexels')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-dex-purple-300 dark:peer-focus:ring-dex-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-dex-purple-600"></div>
              </label>
            </div>
            <input
              type="password"
              value={settings.pexelsApiKey || ''}
              onChange={(e) => updateSettings({ pexelsApiKey: e.target.value })}
              placeholder="Chave da API do Pexels"
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            <a
              href="https://www.pexels.com/api/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-dex-purple-600 dark:text-dex-purple-400 hover:underline mt-1 inline-block"
            >
              Obter chave gratuita →
            </a>
          </div>

          {/* Unsplash */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">Unsplash</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Requer chave gratuita</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabledProviders.unsplash}
                  onChange={() => toggleProvider('unsplash')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-dex-purple-300 dark:peer-focus:ring-dex-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-dex-purple-600"></div>
              </label>
            </div>
            <input
              type="password"
              value={settings.unsplashApiKey || ''}
              onChange={(e) => updateSettings({ unsplashApiKey: e.target.value })}
              placeholder="Chave de acesso do Unsplash"
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            <a
              href="https://unsplash.com/developers"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-dex-purple-600 dark:text-dex-purple-400 hover:underline mt-1 inline-block"
            >
              Obter chave gratuita →
            </a>
          </div>

          {/* Google Custom Search */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">Google Custom Search (API Oficial)</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Requer API Key + Search Engine ID</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabledProviders.google}
                  onChange={() => toggleProvider('google')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-dex-purple-300 dark:peer-focus:ring-dex-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-dex-purple-600"></div>
              </label>
            </div>
            <input
              type="password"
              value={settings.googleApiKey || ''}
              onChange={(e) => updateSettings({ googleApiKey: e.target.value })}
              placeholder="Chave da API do Google"
              className="w-full px-3 py-2 mb-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            <label className="block font-medium text-gray-900 dark:text-gray-100 mb-2 text-sm">
              Search Engine ID (CX)
            </label>
            <input
              type="text"
              value={settings.googleCx || ''}
              onChange={(e) => updateSettings({ googleCx: e.target.value })}
              placeholder="ID do motor de pesquisa personalizado"
              className="w-full px-3 py-2 mb-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded text-xs text-yellow-800 dark:text-yellow-200 mb-2">
              <strong>Importante:</strong> Google CSE ≠ Google Imagens. CSE é a API oficial, limitada a 100 buscas/dia gratuitas. Retorna imagens da web indexadas pelo seu motor personalizado. Para mais resultados e melhor qualidade, considere Serper ou SerpAPI abaixo.
            </div>
            <a
              href="https://developers.google.com/custom-search/v1/overview"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-dex-purple-600 dark:text-dex-purple-400 hover:underline mt-1 inline-block"
            >
              Configurar API oficial do Google →
            </a>
          </div>

          {/* Serper (preferred SERP provider) */}
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  Serper API
                  <span className="px-2 py-0.5 bg-green-600 text-white text-xs rounded-full">Recomendado</span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Google SERP real · Mais resultados · Melhor qualidade</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabledProviders.serper}
                  onChange={() => toggleProvider('serper')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-green-600"></div>
              </label>
            </div>
            <input
              type="password"
              value={settings.serperApiKey || ''}
              onChange={(e) => updateSettings({ serperApiKey: e.target.value })}
              placeholder="Chave da API do Serper"
              className="w-full px-3 py-2 mb-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            <div className="p-2 bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded text-xs text-green-800 dark:text-green-200 mb-2">
              <strong>Por que Serper?</strong> Acesso direto ao Google SERP (resultados reais do Google Imagens), não limitado por motor personalizado. Ideal para capas de notícias Forense com alta resolução.
            </div>
            <a
              href="https://serper.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-green-700 dark:text-green-400 hover:underline inline-block"
            >
              Obter chave no Serper.dev →
            </a>
          </div>

          {/* SerpAPI (alternative SERP provider) */}
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-gray-900 dark:text-gray-100">SerpAPI</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Alternativa ao Serper · Google SERP</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabledProviders.serpapi}
                  onChange={() => toggleProvider('serpapi')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-dex-purple-300 dark:peer-focus:ring-dex-purple-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-500 peer-checked:bg-dex-purple-600"></div>
              </label>
            </div>
            <input
              type="password"
              value={settings.serpapiApiKey || ''}
              onChange={(e) => updateSettings({ serpapiApiKey: e.target.value })}
              placeholder="Chave da API do SerpAPI"
              className="w-full px-3 py-2 mb-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            <a
              href="https://serpapi.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-dex-purple-600 dark:text-dex-purple-400 hover:underline inline-block"
            >
              Obter chave no SerpAPI.com →
            </a>
          </div>
        </div>
      </section>

      {/* API Keys - AI */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">
          API de IA (OpenAI-Compatible)
        </h2>
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <label className="block font-medium text-gray-900 dark:text-gray-100 mb-2">
              Base URL
            </label>
            <input
              type="text"
              value={settings.openaiBaseUrl || ''}
              onChange={(e) => updateSettings({ openaiBaseUrl: e.target.value })}
              placeholder="https://api.openai.com/v1"
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <label className="block font-medium text-gray-900 dark:text-gray-100 mb-2">
              API Key
            </label>
            <input
              type="password"
              value={settings.openaiApiKey || ''}
              onChange={(e) => updateSettings({ openaiApiKey: e.target.value })}
              placeholder="Chave da API"
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <label className="block font-medium text-gray-900 dark:text-gray-100 mb-2">
              Modelo
            </label>
            <input
              type="text"
              value={settings.openaiModel || ''}
              onChange={(e) => updateSettings({ openaiModel: e.target.value })}
              placeholder="gpt-4o-mini"
              className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Groq (gratuito):</strong> Base URL: https://api.groq.com/openai/v1<br />
              <strong>Gemini:</strong> Base URL: https://generativelanguage.googleapis.com/v1beta/openai/
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
