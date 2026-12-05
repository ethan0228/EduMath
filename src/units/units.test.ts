import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { Level } from '../engine/types';
import { getUnit, UNITS } from './registry';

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

describe('六年級課綱題庫', () => {
  const prompts = (unitId: string, level: Level) => {
    const module = getUnit(unitId)!.module!;
    return Array.from({ length: 100 }, (_, seed) =>
      renderToStaticMarkup(module.generate(level, (seed + 1) * 7919).prompt).replace(/<[^>]*>/g, ''),
    );
  };

  it('質數與合數分類限於 20 以內', () => {
    const classifications = prompts('prime', 1).filter((prompt) => prompt.includes('是質數還是合數'));
    expect(classifications.length).toBeGreaterThan(0);
    for (const question of classifications) {
      const value = Number(question.match(/\d+/)?.[0]);
      expect(value).toBeGreaterThanOrEqual(2);
      expect(value).toBeLessThan(20);
    }
  });

  it('用兩數公倍數與整除生活題替換原本的三數和餘數評量', () => {
    expect(prompts('gcd-lcm', 3).join(' ')).toContain('兩盞燈');
    expect(prompts('gcd-lcm', 3).join(' ')).not.toContain('三盞燈');
    expect(prompts('fraction-div', 3).join(' ')).toContain('正好剪完');
    const decimalPrompts = prompts('decimal-div', 3).join(' ');
    expect(decimalPrompts).toContain('正好裝完');
    expect(decimalPrompts).not.toMatch(/還剩下|餘數/);
  });

  it('短除法的選數符合 N-6-1 與 N-6-2', () => {
    const examples = [1, 2].flatMap((level) => prompts('gcd-lcm', level as Level))
      .map((prompt) => prompt.match(/(\d+) 和 (\d+) 的(?:最大公因數|最小公倍數)/))
      .filter((match) => match !== null);
    expect(examples.length).toBeGreaterThan(0);
    for (const [, a, b] of examples) {
      for (const operand of [a, b]) {
        let remaining = Number(operand);
        for (const factor of [2, 3, 5]) while (remaining % factor === 0) remaining /= factor;
        expect([1, 11, 13, 17, 19, 49, 77, 91]).toContain(remaining);
      }
    }
  });

  it('用求扇形弧長與生活應用取代原本的計分題', () => {
    const circle = prompts('circle', 2).join(' ');
    expect(circle).toContain('圓心角是 180°');
    expect(circle).not.toMatch(/半圓.{0,20}周長/);
    const mixed = prompts('mixed-ops', 3).join(' ');
    expect(mixed).toContain('色紙');
    expect(mixed).not.toContain('哪一個算式正確用了分配律');
  });

  it('混合時間的速度題從小時換成分鐘，求分速時先把公里換成公尺', () => {
    const speed = getUnit('speed')!.module!;
    const distance = speed.generate(2, 2);
    expect(renderToStaticMarkup(distance.solution)).toContain('90（分鐘）');
    expect(distance.check('72').result).toBe('correct');
    const perMinute = Array.from({ length: 100 }, (_, i) => speed.generate(3, i + 1))
      .find((problem) => renderToStaticMarkup(problem.prompt).includes('平均每分鐘走幾公尺'));
    expect(perMinute).toBeDefined();
    expect(perMinute?.hints.join(' ')).toContain('把公里換成公尺');
    expect(perMinute?.hints.join(' ')).not.toContain('換成小時');
  });

  it('速度換算只從較大的單位換到較小的單位', () => {
    const conversions = prompts('speed', 2).filter((prompt) => prompt.includes('等於'));
    expect(conversions.length).toBeGreaterThan(0);
    for (const question of conversions) {
      expect(question).toMatch(/^(時速 \d+ 公里，等於[分秒]速|時速 \d+ 公尺，等於秒速|分速 \d+ 公尺，等於秒速)多少公尺/);
    }
  });

  it.each([
    ['mixed-ops', 2, '果汁和水合起來'],
    ['mixed-ops', 3, '再估算'],
    ['percent', 3, '改以妹妹的張數為基準'],
    ['circle', 3, '扇形的弧長'],
    ['prism', 3, '兩個長方體積木'],
    ['pie-chart', 1, '天氣紀錄卡'],
  ] as const)('%s level %i includes %s', (unitId, level, phrase) => {
    expect(prompts(unitId, level).some((question) => question.includes(phrase))).toBe(true);
  });
});

it('所有單元教材不顯示已替換的專有名詞', () => {
  const replaced = /因數樹|韋恩圖|公差|假設法|植樹問題|線段比例尺|折數|小數點搬家|換算梯|算式積木|疊疊樂/;
  for (const { title, module } of UNITS) {
    if (!module) continue;
    expect(renderToStaticMarkup(createElement(module.Explore)), `${title} 探索`).not.toMatch(replaced);
    expect(renderToStaticMarkup(createElement(module.Lesson)), `${title} 重點`).not.toMatch(replaced);
    for (const label of Object.values(module.misconceptions)) expect(label, title).not.toMatch(replaced);
    for (const level of [1, 2, 3] as const) {
      for (let i = 1; i <= 24; i++) {
        const problem = module.generate(level, i * 7919);
        const { prompt, hints, solution, input } = problem;
        const choices = input.kind === 'choice' ? input.options : [];
        expect(renderToStaticMarkup([prompt, ...choices, ...hints, solution]), problem.key).not.toMatch(replaced);
      }
    }
  }
});
