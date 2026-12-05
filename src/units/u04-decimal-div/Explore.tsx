import { useState } from 'react';
import CoinDemo from './CoinDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { round } from '../../lib/math';
import { longDivision, parseDec, type LongDivision } from './longDivision';

// ---------------- 小數除法的直式動畫 ----------------

/** 顯示一個數，小數點可以往右移動 shift 位；需要時補 0 */
function MovingPoint({ value, shift, moved, color }: { value: string; shift: number; moved: boolean; color: string }) {
  const d = parseDec(value);
  const needPad = Math.max(0, d.point + shift - d.digits.length);
  const chars = (d.digits + '0'.repeat(needPad)).split('');
  const pos = moved ? d.point + shift : d.point;
  const firstNonZero = chars.findIndex((c) => c !== '0');
  const showDot = pos < chars.length;
  return (
    <span className="relative inline-flex font-mono text-5xl font-bold" aria-label={moved ? String(round(Number(value) * 10 ** shift, 6)) : value}>
      {chars.map((c, i) => {
        const isPad = i >= d.digits.length;
        const isLeadingZero = c === '0' && (firstNonZero === -1 || i < firstNonZero) && i < pos - 1;
        const hidden = (isPad && !moved) || (isLeadingZero && moved);
        return (
          <span key={i} className={`inline-block w-[1ch] text-center transition-opacity duration-700 ${hidden ? 'opacity-0' : ''} ${isPad ? 'text-emerald-600' : ''}`}>
            {c}
          </span>
        );
      })}
      <span
        aria-hidden
        className={`absolute bottom-0 -translate-x-1/2 text-5xl transition-all duration-700 ${showDot ? '' : 'opacity-0'}`}
        style={{ left: `${pos}ch`, color }}
      >
        .
      </span>
    </span>
  );
}

// ---------------- 直式 ----------------

const CELL = 'relative flex h-10 w-[1.4em] items-center justify-center';

function Dot() {
  return (
    <span aria-hidden className="absolute -right-1 bottom-0 text-3xl font-black leading-none text-rose-500">
      .
    </span>
  );
}

function placeDigits(value: number, endCol: number, n: number): (string | null)[] {
  const s = String(value);
  const row: (string | null)[] = Array(n).fill(null);
  for (let i = 0; i < s.length; i++) {
    const c = endCol - s.length + 1 + i;
    if (c >= 0 && c < n) row[c] = s[i];
  }
  return row;
}

function LongDivisionView({ ld, reveal }: { ld: LongDivision; reveal: number }) {
  const n = ld.cols.length;
  const done = reveal >= ld.steps.length;
  const visibleCol = done ? n - 1 : reveal > 0 ? ld.steps[reveal - 1].col : -1;
  const firstNonZero = ld.quotientDigits.findIndex((q) => q > 0);
  const startCol = Math.min(firstNonZero === -1 ? n - 1 : firstNonZero, ld.pointAfter - 1);
  const divisorStr = String(ld.divisor);

  const rows: { cells: (string | null)[]; underline?: boolean; key: string }[] = [];
  ld.steps.slice(0, reveal).forEach((s, i) => {
    if (i > 0) rows.push({ key: `w${i}`, cells: placeDigits(s.working, s.col, n) });
    rows.push({ key: `p${i}`, cells: placeDigits(s.product, s.col, n), underline: true });
  });
  if (done) rows.push({ key: 'r', cells: placeDigits(ld.remainder, n - 1, n) });

  return (
    <div className="inline-block font-mono text-3xl" role="img" aria-label="直式計算">
      {/* 商 */}
      <div className="flex">
        <span className="invisible px-2">{divisorStr}</span>
        {ld.quotientDigits.map((q, i) => (
          <span key={i} className={`${CELL} font-bold text-sky-700`}>
            {i <= visibleCol && i >= startCol ? q : ''}
            {ld.hasDecimal && i === ld.pointAfter - 1 && visibleCol >= ld.pointAfter && <Dot />}
          </span>
        ))}
      </div>
      {/* 除數 ) 被除數 */}
      <div className="flex">
        <span className="flex h-10 items-center rounded-tr-xl border-r-4 border-slate-700 px-2 text-amber-600">{divisorStr}</span>
        {ld.cols.map((c, i) => (
          <span key={i} className={`${CELL} border-t-4 border-slate-700`}>
            {c}
            {ld.hasDecimal && i === ld.pointAfter - 1 && <Dot />}
          </span>
        ))}
      </div>
      {rows.map((r) => (
        <div key={r.key} className="flex">
          <span className="invisible px-2">{divisorStr}</span>
          {r.cells.map((c, i) => (
            <span key={i} className={`${CELL} ${r.underline && c !== null ? 'border-b-2 border-slate-500' : ''}`}>
              {c ?? ''}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

// ---------------- 步驟引導器 ----------------

const PRESETS: [string, string][] = [
  ['7.2', '0.6'],
  ['4.5', '1.5'],
  ['6', '0.25'],
  ['3.36', '0.8'],
  ['0.84', '0.12'],
];

function StepGuide() {
  const [preset, setPreset] = useState(0);
  const [stage, setStage] = useState(0);
  const [dividend, divisor] = PRESETS[preset];
  const ld = longDivision(dividend, divisor);
  const times = 10 ** ld.shift;
  const lastStage = 3 + ld.steps.length;
  const reveal = Math.max(0, stage - 3);
  const quotient = round(ld.quotient, 6);

  const choose = (i: number) => {
    setPreset(i);
    setStage(0);
  };

  const message = [
    `先看除數 ${divisor}，它是小數，不好直接除。我們讓它變成整數！`,
    `除數的小數點往右移 ${ld.shift} 位（× ${times}），${divisor} 變成 ${ld.divisor}。`,
    `被除數也要一起 × ${times}，小數點同樣往右移 ${ld.shift} 位，商才不會變！`,
    `現在變成 ${round(Number(dividend) * times, 6)} ÷ ${ld.divisor}，用直式一步一步算。`,
  ];
  const stepMsg =
    reveal > 0 && reveal <= ld.steps.length
      ? (() => {
          const s = ld.steps[reveal - 1];
          return `${s.working} ÷ ${ld.divisor} 商 ${s.product / ld.divisor}，${s.product / ld.divisor} × ${ld.divisor} = ${s.product}，${s.working} − ${s.product} = ${s.working - s.product}。`;
        })()
      : '';

  return (
    <Card title="小數的除法：直式計算" icon="🚚">
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>選一題：</span>
        {PRESETS.map(([a, b], i) => (
          <Btn key={i} active={i === preset} onClick={() => choose(i)}>
            {a} ÷ {b}
          </Btn>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-center gap-6 rounded-2xl bg-slate-50 p-6">
        <div className="flex flex-col items-center">
          <span className="text-sm text-slate-500">被除數</span>
          <MovingPoint value={dividend} shift={ld.shift} moved={stage >= 2} color="#f43f5e" />
          {stage >= 2 && <span className="text-base font-bold text-rose-500">× {times}</span>}
        </div>
        <span className="pb-2 text-5xl font-bold text-slate-400">÷</span>
        <div className="flex flex-col items-center">
          <span className="text-sm text-slate-500">除數</span>
          <MovingPoint value={divisor} shift={ld.shift} moved={stage >= 1} color="#f43f5e" />
          {stage >= 1 && <span className="text-base font-bold text-rose-500">× {times}</span>}
        </div>
      </div>

      {stage >= 3 && (
        <div className="flex justify-center overflow-x-auto py-2">
          <LongDivisionView ld={ld} reveal={reveal} />
        </div>
      )}

      <MascotSays mood={stage >= lastStage ? 'cheer' : 'think'} size={64}>
        {stage < 3 ? message[stage] : stage === 3 ? message[3] : stepMsg}
        {stage >= lastStage && (
          <>
            <br />
            所以 {dividend} ÷ {divisor} = <b className="text-xl">{quotient}</b>
            {ld.hasDecimal && '（商的小數點要對齊被除數「新的」小數點）'}
          </>
        )}
      </MascotSays>

      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" sound={stage + 1 === lastStage ? "complete" : "step"} onClick={() => setStage((s) => Math.min(s + 1, lastStage))} disabled={stage >= lastStage}>
          下一步 →
        </Btn>
        <Btn onClick={() => setStage(0)}>↺ 重來</Btn>
      </div>
    </Card>
  );
}

// ---------------- 除數比 1 小，商反而變大？ ----------------

const DIVIDENDS = [24, 60]; // 以「十分之一」為單位：2.4、6

function DivisorSlider() {
  const [D, setD] = useState(DIVIDENDS[0]);
  const [t, setT] = useState(5); // 除數（十分之一）：0.1–2.0
  const dividend = D / 10;
  const divisor = t / 10;
  const exact = D % t === 0;
  const q = D / t;
  const qShow = round(q, 2);
  const yMax = dividend * 10;

  // 圖表座標
  const W = 320;
  const H = 220;
  const PAD = 36;
  const px = (x: number) => PAD + ((x - 0.1) / 1.9) * (W - PAD - 12);
  const py = (y: number) => H - PAD - (Math.min(y, yMax) / yMax) * (H - PAD - 12);
  const curve = Array.from({ length: 39 }, (_, i) => 0.1 + i * 0.05)
    .map((x, i) => `${i === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(dividend / x).toFixed(1)}`)
    .join(' ');
  const relation = t < 10 ? 'bigger' : t === 10 ? 'same' : 'smaller';

  return (
    <Card title="除數比 1 小，商反而變大？" icon="🔍">
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>被除數：</span>
        {DIVIDENDS.map((d) => (
          <Btn key={d} active={d === D} onClick={() => setD(d)}>
            {d / 10}
          </Btn>
        ))}
      </div>
      <label className="flex flex-wrap items-center gap-3 text-lg">
        除數
        <input type="range" min={1} max={20} value={t} onChange={(e) => setT(Number(e.target.value))} className="w-56 accent-sky-600" aria-label="除數" />
        <b className="font-mono text-2xl">{divisor}</b>
      </label>

      <div className="grid items-center gap-6 md:grid-cols-2">
        <div className="space-y-3 text-center">
          <p className="font-mono text-4xl">
            {dividend} ÷ {divisor} = <b className={relation === 'bigger' ? 'text-emerald-600' : relation === 'smaller' ? 'text-rose-600' : 'text-slate-700'}>{exact ? qShow : `≈ ${qShow}`}</b>
          </p>
          <MascotSays mood={relation === 'bigger' ? 'cheer' : 'think'} size={56}>
            {relation === 'bigger'
              ? `除數 ${divisor} 比 1 小，商 ${qShow} 比被除數 ${dividend} 大！`
              : relation === 'same'
                ? '除數是 1，商和被除數一樣大。'
                : `除數 ${divisor} 比 1 大，商比被除數 ${dividend} 小。`}
          </MascotSays>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-sm" role="img" aria-label="除數和商的關係圖">
          <rect x={px(0.1)} y={12} width={px(1) - px(0.1)} height={H - PAD - 12} fill="#d1fae5" opacity="0.6" />
          <text x={px(0.55)} y={28} textAnchor="middle" fontSize="12" fill="#047857">
            商 &gt; 被除數
          </text>
          <line x1={PAD} y1={H - PAD} x2={W - 8} y2={H - PAD} stroke="#334155" />
          <line x1={PAD} y1={12} x2={PAD} y2={H - PAD} stroke="#334155" />
          <line x1={px(1)} y1={12} x2={px(1)} y2={H - PAD} stroke="#94a3b8" strokeDasharray="4 4" />
          <line x1={PAD} y1={py(dividend)} x2={W - 8} y2={py(dividend)} stroke="#f59e0b" strokeDasharray="4 4" />
          <text x={W - 10} y={py(dividend) - 4} textAnchor="end" fontSize="11" fill="#b45309">
            被除數 {dividend}
          </text>
          <path d={curve} fill="none" stroke="#0ea5e9" strokeWidth="3" />
          <circle cx={px(divisor)} cy={py(q)} r="7" fill="#f43f5e" stroke="white" strokeWidth="2" />
          {[0.1, 0.5, 1, 1.5, 2].map((x) => (
            <text key={x} x={px(x)} y={H - PAD + 16} textAnchor="middle" fontSize="11" fill="#475569">
              {x}
            </text>
          ))}
          <text x={W - 8} y={H - 4} textAnchor="end" fontSize="11" fill="#475569">
            除數
          </text>
          <text x={PAD - 4} y={20} textAnchor="end" fontSize="11" fill="#475569">
            商
          </text>
        </svg>
      </div>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <CoinDemo />
      <StepGuide />
      <DivisorSlider />
    </div>
  );
}
