import { useState } from 'react';
import ShopDemo from './ShopDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { parse, Render, ruleFor, steps, ShowNum } from './expr';

// ---------------- 用括號表示計算順序 ----------------

const PRESETS: { name: string; variants: string[] }[] = [
  { name: '2.4 + 0.6 × 5', variants: ['2.4 + 0.6 × 5', '(2.4 + 0.6) × 5'] },
  { name: '6 − 1.5 × 2 + 0.5', variants: ['6 − 1.5 × 2 + 0.5', '(6 − 1.5) × 2 + 0.5', '6 − 1.5 × (2 + 0.5)', '(6 − 1.5) × (2 + 0.5)'] },
  { name: '3/4 ÷ 1/2 − 0.25', variants: ['3/4 ÷ 1/2 − 0.25', '3/4 ÷ (1/2 − 0.25)'] },
  { name: '1.2 + 3/5 ÷ 0.3', variants: ['1.2 + 3/5 ÷ 0.3', '(1.2 + 3/5) ÷ 0.3'] },
];

function ExpressionBlocks() {
  const [pi, setPi] = useState(0);
  const [vi, setVi] = useState(0);
  const [shown, setShown] = useState(1);
  const src = PRESETS[pi].variants[vi];
  const ss = steps(parse(src));
  const last = ss[ss.length - 1];
  const finished = shown >= ss.length;
  const current = ss[Math.min(shown, ss.length) - 1];

  const results = PRESETS[pi].variants.map((v) => {
    const s = steps(parse(v));
    const end = s[s.length - 1].expr;
    return end.k === 'num' ? end : null;
  });

  return (
    <Card title="觀察括號的位置與計算順序" icon="🧱">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p, i) => (
          <Btn
            key={p.name}
            active={i === pi}
            onClick={() => {
              setPi(i);
              setVi(0);
              setShown(1);
            }}
          >
            {p.name}
          </Btn>
        ))}
      </div>

      <div className="space-y-2">
        <p className="text-lg text-slate-600">括號要放在哪裡？</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS[pi].variants.map((v, i) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setVi(i);
                setShown(1);
              }}
              aria-pressed={i === vi}
              className={`rounded-xl px-3 py-2 font-mono text-lg ${i === vi ? 'bg-amber-400 font-bold text-amber-950' : 'bg-white ring-1 ring-slate-300 hover:bg-amber-50'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 overflow-x-auto rounded-2xl bg-slate-50 p-4 font-mono text-2xl">
        {ss.slice(0, shown).map((s, i) => (
          <div key={i} className="flex flex-wrap items-center gap-1">
            <span className="w-6 text-slate-400">{i === 0 ? '' : '='}</span>
            <Render e={s.expr} highlight={i === shown - 1 ? s.target : null} />
          </div>
        ))}
      </div>

      <MascotSays mood={finished ? 'cheer' : 'think'} size={64}>
        {finished || !current.target ? (
          <>算完了！答案是 <b className="text-xl">{last.expr.k === 'num' && <ShowNum v={last.expr.v} dec={last.expr.dec} />}</b></>
        ) : (
          <>
            黃色的部分要先算：<b>{ruleFor(ss[0].expr, current.target)}</b>
          </>
        )}
      </MascotSays>

      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" sound={shown + 1 === ss.length ? "complete" : "step"} onClick={() => setShown((s) => Math.min(s + 1, ss.length))} disabled={finished}>
          👉 下一步
        </Btn>
        <Btn sound="complete" onClick={() => setShown(ss.length)} disabled={finished}>
          全部算完
        </Btn>
        <Btn onClick={() => setShown(1)}>↺ 重來</Btn>
      </div>

      {finished && PRESETS[pi].variants.length > 1 && (
        <div className="rounded-2xl bg-amber-50 p-4 text-lg">
          <p className="mb-2 font-bold text-amber-800">比一比：同樣的數字，括號位置不同</p>
          <ul className="space-y-1">
            {PRESETS[pi].variants.map((v, i) => (
              <li key={v} className="flex flex-wrap items-center gap-2 font-mono">
                <span>{v} =</span>
                <b>{results[i] && <ShowNum v={results[i]!.v} dec={results[i]!.dec} />}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

// ---------------- 分配律面積模型 ----------------

function Slider({ label, value, onChange, color }: { label: string; value: number; onChange: (v: number) => void; color: string }) {
  return (
    <label className="flex items-center gap-3 text-lg">
      <span className={`w-6 font-bold ${color}`}>{label}</span>
      <input type="range" min={1} max={9} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-40 accent-sky-600" aria-label={label} />
      <b className="w-6">{value}</b>
    </label>
  );
}

const SMART = [
  { q: '0.25 × 37 + 0.25 × 63', steps: ['= 0.25 × (37 + 63)', '= 0.25 × 100', '= 25'] },
  { q: '99 × 7', steps: ['= (100 − 1) × 7', '= 100 × 7 − 1 × 7', '= 700 − 7 = 693'] },
  { q: '4/5 × 27 − 4/5 × 2', steps: ['= 4/5 × (27 − 2)', '= 4/5 × 25', '= 20'] },
];

function AreaModel() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(5);
  const [c, setC] = useState(3);
  const [open, setOpen] = useState<number[]>([]);
  const U = 30;
  const W = (b + c) * U;
  const H = a * U;
  return (
    <Card title="分配律：把長方形切成兩塊" icon="🟦">
      <p className="text-lg text-slate-600">長方形的寬是 a，長是 b + c。整塊的面積，和兩小塊加起來一樣嗎？</p>
      <div className="grid items-center gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Slider label="a" value={a} onChange={setA} color="text-slate-700" />
          <Slider label="b" value={b} onChange={setB} color="text-sky-600" />
          <Slider label="c" value={c} onChange={setC} color="text-orange-500" />
        </div>
        <svg viewBox={`0 0 ${18 * U + 40} ${9 * U + 50}`} className="w-full" role="img" aria-label={`長方形 ${a} 乘 ${b} 加 ${c}`}>
          <rect x={30} y={30} width={b * U} height={H} fill="#7dd3fc" stroke="#0369a1" strokeWidth="2" />
          <rect x={30 + b * U} y={30} width={c * U} height={H} fill="#fdba74" stroke="#c2410c" strokeWidth="2" />
          {Array.from({ length: b + c - 1 }, (_, i) => (
            <line key={`v${i}`} x1={30 + (i + 1) * U} x2={30 + (i + 1) * U} y1={30} y2={30 + H} stroke="white" strokeOpacity="0.6" />
          ))}
          {Array.from({ length: a - 1 }, (_, i) => (
            <line key={`h${i}`} x1={30} x2={30 + W} y1={30 + (i + 1) * U} y2={30 + (i + 1) * U} stroke="white" strokeOpacity="0.6" />
          ))}
          <text x={30 + (b * U) / 2} y={22} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#0369a1">
            b = {b}
          </text>
          <text x={30 + b * U + (c * U) / 2} y={22} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#c2410c">
            c = {c}
          </text>
          <text x={20} y={30 + H / 2} textAnchor="end" fontSize="18" fontWeight="bold" fill="#334155">
            {a}
          </text>
          <text x={30 + (b * U) / 2} y={36 + H / 2} textAnchor="middle" fontSize="20" fontWeight="bold" fill="#0c4a6e">
            {a * b}
          </text>
          <text x={30 + b * U + (c * U) / 2} y={36 + H / 2} textAnchor="middle" fontSize="20" fontWeight="bold" fill="#7c2d12">
            {a * c}
          </text>
        </svg>
      </div>
      <div className="rounded-2xl bg-sky-50 p-4 font-mono text-xl leading-loose">
        <p>
          整塊：{a} × ({b} + {c}) = {a} × {b + c} = <b>{a * (b + c)}</b>
        </p>
        <p>
          兩塊：{a} × {b} + {a} × {c} = {a * b} + {a * c} = <b>{a * b + a * c}</b>
        </p>
      </div>
      <MascotSays mood="cheer" size={64}>
        一樣大！這就是<b>分配律</b>：a × (b + c) = a × b + a × c
      </MascotSays>

      <div className="space-y-3">
        <p className="text-xl font-bold text-slate-800">🧠 用計算規律簡化算式</p>
        {SMART.map((s, i) => (
          <div key={s.q} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xl">{s.q}</span>
              <Btn onClick={() => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))} active={open.includes(i)}>
                {open.includes(i) ? '收起來' : '看計算步驟'}
              </Btn>
            </div>
            {open.includes(i) && (
              <div className="mt-2 font-mono text-lg text-emerald-800">
                {s.steps.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <ShopDemo />
      <ExpressionBlocks />
      <AreaModel />
    </div>
  );
}
