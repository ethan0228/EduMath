import type { ReactNode } from 'react';
import { choice, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { makeRng, pick, randInt, shuffle, type Rng } from '../../lib/math';

export const UNIT_ID = 'proportion';

export const misconceptions: Record<string, string> = {
  'increasing-is-proportional': '以為兩個量一起變大，商就會一樣',
  'additive-vs-multiplicative': '把「乘幾倍」的關係當成「加多少」（或反過來）',
  'sum-diff-confused': '把「和不變」和「差不變」弄混',
  'product-quotient-confused': '把「積不變」和「商不變」弄混',
  'constant-wrong': '算錯固定的數（例如用乘法代替除法）',
  'missed-proportional': '沒有看出每一欄的商都一樣',
  'age-diff-changes': '以為過了幾年，年齡差也會改變',
  'total-changes': '以為互相給來給去，總數會改變',
};

// ---------------- 關係 ----------------

export type RelKind = 'sum' | 'diff' | 'prod' | 'prop';

export const KIND_NAME: Record<RelKind, string> = {
  sum: '和不變',
  diff: '差不變',
  prod: '積不變',
  prop: '商不變',
};

export function relY(kind: RelKind, c: number, x: number): number {
  if (kind === 'sum') return c - x;
  if (kind === 'diff') return x + c;
  if (kind === 'prod') return c / x;
  return c * x;
}

export function formulaOf(kind: RelKind, c: number): string {
  if (kind === 'sum') return `x + y = ${c}`;
  if (kind === 'diff') return `y − x = ${c}`;
  if (kind === 'prod') return `x × y = ${c}`;
  return `y = ${c} × x`;
}

function invariantText(kind: RelKind, c: number): string {
  if (kind === 'sum') return `每一欄 x + y 都是 ${c}（和不變）。`;
  if (kind === 'diff') return `每一欄 y − x 都是 ${c}（差不變）。`;
  if (kind === 'prod') return `每一欄 x × y 都是 ${c}（積不變）。`;
  return `每一欄 y ÷ x 都是 ${c}（商不變）。`;
}

/**
 * 學生的答案如果剛好符合「用第一欄猜成別種關係」的結果，就判斷是哪一種弄混。
 */
export function diagnoseFit(kind: RelKind, first: [number, number], x: number, v: number) {
  const [x0, y0] = first;
  const fits: Record<RelKind, number> = {
    sum: x0 + y0 - x,
    diff: x + (y0 - x0),
    prop: (y0 / x0) * x,
    prod: (x0 * y0) / x,
  };
  const right = fits[kind];
  for (const k of ['sum', 'diff', 'prop', 'prod'] as RelKind[]) {
    if (k === kind || Math.abs(fits[k] - right) < 1e-9 || Math.abs(fits[k] - v) > 1e-9) continue;
    const additive = (r: RelKind) => r === 'sum' || r === 'diff';
    if (additive(kind) !== additive(k)) {
      return {
        misconception: 'additive-vs-multiplicative',
        message: additive(kind)
          ? `這個表是「${KIND_NAME[kind]}」，是用加減的關係，不是乘幾倍。${invariantText(kind, kind === 'sum' ? x0 + y0 : y0 - x0)}`
          : `這個表不是每次加同一個數，而是「${KIND_NAME[kind]}」。${invariantText(kind, kind === 'prod' ? x0 * y0 : y0 / x0)}`,
      };
    }
    if (additive(kind)) {
      return { misconception: 'sum-diff-confused', message: `看清楚：是 x 和 y 的「${kind === 'sum' ? '和' : '差'}」不變喔！` };
    }
    return { misconception: 'product-quotient-confused', message: `看清楚：是 x 和 y 的「${kind === 'prod' ? '積' : '商'}」不變喔！` };
  }
  return undefined;
}

// ---------------- 情境 ----------------

interface Ctx {
  kind: RelKind;
  xLabel: string;
  yLabel: string;
  intro: (c: number) => string;
  constant: (rng: Rng) => number;
  xs: (rng: Rng, c: number, n: number) => number[];
}

function distinctSorted(rng: Rng, pool: number[], n: number): number[] {
  return shuffle(rng, pool)
    .slice(0, n)
    .sort((a, b) => a - b);
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const divisors = (c: number) => range(1, c).filter((d) => c % d === 0);

const CONTEXTS: Ctx[] = [
  {
    kind: 'sum',
    xLabel: '長（公分）',
    yLabel: '寬（公分）',
    intro: (c) => `周長 ${2 * c} 公分的長方形，長和寬的關係如下：`,
    constant: (rng) => randInt(rng, 10, 20),
    xs: (rng, c, n) => distinctSorted(rng, range(1, c - 1), n),
  },
  {
    kind: 'sum',
    xLabel: '姊姊的貼紙（張）',
    yLabel: '妹妹的貼紙（張）',
    intro: (c) => `姊妹兩人一共有 ${c} 張貼紙，可能的分法如下：`,
    constant: (rng) => randInt(rng, 12, 24),
    xs: (rng, c, n) => distinctSorted(rng, range(1, c - 1), n),
  },
  {
    kind: 'diff',
    xLabel: '妹妹（歲）',
    yLabel: '哥哥（歲）',
    intro: (c) => `哥哥比妹妹大 ${c} 歲，兩人的年齡如下：`,
    constant: (rng) => randInt(rng, 2, 9),
    xs: (rng, _c, n) => {
      const start = randInt(rng, 1, 8);
      return range(start, start + n - 1);
    },
  },
  {
    kind: 'diff',
    xLabel: '弟弟存的錢（元）',
    yLabel: '哥哥存的錢（元）',
    intro: (c) => `哥哥一直都比弟弟多存 ${c} 元：`,
    constant: (rng) => randInt(rng, 3, 9) * 10,
    xs: (rng, _c, n) => distinctSorted(rng, range(1, 12).map((v) => v * 10), n),
  },
  {
    kind: 'prod',
    xLabel: '長（公分）',
    yLabel: '寬（公分）',
    intro: (c) => `面積 ${c} 平方公分的長方形，長和寬的關係如下：`,
    constant: (rng) => pick(rng, [12, 18, 24, 36, 48, 60]),
    xs: (rng, c, n) => distinctSorted(rng, divisors(c), n),
  },
  {
    kind: 'prod',
    xLabel: '人數（人）',
    yLabel: '每人分到（顆）',
    intro: (c) => `${c} 顆糖平分給大家，人數和每人分到的顆數如下：`,
    constant: (rng) => pick(rng, [24, 36, 48, 60]),
    xs: (rng, c, n) => distinctSorted(rng, divisors(c).filter((d) => d > 1 && d < c), n),
  },
  {
    kind: 'prop',
    xLabel: '鉛筆（枝）',
    yLabel: '總價（元）',
    intro: (c) => `每枝鉛筆 ${c} 元，買的枝數和總價如下：`,
    constant: (rng) => randInt(rng, 3, 15),
    xs: (rng, _c, n) => distinctSorted(rng, range(1, 10), n),
  },
  {
    kind: 'prop',
    xLabel: '時間（分）',
    yLabel: '距離（公尺）',
    intro: (c) => `小美每分鐘走 ${c} 公尺，走的時間和距離如下：`,
    constant: (rng) => pick(rng, [40, 50, 60, 70, 80]),
    xs: (rng, _c, n) => distinctSorted(rng, range(1, 10), n),
  },
];

/** 關係表：values 裡的 null 會顯示成 □ */
export function RelTable({ xLabel, yLabel, xs, ys }: { xLabel: string; yLabel: string; xs: (number | null)[]; ys: (number | null)[] }) {
  const cell = 'border-2 border-slate-300 px-2 py-1.5 text-center font-mono text-xl';
  const show = (v: number | null) => (v === null ? <b className="text-sky-600">□</b> : v);
  return (
    <table className="mx-auto my-2 border-collapse text-base">
      <tbody>
        <tr>
          <th className={`${cell} bg-sky-50 font-sans text-sm`}>{xLabel}</th>
          {xs.map((x, i) => (
            <td key={i} className={cell}>
              {show(x)}
            </td>
          ))}
        </tr>
        <tr>
          <th className={`${cell} bg-amber-50 font-sans text-sm`}>{yLabel}</th>
          {ys.map((y, i) => (
            <td key={i} className={cell}>
              {show(y)}
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}

const Mono = ({ children }: { children: ReactNode }) => <span className="font-mono">{children}</span>;

function setup(rng: Rng, n: number, kinds?: RelKind[]) {
  const pool = kinds ? CONTEXTS.filter((c) => kinds.includes(c.kind)) : CONTEXTS;
  const ctx = pick(rng, pool);
  const c = ctx.constant(rng);
  const xs = ctx.xs(rng, c, n);
  const ys = xs.map((x) => relY(ctx.kind, c, x));
  return { ctx, c, xs, ys };
}

// ---------------- L1 ----------------

function missingValue(rng: Rng, level: Level, seed: number): Problem {
  const { ctx, c, xs, ys } = setup(rng, 4);
  const h = randInt(rng, 2, xs.length - 1);
  const ans = ys[h];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <div>
        <p>{ctx.intro(c)}</p>
        <RelTable xLabel={ctx.xLabel} yLabel={ctx.yLabel} xs={xs} ys={ys.map((y, i) => (i === h ? null : y))} />
        <p>□ 是多少？</p>
      </div>
    ),
    ...numberAnswer(ans, { diagnose: (v) => diagnoseFit(ctx.kind, [xs[0], ys[0]], xs[h], v) }),
    hints: [
      '先看已知的欄：x 和 y 之間，什麼一直不變？',
      invariantText(ctx.kind, c),
      <>
        用 <Mono>{formulaOf(ctx.kind, c)}</Mono> 算 x = {xs[h]} 的時候。
      </>,
    ],
    solution: (
      <p>
        {invariantText(ctx.kind, c)}
        <br />
        <Mono>{formulaOf(ctx.kind, c)}</Mono>，x = {xs[h]} 時 y = <b>{ans}</b>
      </p>
    ),
  };
}

function whichInvariant(rng: Rng, level: Level, seed: number): Problem {
  const { ctx, c, xs, ys } = setup(rng, 4);
  const kinds: RelKind[] = ['sum', 'diff', 'prod', 'prop'];
  const tagFor = (k: RelKind): { misconception?: string; message: string } => {
    const truth = invariantText(ctx.kind, c);
    if (ctx.kind === 'diff' && k === 'prop') return { misconception: 'increasing-is-proportional', message: `兩個量一起變大，兩數相除的答案不一定相同。${truth}` };
    const add = (r: RelKind) => r === 'sum' || r === 'diff';
    if (add(k) !== add(ctx.kind)) return { misconception: 'additive-vs-multiplicative', message: truth };
    if (add(k)) return { misconception: 'sum-diff-confused', message: truth };
    return { misconception: 'product-quotient-confused', message: truth };
  };
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <div>
        <p>{ctx.intro(c)}</p>
        <RelTable xLabel={ctx.xLabel} yLabel={ctx.yLabel} xs={xs} ys={ys} />
        <p>x 和 y 是哪一種關係？</p>
      </div>
    ),
    ...choice(
      rng,
      kinds.map((k) => ({ label: KIND_NAME[k], correct: k === ctx.kind, ...(k === ctx.kind ? {} : tagFor(k)) })),
      { shuffled: false },
    ),
    hints: ['每一欄都算算看：x + y、y − x、x × y、y ÷ x，哪一個每次都一樣？', `第一欄：x = ${xs[0]}、y = ${ys[0]}，第二欄：x = ${xs[1]}、y = ${ys[1]}。`],
    solution: <p>{invariantText(ctx.kind, c)}所以是「{KIND_NAME[ctx.kind]}」。</p>,
  };
}

// ---------------- L2 ----------------

interface FormulaOption {
  text: string;
  holds: (x: number, y: number) => boolean;
  misconception?: string;
}

function formulaOptions(kind: RelKind, c: number, x0: number, y0: number): FormulaOption[] {
  const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  if (kind === 'prop') {
    return [
      { text: `y = ${c} × x`, holds: (x, y) => eq(y, c * x) },
      { text: `y = x + ${y0 - x0}`, holds: (x, y) => eq(y, x + y0 - x0), misconception: 'additive-vs-multiplicative' },
      { text: `x = ${c} × y`, holds: (x, y) => eq(x, c * y), misconception: 'constant-wrong' },
      { text: `x × y = ${c}`, holds: (x, y) => eq(x * y, c), misconception: 'product-quotient-confused' },
    ];
  }
  if (kind === 'diff') {
    return [
      { text: `y = x + ${c}`, holds: (x, y) => eq(y, x + c) },
      { text: `y = ${c} × x`, holds: (x, y) => eq(y, c * x), misconception: 'increasing-is-proportional' },
      { text: `x + y = ${c}`, holds: (x, y) => eq(x + y, c), misconception: 'sum-diff-confused' },
      { text: `y = x − ${c}`, holds: (x, y) => eq(y, x - c), misconception: 'constant-wrong' },
    ];
  }
  if (kind === 'sum') {
    return [
      { text: `x + y = ${c}`, holds: (x, y) => eq(x + y, c) },
      { text: `y − x = ${c}`, holds: (x, y) => eq(y - x, c), misconception: 'sum-diff-confused' },
      { text: `x × y = ${c}`, holds: (x, y) => eq(x * y, c), misconception: 'additive-vs-multiplicative' },
      { text: `y = ${c} × x`, holds: (x, y) => eq(y, c * x), misconception: 'additive-vs-multiplicative' },
    ];
  }
  return [
    { text: `x × y = ${c}`, holds: (x, y) => eq(x * y, c) },
    { text: `x + y = ${c}`, holds: (x, y) => eq(x + y, c), misconception: 'additive-vs-multiplicative' },
    { text: `y = ${c} × x`, holds: (x, y) => eq(y, c * x), misconception: 'product-quotient-confused' },
    { text: `y ÷ x = ${c}`, holds: (x, y) => eq(y / x, c), misconception: 'product-quotient-confused' },
  ];
}

function chooseFormula(rng: Rng, level: Level, seed: number): Problem {
  const { ctx, c, xs, ys } = setup(rng, 4);
  const opts = formulaOptions(ctx.kind, c, xs[0], ys[0]);
  // 去掉文字重複或「每一欄都成立」的干擾選項（例如 y = x + 0）
  const seen = new Set<string>();
  const clean = opts.filter((o, i) => {
    if (seen.has(o.text)) return false;
    seen.add(o.text);
    return i === 0 || !xs.every((x, j) => o.holds(x, ys[j]));
  });
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <div>
        <p>{ctx.intro(c)}</p>
        <RelTable xLabel={ctx.xLabel} yLabel={ctx.yLabel} xs={xs} ys={ys} />
        <p>
          用 x 表示{ctx.xLabel.replace(/（.*）/, '')}、y 表示{ctx.yLabel.replace(/（.*）/, '')}，哪一個式子正確？
        </p>
      </div>
    ),
    ...choice(
      rng,
      clean.map((o, i) => {
        if (i === 0) return { label: <Mono>{o.text}</Mono>, correct: true };
        const bad = xs.findIndex((x, j) => !o.holds(x, ys[j]));
        return {
          label: <Mono>{o.text}</Mono>,
          misconception: o.misconception,
          message:
            bad === 0
              ? `代入第 1 欄 x = ${xs[0]}、y = ${ys[0]}，這個式子就不成立了。`
              : `第 1 欄成立，但代入第 ${bad + 1} 欄 x = ${xs[bad]}、y = ${ys[bad]} 就不成立了。每一欄都要檢查！`,
        };
      }),
    ),
    hints: ['把每個式子代入表格的每一欄檢查，全部都成立才算對。', invariantText(ctx.kind, c)],
    solution: (
      <p>
        {invariantText(ctx.kind, c)}所以 <Mono>{clean[0].text}</Mono>。
      </p>
    ),
  };
}

function computeY(rng: Rng, level: Level, seed: number): Problem {
  const { ctx, c, xs, ys } = setup(rng, 3);
  // 新的 x：不在表中，而且 y 要是正整數
  let candidates: number[];
  if (ctx.kind === 'prod') candidates = divisors(c).filter((d) => !xs.includes(d) && d < c);
  else if (ctx.kind === 'sum') candidates = range(1, c - 1).filter((d) => !xs.includes(d));
  else candidates = range(11, 25).map((v) => (ctx.xLabel.includes('元') ? v * 10 : v)).filter((d) => !xs.includes(d));
  const x = candidates.length > 0 ? pick(rng, candidates) : xs[xs.length - 1] + 1;
  const ans = relY(ctx.kind, c, x);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <div>
        <p>{ctx.intro(c)}</p>
        <RelTable xLabel={ctx.xLabel} yLabel={ctx.yLabel} xs={xs} ys={ys} />
        <p>
          照這個關係，當 x = <b>{x}</b> 時，y 是多少？
        </p>
      </div>
    ),
    ...numberAnswer(ans, { diagnose: (v) => diagnoseFit(ctx.kind, [xs[0], ys[0]], x, v) }),
    hints: [invariantText(ctx.kind, c), <>用式子表示：<Mono>{formulaOf(ctx.kind, c)}</Mono></>, `把 x = ${x} 代進去。`],
    solution: (
      <p>
        <Mono>{formulaOf(ctx.kind, c)}</Mono>，x = {x} 時 y = <b>{ans}</b>
      </p>
    ),
  };
}

interface Scenario {
  text: string;
  xLabel: string;
  yLabel: string;
  xs: number[];
  ys: number[];
  proportional: boolean;
  why: string;
}

function makeScenario(rng: Rng): Scenario {
  const kind = pick(rng, ['price', 'walk', 'water', 'age', 'taxi', 'square', 'area'] as const);
  if (kind === 'price' || kind === 'walk' || kind === 'water') {
    const k = kind === 'walk' ? pick(rng, [50, 60, 70]) : randInt(rng, 3, 15);
    const xs = distinctSorted(rng, range(1, 9), 4);
    const meta = {
      price: { text: `每本筆記本 ${k} 元，本數和總價：`, x: '本數', y: '總價（元）' },
      walk: { text: `用固定速度走路，時間和距離：`, x: '時間（分）', y: '距離（公尺）' },
      water: { text: `水龍頭每分鐘流出 ${k} 公升水：`, x: '時間（分）', y: '水量（公升）' },
    }[kind];
    return {
      text: meta.text,
      xLabel: meta.x,
      yLabel: meta.y,
      xs,
      ys: xs.map((x) => k * x),
      proportional: true,
      why: `每一欄 y ÷ x 都是 ${k}；x 變成幾倍，y 也變成幾倍，所以商不變。`,
    };
  }
  if (kind === 'age') {
    const d = randInt(rng, 2, 8);
    const start = randInt(rng, 3, 9);
    const xs = range(start, start + 3);
    return {
      text: `姊姊比弟弟大 ${d} 歲：`,
      xLabel: '弟弟（歲）',
      yLabel: '姊姊（歲）',
      xs,
      ys: xs.map((x) => x + d),
      proportional: false,
      why: `兩人一起長大，但 y ÷ x 不固定（${xs[0] + d} ÷ ${xs[0]} 和 ${xs[1] + d} ÷ ${xs[1]} 不一樣），固定的是兩人的年齡差。`,
    };
  }
  if (kind === 'taxi') {
    const base = pick(rng, [70, 80, 85, 90]);
    const per = pick(rng, [20, 25, 30]);
    const xs = [1, 2, 3, 4];
    return {
      text: `搭計程車一上車先付 ${base} 元，之後每多走 1 公里就加 ${per} 元。`,
      xLabel: '加跑的公里數',
      yLabel: '車資（元）',
      xs,
      ys: xs.map((x) => base + per * x),
      proportional: false,
      why: `公里數變成 2 倍時，車資沒有變成 2 倍（${base + per} 元 → ${base + 2 * per} 元），因為一上車就要先付一筆錢。`,
    };
  }
  if (kind === 'square') {
    const xs = [1, 2, 3, 4];
    return {
      text: '正方形的邊長和面積：',
      xLabel: '邊長（公分）',
      yLabel: '面積（平方公分）',
      xs,
      ys: xs.map((x) => x * x),
      proportional: false,
      why: '邊長變成 2 倍，面積變成 4 倍，相除的答案不一樣。',
    };
  }
  const c = pick(rng, [24, 36]);
  const xs = distinctSorted(rng, divisors(c).filter((d) => d > 1 && d < c), 4);
  return {
    text: `面積 ${c} 平方公分的長方形，長和寬：`,
    xLabel: '長（公分）',
    yLabel: '寬（公分）',
    xs,
    ys: xs.map((x) => c / x),
    proportional: false,
    why: `長變大時寬變小，x × y 一直是 ${c}，固定的是長乘寬的結果。`,
  };
}

function isProportional(rng: Rng, level: Level, seed: number): Problem {
  const s = makeScenario(rng);
  const increasing = s.ys[1] > s.ys[0];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <div>
        <p>{s.text}</p>
        <RelTable xLabel={s.xLabel} yLabel={s.yLabel} xs={s.xs} ys={s.ys} />
        <p>每一欄都用下面的數除以上面的數。得到的商都一樣嗎？</p>
      </div>
    ),
    ...choice(
      rng,
      [
        {
          label: '商都一樣',
          correct: s.proportional,
          ...(s.proportional ? {} : { misconception: increasing ? 'increasing-is-proportional' : undefined, message: s.why }),
        },
        {
          label: '商不一樣',
          correct: !s.proportional,
          ...(s.proportional ? { misconception: 'missed-proportional', message: s.why } : {}),
        },
      ],
      { shuffled: false },
    ),
    hints: ['如果每一份都一樣多，份數加倍，總量也會加倍。', '每一欄算算看 y ÷ x，是不是都一樣？'],
    solution: <p>{s.why}</p>,
  };
}

// ---------------- L3 ----------------

function proportionWord(rng: Rng, level: Level, seed: number): Problem {
  const t = pick(rng, [
    { k: () => randInt(rng, 25, 35), x: '公升', y: '元', fwd: (x1: number, y1: number, x2: number) => `${x1} 公升汽油要 ${y1} 元，${x2} 公升要多少元？`, back: (x1: number, y1: number, y2: number) => `${x1} 公升汽油要 ${y1} 元，${y2} 元可以買幾公升？` },
    { k: () => randInt(rng, 4, 12) * 10, x: '公尺', y: '元', fwd: (x1: number, y1: number, x2: number) => `${x1} 公尺的布賣 ${y1} 元，${x2} 公尺要多少元？`, back: (x1: number, y1: number, y2: number) => `${x1} 公尺的布賣 ${y1} 元，${y2} 元可以買幾公尺？` },
    { k: () => randInt(rng, 5, 8) * 10, x: '分鐘', y: '公尺', fwd: (x1: number, y1: number, x2: number) => `小美走路的速度固定，${x1} 分鐘走了 ${y1} 公尺，${x2} 分鐘可以走幾公尺？`, back: (x1: number, y1: number, y2: number) => `小美走路的速度固定，${x1} 分鐘走了 ${y1} 公尺，走 ${y2} 公尺要幾分鐘？` },
    { k: () => randInt(rng, 8, 20), x: '分鐘', y: '張', fwd: (x1: number, y1: number, x2: number) => `一台印表機 ${x1} 分鐘印了 ${y1} 張，照這樣的速度，${x2} 分鐘可以印幾張？`, back: (x1: number, y1: number, y2: number) => `一台印表機 ${x1} 分鐘印了 ${y1} 張，照這樣的速度，印 ${y2} 張要幾分鐘？` },
  ]);
  const k = t.k();
  const x1 = randInt(rng, 2, 9);
  let x2 = randInt(rng, 3, 20);
  if (x2 === x1) x2 += 1;
  const y1 = k * x1;
  const y2 = k * x2;
  const backwards = rng() < 0.35;
  const ans = backwards ? x2 : y2;
  const unitAns = backwards ? t.x : t.y;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>{backwards ? t.back(x1, y1, y2) : t.fwd(x1, y1, x2)}</p>,
    ...numberAnswer(ans, {
      unit: unitAns,
      diagnose: (v) => {
        if (!backwards && v === y1 + (x2 - x1)) {
          return { misconception: 'additive-vs-multiplicative', message: `不是多 ${x2 - x1} ${t.x}就多 ${x2 - x1} ${t.y}！先求出 1 ${t.x}是多少${t.y}。` };
        }
        if (!backwards && v === y1 * x2) {
          return { misconception: 'constant-wrong', message: `要先算 1 ${t.x}是多少：${y1} ÷ ${x1} = ${k}，再乘 ${x2}。` };
        }
        if (backwards && v === y2 * k) {
          return { misconception: 'constant-wrong', message: `把 ${y2} ${t.y} 除以每一份的量，就知道有幾份：${y2} ÷ ${k}。` };
        }
        if (backwards && v === y2 - (y1 - x1)) {
          return { misconception: 'additive-vs-multiplicative', message: '先算每一份是多少，再算一共有幾份。' };
        }
        return undefined;
      },
    }),
    hints: [
      '先想一想：每一份都一樣多嗎？',
      `先求 1 ${t.x}是多少${t.y}：${y1} ÷ ${x1} = ${k}`,
      backwards ? `${y2} ÷ ${k} = ？` : `${k} × ${x2} = ？`,
    ],
    solution: (
      <p>
        1 {t.x}是 {y1} ÷ {x1} = {k}（{t.y}）
        <br />
        {backwards ? `${y2} ÷ ${k} = ` : `${k} × ${x2} = `}
        <b>{ans}</b>（{unitAns}）
      </p>
    ),
  };
}

function ageProblem(rng: Rng, level: Level, seed: number): Problem {
  const variant = pick(rng, ['when', 'diff', 'total'] as const);
  if (variant === 'when') {
    const d = randInt(rng, 2, 8);
    const b = randInt(rng, 3, 10);
    const a = b + d;
    const m = b + randInt(rng, 3, 20);
    const ans = m + d;
    const scaled = (m * a) / b;
    return {
      key: problemKey(UNIT_ID, level, seed),
      level,
      prompt: <p>今年哥哥 {a} 歲，妹妹 {b} 歲。當妹妹 {m} 歲時，哥哥幾歲？</p>,
      ...numberAnswer(ans, {
        unit: '歲',
        diagnose: (v) =>
          Math.abs(v - scaled) < 1e-9
            ? { misconception: 'age-diff-changes', message: '年齡不會變成幾倍！兩人的年齡差永遠不變。' }
            : v === m - d
              ? { misconception: 'constant-wrong', message: `哥哥比妹妹大，要加 ${d} 歲。` }
              : undefined,
      }),
      hints: ['兩個人每年都長 1 歲，年齡差會變嗎？', `年齡差 = ${a} − ${b} = ${d}`, `${m} + ${d} = ？`],
      solution: (
        <p>
          年齡差永遠是 {a} − {b} = {d}（差不變），{m} + {d} = <b>{ans}</b>（歲）
        </p>
      ),
    };
  }
  if (variant === 'diff') {
    const f = randInt(rng, 30, 45);
    const s = randInt(rng, 6, 12);
    const n = randInt(rng, 3, 15);
    const ans = f - s;
    return {
      key: problemKey(UNIT_ID, level, seed),
      level,
      prompt: <p>今年爸爸 {f} 歲，小明 {s} 歲。{n} 年後，爸爸比小明大幾歲？</p>,
      ...numberAnswer(ans, {
        unit: '歲',
        diagnose: (v) =>
          [ans + n, ans - n, ans + 2 * n].includes(v)
            ? { misconception: 'age-diff-changes', message: `${n} 年後兩人都長了 ${n} 歲，年齡差不會改變！` }
            : undefined,
      }),
      hints: ['兩個人每年都長 1 歲。', `${n} 年後：爸爸 ${f + n} 歲、小明 ${s + n} 歲。`],
      solution: (
        <p>
          年齡差不變：{f} − {s} = <b>{ans}</b>（歲）。{n} 年後也是 {f + n} − {s + n} = {ans}。
        </p>
      ),
    };
  }
  const a = randInt(rng, 15, 40);
  const b = randInt(rng, 5, 30);
  const t = randInt(rng, 2, Math.min(9, a - 1));
  const ans = a + b;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        姊姊有 {a} 張貼紙，妹妹有 {b} 張。姊姊送給妹妹 {t} 張後，兩人<b>一共</b>有幾張？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '張',
      diagnose: (v) =>
        v === ans - t || v === ans + t
          ? { misconception: 'total-changes', message: '貼紙只是從姊姊手上換到妹妹手上，兩人的總數不變！' }
          : undefined,
    }),
    hints: ['送來送去，貼紙有變多或變少嗎？', `送之後：姊姊 ${a - t} 張、妹妹 ${b + t} 張。`],
    solution: (
      <p>
        和不變：{a} + {b} = <b>{ans}</b>（張）。送之後也是 {a - t} + {b + t} = {ans}。
      </p>
    ),
  };
}

function symbolProblem(rng: Rng, level: Level, seed: number): Problem {
  const k = randInt(rng, 3, 15);
  const x = randInt(rng, 3, 20);
  const Y = k * x;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        買 x 枝原子筆的總價是 y 元，關係式是 <Mono>y = {k} × x</Mono>。
        <br />
        總價是 {Y} 元時，買了幾枝？
      </p>
    ),
    ...numberAnswer(x, {
      unit: '枝',
      diagnose: (v) =>
        v === Y * k
          ? { misconception: 'constant-wrong', message: `已知 y 求 x，要用除法：x = ${Y} ÷ ${k}。` }
          : v === Y - k
            ? { misconception: 'additive-vs-multiplicative', message: `式子是「${k} 乘 x」，不是「${k} 加 x」。` }
            : undefined,
    }),
    hints: [<>把 y = {Y} 代入：<Mono>{Y} = {k} × x</Mono></>, `x = ${Y} ÷ ${k}`],
    solution: (
      <p>
        <Mono>
          {Y} = {k} × x
        </Mono>
        ，x = {Y} ÷ {k} = <b>{x}</b>（枝）
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [missingValue, missingValue, whichInvariant])(rng, level, seed);
  if (level === 2) return pick(rng, [chooseFormula, computeY, isProportional])(rng, level, seed);
  return pick(rng, [proportionWord, proportionWord, ageProblem, symbolProblem])(rng, level, seed);
}
