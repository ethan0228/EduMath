import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { discountName, generate, misconceptions, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 10 基準量與比較量', () => {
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
      if (p.input.kind === 'number') expect(Number.isFinite(Number(p.answer))).toBe(true);
    }
  });

  it('is deterministic for the same seed', () => {
    for (const lv of [1, 2, 3] as Level[]) expect(generate(lv, 99).answer).toBe(generate(lv, 99).answer);
  });

  it('wrong answers are rejected and every returned tag is declared', () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        if (p.input.kind === 'choice') {
          for (let i = 0; i < p.input.options.length; i++) {
            if (String(i) === p.answer) continue;
            const fb = p.check(String(i));
            expect(fb.result).toBe('wrong');
            if (fb.misconception) expect(misconceptions).toHaveProperty(fb.misconception);
          }
        } else {
          const fb = p.check(String(Number(p.answer) + 1));
          expect(fb.result).toBe('wrong');
          if (fb.misconception) expect(misconceptions).toHaveProperty(fb.misconception);
        }
      }
    }
  });

  it('discount names', () => {
    expect([90, 80, 75, 85, 50].map(discountName)).toEqual(['九折', '八折', '七五折', '八五折', '對折']);
  });

  it('diagnoses discount-as-off on sale price problems', () => {
    let found = 0;
    for (let seed = 1; seed <= 400 && found < 5; seed++) {
      const p = generate(2, seed);
      if (p.hints[0] !== '售價 = 原價 × 售價占原價的百分率') continue;
      const price = Number(String(p.hints[2]).split(' × ')[0]);
      const sale = Number(p.answer);
      if (price - sale === sale) continue; // 打對折：便宜的錢剛好等於售價
      expect(p.check(String(price - sale)).misconception).toBe('discount-as-off');
      found++;
    }
    expect(found).toBeGreaterThan(0);
  });

  it('diagnoses base-compare-swapped when finding the original price', () => {
    let found = 0;
    for (let seed = 1; seed <= 400 && found < 5; seed++) {
      const p = generate(3, seed);
      if (p.hints[0] !== '原價 × 售價占原價的百分率 = 售價') continue;
      const sale = Number(String(p.hints[1]).split(' = ')[1]);
      const price = Number(p.answer);
      const pct = (sale / price) * 100;
      expect(p.check(String(Math.round(sale * pct) / 100)).misconception).toBe('base-compare-swapped');
      found++;
    }
    expect(found).toBeGreaterThan(0);
  });
});
