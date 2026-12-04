import { choice, fractionAnswer, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { F, ShowFrac } from '../../components/Frac';
import { fracEq, frac, gcd, lcm, makeRng, pick, randInt, simplify, type Fraction, type Rng } from '../../lib/math';
import { evalString, isTerminating, parse, Render, StepLines, toNumber, decString } from './expr';

export const UNIT_ID = 'mixed-ops';

export const misconceptions: Record<string, string> = {
  'left-to-right': '沒有先乘除後加減，直接由左往右算',
  'ignored-paren': '沒有先算括號裡面',
  'decimal-fraction-convert': '分數與小數互換時，把分子分母直接寫在小數點兩邊',
  'distributive-partial': '用分配律時只乘了其中一項（a×(b+c) 寫成 a×b+c）',
  'sign-in-distribution': '用分配律時把減號變成加號',
  'not-simplest': '答案沒有約分成最簡分數',
};

/** 把「十分之幾」的整數寫成小數字串：24 → "2.4"、30 → "3" */
export function tenths(t: number): string {
  return t % 10 === 0 ? String(t / 10) : `${Math.floor(t / 10)}.${t % 10}`;
}

const Expr = ({ src }: { src: string }) => (
  <span className="font-mono text-3xl">
    <Render e={parse(src)} /> = ？
  </span>
);

/** 依常見錯誤（由左往右、忽略括號）找出錯誤答案 */
export function orderTraps(src: string): { v: Fraction; tag: string; msg: string }[] {
  const correct = evalString(src)!;
  const out: { v: Fraction; tag: string; msg: string }[] = [];
  const flat = evalString(src, { flat: true });
  if (flat && !fracEq(flat, correct)) {
    out.push({ v: flat, tag: 'left-to-right', msg: '要先算乘除，再算加減喔！不是由左往右一路算下去。' });
  }
  if (src.includes('(')) {
    const noParen = evalString(src.replace(/[()]/g, ''));
    if (noParen && !fracEq(noParen, correct) && !(flat && fracEq(noParen, flat))) {
      out.push({ v: noParen, tag: 'ignored-paren', msg: '有括號的時候，括號裡面要最先算！' });
    }
  }
  return out;
}

const ORDER_HINTS = ['運算順序：括號 → 乘除 → 加減。', '同一級的運算，由左往右算。'];

// ---------------- L1 ----------------

function orderProblem(rng: Rng, level: Level, seed: number): Problem {
  const t = randInt(rng, 0, 4);
  let src: string;
  if (t === 0) src = `${tenths(randInt(rng, 1, 99))} + ${tenths(randInt(rng, 1, 50))} × ${randInt(rng, 2, 9)}`;
  else if (t === 1) {
    const b = randInt(rng, 1, 20);
    const c = randInt(rng, 2, 5);
    src = `${tenths(b * c + randInt(rng, 1, 50))} − ${tenths(b)} × ${c}`;
  } else if (t === 2) src = `(${tenths(randInt(rng, 1, 60))} + ${tenths(randInt(rng, 1, 40))}) × ${randInt(rng, 2, 9)}`;
  else if (t === 3) {
    const c = randInt(rng, 2, 6);
    src = `${tenths(randInt(rng, 1, 99))} + ${tenths(c * randInt(rng, 1, 20))} ÷ ${c}`;
  } else {
    const cc = randInt(rng, 1, 40);
    src = `${randInt(rng, 2, 9)} × (${tenths(cc + randInt(rng, 1, 40))} − ${tenths(cc)})`;
  }
  const v = evalString(src)!;
  const traps = orderTraps(src);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        計算：
        <br />
        <Expr src={src} />
      </p>
    ),
    ...numberAnswer(toNumber(v), {
      diagnose: (x) => {
        const hit = traps.find((tr) => Math.abs(toNumber(tr.v) - x) < 1e-9);
        return hit ? { misconception: hit.tag, message: hit.msg } : undefined;
      },
    }),
    hints: [...ORDER_HINTS, '先找出第一步要算哪裡，把它圈起來。'],
    solution: <StepLines src={src} />,
  };
}

const DECIMALS: Fraction[] = [
  frac(1, 2), frac(1, 4), frac(3, 4), frac(1, 5), frac(2, 5), frac(3, 5), frac(4, 5),
  frac(1, 8), frac(3, 8), frac(5, 8), frac(7, 8), frac(1, 20), frac(7, 20), frac(3, 25),
  frac(5, 4), frac(9, 4), frac(3, 2), frac(13, 20),
];

function conversionProblem(rng: Rng, level: Level, seed: number): Problem {
  const f = pick(rng, DECIMALS);
  const d = decString(f);
  if (rng() < 0.5) {
    // 小數 → 分數
    const places = d.includes('.') ? d.split('.')[1].length : 0;
    const big = 10 ** places;
    const raw = frac(Math.round((f.n * big) / f.d), big);
    const g = gcd(raw.n, raw.d);
    return {
      key: problemKey(UNIT_ID, level, seed),
      level,
      prompt: (
        <p>
          把 <b className="font-mono text-3xl text-sky-700">{d}</b> 化成最簡分數（可以寫成帶分數）。
        </p>
      ),
      ...fractionAnswer(f, {
        diagnose: (x) =>
          fracEq(x, frac(f.n * 10, f.d)) || fracEq(x, frac(f.n, f.d * 10))
            ? { misconception: 'decimal-fraction-convert', message: `小數點後面有 ${places} 位，分母要用 ${big}。` }
            : undefined,
      }),
      hints: [
        `小數點後有 ${places} 位 → 分母是 ${big}。`,
        <>
          {d} = <F n={raw.n} d={raw.d} />
        </>,
        g > 1 ? `分子分母同除以 ${g}。` : '已經是最簡分數了嗎？',
      ],
      solution: (
        <p>
          {d} = <F n={raw.n} d={raw.d} /> = <b><ShowFrac f={f} mixed /></b>
        </p>
      ),
    };
  }
  // 分數 → 小數
  const trapA = Number(`${f.n}.${f.d}`);
  const trapB = Number(`0.${f.n}${f.d}`);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把 <span className="text-3xl"><F n={f.n} d={f.d} /></span> 化成小數。
      </p>
    ),
    ...numberAnswer(toNumber(f), {
      diagnose: (x) =>
        Math.abs(x - trapA) < 1e-9 || Math.abs(x - trapB) < 1e-9
          ? {
              misconception: 'decimal-fraction-convert',
              message: (
                <>
                  分數不是把分子、分母寫在小數點兩邊喔！<F n={f.n} d={f.d} /> = {f.n} ÷ {f.d}。
                </>
              ),
            }
          : undefined,
    }),
    hints: [
      <>
        <F n={f.n} d={f.d} /> = {f.n} ÷ {f.d}
      </>,
      '有些分數可以擴分，讓分母變成 10、100 或 1000。',
    ],
    solution: (
      <p>
        <F n={f.n} d={f.d} /> = {f.n} ÷ {f.d} = <b>{d}</b>
      </p>
    ),
  };
}

// ---------------- L2 ----------------

const L2_TEMPLATES = ['d + f × f', '(d − f) ÷ f', 'f ÷ d − f', 'd × f + f', '(f + d) × f', 'd − f ÷ f', 'f × (d + f)'];

function fillTemplate(rng: Rng, tpl: string): string {
  return tpl.replace(/[df]/g, (slot) => {
    if (slot === 'd') return rng() < 0.2 ? pick(rng, ['0.25', '0.75', '1.25']) : tenths(randInt(rng, 1, 30));
    const den = randInt(rng, 2, 9);
    const num = randInt(rng, 1, den - 1);
    const s = simplify(frac(num, den));
    return `${s.n}/${s.d}`;
  });
}

function mixedProblem(rng: Rng, level: Level, seed: number): Problem {
  let src = '0.5 + 3/4 × 2/3';
  for (let tries = 0; tries < 40; tries++) {
    const cand = fillTemplate(rng, pick(rng, L2_TEMPLATES));
    const v = evalString(cand);
    if (v && v.n > 0 && v.d <= 60 && v.n / v.d <= 20) {
      src = cand;
      break;
    }
  }
  const v = evalString(src)!;
  const traps = orderTraps(src);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        計算（答案用分數表示，整數只填「整數」格）：
        <br />
        <Expr src={src} />
      </p>
    ),
    ...fractionAnswer(v, {
      diagnose: (x) => {
        const hit = traps.find((tr) => fracEq(tr.v, x));
        return hit ? { misconception: hit.tag, message: hit.msg } : undefined;
      },
    }),
    hints: [ORDER_HINTS[0], '小數可以先化成分數再算，例如 0.5 = 1/2、1.2 = 6/5。', '一步一步算，每一步都約分。'],
    solution: <StepLines src={src} />,
  };
}

// ---------------- L3：計算規律與概數應用 ----------------

const SMART_A = [
  { s: '0.25', f: frac(1, 4) },
  { s: '1.25', f: frac(5, 4) },
  { s: '2.5', f: frac(5, 2) },
  { s: '0.36', f: frac(9, 25) },
  { s: '4.7', f: frac(47, 10) },
  { s: '0.8', f: frac(4, 5) },
];

function distributiveDecimal(rng: Rng, level: Level, seed: number): Problem {
  const a = pick(rng, SMART_A);
  const minus = rng() < 0.4;
  const b = minus ? randInt(rng, 101, 160) : randInt(rng, 11, 89);
  const c = minus ? b - 100 : 100 - b;
  const swap = !minus && rng() < 0.4; // a×b + c×a 的寫法
  const src = minus ? `${a.s} × ${b} − ${a.s} × ${c}` : swap ? `${a.s} × ${b} + ${c} × ${a.s}` : `${a.s} × ${b} + ${a.s} × ${c}`;
  const v = evalString(src)!;
  const wrongSign = minus ? evalString(`${a.s} × (${b} + ${c})`) : null;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        用簡便方法計算：
        <br />
        <Expr src={src} />
      </p>
    ),
    ...numberAnswer(toNumber(v), {
      diagnose: (x) =>
        wrongSign && Math.abs(x - toNumber(wrongSign)) < 1e-9
          ? { misconception: 'sign-in-distribution', message: `原式是「減」，合起來要寫成 ${a.s} × (${b} − ${c})。` }
          : undefined,
    }),
    hints: [
      `兩項都有「× ${a.s}」，可以用分配律合起來。`,
      `${a.s} × (${b} ${minus ? '−' : '+'} ${c})`,
      `${b} ${minus ? '−' : '+'} ${c} = 100`,
    ],
    solution: (
      <p className="font-mono text-xl">
        {src} = {a.s} × ({b} {minus ? '−' : '+'} {c}) = {a.s} × 100 = <b>{decString(v)}</b>
      </p>
    ),
  };
}

function distributiveFraction(rng: Rng, level: Level, seed: number): Problem {
  if (rng() < 0.5) {
    // p/q × b − p/q × c，b − c 是 q 的倍數
    const q = randInt(rng, 3, 9);
    let p = randInt(rng, 1, q - 1);
    if (gcd(p, q) !== 1) p = 1;
    const c = randInt(rng, 1, 9);
    const m = randInt(rng, 1, 5);
    const b = c + q * m;
    const src = `${p}/${q} × ${b} − ${p}/${q} × ${c}`;
    const v = evalString(src)!;
    const wrong = evalString(`${p}/${q} × (${b} + ${c})`)!;
    return {
      key: problemKey(UNIT_ID, level, seed),
      level,
      prompt: (
        <p>
          用簡便方法計算：
          <br />
          <Expr src={src} />
        </p>
      ),
      ...fractionAnswer(v, {
        diagnose: (x) =>
          fracEq(x, wrong) ? { misconception: 'sign-in-distribution', message: `原式是「減」，要寫成 ${p}/${q} × (${b} − ${c})。` } : undefined,
      }),
      hints: [
        <>兩項都有「× <F n={p} d={q} />」，用分配律合起來。</>,
        <>
          <F n={p} d={q} /> × ({b} − {c}) = <F n={p} d={q} /> × {b - c}
        </>,
      ],
      solution: (
        <p className="font-mono text-xl">
          <F n={p} d={q} /> × ({b} − {c}) = <F n={p} d={q} /> × {b - c} = <b><ShowFrac f={v} mixed /></b>
        </p>
      ),
    };
  }
  // (x/y + z/w) × L
  const pairs: [Fraction, Fraction][] = [
    [frac(1, 2), frac(1, 3)], [frac(1, 4), frac(1, 6)], [frac(2, 3), frac(3, 4)],
    [frac(1, 2), frac(2, 5)], [frac(3, 4), frac(5, 6)], [frac(1, 3), frac(5, 9)],
  ];
  const [x, z] = pick(rng, pairs);
  const L = lcm(x.d, z.d) * randInt(rng, 1, 3);
  const src = `(${x.n}/${x.d} + ${z.n}/${z.d}) × ${L}`;
  const v = evalString(src)!;
  const partial = evalString(`${x.n}/${x.d} × ${L} + ${z.n}/${z.d}`)!;
  const xL = (x.n * L) / x.d;
  const zL = (z.n * L) / z.d;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        用分配律計算：
        <br />
        <Expr src={src} />
      </p>
    ),
    ...fractionAnswer(v, {
      diagnose: (y) =>
        fracEq(y, partial)
          ? { misconception: 'distributive-partial', message: `括號裡的兩個數都要乘 ${L} 喔！` }
          : undefined,
    }),
    hints: [
      `分配律：(a + b) × c = a × c + b × c`,
      <>
        <F n={x.n} d={x.d} /> × {L} + <F n={z.n} d={z.d} /> × {L}
      </>,
      `= ${xL} + ${zL}`,
    ],
    solution: (
      <p className="font-mono text-xl">
        <F n={x.n} d={x.d} /> × {L} + <F n={z.n} d={z.d} /> × {L} = {xL} + {zL} = <b>{xL + zL}</b>
      </p>
    ),
  };
}

const FRIENDS: [string, string][] = [
  ['0.25', '4'], ['1.25', '8'], ['2.5', '4'], ['0.125', '8'], ['2.5', '0.4'], ['0.2', '5'], ['12.5', '0.8'],
];

function associative(rng: Rng, level: Level, seed: number): Problem {
  const [p, q] = pick(rng, FRIENDS);
  const m = tenths(randInt(rng, 11, 99));
  const order = randInt(rng, 0, 2);
  const src = order === 0 ? `${p} × ${m} × ${q}` : order === 1 ? `${m} × ${p} × ${q}` : `${q} × ${m} × ${p}`;
  const v = evalString(src)!;
  const pq = evalString(`${p} × ${q}`)!;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        用簡便方法計算：
        <br />
        <Expr src={src} />
      </p>
    ),
    ...numberAnswer(toNumber(v)),
    hints: ['乘法可以交換位置、也可以換一個順序先算（交換律、結合律）。', `先算 ${p} × ${q} = ${decString(pq)}`],
    solution: (
      <p className="font-mono text-xl">
        {src} = {m} × ({p} × {q}) = {m} × {decString(pq)} = <b>{decString(v)}</b>
      </p>
    ),
  };
}

function whichDistributive(rng: Rng, level: Level, seed: number): Problem {
  const a = randInt(rng, 2, 9);
  const b = randInt(rng, 2, 9);
  let c = randInt(rng, 2, 9);
  if (c === b) c = b === 9 ? 2 : b + 1;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>哪一個算式正確用了<b className="text-sky-700">分配律</b>，把括號外的數分別乘進去？</p>,
    ...choice(rng, [
      { label: <span className="font-mono">{`${a} × (${b} + ${c}) = ${a} × ${b} + ${a} × ${c}`}</span>, correct: true },
      { label: <span className="font-mono">{`${a} × ${b} = ${b} × ${a}`}</span>, message: '這是乘法交換律。' },
      { label: <span className="font-mono">{`(${a} × ${b}) × ${c} = ${a} × (${b} × ${c})`}</span>, message: '這是乘法結合律。' },
      {
        label: <span className="font-mono">{`${a} × (${b} + ${c}) = ${a} × ${b} + ${c}`}</span>,
        misconception: 'distributive-partial',
        message: `這個等式不成立！${a} 要分別乘 ${b} 和 ${c}。`,
      },
    ]),
    hints: ['分配律：a × (b + c) = a × b + a × c', '括號裡的每一個數都要乘到。'],
    solution: (
      <p className="font-mono">
        {a} × ({b} + {c}) = {a} × {b} + {a} × {c}（{a * (b + c)} = {a * b} + {a * c}）
      </p>
    ),
  };
}

function juiceForGroups(rng: Rng, level: Level, seed: number): Problem {
  const groups = randInt(rng, 3, 8);
  const bottles = randInt(rng, 2, 5);
  const water = randInt(rng, 2, 6) / 10;
  const juice = groups * 0.75;
  const totalWater = Number((bottles * water).toFixed(1));
  const total = Number((juice + totalWater).toFixed(2));
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>教室有 {groups} 組，每組帶來 <F n={3} d={4} /> 公升果汁。老師另加 {bottles} 瓶水，每瓶 {water} 公升。果汁和水合起來是多少公升？</p>,
    ...numberAnswer(total, { unit: '公升' }),
    hints: ['先算全部的果汁，再算全部的水。', '四分之三公升可以寫成 0.75 公升。'],
    solution: <p>果汁：{groups} × 0.75 = {juice}（公升）。水：{bottles} × {water} = {totalWater}（公升）。合計 {juice} + {totalWater} = <b>{total}</b>（公升）。</p>,
  };
}

function estimateCost(rng: Rng, level: Level, seed: number): Problem {
  const trays = randInt(rng, 2, 5);
  const first = 20 * randInt(rng, 2, 6) - 1;
  const second = 20 * randInt(rng, 1, 4) + 1;
  const firstRounded = first + 1;
  const secondRounded = second - 1;
  const estimate = trays * firstRounded + secondRounded;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>園遊會要買 {trays} 盤點心，每盤 {first} 元，另買一袋 {second} 元的水果。把每種單價四捨五入到十位，再估算共要多少元？</p>,
    ...numberAnswer(estimate, {
      unit: '元',
      diagnose: (x) => x === trays * first + second
        ? { message: '這是實際總價。這一題要先把兩種單價分別取概數。' }
        : undefined,
    }),
    hints: ['每種單價都看個位數，四捨五入到十位。', `每盤點心約 ${firstRounded} 元，一袋水果約 ${secondRounded} 元。`],
    solution: <p>{trays} 盤點心約 {trays} × {firstRounded} = {trays * firstRounded} 元。再加水果約 {secondRounded} 元，共約 <b>{estimate}</b> 元。</p>,
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [orderProblem, orderProblem, conversionProblem])(rng, level, seed);
  if (level === 2) {
    const problem = pick(makeRng(seed), [mixedProblem, juiceForGroups]);
    return problem(rng, level, seed);
  }
  return pick(rng, [distributiveDecimal, distributiveFraction, associative, whichDistributive, estimateCost])(rng, level, seed);
}

// 讓測試可以確認小數是有限小數
export const __test = { isTerminating, DECIMALS };
