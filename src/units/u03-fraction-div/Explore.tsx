import { useState } from 'react';
import PourDemo from './PourDemo';
import { Btn, Card } from '../../components/Card';
import { F, ShowFrac } from '../../components/Frac';
import { MascotSays } from '../../components/Mascot';
import { useSoundEffects } from '../../components/SoundEffects';
import { frac, fracDiv, lcm, simplify, toMixed, type Fraction } from '../../lib/math';

interface Pair {
  a: Fraction;
  b: Fraction;
}

const PRESETS: { label: string; p: Pair }[] = [
  { label: '2 ÷ ⅔', p: { a: frac(2, 1), b: frac(2, 3) } },
  { label: '¾ ÷ ¼', p: { a: frac(3, 4), b: frac(1, 4) } },
  { label: '1½ ÷ ½', p: { a: frac(3, 2), b: frac(1, 2) } },
  { label: '¾ ÷ ½', p: { a: frac(3, 4), b: frac(1, 2) } },
  { label: '2 ÷ ¾', p: { a: frac(2, 1), b: frac(3, 4) } },
  { label: '⅔ ÷ ¾', p: { a: frac(2, 3), b: frac(3, 4) } },
];

function valid({ a, b }: Pair): string | null {
  if (a.n <= 0 || b.n <= 0) return '數字要比 0 大喔！';
  if (a.n / a.d > 4) return '被除數最多到 4，不然長條圖會太長。';
  if (b.n / b.d > 2) return '除數最多到 2。';
  if (a.n / a.d / (b.n / b.d) > 16) return '會裝超過 16 杯，換大一點的除數吧！';
  return null;
}

function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      <button type="button" aria-label={`${label}減 1`} onClick={() => onChange(value - 1)} className="h-9 w-9 rounded-lg bg-slate-100 text-xl font-bold hover:bg-slate-200">
        −
      </button>
      <span className="w-8 text-center text-2xl font-bold" aria-label={label}>
        {value}
      </span>
      <button type="button" aria-label={`${label}加 1`} onClick={() => onChange(value + 1)} className="h-9 w-9 rounded-lg bg-slate-100 text-xl font-bold hover:bg-slate-200">
        +
      </button>
    </div>
  );
}

function FracEditor({ name, f, onChange }: { name: string; f: Fraction; onChange: (f: Fraction) => void }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-slate-50 p-3">
      <span className="text-sm text-slate-500">{name}</span>
      <Stepper label={`${name}分子`} value={f.n} onChange={(n) => onChange(frac(n, f.d))} />
      <div className="h-0.5 w-24 bg-slate-700" />
      <Stepper label={`${name}分母`} value={f.d} onChange={(d) => d >= 1 && onChange(frac(f.n, d))} />
    </div>
  );
}

const COLORS = ['#38bdf8', '#818cf8'];

function BarModel() {
  const effects = useSoundEffects();
  const [pair, setPair] = useState<Pair>(PRESETS[0].p);
  const [steps, setSteps] = useState(0);
  const [warn, setWarn] = useState<string | null>(null);
  const { a, b } = pair;

  const update = (p: Pair) => {
    const err = valid(p);
    if (err) {
      setWarn(err);
      return;
    }
    effects?.stop();
    setWarn(null);
    setPair(p);
    setSteps(0);
  };

  const L = lcm(a.d, b.d);
  const A = (a.n * L) / a.d; // 被除數有幾個 1/L
  const B = (b.n * L) / b.d; // 除數（一杯）有幾個 1/L
  const W = Math.max(1, Math.ceil(a.n / a.d));
  const T = W * L;
  const maxSteps = Math.ceil(A / B);
  const q = fracDiv(a, b);
  const full = Math.floor(A / B);
  const rem = simplify(frac(A - full * B, B));
  const pour = (next: number) => {
    setSteps(next);
    effects?.play(next < maxSteps ? 'pour' : 'complete');
  };

  const X0 = 20;
  const WIDTH = 600;
  const x = (u: number) => X0 + (u * WIDTH) / T;

  return (
    <Card title="量杯模型：可以裝滿幾杯？" icon="🥤">
      <p className="text-lg text-slate-600">
        「<ShowFrac f={a} mixed /> ÷ <ShowFrac f={b} />」的意思是：<ShowFrac f={a} mixed /> 公升的果汁，每杯裝 <ShowFrac f={b} /> 公升，可以裝幾杯？
      </p>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((pr) => (
          <Btn key={pr.label} onClick={() => update(pr.p)} active={pr.p.a.n * a.d === a.n * pr.p.a.d && pr.p.b.n * b.d === b.n * pr.p.b.d}>
            {pr.label}
          </Btn>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <FracEditor name="被除數" f={a} onChange={(f) => update({ a: f, b })} />
        <span className="text-4xl font-bold">÷</span>
        <FracEditor name="除數（一杯）" f={b} onChange={(f) => update({ a, b: f })} />
      </div>
      {warn && <p className="rounded-xl bg-amber-50 p-3 text-lg text-amber-800">⚠️ {warn}</p>}

      <svg viewBox="0 0 640 170" className="w-full" role="img" aria-label="量杯長條圖">
        {/* 被除數：果汁 */}
        <text x={X0} y={16} fontSize="14" fill="#64748b">
          果汁
        </text>
        <rect x={X0} y={24} width={WIDTH} height={40} fill="#f8fafc" stroke="#cbd5e1" />
        <rect x={X0} y={24} width={x(A) - X0} height={40} fill="#fcd34d" />
        {Array.from({ length: T + 1 }, (_, u) => (
          <line key={u} x1={x(u)} x2={x(u)} y1={u % L === 0 ? 18 : 24} y2={u % L === 0 ? 70 : 64} stroke={u % L === 0 ? '#334155' : '#94a3b8'} strokeWidth={u % L === 0 ? 2.5 : 1} />
        ))}
        {Array.from({ length: W + 1 }, (_, w) => (
          <text key={w} x={x(w * L)} y={86} textAnchor="middle" fontSize="15" fontWeight="bold" fill="#334155">
            {w}
          </text>
        ))}

        {/* 一杯一杯裝 */}
        <text x={X0} y={108} fontSize="14" fill="#64748b">
          倒進杯子
        </text>
        {Array.from({ length: steps }, (_, k) => {
          const s = k * B;
          const e = Math.min((k + 1) * B, A);
          const partial = e - s < B;
          return (
            <g key={k}>
              <rect x={x(s) + 1} y={114} width={Math.max(x(e) - x(s) - 2, 2)} height={36} rx={6} fill={COLORS[k % 2]} opacity={partial ? 0.55 : 1} />
              <text x={(x(s) + x(e)) / 2} y={138} textAnchor="middle" fontSize="15" fontWeight="bold" fill="white">
                {partial ? `${rem.n}/${rem.d}` : k + 1}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center gap-3">
        <Btn variant="primary" onClick={() => pour(steps + 1)} disabled={steps >= maxSteps}>
          🥤 倒一杯
        </Btn>
        <Btn onClick={() => pour(maxSteps)} disabled={steps >= maxSteps}>
          全部倒完
        </Btn>
        <Btn onClick={() => { effects?.stop(); setSteps(0); }}>↺ 重來</Btn>
      </div>

      {steps >= maxSteps ? (
        <MascotSays mood="cheer" size={64}>
          {full > 0 ? `裝滿 ${full} 杯` : '連 1 杯都裝不滿'}
          {rem.n > 0 && (
            <>
              ，{full > 0 ? '還剩' : '只能裝'} <F n={rem.n} d={rem.d} /> 杯
            </>
          )}
          ！所以 <ShowFrac f={a} mixed /> ÷ <ShowFrac f={b} /> = <b className="text-xl">{<ShowFrac f={q} mixed />}</b>
        </MascotSays>
      ) : (
        <MascotSays mood="think" size={64}>
          {steps === 0 ? '按「倒一杯」，看看果汁可以裝幾杯？' : `已經倒了 ${steps} 杯，還有果汁嗎？`}
        </MascotSays>
      )}

      {steps >= maxSteps && <WhyFlip a={a} b={b} L={L} A={A} B={B} />}
    </Card>
  );
}

function WhyFlip({ a, b, L, A, B }: { a: Fraction; b: Fraction; L: number; A: number; B: number }) {
  const q = fracDiv(a, b);
  const m = toMixed(q);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl bg-sky-50 p-4 text-lg leading-loose">
        <p className="font-bold text-sky-800">方法一：通分後看「有幾個 1/{L}」</p>
        <p>
          <ShowFrac f={a} /> = <F n={A} d={L} />，<ShowFrac f={b} /> = <F n={B} d={L} />
        </p>
        <p>
          {A} 個 <F n={1} d={L} /> 裡有幾個 {B} 個 <F n={1} d={L} />？→ {A} ÷ {B} = <F n={A} d={B} />
        </p>
      </div>
      <div className="rounded-2xl bg-amber-50 p-4 text-lg leading-loose">
        <p className="font-bold text-amber-800">方法二：乘以除數的倒數</p>
        <p>
          <F n={a.n} d={a.d} /> ÷ <F n={b.n} d={b.d} /> = <F n={a.n} d={a.d} /> × <F n={b.d} d={b.n} /> = <F n={a.n * b.d} d={a.d * b.n} />
        </p>
        <p>
          兩種方法答案一樣：<b>{m.n === 0 ? m.whole : <ShowFrac f={q} mixed />}</b> ✨
        </p>
      </div>
    </div>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <PourDemo />
      <BarModel />
    </div>
  );
}
