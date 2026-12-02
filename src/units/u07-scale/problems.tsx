import { choice, numberAnswer } from '../../engine/builders';
import { problemKey, type Level, type Problem } from '../../engine/types';
import { makeRng, pick, randInt, shuffle, type Rng } from '../../lib/math';

export const UNIT_ID = 'scale';

export const misconceptions: Record<string, string> = {
  'angle-scaled': '以為放大或縮小後，角度也會跟著變',
  'scale-added': '放大時把邊長「加上」倍數，而不是「乘以」倍數',
  'scale-inverted': '放大／縮小或比例尺換算時，乘除顛倒',
  'area-linear': '以為邊長變成 k 倍，面積也只變成 k 倍（應該是 k × k 倍）',
  'unit-conversion': '公分、公尺、公里的單位換算錯誤',
  'scale-detail': '以為比例尺後面的數越大，地圖畫得越詳細',
};

const CM_PER_M = 100;
const CM_PER_KM = 100000;

/** 檢查 x 是不是答案「差了 10 倍、100 倍、1000 倍…」的單位換算錯誤 */
function isUnitSlip(x: number, ans: number): boolean {
  if (x <= 0 || ans <= 0) return false;
  return [10, 100, 1000, 10000, 100000].some((k) => Math.abs(x - ans * k) < 1e-9 || Math.abs(x * k - ans) < 1e-9);
}

/** 線段比例尺示意圖 */
export function ScaleBarFig({ step, unit }: { step: number; unit: string }) {
  const W = 60; // 1 公分 = 60 px（示意）
  return (
    <svg viewBox="0 0 280 70" className="w-72" role="img" aria-label={`線段比例尺：每 1 公分代表 ${step} ${unit}`}>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={20 + i * W} y={20} width={W} height={12} fill={i % 2 ? '#fff' : '#0f172a'} stroke="#0f172a" strokeWidth="2" />
          <text x={20 + i * W} y={52} textAnchor="middle" fontSize="13" fill="#0f172a">
            {i * step}
          </text>
        </g>
      ))}
      <text x={20 + 4 * W} y={52} textAnchor="middle" fontSize="13" fill="#0f172a">
        {4 * step}
      </text>
      <text x={20 + 4 * W + 2} y={30} fontSize="13" fill="#0f172a">
        {unit}
      </text>
      <text x={20 + W / 2} y={14} textAnchor="middle" fontSize="11" fill="#be123c">
        1 公分
      </text>
    </svg>
  );
}

// ---------------- L1 ----------------

const SHAPES = ['長方形', '三角形', '平行四邊形', '梯形'];

function sideLength(rng: Rng, level: Level, seed: number): Problem {
  const shape = pick(rng, SHAPES);
  const shrink = rng() < 0.3;
  const k = shrink ? 2 : pick(rng, [2, 3, 4]);
  const a = shrink ? randInt(rng, 2, 9) * 2 : randInt(rng, 2, 12);
  const ans = shrink ? a / k : a * k;
  const verb = shrink ? `縮小成 1/${k} 倍` : `放大成 ${k} 倍`;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個{shape}有一條邊長 {a} 公分。把它<b className="text-sky-700">{verb}</b>畫出來。新圖上和這條邊對應的邊有幾公分長？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '公分',
      diagnose: (x) => {
        if (!shrink && x === a + k) return { misconception: 'scale-added', message: `放大 ${k} 倍是把邊長「乘以」${k}，不是加上 ${k}。` };
        if (!shrink && x * k === a) return { misconception: 'scale-inverted', message: '放大圖的邊會變長，應該用乘法喔！' };
        if (shrink && x === a * k) return { misconception: 'scale-inverted', message: '縮小圖的邊會變短，應該用除法喔！' };
        if (shrink && x === a - k) return { misconception: 'scale-added', message: `縮小成 1/${k} 倍是「除以」${k}，不是減掉 ${k}。` };
        return undefined;
      },
    }),
    hints: [
      shrink ? `縮小成 1/${k} 倍：每條邊都變成原來的 1/${k}。` : `放大 ${k} 倍：每條邊都變成原來的 ${k} 倍。`,
      shrink ? `${a} ÷ ${k} = ？` : `${a} × ${k} = ？`,
    ],
    solution: (
      <p>
        對應邊成比例：{shrink ? `${a} ÷ ${k}` : `${a} × ${k}`} = <b>{ans}</b>（公分）
      </p>
    ),
  };
}

function cornerAngle(rng: Rng, level: Level, seed: number): Problem {
  const shape = pick(rng, ['三角形', '四邊形', '五邊形']);
  const angle = pick(rng, [30, 35, 40, 45, 50, 60, 70, 75, 80, 110, 120]);
  const shrink = rng() < 0.3;
  const k = shrink ? 2 : pick(rng, [2, 3, 4]);
  const verb = shrink ? `縮小成 1/${k} 倍` : `放大成 ${k} 倍`;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個{shape}有一個角是 {angle}°。把它<b className="text-sky-700">{verb}</b>畫出來。新圖上和這個角對應的角是幾度？
      </p>
    ),
    ...numberAnswer(angle, {
      unit: '度',
      diagnose: (x) =>
        x === angle * k || x * k === angle
          ? { misconception: 'angle-scaled', message: '放大圖、縮小圖的形狀一樣，對應角的大小不會改變！' }
          : undefined,
    }),
    hints: ['放大圖、縮小圖和原圖的「形狀」一樣嗎？', '只有邊長會變，角度不會變。'],
    solution: (
      <p>
        放大圖、縮小圖的對應角相等，所以還是 <b>{angle}</b>°。
      </p>
    ),
  };
}

// ---------------- L2 ----------------

const SCALES = [1000, 2000, 5000, 10000, 20000, 50000, 100000];

/** 隨機產生「比例尺 + 圖上距離」，並決定實際距離用公尺還是公里表示 */
function mapSetup(rng: Rng) {
  const N = pick(rng, SCALES);
  let d = randInt(rng, 2, 12);
  const useKm = N >= 50000;
  if (useKm && N === 50000 && d % 2 === 1) d += 1; // 讓公里數是整數
  const realCm = d * N;
  const real = useKm ? realCm / CM_PER_KM : realCm / CM_PER_M;
  return { N, d, realCm, real, unit: useKm ? '公里' : '公尺' };
}

function mapToReal(rng: Rng, level: Level, seed: number): Problem {
  const { N, d, realCm, real, unit } = mapSetup(rng);
  const per = unit === '公里' ? CM_PER_KM : CM_PER_M;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一張地圖的比例尺是 <b>1：{N}</b>。地圖上兩地相距 {d} 公分，實際距離是多少<b>{unit}</b>？
      </p>
    ),
    ...numberAnswer(real, {
      unit,
      diagnose: (x) => {
        if (x === realCm) return { misconception: 'unit-conversion', message: `${realCm} 是「公分」，還要換成${unit}喔！` };
        if (isUnitSlip(x, real)) return { misconception: 'unit-conversion', message: `再檢查一次單位換算：1 ${unit} = ${per} 公分。` };
        if (x * N === d || x === d) return { misconception: 'scale-inverted', message: `1：${N} 表示圖上 1 公分代表實際 ${N} 公分，要用乘法。` };
        return undefined;
      },
    }),
    hints: [
      `1：${N} 表示圖上 1 公分＝實際 ${N} 公分。`,
      `實際距離 = ${d} × ${N} = ${realCm} 公分`,
      `1 ${unit} = ${per} 公分，${realCm} ÷ ${per} = ？`,
    ],
    solution: (
      <p>
        {d} × {N} = {realCm}（公分）= <b>{real}</b> {unit}
      </p>
    ),
  };
}

function realToMap(rng: Rng, level: Level, seed: number): Problem {
  const { N, d, realCm, real, unit } = mapSetup(rng);
  const per = unit === '公里' ? CM_PER_KM : CM_PER_M;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        兩地實際相距 {real} {unit}。畫在比例尺 <b>1：{N}</b> 的地圖上，圖上距離是幾<b>公分</b>？
      </p>
    ),
    ...numberAnswer(d, {
      unit: '公分',
      diagnose: (x) => {
        if (x === real * N || x === realCm * N) return { misconception: 'scale-inverted', message: '地圖上的距離會比實際短很多，要用除法喔！' };
        if (isUnitSlip(x, d)) return { misconception: 'unit-conversion', message: `先把 ${real} ${unit} 換成公分：${real} × ${per} = ${realCm} 公分。` };
        return undefined;
      },
    }),
    hints: [`先換成公分：${real} ${unit} = ${realCm} 公分。`, `圖上距離 = 實際距離 ÷ ${N}`, `${realCm} ÷ ${N} = ？`],
    solution: (
      <p>
        {real} {unit} = {realCm} 公分，{realCm} ÷ {N} = <b>{d}</b>（公分）
      </p>
    ),
  };
}

function scaleBar(rng: Rng, level: Level, seed: number): Problem {
  const useKm = rng() < 0.5;
  const step = useKm ? pick(rng, [1, 2, 5, 10]) : pick(rng, [50, 100, 200, 500]);
  const unit = useKm ? '公里' : '公尺';
  const d = randInt(rng, 2, 9);
  const ans = d * step;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        地圖上畫著下面的線段比例尺。地圖上兩地相距 {d} 公分，實際距離是多少{unit}？
      </p>
    ),
    figure: <ScaleBarFig step={step} unit={unit} />,
    ...numberAnswer(ans, {
      unit,
      diagnose: (x) =>
        isUnitSlip(x, ans) ? { misconception: 'unit-conversion', message: `看清楚比例尺的單位是「${unit}」。` } : undefined,
    }),
    hints: [`線段比例尺上每 1 公分代表多少${unit}？`, `每 1 公分代表 ${step} ${unit}，${d} 公分就是 ${d} 個 ${step}。`],
    solution: (
      <p>
        1 公分代表 {step} {unit}，{d} × {step} = <b>{ans}</b> {unit}
      </p>
    ),
  };
}

// ---------------- L3 ----------------

function areaRatio(rng: Rng, level: Level, seed: number): Problem {
  const shrink = rng() < 0.3;
  const k = shrink ? 2 : pick(rng, [2, 3]);
  const w = shrink ? randInt(rng, 2, 8) * 2 : randInt(rng, 2, 9);
  const h = shrink ? randInt(rng, 2, 8) * 2 : randInt(rng, 2, 9);
  const area = w * h;
  const ans = shrink ? area / (k * k) : area * k * k;
  const verb = shrink ? `縮小成 1/${k} 倍` : `放大成 ${k} 倍`;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        一個長 {w} 公分、寬 {h} 公分的長方形，<b className="text-sky-700">{verb}</b>後，面積是多少平方公分？
      </p>
    ),
    ...numberAnswer(ans, {
      unit: '平方公分',
      diagnose: (x) => {
        if (x === (shrink ? area / k : area * k)) {
          return {
            misconception: 'area-linear',
            message: `長和寬「都」變成 ${shrink ? `1/${k}` : k} 倍，所以面積變成 ${shrink ? `1/${k * k}` : `${k} × ${k} = ${k * k}`} 倍。`,
          };
        }
        if (x === area) return { message: '這是原來的面積，放大或縮小後面積會改變喔！' };
        return undefined;
      },
    }),
    hints: [
      `先算新的長和寬：${shrink ? `${w} ÷ ${k}、${h} ÷ ${k}` : `${w} × ${k}、${h} × ${k}`}`,
      `新的長 ${shrink ? w / k : w * k} 公分、寬 ${shrink ? h / k : h * k} 公分`,
      '長 × 寬 = 面積',
    ],
    solution: (
      <p>
        新的長方形是 {shrink ? w / k : w * k} × {shrink ? h / k : h * k} = <b>{ans}</b>（平方公分）
        <br />
        也就是原來面積 {area} 的 {shrink ? `1/${k * k}` : k * k} 倍。
      </p>
    ),
  };
}

function findScale(rng: Rng, level: Level, seed: number): Problem {
  const N = pick(rng, SCALES);
  const d = randInt(rng, 2, 8);
  const realCm = d * N;
  const useKm = realCm % CM_PER_KM === 0;
  const real = useKm ? realCm / CM_PER_KM : realCm / CM_PER_M;
  const unit = useKm ? '公里' : '公尺';
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        地圖上 {d} 公分代表實際距離 {real} {unit}。這張地圖的比例尺是 1：□，□ 是多少？
      </p>
    ),
    ...numberAnswer(N, {
      diagnose: (x) => {
        if (isUnitSlip(x, N)) return { misconception: 'unit-conversion', message: `比例尺的前後項單位要相同：先把 ${real} ${unit} 換成公分。` };
        if (x === d * real || (real > 0 && x * real === d)) return { misconception: 'scale-inverted', message: '要用「實際距離 ÷ 圖上距離」，而且單位都要是公分。' };
        return undefined;
      },
    }),
    hints: [
      `先把實際距離換成公分：${real} ${unit} = ${realCm} 公分。`,
      `圖上 ${d} 公分代表 ${realCm} 公分，那圖上 1 公分代表多少公分？`,
      `${realCm} ÷ ${d} = ？`,
    ],
    solution: (
      <p>
        {real} {unit} = {realCm} 公分，{realCm} ÷ {d} = {N}，比例尺是 1：<b>{N}</b>
      </p>
    ),
  };
}

function compareMaps(rng: Rng, level: Level, seed: number): Problem {
  const [n1, n2] = shuffle(rng, SCALES).slice(0, 2);
  const detailed = n1 < n2 ? '甲' : '乙';
  const ask = pick(rng, ['detail', 'longer'] as const);
  const question =
    ask === 'detail' ? '哪一張地圖畫得比較詳細？' : '同樣是實際 1 公里的路，畫在哪一張地圖上會比較長？';
  const wrongMsg = `1：${Math.min(n1, n2)} 表示圖上 1 公分只代表 ${Math.min(n1, n2)} 公分，代表的實際距離比較短，所以同樣的距離會畫得比較長、比較詳細。`;
  return {
    key: problemKey(UNIT_ID, level, seed),
    level,
    prompt: (
      <p>
        甲地圖的比例尺是 1：{n1}，乙地圖的比例尺是 1：{n2}。{question}
      </p>
    ),
    ...choice(
      rng,
      [
        { label: `甲地圖（1：${n1}）`, correct: detailed === '甲', misconception: 'scale-detail', message: wrongMsg },
        { label: `乙地圖（1：${n2}）`, correct: detailed === '乙', misconception: 'scale-detail', message: wrongMsg },
        { label: '一樣', misconception: 'scale-detail', message: '比例尺不同，畫出來的長度就不一樣。' },
      ],
      { shuffled: false },
    ),
    hints: ['比較兩張地圖上「1 公分」各代表實際多少公分。', '1 公分代表的實際距離越短，地圖就畫得越大、越詳細。'],
    solution: (
      <p>
        甲：1 公分代表 {n1} 公分；乙：1 公分代表 {n2} 公分。
        <br />
        後項比較小的 <b>{detailed}地圖</b>畫得比較詳細，同樣的距離也畫得比較長。
      </p>
    ),
  };
}

export function generate(level: Level, seed: number): Problem {
  const rng = makeRng(seed);
  if (level === 1) return pick(rng, [sideLength, sideLength, cornerAngle])(rng, level, seed);
  if (level === 2) return pick(rng, [mapToReal, realToMap, scaleBar])(rng, level, seed);
  return pick(rng, [areaRatio, findScale, compareMaps])(rng, level, seed);
}
