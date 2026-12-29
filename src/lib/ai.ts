import { requestJson } from './http';
import type { RewriteStyle, Settings } from '../types';

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  pt: 'Portuguese (Portugal)',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  ja: 'Japanese',
  zh: 'Chinese',
};

const STYLE_PROMPTS: Record<RewriteStyle, string> = {
  formal: 'Rewrite this text in a formal tone. Return only the rewritten text.',
  casual: 'Rewrite this text in a casual, friendly tone. Return only the rewritten text.',
  professional: 'Rewrite this text in a clear, professional tone. Return only the rewritten text.',
  creative: 'Rewrite this text in a creative, engaging way. Return only the rewritten text.',
};

interface ChatResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

function hasCustomAI(settings: Settings): boolean {
  return Boolean(settings.openaiBaseUrl && settings.openaiApiKey && settings.openaiModel);
}

function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

async function chatComplete(settings: Settings, system: string, user: string): Promise<string> {
  if (hasCustomAI(settings)) {
    const data = await requestJson<ChatResponse>(joinUrl(settings.openaiBaseUrl!, 'chat/completions'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.openaiApiKey}`,
      },
      body: {
        model: settings.openaiModel,
        temperature: 0.4,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      },
    });
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new Error(data.error?.message || 'A API de IA não devolveu texto.');
    }
    return content;
  }

  const data = await requestJson<ChatResponse>('https://text.pollinations.ai/openai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: {
      model: 'openai-fast',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    },
  });
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error(data.error?.message || 'O serviço gratuito de IA não devolveu texto.');
  }
  return content;
}

async function translateWithMyMemory(text: string, targetLanguage: string): Promise<string> {
  const pair = `autodetect|${targetLanguage}`;
  const data = await requestJson<{
    responseStatus?: number;
    responseData?: { translatedText?: string };
    responseDetails?: string;
  }>(
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(pair)}`,
  );
  const translated = data.responseData?.translatedText?.trim();
  const warning = `${translated ?? ''} ${data.responseDetails ?? ''}`.toUpperCase();
  if (
    !translated ||
    warning.includes('MYMEMORY WARNING') ||
    warning.includes('USED ALL AVAILABLE FREE TRANSLATIONS') ||
    (data.responseStatus && data.responseStatus !== 200)
  ) {
    throw new Error('A quota gratuita do MyMemory esgotou-se por hoje.');
  }
  return translated;
}

export function aiProviderLabel(settings: Settings): string {
  if (hasCustomAI(settings)) {
    return `API personalizada · ${settings.openaiModel}`;
  }
  return 'IA gratuita por defeito (MyMemory + Pollinations)';
}

export async function translateText(
  text: string,
  targetLanguage: string,
  settings: Settings,
): Promise<string> {
  if (hasCustomAI(settings)) {
    const language = LANGUAGE_NAMES[targetLanguage] ?? targetLanguage;
    return chatComplete(
      settings,
      `You are a professional translator. Translate the user text to ${language}. Return only the translation.`,
      text,
    );
  }

  try {
    return await translateWithMyMemory(text, targetLanguage);
  } catch {
    const language = LANGUAGE_NAMES[targetLanguage] ?? targetLanguage;
    try {
      return await chatComplete(
        settings,
        `You are a professional translator. Translate the user text to ${language}. Return only the translation.`,
        text,
      );
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'erro desconhecido';
      throw new Error(
        `A tradução gratuita está temporariamente indisponível (${detail}). Adicione uma chave Groq, Gemini ou OpenAI nas Definições.`,
      );
    }
  }
}

export async function rewriteText(
  text: string,
  style: RewriteStyle,
  settings: Settings,
): Promise<string> {
  return chatComplete(settings, STYLE_PROMPTS[style], text);
}
