import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { makeRng } from '../../lib/math';
import { averageSpeedProblem, compareProblem, generate, misconceptions, mixedTimeProblem, ROUND_TRIPS, UNIT_ID } from './problems';

const SEEDS = 400;

describe('unit 9 速度', () => {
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
      if (p.input.kind === 'choice') expect(p.input.options.length).toBe(3);
    }
  });

  it('is deterministic for the same seed', () => {
    for (const level of [1, 2, 3] as Level[]) expect(generate(level, 99).answer).toBe(generate(level, 99).answer);
  });

  it('wrong answers are rejected and tags are declared', () => {
    for (let seed = 1; seed <= 200; seed++) {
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

  it('diagnoses 1 小時 30 分 → 1.3 小時', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const p = mixedTimeProblem(makeRng(seed), 2, seed);
      const ans = Number(p.answer);
      // 找出產生這個答案的 (v, h, m)，算出「把分當成小數」的錯誤答案
      const wrongs: number[] = [];
      for (let k = 3; k <= 8; k++)
        for (let h = 1; h <= 3; h++)
          for (const m of [15, 20, 30, 40, 45]) {
            const v = 12 * k;
            if (Math.abs(v * (h + m / 60) - ans) < 1e-9) wrongs.push(Math.round(v * (h + m / 100) * 100) / 100);
          }
      expect(wrongs.some((w) => p.check(String(w)).misconception === 'hour-minute-decimal')).toBe(true);
    }
  });

  it('diagnoses averaging the two speeds', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const p = averageSpeedProblem(makeRng(seed), 3, seed);
      const ans = Number(p.answer);
      const candidates = ROUND_TRIPS.filter(([a, b]) => Math.abs((2 * a * b) / (a + b) - ans) < 1e-9).map(([a, b]) => (a + b) / 2);
      expect(candidates.some((w) => p.check(String(w)).misconception === 'average-of-speeds')).toBe(true);
    }
  });

  it('diagnoses comparing raw numbers across units', () => {
    let found = false;
    for (let s = 1; s <= 50 && !found; s++) {
      const p = compareProblem(makeRng(s), 3, s);
      if (p.input.kind !== 'choice') continue;
      for (let i = 0; i < p.input.options.length; i++) {
        if (p.check(String(i)).misconception === 'compare-raw-number') found = true;
      }
    }
    expect(found).toBe(true);
  });
});
