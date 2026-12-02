import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { makeRng } from '../../lib/math';
import { toPercents } from './pie';
import { generate, makeData, misconceptions, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 13 圓形圖', () => {
  it.each([1, 2, 3] as Level[])('level %i: every generated problem accepts its own answer', (level) => {
    for (let i = 1; i <= SEEDS; i++) {
      const seed = i * 7919;
      const p = generate(level, seed);
      expect(p.key).toBe(`${UNIT_ID}:${level}:${seed}`);
      expect(p.level).toBe(level);
      const fb = p.check(p.answer);
      if (fb.result !== 'correct') throw new Error(`seed ${seed} answer "${p.answer}" → ${fb.result}`);
      expect(p.hints.length).toBeGreaterThan(0);
      expect(p.hints.length).toBeLessThanOrEqual(3);
    }
  });

  it('is deterministic for the same seed', () => {
    for (const level of [1, 2, 3] as Level[]) expect(generate(level, 99).answer).toBe(generate(level, 99).answer);
  });

  it('wrong answers are rejected and misconception tags are known', () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        if (p.input.kind === 'choice') {
          p.input.options.forEach((_, i) => {
            if (String(i) === p.answer) return;
            const fb = p.check(String(i));
            expect(fb.result).toBe('wrong');
            if (fb.misconception) expect(misconceptions).toHaveProperty(fb.misconception);
          });
        } else {
          const fb = p.check(String(Number(p.answer) + 1));
          expect(fb.result).toBe('wrong');
          if (fb.misconception) expect(misconceptions).toHaveProperty(fb.misconception);
        }
      }
    }
  });

  it('datasets: integer percentages summing to 100, counts summing to total', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const d = makeData(makeRng(seed), { k: 1 + (seed % 5), totals: [20, 25, 50, 100] });
      expect(d.pcts.reduce((a, b) => a + b, 0)).toBe(100);
      expect(d.counts.reduce((a, b) => a + b, 0)).toBe(d.total);
      d.pcts.forEach((p) => expect(Number.isInteger(p)).toBe(true));
    }
  });

  it('toPercents rounds so the total is 100', () => {
    expect(toPercents([8, 6, 4, 2])).toEqual({ pcts: [40, 30, 20, 10], exact: true });
    const r = toPercents([1, 1, 1]);
    expect(r.exact).toBe(false);
    expect(r.pcts.reduce((a, b) => a + b, 0)).toBe(100);
  });

  it('keeps five visible categories when random data cannot be used', () => {
    const result = makeData(() => 0, { k: 5, totals: [100] });
    expect(result.total).toBe(100);
    expect(result.pcts).toEqual([35, 25, 20, 15, 5]);
    expect(result.counts).toEqual(result.pcts);
  });

  it('diagnoses typical mistakes', () => {
    const tags = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        if (p.input.kind !== 'number') continue;
        const a = Number(p.answer);
        for (let x = 0; x <= 400; x++) {
          if (x === a) continue;
          const m = p.check(String(x)).misconception;
          if (m) tags.add(m);
        }
      }
    }
    for (const t of ['percent-as-count', 'forgot-whole-100', 'angle-percent-confused', 'wrong-total', 'forgot-divide-100']) expect(tags).toContain(t);
  });
});
