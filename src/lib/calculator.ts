import type { CalcResult } from '../types';

const UNIT_ALIASES: Record<string, { group: string; toBase: (n: number) => number; fromBase: (n: number) => number }> = {
  mm: { group: 'length', toBase: (n) => n / 1000, fromBase: (n) => n * 1000 },
  cm: { group: 'length', toBase: (n) => n / 100, fromBase: (n) => n * 100 },
  m: { group: 'length', toBase: (n) => n, fromBase: (n) => n },
  km: { group: 'length', toBase: (n) => n * 1000, fromBase: (n) => n / 1000 },
  in: { group: 'length', toBase: (n) => n * 0.0254, fromBase: (n) => n / 0.0254 },
  ft: { group: 'length', toBase: (n) => n * 0.3048, fromBase: (n) => n / 0.3048 },
  yd: { group: 'length', toBase: (n) => n * 0.9144, fromBase: (n) => n / 0.9144 },
  mi: { group: 'length', toBase: (n) => n * 1609.344, fromBase: (n) => n / 1609.344 },
  mg: { group: 'mass', toBase: (n) => n / 1_000_000, fromBase: (n) => n * 1_000_000 },
  g: { group: 'mass', toBase: (n) => n / 1000, fromBase: (n) => n * 1000 },
  kg: { group: 'mass', toBase: (n) => n, fromBase: (n) => n },
  lb: { group: 'mass', toBase: (n) => n * 0.45359237, fromBase: (n) => n / 0.45359237 },
  oz: { group: 'mass', toBase: (n) => n * 0.028349523125, fromBase: (n) => n / 0.028349523125 },
  c: { group: 'temp', toBase: (n) => n, fromBase: (n) => n },
  f: { group: 'temp', toBase: (n) => ((n - 32) * 5) / 9, fromBase: (n) => (n * 9) / 5 + 32 },
  k: { group: 'temp', toBase: (n) => n - 273.15, fromBase: (n) => n + 273.15 },
  ml: { group: 'volume', toBase: (n) => n / 1000, fromBase: (n) => n * 1000 },
  l: { group: 'volume', toBase: (n) => n, fromBase: (n) => n },
  gal: { group: 'volume', toBase: (n) => n * 3.785411784, fromBase: (n) => n / 3.785411784 },
};

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    throw new Error('Resultado inválido');
  }
  const rounded = Math.abs(value) >= 1e-9 ? Number(value.toPrecision(12)) : 0;
  return String(rounded);
}

class Parser {
  private readonly input: string;
  private index = 0;

  constructor(input: string) {
    this.input = input;
  }

  parse(): number {
    const value = this.parseExpression();
    this.skip();
    if (this.index < this.input.length) {
      throw new Error('Expressão incompleta');
    }
    return value;
  }

  private parseExpression(): number {
    let value = this.parseTerm();
    while (true) {
      this.skip();
      if (this.match('+')) value += this.parseTerm();
      else if (this.match('-')) value -= this.parseTerm();
      else break;
    }
    return value;
  }

  private parseTerm(): number {
    let value = this.parsePower();
    while (true) {
      this.skip();
      if (this.match('*')) value *= this.parsePower();
      else if (this.match('/')) {
        const divisor = this.parsePower();
        if (divisor === 0) throw new Error('Divisão por zero');
        value /= divisor;
      } else if (this.match('%')) {
        const divisor = this.parsePower();
        if (divisor === 0) throw new Error('Divisão por zero');
        value %= divisor;
      } else break;
    }
    return value;
  }

  private parsePower(): number {
    const value = this.parseUnary();
    this.skip();
    if (this.match('^')) {
      return value ** this.parsePower();
    }
    return value;
  }

  private parseUnary(): number {
    this.skip();
    if (this.match('+')) return this.parseUnary();
    if (this.match('-')) return -this.parseUnary();
    return this.parsePrimary();
  }

  private parsePrimary(): number {
    this.skip();
    if (this.match('(')) {
      const value = this.parseExpression();
      this.skip();
      if (!this.match(')')) throw new Error('Falta fechar parênteses');
      return value;
    }

    const start = this.index;
    if (this.input[this.index] === '.' || this.isDigit(this.input[this.index])) {
      this.index += 1;
      while (this.isDigit(this.input[this.index]) || this.input[this.index] === '.') {
        this.index += 1;
      }
      const raw = this.input.slice(start, this.index);
      const value = Number(raw);
      if (!Number.isFinite(value)) throw new Error('Número inválido');
      return value;
    }

    throw new Error('Expressão inválida');
  }

  private skip(): void {
    while (this.input[this.index] === ' ') this.index += 1;
  }

  private match(char: string): boolean {
    if (this.input[this.index] === char) {
      this.index += 1;
      return true;
    }
    return false;
  }

  private isDigit(char: string | undefined): boolean {
    return Boolean(char && char >= '0' && char <= '9');
  }
}

export function evaluateMath(expression: string): number {
  const normalized = expression.replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/');
  return new Parser(normalized).parse();
}

function normalizeUnit(unit: string): string {
  return unit.trim().toLowerCase().replace('º', '').replace('°', '');
}

export function tryConvert(query: string): CalcResult | null {
  const match = query
    .trim()
    .match(/^(-?\d+(?:[.,]\d+)?)\s*([a-zA-Z°º]+)\s+(?:to|em|para|->)\s+([a-zA-Z°º]+)$/i);
  if (!match) return null;

  const amount = Number(match[1].replace(',', '.'));
  const from = UNIT_ALIASES[normalizeUnit(match[2])];
  const to = UNIT_ALIASES[normalizeUnit(match[3])];
  if (!from || !to || from.group !== to.group) return null;

  const converted = to.fromBase(from.toBase(amount));
  return {
    expression: query.trim(),
    value: `${formatNumber(converted)} ${normalizeUnit(match[3])}`,
    kind: 'convert',
  };
}

export function looksLikeMath(query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return false;
  if (tryConvert(trimmed)) return true;
  if (!/^[\d\s+\-*/%^().,×÷]+$/.test(trimmed)) return false;
  return /[+\-*/%^×÷]/.test(trimmed) || /^\(.*\)$/.test(trimmed);
}

export function evaluateQuery(query: string): CalcResult | null {
  const converted = tryConvert(query);
  if (converted) return converted;
  if (!looksLikeMath(query)) return null;
  try {
    const value = evaluateMath(query);
    return {
      expression: query.trim(),
      value: formatNumber(value),
      kind: 'math',
    };
  } catch {
    return null;
  }
}
