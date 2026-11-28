import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { diagGcd, diagLcm, generate, shortDivision2, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 2 gcd-lcm', () => {
  it.each([1, 2, 3] as Level[])('level %i: every generated problem accepts its own answer', (level) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = seed * 7919;
      const p = generate(level, s);
      expect(p.key).toBe(`${UNIT_ID}:${level}:${s}`);
      expect(p.level).toBe(level);
      const fb = p.check(p.answer);
      if (fb.result !== 'correct') throw new Error(`seed ${s} answer "${p.answer}" → ${fb.result}`);
      expect(p.hints.length).toBeGreaterThan(0);
      expect(p.hints.length).toBeLessThanOrEqual(3);
    }
  });

  it('is deterministic for the same seed', () => {
    for (const level of [1, 2, 3] as Level[]) expect(generate(level, 99).answer).toBe(generate(level, 99).answer);
  });

  it('wrong answers are not accepted', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        if (p.input.kind === 'choice') {
          const wrong = p.input.options.findIndex((_, i) => String(i) !== p.answer);
          expect(p.check(String(wrong)).result).toBe('wrong');
        } else if (p.input.kind === 'number') {
          expect(p.check(String(Number(p.answer) + 1)).result).toBe('wrong');
        }
      }
    }
  });

  it('short division stops when quotients are coprime', () => {
    expect(shortDivision2(12, 18)).toEqual({ rows: [[2, 12, 18], [3, 6, 9]], last: [2, 3] });
    expect(shortDivision2(8, 15)).toEqual({ rows: [], last: [8, 15] });
  });

  it('diagnoses common misconceptions', () => {
    const l = diagLcm(12, 18);
    expect(l(216)?.misconception).toBe('lcm-is-product');
    expect(l(6)?.misconception).toBe('gcd-lcm-swap');
    expect(l(72)?.misconception).toBe('common-not-least');
    const g = diagGcd(12, 18);
    expect(g(36)?.misconception).toBe('gcd-lcm-swap');
    expect(g(3)?.misconception).toBe('common-not-greatest');
    expect(g(4)?.misconception).toBeUndefined();
  });
});
