import { choice, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { fmt, makeRng, pick, randInt, round, shuffle, type Rng } from '../../lib/math';

export const UNIT_ID = 'speed';

export const misconceptions: Record<string, string> = {
  'wrong-operation': '速度、距離、時間的關係用錯運算（該除卻乘，或該乘卻除）',
  'convert-wrong-direction': '單位換算方向弄反（該 ×60 卻 ÷60，或相反）',
  'missed-step': '單位換算少做一步（例如時速換秒速只除了一次 60）',
  'unit-km': '公尺和公里沒有換算（忘了 ÷1000 或 ×1000）',
  'hour-minute-decimal': '把「1 小時 30 分」當成 1.3 小時',
  'ignored-minutes': '計算時漏掉了「分」的部分',
  'compare-raw-number': '比較速度時沒有換成相同單位，直接比數字大小',
  'average-of-speeds': '平均速度直接把兩個速度相加除以 2',
};

type Trap = [value: number, misconception: string, message: string];

/** 數字答案 + 依常見錯誤值診斷 */
function answer(value: number, unit: string, traps: Trap[], tolerance = 0) {
  return numberAnswer(round(value, 4), {
    unit,
    tolerance,
    diagnose: (x) => {
      const t = traps.find(([v]) => Math.abs(x - round(v, 4)) <= tolerance + 0.011 && Math.abs(round(v, 4) - round(value, 4)) > 1e-9);
      return t ? { misconception: t[1], message: t[2] } : undefined;
    },
  });
}

/** 「2 小時 15 分」的文字 */
export function hm(h: number, m: number): string {
  if (h === 0) return `${m} 分鐘`;
  if (m === 0) return `${h} 小時`;
  return `${h} 小時 ${m} 分`;
}

interface Mover {
  who: string;
  dist: string; // 距離單位
  time: string; // 時間單位
  speedName: string; // 時速／分速
  vRange: [number, number, number]; // min, max, step
}

const MOVERS: Mover[] = [
  { who: '汽車', dist: '公里', time: '小時', speedName: '時速', vRange: [40, 90, 5] },
  { who: '火車', dist: '公里', time: '小時', speedName: '時速', vRange: [60, 150, 10] },
  { who: '小美騎腳踏車', dist: '公尺', time: '分鐘', speedName: '分速', vRange: [150, 300, 10] },
  { who: '阿明走路', dist: '公尺', time: '分鐘', speedName: '分速', vRange: [50, 90, 5] },
];

function randStep(rng: Rng, [min, max, step]: [number, number, number]): number {
  return min + step * randInt(rng, 0, Math.floor((max - min) / step));
}

// ---------------- L1：求速度、距離、時間 ----------------

export function basicProblem(rng: Rng, level: Level, seed: number): Problem {
  const m = pick(rng, MOVERS);
  const v = randStep(rng, m.vRange);
  const t = randInt(rng, 2, 6);
  const d = v * t;
  const speedUnit = `${m.dist}/${m.time === '小時' ? '時' : '分'}`;
  const ask = pick(rng, ['speed', 'distance', 'time'] as const);
  const key = problemKey(UNIT_ID, level, seed);

  if (ask === 'speed') {
    return {
      key,
      level,
      prompt: (
        <p>
          {m.who} {t} {m.time}走了 {d} {m.dist}，平均每{m.time === '小時' ? '小時' : '分鐘'}走幾{m.dist}？（{m.speedName}是多少？）
        </p>
      ),
      ...answer(v, speedUnit, [[d * t, 'wrong-operation', '求速度要用「距離 ÷ 時間」，不是相乘喔！']]),
      hints: ['速度 = 距離 ÷ 時間', `${d} ÷ ${t} = ？`],
      solution: (
        <p>
          速度 = 距離 ÷ 時間 = {d} ÷ {t} = <b>{v}</b>（{speedUnit}）
        </p>
      ),
    };
  }
  if (ask === 'distance') {
    return {
      key,
      level,
      prompt: (
        <p>
          {m.who}的{m.speedName}是 {v} {m.dist}，走了 {t} {m.time}，一共走了幾{m.dist}？
        </p>
      ),
      ...answer(d, m.dist, [
        [v / t, 'wrong-operation', '求距離要用「速度 × 時間」，不是相除喔！'],
        [v + t, 'wrong-operation', '求距離要用「速度 × 時間」，不是相加喔！'],
      ]),
      hints: ['距離 = 速度 × 時間', `${v} × ${t} = ？`],
      solution: (
        <p>
          距離 = 速度 × 時間 = {v} × {t} = <b>{d}</b>（{m.dist}）
        </p>
      ),
    };
  }
  return {
    key,
    level,
    prompt: (
      <p>
        {m.who}的{m.speedName}是 {v} {m.dist}，要走 {d} {m.dist}，需要幾{m.time}？
      </p>
    ),
    ...answer(t, m.time, [[d * v, 'wrong-operation', '求時間要用「距離 ÷ 速度」，不是相乘喔！']]),
    hints: ['時間 = 距離 ÷ 速度', `${d} ÷ ${v} = ？`],
    solution: (
      <p>
        時間 = 距離 ÷ 速度 = {d} ÷ {v} = <b>{t}</b>（{m.time}）
      </p>
    ),
  };
}

// ---------------- L2：單位換算、混合時間單位 ----------------

export function conversionProblem(rng: Rng, level: Level, seed: number): Problem {
  const kind = pick(rng, ['kmh-to-ms', 'mmin-to-kmh', 'ms-to-mmin', 'kmh-to-mmin'] as const);
  const key = problemKey(UNIT_ID, level, seed);

  if (kind === 'kmh-to-ms') {
    const X = 18 * randInt(rng, 1, 6); // 18、36…108 → 秒速 5、10…30
    const ans = (X * 1000) / 3600;
    return {
      key,
      level,
      prompt: <p>時速 {X} 公里，等於秒速多少公尺？</p>,
      ...answer(ans, '公尺/秒', [
        [(X * 1000) / 60, 'missed-step', `這是「分速」！一分鐘有 60 秒，還要再 ÷ 60 才是秒速。`],
        [X * 3.6, 'convert-wrong-direction', '換成較小的時間單位，數字要變小：要 ÷ 3600，不是 ×。'],
        [X / 3600, 'unit-km', '公里要先換成公尺（× 1000）喔！'],
      ]),
      hints: ['先把公里換成公尺：× 1000', '1 小時 = 60 分 = 3600 秒', `${X} × 1000 ÷ 60 ÷ 60`],
      solution: (
        <p>
          {X} 公里 = {X * 1000} 公尺；{X * 1000} ÷ 60 = {fmt((X * 1000) / 60)}（分速）；÷ 60 = <b>{fmt(ans)}</b>（秒速，公尺）
        </p>
      ),
    };
  }
  if (kind === 'mmin-to-kmh') {
    const Y = 50 * randInt(rng, 1, 10); // 分速 50…500 公尺 → 時速 3…30 公里
    const ans = (Y * 60) / 1000;
    return {
      key,
      level,
      prompt: <p>分速 {Y} 公尺，等於時速多少公里？</p>,
      ...answer(ans, '公里/時', [
        [Y * 60, 'unit-km', `這是「時速 ${Y * 60} 公尺」。公尺要換成公里，還要 ÷ 1000。`],
        [Y / 60 / 1000, 'convert-wrong-direction', '1 小時有 60 分鐘，一小時走的路比一分鐘多，要 × 60。'],
        [Y / 60, 'convert-wrong-direction', '1 小時有 60 分鐘，一小時走的路比一分鐘多，要 × 60。'],
      ]),
      hints: ['1 小時 = 60 分鐘，所以 1 小時走的距離 = 分速 × 60', '1 公里 = 1000 公尺', `${Y} × 60 ÷ 1000`],
      solution: (
        <p>
          {Y} × 60 = {Y * 60}（公尺/時）；{Y * 60} ÷ 1000 = <b>{fmt(ans)}</b>（公里/時）
        </p>
      ),
    };
  }
  if (kind === 'ms-to-mmin') {
    const Z = randInt(rng, 2, 25);
    const ans = Z * 60;
    return {
      key,
      level,
      prompt: <p>秒速 {Z} 公尺，等於分速多少公尺？</p>,
      ...answer(ans, '公尺/分', [
        [Z / 60, 'convert-wrong-direction', '1 分鐘有 60 秒，一分鐘走的路比一秒多，要 × 60。'],
        [Z * 3600, 'missed-step', '這是時速了！分速只要 × 60 一次。'],
      ]),
      hints: ['1 分鐘 = 60 秒', `${Z} × 60 = ？`],
      solution: (
        <p>
          {Z} × 60 = <b>{ans}</b>（公尺/分）
        </p>
      ),
    };
  }
  // 時速公里 → 分速公尺
  const X = 6 * randInt(rng, 1, 15); // 6…90 → 分速 100…1500
  const ans = (X * 1000) / 60;
  return {
    key,
    level,
    prompt: <p>時速 {X} 公里，等於分速多少公尺？</p>,
    ...answer(ans, '公尺/分', [
      [X / 60, 'unit-km', '這是分速幾「公里」，還要 × 1000 換成公尺。'],
      [X * 60 * 1000, 'convert-wrong-direction', '換成較小的時間單位，數字要變小：要 ÷ 60。'],
      [(X * 1000) / 3600, 'missed-step', '這是秒速了！分速只要 ÷ 60 一次。'],
    ]),
    hints: ['先把公里換成公尺：× 1000', '1 小時 = 60 分鐘，所以要 ÷ 60', `${X} × 1000 ÷ 60`],
    solution: (
      <p>
        {X} × 1000 = {X * 1000}（公尺/時）；{X * 1000} ÷ 60 = <b>{fmt(ans)}</b>（公尺/分）
      </p>
    ),
  };
}

export function mixedTimeProblem(rng: Rng, level: Level, seed: number): Problem {
  const v = 12 * randInt(rng, 3, 8); // 36…96，乘以 15、20、30、40、45 分一定是整數
  const h = randInt(rng, 1, 3);
  const m = pick(rng, [15, 20, 30, 40, 45]);
  const d = v * h + (v * m) / 60;
  const wrongDecimal = v * (h + m / 100);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一輛汽車的時速是 {v} 公里，開了 {hm(h, m)}，一共開了幾公里？
      </p>
    ),
    ...answer(
      d,
      '公里',
      [
        [wrongDecimal, 'hour-minute-decimal', `${h} 小時 ${m} 分不是 ${h}.${m} 小時！${m} 分 = ${m}/60 小時。`],
        [v * h, 'ignored-minutes', `別忘了還有 ${m} 分鐘喔！`],
      ],
      0.01,
    ),
    hints: [
      `${m} 分 = ${m}/60 小時，不是 0.${m} 小時。`,
      `可以分開算：${h} 小時走 ${v} × ${h}，${m} 分走 ${v} × ${m}/60。`,
      `${v * h} + ${(v * m) / 60} = ？`,
    ],
    solution: (
      <p>
        {hm(h, m)} = {fmt(h + m / 60)} 小時（{m} 分 = {m}/60 小時）
        <br />
        {v} × {h} + {v} × {m}/60 = {v * h} + {(v * m) / 60} = <b>{fmt(d)}</b>（公里）
      </p>
    ),
  };
}

// ---------------- L3：比較速度、平均速度、求速度 ----------------

export function compareProblem(rng: Rng, level: Level, seed: number): Problem {
  // 全部換成「公尺/分」比較；每個人用不同單位表示
  let a = 0;
  let b = 0;
  let c = 0;
  let ok = false;
  for (let i = 0; i < 50 && !ok; i++) {
    a = 50 * randInt(rng, 3, 8); // 用時速公里表示：a × 60 / 1000 = 3…24
    b = 60 * randInt(rng, 3, 6); // 用秒速公尺表示：b / 60 = 3…6
    c = 10 * randInt(rng, 15, 40); // 用分速公尺表示
    const vals = [a, b, c];
    const max = Math.max(...vals);
    ok = new Set(vals).size === 3 && vals.filter((x) => x === max).length === 1;
  }
  if (!ok) [a, b, c] = [300, 240, 280];

  const animals = shuffle(rng, ['小狗', '小兔', '小貓', '小鹿', '小馬']).slice(0, 3);
  const items = [
    { who: animals[0], v: a, text: `時速 ${(a * 60) / 1000} 公里`, raw: (a * 60) / 1000 },
    { who: animals[1], v: b, text: `秒速 ${b / 60} 公尺`, raw: b / 60 },
    { who: animals[2], v: c, text: `分速 ${c} 公尺`, raw: c },
  ];
  const fastest = items.reduce((x, y) => (y.v > x.v ? y : x));
  const rawMax = items.reduce((x, y) => (y.raw > x.raw ? y : x));

  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <div>
        <p>三隻動物賽跑，誰跑得最快？</p>
        <ul className="mt-2 space-y-1 text-xl">
          {items.map((it) => (
            <li key={it.who}>
              🐾 {it.who}：{it.text}
            </li>
          ))}
        </ul>
      </div>
    ),
    ...choice(
      rng,
      items.map((it) => ({
        label: it.who,
        correct: it === fastest,
        misconception: it !== fastest && it === rawMax ? 'compare-raw-number' : undefined,
        message:
          it === fastest
            ? undefined
            : `${it.who}換成分速是 ${it.v} 公尺，${fastest.who}是 ${fastest.v} 公尺。${it === rawMax ? '單位不同時，不能直接比數字大小！' : ''}`,
      })),
    ),
    hints: ['單位不一樣，不能直接比數字！', '把三個速度都換成「分速幾公尺」再比較。', '時速公里 × 1000 ÷ 60；秒速 × 60。'],
    solution: (
      <p>
        換成分速：{items.map((it) => `${it.who} ${it.v} 公尺`).join('、')}。
        <br />
        最快的是 <b>{fastest.who}</b>。
      </p>
    ),
  };
}

export const ROUND_TRIPS: [number, number][] = [
  [60, 40],
  [30, 20],
  [60, 30],
  [12, 6],
  [20, 5],
  [45, 30],
  [90, 60],
  [15, 10],
];

export function averageSpeedProblem(rng: Rng, level: Level, seed: number): Problem {
  const [v1, v2] = pick(rng, ROUND_TRIPS);
  const base = (v1 * v2) / gcdLocal(v1, v2); // 讓去程、回程時間都是整數
  const d = base * randInt(rng, 1, 2);
  const t1 = d / v1;
  const t2 = d / v2;
  const avg = (2 * d) / (t1 + t2);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        爸爸開車從家裡到外婆家，走了 {d} 公里，時速是 {v1} 公里。回家時走同一條路，時速只有 {v2} 公里。來回的<b>平均速度</b>是時速多少公里？
      </p>
    ),
    ...answer(avg, '公里/時', [[(v1 + v2) / 2, 'average-of-speeds', '平均速度不是把兩個速度加起來除以 2！要用「總距離 ÷ 總時間」。']], 0.01),
    hints: ['平均速度 = 總距離 ÷ 總時間', `去程 ${d} ÷ ${v1} = ${t1} 小時，回程 ${d} ÷ ${v2} = ${t2} 小時`, `總距離 ${2 * d} 公里，總時間 ${t1 + t2} 小時`],
    solution: (
      <p>
        去程 {d} ÷ {v1} = {t1} 小時，回程 {d} ÷ {v2} = {t2} 小時
        <br />
        平均速度 = {2 * d} ÷ {t1 + t2} = <b>{fmt(avg)}</b>（公里/時）
      </p>
    ),
  };
}

function gcdLocal(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

export function speedFromMixedTime(rng: Rng, level: Level, seed: number): Problem {
  const v = 4 * randInt(rng, 2, 15); // 8…60，配合 15、30、45 分
  const h = randInt(rng, 1, 2);
  const m = pick(rng, [15, 30, 45]);
  const d = v * h + (v * m) / 60;
  const wrongDecimal = d / (h + m / 100);
  const who = pick(rng, ['小華騎腳踏車', '哥哥慢跑', '自行車隊騎車']);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {who}，在 {hm(h, m)}內走了 {fmt(d)} 公里。平均每小時走幾公里？
      </p>
    ),
    ...answer(
      v,
      '公里/時',
      [
        [wrongDecimal, 'hour-minute-decimal', `${h} 小時 ${m} 分 = ${fmt(h + m / 60)} 小時，不是 ${h}.${m} 小時。`],
        [d / h, 'ignored-minutes', `時間是 ${hm(h, m)}，別漏掉 ${m} 分鐘。`],
        [d * (h + m / 60), 'wrong-operation', '求速度要用「距離 ÷ 時間」。'],
      ],
      0.01,
    ),
    hints: [`先把 ${hm(h, m)} 換成小時：${m} 分 = ${m}/60 小時。`, `${hm(h, m)} = ${fmt(h + m / 60)} 小時`, `${fmt(d)} ÷ ${fmt(h + m / 60)} = ？`],
    solution: (
      <p>
        {hm(h, m)} = {fmt(h + m / 60)} 小時
        <br />
        速度 = {fmt(d)} ÷ {fmt(h + m / 60)} = <b>{v}</b>（公里/時）
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return basicProblem(rng, level, seed);
  if (level === 2) return pick(rng, [conversionProblem, conversionProblem, mixedTimeProblem])(rng, level, seed);
  return pick(rng, [compareProblem, averageSpeedProblem, speedFromMixedTime])(rng, level, seed);
}
