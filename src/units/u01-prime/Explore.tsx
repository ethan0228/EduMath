import { useState } from 'react';
import BlocksDemo from './BlocksDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { isPrime, primeFactors } from '../../lib/math';

// ---------------- 質數篩 ----------------

const MAX = 50;
type Cell = 'none' | 'prime' | 'crossed' | 'one';

function PrimeSieve() {
  const init = (): Cell[] => Array.from({ length: MAX + 1 }, () => 'none');
  const [cells, setCells] = useState<Cell[]>(init);
  const [msg, setMsg] = useState<string>('從最小的質數開始：點一下「2」。');

  const nextTodo = (cs: Cell[]) => {
    for (let i = 2; i <= MAX; i++) if (cs[i] === 'none') return i;
    return null;
  };
  const todo = nextTodo(cells);
  const canFinish = todo !== null && todo * todo > MAX;
  const finished = todo === null;
  const primeCount = cells.filter((c) => c === 'prime').length;

  const sieve = (cs: Cell[], p: number) => {
    const next = [...cs];
    next[p] = 'prime';
    for (let m = p * 2; m <= MAX; m += p) if (next[m] === 'none') next[m] = 'crossed';
    return next;
  };

  const click = (n: number) => {
    if (n === 1) {
      setCells((c) => Object.assign([...c], { 1: 'one' }));
      setMsg('1 的因數只有 1 一個，它既不是質數，也不是合數。');
      return;
    }
    if (cells[n] === 'crossed') {
      const p = primeFactors(n)[0];
      setMsg(`${n} 已經刪掉了：${n} = ${p} × ${n / p}，是 ${p} 的倍數，所以是合數。`);
      return;
    }
    if (cells[n] === 'prime') {
      setMsg(`${n} 是質數，它的因數只有 1 和 ${n}。`);
      return;
    }
    if (n !== todo) {
      setMsg(`先從最小、還沒處理的數「${todo}」開始喔！`);
      return;
    }
    setCells((c) => sieve(c, n));
    const next = nextTodo(sieve(cells, n));
    setMsg(
      `${n} 沒有被刪掉，所以是質數 ✓ 把 ${n} 的倍數（${n * 2}、${n * 3}…）都刪掉！` +
        (next ? ` 下一個沒被刪的是 ${next}。` : ''),
    );
  };

  const finish = () => {
    setCells((c) => c.map((x, i) => (i >= 2 && x === 'none' ? 'prime' : x)));
    setMsg(`${todo} × ${todo} = ${todo! * todo!} 已經超過 ${MAX}，剩下沒被刪的數一定都是質數！${MAX} 以內一共有 15 個質數。`);
  };

  return (
    <Card title="質數篩：把合數一個一個刪掉" icon="🧹">
      <p className="text-lg text-slate-600">
        點一個還沒被刪的最小數 → 它就是質數 → 它的倍數全部刪掉。重複做，留下來的就是質數！
      </p>
      <div className="grid grid-cols-10 gap-1.5 sm:gap-2" role="grid" aria-label="1 到 50 的數字盤">
        {Array.from({ length: MAX }, (_, i) => i + 1).map((n) => {
          const c = cells[n];
          const style =
            c === 'prime'
              ? 'bg-emerald-400 text-white ring-4 ring-emerald-200 font-black'
              : c === 'crossed'
                ? 'bg-slate-100 text-slate-300 line-through'
                : c === 'one'
                  ? 'bg-slate-200 text-slate-500'
                  : n === todo
                    ? 'bg-amber-100 ring-2 ring-amber-400'
                    : 'bg-white ring-1 ring-slate-200 hover:bg-sky-50';
          return (
            <button
              key={n}
              type="button"
              onClick={() => click(n)}
              className={`aspect-square rounded-xl text-lg transition sm:text-xl ${style} ${n <= 20 ? '' : ''}`}
              aria-label={`${n}${c === 'prime' ? '，質數' : c === 'crossed' ? '，已刪除' : ''}`}
            >
              {n}
            </button>
          );
        })}
      </div>
      <MascotSays mood={finished ? 'cheer' : 'think'} size={64}>
        {msg}
      </MascotSays>
      <div className="flex flex-wrap gap-2">
        {canFinish && (
          <Btn variant="primary" onClick={finish}>
            ✨ 剩下的都圈起來
          </Btn>
        )}
        <Btn
          onClick={() => {
            setCells(init());
            setMsg('從最小的質數開始：點一下「2」。');
          }}
        >
          ↺ 重來
        </Btn>
        <span className="self-center text-lg text-slate-600">
          已找到 <b className="text-emerald-600">{primeCount}</b> 個質數
        </span>
      </div>
      {finished && (
        <p className="rounded-2xl bg-emerald-50 p-4 text-xl">
          🎯 <b>20 以內的質數</b>：2、3、5、7、11、13、17、19（一共 8 個，要背起來喔！）
        </p>
      )}
    </Card>
  );
}

// ---------------- 因數樹 + 短除法 ----------------

const STARTS = [24, 36, 42, 48, 60, 72, 84, 90, 96, 100, 120, 126, 150, 180];
const DIVISORS = [2, 3, 5, 7, 11, 13];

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

  // 樹的座標：每往下一層，往右下移；質因數葉子放在左下
  const STEP_X = 34;
  const STEP_Y = 64;
  const R = 22;
  const pos = (k: number) => ({ x: 70 + k * STEP_X, y: 36 + k * STEP_Y });
  const depth = divs.length;
  const width = pos(depth).x + 60;
  const height = pos(depth).y + 40;

  return (
    <Card title="因數樹與短除法：一起分解" icon="🌳">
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
          <p className="mb-2 text-base font-bold text-slate-500">因數樹</p>
          <svg viewBox={`0 0 ${Math.max(width, 200)} ${height}`} className="w-full max-w-sm" role="img" aria-label={`${n} 的因數樹`}>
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
            <Btn key={p} onClick={() => tryDiv(p)}>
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
          <span className="block text-lg text-slate-600">因數樹的「葉子」和短除法「左邊＋最下面」的數，正好是同一組質因數！</span>
        </p>
      )}
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <BlocksDemo />
      <PrimeSieve />
      <FactorTree />
    </div>
  );
}
