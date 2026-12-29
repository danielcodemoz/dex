import { describe, expect, it } from 'vitest';
import { buildAttribution, formatOpenverseLicense, stripHtml } from './licenses';

describe('licenses', () => {
  it('strips Wikimedia HTML from artist fields', () => {
    expect(stripHtml('<a href="https://example.com">Ana Silva</a>')).toBe('Ana Silva');
  });

  it('formats Openverse license codes', () => {
    expect(formatOpenverseLicense('by-sa', '4.0')).toBe('CC BY-SA 4.0');
  });

  it('builds a visible attribution line', () => {
    expect(
      buildAttribution({
        title: 'Ponte',
        photographer: 'Ana',
        license: 'CC BY 4.0',
        source: 'Openverse',
        sourceUrl: 'https://example.com',
      }),
    ).toContain('CC BY 4.0');
  });
});
