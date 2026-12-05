import { numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { makeRng, pick, randInt, type Rng } from '../../lib/math';

export const UNIT_ID = 'problem-solving';

export const misconceptions: Record<string, string> = {
  'sum-diff-wrong': '和差問題（含流水問題）忘了除以 2',
  'big-small-swapped': '和差問題把大數和小數弄反',
  'pattern-off-by-one': '規律問題第 n 項多加或少加一次',
  'pattern-multiply': '排桌子／火柴棒問題直接用「每個的數量 × 個數」',
  'add-instead-of-multiply': '該用乘法原理（每種都能搭配）時用了加法',
  'multiply-instead-of-add': '該分類相加（二選一）時全部相乘',
  'assumed-all-wrong-swap': '雞兔問題把雞和兔的數量弄反',
  'forgot-divide': '雞兔問題忘了除以「每換一隻多出的腳數 2」',
  'age-diff-changes': '年齡問題只讓孩子長大，忘了爸爸也會長大（年齡差不變）',
  'fence-post': '把種樹的棵數和間隔數混淆',
  'boat-water-swapped': '流水問題把船速和水速弄反',
};

type Diag = { misconception?: string; message?: string } | undefined;

/** 依「錯誤答案值 → 診斷」表來判斷常見錯誤（跳過剛好等於正解的值） */
function traps(answer: number, list: [number, string, string][]): (x: number) => Diag {
  return (x) => {
    const t = list.find(([v]) => v !== answer && v === x);
    return t ? { misconception: t[1], message: t[2] } : undefined;
  };
}

// ---------------- L1 ----------------

function sumDiff(rng: Rng, level: Level, seed: number): Problem {
  const small = randInt(rng, 8, 60);
  const diff = randInt(rng, 2, 30);
  const big = small + diff;
  const sum = big + small;
  const askBig = rng() < 0.5;
  const ans = askBig ? big : small;
  const story = pick(rng, [
    { a: '哥哥', b: '弟弟', m: '張', noun: '卡片' },
    { a: '姊姊', b: '妹妹', m: '顆', noun: '彈珠' },
    { a: '六甲', b: '六乙', m: '本', noun: '書' },
  ]);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {story.a}和{story.b}共有 {sum} {story.m}{story.noun}，{story.a}比{story.b}多 {diff} {story.m}。
        <br />
        {askBig ? story.a : story.b}有幾{story.m}？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: story.m,
      diagnose: traps(ans, [
        [askBig ? sum + diff : sum - diff, 'sum-diff-wrong', `這是「兩個${askBig ? '大數' : '小數'}」的總和，還要除以 2。`],
        [askBig ? small : big, 'big-small-swapped', `這是${askBig ? story.b : story.a}的數量喔！${story.a}比較多。`],
      ]),
    }),
    hints: [
      '畫線段圖：大數 = 小數 + 差。',
      askBig ? '把小數補成和大數一樣長：和 + 差 = 兩個大數。' : '把大數多出來的差拿掉：和 − 差 = 兩個小數。',
      askBig ? `(${sum} + ${diff}) ÷ 2` : `(${sum} − ${diff}) ÷ 2`,
    ],
    solution: (
      <p>
        {askBig
          ? `大數 = (和 + 差) ÷ 2 = (${sum} + ${diff}) ÷ 2 = `
          : `小數 = (和 − 差) ÷ 2 = (${sum} − ${diff}) ÷ 2 = `}
        <b>{ans}</b>
      </p>
    ),
  };
}

function patternTerm(rng: Rng, level: Level, seed: number): Problem {
  const a = randInt(rng, 1, 12);
  const d = randInt(rng, 2, 9);
  const n = rng() < 0.4 ? 5 : randInt(rng, 8, 20);
  const ans = a + (n - 1) * d;
  const shown = [0, 1, 2, 3].map((i) => a + i * d);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一列數依照規律排列：
        <br />
        <span className="font-mono text-3xl">{shown.join('、')}、……</span>
        <br />第 {n} 個數是多少？
      </p>
    ),
    ...numberAnswer(ans, {
      diagnose: traps(ans, [
        [a + n * d, 'pattern-off-by-one', `第 1 個數還沒有加，從第 1 個到第 ${n} 個只加了 ${n - 1} 次 ${d}。`],
        [a + (n - 2) * d, 'pattern-off-by-one', `從第 1 個到第 ${n} 個要加 ${n - 1} 次 ${d}。`],
        [n * d, 'pattern-multiply', `不是 ${n} × ${d}，第 1 個數是 ${a}，要從它開始加。`],
      ]),
    }),
    hints: [`每次都多 ${d}。`, `從第 1 個到第 ${n} 個，要加幾次 ${d}？`, `${a} + ${d} × (${n} − 1)`],
    solution: (
      <p>
        每次多 {d}，第 {n} 個數 = {a} + {d} × ({n} − 1) = {a} + {d * (n - 1)} = <b>{ans}</b>
      </p>
    ),
  };
}

function multiplyCount(rng: Rng, level: Level, seed: number): Problem {
  const s = randInt(rng, 2, 6);
  const t = randInt(rng, 2, 6);
  const story = pick(rng, [
    { a: '件上衣', b: '條褲子', q: '幾種不同的穿法' },
    { a: '種麵包', b: '種飲料', q: '幾種不同的早餐組合（一種麵包配一種飲料）' },
    { a: '條路從家到公園', b: '條路從公園到學校', q: '幾種不同的走法從家經過公園到學校' },
  ]);
  const ans = s * t;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        有 {s} {story.a}、{t} {story.b}，一共有{story.q}？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '種',
      diagnose: traps(ans, [[s + t, 'add-instead-of-multiply', `每一${story.a.slice(0, 1)}都可以搭配 ${t} 種，要用乘法：${s} × ${t}。`]]),
    }),
    hints: ['先固定第一樣，看看可以搭配幾種。', `每一${story.a.slice(0, 1)}都能配 ${t} 種，一共有 ${s} ${story.a.slice(0, 1)}。`],
    solution: (
      <p>
        每一{story.a.slice(0, 1)}可以配 {t} 種，{s} × {t} = <b>{ans}</b>（種）
      </p>
    ),
  };
}

// ---------------- L2 ----------------

function chickenRabbit(rng: Rng, level: Level, seed: number): Problem {
  const c = randInt(rng, 2, 18);
  const r = randInt(rng, 2, 15);
  const heads = c + r;
  const legs = 2 * c + 4 * r;
  const askRabbit = rng() < 0.6;
  const ans = askRabbit ? r : c;
  const extra = legs - 2 * heads;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        籠子裡有雞和兔子，一共有 {heads} 個頭、{legs} 隻腳。
        <br />
        {askRabbit ? '兔子' : '雞'}有幾隻？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '隻',
      diagnose: traps(ans, [
        [askRabbit ? c : r, 'assumed-all-wrong-swap', `這是${askRabbit ? '雞' : '兔子'}的數量喔！假設全部都是雞時，算出來多的腳是兔子造成的。`],
        [extra, 'forgot-divide', `多出 ${extra} 隻腳，但每把一隻雞換成兔子只多 2 隻腳，還要除以 2。`],
      ]),
    }),
    hints: [
      `假設 ${heads} 隻全部都是雞，會有幾隻腳？`,
      `全部是雞：${heads} × 2 = ${2 * heads} 隻腳，比實際少了 ${extra} 隻。`,
      '每把 1 隻雞換成兔子，腳就多 2 隻。',
    ],
    solution: (
      <p>
        假設全是雞：{heads} × 2 = {2 * heads}（隻腳），少了 {legs} − {2 * heads} = {extra}（隻）
        <br />
        兔子 = {extra} ÷ 2 = {r}（隻），雞 = {heads} − {r} = {c}（隻）
        <br />
        所以{askRabbit ? '兔子' : '雞'}有 <b>{ans}</b> 隻。
      </p>
    ),
  };
}

function ageProblem(rng: Rng, level: Level, seed: number): Problem {
  const k = pick(rng, [2, 3, 4]);
  // 找一組合理的年齡：孩子 5–13 歲、爸爸 28–55 歲、幾年後 1–15 年
  const candidates: { child: number; father: number; years: number }[] = [];
  for (let child = 5; child <= 13; child++) {
    for (let years = 1; years <= 15; years++) {
      const father = k * (child + years) - years;
      if (father >= 28 && father <= 55 && father - child >= 22) candidates.push({ child, father, years });
    }
  }
  const { child, father, years } =
    candidates.length > 0 ? pick(rng, candidates) : { child: 8, father: 36, years: 6 };
  const D = father - child;
  const naive = father / k - child; // 只讓孩子長大
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        今年爸爸 {father} 歲，小華 {child} 歲。幾年後，爸爸的年齡會是小華的 {k} 倍？
      </p>
    ),
    ...numberAnswer(years, {
      unit: '年後',
      diagnose: traps(years, [
        [Number.isInteger(naive) ? naive : -1, 'age-diff-changes', '過了幾年，爸爸也會長大喔！父子的年齡差永遠不變。'],
        [D / (k - 1), 'age-diff-changes', `${D / (k - 1)} 是那時候小華的年齡，題目問的是「幾年後」。`],
      ]),
    }),
    hints: [
      `父子年齡差永遠是 ${father} − ${child} = ${D} 歲。`,
      `爸爸是小華的 ${k} 倍時，年齡差 = 小華年齡的 ${k} − 1 = ${k - 1} 倍。`,
      `那時小華 = ${D} ÷ ${k - 1} = ${D / (k - 1)} 歲。`,
    ],
    solution: (
      <p>
        年齡差 {father} − {child} = {D}（歲）不會變。
        <br />
        那時小華 = {D} ÷ ({k} − 1) = {D / (k - 1)}（歲），{D / (k - 1)} − {child} = <b>{years}</b>（年後）
      </p>
    ),
  };
}

function treePlanting(rng: Rng, level: Level, seed: number): Problem {
  const gap = pick(rng, [2, 3, 4, 5, 6, 8, 10]);
  const n = randInt(rng, 6, 30); // 間隔數
  const L = gap * n;
  const mode = pick(rng, ['both', 'both', 'none', 'circle'] as const);
  const ans = mode === 'both' ? n + 1 : mode === 'none' ? n - 1 : n;
  const desc = {
    both: (
      <>
        一條 {L} 公尺長的步道，從頭到尾每隔 {gap} 公尺種一棵樹，<b>兩端都要種</b>
      </>
    ),
    none: (
      <>
        一條 {L} 公尺長的步道，每隔 {gap} 公尺種一棵樹，<b>兩端都不種</b>
      </>
    ),
    circle: (
      <>
        一個周長 {L} 公尺的圓形水池，沿著池邊每隔 {gap} 公尺種一棵樹
      </>
    ),
  }[mode];
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        {desc}，一共要種幾棵樹？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '棵',
      diagnose: traps(ans, [
        [n, 'fence-post', `${L} ÷ ${gap} = ${n} 是「間隔數」，${mode === 'both' ? '兩端都種，棵數要再加 1' : '兩端都不種，棵數要減 1'}。`],
        [n + 1, 'fence-post', mode === 'circle' ? '圍成一圈時，頭尾是同一棵樹，棵數 = 間隔數。' : '兩端都不種，棵數 = 間隔數 − 1。'],
        [n - 1, 'fence-post', mode === 'circle' ? '圍成一圈時，棵數 = 間隔數。' : '兩端都種，棵數 = 間隔數 + 1。'],
      ]),
    }),
    hints: [
      `先算有幾個間隔：${L} ÷ ${gap} = ${n}。`,
      '畫畫看：3 個間隔、兩端都種，要幾棵？',
      mode === 'both' ? '兩端都種：棵數 = 間隔數 + 1' : mode === 'none' ? '兩端都不種：棵數 = 間隔數 − 1' : '圍成一圈：棵數 = 間隔數',
    ],
    solution: (
      <p>
        間隔數 = {L} ÷ {gap} = {n}，
        {mode === 'both' ? `兩端都種：${n} + 1 = ` : mode === 'none' ? `兩端都不種：${n} − 1 = ` : `圍成一圈：棵數 = 間隔數 = `}
        <b>{ans}</b>（棵）
      </p>
    ),
  };
}

// ---------------- L3 ----------------

function streamProblem(rng: Rng, level: Level, seed: number): Problem {
  const water = randInt(rng, 1, 6);
  const boat = randInt(rng, water + 4, 24);
  const down = boat + water;
  const up = boat - water;
  const askBoat = rng() < 0.5;
  const ans = askBoat ? boat : water;
  const useTime = rng() < 0.5;
  const t = randInt(rng, 2, 5);
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一艘船在河上行駛。順著水流的方向叫「順水」，朝相反方向叫「逆水」。
        {useTime ? `順水 ${t} 小時可以行駛 ${down * t} 公里` : `順水時每小時行駛 ${down} 公里`}，逆水時每小時行駛 {up} 公里。
        <br />
        {askBoat ? '船在水不流動時的速度' : '水流的速度'}是每小時幾公里？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '公里',
      diagnose: traps(ans, [
        [askBoat ? water : boat, 'boat-water-swapped', `這是${askBoat ? '水速' : '船速'}喔！順水速度 = 船速 + 水速，逆水速度 = 船速 − 水速。`],
        [askBoat ? down + up : down - up, 'sum-diff-wrong', '這是兩倍的值，還要除以 2。'],
        [useTime ? down * t : -1, 'boat-water-swapped', `${down * t} 公里是 ${t} 小時的距離，要先算出每小時的順水速度。`],
      ]),
    }),
    hints: [
      '順水速度 = 船速 + 水速；逆水速度 = 船速 − 水速。',
      useTime ? `順水速度 = ${down * t} ÷ ${t} = ${down}（公里／小時）` : '這和「和差問題」一模一樣！',
      askBoat ? `船速 = (順水速度 + 逆水速度) ÷ 2` : `水速 = (順水速度 − 逆水速度) ÷ 2`,
    ],
    solution: (
      <p>
        {useTime && `順水速度 = ${down * t} ÷ ${t} = ${down}，`}
        {askBoat ? `船速 = (${down} + ${up}) ÷ 2 = ` : `水速 = (${down} − ${up}) ÷ 2 = `}
        <b>{ans}</b>（公里／小時）
      </p>
    ),
  };
}

function mixedCounting(rng: Rng, level: Level, seed: number): Problem {
  const a = randInt(rng, 2, 5);
  const b = randInt(rng, 2, 5);
  const c = randInt(rng, 2, 4);
  const ans = (a + b) * c;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        早餐店的主餐有 {a} 種中式、{b} 種西式，飲料有 {c} 種。小美要點<b>一份主餐</b>（中式或西式選一種）和<b>一杯飲料</b>，一共有幾種點法？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '種',
      diagnose: traps(ans, [
        [a * b * c, 'multiply-instead-of-add', `主餐是「中式或西式選一種」，主餐的選法是 ${a} + ${b}，不是 ${a} × ${b}。`],
        [a + b + c, 'add-instead-of-multiply', '每一種主餐都可以配任何一種飲料，主餐和飲料要用乘法。'],
        [a * c + b, 'multiply-instead-of-add', '西式主餐也可以配每一種飲料喔。'],
      ]),
    }),
    hints: ['先算主餐有幾種選法：二選一要用加法。', `主餐：${a} + ${b} = ${a + b} 種`, `每種主餐配 ${c} 種飲料：用乘法。`],
    solution: (
      <p>
        主餐 {a} + {b} = {a + b}（種），再配飲料：{a + b} × {c} = <b>{ans}</b>（種）
      </p>
    ),
  };
}

function hardPattern(rng: Rng, level: Level, seed: number): Problem {
  const kind = pick(rng, ['tables', 'matches'] as const);
  const n = randInt(rng, 10, 30);
  if (kind === 'tables') {
    const ans = 4 * n + 2;
    return {
      key: problemKey(UNIT_ID, level, seed),
      level,
      prompt: (
        <p>
          一張長桌的兩條長邊各坐 2 人，兩條短邊各坐 1 人。把 {n} 張桌子的短邊一張接一張排好，接在一起的短邊不能坐人。一共可以坐幾人？
        </p>
      ),
      ...numberAnswer(ans, {
        unit: '人',
        diagnose: traps(ans, [
          [6 * n, 'pattern-multiply', '桌子接起來後，中間相接的短邊就不能坐人了！'],
          [4 * n, 'pattern-off-by-one', '別忘了最左邊和最右邊的兩端還各坐 1 人。'],
          [4 * n + 4, 'pattern-off-by-one', '只有排頭和排尾兩端能坐，一共只有 2 人。'],
        ]),
      }),
      hints: ['畫畫看 1 張、2 張、3 張時各坐幾人：6、10、14……', '每多 1 張桌子，多坐 4 人（上下各 2 人）。', `上下兩排共 4 × ${n} 人，兩端再加 2 人。`],
      solution: (
        <p>
          上下兩長邊：4 × {n} = {4 * n}（人），兩端：2 人，共 {4 * n} + 2 = <b>{ans}</b>（人）
        </p>
      ),
    };
  }
  const ans = 3 * n + 1;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>用火柴棒排正方形，排成一排：1 個正方形用 4 根，2 個用 7 根，3 個用 10 根……排 {n} 個正方形要用幾根火柴棒？</p>
    ),
    ...numberAnswer(ans, {
      unit: '根',
      diagnose: traps(ans, [
        [4 * n, 'pattern-multiply', '相鄰的正方形共用一根火柴棒，不能每個都算 4 根。'],
        [3 * n, 'pattern-off-by-one', '第一個正方形要 4 根，別忘了最左邊那一根。'],
        [3 * n + 4, 'pattern-off-by-one', '再檢查一次：1 個正方形時，你的算式會得到 4 嗎？'],
      ]),
    }),
    hints: ['4、7、10……每多一個正方形多幾根？', '每多 1 個正方形只多 3 根。', `第一根 + 3 × ${n}`],
    solution: (
      <p>
        第一根 + 每個正方形 3 根：1 + 3 × {n} = <b>{ans}</b>（根）
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [sumDiff, patternTerm, multiplyCount])(rng, level, seed);
  if (level === 2) return pick(rng, [chickenRabbit, ageProblem, treePlanting])(rng, level, seed);
  return pick(rng, [streamProblem, mixedCounting, hardPattern])(rng, level, seed);
}
