import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { generate, misconceptions, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 12 prism problems', () => {
  it.each([1, 2, 3] as Level[])('level %i: every problem accepts its own answer', (level) => {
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
    for (const level of [1, 2, 3] as Level[]) {
      expect(generate(level, 99).answer).toBe(generate(level, 99).answer);
    }
  });

  it('rejects wrong answers and only returns declared misconception tags', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        expect(p.input.kind).toBe('number');
        const fb = p.check(String(Number(p.answer) + 1));
        expect(fb.result).toBe('wrong');
        if (fb.misconception) expect(misconceptions[fb.misconception]).toBeDefined();
      }
    }
  });

  it('diagnoses common mistakes', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        const text = JSON.stringify(p.prompt, (_k, v) => (typeof v === 'object' && v && '$$typeof' in v ? v.props : v));
        // 從題目文字抓出數字，組出典型錯誤答案
        const nums = (text.match(/\d+(\.\d+)?/g) ?? []).map(Number);
        if (text.includes('三角柱') && nums.length >= 3) {
          const [b, th, h] = nums;
          const fb = p.check(String(b * th * h));
          if (fb.misconception) seen.add(fb.misconception);
        }
        if (text.includes('表面積') && text.includes('圓柱')) {
          const r = text.includes('半徑') ? nums[0] : nums[0] / 2;
          const h = nums[1];
          const fb = p.check(String(r * r * 3.14 + 2 * r * 3.14 * h));
          if (fb.misconception) seen.add(fb.misconception);
        }
        if (text.includes('體積') && text.includes('直徑') && !text.includes('表面積')) {
          const d = nums[0];
          const h = nums[1];
          const fb = p.check(String(d * d * 3.14 * h));
          if (fb.misconception) seen.add(fb.misconception);
        }
      }
    }
    expect(seen).toContain('triangle-no-half');
    expect(seen).toContain('one-base-only');
    expect(seen).toContain('diameter-as-radius');
  });
});
