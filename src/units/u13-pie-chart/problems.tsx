import { choice, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { makeRng, pick, randInt, shuffle, type Rng } from '../../lib/math';
import { PIE_COLORS, PieChart, type Slice } from './pie';

export const UNIT_ID = 'pie-chart';

export const misconceptions: Record<string, string> = {
  'percent-as-count': '把百分率當成人數（例如 30% 就說是 30 人）',
  'forgot-divide-100': '算人數時乘了百分率的數字，卻忘了除以 100',
  'forgot-whole-100': '忘了圓形圖的全部是 100%',
  'angle-percent-confused': '把圓心角的度數和百分率搞混',
  'wrong-total': '算百分率時用錯了「全部」（基準量）',
  'swapped-slices': '圓形圖的扇形和項目對錯了',
  'graph-type': '沒有依資料的用途選擇合適的統計圖',
};

interface Theme {
  title: string;
  who: string;
  items: string[];
}

const THEMES: Theme[] = [
  { title: '最喜歡的運動', who: '同學', items: ['籃球', '躲避球', '跑步', '羽球', '游泳'] },
  { title: '早餐最常吃的食物', who: '同學', items: ['飯糰', '三明治', '蛋餅', '麵包', '粥'] },
  { title: '上學的方式', who: '同學', items: ['走路', '腳踏車', '公車', '汽車', '機車'] },
  { title: '最喜歡的水果', who: '同學', items: ['香蕉', '芭樂', '西瓜', '芒果', '葡萄'] },
  { title: '下課最喜歡的活動', who: '同學', items: ['跳繩', '盪鞦韆', '打球', '看書', '聊天'] },
];

export interface Dataset {
  theme: Theme;
  total: number;
  labels: string[];
  counts: number[];
  pcts: number[];
}

/** 隨機把 total 拆成 k 份（每份 ≥ 1）；會重試讓每項 ≥ minPct、最大值唯一，有上限，最後用備用資料 */
export function makeData(rng: Rng, opts: { k: number; totals: number[]; minPct?: number }): Dataset {
  const theme = pick(rng, THEMES);
  const labels = shuffle(rng, theme.items).slice(0, opts.k);
  const minPct = opts.minPct ?? 5;
  for (let attempt = 0; attempt < 40; attempt++) {
    const total = pick(rng, opts.totals);
    const cuts = shuffle(
      rng,
      Array.from({ length: total - 1 }, (_, i) => i + 1),
    )
      .slice(0, opts.k - 1)
      .sort((a, b) => a - b);
    const bounds = [0, ...cuts, total];
    const counts = bounds.slice(1).map((b, i) => b - bounds[i]);
    const pcts = counts.map((c) => (c * 100) / total);
    if (!pcts.every((p) => Number.isInteger(p) && p >= minPct)) continue;
    const max = Math.max(...pcts);
    const min = Math.min(...pcts);
    if (pcts.filter((p) => p === max).length > 1 || pcts.filter((p) => p === min).length > 1) continue;
    // 由大到小排，畫圖比較好讀
    const order = pcts.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p);
    return {
      theme,
      total,
      labels: order.map((o) => labels[o.i]),
      counts: order.map((o) => counts[o.i]),
      pcts: order.map((o) => o.p),
    };
  }
  // 備用資料維持每項都有資料，最大、最小項也各只有一個。
  const pcts = [[100], [65, 35], [50, 30, 20], [40, 30, 20, 10], [35, 25, 20, 15, 5]][opts.k - 1];
  const total = opts.totals.find((n) => pcts.every((p) => (n * p) % 100 === 0)) ?? 20;
  return { theme, total, labels, counts: pcts.map((p) => (total * p) / 100), pcts };
}

export const slicesOf = (d: Dataset): Slice[] => d.labels.map((label, i) => ({ label, pct: d.pcts[i], color: PIE_COLORS[i] }));

const key = (level: Level, seed: number) => problemKey(UNIT_ID, level, seed);

// ---------------- L1 ----------------

/** 數格子讀出百分率 */
function readPercent(rng: Rng, level: Level, seed: number): Problem {
  const d = makeData(rng, { k: randInt(rng, 3, 4), totals: [100], minPct: 8 });
  const i = randInt(rng, 0, d.labels.length - 1);
  const before = d.pcts.slice(0, i).reduce((a, b) => a + b, 0);
  const ans = d.pcts[i];
  return {
    key: key(level, seed),
    level,
    prompt: (
      <p>
        下面是全校同學「{d.theme.title}」的圓形圖（每一小格是 1%）。
        <br />
        「<b className="text-sky-700">{d.labels[i]}</b>」佔全部的百分之幾？
      </p>
    ),
    figure: <PieChart slices={slicesOf(d)} showPct="hide" />,
    ...numberAnswer(ans, {
      unit: '%',
      diagnose: (x) =>
        x === 100 - ans
          ? { misconception: 'forgot-whole-100', message: `${100 - ans}% 是「其他項目」加起來的部分，要數的是${d.labels[i]}那一塊。` }
          : x === before + ans
            ? { message: `你數到的是從 0% 到${d.labels[i]}結束的位置，要扣掉前面的 ${before}% 喔！` }
            : { message: '一小格是 1%，每 10 小格有一條長線，可以 10 個 10 個數。' },
    }),
    hints: ['一圈分成 100 小格，每一小格是 1%。', '長線是 10%、中線是 5%，先數長線再數小格。', `${d.labels[i]}從 ${before}% 開始，到 ${before + ans}% 結束。`],
    solution: (
      <p>
        {d.labels[i]}從 {before}% 畫到 {before + ans}%，佔 {before + ans} − {before} = <b>{ans}%</b>
      </p>
    ),
  };
}

function largestOrSmallest(rng: Rng, level: Level, seed: number): Problem {
  const d = makeData(rng, { k: randInt(rng, 4, 5), totals: [20, 25, 50, 100] });
  const most = rng() < 0.6;
  const target = most ? 0 : d.labels.length - 1; // 已由大到小排
  // 打亂畫圖順序，避免「第一塊一定最大」
  const order = shuffle(rng, d.labels.map((_, i) => i));
  const slices: Slice[] = order.map((i) => ({ label: d.labels[i], pct: d.pcts[i], color: PIE_COLORS[i] }));
  return {
    key: key(level, seed),
    level,
    prompt: (
      <p>
        全班同學「{d.theme.title}」的調查結果如下圖。選哪一項的人<b className="text-sky-700">{most ? '最多' : '最少'}</b>？
      </p>
    ),
    figure: <PieChart slices={slices} />,
    ...choice(
      rng,
      d.labels.map((label, i) => ({
        label,
        correct: i === target,
        message: i === target ? undefined : `${label}佔 ${d.pcts[i]}%，${d.labels[target]}佔 ${d.pcts[target]}%。`,
      })),
    ),
    hints: ['扇形越大，人數越多。', '比較每一塊上面寫的百分率。'],
    solution: (
      <p>
        {d.labels[target]}佔 {d.pcts[target]}%，是{most ? '最大' : '最小'}的一塊，所以選{d.labels[target]}的人{most ? '最多' : '最少'}。
      </p>
    ),
  };
}

// ---------------- L2 ----------------

function countFromPercent(rng: Rng, level: Level, seed: number): Problem {
  const d = makeData(rng, { k: randInt(rng, 3, 5), totals: [20, 25, 50] });
  const i = randInt(rng, 0, d.labels.length - 1);
  const ans = d.counts[i];
  return {
    key: key(level, seed),
    level,
    prompt: (
      <p>
        六年級共有 <b>{d.total}</b> 位同學調查「{d.theme.title}」，結果如下圖。選「{d.labels[i]}」的有幾人？
      </p>
    ),
    figure: <PieChart slices={slicesOf(d)} />,
    ...numberAnswer(ans, {
      unit: '人',
      diagnose: (x) =>
        x === d.pcts[i]
          ? { misconception: 'percent-as-count', message: `${d.pcts[i]}% 不是 ${d.pcts[i]} 人！人數 = 總人數 × 百分率。` }
          : x === d.total * d.pcts[i]
            ? { misconception: 'forgot-divide-100', message: `${d.pcts[i]}% 是 ${d.pcts[i]}/100，乘完還要除以 100。` }
            : undefined,
    }),
    hints: ['人數 = 總人數 × 百分率', `${d.pcts[i]}% = ${d.pcts[i]}/100`, `${d.total} × ${d.pcts[i]}/100`],
    solution: (
      <p>
        {d.total} × {d.pcts[i]}% = {d.total} × {d.pcts[i]}/100 = <b>{ans}</b>（人）
      </p>
    ),
  };
}

function percentFromCount(rng: Rng, level: Level, seed: number): Problem {
  const d = makeData(rng, { k: randInt(rng, 3, 5), totals: [20, 25, 50] });
  const i = randInt(rng, 0, d.labels.length - 1);
  const c = d.counts[i];
  const ans = d.pcts[i];
  const others = d.total - c;
  const wrongBase = (c * 100) / others;
  return {
    key: key(level, seed),
    level,
    prompt: (
      <p>
        全班 {d.total} 人調查「{d.theme.title}」，其中選「{d.labels[i]}」的有 {c} 人。畫圓形圖時，「{d.labels[i]}」要佔百分之幾？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '%',
      diagnose: (x) =>
        x === c
          ? { misconception: 'percent-as-count', message: `${c} 人不等於 ${c}%，要先算 ${c} ÷ ${d.total}。` }
          : Math.abs(x - wrongBase) < 0.01
            ? { misconception: 'wrong-total', message: `要除以「全班」${d.total} 人，不是除以其他人的人數。` }
            : x === (d.total * 100) / c
              ? { misconception: 'wrong-total', message: `除反了！是 ${c} ÷ ${d.total}，部分 ÷ 全部。` }
              : undefined,
    }),
    hints: ['用部分除以全部，再把比值寫成百分率。', `${c} ÷ ${d.total} = ${c / d.total}`, `${c / d.total} = ${ans}%`],
    solution: (
      <p>
        {c} ÷ {d.total} = {c / d.total} = <b>{ans}%</b>
      </p>
    ),
  };
}

function difference(rng: Rng, level: Level, seed: number): Problem {
  const d = makeData(rng, { k: randInt(rng, 3, 5), totals: [20, 25, 50] });
  // 只挑百分率不同的兩項（中間的項目可能一樣大），a 比較大
  const pairs: [number, number][] = [];
  for (let x = 0; x < d.labels.length; x++) for (let y = 0; y < d.labels.length; y++) if (d.pcts[x] > d.pcts[y]) pairs.push([x, y]);
  const [a, b] = pick(rng, pairs);
  const askPeople = rng() < 0.5;
  const diffPct = d.pcts[a] - d.pcts[b];
  const diffPeople = d.counts[a] - d.counts[b];
  const ans = askPeople ? diffPeople : diffPct;
  return {
    key: key(level, seed),
    level,
    prompt: (
      <p>
        {askPeople
          ? <>全班有 {d.total} 人。選「{d.labels[a]}」的比選「{d.labels[b]}」的多<b>幾人</b>？</>
          : <>從圖上找出「{d.labels[a]}」和「{d.labels[b]}」的百分率。兩個百分率相差多少？</>}
      </p>
    ),
    figure: <PieChart slices={slicesOf(d)} />,
    ...numberAnswer(ans, {
      unit: askPeople ? '人' : '%',
      diagnose: (x) =>
        askPeople && x === diffPct
          ? { misconception: 'percent-as-count', message: `${diffPct}% 是百分率的差，還要換算成人數：${d.total} × ${diffPct}%。` }
          : !askPeople && x === diffPeople
            ? { misconception: 'percent-as-count', message: '題目問的是百分率的差，直接用圖上的百分率相減就好。' }
            : undefined,
    }),
    hints: askPeople
      ? [`先算百分率相差多少：${d.pcts[a]}% − ${d.pcts[b]}%`, `再換成人數：${d.total} × ${diffPct}%`]
      : [`${d.labels[a]} ${d.pcts[a]}%，${d.labels[b]} ${d.pcts[b]}%`, '兩個百分率相減。'],
    solution: askPeople ? (
      <p>
        {d.pcts[a]}% − {d.pcts[b]}% = {diffPct}%，{d.total} × {diffPct}% = <b>{diffPeople}</b>（人）
      </p>
    ) : (
      <p>
        {d.pcts[a]}% − {d.pcts[b]}% = <b>{diffPct}%</b>
      </p>
    ),
  };
}

// ---------------- L3 ----------------

function matchPie(rng: Rng, level: Level, seed: number): Problem {
  const d = makeData(rng, { k: 4, totals: [20, 25, 50], minPct: 10 });
  const base = slicesOf(d);
  // 錯誤選項 1：兩項對調（顏色和名稱跟著項目走，大小錯）
  const swapped = base.map((s) => ({ ...s }));
  [swapped[0].pct, swapped[2].pct] = [swapped[2].pct, swapped[0].pct];
  // 錯誤選項 2：每一塊都一樣大
  const equal = base.map((s) => ({ ...s, pct: 25 }));
  // 錯誤選項 3：最小兩項對調
  const swapped2 = base.map((s) => ({ ...s }));
  [swapped2[1].pct, swapped2[3].pct] = [swapped2[3].pct, swapped2[1].pct];
  const small = (slices: Slice[]) => <PieChart slices={slices} showPct="hide" ticks={false} size={150} />;
  return {
    key: key(level, seed),
    level,
    prompt: (
      <div>
        <p>全班 {d.total} 人「{d.theme.title}」的調查結果如下表。哪一個圓形圖畫得正確？</p>
        <table className="mt-2 border-collapse text-lg">
          <tbody>
            <tr>
              {d.labels.map((l) => (
                <th key={l} className="border border-slate-300 bg-slate-50 px-3 py-1">
                  {l}
                </th>
              ))}
            </tr>
            <tr>
              {d.counts.map((c, i) => (
                <td key={i} className="border border-slate-300 px-3 py-1 text-center">
                  {c} 人
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    ),
    ...choice(rng, [
      { label: small(base), correct: true },
      { label: small(swapped), misconception: 'swapped-slices', message: `${d.labels[0]}有 ${d.counts[0]} 人，應該是最大的一塊。` },
      { label: small(equal), message: '每一項的人數不一樣，扇形不會一樣大。' },
      { label: small(swapped2), misconception: 'swapped-slices', message: `看看${d.labels[1]}和${d.labels[3]}，哪一個人數比較多？` },
    ]),
    hints: ['先算出每一項的百分率。', d.labels.map((l, i) => `${l} ${d.pcts[i]}%`).join('、'), '人數最多的那一項，扇形應該最大。'],
    solution: (
      <p>
        {d.labels.map((l, i) => `${l} ${d.counts[i]} ÷ ${d.total} = ${d.pcts[i]}%`).join('；')}。比較每一塊的大小，就能找出正確的圓形圖。
      </p>
    ),
  };
}

function centralAngle(rng: Rng, level: Level, seed: number): Problem {
  const d = makeData(rng, { k: randInt(rng, 3, 4), totals: [20] }); // 20 人 → 百分率都是 5 的倍數，角度是整數
  const i = randInt(rng, 0, d.labels.length - 1);
  const ans = (360 * d.pcts[i]) / 100;
  return {
    key: key(level, seed),
    level,
    prompt: (
      <p>
        在圓形圖中，「{d.labels[i]}」佔 {d.pcts[i]}%。這一塊扇形的<b className="text-sky-700">圓心角</b>是幾度？
      </p>
    ),
    figure: <PieChart slices={slicesOf(d)} />,
    ...numberAnswer(ans, {
      unit: '度',
      diagnose: (x) =>
        x === d.pcts[i] || x === 360 * d.pcts[i]
          ? { misconception: 'angle-percent-confused', message: `整個圓是 360°，${d.pcts[i]}% 的圓心角 = 360° × ${d.pcts[i]}/100。` }
          : undefined,
    }),
    hints: ['整個圓的圓心角是 360°，代表 100%。', `圓心角 = 360° × ${d.pcts[i]}%`, `360 × ${d.pcts[i]} ÷ 100`],
    solution: (
      <p>
        360° × {d.pcts[i]}% = 360 × {d.pcts[i]} ÷ 100 = <b>{ans}°</b>
      </p>
    ),
  };
}

function missingCategory(rng: Rng, level: Level, seed: number): Problem {
  const d = makeData(rng, { k: randInt(rng, 3, 5), totals: [20, 25, 50, 100] });
  const i = randInt(rng, 0, d.labels.length - 1);
  const known = d.pcts.filter((_, j) => j !== i);
  const sum = known.reduce((a, b) => a + b, 0);
  const ans = d.pcts[i];
  return {
    key: key(level, seed),
    level,
    prompt: (
      <p>
        下圖中「{d.labels[i]}」的百分率被擦掉了，它佔百分之幾？
      </p>
    ),
    figure: <PieChart slices={slicesOf(d)} unknownIndex={i} ticks={false} />,
    ...numberAnswer(ans, {
      unit: '%',
      diagnose: (x) =>
        x === sum
          ? { misconception: 'forgot-whole-100', message: `${sum}% 是其他項目的總和。全部是 100%，要用 100% 去減。` }
          : x === 360 - sum
            ? { misconception: 'angle-percent-confused', message: '全部是 100%，不是 360。360 是圓心角的度數。' }
            : undefined,
    }),
    hints: ['圓形圖全部加起來是 100%。', `其他項目加起來是 ${known.join('% + ')}% = ${sum}%`],
    solution: (
      <p>
        100% − ({known.join('% + ')}%) = 100% − {sum}% = <b>{ans}%</b>
      </p>
    ),
  };
}

const GRAPH_SCENARIOS: { text: string; ans: 0 | 1 | 2; why: string }[] = [
  { text: '全班同學最喜歡的水果，各佔全班的多少比例', ans: 0, why: '要看「部分佔全部的比例」，用圓形圖。' },
  { text: '一個月零用錢花在各種用途的比例', ans: 0, why: '要看各部分佔全部的多少，用圓形圖。' },
  { text: '學校每月用電量的增減變化', ans: 2, why: '要看「隨時間變化」的情形，用折線圖。' },
  { text: '小明一週每天的體溫變化', ans: 2, why: '要看隨時間的變化，用折線圖。' },
  { text: '六年級各班回收寶特瓶的數量比較', ans: 1, why: '要比較各班「數量」的多少，用長條圖。' },
  { text: '各種水果一箱的價錢比較', ans: 1, why: '要比較數量大小，用長條圖。' },
];

function graphType(rng: Rng, level: Level, seed: number): Problem {
  const s = pick(rng, GRAPH_SCENARIOS);
  const names = ['圓形圖', '長條圖', '折線圖'];
  return {
    key: key(level, seed),
    level,
    prompt: (
      <p>
        想讓大家看清楚「<b>{s.text}</b>」，用哪一種統計圖最合適？
      </p>
    ),
    ...choice(
      rng,
      names.map((n, i) => ({ label: n, correct: i === s.ans, misconception: i === s.ans ? undefined : 'graph-type', message: i === s.ans ? undefined : s.why })),
      { shuffled: false },
    ),
    hints: ['圓形圖：看部分佔全部的比例。', '長條圖：比較數量多少；折線圖：看隨時間的變化。'],
    solution: <p>{s.why}</p>,
  };
}

function comparePossibility(rng: Rng, level: Level, seed: number): Problem {
  const sunny = randInt(rng, 24, 32);
  const rainy = randInt(rng, 1, 4);
  const cloudy = 40 - sunny - rainy;
  const options = choice(rng, [
    { label: '抽到晴天比抽到雨天更有可能', correct: true },
    { label: '抽到雨天比抽到晴天更有可能', message: '看看表格，哪一種天氣的卡片比較多？' },
    { label: '兩種天氣被抽到的可能性一樣', message: '晴天和雨天的卡片張數不同。' },
  ]);
  return {
    key: key(level, seed),
    level,
    prompt: <p>小安把 40 張天氣紀錄卡混在一起，隨手抽一張。看表格，哪個說法正確？</p>,
    figure: (
      <table className="mx-auto text-center">
        <thead><tr><th scope="col">天氣</th><th scope="col">張數</th></tr></thead>
        <tbody>
          <tr><th scope="row">晴天</th><td>{sunny}</td></tr>
          <tr><th scope="row">陰天</th><td>{cloudy}</td></tr>
          <tr><th scope="row">雨天</th><td>{rainy}</td></tr>
        </tbody>
      </table>
    ),
    ...options,
    hints: ['找出晴天和雨天的卡片張數。', '同一疊卡片中，某種卡片越多，就越可能抽到它。'],
    solution: <p>晴天有 {sunny} 張，雨天有 {rainy} 張。晴天的卡片比較多，所以抽到晴天比抽到雨天更有可能。</p>,
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [readPercent, comparePossibility, largestOrSmallest])(rng, level, seed);
  if (level === 2) return pick(rng, [countFromPercent, percentFromCount, difference])(rng, level, seed);
  return pick(rng, [matchPie, centralAngle, missingCategory, graphType])(rng, level, seed);
}
