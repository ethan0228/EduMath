import { choice, fractionAnswer, numberAnswer, type ChoiceOption } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { F, ShowFrac } from '../../components/Frac';
import { fmt, frac, gcd, makeRng, pick, randInt, simplify, type Rng } from '../../lib/math';

export const UNIT_ID = 'ratio';

export const misconceptions: Record<string, string> = {
  'ratio-flipped': '把比的前項和後項弄反（比值算成 後項 ÷ 前項）',
  'additive-thinking': '以為前項、後項「加上同一個數」比會相等',
  'one-side-only': '只把前項或後項其中一個乘（除）以同一個數',
  'wrong-part-whole': '按比分配時用「一份比另一份」，沒有用「部分比全部」',
  'not-simplest': '比沒有化成最簡整數比',
  'numerator-only': '分數的比只拿分子來比，忽略了分母',
};

/** 隨機取一對互質、且不相等的正整數 */
function coprimePair(rng: Rng, max: number): [number, number] {
  for (let i = 0; i < 50; i++) {
    const a = randInt(rng, 1, max);
    const b = randInt(rng, 1, max);
    if (a !== b && gcd(a, b) === 1) return [a, b];
  }
  return [2, 3];
}

const sameRatio = (a: number, b: number, c: number, d: number) => a * d === b * c;

const R = ({ a, b }: { a: number | string; b: number | string }) => (
  <span className="font-mono">
    {a} : {b}
  </span>
);

/** 去掉重複或和正確答案等值的選項（迴圈有上限） */
function distinctOptions(correct: [number, number], candidates: (ChoiceOption & { v: [number, number] })[]) {
  const seen = new Set([correct.join(':')]);
  const out: ChoiceOption[] = [];
  for (const c of candidates) {
    const k = c.v.join(':');
    if (seen.has(k) || sameRatio(c.v[0], c.v[1], correct[0], correct[1])) continue;
    seen.add(k);
    out.push(c);
  }
  return out;
}

// ---------------- L1 ----------------

function ratioValue(rng: Rng, level: Level, seed: number): Problem {
  let a = randInt(rng, 1, 12);
  let b = randInt(rng, 1, 12);
  if (a === b) b = a === 12 ? 5 : a + 1;
  const ans = simplify(frac(a, b));
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        <R a={a} b={b} /> 的<b className="text-sky-700">比值</b>是多少？
      </p>
    ),
    ...fractionAnswer(ans, {
      diagnose: (x) =>
        x.n * a === x.d * b
          ? { misconception: 'ratio-flipped', message: `比值 = 前項 ÷ 後項，要算 ${a} ÷ ${b}，不是 ${b} ÷ ${a}。` }
          : undefined,
    }),
    hints: ['比值 = 前項 ÷ 後項', `${a} ÷ ${b} = ${a}/${b}`, gcd(a, b) > 1 ? `記得約分（分子分母都能被 ${gcd(a, b)} 整除）。` : '這個分數已經是最簡分數了。'],
    solution: (
      <p>
        {a} ÷ {b} = <F n={a} d={b} />
        {gcd(a, b) > 1 && (
          <>
            {' '}
            = <ShowFrac f={ans} />
          </>
        )}
        {ans.n > ans.d && ans.d !== 1 && (
          <>
            {' '}
            = <ShowFrac f={ans} mixed />
          </>
        )}
      </p>
    ),
  };
}

function equalRatioChoice(rng: Rng, level: Level, seed: number): Problem {
  const [a, b] = coprimePair(rng, 7);
  const k = randInt(rng, 2, 5);
  const correct: [number, number] = [a * k, b * k];
  const opts = distinctOptions(correct, [
    { v: [a + k, b + k], label: '', misconception: 'additive-thinking', message: `前項、後項都加 ${k}，比值會改變！要「同乘」或「同除」以同一個數。` },
    { v: [b * k, a * k], label: '', misconception: 'ratio-flipped', message: '前項和後項的位置弄反了。' },
    { v: [a * k, b * (k + 1)], label: '', misconception: 'one-side-only', message: '前項和後項要乘「同一個數」。' },
    { v: [a * k, b * k + 1], label: '', misconception: 'one-side-only', message: '前項和後項要乘「同一個數」。' },
    { v: [a + 1, b + 1], label: '', misconception: 'additive-thinking', message: '都加 1 不會得到相等的比喔！' },
  ]).slice(0, 3);
  const all: ChoiceOption[] = [
    { label: <R a={correct[0]} b={correct[1]} />, correct: true },
    ...opts.map((o) => {
      const v = (o as ChoiceOption & { v: [number, number] }).v;
      return { ...o, label: <R a={v[0]} b={v[1]} /> };
    }),
  ];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        下面哪一個比和 <R a={a} b={b} /> <b className="text-sky-700">相等</b>？
      </p>
    ),
    ...choice(rng, all),
    hints: ['前項和後項同時乘（或除以）同一個數，比會相等。', `比值相等的比就是相等的比：${a} : ${b} 的比值是 ${a}/${b}。`],
    solution: (
      <p>
        <R a={a} b={b} /> 的前項、後項同乘 {k}，得到 <R a={correct[0]} b={correct[1]} />。
      </p>
    ),
  };
}

// ---------------- L2 ----------------

function missingTerm(rng: Rng, level: Level, seed: number): Problem {
  const [a, b] = coprimePair(rng, 9);
  const k = randInt(rng, 2, 9);
  const unknownBack = rng() < 0.6;
  const c = unknownBack ? a * k : b * k; // 題目給的數
  const ans = unknownBack ? b * k : a * k;
  const additive = unknownBack ? c + (b - a) : c - (b - a);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p className="font-mono text-3xl">
        {a} : {b} = {unknownBack ? `${c} : □` : `□ : ${c}`}，□ = ？
      </p>
    ),
    ...numberAnswer(ans, {
      diagnose: (x) =>
        x === additive
          ? { misconception: 'additive-thinking', message: '相等的比不是「加減同一個數」，而是「乘除同一個數」。' }
          : undefined,
    }),
    hints: [
      unknownBack ? `${a} 變成 ${c}，是乘以幾？` : `${b} 變成 ${c}，是乘以幾？`,
      unknownBack ? `${c} ÷ ${a} = ${k}` : `${c} ÷ ${b} = ${k}`,
      unknownBack ? `${b} × ${k} = ？` : `${a} × ${k} = ？`,
    ],
    solution: (
      <p>
        {unknownBack ? `${c} ÷ ${a} = ${k}，□ = ${b} × ${k} = ` : `${c} ÷ ${b} = ${k}，□ = ${a} × ${k} = `}
        <b>{ans}</b>
      </p>
    ),
  };
}

function simplestDecimal(rng: Rng, level: Level, seed: number): Problem {
  const [p, q] = coprimePair(rng, 9);
  const s = randInt(rng, 2, 9);
  const x = (p * s) / 10;
  const y = (q * s) / 10;
  const opts = distinctOptions([p, q], [
    { v: [p * s, q * s], label: '', misconception: 'not-simplest', message: `化成整數後，前項和後項還能同除以 ${s}。` },
    { v: [q, p], label: '', misconception: 'ratio-flipped', message: '前項和後項的位置弄反了。' },
    { v: [p * s, q * s * 10], label: '', message: '前項和後項要乘「同一個數」（都乘 10）。', misconception: 'one-side-only' },
    { v: [p + 1, q], label: '', message: '前項和後項先同乘 10，再同除以最大公因數。' },
  ]).slice(0, 3);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把 <R a={fmt(x)} b={fmt(y)} /> 化成<b className="text-sky-700">最簡整數比</b>。
      </p>
    ),
    ...choice(rng, [
      { label: <R a={p} b={q} />, correct: true },
      ...opts.map((o) => {
        const v = (o as ChoiceOption & { v: [number, number] }).v;
        return { ...o, label: <R a={v[0]} b={v[1]} /> };
      }),
    ]),
    hints: ['先把前項、後項同乘 10，變成整數。', `${fmt(x)} : ${fmt(y)} = ${p * s} : ${q * s}`, `再同除以 ${s}。`],
    solution: (
      <p>
        <R a={fmt(x)} b={fmt(y)} /> = <R a={p * s} b={q * s} />（同乘 10）= <R a={p} b={q} />（同除以 {s}）
      </p>
    ),
  };
}

function simplestFraction(rng: Rng, level: Level, seed: number): Problem {
  const d1 = randInt(rng, 2, 9);
  const d2 = randInt(rng, 2, 9);
  const n1 = randInt(rng, 1, d1 - 1);
  const n2 = randInt(rng, 1, d2 - 1);
  const f1 = simplify(frac(n1, d1));
  let f2 = simplify(frac(n2, d2));
  // 兩數相等時比是 1 : 1，選項會全部等值，換一個不同的分數
  if (f1.n * f2.d === f2.n * f1.d) f2 = f1.d === 2 ? frac(1, 3) : frac(1, 2);
  const rawA = f1.n * f2.d;
  const rawB = f2.n * f1.d;
  const g = gcd(rawA, rawB);
  const p = rawA / g;
  const q = rawB / g;
  const L = (f1.d * f2.d) / gcd(f1.d, f2.d);
  const opts = distinctOptions([p, q], [
    { v: [f1.n, f2.n], label: '', misconception: 'numerator-only', message: '不能只比分子！分母不一樣時，要先同乘分母的公倍數。' },
    { v: [q, p], label: '', misconception: 'ratio-flipped', message: '前項和後項的位置弄反了。' },
    { v: [p * 2, q * 2], label: '', misconception: 'not-simplest', message: '這個比的前項和後項還可以同除以 2。' },
    { v: [f1.d, f2.d], label: '', misconception: 'numerator-only', message: '不能只比分母喔！' },
    { v: [p + 1, q + 1], label: '', message: '先同乘分母的公倍數，化成整數後再同除以最大公因數。' },
  ]).slice(0, 3);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把 <ShowFrac f={f1} /> : <ShowFrac f={f2} /> 化成<b className="text-sky-700">最簡整數比</b>。
      </p>
    ),
    ...choice(rng, [
      { label: <R a={p} b={q} />, correct: true },
      ...opts.map((o) => {
        const v = (o as ChoiceOption & { v: [number, number] }).v;
        return { ...o, label: <R a={v[0]} b={v[1]} /> };
      }),
    ]),
    hints: [
      `前項、後項同乘兩個分母的最小公倍數 ${L}。`,
      `${L} × ${f1.n}/${f1.d} = ${(L * f1.n) / f1.d}，${L} × ${f2.n}/${f2.d} = ${(L * f2.n) / f2.d}`,
    ],
    solution: (
      <p>
        同乘 {L}：<ShowFrac f={f1} /> : <ShowFrac f={f2} /> = <R a={(L * f1.n) / f1.d} b={(L * f2.n) / f2.d} />
        {gcd((L * f1.n) / f1.d, (L * f2.n) / f2.d) > 1 && (
          <>
            {' '}
            = <R a={p} b={q} />
          </>
        )}
      </p>
    ),
  };
}

// ---------------- L3 ----------------

function shareByRatio(rng: Rng, level: Level, seed: number): Problem {
  const [p, q] = coprimePair(rng, 9);
  const m = randInt(rng, 3, 30);
  const total = (p + q) * m;
  const story = pick(rng, [
    { a: '哥哥', b: '弟弟', thing: '零用錢', unit: '元' },
    { a: '姊姊', b: '妹妹', thing: '貼紙', unit: '張' },
    { a: '甲班', b: '乙班', thing: '彩色筆', unit: '枝' },
  ]);
  const askB = rng() < 0.5;
  const ans = askB ? q * m : p * m;
  const other = askB ? p * m : q * m;
  const askPart = askB ? q : p;
  const otherPart = askB ? p : q;
  const wrongPW = (total * askPart) / otherPart;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {story.a}和{story.b}按照 <R a={p} b={q} /> 分 {total} {story.unit}{story.thing}，
        <b className="text-sky-700">{askB ? story.b : story.a}</b>分到多少{story.unit}？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: story.unit,
      diagnose: (x) => {
        if (x === other) return { misconception: 'ratio-flipped', message: `這是${askB ? story.a : story.b}分到的數量喔！` };
        if (Math.abs(x - wrongPW) < 1e-6) {
          return {
            misconception: 'wrong-part-whole',
            message: `全部是 ${p} + ${q} = ${p + q} 份，${askB ? story.b : story.a}佔 ${askPart}/${p + q}，不是 ${askPart}/${otherPart}。`,
          };
        }
        return undefined;
      },
    }),
    hints: [`把全部分成 ${p} + ${q} = ${p + q} 份。`, `一份是 ${total} ÷ ${p + q} = ${m}`, `${askB ? story.b : story.a}有 ${askPart} 份。`],
    solution: (
      <p>
        {total} × <F n={askPart} d={p + q} /> = <b>{ans}</b>（{story.unit}）
      </p>
    ),
  };
}

function proportionStory(rng: Rng, level: Level, seed: number): Problem {
  const [p, q] = coprimePair(rng, 6);
  const m = randInt(rng, 2, 9);
  const kind = pick(rng, ['shadow', 'sugar'] as const);
  if (kind === 'shadow') {
    // 竿長 p 公尺、影長 q 公尺；樹影 q*m 公尺 → 樹高 p*m 公尺
    const ans = p * m;
    return {
      key: problemKey(UNIT_ID, level, seed),
      level,
      prompt: (
        <p>
          一根直立的竹竿高 {p} 公尺，影子長 {q} 公尺。同一時間，旁邊一棵樹的影子長 {q * m} 公尺。這棵樹高多少公尺？
        </p>
      ),
      ...numberAnswer(ans, {
        unit: '公尺',
        diagnose: (x) =>
          x === q * m + (p - q)
            ? { misconception: 'additive-thinking', message: '不是「多幾公尺」，而是「高 : 影長」的比一樣。' }
            : Math.abs(x - (q * m * q) / p) < 1e-6
              ? { misconception: 'ratio-flipped', message: '高和影長的位置弄反了：竹竿高 : 影長 = 樹高 : 樹影長。' }
              : undefined,
      }),
      hints: ['同一時間，物體的「高 : 影長」都相等。', `${p} : ${q} = □ : ${q * m}`, `${q * m} ÷ ${q} = ${m}`],
      solution: (
        <p>
          {p} : {q} = □ : {q * m}，{q * m} ÷ {q} = {m}，□ = {p} × {m} = <b>{ans}</b>（公尺）
        </p>
      ),
    };
  }
  // 糖 : 水 = p : q；水 q*m*10 公克 → 糖 p*m*10 公克
  const water = q * m * 10;
  const ans = p * m * 10;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        小美泡糖水，糖和水的重量比是 <R a={p} b={q} />。如果用了 {water} 公克的水，要加多少公克的糖？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '公克',
      diagnose: (x) =>
        Math.abs(x - (water * q) / p) < 1e-6
          ? { misconception: 'ratio-flipped', message: '糖是前項、水是後項，別弄反了！' }
          : x === water + (p - q)
            ? { misconception: 'additive-thinking', message: '相等的比要「同乘」，不是加減。' }
            : undefined,
    }),
    hints: [`糖 : 水 = ${p} : ${q} = □ : ${water}`, `${water} ÷ ${q} = ${m * 10}`, `□ = ${p} × ${m * 10}`],
    solution: (
      <p>
        {p} : {q} = □ : {water}，{water} ÷ {q} = {m * 10}，□ = {p} × {m * 10} = <b>{ans}</b>（公克）
      </p>
    ),
  };
}

function fromRatioValue(rng: Rng, level: Level, seed: number): Problem {
  const [n, d] = coprimePair(rng, 9);
  const k = randInt(rng, 2, 8);
  const front = rng() < 0.5;
  const given = front ? n * k : d * k;
  const ans = front ? d * k : n * k;
  const flippedAns = front ? (given * n) / d : (given * d) / n;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {front ? (
          <>
            <R a={given} b="□" />
          </>
        ) : (
          <>
            <R a="□" b={given} />
          </>
        )}{' '}
        的比值是 <ShowFrac f={frac(n, d)} mixed />，□ 是多少？
      </p>
    ),
    ...numberAnswer(ans, {
      diagnose: (x) =>
        Math.abs(x - flippedAns) < 1e-6
          ? { misconception: 'ratio-flipped', message: '比值 = 前項 ÷ 後項。想想看 □ 是前項還是後項？' }
          : undefined,
    }),
    hints: [
      '比值 = 前項 ÷ 後項',
      front ? `${given} ÷ □ = ${n}/${d}` : `□ ÷ ${given} = ${n}/${d}`,
      front ? `□ = ${given} ÷ ${n}/${d}` : `□ = ${given} × ${n}/${d}`,
    ],
    solution: (
      <p>
        {front ? (
          <>
            {given} ÷ □ = <F n={n} d={d} />，□ = {given} ÷ <F n={n} d={d} /> = {given} × <F n={d} d={n} /> = <b>{ans}</b>
          </>
        ) : (
          <>
            □ ÷ {given} = <F n={n} d={d} />，□ = {given} × <F n={n} d={d} /> = <b>{ans}</b>
          </>
        )}
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [ratioValue, equalRatioChoice])(rng, level, seed);
  if (level === 2) return pick(rng, [missingTerm, missingTerm, simplestDecimal, simplestFraction])(rng, level, seed);
  return pick(rng, [shareByRatio, proportionStory, fromRatioValue])(rng, level, seed);
}
