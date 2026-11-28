import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { generate, misconceptions, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 14 怎樣解題', () => {
  it.each([1, 2, 3] as Level[])('level %i: every generated problem accepts its own answer', (level) => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = seed * 7919;
      const p = generate(level, s);
      expect(p.key).toBe(`${UNIT_ID}:${level}:${s}`);
      expect(p.level).toBe(level);
      const fb = p.check(p.answer);
      if (fb.result !== 'correct') throw new Error(`seed ${s} answer "${p.answer}" → ${fb.result}`);
      const ans = Number(p.answer);
      expect(Number.isInteger(ans) && ans > 0).toBe(true);
      expect(p.hints.length).toBeGreaterThan(0);
      expect(p.hints.length).toBeLessThanOrEqual(3);
    }
  });

  it('is deterministic for the same seed', () => {
    expect(generate(2, 99).answer).toBe(generate(2, 99).answer);
    expect(generate(3, 1234).key).toBe(generate(3, 1234).key);
  });

  it('wrong answers are rejected and every returned tag is declared', () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        const a = Number(p.answer);
        for (const x of [a + 1, a - 1, a * 2, a + 2, Math.max(0, a - 2), a * 4, a * 6]) {
          if (x === a) continue;
          const fb = p.check(String(x));
          expect(fb.result).toBe('wrong');
          if (fb.misconception) expect(misconceptions[fb.misconception]).toBeTruthy();
        }
      }
    }
  });

  it('diagnoses classic mistakes', () => {
    const found = new Set<string>();
    for (let seed = 1; seed <= 600; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        // 掃過一段合理範圍的錯誤答案，收集被診斷出的迷思
        const a = Number(p.answer);
        for (let x = 0; x <= Math.max(200, a * 7); x++) {
          if (x === a) continue;
          const m = p.check(String(x)).misconception;
          if (m) found.add(m);
        }
      }
    }
    for (const tag of ['sum-diff-wrong', 'big-small-swapped', 'add-instead-of-multiply', 'assumed-all-wrong-swap', 'forgot-divide', 'age-diff-changes', 'fence-post', 'boat-water-swapped', 'multiply-instead-of-add', 'pattern-multiply', 'pattern-off-by-one']) {
      expect(found, tag).toContain(tag);
    }
  });
});
