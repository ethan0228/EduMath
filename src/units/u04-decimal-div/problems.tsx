import { choice, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { gcd, makeRng, pick, randInt, round, shuffle, type Rng } from '../../lib/math';

export const UNIT_ID = 'decimal-div';

export const misconceptions: Record<string, string> = {
  'only-moved-divisor': '只移動除數的小數點，被除數沒有跟著移（答案差 10 倍或 100 倍）',
  'remainder-decimal-wrong': '餘數的小數點沒有對齊原來被除數的小數點',
  'remainder-as-pieces': '「最多幾個」時把剩下不夠一份的也算進去',
  'div-smaller': '以為除法的結果一定比被除數小',
  'rounding-truncated': '取概數時直接捨去，沒有四捨五入',
  'rounding-place': '四捨五入到錯誤的位數',
  'wrong-operation': '單價問題用錯運算（應該是總價 ÷ 數量）',
};

/** 以整數表示小數：n / 10^p，並去除浮點誤差 */
const dec = (n: number, p: number) => round(n / 10 ** p, 6);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** 答案是否只差 10 倍或 100 倍（小數點移錯） */
function offByPower(x: number, ans: number): boolean {
  return [10, 100, 0.1, 0.01].some((k) => near(x, round(ans * k, 6)));
}

const shiftMsg = '小數點移動時，被除數和除數要「一起移」，而且移一樣多位。你的答案差了 10 倍或 100 倍喔！';

/** 隨機取 lo..hi 之間、不是 10 的倍數的整數（用來當「十分位／百分位」小數） */
function nonRound(rng: Rng, lo: number, hi: number): number {
  const n = randInt(rng, lo, hi);
  return n % 10 === 0 ? n + 1 : n;
}

// ---------------- L1：商是整數 ----------------

function wholeDivDecimal(rng: Rng, level: Level, seed: number): Problem {
  const t = nonRound(rng, 2, 19); // 除數 = t / 10
  const step = 10 / gcd(t, 10); // Q 必須是 step 的倍數，被除數才是整數
  const Q = step * randInt(rng, 1, Math.max(1, Math.floor(40 / step)));
  const dividend = (Q * t) / 10;
  const divisor = dec(t, 1);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p className="font-mono text-3xl">{dividend} ÷ {divisor} = ？</p>,
    ...numberAnswer(Q, { diagnose: (x) => (offByPower(x, Q) ? { misconception: 'only-moved-divisor', message: shiftMsg } : undefined) }),
    hints: [
      `除數 ${divisor} 有 1 位小數，先把它變成整數：× 10。`,
      `被除數也 × 10：${dividend} → ${dividend * 10}`,
      `${dividend * 10} ÷ ${t} = ？`,
    ],
    solution: (
      <p className="font-mono">
        {dividend} ÷ {divisor} = {dividend * 10} ÷ {t} = <b>{Q}</b>
      </p>
    ),
  };
}

function decimalDivDecimal(rng: Rng, level: Level, seed: number): Problem {
  const t = nonRound(rng, 2, 19);
  const Q = randInt(rng, 2, 30);
  const dividendTenths = Q * t; // 被除數 = Q × t / 10
  const dividend = dec(dividendTenths, 1);
  const divisor = dec(t, 1);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p className="font-mono text-3xl">{dividend} ÷ {divisor} = ？</p>,
    ...numberAnswer(Q, { diagnose: (x) => (offByPower(x, Q) ? { misconception: 'only-moved-divisor', message: shiftMsg } : undefined) }),
    hints: ['除數有 1 位小數，被除數和除數都 × 10。', `${dividend} ÷ ${divisor} = ${dividendTenths} ÷ ${t}`],
    solution: (
      <p className="font-mono">
        {dividend} ÷ {divisor} = {dividendTenths} ÷ {t} = <b>{Q}</b>
      </p>
    ),
  };
}

// ---------------- L2 ----------------

function twoPlaceExact(rng: Rng, level: Level, seed: number): Problem {
  const u = pick(rng, [25, 12, 8, 15, 125, 24, 35, 45, 16, 75]); // 除數 = u / 100
  // 商 = Q / 10，被除數 = u × Q / 1000，需要 u × Q 是 10 的倍數（被除數最多兩位小數）
  let Q = 0;
  for (let i = 0; i < 50; i++) {
    const c = randInt(rng, 11, 99);
    if ((u * c) % 10 === 0) {
      Q = c;
      break;
    }
  }
  if (Q === 0) Q = 10 * randInt(rng, 2, 9); // 保底：商是整數
  const dividendHundredths = (u * Q) / 10;
  const dividend = dec(dividendHundredths, 2);
  const divisor = dec(u, 2);
  const ans = dec(Q, 1);
  const moved = dec(dividendHundredths, 0);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p className="font-mono text-3xl">{dividend} ÷ {divisor} = ？</p>,
    ...numberAnswer(ans, { diagnose: (x) => (offByPower(x, ans) ? { misconception: 'only-moved-divisor', message: shiftMsg } : undefined) }),
    hints: [
      `除數 ${divisor} 有 2 位小數，兩個數都 × 100。`,
      `${dividend} ÷ ${divisor} = ${moved} ÷ ${u}`,
      '商的小數點要對齊被除數新的小數點。',
    ],
    solution: (
      <p className="font-mono">
        {dividend} ÷ {divisor} = {moved} ÷ {u} = <b>{ans}</b>
      </p>
    ),
  };
}

const PLACE_NAME = ['整數', '小數第一位', '小數第二位'];

function roundedQuotient(rng: Rng, level: Level, seed: number): Problem {
  const r = randInt(rng, 0, 2);
  const t = pick(rng, [3, 6, 7, 9, 11, 13, 14, 17]); // 除數 = t / 10，除不盡的機會高
  const a = nonRound(rng, 12, 400); // 被除數 = a / 10
  const dividend = dec(a, 1);
  const divisor = dec(t, 1);
  // a/10 ÷ t/10 = a / t；四捨五入到第 r 位 → 用整數算，避免浮點誤差
  const k = 10 ** r;
  const roundedInt = Math.floor((2 * a * k + t) / (2 * t));
  const truncInt = Math.floor((a * k) / t);
  const ans = dec(roundedInt, r);
  const trunc = dec(truncInt, r);
  const extra = dec(Math.floor((a * k * 10) / t), r + 1);
  const others = [0, 1, 2].filter((p) => p !== r).map((p) => dec(Math.floor((2 * a * 10 ** p + t) / (2 * t)), p));
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        <span className="font-mono text-3xl">
          {dividend} ÷ {divisor}
        </span>
        <br />
        商四捨五入到<b className="text-sky-700">{PLACE_NAME[r]}</b>是多少？
      </p>
    ),
    ...numberAnswer(ans, {
      diagnose: (x) => {
        if (trunc !== ans && near(x, trunc)) return { misconception: 'rounding-truncated', message: '要看下一位四捨五入，不能直接捨去喔！' };
        if (others.some((o) => near(x, o))) return { misconception: 'rounding-place', message: `看清楚題目：要四捨五入到「${PLACE_NAME[r]}」。` };
        if (offByPower(x, ans)) return { misconception: 'only-moved-divisor', message: shiftMsg };
        return undefined;
      },
    }),
    hints: [
      `先把兩個數都 × 10：${a} ÷ ${t}`,
      `要算到${PLACE_NAME[r + 1] ?? '小數第三位'}，再看那一位四捨五入。`,
      `${a} ÷ ${t} = ${extra}…`,
    ],
    solution: (
      <p className="font-mono">
        {dividend} ÷ {divisor} = {a} ÷ {t} = {extra}… ≈ <b>{ans}</b>
      </p>
    ),
  };
}

// ---------------- L3：應用 ----------------

function remainderProblem(rng: Rng, level: Level, seed: number): Problem {
  const b = randInt(rng, 3, 9); // 每份 = b / 10
  let T = nonRound(rng, 50, 300); // 總量 = T / 10
  if (T % b === 0) T += 1; // 一定有剩下（b ≥ 3，所以 T + 1 不會整除）
  const pieces = Math.floor(T / b);
  const remTenths = T - pieces * b;
  const rem = dec(remTenths, 1);
  const total = dec(T, 1);
  const each = dec(b, 1);
  const story = pick(rng, [
    { thing: '果汁', unit: '公升', what: '瓶', verb: '裝', remainder: '裝到不能再裝滿一瓶時' },
    { thing: '緞帶', unit: '公尺', what: '段', verb: '剪', remainder: '剪到剩下的長度不夠一段時' },
    { thing: '麵粉', unit: '公斤', what: '包', verb: '裝', remainder: '裝到不能再裝滿一包時' },
  ]);
  const askRemainder = rng() < 0.5;
  const check = askRemainder
    ? numberAnswer(rem, {
        unit: story.unit,
        diagnose: (x) =>
          near(x, remTenths)
            ? {
                misconception: 'remainder-decimal-wrong',
                message: `餘數的小數點要對齊「原來」被除數的小數點：剩下的是 ${rem} ${story.unit}，不是 ${remTenths} ${story.unit}。`,
              }
            : undefined,
      })
    : numberAnswer(pieces, {
        unit: story.what,
        diagnose: (x) =>
          x === pieces + 1
            ? { misconception: 'remainder-as-pieces', message: `剩下的不夠 ${each} ${story.unit}，不能再${story.verb}一${story.what}喔！` }
            : undefined,
      });
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        有 {total} {story.unit}的{story.thing}。每{story.what}{story.verb} {each} {story.unit}。
        {askRemainder ? (
          <>
            {story.remainder}，<b className="text-sky-700">還剩下多少{story.unit}</b>？
          </>
        ) : (
          <>
            <b className="text-sky-700">最多</b>可以{story.verb}幾{story.what}？
          </>
        )}
      </p>
    ),
    ...check,
    hints: [
      `兩個數都 × 10：${T} ÷ ${b}`,
      `${T} ÷ ${b} = ${pieces} … ${remTenths}`,
      askRemainder ? '餘數的小數點要對齊原來被除數的小數點。' : '剩下不夠一份的不能算。',
    ],
    solution: (
      <p>
        {total} ÷ {each} → {T} ÷ {b} = {pieces} … {remTenths}
        <br />
        最多{story.verb} {pieces} {story.what}，剩下 {rem} {story.unit}（驗算：{each} × {pieces} + {rem} = {total}）
        <br />
        答案：<b>{askRemainder ? `${rem} ${story.unit}` : `${pieces} ${story.what}`}</b>
      </p>
    ),
  };
}

function compareQuotient(rng: Rng, level: Level, seed: number): Problem {
  const a = dec(nonRound(rng, 12, 99), 1);
  const less = [0.6, 0.8, 0.5, 0.25, 0.9, 0.75];
  const more = [1.2, 2.4, 1.5, 1.8, 3.2, 1.25];
  const ask = pick(rng, ['big', 'small'] as const);
  const target = pick(rng, ask === 'big' ? less : more);
  const others = shuffle(rng, ask === 'big' ? more : less).slice(0, 2);
  const options = [{ b: target, correct: true }, ...others.map((b) => ({ b, correct: false })), { b: 1, correct: false }];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        不用算出答案，哪一個算式的商比 {a} <b className="text-sky-700">{ask === 'big' ? '大' : '小'}</b>？
      </p>
    ),
    ...choice(
      rng,
      options.map((o) => ({
        label: (
          <span className="font-mono text-2xl">
            {a} ÷ {o.b}
          </span>
        ),
        correct: o.correct,
        misconception: o.correct ? undefined : 'div-smaller',
        message: o.correct ? undefined : o.b === 1 ? '除以 1，商和被除數一樣大。' : o.b < 1 ? '除數比 1 小，商會比被除數大。' : '除數比 1 大，商會比被除數小。',
      })),
    ),
    hints: ['看除數和 1 比起來是大還是小。', '除數 < 1 → 商 > 被除數；除數 > 1 → 商 < 被除數。'],
    solution: (
      <p>
        除數 {target} {target < 1 ? '< 1，商會比被除數大' : '> 1，商會比被除數小'}，所以答案是 {a} ÷ {target}。
      </p>
    ),
  };
}

function unitPrice(rng: Rng, level: Level, seed: number): Problem {
  const w = nonRound(rng, 12, 45); // 重量 = w / 10 公斤
  const step = 10 / gcd(w, 10);
  const P = step * randInt(rng, Math.ceil(20 / step), Math.floor(200 / step)); // 每公斤價錢
  const price = (P * w) / 10;
  const weight = dec(w, 1);
  const item = pick(rng, ['白米', '花生', '地瓜', '香蕉']);
  const wrongMul = round(price * weight, 6);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {weight} 公斤的{item}賣 {price} 元，1 公斤賣多少元？
      </p>
    ),
    ...numberAnswer(P, {
      unit: '元',
      diagnose: (x) => {
        if (near(x, wrongMul)) return { misconception: 'wrong-operation', message: `求 1 公斤的價錢，要用「總價 ÷ 重量」：${price} ÷ ${weight}。` };
        if (offByPower(x, P)) return { misconception: 'only-moved-divisor', message: shiftMsg };
        return undefined;
      },
    }),
    hints: ['1 公斤的價錢 = 總價 ÷ 重量', `${price} ÷ ${weight} = ${price * 10} ÷ ${w}`],
    solution: (
      <p className="font-mono">
        {price} ÷ {weight} = {price * 10} ÷ {w} = <b>{P}</b>（元）
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [wholeDivDecimal, decimalDivDecimal])(rng, level, seed);
  if (level === 2) return pick(rng, [twoPlaceExact, twoPlaceExact, roundedQuotient])(rng, level, seed);
  return pick(rng, [remainderProblem, remainderProblem, compareQuotient, unitPrice])(rng, level, seed);
}
