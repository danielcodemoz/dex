import { describe, expect, it } from 'vitest';
import { bumpUsage, rankCommands } from './commands';

describe('commands', () => {
  it('ranks recently used commands first', () => {
    const usage = bumpUsage([], 'settings');
    const ranked = rankCommands('', usage);
    expect(ranked[0].id).toBe('settings');
  });

  it('filters by keyword', () => {
    const ranked = rankCommands('traduz', []);
    expect(ranked.map((item) => item.id)).toContain('translate');
  });
});
