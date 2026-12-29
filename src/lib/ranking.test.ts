import { describe, expect, it } from 'vitest';
import { dedupeResults, filterByProvider, rankResults } from './ranking';
import type { ImageResult } from '../types';

const sample = (overrides: Partial<ImageResult>): ImageResult => ({
  id: '1',
  url: 'https://example.com/a.jpg',
  thumbnail: 'https://example.com/a.jpg',
  width: 800,
  height: 600,
  source: 'openverse',
  license: 'CC BY',
  attribution: 'Example',
  ...overrides,
});

describe('ranking', () => {
  it('dedupes by URL without query string', () => {
    const results = dedupeResults([
      sample({ id: 'a', url: 'https://cdn.example/x.jpg?w=1' }),
      sample({ id: 'b', url: 'https://cdn.example/x.jpg?w=2' }),
    ]);
    expect(results).toHaveLength(1);
  });

  it('prefers higher resolution licensed images', () => {
    const ranked = rankResults([
      sample({ id: 'low', width: 400, height: 300, license: '' }),
      sample({ id: 'high', width: 1600, height: 900 }),
    ]);
    expect(ranked[0].id).toBe('high');
  });

  it('filters commons sources', () => {
    const filtered = filterByProvider(
      [sample({ source: 'openverse' }), sample({ id: '2', source: 'pexels' })],
      'commons',
    );
    expect(filtered).toHaveLength(1);
    expect(filtered[0].source).toBe('openverse');
  });
});
