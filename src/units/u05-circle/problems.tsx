import { numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { fmt, makeRng, pick, randInt, round, simplify, frac, type Rng } from '../../lib/math';
import { F } from '../../components/Frac';
import { CircleFig, RingFig, SectorFig, SemicircleFig, SquareCircleFig } from './figures';

export const UNIT_ID = 'circle';
const PI = 3.14;

export const misconceptions: Record<string, string> = {
  'diameter-as-radius': '把直徑當成半徑來算',
  'radius-as-diameter': '把半徑當成直徑來算',
  'used-circumference': '求面積時用了圓周長公式',
  'used-area': '求周長時用了面積公式',
  'r-not-squared': '圓面積公式漏了一個半徑（r × r）',
  'forgot-angle': '扇形面積忘了乘「圓心角 ÷ 360」',
  'forgot-diameter': '半圓周長忘了加上直徑',
  'only-circle': '著色面積只算了圓，沒有用正方形去扣',
  'ring-diff-squared': '圓環面積用（大半徑 − 小半徑）² 計算',
};

type Trap = [value: number, misconception: string, message: string];

/** 數字答案 + 依常見錯誤值診斷（允許 0.01 的誤差） */
function answer(value: number, unit: string, traps: Trap[], tolerance = 0.01) {
  return numberAnswer(round(value, 4), {
    unit,
    tolerance,
    diagnose: (x) => {
      const t = traps.find(([v]) => Math.abs(x - round(v, 4)) <= 0.011);
      return t ? { misconception: t[1], message: t[2] } : undefined;
    },
  });
}

const CM2 = '平方公分';
const CM = '公分';

// ---------------- L1 ----------------

function areaFromRadius(rng: Rng, level: Level, seed: number): Problem {
  const r = randInt(rng, 1, 10);
  const ans = r * r * PI;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>一個圓的半徑是 {r} 公分，它的<b>面積</b>是多少平方公分？（圓周率用 3.14）</p>,
    figure: <CircleFig kind="r" value={r} />,
    ...answer(ans, CM2, [
      [2 * r * PI, 'used-circumference', '這是圓周長的算法！圓面積 = 半徑 × 半徑 × 3.14。'],
      [2 * r * 2 * r * PI, 'diameter-as-radius', `${r} 公分是半徑，不是直徑喔，不用再乘 2。`],
      [r * PI, 'r-not-squared', '圓面積要用「半徑 × 半徑」× 3.14，少乘了一次半徑。'],
    ]),
    hints: ['圓面積 = 半徑 × 半徑 × 3.14', `${r} × ${r} × 3.14`],
    solution: (
      <p>
        {r} × {r} × 3.14 = <b>{fmt(ans)}</b>（平方公分）
      </p>
    ),
  };
}

function circumference(rng: Rng, level: Level, seed: number): Problem {
  const givenR = rng() < 0.5;
  const v = givenR ? randInt(rng, 1, 10) : randInt(rng, 2, 20);
  const d = givenR ? v * 2 : v;
  const ans = d * PI;
  const traps: Trap[] = givenR
    ? [
        [v * PI, 'radius-as-diameter', `${v} 公分是半徑，直徑 = ${v} × 2 = ${d} 公分。`],
        [v * v * PI, 'used-area', '這是圓面積的算法！圓周長 = 直徑 × 3.14。'],
      ]
    : [
        [2 * d * PI, 'diameter-as-radius', `${d} 公分已經是直徑了，不用再乘 2。`],
        [(d / 2) * (d / 2) * PI, 'used-area', '這是圓面積的算法！圓周長 = 直徑 × 3.14。'],
      ];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個圓的{givenR ? '半徑' : '直徑'}是 {v} 公分，它的<b>圓周長</b>是多少公分？（圓周率用 3.14）
      </p>
    ),
    figure: <CircleFig kind={givenR ? 'r' : 'd'} value={v} />,
    ...answer(ans, CM, traps),
    hints: ['圓周長 = 直徑 × 3.14', givenR ? `直徑 = 半徑 × 2 = ${d} 公分` : `${d} × 3.14`],
    solution: (
      <p>
        {givenR && `直徑 = ${v} × 2 = ${d}，`}
        {d} × 3.14 = <b>{fmt(ans)}</b>（公分）
      </p>
    ),
  };
}

// ---------------- L2 ----------------

function areaFromDiameter(rng: Rng, level: Level, seed: number): Problem {
  const d = randInt(rng, 1, 10) * 2;
  const r = d / 2;
  const ans = r * r * PI;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>一個圓的<b>直徑</b>是 {d} 公分。它的面積是多少平方公分？（圓周率用 3.14）</p>,
    figure: <CircleFig kind="d" value={d} />,
    ...answer(ans, CM2, [
      [d * d * PI, 'diameter-as-radius', `要先把直徑變成半徑：${d} ÷ 2 = ${r} 公分。`],
      [d * PI, 'used-circumference', '這是圓周長！圓面積 = 半徑 × 半徑 × 3.14。'],
    ]),
    hints: ['圓面積要用「半徑」來算。', `半徑 = ${d} ÷ 2 = ${r}`, `${r} × ${r} × 3.14`],
    solution: (
      <p>
        半徑 = {d} ÷ 2 = {r}，面積 = {r} × {r} × 3.14 = <b>{fmt(ans)}</b>（平方公分）
      </p>
    ),
  };
}

function sectorArea(rng: Rng, level: Level, seed: number): Problem {
  const angle = pick(rng, [90, 180, 60, 120, 45, 270, 30]);
  const r = angle === 45 || angle === 30 ? pick(rng, [2, 4, 6, 10]) : randInt(rng, 2, 10);
  const areaInHundredths = (r * r * 314 * angle) / 360;
  const ans = Math.round(areaInHundredths) / 100;
  const part = simplify(frac(angle, 360));
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        圖中的扇形，半徑是 {r} 公分，圓心角是 {angle}°。面積是多少平方公分？
        <br />圓周率用 3.14，答案四捨五入到小數第二位。
      </p>
    ),
    figure: <SectorFig r={r} angle={angle} />,
    ...answer(ans, CM2, [
      [r * r * PI, 'forgot-angle', `這是整個圓的面積。扇形只佔整個圓的 ${angle}/360 喔！`],
      [(2 * r * 2 * r * PI * angle) / 360, 'diameter-as-radius', `${r} 公分是半徑，不用乘 2。`],
    ], 0),
    hints: [
      `扇形佔整個圓的 ${angle} ÷ 360。`,
      <>
        {angle}/360 = <F n={part.n} d={part.d} />
      </>,
      <>
        {r} × {r} × 3.14 × <F n={part.n} d={part.d} />
      </>,
    ],
    solution: (
      <p>
        {r} × {r} × 3.14 × <F n={part.n} d={part.d} /> {Number.isInteger(areaInHundredths) ? '=' : '≈'} <b>{ans.toFixed(2)}</b>（平方公分，四捨五入到小數第二位）
      </p>
    ),
  };
}

function semicirclePerimeter(rng: Rng, level: Level, seed: number): Problem {
  const d = randInt(rng, 2, 10) * 2;
  const arc = (d * PI) / 2;
  const ans = arc + d;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>一個半圓的直徑是 {d} 公分。這個半圓的<b>周長</b>是多少公分？（圓周率用 3.14）</p>,
    figure: <SemicircleFig d={d} />,
    ...answer(ans, CM, [
      [arc, 'forgot-diameter', '你只算了彎彎的那一段。半圓的周長還要加上下面那條直徑！'],
      [d * PI, 'forgot-diameter', '這是整個圓的周長。半圓周長 = 圓周長的一半 + 直徑。'],
    ]),
    hints: ['用手指沿著半圓的外圍繞一圈，經過哪些線？', '半圓周長 = 圓周長 ÷ 2 + 直徑', `${d} × 3.14 ÷ 2 + ${d}`],
    solution: (
      <p>
        {d} × 3.14 ÷ 2 + {d} = {fmt(arc)} + {d} = <b>{fmt(ans)}</b>（公分）
      </p>
    ),
  };
}

// ---------------- L3 ----------------

function squareMinusCircle(rng: Rng, level: Level, seed: number): Problem {
  const s = randInt(rng, 2, 10) * 2;
  const r = s / 2;
  const circle = r * r * PI;
  const ans = s * s - circle;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>正方形的邊長是 {s} 公分，裡面畫一個最大的圓。黃色部分的面積是多少平方公分？（圓周率用 3.14）</p>,
    figure: <SquareCircleFig s={s} />,
    ...answer(ans, CM2, [
      [circle, 'only-circle', '這是白色圓的面積。黃色部分 = 正方形 − 圓。'],
      [s * s - s * s * PI, 'diameter-as-radius', `圓的半徑是 ${s} ÷ 2 = ${r} 公分。`],
    ]),
    hints: ['黃色 = 正方形面積 − 圓面積', `圓的直徑等於正方形邊長，半徑 = ${r}`, `${s} × ${s} − ${r} × ${r} × 3.14`],
    solution: (
      <p>
        正方形 {s} × {s} = {s * s}，圓 {r} × {r} × 3.14 = {fmt(circle)}
        <br />
        {s * s} − {fmt(circle)} = <b>{fmt(ans)}</b>（平方公分）
      </p>
    ),
  };
}

function ringArea(rng: Rng, level: Level, seed: number): Problem {
  const R = randInt(rng, 4, 10);
  const r = randInt(rng, 1, R - 2);
  const ans = (R * R - r * r) * PI;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>圖中是甜甜圈形狀的圓環。大圓的半徑是 {R} 公分，小圓的半徑是 {r} 公分。黃色部分的面積是多少平方公分？（圓周率用 3.14）</p>,
    figure: <RingFig R={R} r={r} />,
    ...answer(ans, CM2, [
      [(R - r) * (R - r) * PI, 'ring-diff-squared', '不能直接用「半徑相減」再算！要用大圓面積 − 小圓面積。'],
      [R * R * PI, 'only-circle', '這是整個大圓的面積，還要扣掉中間的小圓。'],
    ]),
    hints: ['黃色 = 大圓面積 − 小圓面積', `${R} × ${R} × 3.14 − ${r} × ${r} × 3.14`, `也可以寫成 (${R * R} − ${r * r}) × 3.14`],
    solution: (
      <p>
        {R} × {R} × 3.14 − {r} × {r} × 3.14 = ({R * R} − {r * r}) × 3.14 = <b>{fmt(ans)}</b>（平方公分）
      </p>
    ),
  };
}

function sectorArcLength(rng: Rng, level: Level, seed: number): Problem {
  const [angle, denominator] = pick(rng, [[180, 2], [120, 3], [90, 4], [60, 6]]);
  const radius = denominator * randInt(rng, 1, 2);
  const circumference = round(2 * radius * PI, 2);
  const length = round(circumference / denominator, 2);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>扇形的半徑是 {radius} 公分，圓心角是 {angle}°。扇形的弧長是多少公分？（圓周率用 3.14）</p>,
    figure: <SectorFig r={radius} angle={angle} />,
    ...answer(length, CM, [
      [circumference, 'forgot-angle', '這是整個圓的圓周長，還要乘以扇形佔整個圓的分數。'],
    ]),
    hints: [`圓心角是 ${angle}°，所以扇形佔整個圓的 1/${denominator}。`, `先算圓周長：${radius} × 2 × 3.14，再除以 ${denominator}。`],
    solution: <p>用 3.14 計算，圓周長是 {circumference} 公分。扇形的弧長是 {circumference} ÷ {denominator} = <b>{length}</b>（公分）。</p>,
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [areaFromRadius, areaFromRadius, circumference])(rng, level, seed);
  if (level === 2) return pick(rng, [areaFromDiameter, sectorArea, semicirclePerimeter])(rng, level, seed);
  return pick(rng, [squareMinusCircle, ringArea, sectorArcLength])(rng, level, seed);
}
