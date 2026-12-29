import { invokeSafe, isTauri } from './tauri';

export interface HttpJsonOptions {
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: unknown;
}

export async function requestJson<T>(url: string, options: HttpJsonOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const headers = options.headers ?? {};

  if (isTauri()) {
    return invokeSafe<T>('http_json', {
      url,
      method,
      headers,
      body: options.body ?? null,
    });
  }

  const response = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Resposta inválida (${response.status})`);
    }
  }

  if (!response.ok) {
    const detail =
      typeof data === 'object' && data && 'error' in data
        ? JSON.stringify((data as { error: unknown }).error)
        : text.slice(0, 180);
    throw new Error(`HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
  }

  if (typeof data === 'string' && /free limit reached|quota/i.test(data)) {
    throw new Error(data.slice(0, 180));
  }

  return data as T;
}

export async function requestBytes(url: string): Promise<Uint8Array> {
  if (isTauri()) {
    const bytes = await invokeSafe<number[]>('http_bytes', { url });
    return new Uint8Array(bytes);
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Falha ao descarregar ficheiro (${response.status})`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

export function bytesToBlob(bytes: Uint8Array, type = 'application/octet-stream'): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type });
}
