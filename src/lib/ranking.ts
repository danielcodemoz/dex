import type { ImageResult, ProviderFilter } from '../types';

export function dedupeResults(results: ImageResult[]): ImageResult[] {
  const seen = new Set<string>();
  return results.filter((result) => {
    const key = result.url.split('?')[0];
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function rankResults(results: ImageResult[]): ImageResult[] {
  return results
    .map((result) => {
      let score = 0;
      if (result.width >= 1200) score += 50;
      else if (result.width >= 800) score += 30;
      else if (result.width >= 600) score += 10;

      if (result.source === 'wikimedia' || result.source === 'openverse') score += 24;
      else if (result.source === 'google') score += 18;
      else score += 16;

      if (result.license) score += 8;
      if (result.photographer) score += 4;

      if (result.width > 0 && result.height > 0) {
        const ratio = result.width / result.height;
        if (ratio >= 1.2 && ratio <= 1.9) score += 8;
      }

      return { ...result, score };
    })
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
}

export function filterByProvider(results: ImageResult[], filter: ProviderFilter): ImageResult[] {
  if (filter === 'all') return results;
  if (filter === 'stock') {
    return results.filter((result) => ['pexels', 'unsplash', 'pixabay'].includes(result.source));
  }
  if (filter === 'commons') {
    return results.filter((result) => ['openverse', 'wikimedia'].includes(result.source));
  }
  return results.filter((result) => result.source === 'google');
}

export function fileExtensionFromUrl(url: string): string {
  const clean = url.split('?')[0] ?? url;
  const ext = clean.split('.').pop()?.toLowerCase() ?? 'jpg';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) return ext === 'jpeg' ? 'jpg' : ext;
  return 'jpg';
}
