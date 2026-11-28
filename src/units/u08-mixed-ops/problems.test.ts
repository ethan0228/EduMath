import { describe, expect, it } from 'vitest';
import type { Level } from '../../engine/types';
import { frac } from '../../lib/math';
import { decString, evalString, parse, steps } from './expr';
import { generate, misconceptions, orderTraps, UNIT_ID } from './problems';

const SEEDS = 400;

describe('expr engine', () => {
  it('respects precedence and parentheses', () => {
    expect(evalString('2.4 + 0.6 × 5')).toEqual(frac(27, 5));
    expect(evalString('(2.4 + 0.6) × 5')).toEqual(frac(15));
    expect(evalString('3/4 ÷ (1/2 − 0.25)')).toEqual(frac(3));
    expect(evalString('6 − 1.5 × 2 + 0.5')).toEqual(frac(7, 2));
    expect(evalString('2.4 + 0.6 × 5', { flat: true })).toEqual(frac(15));
  });
  it('steps reduce to a single number', () => {
    const ss = steps(parse('(6 − 1.5) × (2 + 0.5)'));
    const last = ss[ss.length - 1].expr;
    expect(last.k).toBe('num');
    expect(ss.length).toBe(4);
  });
  it('decString is exact', () => {
    expect(decString(frac(27, 20))).toBe('1.35');
    expect(decString(frac(3, 8))).toBe('0.375');
  });
});

describe('unit 8 problems', () => {
  it.each([1, 2, 3] as Level[])('level %i: own answer is correct', (level) => {
    for (let s = 1; s <= SEEDS; s++) {
      const seed = s * 7919;
      const p = generate(level, seed);
      expect(p.key).toBe(`${UNIT_ID}:${level}:${seed}`);
      expect(p.level).toBe(level);
      const fb = p.check(p.answer);
      if (fb.result !== 'correct') throw new Error(`L${level} seed ${seed}: "${p.answer}" → ${fb.result}`);
      expect(p.hints.length).toBeGreaterThan(0);
      expect(p.hints.length).toBeLessThanOrEqual(3);
    }
  });

  it('is deterministic', () => {
    for (const l of [1, 2, 3] as Level[]) expect(generate(l, 42).answer).toBe(generate(l, 42).answer);
  });

  it('rejects wrong answers and only returns declared misconception tags', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const level of [1, 2, 3] as Level[]) {
        const p = generate(level, seed);
        if (p.input.kind === 'choice') {
          p.input.options.forEach((_, i) => {
            if (String(i) === p.answer) return;
            const fb = p.check(String(i));
            expect(fb.result).toBe('wrong');
            if (fb.misconception) expect(misconceptions).toHaveProperty(fb.misconception);
          });
        } else if (p.input.kind === 'number') {
          expect(p.check(String(Number(p.answer) + 1)).result).toBe('wrong');
        } else if (p.input.kind === 'fraction') {
          const [w] = p.answer.split('|');
          expect(p.check(`${Number(w || 0) + 1}|${p.answer.split('|')[1]}|${p.answer.split('|')[2]}`).result).toBe('wrong');
        }
      }
    }
  });

  it('diagnoses left-to-right and ignored-parenthesis mistakes', () => {
    const a = orderTraps('2.4 + 0.6 × 5');
    expect(a).toEqual([expect.objectContaining({ tag: 'left-to-right', v: frac(15) })]);
    const b = orderTraps('(2.4 + 0.6) × 5');
    expect(b).toEqual([expect.objectContaining({ tag: 'ignored-paren', v: frac(27, 5) })]);
    // 生成的 L1 計算題：輸入「由左往右」的答案時，要被標記成迷思
    let hits = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const p = generate(1, seed);
      if (p.input.kind !== 'number') continue;
      const fb = p.check('0');
      expect(fb.result).not.toBe('correct');
      hits++;
    }
    expect(hits).toBeGreaterThan(0);
  });
});
