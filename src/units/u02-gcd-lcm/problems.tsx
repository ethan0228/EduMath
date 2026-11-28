import { choice, fractionAnswer, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { F } from '../../components/Frac';
import { frac, gcd, lcm, makeRng, pick, primeFactors, shuffle, simplify, type Rng } from '../../lib/math';

export const UNIT_ID = 'gcd-lcm';

export const misconceptions: Record<string, string> = {
  'gcd-lcm-swap': '把最大公因數和最小公倍數搞混',
  'lcm-is-product': '以為最小公倍數一定是兩數相乘',
  'common-not-greatest': '找到公因數，但不是「最大」的',
  'common-not-least': '找到公倍數，但不是「最小」的',
  'not-coprime': '誤判兩數互質（沒發現共同的因數）',
  'not-simplest': '約分沒有約到最簡分數',
  'missed-number': '三個數的公倍數只考慮了其中兩個數',
};

// ---------------- 短除法（兩個數） ----------------

/** 兩數短除法：一直用共同的質因數去除，直到兩個商互質 */
export function shortDivision2(a: number, b: number): { rows: [number, number, number][]; last: [number, number] } {
  const rows: [number, number, number][] = [];
  let x = a;
  let y = b;
  // gcd 每次至少除以 2，迴圈一定會結束
  while (gcd(x, y) > 1) {
    const p = primeFactors(gcd(x, y))[0];
    rows.push([p, x, y]);
    x /= p;
    y /= p;
  }
  return { rows, last: [x, y] };
}

export function ShortDivision2({ a, b, highlight = false }: { a: number; b: number; highlight?: boolean }) {
  const { rows, last } = shortDivision2(a, b);
  return (
    <div className="inline-flex flex-col font-mono text-xl">
      {rows.map(([p, x, y], i) => (
        <div key={i} className="flex">
          <span className={`w-8 pr-1 text-right ${highlight ? 'font-bold text-sky-700' : 'text-sky-700'}`}>{p}</span>
          <span className="flex gap-4 border-b-2 border-l-2 border-slate-700 px-3">
            <span className="w-10 text-right">{x}</span>
            <span className="w-10 text-right">{y}</span>
          </span>
        </div>
      ))}
      <div className="flex">
        <span className="w-8" />
        <span className={`flex gap-4 px-3 font-bold ${highlight ? 'text-amber-600' : 'text-emerald-700'}`}>
          <span className="w-10 text-right">{last[0]}</span>
          <span className="w-10 text-right">{last[1]}</span>
        </span>
      </div>
    </div>
  );
}

function SDSolution({ a, b, ask }: { a: number; b: number; ask: 'gcd' | 'lcm' }) {
  const { rows, last } = shortDivision2(a, b);
  const left = rows.map((r) => r[0]);
  const g = gcd(a, b);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <ShortDivision2 a={a} b={b} />
      <p>
        {ask === 'gcd' ? (
          <>
            最大公因數 = 左邊相乘 = {left.length ? left.join(' × ') : '1'} = <b>{g}</b>
          </>
        ) : (
          <>
            最小公倍數 = 左邊 × 最下面 = {[...left, ...last].join(' × ')} = <b>{lcm(a, b)}</b>
          </>
        )}
      </p>
    </div>
  );
}

// ---------------- 預先算好的數對（避免無界迴圈） ----------------

function pairs(min: number, max: number, ok: (a: number, b: number) => boolean): [number, number][] {
  const out: [number, number][] = [];
  for (let a = min; a <= max; a++) for (let b = a + 1; b <= max; b++) if (ok(a, b)) out.push([a, b]);
  return out;
}

const L1_GCD = pairs(4, 60, (a, b) => gcd(a, b) >= 2 && b % a !== 0);
const L1_LCM = pairs(2, 30, (a, b) => gcd(a, b) >= 2 && b % a !== 0 && lcm(a, b) <= 120);
const COPRIME = pairs(4, 30, (a, b) => gcd(a, b) === 1 && primeFactors(a).length + primeFactors(b).length >= 3);
const NOT_COPRIME = pairs(4, 30, (a, b) => gcd(a, b) > 1 && b % a !== 0);
const L2_PAIRS = pairs(24, 120, (a, b) => gcd(a, b) >= 4 && b % a !== 0 && lcm(a, b) <= 720);
const REDUCE = pairs(6, 120, (a, b) => gcd(a, b) >= 3 && b % a !== 0);
const DENOMS = pairs(4, 24, (a, b) => gcd(a, b) > 1 && b % a !== 0);
const WORD_GCD = pairs(12, 96, (a, b) => gcd(a, b) >= 3 && gcd(a, b) <= 24 && b % a !== 0);
const BUS = pairs(4, 30, (a, b) => gcd(a, b) > 1 && b % a !== 0 && lcm(a, b) <= 120);

const TRIPLE_POOL = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20];
const TRIPLES: [number, number, number][] = [];
for (let i = 0; i < TRIPLE_POOL.length; i++)
  for (let j = i + 1; j < TRIPLE_POOL.length; j++)
    for (let k = j + 1; k < TRIPLE_POOL.length; k++) {
      const [a, b, c] = [TRIPLE_POOL[i], TRIPLE_POOL[j], TRIPLE_POOL[k]];
      const L = lcm(lcm(a, b), c);
      // 三個數都要「有用」：任兩個的公倍數都不等於答案
      if (L <= 180 && lcm(a, b) !== L && lcm(a, c) !== L && lcm(b, c) !== L) TRIPLES.push([a, b, c]);
    }

// ---------------- 診斷 ----------------

export function diagGcd(a: number, b: number) {
  const g = gcd(a, b);
  const L = lcm(a, b);
  return (x: number) => {
    if (x === L) return { misconception: 'gcd-lcm-swap', message: `${x} 是最小公倍數喔！題目問的是「最大公因數」。` };
    if (x > 0 && Number.isInteger(x) && a % x === 0 && b % x === 0) {
      return { misconception: 'common-not-greatest', message: `${x} 是 ${a} 和 ${b} 的公因數沒錯，但還有更大的！` };
    }
    if (Number.isInteger(x) && x > 0 && (a % x !== 0 || b % x !== 0)) {
      const bad = a % x !== 0 ? a : b;
      return { message: `${bad} ÷ ${x} 除不盡，${x} 不是 ${bad} 的因數。` };
    }
    return g === 1 ? { message: '兩數互質時，最大公因數是 1。' } : undefined;
  };
}

export function diagLcm(a: number, b: number) {
  const g = gcd(a, b);
  const L = lcm(a, b);
  return (x: number) => {
    if (x === g) return { misconception: 'gcd-lcm-swap', message: `${x} 是最大公因數喔！題目問的是「最小公倍數」。` };
    if (x === a * b && g > 1) {
      return { misconception: 'lcm-is-product', message: `${a} × ${b} = ${x} 是公倍數，但不是最小的。${a} 和 ${b} 有公因數 ${g}，不能直接相乘。` };
    }
    if (x > L && x % a === 0 && x % b === 0) {
      return { misconception: 'common-not-least', message: `${x} 是公倍數沒錯，但還有更小的！` };
    }
    if (Number.isInteger(x) && x > 0 && (x % a !== 0 || x % b !== 0)) {
      const bad = x % a !== 0 ? a : b;
      return { message: `${x} ÷ ${bad} 除不盡，${x} 不是 ${bad} 的倍數。` };
    }
    return undefined;
  };
}

const ASK_NAME = { gcd: '最大公因數', lcm: '最小公倍數' } as const;

// ---------------- L1 ----------------

function basicGcdLcm(rng: Rng, level: Level, seed: number): Problem {
  const ask = rng() < 0.5 ? 'gcd' : 'lcm';
  const [a, b] = pick(rng, ask === 'gcd' ? L1_GCD : L1_LCM);
  const ans = ask === 'gcd' ? gcd(a, b) : lcm(a, b);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {a} 和 {b} 的<b className="text-sky-700">{ASK_NAME[ask]}</b>是多少？
      </p>
    ),
    ...numberAnswer(ans, { diagnose: ask === 'gcd' ? diagGcd(a, b) : diagLcm(a, b) }),
    hints:
      ask === 'gcd'
        ? [`公因數：同時能整除 ${a} 和 ${b} 的數。`, `把 ${a} 和 ${b} 的因數都列出來，找共同的、最大的那個。`, '也可以用短除法：左邊的數相乘。']
        : [`公倍數：同時是 ${a} 和 ${b} 的倍數。`, `從 ${b} 的倍數 ${b}、${b * 2}、${b * 3}… 裡，找第一個也是 ${a} 倍數的數。`, '也可以用短除法：左邊 × 最下面。'],
    solution: <SDSolution a={a} b={b} ask={ask} />,
  };
}

function coprimeChoice(rng: Rng, level: Level, seed: number): Problem {
  const [ca, cb] = pick(rng, COPRIME);
  const wrongs = shuffle(rng, NOT_COPRIME).slice(0, 3);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>下面哪一組的兩個數<b className="text-sky-700">互質</b>？</p>,
    ...choice(rng, [
      { label: <span className="font-mono text-2xl">{ca} 和 {cb}</span>, correct: true },
      ...wrongs.map(([a, b]) => ({
        label: (
          <span className="font-mono text-2xl">
            {a} 和 {b}
          </span>
        ),
        misconception: 'not-coprime',
        message: `${a} 和 ${b} 都能被 ${primeFactors(gcd(a, b))[0]} 整除，公因數不只有 1，所以不互質。`,
      })),
    ]),
    hints: ['互質：兩個數的公因數「只有 1」。', '試試看每一組能不能同時被 2、3、5 整除。', '兩個數不一定要是質數才會互質，例如 8 和 9。'],
    solution: (
      <p>
        {ca} 和 {cb} 的公因數只有 1，所以互質。其他組都有比 1 大的公因數。
        <br />
        （互質不是「兩個都是質數」，而是「沒有 1 以外的公因數」。）
      </p>
    ),
  };
}

// ---------------- L2 ----------------

function bigShortDivision(rng: Rng, level: Level, seed: number): Problem {
  const [a, b] = pick(rng, L2_PAIRS);
  const ask = rng() < 0.5 ? 'gcd' : 'lcm';
  const ans = ask === 'gcd' ? gcd(a, b) : lcm(a, b);
  const first = shortDivision2(a, b).rows[0];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        用短除法求 {a} 和 {b} 的<b className="text-sky-700">{ASK_NAME[ask]}</b>。
      </p>
    ),
    ...numberAnswer(ans, { diagnose: ask === 'gcd' ? diagGcd(a, b) : diagLcm(a, b) }),
    hints: [
      '用兩個數「共同的」質因數去除，一直除到兩個商互質為止。',
      `第一步：${a} 和 ${b} 都能被 ${first[0]} 整除。`,
      ask === 'gcd' ? '最大公因數 = 左邊所有的數相乘。' : '最小公倍數 = 左邊所有的數 × 最下面兩個數。',
    ],
    solution: <SDSolution a={a} b={b} ask={ask} />,
  };
}

function reduceFraction(rng: Rng, level: Level, seed: number): Problem {
  const [n, d] = pick(rng, REDUCE);
  const g = gcd(n, d);
  const ans = simplify(frac(n, d));
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把 <F n={n} d={d} /> 約分成<b className="text-sky-700">最簡分數</b>。
      </p>
    ),
    ...fractionAnswer(ans),
    hints: [
      '分子和分母同時除以它們的最大公因數，一次就能約到最簡。',
      `先求 ${n} 和 ${d} 的最大公因數。`,
      `${n} 和 ${d} 的最大公因數是 ${g}。`,
    ],
    solution: (
      <p>
        {n} 和 {d} 的最大公因數是 {g}，
        <F n={n} d={d} /> = <F n={`${n}÷${g}`} d={`${d}÷${g}`} /> = <b><F n={ans.n} d={ans.d} /></b>
      </p>
    ),
  };
}

function commonDenominator(rng: Rng, level: Level, seed: number): Problem {
  const [d1, d2] = pick(rng, DENOMS);
  const n1 = pick(rng, Array.from({ length: d1 - 1 }, (_, i) => i + 1).filter((x) => gcd(x, d1) === 1));
  const n2 = pick(rng, Array.from({ length: d2 - 1 }, (_, i) => i + 1).filter((x) => gcd(x, d2) === 1));
  const L = lcm(d1, d2);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把 <F n={n1} d={d1} /> 和 <F n={n2} d={d2} /> 通分，<b className="text-sky-700">最小</b>的公分母是多少？
      </p>
    ),
    ...numberAnswer(L, {
      diagnose: (x) => {
        if (x === d1 * d2 && gcd(d1, d2) > 1) {
          return { misconception: 'lcm-is-product', message: `${d1} × ${d2} = ${x} 可以當公分母，但不是最小的。最小公分母是兩個分母的最小公倍數。` };
        }
        return diagLcm(d1, d2)(x);
      },
    }),
    hints: ['最小的公分母 = 兩個分母的最小公倍數。', `求 ${d1} 和 ${d2} 的最小公倍數。`],
    solution: (
      <div className="space-y-2">
        <SDSolution a={d1} b={d2} ask="lcm" />
        <p>
          <F n={n1} d={d1} /> = <F n={n1 * (L / d1)} d={L} />，<F n={n2} d={d2} /> = <F n={n2 * (L / d2)} d={L} />
        </p>
      </div>
    ),
  };
}

// ---------------- L3：應用題 ----------------

function shareCandies(rng: Rng, level: Level, seed: number): Problem {
  const [a, b] = pick(rng, WORD_GCD);
  const g = gcd(a, b);
  const [t1, t2] = pick(rng, [
    ['顆糖果', '塊餅乾'],
    ['枝鉛筆', '本筆記本'],
    ['顆蘋果', '顆橘子'],
  ]);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        老師有 {a} {t1}和 {b} {t2}，要平分給一些小朋友，每人拿到的{t1.slice(1)}一樣多、{t2.slice(1)}也一樣多，而且都沒有剩。<b>最多</b>可以分給幾位小朋友？
      </p>
    ),
    ...numberAnswer(g, { unit: '位', diagnose: diagGcd(a, b) }),
    hints: [
      `人數要能同時整除 ${a} 和 ${b} → 是公因數。`,
      '「最多」分給幾人 → 最大公因數。',
      `求 ${a} 和 ${b} 的最大公因數。`,
    ],
    solution: (
      <div className="space-y-2">
        <p>人數必須同時是 {a} 和 {b} 的因數，「最多」→ 求最大公因數。</p>
        <SDSolution a={a} b={b} ask="gcd" />
        <p>
          最多分給 <b>{g}</b> 位，每人 {a / g} {t1}、{b / g} {t2}。
        </p>
      </div>
    ),
  };
}

function busTogether(rng: Rng, level: Level, seed: number): Problem {
  const [a, b] = pick(rng, BUS);
  const L = lcm(a, b);
  const story = pick(rng, [
    { who: ['甲路公車', '乙路公車'], verb: '一班', together: '同時發車', unit: '分鐘' },
    { who: ['紅燈', '藍燈'], verb: '閃一次', together: '同時閃', unit: '秒' },
  ]);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {story.who[0]}每 {a} {story.unit}{story.verb}，{story.who[1]}每 {b} {story.unit}{story.verb}。剛剛它們{story.together}，<b>至少</b>再過幾{story.unit}，又會{story.together}？
      </p>
    ),
    ...numberAnswer(L, { unit: story.unit, diagnose: diagLcm(a, b) }),
    hints: [
      `時間要同時是 ${a} 和 ${b} 的倍數 → 公倍數。`,
      '「至少」多久後再一起 → 最小公倍數。',
      `求 ${a} 和 ${b} 的最小公倍數。`,
    ],
    solution: (
      <div className="space-y-2">
        <p>再一起的時間要同時是 {a} 和 {b} 的倍數，「至少」→ 求最小公倍數。</p>
        <SDSolution a={a} b={b} ask="lcm" />
        <p>
          至少再過 <b>{L}</b> {story.unit}。
        </p>
      </div>
    ),
  };
}

function tileSize(rng: Rng, level: Level, seed: number): Problem {
  const [a, b] = pick(rng, WORD_GCD);
  const g = gcd(a, b);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一面牆長 {b} 公分、寬 {a} 公分，要貼上同樣大小的正方形磁磚，磁磚不能切割，而且要剛好貼滿。磁磚的邊長<b>最長</b>是幾公分？
      </p>
    ),
    ...numberAnswer(g, { unit: '公分', diagnose: diagGcd(a, b) }),
    hints: [
      `磁磚邊長要能整除 ${a}，也要能整除 ${b}。`,
      '「最長」的邊長 → 最大公因數。',
      `求 ${a} 和 ${b} 的最大公因數。`,
    ],
    solution: (
      <div className="space-y-2">
        <SDSolution a={a} b={b} ask="gcd" />
        <p>
          邊長最長 <b>{g}</b> 公分，一共需要 {a / g} × {b / g} = {(a / g) * (b / g)} 塊。
        </p>
      </div>
    ),
  };
}

function threeLights(rng: Rng, level: Level, seed: number): Problem {
  const [a, b, c] = pick(rng, TRIPLES);
  const L = lcm(lcm(a, b), c);
  const partial = [lcm(a, b), lcm(a, c), lcm(b, c)];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        三盞燈分別每 {a} 秒、{b} 秒、{c} 秒閃一次。剛剛三盞燈同時閃，<b>至少</b>再過幾秒，三盞燈又會同時閃？
      </p>
    ),
    ...numberAnswer(L, {
      unit: '秒',
      diagnose: (x) => {
        if (partial.includes(x)) return { misconception: 'missed-number', message: `${x} 只是其中兩盞燈的公倍數，第三盞燈也要一起算！` };
        if (x === a * b * c) return { misconception: 'lcm-is-product', message: `${a} × ${b} × ${c} = ${x} 是公倍數，但不是最小的。` };
        if (x > L && x % a === 0 && x % b === 0 && x % c === 0) return { misconception: 'common-not-least', message: `${x} 是公倍數，但還有更小的！` };
        const bad = [a, b, c].find((k) => x % k !== 0);
        return bad ? { message: `${x} 不是 ${bad} 的倍數。` } : undefined;
      },
    }),
    hints: [
      `要同時是 ${a}、${b}、${c} 的倍數 → 求三個數的最小公倍數。`,
      `先求 ${a} 和 ${b} 的最小公倍數是 ${lcm(a, b)}。`,
      `再求 ${lcm(a, b)} 和 ${c} 的最小公倍數。`,
    ],
    solution: (
      <p>
        {a} 和 {b} 的最小公倍數是 {lcm(a, b)}；{lcm(a, b)} 和 {c} 的最小公倍數是 <b>{L}</b>。
        <br />
        所以至少再過 {L} 秒。
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [basicGcdLcm, basicGcdLcm, coprimeChoice])(rng, level, seed);
  if (level === 2) return pick(rng, [bigShortDivision, reduceFraction, commonDenominator])(rng, level, seed);
  return pick(rng, [shareCandies, busTogether, tileSize, threeLights])(rng, level, seed);
}
