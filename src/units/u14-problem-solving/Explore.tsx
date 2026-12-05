import { useState } from 'react';
import ChickenRabbitDemo from './ChickenRabbitDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';

// ---------------- 小插圖（原創） ----------------

function Chicken({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      <path d="M17 6 q2 -5 4 0 q2 -5 4 0 q-4 2 -8 0z" fill="#ef4444" />
      <ellipse cx="20" cy="22" rx="12" ry="11" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
      <circle cx="24" cy="17" r="1.8" fill="#1f2937" />
      <path d="M31 19 l5 2 l-5 2z" fill="#f97316" />
      <path d="M16 33 v5 M24 33 v5" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Rabbit({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      <ellipse cx="15" cy="9" rx="3" ry="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
      <ellipse cx="25" cy="9" rx="3" ry="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
      <ellipse cx="20" cy="24" rx="12" ry="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
      <circle cx="16" cy="21" r="1.6" fill="#1f2937" />
      <circle cx="24" cy="21" r="1.6" fill="#1f2937" />
      <ellipse cx="20" cy="25" rx="1.6" ry="1.2" fill="#fb7185" />
      <path d="M11 33 v5 M17 34 v4 M23 34 v4 M29 33 v5" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Stepper({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <div className="flex items-center gap-2 text-lg">
      <span className="w-16 text-slate-600">{label}</span>
      <button type="button" aria-label={`${label}減少`} onClick={() => onChange(value - step)} className="h-9 w-9 rounded-lg bg-slate-100 text-xl font-bold hover:bg-slate-200">
        −
      </button>
      <span className="w-12 text-center text-2xl font-bold">{value}</span>
      <button type="button" aria-label={`${label}增加`} onClick={() => onChange(value + step)} className="h-9 w-9 rounded-lg bg-slate-100 text-xl font-bold hover:bg-slate-200">
        +
      </button>
    </div>
  );
}

// ---------------- 雞兔問題 ----------------

function ChickenRabbit() {
  const [heads, setHeads] = useState(10);
  const [legs, setLegs] = useState(28);
  const [swaps, setSwaps] = useState(0);

  const setH = (h: number) => {
    const nh = Math.min(16, Math.max(2, h));
    setHeads(nh);
    setLegs((l) => Math.min(4 * nh, Math.max(2 * nh, l)));
    setSwaps(0);
  };
  const setL = (l: number) => {
    setLegs(Math.min(4 * heads, Math.max(2 * heads, l)));
    setSwaps(0);
  };

  const target = (legs - 2 * heads) / 2; // 兔子數
  const currentLegs = 2 * heads + 2 * swaps;
  const matched = currentLegs === legs;

  return (
    <Card title="雞兔問題：先假設全部都是雞" icon="🐔">
      <div className="flex flex-wrap gap-x-8 gap-y-2">
        <Stepper label="頭" value={heads} onChange={setH} />
        <Stepper label="腳" value={legs} onChange={setL} step={2} />
      </div>
      <p className="text-lg text-slate-600">
        籠子裡有 {heads} 個頭、{legs} 隻腳。先假設全部都是雞，再一隻一隻把雞換成兔子！
      </p>

      <div className="flex flex-wrap gap-1 rounded-2xl bg-amber-50 p-3" aria-label={`${heads - swaps} 隻雞、${swaps} 隻兔子`}>
        {Array.from({ length: heads }, (_, i) => (i < swaps ? <Rabbit key={i} /> : <Chicken key={i} />))}
      </div>

      <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
        <table className="w-full text-center text-lg">
          <thead className="bg-sky-100 text-sky-900">
            <tr>
              <th className="py-1">雞</th>
              <th>兔</th>
              <th>腳</th>
              <th>還差</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: swaps + 1 }, (_, k) => k)
              .slice(-5)
              .map((k) => (
                <tr key={k} className={k === swaps ? 'bg-white font-bold' : 'bg-slate-50 text-slate-500'}>
                  <td className="py-1">{heads - k}</td>
                  <td>{k}</td>
                  <td>{2 * heads + 2 * k}</td>
                  <td className={legs - 2 * heads - 2 * k === 0 ? 'text-emerald-600' : 'text-rose-600'}>{legs - 2 * heads - 2 * k}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" sound={swaps + 1 === target ? "complete" : "step"} onClick={() => setSwaps((s) => s + 1)} disabled={matched}>
          🐔→🐰 換一隻
        </Btn>
        <Btn sound="complete" onClick={() => setSwaps(target)} disabled={matched}>
          直接換到對
        </Btn>
        <Btn onClick={() => setSwaps(0)}>↺ 重來</Btn>
      </div>

      <MascotSays mood={matched ? 'cheer' : 'think'} size={64}>
        {matched ? (
          <>
            換了 {target} 隻就對了！雞 {heads - target} 隻、兔 {target} 隻。
            <br />
            快速算法：兔 = (腳 − 頭 × 2) ÷ 2 = ({legs} − {heads * 2}) ÷ 2 = <b>{target}</b>
          </>
        ) : swaps === 0 ? (
          `全部是雞時有 ${2 * heads} 隻腳，比 ${legs} 少了 ${legs - 2 * heads} 隻。每換一隻兔子，腳會多幾隻呢？`
        ) : (
          `每換一隻雞成兔子，腳就多 2 隻。還差 ${legs - currentLegs} 隻腳。`
        )}
      </MascotSays>
    </Card>
  );
}

// ---------------- 和差問題：線段圖 ----------------

function SumDiffBars() {
  const [sum, setSum] = useState(50);
  const [diff, setDiff] = useState(14);

  const setS = (s: number) => {
    const ns = Math.min(100, Math.max(10, s));
    setSum(ns);
    setDiff((d) => Math.min(d, ns - 2));
  };
  const setD = (d: number) => setDiff(Math.min(sum - 2, Math.max(0, d)));

  const small = (sum - diff) / 2;
  const big = small + diff;
  const W = 440;
  const u = W / Math.max(big, 1);
  const X0 = 70;

  return (
    <Card title="和差問題：畫線段圖" icon="📏">
      <div className="flex flex-wrap gap-x-8 gap-y-2">
        <Stepper label="和" value={sum} onChange={setS} step={2} />
        <Stepper label="差" value={diff} onChange={setD} step={2} />
      </div>
      <svg viewBox="0 0 620 170" className="w-full" role="img" aria-label={`大數 ${big}，小數 ${small}`}>
        <text x={10} y={42} fontSize="18" fontWeight="bold" fill="#334155">
          大數
        </text>
        <rect x={X0} y={22} width={small * u} height={30} rx={6} fill="#38bdf8" />
        <rect x={X0 + small * u} y={22} width={diff * u} height={30} rx={6} fill="#fb7185" />
        {diff > 0 && (
          <text x={X0 + small * u + (diff * u) / 2} y={43} textAnchor="middle" fontSize="15" fontWeight="bold" fill="white">
            差 {diff}
          </text>
        )}
        <text x={10} y={100} fontSize="18" fontWeight="bold" fill="#334155">
          小數
        </text>
        <rect x={X0} y={80} width={small * u} height={30} rx={6} fill="#38bdf8" />
        <text x={X0 + (small * u) / 2} y={101} textAnchor="middle" fontSize="15" fontWeight="bold" fill="white">
          {small}
        </text>
        <path d={`M ${X0 + small * u + diff * u + 14} 22 q 10 0 10 15 v 30 q 0 10 8 10 q -8 0 -8 10 v 13 q 0 10 -10 10`} fill="none" stroke="#64748b" strokeWidth="2" />
        <text x={X0 + big * u + 36} y={72} fontSize="15" fill="#475569">
          和 {sum}
        </text>
        <text x={X0} y={150} fontSize="16" fill="#0369a1">
          把粉紅色的「差」拿掉，剩下兩段一樣長的小數
        </text>
      </svg>
      <MascotSays mood="happy" size={64}>
        小數 = (和 − 差) ÷ 2 = ({sum} − {diff}) ÷ 2 = <b>{small}</b>
        <br />
        大數 = 小數 + 差 = {small} + {diff} = <b>{big}</b>
      </MascotSays>
    </Card>
  );
}

// ---------------- 排桌子 ----------------

function TablePattern() {
  const [n, setN] = useState(3);
  const TW = 60;
  const X0 = 30;
  const width = X0 * 2 + TW * n;
  const seat = (x: number, y: number, k: string) => <circle key={k} cx={x} cy={y} r={9} fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />;
  const seats = [];
  for (let i = 0; i < n; i++) {
    for (const dx of [18, 42]) {
      seats.push(seat(X0 + i * TW + dx, 22, `t${i}${dx}`));
      seats.push(seat(X0 + i * TW + dx, 98, `b${i}${dx}`));
    }
  }
  seats.push(seat(X0 - 14, 60, 'l'), seat(X0 + n * TW + 14, 60, 'r'));

  return (
    <Card title="排桌子：找出規律" icon="🪑">
      <Stepper label="桌子" value={n} onChange={(v) => setN(Math.min(8, Math.max(1, v)))} />
      <svg viewBox={`0 0 ${width} 120`} className="w-full" style={{ maxWidth: width * 1.6 }} role="img" aria-label={`${n} 張桌子，坐 ${4 * n + 2} 人`}>
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} x={X0 + i * TW} y={38} width={TW} height={44} fill="#a7f3d0" stroke="#059669" strokeWidth="2" />
        ))}
        {seats}
      </svg>
      <div className="overflow-x-auto">
        <table className="w-full text-center text-lg">
          <tbody>
            <tr className="bg-sky-50">
              <th className="px-2 py-1 text-left">桌子（張）</th>
              {[1, 2, 3, 4, 5].map((k) => (
                <td key={k} className={k === n ? 'font-black text-sky-700' : ''}>
                  {k}
                </td>
              ))}
              <td>n</td>
            </tr>
            <tr>
              <th className="px-2 py-1 text-left">人數</th>
              {[1, 2, 3, 4, 5].map((k) => (
                <td key={k} className={k === n ? 'font-black text-sky-700' : ''}>
                  {4 * k + 2}
                </td>
              ))}
              <td>4 × n + 2</td>
            </tr>
          </tbody>
        </table>
      </div>
      <MascotSays mood="think" size={64}>
        {n} 張桌子坐 <b>{4 * n + 2}</b> 人。每多一張桌子多 4 人（上下各 2 人），兩端永遠各 1 人。
        <br />
        所以不是 6 × {n} = {6 * n}，而是 4 × {n} + 2 = {4 * n + 2}！
      </MascotSays>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <ChickenRabbitDemo />
      <ChickenRabbit />
      <SumDiffBars />
      <TablePattern />
    </div>
  );
}
