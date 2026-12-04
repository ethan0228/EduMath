import { choice, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { F } from '../../components/Frac';
import { fmt, gcd, makeRng, pick, randInt, round, type Rng } from '../../lib/math';

export const UNIT_ID = 'percent';

export const misconceptions: Record<string, string> = {
  'discount-as-off': '把「打八折」當成「減少 80%」',
  'base-compare-swapped': '基準量和比較量弄反了',
  'percent-decimal-place': '百分率和小數互換時，小數點移錯位置',
  'discount-digits': '把「八五折」誤寫成 0.805 或 0.58',
  'increase-wrong-base': '算增加／減少的百分率時，用錯基準量',
  'forgot-percent': '百分率忘了乘 100 或除以 100',
  'deal-compare': '比較優惠方案時算錯總價',
};

// ---------- 折、成的中文說法 ----------

const DIGIT = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** 將售價占原價的百分率寫成折：80 → 八折、75 → 七五折、50 → 對折 */
export function discountName(pct: number): string {
  if (pct === 50) return '對折';
  if (pct % 10 === 0) return `${DIGIT[pct / 10]}折`;
  return `${DIGIT[Math.floor(pct / 10)]}${DIGIT[pct % 10]}折`;
}

/** 幾成 → 中文：30 → 三成 */
export function chengName(pct: number): string {
  return `${DIGIT[pct / 10]}成`;
}

const DISCOUNTS = [90, 80, 75, 85, 70, 60, 50, 95, 65];

const near = (a: number, b: number) => Math.abs(round(a, 4) - round(b, 4)) <= 0.0051;

// ================= L1 =================

function percentToDecimal(rng: Rng, level: Level, seed: number): Problem {
  const p = pick(rng, [5, 8, 12, 25, 30, 45, 60, 75, 99, 100, 120, 150, 3, 40]);
  const ans = p / 100;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把百分率化成小數：<span className="font-mono text-3xl">{p}% = □</span>
      </p>
    ),
    ...numberAnswer(ans, {
      diagnose: (x) =>
        near(x, p / 10) || near(x, p / 1000)
          ? { misconception: 'percent-decimal-place', message: `${p}% 是「每 100 份中的 ${p} 份」，也就是 ${p} ÷ 100，小數點要往左移兩位。` }
          : near(x, p)
            ? { misconception: 'forgot-percent', message: '百分率化成小數，要除以 100 喔！' }
            : undefined,
    }),
    hints: ['1% = 1/100 = 0.01', `${p}% = ${p} ÷ 100`],
    solution: (
      <p>
        {p}% = {p} ÷ 100 = <b>{fmt(ans)}</b>
      </p>
    ),
  };
}

function decimalToPercent(rng: Rng, level: Level, seed: number): Problem {
  const k = pick(rng, [35, 7, 50, 125, 4, 90, 62, 18, 200, 3]);
  const d = k / 100;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把小數化成百分率：<span className="font-mono text-3xl">{fmt(d)} = □ %</span>
      </p>
    ),
    ...numberAnswer(k, {
      unit: '%',
      diagnose: (x) =>
        near(x, k / 10) || near(x, k * 10)
          ? { misconception: 'percent-decimal-place', message: `把 ${fmt(d)} 寫成分母是 100 的分數：${k}/100，也就是 ${k}%。` }
          : near(x, d)
            ? { misconception: 'forgot-percent', message: '要先乘以 100，才是百分率的數字喔！' }
            : undefined,
    }),
    hints: ['1 = 100%，0.01 = 1%', `${fmt(d)} 是百分之幾？`],
    solution: (
      <p>
        {fmt(d)} = {k}/100 = <b>{k}%</b>
      </p>
    ),
  };
}

function fractionToPercent(rng: Rng, level: Level, seed: number): Problem {
  const d = pick(rng, [2, 4, 5, 10, 20, 25, 50]);
  const n = randInt(rng, 1, d - 1);
  const g = gcd(n, d);
  const nn = n / g;
  const dd = d / g;
  const ans = (nn * 100) / dd;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        把分數化成百分率：<span className="font-mono text-3xl">
          <F n={nn} d={dd} /> = □ %
        </span>
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '%',
      diagnose: (x) =>
        near(x, ans / 100)
          ? { misconception: 'forgot-percent', message: `${fmt(ans / 100)} 是小數，還要把這個比值寫成百分率。` }
          : near(x, ans / 10) || near(x, ans * 10)
            ? { misconception: 'percent-decimal-place', message: '小數點的位置再檢查一次！' }
            : undefined,
    }),
    hints: [
      '百分率就是「分母是 100 的分數」。',
      <>
        <F n={nn} d={dd} /> = <F n={`${nn} × ${100 / dd}`} d={`${dd} × ${100 / dd}`} />
      </>,
    ],
    solution: (
      <p>
        <F n={nn} d={dd} /> = <F n={ans} d={100} /> = <b>{ans}%</b>
      </p>
    ),
  };
}

function discountToPercent(rng: Rng, level: Level, seed: number): Problem {
  const isCheng = rng() < 0.35;
  const pct = isCheng ? randInt(rng, 1, 9) * 10 : pick(rng, DISCOUNTS);
  const name = isCheng ? chengName(pct) : `打${discountName(pct)}`;
  const twoDigit = !isCheng && pct % 10 !== 0;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: isCheng ? (
      <p>
        全班有「<b className="text-sky-700">{name}</b>」的人參加社團，就是全班的幾 %？
      </p>
    ) : (
      <p>
        一件衣服「<b className="text-sky-700">{name}</b>」，售價是原價的幾 %？
      </p>
    ),
    ...numberAnswer(pct, {
      unit: '%',
      diagnose: (x) =>
        !isCheng && near(x, 100 - pct)
          ? { misconception: 'discount-as-off', message: `${name}是「付原價的 ${pct}%」，不是「便宜 ${pct}%」喔！` }
          : twoDigit && (near(x, Math.floor(pct / 10) * 10 + (pct % 10) / 10) || near(x, (pct % 10) * 10 + Math.floor(pct / 10)))
            ? { misconception: 'discount-digits', message: `${discountName(pct)}就是原價的 ${pct}%（0.${pct}）。` }
            : near(x, pct / 10)
              ? { misconception: 'percent-decimal-place', message: `一成 = 10%，所以要乘以 10。` }
              : undefined,
    }),
    hints: isCheng
      ? ['一成 = 十分之一 = 10%', `${name} = ${pct / 10} × 10%`]
      : [
          '打幾折 = 付原價的十分之幾。打九折 = 付 90%。',
          twoDigit ? `售價占原價的百分率：${discountName(pct)} → ${pct}%` : `${discountName(pct)} → ${pct / 10} 個 10%`,
        ],
    solution: (
      <p>
        {name} = 原{isCheng ? '來' : '價'}的 <b>{pct}%</b>
        {!isCheng && `（付 ${pct}%，便宜了 ${100 - pct}%）`}
      </p>
    ),
  };
}

// ================= L2 =================

function compareQuantity(rng: Rng, level: Level, seed: number): Problem {
  const p = pick(rng, [10, 20, 25, 30, 40, 50, 60, 75, 80, 5, 15, 35]);
  const unitBase = 100 / gcd(p, 100);
  const base = unitBase * randInt(rng, 1, Math.max(1, Math.floor(400 / unitBase)));
  const ans = (base * p) / 100;
  const story = pick(rng, [
    { pre: `全校有 ${base} 個學生，其中`, what: '的人騎腳踏車上學', unit: '人' },
    { pre: `一桶果汁有 ${base} 毫升，其中`, what: '是原汁', unit: '毫升' },
    { pre: `小美存了 ${base} 元，她把`, what: '拿去買書', unit: '元' },
  ]);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {story.pre} {p}% {story.what}，是多少{story.unit}？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: story.unit,
      diagnose: (x) =>
        near(x, (base * p) / 10) || near(x, (base * p) / 1000)
          ? { misconception: 'percent-decimal-place', message: `${p}% = ${fmt(p / 100)}，小數點再檢查一次。` }
          : near(x, (base * 100) / p)
            ? { misconception: 'base-compare-swapped', message: `${base} 是全部（基準量），求部分（比較量）要用 ${base} × ${p}%。` }
            : near(x, base * p)
              ? { misconception: 'forgot-percent', message: `${p}% 要先化成 ${fmt(p / 100)} 再相乘。` }
              : undefined,
    }),
    hints: ['比較量 = 基準量 × 百分率', `${p}% = ${fmt(p / 100)}`, `${base} × ${fmt(p / 100)}`],
    solution: (
      <p>
        {base} × {p}% = {base} × {fmt(p / 100)} = <b>{fmt(ans)}</b>（{story.unit}）
      </p>
    ),
  };
}

function findPercent(rng: Rng, level: Level, seed: number): Problem {
  const base = pick(rng, [20, 25, 40, 50, 200, 4, 5, 10, 80, 400]);
  // part 取 base / gcd(base,100) 的倍數，答案才會是整數百分率
  const step = base / gcd(base, 100);
  const part = step * randInt(rng, 1, Math.max(1, Math.floor((base - 1) / step)));
  const ans = (part * 100) / base;
  const story = pick(rng, [
    { all: `全班 ${base} 人`, part: `${part} 人戴眼鏡`, q: '戴眼鏡的人佔全班的幾 %？' },
    { all: `投籃 ${base} 次`, part: `投進 ${part} 次`, q: '命中率是幾 %？' },
    { all: `種了 ${base} 棵樹苗`, part: `長大了 ${part} 棵`, q: '存活率是幾 %？' },
  ]);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {story.all}，{story.part}。{story.q}
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '%',
      tolerance: 0,
      diagnose: (x) =>
        near(x, (base * 100) / part)
          ? { misconception: 'base-compare-swapped', message: `要用「部分 ÷ 全部」：${part} ÷ ${base}，全部的 ${base} 是基準量。` }
          : near(x, part / base)
            ? { misconception: 'forgot-percent', message: `${part} ÷ ${base} = ${fmt(part / base)}，還要把這個比值寫成百分率。` }
            : undefined,
    }),
    hints: ['先用比較量除以基準量，再把比值寫成百分率。', `基準量是全部的 ${base}，比較量是 ${part}`, `${part} ÷ ${base} = ${fmt(part / base)}`],
    solution: (
      <p>
        {part} ÷ {base} = {fmt(part / base)} = <b>{fmt(ans)}%</b>
      </p>
    ),
  };
}

function salePrice(rng: Rng, level: Level, seed: number): Problem {
  const pct = pick(rng, DISCOUNTS);
  const price = 20 * randInt(rng, 2, 40);
  const ans = (price * pct) / 100;
  const item = pick(rng, ['球鞋', '故事書', '玩具車', '外套', '背包']);
  const twoDigit = pct % 10 !== 0;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個{item}原價 {price} 元，打{discountName(pct)}後要賣多少元？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '元',
      diagnose: (x) =>
        near(x, (price * (100 - pct)) / 100)
          ? { misconception: 'discount-as-off', message: `打${discountName(pct)}是付原價的 ${pct}%，你算的是「便宜了多少錢」。` }
          : twoDigit && (near(x, price * (Math.floor(pct / 10) / 10 + (pct % 10) / 1000)) || near(x, (price * ((pct % 10) * 10 + Math.floor(pct / 10))) / 100))
            ? { misconception: 'discount-digits', message: `${discountName(pct)} = 0.${pct}，不是 0.${Math.floor(pct / 10)}0${pct % 10}。` }
            : near(x, price - pct)
              ? { misconception: 'discount-as-off', message: '求售價時，用原價乘以售價占原價的百分率。' }
              : undefined,
    }),
    hints: ['售價 = 原價 × 售價占原價的百分率', `打${discountName(pct)}表示售價是原價的 ${pct}%（${fmt(pct / 100)}）。`, `${price} × ${fmt(pct / 100)}`],
    solution: (
      <p>
        {price} × {fmt(pct / 100)} = <b>{fmt(ans)}</b>（元）
      </p>
    ),
  };
}

// ================= L3 =================

function originalPrice(rng: Rng, level: Level, seed: number): Problem {
  const pct = pick(rng, [80, 75, 90, 60, 50, 70, 85]);
  // 原價取 100 / gcd(pct,100) 的倍數，讓售價是整數
  const step = 100 / gcd(pct, 100);
  const price = step * randInt(rng, Math.ceil(100 / step), Math.floor(2000 / step));
  const sale = (price * pct) / 100;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一雙球鞋打{discountName(pct)}後賣 {fmt(sale)} 元，原價是多少元？
      </p>
    ),
    ...numberAnswer(price, {
      unit: '元',
      diagnose: (x) =>
        near(x, (sale * pct) / 100)
          ? { misconception: 'base-compare-swapped', message: `原價是基準量，${fmt(sale)} 元是原價的 ${pct}%。求基準量要用除法：${fmt(sale)} ÷ ${fmt(pct / 100)}。` }
          : near(x, (sale * (200 - pct)) / 100)
            ? { misconception: 'increase-wrong-base', message: `不能把售價加上 ${100 - pct}%！便宜的 ${100 - pct}% 是以「原價」為基準，不是以售價為基準。` }
            : undefined,
    }),
    hints: ['原價 × 售價占原價的百分率 = 售價', `原價 × ${fmt(pct / 100)} = ${fmt(sale)}`, `原價 = ${fmt(sale)} ÷ ${fmt(pct / 100)}`],
    solution: (
      <p>
        原價 × {fmt(pct / 100)} = {fmt(sale)}，原價 = {fmt(sale)} ÷ {fmt(pct / 100)} = <b>{price}</b>（元）
      </p>
    ),
  };
}

function changePercent(rng: Rng, level: Level, seed: number): Problem {
  const old = pick(rng, [20, 25, 40, 50, 80, 200, 400, 500]);
  const pctChoices = [5, 10, 20, 25, 30, 40, 50, 60, 75].filter((p) => (old * p) % 100 === 0);
  const p = pick(rng, pctChoices.length ? pctChoices : [50]);
  const change = (old * p) / 100;
  const up = rng() < 0.55;
  const now = up ? old + change : old - change;
  const ctx = pick(rng, [
    { thing: '圖書館的借書人數', unit: '人', t1: '上個月', t2: '這個月' },
    { thing: '學校的學生人數', unit: '人', t1: '去年', t2: '今年' },
    { thing: '一包餅乾的價錢', unit: '元', t1: '以前', t2: '現在' },
  ]);
  const wrong = (change * 100) / now;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {ctx.thing}{ctx.t1}是 {old} {ctx.unit}，{ctx.t2}是 {now} {ctx.unit}。{ctx.t2}比{ctx.t1}
        <b className="text-sky-700">{up ? '增加' : '減少'}</b>了幾 %？
      </p>
    ),
    ...numberAnswer(p, {
      unit: '%',
      diagnose: (x) =>
        near(x, wrong) && !near(wrong, p)
          ? { misconception: 'increase-wrong-base', message: `「比${ctx.t1}」→ 要用${ctx.t1}的 ${old} 當基準量：${change} ÷ ${old}。` }
          : near(x, (now * 100) / old)
            ? { message: `${now} ÷ ${old} = ${fmt(now / old)} 是「${ctx.t2}是${ctx.t1}的幾 %」，還要再算${up ? '增加' : '減少'}的部分。` }
            : near(x, change)
              ? { misconception: 'forgot-percent', message: `${up ? '增加' : '減少'}了 ${change} ${ctx.unit}，還要除以基準量 ${old} 再化成百分率。` }
              : undefined,
    }),
    hints: [`先算${up ? '增加' : '減少'}了多少：${up ? `${now} − ${old}` : `${old} − ${now}`} = ${change}`, `「比${ctx.t1}」，基準量是${ctx.t1}的 ${old}`, `把 ${change} ÷ ${old} 得到的比值寫成百分率。`],
    solution: (
      <p>
        {up ? '增加' : '減少'}了 {change} {ctx.unit}，{change} ÷ {old} = {fmt(change / old)} = <b>{p}%</b>
      </p>
    ),
  };
}

function compareDeals(rng: Rng, level: Level, seed: number): Problem {
  const kind = pick(rng, ['buy2get1', 'second-half'] as const);
  const price = 20 * randInt(rng, 2, 20);
  let qty: number;
  let promoName: string;
  let promoTotal: number;
  let pct: number;
  if (kind === 'buy2get1') {
    qty = 3;
    promoName = '買二送一';
    promoTotal = price * 2;
    pct = pick(rng, [60, 65, 70, 75, 80]);
  } else {
    qty = 2;
    promoName = '第二件半價';
    promoTotal = price + price / 2;
    pct = pick(rng, [70, 75, 80, 75]);
  }
  const discTotal = (price * qty * pct) / 100;
  const winner = promoTotal < discTotal ? 'promo' : promoTotal > discTotal ? 'disc' : 'same';
  const detail = (
    <>
      {promoName}：{fmt(promoTotal)} 元；打{discountName(pct)}：{price} × {qty} × {fmt(pct / 100)} = {fmt(discTotal)} 元
    </>
  );
  const c = choice(
    rng,
    [
      { label: `甲店「${promoName}」比較便宜`, correct: winner === 'promo', misconception: 'deal-compare', message: detail },
      { label: `乙店「全部打${discountName(pct)}」比較便宜`, correct: winner === 'disc', misconception: 'deal-compare', message: detail },
      { label: '兩家一樣便宜', correct: winner === 'same', misconception: 'deal-compare', message: detail },
    ],
    { shuffled: false },
  );
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一盒色鉛筆原價 {price} 元。小安要買 <b>{qty} 盒</b>。
        <br />
        甲店是「{promoName}」，乙店每盒都打{discountName(pct)}。哪一家的總價比較低，還是兩家一樣？
      </p>
    ),
    ...c,
    hints: [
      `把兩家店買 ${qty} 盒的總價都算出來再比較。`,
      kind === 'buy2get1' ? `買二送一：買 3 盒只要付 2 盒的錢 = ${price} × 2` : `第二件半價：${price} + ${price} ÷ 2`,
      `打${discountName(pct)}：${price} × ${qty} × ${fmt(pct / 100)}`,
    ],
    solution: (
      <p>
        {detail}
        <br />
        {winner === 'same' ? '兩家一樣便宜。' : `${winner === 'promo' ? '甲店' : '乙店'}比較便宜。`}
      </p>
    ),
  };
}

function switchBase(rng: Rng, level: Level, seed: number): Problem {
  const [smaller, larger] = pick(rng, [[4, 5], [5, 8], [5, 10], [8, 12]]);
  const count = randInt(rng, 2, 6);
  const base = smaller * count;
  const comparison = larger * count;
  const percent = (100 * larger) / smaller;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: <p>哥哥有 {comparison} 張卡片，妹妹有 {base} 張。原先以哥哥的張數為基準，現在改以妹妹的張數為基準。哥哥的張數是妹妹的百分之幾？</p>,
    ...numberAnswer(percent, {
      unit: '%',
      diagnose: (x) => x < 100
        ? { misconception: 'base-compare-swapped', message: '以妹妹的張數為基準，用哥哥的張數除以妹妹的張數。哥哥的張數比妹妹多。' }
        : undefined,
    }),
    hints: [
      `基準量是妹妹的 ${base} 張，拿來比較的是哥哥的 ${comparison} 張。`,
      `先算 ${comparison} ÷ ${base}，再把比值寫成百分率。`,
    ],
    solution: <p>以哥哥為基準，要算 {base} ÷ {comparison}。交換基準後，要算 {comparison} ÷ {base} = {comparison / base} = <b>{percent}%</b>。</p>,
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [percentToDecimal, decimalToPercent, fractionToPercent, discountToPercent])(rng, level, seed);
  if (level === 2) return pick(rng, [compareQuantity, findPercent, salePrice])(rng, level, seed);
  return pick(rng, [originalPrice, changePercent, compareDeals, switchBase])(rng, level, seed);
}
