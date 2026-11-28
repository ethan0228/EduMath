import { describe, expect, it } from 'vitest';
import { frac, fracDiv, gcd, isPrime, lcm, makeRng, primeFactors, round, toMixed } from '../lib/math';
import { initialAdaptive, nextAdaptive, starsFor } from './adaptive';
import { fractionAnswer, numberAnswer } from './builders';
import { parseFactors, parseFraction, parseNumber } from './parse';
import { parseProblemKey, problemKey } from './types';

describe('math', () => {
  it('gcd / lcm / prime', () => {
    expect(gcd(12, 18)).toBe(6);
    expect(lcm(4, 6)).toBe(12);
    expect([1, 2, 9, 17, 21].map(isPrime)).toEqual([false, true, false, true, false]);
    expect(primeFactors(60)).toEqual([2, 2, 3, 5]);
    expect(primeFactors(97)).toEqual([97]);
  });
  it('fractions', () => {
    expect(fracDiv(frac(3, 4), frac(2, 5))).toEqual({ n: 15, d: 8 });
    expect(toMixed(frac(15, 8))).toEqual({ whole: 1, n: 7, d: 8 });
    expect(round(3.14 * 49)).toBe(153.86);
  });
  it('seeded rng is reproducible', () => {
    const a = makeRng(42);
    const b = makeRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('parse', () => {
  it('numbers, including full-width digits', () => {
    expect(parseNumber(' 78.5 ')).toBe(78.5);
    expect(parseNumber('１２')).toBe(12);
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });
  it('fractions from the three-box input', () => {
    expect(parseFraction('1|7|8')?.value).toEqual({ n: 15, d: 8 });
    expect(parseFraction('|15|8')?.value).toEqual({ n: 15, d: 8 });
    expect(parseFraction('6||')?.value).toEqual({ n: 6, d: 1 });
    expect(parseFraction('|3|0')).toBeNull();
    expect(parseFraction('||')).toBeNull();
  });
  it('factor lists', () => {
    expect(parseFactors('2×2×3×5')).toEqual([2, 2, 3, 5]);
    expect(parseFactors('2 x 3 * 5')).toEqual([2, 3, 5]);
    expect(parseFactors('2×a')).toBeNull();
  });
});

describe('answer checking', () => {
  it('fraction: unsimplified is "almost", wrong is diagnosed', () => {
    const c = fractionAnswer(frac(15, 8), { diagnose: () => ({ misconception: 'x' }) });
    expect(c.check('1|7|8').result).toBe('correct');
    expect(c.check('|15|8').result).toBe('correct');
    expect(c.check('|30|16').result).toBe('almost');
    expect(c.check('1|14|16').result).toBe('almost');
    expect(c.check('|3|10')).toMatchObject({ result: 'wrong', misconception: 'x' });
    expect(c.check('||').result).toBe('invalid');
  });
  it('number with tolerance', () => {
    const c = numberAnswer(153.86, { tolerance: 0.01 });
    expect(c.check('153.86').result).toBe('correct');
    expect(c.check('153.9').result).toBe('wrong');
    expect(c.check('').result).toBe('invalid');
  });
});

describe('adaptive difficulty', () => {
  it('levels up after 3 first-try corrects', () => {
    let s = initialAdaptive(1);
    let ev = null;
    for (let i = 0; i < 3; i++) ({ state: s, event: ev } = nextAdaptive(s, { correct: true, firstTry: true }));
    expect(s.level).toBe(2);
    expect(ev).toBe('up');
  });
  it('levels down after 2 wrongs, never below 1', () => {
    let s = initialAdaptive(2);
    s = nextAdaptive(s, { correct: false, firstTry: false }).state;
    s = nextAdaptive(s, { correct: false, firstTry: false }).state;
    expect(s.level).toBe(1);
    s = nextAdaptive(s, { correct: false, firstTry: false }).state;
    s = nextAdaptive(s, { correct: false, firstTry: false }).state;
    expect(s.level).toBe(1);
  });
  it('stars', () => {
    expect([8, 7, 6, 5, 4, 3].map((x) => starsFor(x, 8))).toEqual([3, 2, 2, 1, 1, 0]);
  });
});

describe('problem keys', () => {
  it('round-trips', () => {
    expect(parseProblemKey(problemKey('fraction-div', 3, 12345))).toEqual({ unitId: 'fraction-div', level: 3, seed: 12345 });
  });
});
