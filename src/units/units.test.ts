import { describe, expect, it } from 'vitest';
import type { Level } from '../engine/types';
import { UNITS } from './registry';

const SEEDS = 400;

// 每個單元、每個難度都隨機產生大量題目，確認：
// 1. 不會當掉或無窮迴圈  2. 同一個 seed 產生同一題  3. 正確答案一定被判為「答對」
describe.each(UNITS.filter((u) => u.module))('unit $no $title', (unit) => {
  const mod = unit.module!;
  it.each([1, 2, 3] as Level[])('level %i: every generated problem accepts its own answer', (level) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const p = mod.generate(level, seed * 7919);
      expect(p.key).toBe(`${unit.id}:${level}:${seed * 7919}`);
      expect(p.level).toBe(level);
      const fb = p.check(p.answer);
      if (fb.result !== 'correct') throw new Error(`seed ${seed * 7919} answer "${p.answer}" → ${fb.result}`);
      expect(p.hints.length).toBeGreaterThan(0);
    }
  });

  it('is deterministic for the same seed', () => {
    expect(mod.generate(2, 99).answer).toBe(mod.generate(2, 99).answer);
  });

  it('wrong answers are not accepted', () => {
    for (let seed = 1; seed <= 100; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = mod.generate(level, seed);
        if (p.input.kind === 'choice') {
          const wrong = p.input.options.findIndex((_, i) => String(i) !== p.answer);
          expect(p.check(String(wrong)).result).toBe('wrong');
        } else if (p.input.kind === 'number') {
          expect(p.check(String(Number(p.answer) + 1)).result).toBe('wrong');
        }
      }
    }
  });
});
