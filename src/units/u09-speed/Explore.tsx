import { useEffect, useRef, useState } from 'react';
import BusDemo from './BusDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { useSoundEffects } from '../../components/SoundEffects';
import { fmt } from '../../lib/math';

// ---------------- 原創角色：小烏龜「慢慢」與小刺蝟「咚咚」 ----------------

function Turtle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="-10" rx="16" ry="11" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
      <path d="M -9 -14 l 6 -5 l 6 5 l -6 5 z M 3 -14 l 6 -4" stroke="#15803d" strokeWidth="1.5" fill="none" />
      <circle cx="19" cy="-9" r="6" fill="#86efac" stroke="#15803d" strokeWidth="2" />
      <circle cx="21" cy="-10" r="1.5" fill="#0f172a" />
      <ellipse cx="-9" cy="0" rx="4" ry="3" fill="#86efac" />
      <ellipse cx="9" cy="0" rx="4" ry="3" fill="#86efac" />
    </g>
  );
}

function Hedgehog({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -16 -2 L -18 -12 L -12 -10 L -12 -20 L -5 -14 L -2 -24 L 3 -15 L 9 -21 L 9 -12 L 15 -14 L 12 -4 Z" fill="#a16207" />
      <ellipse cx="0" cy="-7" rx="14" ry="9" fill="#d97706" />
      <ellipse cx="14" cy="-6" rx="7" ry="6" fill="#fde68a" />
      <circle cx="20" cy="-6" r="2" fill="#0f172a" />
      <circle cx="15" cy="-8" r="1.5" fill="#0f172a" />
      <ellipse cx="-6" cy="1" rx="3" ry="2" fill="#78350f" />
      <ellipse cx="6" cy="1" rx="3" ry="2" fill="#78350f" />
    </g>
  );
}

// ---------------- 賽跑模擬 ----------------

const TRACK = 600; // 公尺
const MIN_PER_SEC = 3; // 動畫中每 1 秒代表 3 分鐘
const X0 = 30;
const X1 = 330;
const xOf = (m: number) => X0 + ((X1 - X0) * Math.min(m, TRACK)) / TRACK;

function SpeedSlider({ label, value, onChange, color }: { label: string; value: number; onChange: (v: number) => void; color: string }) {
  return (
    <label className="flex flex-wrap items-center gap-3 text-lg">
      <span className="w-28 font-semibold">{label}</span>
      <input
        type="range"
        min={20}
        max={120}
        step={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`w-44 ${color}`}
        aria-label={`${label}的分速`}
      />
      <b>分速 {value} 公尺</b>
    </label>
  );
}

function Race() {
  const [vA, setVA] = useState(40);
  const [vB, setVB] = useState(60);
  const [t, setT] = useState(0); // 分鐘
  const [running, setRunning] = useState(false);
  const raf = useRef<number | null>(null);
  const last = useRef<number | null>(null);

  const tEnd = TRACK / Math.min(vA, vB);
  const finished = t >= tEnd;

  useEffect(() => {
    if (!running) return;
    const tick = (now: number) => {
      if (last.current !== null) {
        const dt = ((now - last.current) / 1000) * MIN_PER_SEC;
        setT((x) => Math.min(x + dt, tEnd));
      }
      last.current = now;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      last.current = null;
    };
  }, [running, tEnd]);

  useEffect(() => {
    if (finished) setRunning(false);
  }, [finished]);

  const reset = () => {
    setRunning(false);
    setT(0);
  };
  const change = (setter: (v: number) => void) => (v: number) => {
    setter(v);
    reset();
  };

  const tShow = Math.floor(t + 1e-6);
  const dA = Math.min(vA * t, TRACK);
  const dB = Math.min(vB * t, TRACK);
  const timeA = TRACK / vA;
  const timeB = TRACK / vB;
  const winner = vA === vB ? null : vA > vB ? '慢慢（小烏龜）' : '咚咚（小刺蝟）';
  const firstArrived = dA >= TRACK || dB >= TRACK;

  return (
    <Card title="賽跑模擬：每分鐘走幾公尺？" icon="🏁">
      <p className="text-lg text-slate-600">
        「分速 40 公尺」就是<b>每分鐘走 40 公尺</b>。調整兩位選手的速度，按「開始」看看誰先到 {TRACK} 公尺的終點！
      </p>
      <div className="space-y-2">
        <SpeedSlider label="🐢 慢慢" value={vA} onChange={change(setVA)} color="accent-emerald-500" />
        <SpeedSlider label="🦔 咚咚" value={vB} onChange={change(setVB)} color="accent-amber-500" />
      </div>

      <svg viewBox="0 0 360 150" className="w-full" role="img" aria-label={`賽跑跑道，經過 ${tShow} 分鐘`}>
        <rect x="10" y="20" width="340" height="110" rx="12" fill="#dcfce7" />
        <line x1={X0} y1="75" x2={X1} y2="75" stroke="white" strokeWidth="3" strokeDasharray="8 6" />
        {[0, 100, 200, 300, 400, 500, 600].map((m) => (
          <g key={m}>
            <line x1={xOf(m)} y1="122" x2={xOf(m)} y2="130" stroke="#64748b" />
            <text x={xOf(m)} y="142" fontSize="9" textAnchor="middle" fill="#475569">
              {m}
            </text>
          </g>
        ))}
        <rect x={X1} y="22" width="6" height="106" fill="#0f172a" opacity="0.8" />
        <text x={X1 + 3} y="16" fontSize="10" textAnchor="middle" fill="#0f172a">
          終點
        </text>
        <Turtle x={xOf(dA)} y={62} />
        <Hedgehog x={xOf(dB)} y={112} />
      </svg>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-slate-50 p-3 text-center text-lg">
          ⏱️ 經過 <b className="text-2xl">{tShow}</b> 分鐘
        </div>
        <div className="rounded-2xl bg-emerald-50 p-3 text-lg">
          🐢 {vA} × {tShow} = <b>{Math.min(vA * tShow, TRACK)}</b> 公尺
        </div>
        <div className="rounded-2xl bg-amber-50 p-3 text-lg">
          🦔 {vB} × {tShow} = <b>{Math.min(vB * tShow, TRACK)}</b> 公尺
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" onClick={() => (finished ? (setT(0), setRunning(true)) : setRunning((r) => !r))}>
          {running ? '⏸ 暫停' : finished ? '↺ 再跑一次' : t > 0 ? '▶ 繼續' : '▶ 開始'}
        </Btn>
        <Btn onClick={reset}>↺ 回到起點</Btn>
      </div>

      <MascotSays mood={firstArrived ? 'cheer' : 'think'} size={64}>
        {firstArrived ? (
          winner ? (
            <>
              {winner}先到終點！速度快的，走同樣的距離花的時間比較少。
              <br />
              🐢 要 {TRACK} ÷ {vA} = {fmt(timeA)} 分鐘，🦔 要 {TRACK} ÷ {vB} = {fmt(timeB)} 分鐘。
            </>
          ) : (
            '兩個速度一樣，同時到達！'
          )
        ) : (
          <>距離 = 速度 × 時間。猜猜看誰會先到？</>
        )}
      </MascotSays>
    </Card>
  );
}

// ---------------- 速度的單位換算 ----------------

type UnitKey = 'ms' | 'mmin' | 'mh' | 'kmh';

const UNITS: { key: UnitKey; name: string; unit: string }[] = [
  { key: 'kmh', name: '時速', unit: '公里' },
  { key: 'mh', name: '時速', unit: '公尺' },
  { key: 'mmin', name: '分速', unit: '公尺' },
  { key: 'ms', name: '秒速', unit: '公尺' },
];

const STEPS = [
  { rule: '× 1000', why: '1 公里 = 1000 公尺', convert: (value: number) => value * 1000 },
  { rule: '÷ 60', why: '1 小時 = 60 分鐘', convert: (value: number) => value / 60 },
  { rule: '÷ 60', why: '1 分鐘 = 60 秒', convert: (value: number) => value / 60 },
];

const PRESETS: { label: string; from: UnitKey; value: number }[] = [
  { label: '🚶 走路 分速 60 公尺', from: 'mmin', value: 60 },
  { label: '🚲 腳踏車 時速 18 公里', from: 'kmh', value: 18 },
  { label: '🚗 汽車 時速 72 公里', from: 'kmh', value: 72 },
  { label: '🚄 高鐵 時速 288 公里', from: 'kmh', value: 288 },
];

function ConversionLadder() {
  const effects = useSoundEffects();
  const [from, setFrom] = useState<UnitKey>('kmh');
  const [value, setValue] = useState(72);
  const start = UNITS.findIndex((unit) => unit.key === from);
  const values = [value];
  for (const step of STEPS.slice(start)) values.push(step.convert(values[values.length - 1]));

  return (
    <Card title="速度的單位換算" icon="🪜">
      <p className="text-lg text-slate-600">選一個速度，依序把公里換成公尺，再看每分鐘或每秒走多少公尺。</p>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <Btn
            key={p.label}
            active={p.from === from && p.value === value}
            onClick={() => {
              setFrom(p.from);
              setValue(p.value);
              if (p.from !== from || p.value !== value) effects?.play('step');
            }}
          >
            {p.label}
          </Btn>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>或自己調：</span>
        <select
          value={from}
          onChange={(e) => { setFrom(e.target.value as UnitKey); effects?.play('step'); }}
          className="rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-lg"
          aria-label="起始單位"
        >
          {UNITS.slice(0, -1).map((u) => (
            <option key={u.key} value={u.key}>
              {u.name}（{u.unit}）
            </option>
          ))}
        </select>
        <button type="button" aria-label="減少" onClick={() => setValue((v) => Math.max(1, v - 1))} className="h-10 w-10 rounded-lg bg-slate-100 text-xl font-bold hover:bg-slate-200">
          −
        </button>
        <span className="w-16 text-center text-2xl font-bold">{value}</span>
        <button type="button" aria-label="增加" onClick={() => setValue((v) => Math.min(999, v + 1))} className="h-10 w-10 rounded-lg bg-slate-100 text-xl font-bold hover:bg-slate-200">
          +
        </button>
      </div>

      <div className="mx-auto flex max-w-md flex-col items-stretch">
        {UNITS.slice(start).map((u, i) => (
          <div key={u.key}>
            <div
              className={`flex items-center justify-between rounded-2xl px-4 py-3 text-xl ${
                u.key === from ? 'bg-sky-600 text-white shadow' : 'bg-white ring-1 ring-slate-200'
              }`}
            >
              <span className="font-semibold">{u.name}</span>
              <span>
                <b className="text-2xl">{(Number(fmt(values[i])) === values[i] ? '' : '約 ') + fmt(values[i])}</b> {u.unit}
              </span>
            </div>
            {i < values.length - 1 && (
              <div className="flex items-center justify-center gap-4 py-1 text-base text-slate-600">
                <span className="text-emerald-700">↓ {STEPS[start + i].rule}</span>
                <span className="text-slate-400">（{STEPS[start + i].why}）</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <MascotSays mood="happy" size={64}>
        時速 72 公里 = 秒速 20 公尺！
        <br />
        1 小時有 3600 秒。把一小時走的公尺數除以 3600，就能求出每秒走多少公尺。
      </MascotSays>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <BusDemo />
      <Race />
      <ConversionLadder />
    </div>
  );
}
