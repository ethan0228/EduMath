import { useState, type FormEvent } from 'react';
import PencilDemo from './PencilDemo';
import { Btn, Card } from '../../components/Card';
import { ShowFrac } from '../../components/Frac';
import { MascotSays } from '../../components/Mascot';
import { frac, simplify } from '../../lib/math';
import { formulaOf, KIND_NAME, relY, RelTable, type RelKind } from './problems';

// ---------------- 關係表＋即時圖 ----------------

interface Situation {
  id: string;
  emoji: string;
  title: string;
  kind: RelKind;
  c: number;
  xName: string;
  yName: string;
  xs: number[]; // 可以依序加入的 x
  maxX: number;
  maxY: number;
}

const SITUATIONS: Situation[] = [
  { id: 'age', emoji: '👫', title: '兄妹年齡', kind: 'diff', c: 3, xName: '妹妹（歲）', yName: '哥哥（歲）', xs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], maxX: 10, maxY: 14 },
  { id: 'perimeter', emoji: '📐', title: '周長 20 公分的長方形', kind: 'sum', c: 10, xName: '長（公分）', yName: '寬（公分）', xs: [1, 2, 3, 4, 5, 6, 7, 8, 9], maxX: 10, maxY: 10 },
  { id: 'area', emoji: '🟦', title: '面積 24 平方公分的長方形', kind: 'prod', c: 24, xName: '長（公分）', yName: '寬（公分）', xs: [1, 2, 3, 4, 6, 8, 12, 24], maxX: 24, maxY: 24 },
  { id: 'pencil', emoji: '✏️', title: '每枝 15 元的鉛筆', kind: 'prop', c: 15, xName: '枝數', yName: '總價（元）', xs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], maxX: 10, maxY: 150 },
];

const OPS: { kind: RelKind; label: string; calc: (x: number, y: number) => number }[] = [
  { kind: 'sum', label: 'x + y', calc: (x, y) => x + y },
  { kind: 'diff', label: 'y − x', calc: (x, y) => y - x },
  { kind: 'prod', label: 'x × y', calc: (x, y) => x * y },
  { kind: 'prop', label: 'y ÷ x', calc: (x, y) => y / x },
];

function Plot({ s, xs }: { s: Situation; xs: number[] }) {
  const W = 320;
  const H = 240;
  const L = 40;
  const B = 30;
  const px = (x: number) => L + (x / s.maxX) * (W - L - 12);
  const py = (y: number) => H - B - (y / s.maxY) * (H - B - 12);
  const xTicks = 5;
  const yTicks = 5;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md" role="img" aria-label={`${s.title} 的點圖`}>
      {Array.from({ length: xTicks + 1 }, (_, i) => {
        const v = (s.maxX / xTicks) * i;
        return (
          <g key={`x${i}`}>
            <line x1={px(v)} x2={px(v)} y1={py(0)} y2={py(s.maxY)} stroke="#e2e8f0" />
            <text x={px(v)} y={H - 12} textAnchor="middle" fontSize="11" fill="#64748b">
              {Math.round(v * 10) / 10}
            </text>
          </g>
        );
      })}
      {Array.from({ length: yTicks + 1 }, (_, i) => {
        const v = (s.maxY / yTicks) * i;
        return (
          <g key={`y${i}`}>
            <line x1={px(0)} x2={px(s.maxX)} y1={py(v)} y2={py(v)} stroke="#e2e8f0" />
            <text x={L - 6} y={py(v) + 4} textAnchor="end" fontSize="11" fill="#64748b">
              {Math.round(v * 10) / 10}
            </text>
          </g>
        );
      })}
      <line x1={px(0)} y1={py(0)} x2={px(s.maxX)} y2={py(0)} stroke="#334155" strokeWidth="2" />
      <line x1={px(0)} y1={py(0)} x2={px(0)} y2={py(s.maxY)} stroke="#334155" strokeWidth="2" />
      <text x={W - 4} y={py(0) - 6} textAnchor="end" fontSize="12" fill="#0369a1" fontWeight="bold">
        x
      </text>
      <text x={px(0) + 6} y={14} fontSize="12" fill="#b45309" fontWeight="bold">
        y
      </text>
      {s.kind === 'prop' && xs.length >= 2 && (
        <line x1={px(0)} y1={py(0)} x2={px(s.maxX)} y2={py(s.c * s.maxX)} stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 5" />
      )}
      {xs.map((x) => (
        <circle key={x} cx={px(x)} cy={py(relY(s.kind, s.c, x))} r="6" fill="#0ea5e9" stroke="white" strokeWidth="2" />
      ))}
    </svg>
  );
}

function RelationLab() {
  const [sid, setSid] = useState(SITUATIONS[0].id);
  const s = SITUATIONS.find((v) => v.id === sid)!;
  const [count, setCount] = useState(2); // 已經公開的欄數
  const [guess, setGuess] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const shown = s.xs.slice(0, count);
  // 手機寬度有限：表格只顯示最近 5 欄（點圖與下方計算仍包含全部）
  const tableXs = shown.slice(-5);
  const nextX = s.xs[count];
  const done = count >= s.xs.length;

  const choose = (id: string) => {
    setSid(id);
    setCount(2);
    setGuess('');
    setMsg(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (nextX === undefined) return;
    const right = relY(s.kind, s.c, nextX);
    const g = Number(guess);
    if (guess.trim() === '' || Number.isNaN(g)) {
      setMsg('先猜一個數字吧！');
      return;
    }
    setMsg(g === right ? `猜對了！x = ${nextX} 時 y = ${right} 🎉` : `差一點！x = ${nextX} 時 y 是 ${right}。看看下面哪一列一直不變？`);
    setCount((c) => c + 1);
    setGuess('');
  };

  const reveal = () => {
    setCount((c) => Math.min(c + 1, s.xs.length));
    setMsg(null);
  };

  return (
    <Card title="關係表＋即時圖：誰一直不變？" icon="📈">
      <div className="flex flex-wrap gap-2">
        {SITUATIONS.map((v) => (
          <Btn key={v.id} active={v.id === sid} onClick={() => choose(v.id)}>
            {v.emoji} {v.title}
          </Btn>
        ))}
      </div>

      <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label="數量關係表">
        <RelTable xLabel={`x：${s.xName}`} yLabel={`y：${s.yName}`} xs={[...tableXs, ...(done ? [] : [nextX])]} ys={[...tableXs.map((x) => relY(s.kind, s.c, x)), ...(done ? [] : [null])]} />
      </div>

      {!done && (
        <form onSubmit={submit} className="flex flex-wrap items-center gap-3 text-lg">
          <span>猜猜看：x = {nextX} 時，y = </span>
          <input
            aria-label="猜 y 的值"
            inputMode="numeric"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            className="w-24 rounded-xl border-2 border-slate-300 px-3 py-1.5 text-center text-xl focus:border-sky-500 focus:outline-none"
          />
          <button type="submit" className="rounded-xl bg-sky-600 px-4 py-2 text-lg font-semibold text-white hover:bg-sky-700">
            猜！
          </button>
          <Btn onClick={reveal}>直接看答案</Btn>
        </form>
      )}
      {msg && <p className="rounded-xl bg-sky-50 p-3 text-lg text-sky-900">{msg}</p>}

      <div>
        <div className="space-y-2">
          <p className="text-base font-bold text-slate-500">每一欄算算看：</p>
          {OPS.map((op) => {
            const vals = shown.map((x) => op.calc(x, relY(s.kind, s.c, x)));
            const same = vals.every((v) => Math.abs(v - vals[0]) < 1e-9);
            return (
              <div key={op.kind} className={`flex flex-wrap items-center gap-2 rounded-xl px-3 py-1.5 text-lg ${same ? 'bg-emerald-100 font-bold text-emerald-900' : 'bg-slate-50 text-slate-500'}`}>
                <span className="w-16 font-mono">{op.label}</span>
                {shown.map((x, i) => (
                  <span key={x} className="font-mono">
                    {op.kind === 'prop' ? <ShowFrac f={simplify(frac(relY(s.kind, s.c, x), x))} /> : vals[i]}
                  </span>
                ))}
                {same && <span>✓ 不變</span>}
              </div>
            );
          })}
        </div>
      </div>
      <details className="rounded-xl bg-slate-50 p-4">
        <summary className="cursor-pointer text-lg font-bold">延伸閱讀：把表格的數量畫成點</summary>
        <Plot s={s} xs={shown} />
      </details>

      <MascotSays mood={count >= 3 ? 'cheer' : 'think'} size={64}>
        {count >= 3 ? (
          <>
            這是「<b>{KIND_NAME[s.kind]}</b>」，可以寫成 <b className="font-mono">{s.kind === 'diff' ? `y = x + ${s.c}` : formulaOf(s.kind, s.c)}</b>
            {s.kind === 'prop' ? '。用總價除以枝數，每次都得到一枝的價錢！' : '。'}
          </>
        ) : (
          '多看幾欄，找找看哪一列的數字一直不變？'
        )}
      </MascotSays>
    </Card>
  );
}

// ---------------- 是不是正比？ ----------------

interface SortCard {
  text: string;
  xName: string;
  yName: string;
  xs: number[];
  ys: number[];
  proportional: boolean;
  why: string;
}

const CARDS: SortCard[] = [
  { text: '🍎 每顆蘋果 12 元', xName: '顆數', yName: '總價', xs: [1, 2, 3, 4], ys: [12, 24, 36, 48], proportional: true, why: 'y ÷ x 都是 12，x 變 2 倍 y 也變 2 倍。' },
  { text: '👫 姊姊比弟弟大 3 歲', xName: '弟弟', yName: '姊姊', xs: [5, 6, 7, 8], ys: [8, 9, 10, 11], proportional: false, why: '一起變大，但是差不變，y ÷ x 不固定。' },
  { text: '🟥 正方形的邊長和周長', xName: '邊長', yName: '周長', xs: [1, 2, 3, 4], ys: [4, 8, 12, 16], proportional: true, why: '周長 = 邊長 × 4，y ÷ x 都是 4。' },
  { text: '🚕 計程車起跳 85 元，每公里加 25 元', xName: '加跑公里', yName: '車資', xs: [1, 2, 3, 4], ys: [110, 135, 160, 185], proportional: false, why: '公里數變 2 倍，車資沒變 2 倍，因為有起跳價。' },
  { text: '🟨 正方形的邊長和面積', xName: '邊長', yName: '面積', xs: [1, 2, 3, 4], ys: [1, 4, 9, 16], proportional: false, why: '邊長 2 倍時面積變 4 倍，y ÷ x 不固定。' },
  { text: '🚰 水龍頭每分鐘流 8 公升', xName: '分鐘', yName: '公升', xs: [2, 4, 6, 8], ys: [16, 32, 48, 64], proportional: true, why: 'y ÷ x 都是 8。' },
  { text: '🍬 36 顆糖平分', xName: '人數', yName: '每人顆數', xs: [2, 3, 4, 6], ys: [18, 12, 9, 6], proportional: false, why: 'x 變大 y 變小，x × y 一直是 36（積不變）。' },
];

function SortGame() {
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const score = Object.entries(answers).filter(([i, a]) => CARDS[Number(i)].proportional === a).length;
  const finished = Object.keys(answers).length === CARDS.length;
  return (
    <Card title="比一比：每一欄的商都一樣嗎？" icon="🧺">
      <p className="text-lg text-slate-600">用下面那一列的數除以上面那一列的數，看每一欄的答案是不是都一樣。</p>
      <div className="grid gap-3 md:grid-cols-2">
        {CARDS.map((c, i) => {
          const a = answers[i];
          const answered = a !== undefined;
          const right = answered && a === c.proportional;
          return (
            <div key={i} className={`space-y-2 rounded-2xl p-4 ring-2 ${!answered ? 'bg-white ring-slate-200' : right ? 'bg-emerald-50 ring-emerald-300' : 'bg-rose-50 ring-rose-300'}`}>
              <p className="text-lg font-bold">{c.text}</p>
              <RelTable xLabel={c.xName} yLabel={c.yName} xs={c.xs} ys={c.ys} />
              {!answered ? (
                <div className="flex gap-2">
                  <Btn onClick={() => setAnswers((s) => ({ ...s, [i]: true }))}>商都一樣</Btn>
                  <Btn onClick={() => setAnswers((s) => ({ ...s, [i]: false }))}>商不一樣</Btn>
                </div>
              ) : (
                <p className="text-base">
                  <b>{right ? '✓ 答對了！' : '✗ 再想想：'}</b>
                  {c.proportional ? '商都一樣。' : '商不一樣。'}
                  {c.why}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-lg">
          答對 <b className="text-emerald-600">{score}</b> / {Object.keys(answers).length}
        </span>
        <Btn onClick={() => setAnswers({})}>↺ 重來</Btn>
      </div>
      {finished && (
        <MascotSays mood="cheer" size={64}>
          如果每一份都一樣多，份數變成幾倍，全部也會變成幾倍！
        </MascotSays>
      )}
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <PencilDemo />
      <RelationLab />
      <SortGame />
    </div>
  );
}
