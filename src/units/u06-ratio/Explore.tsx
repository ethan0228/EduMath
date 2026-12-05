import { useState } from 'react';
import { Btn, Card } from '../../components/Card';
import { F, ShowFrac } from '../../components/Frac';
import { MascotSays } from '../../components/Mascot';
import { frac, gcd, simplify } from '../../lib/math';
import MixDemo from './MixDemo';

// ---------------- 果汁調配器 ----------------

interface Mix {
  juice: number;
  water: number;
}

const MAX_CUPS = 10;

/** 依原汁比例，在「水色」和「橘子汁色」之間混色 */
function mixColor(juice: number, water: number): string {
  const t = juice + water === 0 ? 0 : juice / (juice + water);
  const from = [224, 242, 254]; // 水
  const to = [234, 88, 12]; // 原汁
  const c = from.map((f, i) => Math.round(f + (to[i] - f) * t));
  return `rgb(${c.join(',')})`;
}

function Glass({ mix, label }: { mix: Mix; label: string }) {
  const total = mix.juice + mix.water;
  const H = 150;
  const level = (total / (MAX_CUPS * 2)) * H;
  return (
    <svg viewBox="0 0 120 190" className="w-28" role="img" aria-label={`${label}：原汁 ${mix.juice} 杯、水 ${mix.water} 杯`}>
      <defs>
        <clipPath id={`glass-${label}`}>
          <path d="M15 20 L105 20 L95 170 L25 170 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#glass-${label})`}>
        <rect x="0" y={170 - level} width="120" height={level} fill={mixColor(mix.juice, mix.water)} style={{ transition: 'all 0.4s' }} />
        {total > 0 && <ellipse cx="60" cy={170 - level} rx="45" ry="4" fill="white" opacity="0.35" />}
      </g>
      <path d="M15 20 L105 20 L95 170 L25 170 Z" fill="none" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
      <path d="M30 35 L36 150" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
      <text x="60" y="188" textAnchor="middle" fontSize="15" fontWeight="bold" fill="#334155">
        {label}
      </text>
    </svg>
  );
}

function Stepper({ label, value, onChange, color }: { label: string; value: number; onChange: (v: number) => void; color: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className={`text-base font-semibold ${color}`}>{label}</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`${label}減 1`}
          onClick={() => onChange(Math.max(0, value - 1))}
          className="h-9 w-9 rounded-lg bg-slate-100 text-xl font-bold hover:bg-slate-200"
        >
          −
        </button>
        <span className="w-8 text-center text-2xl font-bold">{value}</span>
        <button
          type="button"
          aria-label={`${label}加 1`}
          onClick={() => onChange(Math.min(MAX_CUPS, value + 1))}
          className="h-9 w-9 rounded-lg bg-slate-100 text-xl font-bold hover:bg-slate-200"
        >
          +
        </button>
      </div>
    </div>
  );
}

function CupPanel({ name, mix, setMix }: { name: string; mix: Mix; setMix: (m: Mix) => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-slate-50 p-4">
      <Glass mix={mix} label={name} />
      <div className="w-full space-y-2">
        <Stepper label="🍊 原汁" color="text-orange-600" value={mix.juice} onChange={(juice) => setMix({ ...mix, juice })} />
        <Stepper label="💧 水" color="text-sky-600" value={mix.water} onChange={(water) => setMix({ ...mix, water })} />
      </div>
      <p className="text-lg">
        原汁 : 水 ={' '}
        <b className="font-mono">
          {mix.juice} : {mix.water}
        </b>
      </p>
      <p className="text-lg">
        比值 ={' '}
        {mix.water === 0 ? (
          <span className="text-slate-400">後項不能是 0</span>
        ) : (
          <b>
            <ShowFrac f={simplify(frac(mix.juice, mix.water))} />
          </b>
        )}
      </p>
    </div>
  );
}

const PRESETS: { label: string; a: Mix; b: Mix }[] = [
  { label: '2:3 和 3:4', a: { juice: 2, water: 3 }, b: { juice: 3, water: 4 } },
  { label: '2:3 和 4:6', a: { juice: 2, water: 3 }, b: { juice: 4, water: 6 } },
  { label: '1:2 和 3:4', a: { juice: 1, water: 2 }, b: { juice: 3, water: 4 } },
  { label: '3:5 和 4:6', a: { juice: 3, water: 5 }, b: { juice: 4, water: 6 } },
];

function JuiceMixer() {
  const [a, setA] = useState<Mix>(PRESETS[0].a);
  const [b, setB] = useState<Mix>(PRESETS[0].b);
  const [revealed, setRevealed] = useState(false);

  const setAndHide = (fn: (m: Mix) => void) => (m: Mix) => {
    fn(m);
    setRevealed(false);
  };

  const valid = a.water > 0 && b.water > 0 && a.juice > 0 && b.juice > 0;
  // 比較 a.juice/a.water 和 b.juice/b.water
  const cmp = a.juice * b.water - b.juice * a.water;

  let verdict: React.ReactNode = null;
  if (valid) {
    if (cmp === 0) {
      verdict = (
        <>
          兩杯<b>一樣濃</b>！比值都是 <ShowFrac f={simplify(frac(a.juice, a.water))} />，<b>比值相等的比就是相等的比</b>：{a.juice} :{' '}
          {a.water} = {b.juice} : {b.water}
        </>
      );
    } else {
      const denser = cmp > 0 ? 'A' : 'B';
      verdict = (
        <>
          <b>{denser} 杯比較濃</b>！比值比一比：
          <ShowFrac f={simplify(frac(a.juice, a.water))} /> {cmp > 0 ? '>' : '<'} <ShowFrac f={simplify(frac(b.juice, b.water))} />
          ，比值越大，原汁越多、越濃。
          {a.juice - a.water === b.juice - b.water && (
            <span className="block text-rose-700">注意：兩杯「水都比原汁多 {a.water - a.juice} 杯」，濃度卻不一樣喔！</span>
          )}
        </>
      );
    }
  }

  return (
    <Card title="果汁調配器：哪一杯比較濃？" icon="🧃">
      <p className="text-lg text-slate-600">調整兩杯的原汁和水，先猜猜看哪一杯比較濃，再按「喝喝看」！</p>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Btn
            key={p.label}
            onClick={() => {
              setA(p.a);
              setB(p.b);
              setRevealed(false);
            }}
          >
            {p.label}
          </Btn>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <CupPanel name="A 杯" mix={a} setMix={setAndHide(setA)} />
        <CupPanel name="B 杯" mix={b} setMix={setAndHide(setB)} />
      </div>
      <Btn variant="primary" sound={revealed ? undefined : "detail"} onClick={() => setRevealed(true)} disabled={!valid}>
        😋 喝喝看
      </Btn>
      <MascotSays mood={revealed && valid ? 'cheer' : 'think'} size={64}>
        {!valid ? '原汁和水都至少要放 1 杯喔！' : revealed ? verdict : '哪一杯比較濃？想想看「原汁 : 水」的比值。'}
      </MascotSays>
    </Card>
  );
}

// ---------------- 相等的比表格 ----------------

interface Row {
  a: number;
  b: number;
  op: string;
  ok: boolean;
}

const BASES: [number, number][] = [
  [2, 3],
  [3, 4],
  [4, 6],
  [5, 2],
];

function EqualRatioTable() {
  const [base, setBase] = useState<[number, number]>(BASES[0]);
  const [rows, setRows] = useState<Row[]>([{ a: 2, b: 3, op: '原來的比', ok: true }]);
  const last = rows[rows.length - 1];
  const full = rows.length >= 7;

  const push = (a: number, b: number, op: string) => {
    if (full) return;
    setRows((rs) => [...rs, { a, b, op, ok: a * base[1] === b * base[0] }]);
  };

  const start = (bs: [number, number]) => {
    setBase(bs);
    setRows([{ a: bs[0], b: bs[1], op: '原來的比', ok: true }]);
  };

  const canHalve = last.a % 2 === 0 && last.b % 2 === 0;
  const g = gcd(last.a, last.b);
  const lastWrong = !last.ok;

  return (
    <Card title="相等的比：同乘、同除" icon="📋">
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>從這個比開始：</span>
        {BASES.map((bs) => (
          <Btn key={bs.join(':')} active={bs === base} onClick={() => start(bs)}>
            {bs[0]} : {bs[1]}
          </Btn>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-center text-base sm:text-xl">
          <thead>
            <tr className="text-base text-slate-500">
              <th className="py-2">怎麼變</th>
              <th>前項</th>
              <th />
              <th>後項</th>
              <th>比值</th>
              <th>相等嗎？</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={`border-t border-slate-100 ${r.ok ? '' : 'bg-rose-50'}`}>
                <td className="py-2 text-base text-slate-600">{r.op}</td>
                <td className="font-mono font-bold">{r.a}</td>
                <td>:</td>
                <td className="font-mono font-bold">{r.b}</td>
                <td>
                  <ShowFrac f={simplify(frac(r.a, r.b))} />
                </td>
                <td className={r.ok ? 'text-emerald-600' : 'text-rose-600'}>{r.ok ? '✓ 相等' : '✗ 不相等'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-2">
        {[2, 3, 5].map((k) => (
          <Btn key={k} onClick={() => push(last.a * k, last.b * k, `前後都 × ${k}`)} disabled={full || last.a * k > 999}>
            × {k}
          </Btn>
        ))}
        <Btn onClick={() => push(last.a / 2, last.b / 2, '前後都 ÷ 2')} disabled={full || !canHalve}>
          ÷ 2
        </Btn>
        <Btn onClick={() => push(last.a / g, last.b / g, `前後都 ÷ ${g}`)} disabled={full || g === 1}>
          化成最簡整數比
        </Btn>
        <Btn onClick={() => push(last.a + 2, last.b + 2, '前後都 + 2 🤔')} disabled={full}>
          + 2（試試看）
        </Btn>
        <Btn onClick={() => start(base)}>↺ 重來</Btn>
      </div>

      <MascotSays mood={lastWrong ? 'think' : 'happy'} size={64}>
        {lastWrong ? (
          <>
            這一列的前項和後項各加上同一個數後，比值不同。試試讓前項和後項同乘或同除以同一個非零的數。
          </>
        ) : rows.length === 1 ? (
          '按按看 ×2、×3、÷2，觀察「比值」有沒有改變？'
        ) : (
          <>
            這一列和原來的比，比值都是 <F n={simplify(frac(base[0], base[1])).n} d={simplify(frac(base[0], base[1])).d} />
            ，所以這兩個比相等。
          </>
        )}
      </MascotSays>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <MixDemo />
      <JuiceMixer />
      <EqualRatioTable />
    </div>
  );
}
