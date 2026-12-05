import { useState, type ReactNode } from 'react';
import PrismDemo from './PrismDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { fmt } from '../../lib/math';
import { circleBase, Faces, Label, rectBase, solidFaces, triBase, viewBoxOf, type Face, type Pt } from './solid';

function Range({ label, value, min, max, onChange, unit = '公分' }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; unit?: string }) {
  return (
    <label className="flex flex-wrap items-center gap-3 text-lg">
      <span className="w-10 shrink-0">{label}</span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-40 accent-sky-600" aria-label={label} />
      <b>
        {value} {unit}
      </b>
    </label>
  );
}

// ---------------- 柱體體積 = 底面積 × 高 ----------------

type Shape = 'rect' | 'tri' | 'circle';

const SHAPES: Record<Shape, { name: string; base: Pt[]; area: number; areaText: string; colors: [string, string] }> = {
  rect: { name: '長方形', base: rectBase(4, 3), area: 12, areaText: '4 × 3 = 12', colors: ['#7dd3fc', '#38bdf8'] },
  tri: { name: '三角形', base: triBase(6, 4, 0.35), area: 12, areaText: '6 × 4 ÷ 2 = 12', colors: ['#fcd34d', '#f59e0b'] },
  circle: { name: '圓形', base: circleBase(2), area: 12.56, areaText: '2 × 2 × 3.14 = 12.56', colors: ['#c4b5fd', '#a78bfa'] },
};

const LAYER = 0.75; // 每層（1 公分）畫多厚
const S1 = 26;
const MAX_LAYERS = 8;

function StackBuilder() {
  const [shape, setShape] = useState<Shape>('rect');
  const [layers, setLayers] = useState(3);
  const sh = SHAPES[shape];
  const strokeSides = shape !== 'circle';

  const faces: Face[] = [];
  for (let i = 0; i < layers; i++) {
    const fill = sh.colors[i % 2];
    faces.push(...solidFaces(sh.base, i * LAYER, (i + 1) * LAYER, S1, { sideFill: () => fill, topFill: sh.colors[0], strokeSides, stroke: '#334155' }, `L${i}-`));
  }
  // 用最高 8 層的大小固定 viewBox，滑桿拉動時圖不會跳來跳去
  const frame = solidFaces(sh.base, 0, MAX_LAYERS * LAYER, S1, { sideFill: () => 'none', topFill: 'none' }).flatMap((f) => f.points);
  const volume = sh.area * layers;

  return (
    <Card title="柱體體積 = 底面積 × 高" icon="🥞">
      <p className="text-lg text-slate-600">把一樣大的底面，一層一層疊起來（每層高 1 公分），就變成柱體！</p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(SHAPES) as Shape[]).map((k) => (
          <Btn key={k} active={k === shape} onClick={() => setShape(k)}>
            {SHAPES[k].name}底面
          </Btn>
        ))}
      </div>
      <div className="grid items-center gap-4 md:grid-cols-2">
        <svg viewBox={viewBoxOf(frame, 16)} className="mx-auto w-full max-w-72" role="img" aria-label={`${sh.name}底面疊了 ${layers} 層的柱體`}>
          <Faces faces={faces} />
        </svg>
        <div className="space-y-4">
          <Range label="高" value={layers} min={1} max={MAX_LAYERS} onChange={setLayers} />
          <div className="rounded-2xl bg-amber-50 p-4 text-lg leading-loose">
            底面積 = {sh.areaText} 平方公分
            <br />
            疊了 {layers} 層 → 高 {layers} 公分
            <br />
            體積 = {fmt(sh.area)} × {layers} = <b className="text-xl">{fmt(volume)}</b> 立方公分
          </div>
        </div>
      </div>
      <MascotSays mood={layers >= 5 ? 'cheer' : 'think'} size={64}>
        不管底面是什麼形狀，每一層的體積都等於底面積，疊幾層就乘幾倍：
        <b className="text-rose-700"> 柱體體積 = 底面積 × 高</b>
      </MascotSays>
    </Card>
  );
}

// ---------------- 展開圖 ----------------

const S2 = 26;
const C = {
  front: '#7dd3fc',
  side: '#86efac',
  top: '#fcd34d',
};

function FaceRect({ x, y, w, h, fill, label }: { x: number; y: number; w: number; h: number; fill: string; label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke="#0f172a" strokeWidth="1.5" />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#0f172a">
        {label}
      </text>
    </g>
  );
}

/** 兩張圖疊在同一格，用透明度淡入淡出切換 */
function Crossfade({ showSecond, first, second }: { showSecond: boolean; first: ReactNode; second: ReactNode }) {
  return (
    <div className="grid place-items-center">
      <div className={`[grid-area:1/1] w-full transition-opacity duration-700 ${showSecond ? 'opacity-0' : 'opacity-100'}`} aria-hidden={showSecond}>
        {first}
      </div>
      <div className={`[grid-area:1/1] w-full transition-opacity duration-700 ${showSecond ? 'opacity-100' : 'opacity-0'}`} aria-hidden={!showSecond}>
        {second}
      </div>
    </div>
  );
}

function BoxNet() {
  const [l, setL] = useState(5);
  const [w, setW] = useState(2);
  const [h, setH] = useState(3);
  const [open, setOpen] = useState(false);

  const solid = solidFaces(rectBase(l, w), 0, h, S2, { sideFill: (i) => (i % 2 ? C.side : C.front), topFill: C.top });
  const u = S2;
  // 十字形展開圖：左、前、右、後一排；上、下接在「前」的上下
  const netW = (2 * w + 2 * l) * u;
  const netH = (2 * w + h) * u;
  const net = (
    <svg viewBox={`-10 -10 ${netW + 20} ${netH + 20}`} className="mx-auto w-full max-w-md" role="img" aria-label="長方體的展開圖">
      <FaceRect x={w * u} y={0} w={l * u} h={w * u} fill={C.top} label="上" />
      <FaceRect x={0} y={w * u} w={w * u} h={h * u} fill={C.side} label="左" />
      <FaceRect x={w * u} y={w * u} w={l * u} h={h * u} fill={C.front} label="前" />
      <FaceRect x={(w + l) * u} y={w * u} w={w * u} h={h * u} fill={C.side} label="右" />
      <FaceRect x={(2 * w + l) * u} y={w * u} w={l * u} h={h * u} fill={C.front} label="後" />
      <FaceRect x={w * u} y={(w + h) * u} w={l * u} h={w * u} fill={C.top} label="下" />
    </svg>
  );
  const box = (
    <svg viewBox={viewBoxOf(solid.flatMap((f) => f.points), 20)} className="mx-auto w-full max-w-64" role="img" aria-label={`長 ${l}、寬 ${w}、高 ${h} 公分的長方體`}>
      <Faces faces={solid} />
    </svg>
  );
  const total = 2 * (l * w + l * h + w * h);

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        <Range label="長" value={l} min={2} max={7} onChange={setL} />
        <Range label="寬" value={w} min={1} max={4} onChange={setW} />
        <Range label="高" value={h} min={1} max={5} onChange={setH} />
      </div>
      <Crossfade showSecond={open} first={box} second={net} />
      <Btn variant="primary" sound="step" onClick={() => setOpen((o) => !o)}>
        {open ? '📦 組合回去' : '✂️ 展開'}
      </Btn>
      <div className="grid gap-2 text-lg sm:grid-cols-3">
        <p className="rounded-xl p-3" style={{ background: C.top }}>
          上＝下：{l} × {w} = {l * w}
        </p>
        <p className="rounded-xl p-3" style={{ background: C.front }}>
          前＝後：{l} × {h} = {l * h}
        </p>
        <p className="rounded-xl p-3" style={{ background: C.side }}>
          左＝右：{w} × {h} = {w * h}
        </p>
      </div>
      <p className="rounded-2xl bg-amber-50 p-4 text-lg">
        相同顏色的面一樣大，各有 2 個。表面積 = ({l * w} + {l * h} + {w * h}) × 2 = <b className="text-xl">{total}</b> 平方公分
      </p>
    </div>
  );
}

function CylinderNet() {
  const [r, setR] = useState(2);
  const [h, setH] = useState(4);
  const [open, setOpen] = useState(false);

  const solid = solidFaces(circleBase(r), 0, h, S2, { sideFill: () => C.front, topFill: C.top, strokeSides: false });
  const outline = solidFaces(circleBase(r), 0, h, S2, { sideFill: () => 'none', topFill: 'none' }).filter((f) => f.key === 'top' || f.key === 'bottom');
  const u = S2;
  const len = 2 * Math.PI * r; // 圓周長（顯示用真實比例）
  const rectX = 0;
  const rectY = 2 * r * u;
  const cx = (len / 2) * u;
  const netW = len * u;
  const netH = (4 * r + h) * u;

  const cyl = (
    <svg viewBox={viewBoxOf(solid.flatMap((f) => f.points), 20)} className="mx-auto w-full max-w-56" role="img" aria-label={`底面半徑 ${r}、高 ${h} 公分的圓柱`}>
      <Faces faces={solid} />
      <Faces faces={outline} />
    </svg>
  );
  const net = (
    <svg viewBox={`-10 -10 ${netW + 20} ${netH + 20}`} className="mx-auto w-full max-w-md" role="img" aria-label="圓柱的展開圖：兩個圓形和一個長方形">
      <circle cx={cx} cy={r * u} r={r * u} fill={C.top} stroke="#0f172a" strokeWidth="1.5" />
      <rect x={rectX} y={rectY} width={len * u} height={h * u} fill={C.front} stroke="#0f172a" strokeWidth="1.5" />
      <circle cx={cx} cy={rectY + h * u + r * u} r={r * u} fill={C.top} stroke="#0f172a" strokeWidth="1.5" />
      <Label at={[cx, rectY + (h * u) / 2 - 4]}>長 = 圓周長</Label>
      <Label at={[cx, rectY + (h * u) / 2 + 16]} color="#0369a1">寬 = 高</Label>
    </svg>
  );

  const base = r * r * 3.14;
  const lateral = 2 * r * 3.14 * h;

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <Range label="半徑" value={r} min={1} max={3} onChange={setR} />
        <Range label="高" value={h} min={2} max={6} onChange={setH} />
      </div>
      <Crossfade showSecond={open} first={cyl} second={net} />
      <Btn variant="primary" sound="step" onClick={() => setOpen((o) => !o)}>
        {open ? '🥫 捲回去' : '✂️ 沿著高剪開、攤平'}
      </Btn>
      <div className="grid gap-2 text-lg sm:grid-cols-2">
        <p className="rounded-xl p-3" style={{ background: C.top }}>
          兩個底面：{r} × {r} × 3.14 × 2 = {fmt(2 * base)}
        </p>
        <p className="rounded-xl p-3" style={{ background: C.front }}>
          側面（長方形）：長 {2 * r} × 3.14 = {fmt(2 * r * 3.14)}，寬 {h}
          <br />
          {fmt(2 * r * 3.14)} × {h} = {fmt(lateral)}
        </p>
      </div>
      <p className="rounded-2xl bg-amber-50 p-4 text-lg">
        側面攤開是長方形：<b>長 = 底面的圓周長（直徑 × 3.14）</b>，寬 = 圓柱的高。
        <br />
        表面積 = {fmt(2 * base)} + {fmt(lateral)} = <b className="text-xl">{fmt(2 * base + lateral)}</b> 平方公分
      </p>
    </div>
  );
}

function NetExplorer() {
  const [kind, setKind] = useState<'box' | 'cyl'>('box');
  return (
    <Card title="展開圖：表面積是哪些面加起來？" icon="✂️">
      <div className="flex flex-wrap gap-2">
        <Btn active={kind === 'box'} onClick={() => setKind('box')}>
          📦 長方體
        </Btn>
        <Btn active={kind === 'cyl'} onClick={() => setKind('cyl')}>
          🥫 圓柱
        </Btn>
      </div>
      {kind === 'box' ? <BoxNet /> : <CylinderNet />}
      <MascotSays mood="happy" size={64}>
        表面積就是把柱體「包起來」要用的紙：<b>兩個底面 + 側面</b>。
      </MascotSays>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <PrismDemo />
      <StackBuilder />
      <NetExplorer />
    </div>
  );
}
