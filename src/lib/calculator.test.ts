import { describe, expect, it } from 'vitest';
import { evaluateMath, evaluateQuery, looksLikeMath, tryConvert } from './calculator';

describe('calculator', () => {
  it('evaluates arithmetic with precedence', () => {
    expect(evaluateMath('2+3*4')).toBe(14);
    expect(evaluateMath('(2+3)*4')).toBe(20);
    expect(evaluateMath('2^3^2')).toBe(512);
  });

  it('rejects division by zero', () => {
    expect(() => evaluateMath('8/0')).toThrow(/zero/);
  });

  it('detects math queries', () => {
    expect(looksLikeMath('12*8')).toBe(true);
    expect(looksLikeMath('lisbon')).toBe(false);
  });

  it('converts units', () => {
    const result = tryConvert('10 km to mi');
    expect(result?.kind).toBe('convert');
    expect(result?.value.startsWith('6.21')).toBe(true);
  });

  it('returns a copyable query result', () => {
    expect(evaluateQuery('12*8')?.value).toBe('96');
  });
});
