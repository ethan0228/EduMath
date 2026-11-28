import { numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { fmt, makeRng, pick, randInt, round, type Rng } from '../../lib/math';
import { BoxFig, CylinderFig, TankFig, TriPrismFig } from './figures';

export const UNIT_ID = 'prism';
const PI = 3.14;

export const misconceptions: Record<string, string> = {
  'triangle-no-half': '三角形底面積忘了 ÷ 2',
  'diameter-as-radius': '把直徑當成半徑來算',
  'one-base-only': '表面積只算了一個底面',
  'volume-surface-confused': '把體積和表面積的算法弄混',
  'lateral-uses-radius': '圓柱側面的長用了「半徑 × 3.14」（應該是圓周長）',
  'forgot-height': '體積只算了底面積，忘了乘高',
  'missed-opposite-faces': '長方體表面積只算了三個面（相對的面也要算）',
  'used-total-height': '排水法用了全部的水深，而不是「上升」的高度',
  'unit-conversion': '立方公分和公升的換算錯誤（1 公升 = 1000 立方公分）',
};

type Trap = [value: number, misconception: string, message: string];

/** 數字答案＋依常見錯誤值診斷（允許 0.01 的誤差） */
function answer(value: number, unit: string, traps: Trap[]) {
  return numberAnswer(round(value, 4), {
    unit,
    tolerance: 0.01,
    diagnose: (x) => {
      const t = traps.find(([v]) => Math.abs(round(v, 4) - round(value, 4)) > 0.011 && Math.abs(x - round(v, 4)) <= 0.011);
      return t ? { misconception: t[1], message: t[2] } : undefined;
    },
  });
}

const CM3 = '立方公分';
const CM2 = '平方公分';

// ---------------- L1 ----------------

function boxVolume(rng: Rng, level: Level, seed: number): Problem {
  const l = randInt(rng, 3, 12);
  const w = randInt(rng, 2, 10);
  const h = randInt(rng, 2, 12);
  const ans = l * w * h;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>右圖長方體的長 {l} 公分、寬 {w} 公分、高 {h} 公分，<b>體積</b>是多少立方公分？</p>,
    figure: <BoxFig l={l} w={w} h={h} />,
    ...answer(ans, CM3, [
      [l * w, 'forgot-height', `${l} × ${w} = ${l * w} 只是底面積，還要乘高 ${h}。`],
      [2 * (l * w + l * h + w * h), 'volume-surface-confused', '這是表面積的算法！體積 = 底面積 × 高。'],
    ]),
    hints: ['柱體體積 = 底面積 × 高', `底面積 = ${l} × ${w} = ${l * w}`, `${l * w} × ${h} = ？`],
    solution: (
      <p>
        底面積 {l} × {w} = {l * w}，體積 = {l * w} × {h} = <b>{ans}</b>（立方公分）
      </p>
    ),
  };
}

function triPrismVolume(rng: Rng, level: Level, seed: number): Problem {
  const b = randInt(rng, 2, 12);
  // 讓三角形面積是整數：底或高至少一個是偶數
  const th = b % 2 === 0 ? randInt(rng, 2, 10) : randInt(rng, 1, 5) * 2;
  const height = randInt(rng, 3, 15);
  const base = (b * th) / 2;
  const ans = base * height;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        右圖三角柱的底面是三角形（底 {b} 公分、高 {th} 公分），柱高 {height} 公分。這個三角柱的<b>體積</b>是多少立方公分？
      </p>
    ),
    figure: <TriPrismFig b={b} th={th} height={height} />,
    ...answer(ans, CM3, [
      [b * th * height, 'triangle-no-half', `三角形面積 = 底 × 高 ÷ 2，${b} × ${th} 之後要除以 2！`],
      [base, 'forgot-height', `${base} 是底面積，還要乘柱高 ${height}。`],
    ]),
    hints: ['柱體體積 = 底面積 × 高', `底面是三角形：${b} × ${th} ÷ 2 = ${base}`, `${base} × ${height} = ？`],
    solution: (
      <p>
        底面積 = {b} × {th} ÷ 2 = {base}，體積 = {base} × {height} = <b>{ans}</b>（立方公分）
      </p>
    ),
  };
}

// ---------------- L2 ----------------

function cylinderVolume(rng: Rng, level: Level, seed: number): Problem {
  const givenR = rng() < 0.5;
  const r = randInt(rng, 1, 10);
  const d = r * 2;
  const h = randInt(rng, 2, 15);
  const base = r * r * PI;
  const ans = base * h;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個圓柱的底面{givenR ? `半徑 ${r}` : `直徑 ${d}`} 公分、高 {h} 公分，它的<b>體積</b>是多少立方公分？（圓周率用 3.14）
      </p>
    ),
    figure: <CylinderFig kind={givenR ? 'r' : 'd'} value={givenR ? r : d} h={h} />,
    ...answer(ans, CM3, [
      [d * d * PI * h, 'diameter-as-radius', givenR ? `${r} 公分是半徑，不用再乘 2。` : `要先把直徑變成半徑：${d} ÷ 2 = ${r} 公分。`],
      [d * PI * h, 'volume-surface-confused', '這是側面積（圓周長 × 高）！體積 = 底面積 × 高。'],
      [base, 'forgot-height', `${fmt(base)} 只是底面積，還要乘高 ${h}。`],
    ]),
    hints: [
      '圓柱體積 = 底面積 × 高，底面是圓形。',
      givenR ? `底面積 = ${r} × ${r} × 3.14 = ${fmt(base)}` : `半徑 = ${d} ÷ 2 = ${r}，底面積 = ${r} × ${r} × 3.14`,
      `${fmt(base)} × ${h} = ？`,
    ],
    solution: (
      <p>
        {!givenR && `半徑 = ${d} ÷ 2 = ${r}，`}底面積 = {r} × {r} × 3.14 = {fmt(base)}
        <br />
        體積 = {fmt(base)} × {h} = <b>{fmt(ans)}</b>（立方公分）
      </p>
    ),
  };
}

function boxSurface(rng: Rng, level: Level, seed: number): Problem {
  const l = randInt(rng, 3, 12);
  const w = randInt(rng, 2, 10);
  const h = randInt(rng, 2, 10);
  const half = l * w + l * h + w * h;
  const ans = 2 * half;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>右圖長方體的長 {l} 公分、寬 {w} 公分、高 {h} 公分，<b>表面積</b>是多少平方公分？</p>,
    figure: <BoxFig l={l} w={w} h={h} />,
    ...answer(ans, CM2, [
      [half, 'missed-opposite-faces', '長方體有 6 個面，相對的兩個面一樣大，你只算了 3 個面，要再乘 2！'],
      [l * w * h, 'volume-surface-confused', '這是體積！表面積是 6 個面的面積加起來。'],
      [l * w + 2 * (l * h + w * h), 'one-base-only', '上面和下面兩個底面都要算喔！'],
    ]),
    hints: ['長方體有 6 個面：上下、前後、左右，相對的面一樣大。', `上下 ${l}×${w}、前後 ${l}×${h}、左右 ${w}×${h}`, `(${l * w} + ${l * h} + ${w * h}) × 2`],
    solution: (
      <p>
        ({l}×{w} + {l}×{h} + {w}×{h}) × 2 = ({l * w} + {l * h} + {w * h}) × 2 = <b>{ans}</b>（平方公分）
      </p>
    ),
  };
}

// ---------------- L3 ----------------

function cylinderSurface(rng: Rng, level: Level, seed: number): Problem {
  const givenR = rng() < 0.5;
  const r = randInt(rng, 1, 8);
  const d = r * 2;
  const h = randInt(rng, 2, 12);
  const base = r * r * PI;
  const lateral = d * PI * h;
  const ans = 2 * base + lateral;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個圓柱的底面{givenR ? `半徑 ${r}` : `直徑 ${d}`} 公分、高 {h} 公分，它的<b>表面積</b>是多少平方公分？（圓周率用 3.14）
      </p>
    ),
    figure: <CylinderFig kind={givenR ? 'r' : 'd'} value={givenR ? r : d} h={h} />,
    ...answer(ans, CM2, [
      [base + lateral, 'one-base-only', '圓柱有上、下兩個底面，兩個都要算！'],
      [2 * base + r * PI * h, 'lateral-uses-radius', '側面攤開是長方形，長 = 圓周長 = 直徑 × 3.14，不是半徑 × 3.14。'],
      [2 * d * d * PI + 2 * d * PI * h, 'diameter-as-radius', `半徑是 ${r} 公分，不是 ${d} 公分。`],
      [base * h, 'volume-surface-confused', '這是體積！表面積 = 兩個底面積 + 側面積。'],
      [lateral, 'one-base-only', '這只是側面積，還要加上兩個底面。'],
    ]),
    hints: [
      '圓柱表面積 = 兩個底面積 + 側面積',
      `底面積 = ${r} × ${r} × 3.14 = ${fmt(base)}`,
      `側面攤開是長方形：長 = 圓周長 ${d} × 3.14，寬 = 高 ${h}`,
    ],
    solution: (
      <p>
        {!givenR && `半徑 = ${d} ÷ 2 = ${r}，`}兩個底面 = {r} × {r} × 3.14 × 2 = {fmt(2 * base)}
        <br />
        側面 = {d} × 3.14 × {h} = {fmt(lateral)}
        <br />
        表面積 = {fmt(2 * base)} + {fmt(lateral)} = <b>{fmt(ans)}</b>（平方公分）
      </p>
    ),
  };
}

function displacement(rng: Rng, level: Level, seed: number): Problem {
  const rise10 = pick(rng, [5, 10, 15, 20, 25, 30]); // 上升高度 × 10
  const l = randInt(rng, 5, 15) * 2; // 偶數，配合 0.5 公分也能是整數
  const w = randInt(rng, 5, 20);
  const h0 = randInt(rng, 5, 15);
  const rise = rise10 / 10;
  const ans = (l * w * rise10) / 10;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個長方體水箱，內部長 {l} 公分、寬 {w} 公分，原本水深 {h0} 公分。放入一塊石頭（完全沉入水中）後，水面上升了 {fmt(rise)} 公分。石頭的<b>體積</b>是多少立方公分？
      </p>
    ),
    figure: <TankFig l={l} w={w} rise={fmt(rise)} />,
    ...answer(ans, CM3, [
      [l * w * (h0 + rise), 'used-total-height', '石頭的體積 = 「上升」那一層水的體積，不是全部的水。'],
      [l * w * h0, 'used-total-height', '這是原本水的體積。石頭的體積 = 上升那一層水的體積。'],
    ]),
    hints: ['石頭放進去，把水「擠」上來，上升那一層水的體積就是石頭的體積。', `上升的水是一個長 ${l}、寬 ${w}、高 ${fmt(rise)} 的長方體。`, `${l} × ${w} × ${fmt(rise)} = ？`],
    solution: (
      <p>
        石頭體積 = 上升的水的體積 = {l} × {w} × {fmt(rise)} = <b>{fmt(ans)}</b>（立方公分）
      </p>
    ),
  };
}

function capacity(rng: Rng, level: Level, seed: number): Problem {
  const l = pick(rng, [20, 30, 40, 50, 60]);
  const w = pick(rng, [10, 20, 25, 30]);
  const h = pick(rng, [10, 20, 30, 40]);
  const cm3 = l * w * h;
  const ans = cm3 / 1000;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個長方體魚缸，從<b>裡面</b>量長 {l} 公分、寬 {w} 公分、高 {h} 公分。這個魚缸的容積是多少<b>公升</b>？
      </p>
    ),
    figure: <BoxFig l={l} w={w} h={h} />,
    ...answer(ans, '公升', [
      [cm3, 'unit-conversion', `${cm3} 是立方公分。1 公升 = 1000 立方公分，還要再換算。`],
      [cm3 / 100, 'unit-conversion', '1 公升 = 1000 立方公分，不是 100。'],
      [2 * (l * w + l * h + w * h), 'volume-surface-confused', '容積要用「長 × 寬 × 高」，不是表面積。'],
    ]),
    hints: ['容積 = 從裡面量的長 × 寬 × 高', `${l} × ${w} × ${h} = ${cm3} 立方公分`, '1 公升 = 1000 立方公分'],
    solution: (
      <p>
        {l} × {w} × {h} = {cm3}（立方公分），{cm3} ÷ 1000 = <b>{fmt(ans)}</b>（公升）
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [boxVolume, triPrismVolume])(rng, level, seed);
  if (level === 2) return pick(rng, [cylinderVolume, boxSurface])(rng, level, seed);
  return pick(rng, [cylinderSurface, displacement, capacity])(rng, level, seed);
}
