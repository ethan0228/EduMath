import { useState } from 'react';
import { Btn, Card } from '../../components/Card';
import { F } from '../../components/Frac';
import { MascotSays } from '../../components/Mascot';
import { fmt, frac, simplify } from '../../lib/math';
import { sectorPath } from './figures';
import WheelDemo from './WheelDemo';

// ---------------- 切披薩拼長方形 ----------------

const SLICES = [4, 8, 12, 16, 24, 32, 48];
const R = 90;
const CIRCLE_C = { x: 120, y: 120 };
const RECT_X = 300;
const RECT_Y = 30;

function PizzaToRectangle() {
  const [n, setN] = useState(8);
  const [rearranged, setRearranged] = useState(false);
  const theta = 360 / n;
  const half = n / 2;
  const w = 2 * R * Math.sin((Math.PI * theta) / 360); // 每片的弦長
  const h = R * Math.cos((Math.PI * theta) / 360);

  // 每一片都以「尖端在原點、往下展開」的扇形來畫，再用 transform 移到定位
  const slice = sectorPath(0, 0, R, 180 - theta / 2, 180 + theta / 2);

  const transformFor = (k: number) => {
    if (!rearranged) {
      return `translate(${CIRCLE_C.x}px, ${CIRCLE_C.y}px) rotate(${k * theta + theta / 2 - 180}deg)`;
    }
    if (k < half) {
      // 上半圓的片：尖端朝上排在上排
      return `translate(${RECT_X + (k + 0.5) * w}px, ${RECT_Y}px) rotate(0deg)`;
    }
    const i = k - half;
    // 下半圓的片：尖端朝下，插在上排的空隙中
    return `translate(${RECT_X + (i + 1) * w}px, ${RECT_Y + h}px) rotate(180deg)`;
  };

  const rectWidth = (half + 0.5) * w;

  return (
    <Card title="把圓切開，拼成長方形" icon="🍕">
      <p className="text-lg text-slate-600">把圓像披薩一樣切成很多片，上半圓、下半圓交錯排好，會變成什麼形狀？</p>
      <div className="flex flex-wrap items-center gap-2 text-lg">
        <span>切成</span>
        {SLICES.map((s) => (
          <Btn key={s} active={s === n} onClick={() => setN(s)}>
            {s} 片
          </Btn>
        ))}
      </div>

      <svg viewBox="0 0 640 240" className="w-full" role="img" aria-label={`圓切成 ${n} 片${rearranged ? '，排成近似長方形' : ''}`}>
        {Array.from({ length: n }, (_, k) => (
          <path
            key={`${n}-${k}`}
            d={slice}
            fill={k < half ? (k % 2 ? '#38bdf8' : '#7dd3fc') : k % 2 ? '#fb923c' : '#fdba74'}
            stroke="white"
            strokeWidth="1"
            style={{
              transform: transformFor(k),
              transition: 'transform 1.1s ease-in-out',
              transitionDelay: `${(k % half) * (0.4 / half)}s`,
            }}
          />
        ))}
        {rearranged && (
          <g style={{ animation: 'fadeIn 0.6s 1.2s both' }}>
            <line x1={RECT_X} y1={RECT_Y + h + 14} x2={RECT_X + rectWidth} y2={RECT_Y + h + 14} stroke="#be123c" strokeWidth="2.5" />
            <text x={RECT_X + rectWidth / 2} y={RECT_Y + h + 34} textAnchor="middle" fontSize="15" fontWeight="bold" fill="#be123c">
              底 ≈ 圓周長的一半 = 半徑 × 3.14
            </text>
            <line x1={RECT_X - 12} y1={RECT_Y} x2={RECT_X - 12} y2={RECT_Y + h} stroke="#0369a1" strokeWidth="2.5" />
            <text x={RECT_X - 18} y={RECT_Y + h / 2} textAnchor="end" fontSize="15" fontWeight="bold" fill="#0369a1">
              高 ≈ 半徑
            </text>
          </g>
        )}
      </svg>

      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" onClick={() => setRearranged((r) => !r)}>
          {rearranged ? '↩ 拼回圓形' : '✂️ 拼成長方形'}
        </Btn>
      </div>

      <MascotSays mood={rearranged ? 'cheer' : 'think'} size={64}>
        {rearranged ? (
          n >= 24 ? (
            <>
              切得越多，越像長方形！
              <br />
              圓面積 = 長方形面積 = <b>底 × 高 = (半徑 × 3.14) × 半徑</b> = <b className="text-rose-700">半徑 × 半徑 × 3.14</b>
            </>
          ) : (
            '看起來有點像平行四邊形，邊邊還凹凹凸凸的。試試切成更多片！'
          )
        ) : (
          '先選切幾片，再按「拼成長方形」看看！'
        )}
      </MascotSays>
      <style>{'@keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }'}</style>
    </Card>
  );
}

// ---------------- 圓周率 ----------------

function PiRuler() {
  const [d, setD] = useState(4);
  const unit = 42; // 每公分的像素
  const C = d * Math.PI;
  const scale = Math.min(1, 560 / (C * unit));
  const u = unit * scale;
  return (
    <Card title="圓周長是直徑的幾倍？" icon="📏">
      <p className="text-lg text-slate-600">把圓滾一圈，量量看圓周長裡可以放幾條直徑？</p>
      <label className="flex items-center gap-3 text-lg">
        直徑
        <input
          type="range"
          min={1}
          max={6}
          value={d}
          onChange={(e) => setD(Number(e.target.value))}
          className="w-48 accent-sky-600"
          aria-label="直徑"
        />
        <b>{d} 公分</b>
      </label>
      <svg viewBox="0 0 600 120" className="w-full" role="img" aria-label="圓周長和直徑的比較">
        <rect x={20} y={20} width={C * u} height={22} rx={4} fill="#fcd34d" />
        <text x={24 + C * u} y={36} fontSize="14" fill="#92400e">
          圓周長 ≈ {fmt(d * 3.14)} 公分
        </text>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={20 + i * d * u} y={56} width={d * u - 2} height={22} rx={4} fill="#38bdf8" />
            <text x={20 + (i + 0.5) * d * u} y={72} textAnchor="middle" fontSize="13" fill="white" fontWeight="bold">
              直徑 {i + 1}
            </text>
          </g>
        ))}
        <rect x={20 + 3 * d * u} y={56} width={0.14159 * d * u} height={22} rx={2} fill="#f43f5e" />
        <text x={24 + 3.15 * d * u} y={100} fontSize="13" fill="#be123c">
          還多一點點（約 0.14 條）
        </text>
      </svg>
      <MascotSays mood="happy" size={64}>
        不管圓多大，圓周長都是直徑的 <b>3.14…</b> 倍，這個數叫做<b>圓周率</b>。
        <br />
        圓周長 = 直徑 × 3.14
      </MascotSays>
    </Card>
  );
}

// ---------------- 扇形 ----------------

function SectorExplorer() {
  const [angle, setAngle] = useState(90);
  const [r, setR] = useState(10);
  const part = simplify(frac(angle, 360));
  const area = (r * r * 3.14 * angle) / 360;
  return (
    <Card title="扇形是圓的幾分之幾？" icon="🧀">
      <div className="grid items-center gap-6 md:grid-cols-2">
        <svg viewBox="0 0 220 220" className="mx-auto w-56" role="img" aria-label={`圓心角 ${angle} 度的扇形`}>
          <circle cx="110" cy="110" r="95" fill="#f1f5f9" stroke="#94a3b8" strokeDasharray="5 5" />
          {angle >= 360 ? (
            <circle cx="110" cy="110" r="95" fill="#fcd34d" stroke="#0f172a" strokeWidth="2.5" />
          ) : (
            <path d={sectorPath(110, 110, 95, 0, angle)} fill="#fcd34d" stroke="#0f172a" strokeWidth="2.5" />
          )}
          <text x="110" y="116" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#0f172a">
            {angle}°
          </text>
        </svg>
        <div className="space-y-4 text-lg">
          <label className="flex items-center gap-3">
            圓心角
            <input
              type="range"
              min={15}
              max={360}
              step={15}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-44 accent-amber-500"
              aria-label="圓心角"
            />
            <b>{angle}°</b>
          </label>
          <label className="flex items-center gap-3">
            半徑
            <input
              type="range"
              min={1}
              max={20}
              value={r}
              onChange={(e) => setR(Number(e.target.value))}
              className="w-44 accent-sky-600"
              aria-label="半徑"
            />
            <b>{r} 公分</b>
          </label>
          <div className="rounded-2xl bg-amber-50 p-4 leading-loose">
            扇形佔整個圓的 {angle}/360 = {part.d === 1 ? part.n : <F n={part.n} d={part.d} />}
            <br />
            面積 = {r} × {r} × 3.14 × {part.d === 1 ? part.n : <F n={part.n} d={part.d} />} = <b className="text-xl">{fmt(area)}</b>{' '}
            平方公分
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <WheelDemo />
      <PiRuler />
      <PizzaToRectangle />
      <SectorExplorer />
    </div>
  );
}
