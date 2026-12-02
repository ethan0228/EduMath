// 闖關地圖：把 14 個單元依「核心概念」分成 4 座島，島內依學習順序串成一條路，
// 跨島的航線表示「學這關之前，最好先會另一座島上的那關」。
import { UNITS } from './registry';

export interface Island {
  id: string;
  name: string;
  concept: string; // 對應課綱主題
  units: string[]; // 依學習順序
}

export const ISLANDS: Island[] = [
  {
    id: 'number',
    name: '數與計算島',
    concept: '因數倍數・分數小數的除法・四則混合',
    units: ['prime', 'gcd-lcm', 'fraction-div', 'decimal-div', 'mixed-ops'],
  },
  {
    id: 'relation',
    name: '比與關係島',
    concept: '比・速度・百分率・數量關係',
    units: ['ratio', 'speed', 'percent', 'proportion'],
  },
  {
    id: 'shape',
    name: '圖形與空間島',
    concept: '圓・比例尺・柱體',
    units: ['circle', 'scale', 'prism'],
  },
  {
    id: 'quest',
    name: '資料與解題島',
    concept: '圓形圖・可能性・解題策略',
    units: ['pie-chart', 'problem-solving'],
  },
];

/** 跨島航線：[先學, 後學] */
export const ROUTES: [string, string][] = [
  ['fraction-div', 'ratio'], // 比值就是分數的除法
  ['ratio', 'scale'], // 比例尺是一種比
  ['circle', 'pie-chart'], // 圓心角
  ['percent', 'pie-chart'], // 百分率
  ['mixed-ops', 'problem-solving'],
];

export type StageStatus = 'cleared' | 'open' | 'locked';

export function islandOf(unitId: string): Island | undefined {
  return ISLANDS.find((i) => i.units.includes(unitId));
}

export function prereqsOf(unitId: string): string[] {
  const island = islandOf(unitId);
  const out: string[] = [];
  if (island) {
    const idx = island.units.indexOf(unitId);
    if (idx > 0) out.push(island.units[idx - 1]);
  }
  for (const [from, to] of ROUTES) if (to === unitId) out.push(from);
  return out;
}

/** 這一關通往哪些關 */
export function nextsOf(unitId: string): string[] {
  return UNITS.map((u) => u.id).filter((id) => prereqsOf(id).includes(unitId));
}

/** 拿到至少 1 顆星（挑戰答對一半以上）就算過關 */
export function stageStatus(unitId: string, starsOf: (id: string) => number): StageStatus {
  if (starsOf(unitId) >= 1) return 'cleared';
  return prereqsOf(unitId).every((p) => starsOf(p) >= 1) ? 'open' : 'locked';
}

/** 建議的下一關：依課本順序，第一個可以挑戰、還沒過關的關卡；全部過關回傳 null */
export function nextStage(starsOf: (id: string) => number): string | null {
  const u = [...UNITS].sort((a, b) => a.no - b.no).find((x) => stageStatus(x.id, starsOf) === 'open');
  return u?.id ?? null;
}
