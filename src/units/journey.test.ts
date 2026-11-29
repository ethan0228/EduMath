import { describe, expect, it } from 'vitest';
import { ISLANDS, nextStage, prereqsOf, ROUTES, stageStatus } from './journey';
import { UNITS } from './registry';

const ids = UNITS.map((u) => u.id);

describe('journey map', () => {
  it('every unit sits on exactly one island', () => {
    const all = ISLANDS.flatMap((i) => i.units);
    expect([...all].sort()).toEqual([...ids].sort());
  });

  it('routes connect real units on different islands', () => {
    for (const [a, b] of ROUTES) {
      expect(ids).toContain(a);
      expect(ids).toContain(b);
      expect(ISLANDS.find((i) => i.units.includes(a))).not.toBe(ISLANDS.find((i) => i.units.includes(b)));
    }
  });

  it('prerequisites come earlier in the textbook and every stage is reachable', () => {
    const no = Object.fromEntries(UNITS.map((u) => [u.id, u.no]));
    for (const id of ids) for (const p of prereqsOf(id)) expect(no[p]).toBeLessThan(no[id]);

    // 依建議順序一路過關，最後全部過關
    const stars: Record<string, number> = {};
    const starsOf = (id: string) => stars[id] ?? 0;
    const order: string[] = [];
    for (let next = nextStage(starsOf); next; next = nextStage(starsOf)) {
      order.push(next);
      stars[next] = 1;
    }
    expect(order).toHaveLength(ids.length);
  });

  it('a fresh student starts at stage 1, with only the island starts open', () => {
    const none = () => 0;
    expect(nextStage(none)).toBe('prime');
    const open = ids.filter((id) => stageStatus(id, none) === 'open');
    expect(open.sort()).toEqual(['circle', 'prime']);
  });

  it('a stage stays locked until all its prerequisites are cleared', () => {
    const s = (cleared: string[]) => (id: string) => (cleared.includes(id) ? 1 : 0);
    expect(stageStatus('pie-chart', s(['circle']))).toBe('locked');
    expect(stageStatus('pie-chart', s(['circle', 'percent']))).toBe('open');
    expect(stageStatus('pie-chart', s(['pie-chart']))).toBe('cleared');
  });
});
