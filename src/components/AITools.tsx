import { useState } from 'react';
import { useSettings } from '../hooks/useSettings';

type AIMode = 'translate' | 'rewrite';
type RewriteStyle = 'formal' | 'casual' | 'professional' | 'creative';

export default function AITools() {
  const { settings } = useSettings();
  const [mode, setMode] = useState<AIMode>('translate');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [rewriteStyle, setRewriteStyle] = useState<RewriteStyle>('professional');

  const hasApiConfig = Boolean(
    settings.openaiBaseUrl && 
    settings.openaiApiKey && 
    settings.openaiModel
  );

  const handleTranslate = async () => {
    if (!inputText.trim() || !hasApiConfig) return;

    setLoading(true);
    try {
      const response = await fetch(`${settings.openaiBaseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: settings.openaiModel,
          messages: [
            {
              role: 'system',
              content: `You are a professional translator. Translate the following text to ${getLanguageName(targetLanguage)}. Only return the translation, nothing else.`
            },
            {
              role: 'user',
              content: inputText
            }
          ],
          temperature: 0.3,
        }),
      });

      const data = await response.json();
      setOutputText(data.choices[0].message.content);
    } catch (err) {
      console.error('Translation error:', err);
      setOutputText('Erro ao traduzir texto');
    } finally {
      setLoading(false);
    }
  };

  const handleRewrite = async () => {
    if (!inputText.trim() || !hasApiConfig) return;

    setLoading(true);
    try {
      const stylePrompts = {
        formal: 'Rewrite this text in a formal, professional tone suitable for business communication.',
        casual: 'Rewrite this text in a casual, friendly, conversational tone.',
        professional: 'Rewrite this text in a clear, professional, and polished tone.',
        creative: 'Rewrite this text in a creative, engaging, and compelling way.',
      };

      const response = await fetch(`${settings.openaiBaseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: settings.openaiModel,
          messages: [
            {
              role: 'system',
              content: stylePrompts[rewriteStyle]
            },
            {
              role: 'user',
              content: inputText
            }
          ],
          temperature: 0.7,
        }),
      });

      const data = await response.json();
      setOutputText(data.choices[0].message.content);
    } catch (err) {
      console.error('Rewrite error:', err);
      setOutputText('Erro ao reescrever texto');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = () => {
    if (mode === 'translate') {
      handleTranslate();
    } else {
      handleRewrite();
    }
  };

  const getLanguageName = (code: string) => {
    const languages: Record<string, string> = {
      en: 'English',
      pt: 'Portuguese (Portugal)',
      es: 'Spanish',
      fr: 'French',
      de: 'German',
      it: 'Italian',
      ja: 'Japanese',
      ko: 'Korean',
      zh: 'Chinese',
    };
    return languages[code] || code;
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Mode Toggle */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setMode('translate')}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
            mode === 'translate'
              ? 'bg-dex-purple-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Traduzir
        </button>
        <button
          onClick={() => setMode('rewrite')}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
            mode === 'rewrite'
              ? 'bg-dex-purple-600 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Reescrever
        </button>
      </div>

      {!hasApiConfig && (
        <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            Configure a API de IA nas Configurações para usar estas ferramentas.
          </p>
        </div>
      )}

      {/* Options */}
      {mode === 'translate' ? (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Idioma de destino
          </label>
          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100"
          >
            <option value="en">Inglês</option>
            <option value="pt">Português (Portugal)</option>
            <option value="es">Espanhol</option>
            <option value="fr">Francês</option>
            <option value="de">Alemão</option>
            <option value="it">Italiano</option>
            <option value="ja">Japonês</option>
            <option value="ko">Coreano</option>
            <option value="zh">Chinês</option>
          </select>
        </div>
      ) : (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Estilo de escrita
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['formal', 'casual', 'professional', 'creative'] as RewriteStyle[]).map((style) => (
              <button
                key={style}
                onClick={() => setRewriteStyle(style)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  rewriteStyle === style
                    ? 'bg-dex-purple-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {style === 'formal' && 'Formal'}
                {style === 'casual' && 'Casual'}
                {style === 'professional' && 'Profissional'}
                {style === 'creative' && 'Criativo'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input/Output */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Texto de entrada
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Digite ou cole o texto aqui..."
            rows={12}
            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-dex-purple-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Resultado
          </label>
          <textarea
            value={outputText}
            readOnly
            placeholder="O resultado aparecerá aqui..."
            rows={12}
            className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400"
          />
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={handleProcess}
          disabled={loading || !hasApiConfig || !inputText.trim()}
          className="flex-1 px-6 py-3 bg-dex-purple-600 text-white rounded-lg hover:bg-dex-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {loading ? 'Processando...' : mode === 'translate' ? 'Traduzir' : 'Reescrever'}
        </button>
        {outputText && (
          <button
            onClick={() => navigator.clipboard.writeText(outputText)}
            className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
          >
            Copiar
          </button>
        )}
      </div>
    </div>
  );
}
