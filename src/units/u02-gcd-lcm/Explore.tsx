import { useState } from 'react';
import FrogDemo from './FrogDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { gcd, lcm, primeFactors } from '../../lib/math';

// ---------------- 比較兩數的質因數 ----------------

const VENN_PRESETS: [number, number][] = [
  [12, 18],
  [24, 36],
  [20, 30],
  [8, 15],
  [16, 40],
  [45, 60],
  [22, 33],
  [9, 10],
];

/** 把兩數的質因數拆成：只有 A 有、共同、只有 B 有 */
export function splitFactors(a: number, b: number) {
  const fa = primeFactors(a);
  const fb = [...primeFactors(b)];
  const common: number[] = [];
  const onlyA: number[] = [];
  for (const p of fa) {
    const i = fb.indexOf(p);
    if (i >= 0) {
      common.push(p);
      fb.splice(i, 1);
    } else onlyA.push(p);
  }
  return { onlyA, common, onlyB: fb };
}

const STEP_TEXT = [
  '先把兩個數都做質因數分解。',
  '把兩邊相同的質因數一個對一個配對，每一對只在中間寫一次。',
  '中間重疊的質因數相乘，就是最大公因數！',
  '把圖中三個區域寫出的質因數全部相乘，就是最小公倍數。',
];

function Chips({ xs, x, y0, color }: { xs: number[]; x: number; y0: number; color: string }) {
  const gap = 34;
  const top = y0 - ((xs.length - 1) * gap) / 2;
  return (
    <>
      {xs.map((p, i) => (
        <g key={i} style={{ transition: 'all 0.6s' }}>
          <circle cx={x} cy={top + i * gap} r={15} fill={color} />
          <text x={x} y={top + i * gap + 6} textAnchor="middle" fontSize="17" fontWeight="bold" fill="white">
            {p}
          </text>
        </g>
      ))}
    </>
  );
}

function FactorVenn() {
  const [[a, b], setPair] = useState<[number, number]>(VENN_PRESETS[0]);
  const [step, setStep] = useState(0);
  const { onlyA, common, onlyB } = splitFactors(a, b);
  const g = gcd(a, b);
  const L = lcm(a, b);
  const coprime = common.length === 0;

  // step 0：還沒分類，兩邊各自列出全部質因數
  const leftChips = step === 0 ? primeFactors(a) : onlyA;
  const rightChips = step === 0 ? primeFactors(b) : onlyB;

  return (
    <Card title="用質因數分解求最大公因數與最小公倍數" icon="🔵">
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>選兩個數：</span>
        {VENN_PRESETS.map(([x, y]) => (
          <Btn
            key={`${x}-${y}`}
            active={x === a && y === b}
            onClick={() => {
              setPair([x, y]);
              setStep(0);
            }}
          >
            {x} 和 {y}
          </Btn>
        ))}
      </div>

      <p className="text-xl">
        {a} = {primeFactors(a).join(' × ')}　　{b} = {primeFactors(b).join(' × ')}
      </p>

      <svg viewBox="0 0 500 240" className="w-full max-w-xl" role="img" aria-label={`比較 ${a} 和 ${b} 的質因數，中間是兩數共有的部分`}>
        <ellipse cx="185" cy="125" rx="150" ry="100" fill="#38bdf8" fillOpacity="0.15" stroke="#0284c7" strokeWidth="3" />
        <ellipse cx="315" cy="125" rx="150" ry="100" fill="#fb923c" fillOpacity="0.15" stroke="#ea580c" strokeWidth="3" />
        <text x="95" y="22" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#0369a1">
          {a} 的質因數
        </text>
        <text x="405" y="22" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#c2410c">
          {b} 的質因數
        </text>
        <Chips xs={leftChips} x={step === 0 ? 120 : 110} y0={125} color="#0284c7" />
        <Chips xs={rightChips} x={step === 0 ? 380 : 390} y0={125} color="#ea580c" />
        {step >= 1 && <Chips xs={common} x={250} y0={125} color={step >= 2 ? '#16a34a' : '#7c3aed'} />}
        {step >= 1 && coprime && (
          <text x="250" y="131" textAnchor="middle" fontSize="16" fill="#64748b">
            （空的）
          </text>
        )}
      </svg>

      <MascotSays mood={step >= 2 ? 'cheer' : 'think'} size={64}>
        {STEP_TEXT[step]}
        {step >= 1 && coprime && (
          <>
            <br />
            中間沒有共同的質因數 → {a} 和 {b} <b className="text-rose-700">互質</b>，最大公因數是 1。
          </>
        )}
      </MascotSays>

      {step >= 2 && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-emerald-50 p-4 text-xl">
            <p className="text-base font-bold text-emerald-800">最大公因數</p>
            {coprime ? '兩數互質，最大公因數是 1' : `${common.join(' × ')} = `}
            {!coprime && <b>{g}</b>}
          </div>
          {step >= 3 && (
            <div className="rounded-2xl bg-amber-50 p-4 text-xl">
              <p className="text-base font-bold text-amber-800">最小公倍數</p>
              {[...onlyA, ...common, ...onlyB].join(' × ')} = <b>{L}</b>
              {!coprime && <p className="text-base text-slate-600">（不是 {a} × {b} = {a * b}，因為共同的部分只能算一次）</p>}
            </div>
          )}
        </div>
      )}

      <div className="flex gap-2">
        <Btn variant="primary" sound={step === 2 ? "complete" : "step"} onClick={() => setStep((s) => Math.min(s + 1, 3))} disabled={step >= 3}>
          下一步 →
        </Btn>
        <Btn onClick={() => setStep(0)}>↺ 重來</Btn>
      </div>
    </Card>
  );
}

// ---------------- 鋪磁磚 ----------------

const WALLS: [number, number][] = [
  [12, 18],
  [16, 24],
  [20, 30],
  [15, 25],
  [8, 12],
  [18, 27],
];

function TileWall() {
  const [[h, w], setWall] = useState<[number, number]>(WALLS[0]);
  const [s, setS] = useState<number | null>(null);
  const [found, setFound] = useState<number[]>([]);
  const g = gcd(h, w);
  const sizes = Array.from({ length: Math.min(h, w) - 1 }, (_, i) => i + 2);

  const scale = Math.min(460 / w, 260 / h);
  const W = w * scale;
  const H = h * scale;
  const fits = s !== null && h % s === 0 && w % s === 0;
  const cols = s ? Math.floor(w / s) : 0;
  const rows = s ? Math.floor(h / s) : 0;

  const choose = (x: number) => {
    setS(x);
    if (h % x === 0 && w % x === 0) setFound((f) => (f.includes(x) ? f : [...f, x].sort((p, q) => p - q)));
  };

  return (
    <Card title="鋪磁磚：最大可以用多大的正方形？" icon="🧱">
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>牆面：</span>
        {WALLS.map(([x, y]) => (
          <Btn
            key={`${x}-${y}`}
            active={x === h && y === w}
            onClick={() => {
              setWall([x, y]);
              setS(null);
              setFound([]);
            }}
          >
            {y} × {x}
          </Btn>
        ))}
      </div>
      <p className="text-lg text-slate-600">
        牆長 {w} 公分、寬 {h} 公分。選一種正方形磁磚的邊長，磁磚不能切開，要剛好貼滿。
      </p>
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>磁磚邊長：</span>
        {sizes.map((x) => (
          <Btn key={x} active={x === s} onClick={() => choose(x)}>
            {x}
          </Btn>
        ))}
      </div>

      <svg viewBox={`0 0 ${W + 20} ${H + 20}`} className="w-full max-w-xl" role="img" aria-label={`${w} × ${h} 的牆面${s ? `，邊長 ${s} 的磁磚` : ''}`}>
        <rect x={10} y={10} width={W} height={H} fill={s && !fits ? '#fecdd3' : '#f1f5f9'} stroke="#334155" strokeWidth="2" />
        {s &&
          Array.from({ length: rows * cols }, (_, i) => {
            const r = Math.floor(i / cols);
            const c = i % cols;
            return (
              <rect
                key={i}
                x={10 + c * s * scale + 1}
                y={10 + r * s * scale + 1}
                width={s * scale - 2}
                height={s * scale - 2}
                rx={3}
                fill={(r + c) % 2 ? '#7dd3fc' : '#bae6fd'}
              />
            );
          })}
      </svg>

      {s === null ? (
        <MascotSays mood="think" size={64}>
          選一個磁磚邊長試試看！
        </MascotSays>
      ) : fits ? (
        <MascotSays mood={s === g ? 'cheer' : 'happy'} size={64}>
          {s} 公分可以剛好貼滿！（{w} ÷ {s} = {w / s}，{h} ÷ {s} = {h / s}）
          {s === g ? (
            <>
              <br />
              這是<b>最大</b>的！{g} 就是 {w} 和 {h} 的<b className="text-emerald-700">最大公因數</b> 🎉
            </>
          ) : (
            ' 還有更大的嗎？'
          )}
        </MascotSays>
      ) : (
        <MascotSays mood="think" size={64}>
          {s} 公分貼不滿，紅色的地方會空出來，因為 {w % s !== 0 ? `${w} ÷ ${s}` : `${h} ÷ ${s}`} 除不盡。
        </MascotSays>
      )}

      {found.length > 0 && (
        <p className="text-lg">
          ✅ 可以用的邊長：<b>{found.join('、')}</b>　← 這些都是 {w} 和 {h} 的<b>公因數</b>
        </p>
      )}
    </Card>
  );
}

// ---------------- 公車時刻表 ----------------

const BUS_PRESETS: [number, number][] = [
  [6, 8],
  [4, 6],
  [10, 15],
  [12, 18],
  [6, 9],
];

function BusTimeline() {
  const [[a, b], setPair] = useState<[number, number]>(BUS_PRESETS[0]);
  const L = lcm(a, b);
  const end = L * 2;
  const x = (t: number) => 40 + (t / end) * 560;
  const times = (k: number) => Array.from({ length: Math.floor(end / k) + 1 }, (_, i) => i * k);

  return (
    <Card title="兩路公車什麼時候再一起出發？" icon="🚌">
      <div className="flex flex-wrap items-center gap-2 text-lg">
        {BUS_PRESETS.map(([p, q]) => (
          <Btn key={`${p}-${q}`} active={p === a && q === b} onClick={() => setPair([p, q])}>
            每 {p} 分和每 {q} 分
          </Btn>
        ))}
      </div>
      <svg viewBox="0 0 620 150" className="w-full" role="img" aria-label={`每 ${a} 分鐘和每 ${b} 分鐘發車的時刻表`}>
        {times(L).map((t) => (
          <rect key={`c${t}`} x={x(t) - 10} y={14} width={20} height={100} rx={8} fill="#fde68a" />
        ))}
        {[
          { k: a, y: 44, color: '#0284c7', name: `甲（${a}分）` },
          { k: b, y: 84, color: '#ea580c', name: `乙（${b}分）` },
        ].map((row) => (
          <g key={row.y}>
            <text x={0} y={row.y + 5} fontSize="12" fill={row.color} fontWeight="bold">
              {row.name}
            </text>
            <line x1={x(0)} x2={x(end)} y1={row.y} y2={row.y} stroke="#cbd5e1" strokeWidth="2" />
            {times(row.k).map((t) => (
              <circle key={t} cx={x(t)} cy={row.y} r={7} fill={row.color} />
            ))}
          </g>
        ))}
        {times(L).map((t) => (
          <text key={`t${t}`} x={x(t)} y={136} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#92400e">
            {t} 分
          </text>
        ))}
      </svg>
      <MascotSays mood="cheer" size={64}>
        黃色的時間兩路公車同時出發：0、{L}、{L * 2}… 都是 {a} 和 {b} 的<b>公倍數</b>。
        <br />
        下一次同時發車是 <b>{L}</b> 分鐘後 → {a} 和 {b} 的<b className="text-amber-700">最小公倍數</b>！
      </MascotSays>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <FrogDemo />
      <FactorVenn />
      <TileWall />
      <BusTimeline />
    </div>
  );
}
