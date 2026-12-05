import { useState } from 'react';
import BlocksDemo from './BlocksDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { isPrime } from '../../lib/math';

function PrimeAndComposite() {
  const [selected, setSelected] = useState(2);
  const factors = Array.from({ length: selected }, (_, i) => i + 1).filter((n) => selected % n === 0);
  const kind = isPrime(selected) ? '是質數' : '是合數';
  return (
    <Card title="小於 20 的質數與合數" icon="🔍">
      <p className="text-lg text-slate-600">點一個數，看看它有哪些因數。</p>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10" role="group" aria-label="2 到 19">
        {Array.from({ length: 18 }, (_, i) => i + 2).map((n) => (
          <Btn key={n} active={selected === n} onClick={() => setSelected(n)}>{n}</Btn>
        ))}
      </div>
      <MascotSays mood="think" size={64}>
        {selected} 的因數有 {factors.join('、')}，所以 {selected} {kind}。
      </MascotSays>
    </Card>
  );
}

// ---------------- 質因數分解與短除法 ----------------

const STARTS = [24, 36, 48, 60, 66, 72, 78, 90, 96, 100, 120, 150, 180];
const DIVISORS = [2, 3, 5, 11, 13];

function FactorTree() {
  const [n, setN] = useState(60);
  const [divs, setDivs] = useState<number[]>([]);
  const [msg, setMsg] = useState('點一個質數，試試看能不能整除！');

  const values = [n];
  for (const d of divs) values.push(values[values.length - 1] / d);
  const current = values[values.length - 1];
  const done = isPrime(current);
  const leaves = [...divs, current];

  const tryDiv = (p: number) => {
    if (done) return;
    if (current % p !== 0) {
      setMsg(`${current} ÷ ${p} 除不盡，換一個質數試試看。`);
      return;
    }
    const q = current / p;
    setDivs((ds) => [...ds, p]);
    setMsg(isPrime(q) ? `${current} ÷ ${p} = ${q}，${q} 是質數，分解完成！🎉` : `${current} ÷ ${p} = ${q}，${q} 還不是質數，繼續分解。`);
  };

  const restart = (m: number) => {
    setN(m);
    setDivs([]);
    setMsg('點一個質數，試試看能不能整除！');
  };

  // 樹的座標：每往下一層，往右下移；分解出的質因數放在左下
  const STEP_X = 34;
  const STEP_Y = 64;
  const R = 22;
  const pos = (k: number) => ({ x: 70 + k * STEP_X, y: 36 + k * STEP_Y });
  const depth = divs.length;
  const width = pos(depth).x + 60;
  const height = pos(depth).y + 40;

  return (
    <Card title="質因數分解：用圖和短除法記錄" icon="🌳">
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>選一個數：</span>
        {STARTS.map((m) => (
          <Btn key={m} active={m === n} onClick={() => restart(m)}>
            {m}
          </Btn>
        ))}
      </div>

      <div className="grid items-start gap-6 md:grid-cols-2">
        <div>
          <p className="mb-2 text-base font-bold text-slate-500">用樹狀圖記錄</p>
          <svg viewBox={`0 0 ${Math.max(width, 200)} ${height}`} className="w-full max-w-sm" role="img" aria-label={`用樹狀圖表示 ${n} 的質因數分解`}>
            {divs.map((p, k) => {
              const a = pos(k);
              const b = pos(k + 1);
              const leaf = { x: a.x - STEP_X, y: b.y };
              return (
                <g key={k}>
                  <line x1={a.x} y1={a.y + R} x2={leaf.x} y2={leaf.y - R} stroke="#94a3b8" strokeWidth="3" />
                  <line x1={a.x} y1={a.y + R} x2={b.x} y2={b.y - R} stroke="#94a3b8" strokeWidth="3" />
                  <circle cx={leaf.x} cy={leaf.y} r={R} fill="#34d399" stroke="#a7f3d0" strokeWidth="5" />
                  <text x={leaf.x} y={leaf.y + 7} textAnchor="middle" fontSize="20" fontWeight="bold" fill="white">
                    {p}
                  </text>
                </g>
              );
            })}
            {values.map((v, k) => {
              const { x, y } = pos(k);
              const isLast = k === values.length - 1;
              const fill = isLast ? (done ? '#34d399' : '#fde68a') : '#fff';
              return (
                <g key={`v${k}`}>
                  <circle cx={x} cy={y} r={R} fill={fill} stroke={isLast && done ? '#a7f3d0' : '#f59e0b'} strokeWidth={isLast && done ? 5 : 3} />
                  <text x={x} y={y + 7} textAnchor="middle" fontSize={v >= 100 ? 16 : 20} fontWeight="bold" fill={isLast && done ? 'white' : '#334155'}>
                    {v}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div>
          <p className="mb-2 text-base font-bold text-slate-500">短除法</p>
          <div className="inline-flex flex-col font-mono text-2xl">
            {divs.map((p, k) => (
              <div key={k} className="flex">
                <span className="w-10 pr-1 text-right text-sky-700">{p}</span>
                <span className="border-b-2 border-l-2 border-slate-700 px-3">{values[k]}</span>
              </div>
            ))}
            <div className="flex">
              <span className="w-10" />
              <span className={`px-3 font-bold ${done ? 'text-emerald-600' : 'rounded bg-amber-100'}`}>{current}</span>
            </div>
          </div>
        </div>
      </div>

      {!done && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-lg">{current} ÷</span>
          {DIVISORS.map((p) => (
            <Btn key={p} sound={current % p === 0 ? "step" : undefined} onClick={() => tryDiv(p)}>
              {p}
            </Btn>
          ))}
        </div>
      )}

      <MascotSays mood={done ? 'cheer' : 'think'} size={64}>
        {msg}
      </MascotSays>

      {done && (
        <p className="rounded-2xl bg-emerald-50 p-4 text-2xl">
          {n} = <b>{[...leaves].sort((a, b) => a - b).join(' × ')}</b>
          <span className="block text-lg text-slate-600">圖中分解到最後的質數，和短除法左邊的除數及最後的商，正好是同一組質因數。</span>
        </p>
      )}
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <BlocksDemo />
      <PrimeAndComposite />
      <FactorTree />
    </div>
  );
}
