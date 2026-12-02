import { choice, numberAnswer } from '../../engine/builders';
import { parseFactors } from '../../engine/parse';
import { problemKey, type Feedback, type Level, type Problem } from '../../engine/types';
import { isPrime, lcm, makeRng, pick, primeFactors, randInt, type Rng } from '../../lib/math';

export const UNIT_ID = 'prime';

export const misconceptions: Record<string, string> = {
  'odd-prime': '以為奇數都是質數（例如 9、15、21）',
  two: '以為 2 是偶數所以不是質數',
  one: '把 1 當成質數或合數',
  'prime-as-composite': '把質數誤判成合數',
  'composite-as-prime': '把合數誤判成質數',
  'last-digit-3': '用「個位數」判斷 3 的倍數',
  'not-fully': '質因數分解沒有分解到底',
  'product-mismatch': '分解後乘回去不等於原數',
  'one-prime': '以為最小的質數是 1',
  'missed-condition': '找公倍數時漏掉一個條件',
};

/** 短除法過程，例如 60 → [[2,60],[2,30],[3,15]] 與最後的 5 */
export function shortDivision(n: number): { rows: [number, number][]; last: number } {
  const fs = primeFactors(n);
  const rows: [number, number][] = [];
  let v = n;
  for (const p of fs.slice(0, -1)) {
    rows.push([p, v]);
    v /= p;
  }
  return { rows, last: v };
}

export function ShortDivision({ n }: { n: number }) {
  const { rows, last } = shortDivision(n);
  return (
    <div className="inline-flex flex-col font-mono text-xl">
      {rows.map(([p, v], i) => (
        <div key={i} className="flex">
          <span className="w-8 pr-1 text-right text-sky-700">{p}</span>
          <span className="border-b-2 border-l-2 border-slate-700 px-3">{v}</span>
        </div>
      ))}
      <div className="flex">
        <span className="w-8" />
        <span className="px-3 font-bold text-emerald-700">{last}</span>
      </div>
    </div>
  );
}

const times = (xs: number[]) => xs.join(' × ');

// ---------------- L1 ----------------

function classifyProblem(rng: Rng, level: Level, seed: number): Problem {
  const n = pick(rng, [1, 2, 9, 15, 21, 25, 27, 11, 13, 17, 19, 23, 29, 4, 6, 12, 18, 20, 22, 24, 26, 28, 3, 5, 7]);
  const kind: 'prime' | 'composite' | 'neither' = n === 1 ? 'neither' : isPrime(n) ? 'prime' : 'composite';
  const p = primeFactors(n)[0];
  const compositeWhy = n > 1 && !isPrime(n) ? `${n} = ${p} × ${n / p}，除了 1 和 ${n}，還有因數 ${p}，所以是合數。` : '';

  const msgFor = (ans: typeof kind): { misconception?: string; message?: string } => {
    if (n === 1) return { misconception: 'one', message: '1 的因數只有 1 一個，它既不是質數，也不是合數。' };
    if (kind === 'prime') {
      if (n === 2) return { misconception: 'two', message: '2 是偶數，但它的因數只有 1 和 2，所以 2 是質數，也是唯一的偶質數！' };
      return {
        misconception: 'prime-as-composite',
        message: `${n} 的因數只有 1 和 ${n}，所以是質數。${ans === 'neither' ? '「都不是」只有 1 這個數。' : ''}`,
      };
    }
    if (ans === 'prime' && n % 2 === 1) return { misconception: 'odd-prime', message: `${compositeWhy}奇數不一定是質數喔！` };
    if (ans === 'prime') return { misconception: 'composite-as-prime', message: compositeWhy };
    return { message: `${compositeWhy}「都不是」只有 1 這個數。` };
  };

  const c = choice(
    rng,
    (['prime', 'composite', 'neither'] as const).map((k) => ({
      label: { prime: '質數', composite: '合數', neither: '都不是' }[k],
      correct: k === kind,
      ...(k === kind ? {} : msgFor(k)),
    })),
    { shuffled: false },
  );

  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        <b className="text-3xl text-sky-700">{n}</b> 是質數、合數，還是都不是？
      </p>
    ),
    ...c,
    hints: [
      '質數：只有 1 和自己兩個因數。合數：因數超過兩個。',
      `試試看 ${n} 能不能被 2、3、5 整除？`,
      n === 1 ? '1 的因數有幾個呢？' : kind === 'composite' ? `${n} ÷ ${p} = ${n / p}，可以整除喔！` : `${n} 不能被 2、3、5 整除。`,
    ],
    solution: <p>{kind === 'neither' ? '1 只有一個因數，既不是質數也不是合數。' : kind === 'prime' ? `${n} 的因數只有 1 和 ${n}，所以是質數。` : compositeWhy}</p>,
  };
}

function multipleProblem(rng: Rng, level: Level, seed: number): Problem {
  const k = pick(rng, [2, 3, 5, 3]);
  const correct = randInt(rng, Math.ceil(100 / k), Math.floor(999 / k)) * k;
  const distractors = new Set<number>();
  while (distractors.size < 3) {
    let x = randInt(rng, 100, 999);
    if (k === 3 && distractors.size < 2) {
      // 故意讓個位是 3、6、9 但不是 3 的倍數，抓「看個位數」的迷思
      x = Math.floor(x / 10) * 10 + pick(rng, [3, 6, 9]);
    }
    if (x % k !== 0 && x <= 999 && x !== correct) distractors.add(x);
  }
  const digitSum = (x: number) => String(x).split('').map(Number);
  const rule: Record<number, string> = {
    2: '個位數是 0、2、4、6、8 的數，是 2 的倍數。',
    3: '各位數字加起來是 3 的倍數，這個數就是 3 的倍數。',
    5: '個位數是 0 或 5 的數，是 5 的倍數。',
  };
  const whyNot = (x: number) => {
    if (k === 3) {
      const ds = digitSum(x);
      const s = ds.reduce((a, b) => a + b, 0);
      return `${ds.join(' + ')} = ${s}，${s} 不是 3 的倍數，所以 ${x} 不是 3 的倍數。`;
    }
    return `${x} 的個位數是 ${x % 10}，不是 ${k} 的倍數。`;
  };
  const c = choice(rng, [
    { label: <span className="font-mono text-2xl">{correct}</span>, correct: true },
    ...[...distractors].map((x) => ({
      label: <span className="font-mono text-2xl">{x}</span>,
      misconception: k === 3 && [0, 3, 6, 9].includes(x % 10) ? 'last-digit-3' : undefined,
      message: k === 3 && [0, 3, 6, 9].includes(x % 10) ? `判斷 3 的倍數不能只看個位數！${whyNot(x)}` : whyNot(x),
    })),
  ]);
  const ds = digitSum(correct);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>下面哪一個數是 <b className="text-sky-700">{k}</b> 的倍數？</p>,
    ...c,
    hints: [rule[k], k === 3 ? '把每個數的百位、十位、個位數字加起來看看。' : '只要看個位數就好。'],
    solution: (
      <p>
        {rule[k]}
        <br />
        {k === 3 ? `${ds.join(' + ')} = ${ds.reduce((a, b) => a + b, 0)}，是 3 的倍數，` : `${correct} 的個位數是 ${correct % 10}，`}
        所以答案是 {correct}。
      </p>
    ),
  };
}

// ---------------- L2 ----------------

export function randomComposite(rng: Rng, count: number, max: number): number[] {
  for (;;) {
    const fs = Array.from({ length: count }, () => pick(rng, [2, 2, 2, 3, 3, 5, 7])).sort((a, b) => a - b);
    const n = fs.reduce((a, b) => a * b, 1);
    if (n <= max && n >= 12) return fs;
  }
}

function factorizeProblem(rng: Rng, level: Level, seed: number): Problem {
  const fs = randomComposite(rng, randInt(rng, 3, 4), 200);
  const n = fs.reduce((a, b) => a * b, 1);
  const { rows } = shortDivision(n);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把 <b className="text-3xl text-sky-700">{n}</b> 做質因數分解。
        <br />
        <span className="text-lg text-slate-500">用 × 把質因數連起來，先寫哪一個都可以。</span>
      </p>
    ),
    input: { kind: 'factors' },
    answer: fs.join('×'),
    check: (raw): Feedback => {
      const xs = parseFactors(raw);
      if (!xs) return { result: 'invalid', message: '請用 × 把數連起來，例如 2×3×5。' };
      const product = xs.reduce((a, b) => a * b, 1);
      if (product !== n) {
        return { result: 'wrong', misconception: 'product-mismatch', message: `你寫的數乘起來是 ${product}，不是 ${n}。可以用短除法一步一步來。` };
      }
      if (xs.includes(1)) return { result: 'almost', message: '1 不是質數，不用寫進質因數分解裡。' };
      const bad = xs.find((x) => !isPrime(x));
      if (bad) {
        const p = primeFactors(bad)[0];
        return {
          result: 'almost',
          misconception: 'not-fully',
          message: `乘起來是 ${n} 沒錯！但 ${bad} 不是質數，還可以再分解：${bad} = ${p} × ${bad / p}。`,
        };
      }
      return { result: 'correct' };
    },
    hints: [
      `先看 ${n} 能不能被 2 整除，可以的話就一直除下去。`,
      '不能被 2 整除時，換 3、5、7 試試看，直到商是質數為止。',
      `第一步：${rows[0][1]} ÷ ${rows[0][0]} = ${rows[0][1] / rows[0][0]}`,
    ],
    solution: (
      <div className="flex flex-wrap items-center gap-6">
        <ShortDivision n={n} />
        <p>
          所以 {n} = <b>{times(fs)}</b>
        </p>
      </div>
    ),
  };
}

// ---------------- L3 ----------------

const DESCRIPTORS = [
  { t: '20 以內最大的質數', v: 19 },
  { t: '最小的質數', v: 2, trap: 1 },
  { t: '最小的合數', v: 4 },
  { t: '20 以內最大的合數', v: 20 },
  { t: '20 以內質數的個數', v: 8 },
  { t: '10 以內最大的質數', v: 7 },
];

function descriptorProblem(rng: Rng, level: Level, seed: number): Problem {
  const a = pick(rng, DESCRIPTORS);
  let b = pick(rng, DESCRIPTORS);
  while (b === a) b = pick(rng, DESCRIPTORS);
  const op = pick(rng, ['+', '×'] as const);
  const calc = (x: number, y: number) => (op === '+' ? x + y : x * y);
  const ans = calc(a.v, b.v);
  const trapAnswers = [a.trap !== undefined ? calc(a.trap, b.v) : null, b.trap !== undefined ? calc(a.v, b.trap) : null];
  const c = numberAnswer(ans, {
    diagnose: (x) =>
      trapAnswers.includes(x)
        ? { misconception: 'one-prime', message: '1 不是質數喔！最小的質數是 2。' }
        : { message: `A 是 ${a.v}、B 是 ${b.v}，再算一次 A ${op} B。` },
  });
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        A 是「{a.t}」，B 是「{b.t}」。
        <br />A {op} B = ？
      </p>
    ),
    ...c,
    hints: ['20 以內的質數有：2、3、5、7、11、13、17、19。', '1 既不是質數也不是合數；最小的合數要有 3 個以上的因數。', `先分別找出 A 和 B，再算 A ${op} B。`],
    solution: (
      <p>
        A = {a.v}，B = {b.v}，A {op} B = {a.v} {op} {b.v} = <b>{ans}</b>
      </p>
    ),
  };
}

function commonMultipleProblem(rng: Rng, level: Level, seed: number): Problem {
  const set = pick(rng, [[2, 3], [2, 5], [3, 5], [2, 3, 5]]);
  const L = set.reduce((x, y) => lcm(x, y), 1);
  const smallest = rng() < 0.5;
  const ans = smallest ? Math.ceil(100 / L) * L : Math.floor(999 / L) * L;
  const names = set.join('、');
  const c = numberAnswer(ans, {
    diagnose: (x) => {
      if (x < 100 || x > 999) return { message: '題目要的是「三位數」喔！' };
      const miss = set.find((k) => x % k !== 0);
      if (miss) return { misconception: 'missed-condition', message: `${x} 不是 ${miss} 的倍數，要同時是 ${names} 的倍數。` };
      return { message: `${x} 確實是 ${names} 的倍數，但還有${smallest ? '更小' : '更大'}的三位數喔！` };
    },
  });
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        在同時是 {names} 的倍數的三位數中，<b className="text-sky-700">{smallest ? '最小' : '最大'}</b>的數是多少？
      </p>
    ),
    ...c,
    hints: [
      `同時是 ${names} 的倍數，就是 ${set.join(' × ')} = ${L} 的倍數。`,
      smallest ? `找比 100 大、最接近 100 的 ${L} 的倍數。` : `找比 999 小、最接近 999 的 ${L} 的倍數。`,
    ],
    solution: (
      <p>
        {names} 都是質數，同時是它們的倍數 → 是 {set.join(' × ')} = {L} 的倍數。
        <br />
        {smallest ? `100 ÷ ${L} = ${Math.floor(100 / L)}…，所以最小是 ${L} × ${ans / L} = ` : `999 ÷ ${L} = ${Math.floor(999 / L)}…，所以最大是 ${L} × ${ans / L} = `}
        <b>{ans}</b>
      </p>
    ),
  };
}

function missingFactorProblem(rng: Rng, level: Level, seed: number): Problem {
  const fs = randomComposite(rng, 4, 400);
  const n = fs.reduce((a, b) => a * b, 1);
  const hide = randInt(rng, 0, fs.length - 1);
  const ans = fs[hide];
  const c = numberAnswer(ans, {
    diagnose: (x) =>
      !isPrime(x)
        ? { misconception: 'not-fully', message: '質因數分解裡的每個數都必須是質數喔！' }
        : { message: `把其他數乘起來是 ${n / ans}，${n} ÷ ${n / ans} = ？` },
  });
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {n} 的質因數分解是：
        <br />
        <span className="font-mono text-3xl">
          {n} = {fs.map((f, i) => (i === hide ? '□' : f)).join(' × ')}
        </span>
        <br />□ 是多少？
      </p>
    ),
    ...c,
    hints: ['先把已知的數乘起來。', `${fs.filter((_, i) => i !== hide).join(' × ')} = ${n / ans}`, `□ = ${n} ÷ ${n / ans}`],
    solution: (
      <p>
        {fs.filter((_, i) => i !== hide).join(' × ')} = {n / ans}，□ = {n} ÷ {n / ans} = <b>{ans}</b>
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [classifyProblem, classifyProblem, multipleProblem])(rng, level, seed);
  if (level === 2) return factorizeProblem(rng, level, seed);
  return pick(rng, [descriptorProblem, commonMultipleProblem, missingFactorProblem])(rng, level, seed);
}
