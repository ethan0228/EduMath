import { useState } from 'react';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { fmt } from '../../lib/math';
import { ScaleBarFig } from './problems';
import MapDemo from './MapDemo';

// ---------------- 格子畫板：放大與縮小 ----------------

interface Shape {
  name: string;
  points: [number, number][];
  side: [number, number]; // 要標示的邊（兩個頂點的 index）
  angleAt: number; // 要標示的角（頂點 index）
  angleDeg: number;
}

const SHAPES: Shape[] = [
  // 小房子：正方形牆面 + 屋頂，面積 12 格
  {
    name: '🏠 小房子',
    points: [
      [0, 4],
      [0, 2],
      [2, 0],
      [4, 2],
      [4, 4],
    ],
    side: [4, 0],
    angleAt: 2,
    angleDeg: 90,
  },
  // 箭頭：面積 10 格
  {
    name: '➡️ 箭頭',
    points: [
      [0, 1],
      [3, 1],
      [3, 0],
      [5, 2],
      [3, 4],
      [3, 3],
      [0, 3],
    ],
    side: [6, 5],
    angleAt: 3,
    angleDeg: 90,
  },
];

const FACTORS = [
  { k: 2, label: '2 倍放大' },
  { k: 3, label: '3 倍放大' },
  { k: 0.5, label: '1/2 縮小' },
];

function polygonArea(pts: [number, number][]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

function sideLen(pts: [number, number][], [i, j]: [number, number]): number {
  return Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
}

const CELL = 22;

function GridShape({
  pts,
  side,
  angleAt,
  angleDeg,
  color,
  label,
}: {
  pts: [number, number][];
  side: [number, number];
  angleAt: number;
  angleDeg: number;
  color: string;
  label: string;
}) {
  const maxX = Math.max(...pts.map((p) => p[0]));
  const maxY = Math.max(...pts.map((p) => p[1]));
  const cols = Math.ceil(maxX) + 2;
  const rows = Math.ceil(maxY) + 2;
  const P = (p: [number, number]) => [(p[0] + 1) * CELL, (p[1] + 1) * CELL] as const;
  const [ax, ay] = P(pts[side[0]]);
  const [bx, by] = P(pts[side[1]]);
  const [vx, vy] = P(pts[angleAt]);
  const len = sideLen(pts, side);
  return (
    <figure className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${cols * CELL} ${rows * CELL + 4}`}
        width={cols * CELL}
        height={rows * CELL + 4}
        className="h-auto max-w-full"
        role="img"
        aria-label={`${label}，標示邊長 ${fmt(len)} 格，角 ${angleDeg} 度`}
      >
        {Array.from({ length: cols + 1 }, (_, i) => (
          <line key={`c${i}`} x1={i * CELL} y1={0} x2={i * CELL} y2={rows * CELL} stroke="#e2e8f0" />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={`r${i}`} x1={0} y1={i * CELL} x2={cols * CELL} y2={i * CELL} stroke="#e2e8f0" />
        ))}
        <polygon
          points={pts.map((p) => P(p).join(',')).join(' ')}
          fill={color}
          fillOpacity={0.55}
          stroke="#0f172a"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#be123c" strokeWidth={5} strokeLinecap="round" />
        <circle cx={vx} cy={vy} r={9} fill="#0ea5e9" fillOpacity={0.35} stroke="#0369a1" strokeWidth={2} />
        <text
          x={vx}
          y={vy - 12}
          textAnchor="middle"
          fontSize="13"
          fontWeight="bold"
          fill="#0369a1"
          stroke="white"
          strokeWidth="3"
          paintOrder="stroke"
        >
          {angleDeg}°
        </text>
        <text
          x={(ax + bx) / 2}
          y={(ay + by) / 2 + 18}
          textAnchor="middle"
          fontSize="13"
          fontWeight="bold"
          fill="#be123c"
          stroke="white"
          strokeWidth="3"
          paintOrder="stroke"
        >
          {fmt(len)} 格
        </text>
      </svg>
      <figcaption className="mt-1 text-base font-bold text-slate-600">{label}</figcaption>
    </figure>
  );
}

function GridEnlarger() {
  const [shapeIdx, setShapeIdx] = useState(0);
  const [k, setK] = useState(2);
  const shape = SHAPES[shapeIdx];
  const scaled = shape.points.map(([x, y]) => [x * k, y * k] as [number, number]);
  const a0 = polygonArea(shape.points);
  const a1 = polygonArea(scaled);
  const s0 = sideLen(shape.points, shape.side);
  const s1 = sideLen(scaled, shape.side);
  const kText = k === 0.5 ? '1/2' : String(k);
  const k2Text = k === 0.5 ? '1/4' : String(k * k);

  return (
    <Card title="用方格圖觀察放大與縮小" icon="🔍">
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>圖形：</span>
        {SHAPES.map((s, i) => (
          <Btn key={s.name} active={i === shapeIdx} onClick={() => setShapeIdx(i)}>
            {s.name}
          </Btn>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>變成：</span>
        {FACTORS.map((f) => (
          <Btn key={f.k} sound={f.k === k ? undefined : "step"} active={f.k === k} onClick={() => setK(f.k)}>
            {f.label}
          </Btn>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-center gap-6 overflow-x-auto rounded-2xl bg-slate-50 p-4">
        <GridShape pts={shape.points} side={shape.side} angleAt={shape.angleAt} angleDeg={shape.angleDeg} color="#fcd34d" label="原圖" />
        <span className="self-center text-3xl text-slate-400">→</span>
        <GridShape
          pts={scaled}
          side={shape.side}
          angleAt={shape.angleAt}
          angleDeg={shape.angleDeg}
          color="#7dd3fc"
          label={k === 0.5 ? '1/2 縮小圖' : `${k} 倍放大圖`}
        />
      </div>

      <div className="grid gap-3 text-lg sm:grid-cols-3">
        <div className="rounded-2xl bg-rose-50 p-4">
          <p className="font-bold text-rose-800">紅色的邊（對應邊）</p>
          <p>
            {fmt(s0)} 格 → {fmt(s1)} 格
          </p>
          <p className="text-base text-slate-600">變成 {kText} 倍</p>
        </div>
        <div className="rounded-2xl bg-sky-50 p-4">
          <p className="font-bold text-sky-800">藍色的角（對應角）</p>
          <p>
            {shape.angleDeg}° → {shape.angleDeg}°
          </p>
          <p className="text-base text-slate-600">角度不變！</p>
        </div>
        <div className="rounded-2xl bg-amber-50 p-4">
          <p className="font-bold text-amber-800">面積（數格子）</p>
          <p>
            {fmt(a0)} 格 → {fmt(a1)} 格
          </p>
          <p className="text-base text-slate-600">
            變成 {kText} × {kText} = {k2Text} 倍
          </p>
        </div>
      </div>

      <MascotSays mood="cheer" size={64}>
        邊長變成 <b>{kText}</b> 倍，角度<b>不變</b>，面積變成 <b>{k2Text}</b> 倍！形狀一模一樣，只是大小不同。
      </MascotSays>
    </Card>
  );
}

// ---------------- 地圖比例尺 ----------------

// 地圖上 1 公分 = 40 px；地點座標以「公分」為單位
const PX = 40;
const MAP_W = 13;
const MAP_H = 8;

interface Place {
  id: string;
  name: string;
  icon: string;
  x: number;
  y: number;
}

// 虛構的小島：「彩虹島」
const PLACES: Place[] = [
  { id: 'school', name: '星星國小', icon: '🏫', x: 2, y: 2 },
  { id: 'park', name: '松鼠公園', icon: '🌳', x: 6, y: 2 },
  { id: 'harbor', name: '小鯨港', icon: '⛵', x: 2, y: 5 },
  { id: 'tower', name: '彩虹燈塔', icon: '🗼', x: 6, y: 5 },
  { id: 'camp', name: '營火營地', icon: '⛺', x: 10, y: 5 },
];

type ScaleChoice = { id: string; label: string; N: number; bar?: { step: number; unit: string } };

const MAP_SCALES: ScaleChoice[] = [
  { id: '1000', label: '1：1000', N: 1000 },
  { id: '50000', label: '1：50000', N: 50000 },
  { id: '100000', label: '1：100000', N: 100000 },
  { id: 'bar', label: '用線段表示比例尺', N: 50000, bar: { step: 500, unit: '公尺' } },
];

function MapScale() {
  const [sel, setSel] = useState<string[]>(['school', 'tower']);
  const [scaleId, setScaleId] = useState('50000');
  const scale = MAP_SCALES.find((s) => s.id === scaleId)!;

  const click = (id: string) => {
    setSel((s) => {
      if (s.includes(id)) return s.filter((x) => x !== id);
      if (s.length >= 2) return [s[1], id];
      return [...s, id];
    });
  };

  const [p, q] = sel.map((id) => PLACES.find((pl) => pl.id === id)!);
  const dist = p && q ? Math.hypot(p.x - q.x, p.y - q.y) : null;
  const exact = dist !== null && Number.isInteger(dist);
  const d = dist === null ? null : Math.round(dist * 10) / 10;
  const realCm = d === null ? null : d * scale.N;

  return (
    <Card title="彩虹島地圖：用比例尺算出真實距離" icon="🗺️">
      <p className="text-lg text-slate-600">點兩個地點，量出地圖上的距離（每一格是 1 公分），再選一個比例尺算出實際距離。</p>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${MAP_W * PX} ${MAP_H * PX}`}
          className="w-full rounded-2xl"
          role="img"
          aria-label="虛構的彩虹島地圖，每格 1 公分"
        >
          <rect width={MAP_W * PX} height={MAP_H * PX} fill="#bae6fd" />
          <path
            d="M 40 60 Q 120 10 260 40 Q 400 20 470 90 Q 520 170 470 250 Q 380 310 240 290 Q 110 300 50 240 Q 0 150 40 60 Z"
            fill="#bbf7d0"
            stroke="#16a34a"
            strokeWidth="3"
          />
          <path d="M 80 80 Q 200 120 240 200 Q 300 230 400 200" fill="none" stroke="#fde68a" strokeWidth="6" strokeLinecap="round" />
          {Array.from({ length: MAP_W + 1 }, (_, i) => (
            <line key={`v${i}`} x1={i * PX} y1={0} x2={i * PX} y2={MAP_H * PX} stroke="#0f172a" strokeOpacity="0.12" />
          ))}
          {Array.from({ length: MAP_H + 1 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * PX} x2={MAP_W * PX} y2={i * PX} stroke="#0f172a" strokeOpacity="0.12" />
          ))}
          {p && q && (
            <>
              <line x1={p.x * PX} y1={p.y * PX} x2={q.x * PX} y2={q.y * PX} stroke="#be123c" strokeWidth="4" strokeDasharray="10 6" />
              <text
                x={((p.x + q.x) / 2) * PX}
                y={((p.y + q.y) / 2) * PX - 10}
                textAnchor="middle"
                fontSize="16"
                fontWeight="bold"
                fill="#be123c"
                stroke="white"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {exact ? '' : '約 '}
                {d} 公分
              </text>
            </>
          )}
          {PLACES.map((pl) => {
            const on = sel.includes(pl.id);
            return (
              <g
                key={pl.id}
                onClick={() => click(pl.id)}
                style={{ cursor: 'pointer' }}
                role="button"
                aria-pressed={on}
                aria-label={pl.name}
              >
                <circle
                  cx={pl.x * PX}
                  cy={pl.y * PX}
                  r={18}
                  fill={on ? '#fbbf24' : 'white'}
                  stroke={on ? '#b45309' : '#64748b'}
                  strokeWidth="3"
                />
                <text x={pl.x * PX} y={pl.y * PX + 7} textAnchor="middle" fontSize="20">
                  {pl.icon}
                </text>
                <text
                  x={pl.x * PX}
                  y={pl.y * PX + 36}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="bold"
                  fill="#0f172a"
                  stroke="white"
                  strokeWidth="4"
                  paintOrder="stroke"
                >
                  {pl.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>比例尺：</span>
        {MAP_SCALES.map((s) => (
          <Btn key={s.id} active={s.id === scaleId} onClick={() => setScaleId(s.id)}>
            {s.label}
          </Btn>
        ))}
      </div>
      {scale.bar && (
        <div className="flex flex-wrap items-center gap-3">
          <ScaleBarFig step={scale.bar.step} unit={scale.bar.unit} />
          <span className="text-lg text-slate-600">
            每 1 公分代表 {scale.bar.step} {scale.bar.unit}，也就是 1：{scale.N}
          </span>
        </div>
      )}

      {d === null || realCm === null ? (
        <MascotSays mood="think" size={64}>
          請在地圖上點兩個地點！
        </MascotSays>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 text-lg" aria-label="單位換算">
            <div className="rounded-2xl bg-white px-4 py-3 ring-2 ring-slate-200">
              圖上 <b>{d}</b> 公分
            </div>
            <span className="text-slate-500">× {scale.N} →</span>
            <div className="rounded-2xl bg-amber-50 px-4 py-3 ring-2 ring-amber-300">
              <b>{fmt(realCm)}</b> 公分
            </div>
            <span className="text-slate-500">÷ 100 →</span>
            <div className="rounded-2xl bg-sky-50 px-4 py-3 ring-2 ring-sky-300">
              <b>{fmt(realCm / 100)}</b> 公尺
            </div>
            <span className="text-slate-500">÷ 1000 →</span>
            <div className="rounded-2xl bg-emerald-50 px-4 py-3 ring-2 ring-emerald-300">
              <b>{fmt(realCm / 100000)}</b> 公里
            </div>
          </div>
          <MascotSays mood="cheer" size={64}>
            從{p.name}到{q.name}，地圖上{exact ? '' : '大約 '}
            {d} 公分，實際大約是 <b>{realCm >= 100000 ? `${fmt(realCm / 100000)} 公里` : `${fmt(realCm / 100)} 公尺`}</b>！
            {!exact && <span className="block text-base text-slate-500">（斜的距離不是整數公分，這裡四捨五入到 0.1 公分）</span>}
          </MascotSays>
        </>
      )}
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <MapDemo />
      <GridEnlarger />
      <MapScale />
    </div>
  );
}
