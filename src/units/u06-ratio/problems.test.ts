import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { generate, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 6 比與比值', () => {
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
      if (p.input.kind === 'choice') expect(p.input.options.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('is deterministic for the same seed', () => {
    expect(generate(2, 99).answer).toBe(generate(2, 99).answer);
  });

  it('wrong answers are not accepted', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        if (p.input.kind === 'choice') {
          for (let i = 0; i < p.input.options.length; i++) {
            if (String(i) !== p.answer) expect(p.check(String(i)).result).toBe('wrong');
          }
        } else if (p.input.kind === 'number') {
          expect(p.check(String(Number(p.answer) + 1)).result).toBe('wrong');
        } else if (p.input.kind === 'fraction') {
          expect(p.check('|1|9999').result).toBe('wrong');
        }
      }
    }
  });
});
