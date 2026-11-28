import { choice, fractionAnswer, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { F, ShowFrac } from '../../components/Frac';
import { frac, fracDiv, fracEq, fracMul, gcd, makeRng, pick, randInt, shuffle, simplify, type Fraction, type Rng } from '../../lib/math';

export const UNIT_ID = 'fraction-div';

export const misconceptions: Record<string, string> = {
  'no-flip': '除以分數時忘了把除數顛倒（直接相乘）',
  'flip-dividend': '把被除數顛倒，而不是除數',
  'not-simplest': '答案沒有約分成最簡分數',
  'div-smaller': '以為除法的結果一定比較小',
  'remainder-as-pieces': '「最多幾段」時把剩下不夠一段的也算進去',
  'inverse-op': '求被除數時用錯運算（應該用乘法）',
};

const Fr = ({ f }: { f: Fraction }) => <ShowFrac f={f} mixed />;

/** 常見錯誤診斷：直接相乘、顛倒錯邊 */
function diagnoseDiv(a: Fraction, b: Fraction) {
  return (x: Fraction) => {
    if (fracEq(x, fracMul(a, b))) {
      return {
        misconception: 'no-flip',
        message: (
          <>
            你把兩個數直接相乘了。除以 <Fr f={b} />，要改成乘以它的倒數 <ShowFrac f={frac(b.d, b.n)} />。
          </>
        ),
      };
    }
    if (a.n !== 0 && fracEq(x, fracMul(frac(a.d, a.n), b))) {
      return { misconception: 'flip-dividend', message: '要顛倒的是「除數」（後面那個數），被除數不動喔！' };
    }
    return undefined;
  };
}

// ---------------- L1：整數 ÷ 分數 ----------------

function wholeDivFrac(rng: Rng, level: Level, seed: number): Problem {
  const d = randInt(rng, 2, 9);
  const n = randInt(rng, 1, d - 1);
  const b = simplify(frac(n, d));
  const whole = b.n * randInt(rng, 1, 4); // 讓答案是整數
  const a = frac(whole);
  const ans = fracDiv(a, b);
  const story = pick(rng, [
    { thing: '果汁', unit: '公升', each: '每杯裝', what: '杯' },
    { thing: '緞帶', unit: '公尺', each: '每段剪', what: '段' },
    { thing: '麵粉', unit: '公斤', each: '每包裝', what: '包' },
  ]);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        有 {whole} {story.unit}{story.thing}，{story.each} <Fr f={b} /> {story.unit}，可以分成幾{story.what}？
        <br />
        <span className="font-mono text-3xl">
          {whole} ÷ <Fr f={b} /> = ？
        </span>
      </p>
    ),
    ...fractionAnswer(ans, { unit: story.what, diagnose: diagnoseDiv(a, b) }),
    hints: [
      <>
        想一想：1 {story.unit}裡有幾個 <Fr f={b} /> {story.unit}？
      </>,
      <>
        除以 <Fr f={b} /> 等於乘以 <ShowFrac f={frac(b.d, b.n)} />。
      </>,
      <>
        {whole} × <ShowFrac f={frac(b.d, b.n)} /> = ？
      </>,
    ],
    solution: (
      <p>
        {whole} ÷ <Fr f={b} /> = {whole} × <ShowFrac f={frac(b.d, b.n)} /> = <b>{ans.n}</b>（{story.what}）
      </p>
    ),
  };
}

// ---------------- L2：分數 ÷ 分數 ----------------

function randomFrac(rng: Rng, allowImproper: boolean): Fraction {
  const d = randInt(rng, 2, 9);
  const n = allowImproper && rng() < 0.35 ? randInt(rng, d + 1, 2 * d + 1) : randInt(rng, 1, d - 1);
  return simplify(frac(n, d));
}

function fracDivFrac(rng: Rng, level: Level, seed: number): Problem {
  let a = randomFrac(rng, true);
  let b = randomFrac(rng, false);
  while (fracEq(a, b) || a.d === 1 || b.d === 1) {
    a = randomFrac(rng, true);
    b = randomFrac(rng, false);
  }
  const ans = fracDiv(a, b);
  const raw = frac(a.n * b.d, a.d * b.n);
  const g = gcd(raw.n, raw.d);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p className="font-mono text-3xl">
        <F n={a.n} d={a.d} /> ÷ <F n={b.n} d={b.d} /> = ？
      </p>
    ),
    ...fractionAnswer(ans, { diagnose: diagnoseDiv(a, b) }),
    hints: [
      '除以一個分數，等於乘以它的倒數（分子分母交換）。',
      <>
        <F n={a.n} d={a.d} /> × <F n={b.d} d={b.n} />
      </>,
      g > 1 ? `相乘後別忘了約分（分子分母都能被 ${g} 整除）。` : '分子乘分子、分母乘分母。',
    ],
    solution: (
      <p className="font-mono text-2xl">
        <F n={a.n} d={a.d} /> ÷ <F n={b.n} d={b.d} /> = <F n={a.n} d={a.d} /> × <F n={b.d} d={b.n} /> = <F n={raw.n} d={raw.d} />
        {g > 1 && (
          <>
            {' '}
            = <ShowFrac f={ans} />
          </>
        )}
        {ans.n > ans.d && ans.d !== 1 && (
          <>
            {' '}
            = <Fr f={ans} />
          </>
        )}
      </p>
    ),
  };
}

// ---------------- L3：應用與概念 ----------------

function maxPieces(rng: Rng, level: Level, seed: number): Problem {
  // 每段長度的分子必須 ≥ 2（如果是 1/d，任何 □/d 的總長都會整除，就沒有「剩下」可討論）
  const piece = pick(rng, [frac(2, 3), frac(3, 4), frac(2, 5), frac(3, 5), frac(3, 8), frac(5, 8), frac(5, 6), frac(4, 5)]);
  const d = piece.d;
  // 總長 m/d：只要 m 不是 piece.n 的倍數，就不會整除
  let m = randInt(rng, d + 1, 5 * d);
  if (m % piece.n === 0) m += 1;
  const total = frac(m, d);
  const q = fracDiv(total, piece);
  const pieces = Math.floor(q.n / q.d);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一條緞帶長 <Fr f={total} /> 公尺，每 <Fr f={piece} /> 公尺剪成一段做蝴蝶結，<b>最多</b>可以做幾個蝴蝶結？
      </p>
    ),
    ...numberAnswer(pieces, {
      unit: '個',
      diagnose: (x) =>
        x === pieces + 1
          ? { misconception: 'remainder-as-pieces', message: '最後剩下的緞帶不夠一整段，不能做成蝴蝶結喔！' }
          : undefined,
    }),
    hints: [
      <>
        先算 <Fr f={total} /> ÷ <Fr f={piece} />。
      </>,
      <>
        <Fr f={total} /> ÷ <Fr f={piece} /> = <Fr f={q} />
      </>,
      '不夠一整段的部分不能算，只取整數部分。',
    ],
    solution: (
      <p>
        <Fr f={total} /> ÷ <Fr f={piece} /> = <Fr f={q} />，整數部分是 {pieces}，所以最多做 <b>{pieces}</b> 個，還剩下一點點緞帶。
      </p>
    ),
  };
}

function unitPrice(rng: Rng, level: Level, seed: number): Problem {
  const d = randInt(rng, 3, 8);
  const w = simplify(frac(randInt(rng, 2, d - 1), d));
  const perKg = w.d * randInt(rng, 3, 12) * 10; // 讓總價一定是整數
  return buildUnitPrice(level, seed, w, (perKg * w.n) / w.d, perKg, rng);
}

function buildUnitPrice(level: Level, seed: number, w: Fraction, price: number, perKg: number, rng: Rng): Problem {
  const item = pick(rng, ['豬肉', '葡萄', '起司', '茶葉']);
  const wrong = (price * w.n) / w.d;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        <Fr f={w} /> 公斤的{item}賣 {price} 元，1 公斤賣多少元？
      </p>
    ),
    ...numberAnswer(perKg, {
      unit: '元',
      diagnose: (x) =>
        Math.abs(x - wrong) < 1e-6
          ? {
              misconception: 'no-flip',
              message: (
                <>
                  不到 1 公斤就要 {price} 元，1 公斤應該更貴才對！要用 {price} ÷ <Fr f={w} />。
                </>
              ),
            }
          : undefined,
    }),
    hints: [
      '求「1 公斤多少元」：總價 ÷ 重量。',
      <>
        {price} ÷ <Fr f={w} /> = {price} × <ShowFrac f={frac(w.d, w.n)} />
      </>,
    ],
    solution: (
      <p>
        {price} ÷ <Fr f={w} /> = {price} × <ShowFrac f={frac(w.d, w.n)} /> = <b>{perKg}</b>（元）
      </p>
    ),
  };
}

function biggerQuotient(rng: Rng, level: Level, seed: number): Problem {
  const a = randomFrac(rng, false);
  const less = [frac(2, 3), frac(4, 5), frac(3, 4), frac(5, 6), frac(1, 2)];
  const more = [frac(3, 2), frac(5, 4), frac(7, 5), frac(9, 7), frac(4, 3)];
  const ask = pick(rng, ['big', 'small'] as const);
  const target = pick(rng, ask === 'big' ? less : more);
  const others = shuffle(rng, ask === 'big' ? more : less).slice(0, 2);
  const options = [
    { b: target, correct: true },
    ...others.map((b) => ({ b, correct: false })),
    { b: frac(1), correct: false },
  ];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        不用計算，下面哪一個算式的商比 <Fr f={a} /> <b className="text-sky-700">{ask === 'big' ? '大' : '小'}</b>？
      </p>
    ),
    ...choice(
      rng,
      options.map((o) => ({
        label: (
          <span className="font-mono text-2xl">
            <Fr f={a} /> ÷ <ShowFrac f={o.b} />
          </span>
        ),
        correct: o.correct,
        misconception: o.correct ? undefined : 'div-smaller',
        message: o.correct
          ? undefined
          : o.b.n === o.b.d
            ? '除以 1，商和被除數一樣大。'
            : o.b.n < o.b.d
              ? '除數比 1 小，商會比被除數大。'
              : '除數比 1 大，商會比被除數小。',
      })),
    ),
    hints: ['看除數和 1 比起來是大還是小。', '除數 < 1 → 商 > 被除數；除數 > 1 → 商 < 被除數。'],
    solution: (
      <p>
        除數比 1 小時，商比被除數大；除數比 1 大時，商比被除數小。
        <br />
        <ShowFrac f={target} /> {target.n < target.d ? '< 1' : '> 1'}，所以答案是 <Fr f={a} /> ÷ <ShowFrac f={target} />。
      </p>
    ),
  };
}

function findDividend(rng: Rng, level: Level, seed: number): Problem {
  const b = randomFrac(rng, false);
  const q = randomFrac(rng, true);
  const ans = fracMul(q, b);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p className="font-mono text-3xl">
        □ ÷ <Fr f={b} /> = <Fr f={q} />，□ = ？
      </p>
    ),
    ...fractionAnswer(ans, {
      diagnose: (x) =>
        fracEq(x, fracDiv(q, b))
          ? { misconception: 'inverse-op', message: '被除數 = 商 × 除數，要用乘法喔！' }
          : undefined,
    }),
    hints: ['想想看：6 ÷ 2 = 3，那 6 = 3 × 2。', <>□ = <Fr f={q} /> × <Fr f={b} /></>],
    solution: (
      <p>
        被除數 = 商 × 除數，□ = <Fr f={q} /> × <Fr f={b} /> = <b><Fr f={ans} /></b>
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return wholeDivFrac(rng, level, seed);
  if (level === 2) return fracDivFrac(rng, level, seed);
  return pick(rng, [maxPieces, unitPrice, biggerQuotient, findDividend])(rng, level, seed);
}
