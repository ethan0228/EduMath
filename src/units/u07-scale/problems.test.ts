import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { generate, misconceptions, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 7 放大圖、縮小圖與比例尺', () => {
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
    for (let seed = 1; seed <= 200; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        let fb;
        if (p.input.kind === 'choice') {
          const wrong = p.input.options.findIndex((_, i) => String(i) !== p.answer);
          fb = p.check(String(wrong));
        } else {
          fb = p.check(String(Number(p.answer) + 1));
        }
        expect(fb.result).toBe('wrong');
        if (fb.misconception) expect(misconceptions).toHaveProperty(fb.misconception);
      }
    }
  });

  it('diagnoses typical mistakes', () => {
    const tags = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        if (p.input.kind !== 'number') continue;
        const a = Number(p.answer);
        for (const x of [a * 2, a * 3, a * 4, a * 9, a * 10, a * 100, a / 10, a / 100]) {
          const m = p.check(String(x)).misconception;
          if (m) tags.add(m);
        }
      }
    }
    for (const t of ['angle-scaled', 'area-linear', 'unit-conversion']) expect(tags).toContain(t);
  });
});
