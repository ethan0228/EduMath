// 題目用的示意圖（不按實際比例）
import { circleBase, Faces, Label, project, rectBase, solidFaces, triBase, viewBoxOf, type Pt } from './solid';

const S = 34;
const BLUE = '#bae6fd';
const BLUE_TOP = '#e0f2fe';
const AMBER = '#fde68a';
const AMBER_TOP = '#fef3c7';

const add = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
/** 把真實尺寸換成好看的顯示尺寸（避免太扁或太長） */
const disp = (v: number, max: number, lo = 1.4, span = 2.8) => lo + (span * v) / max;

export function BoxFig({ l, w, h, unit = 'cm' }: { l: number; w: number; h: number; unit?: string }) {
  const m = Math.max(l, w, h);
  const L = disp(l, m);
  const W = disp(w, m, 1, 1.8);
  const H = disp(h, m);
  const faces = solidFaces(rectBase(L, W), 0, H, S, { sideFill: (i) => (i % 2 ? AMBER : BLUE), topFill: BLUE_TOP });
  const lbl: [Pt, string, 'start' | 'middle' | 'end'][] = [
    [add(project(L / 2, 0, 0, S), 0, 20), `${l} ${unit}`, 'middle'],
    [add(project(L, 0, W / 2, S), 8, 12), `${w} ${unit}`, 'start'],
    [add(project(0, H / 2, 0, S), -8, 5), `${h} ${unit}`, 'end'],
  ];
  return (
    <svg viewBox={viewBoxOf([...faces.flatMap((f) => f.points), ...lbl.map((x) => x[0])], 40)} className="w-full max-w-64" role="img" aria-label={`長 ${l}、寬 ${w}、高 ${h} ${unit}的長方體`}>
      <Faces faces={faces} />
      {lbl.map(([p, t, a]) => (
        <Label key={t + a} at={p} anchor={a}>
          {t}
        </Label>
      ))}
    </svg>
  );
}

export function TriPrismFig({ b, th, height }: { b: number; th: number; height: number }) {
  const m = Math.max(b, th, height);
  const B = disp(b, m);
  const T = disp(th, m, 1, 1.8);
  const H = disp(height, m);
  const faces = solidFaces(triBase(B, T, 0.4), 0, H, S, { sideFill: () => AMBER, topFill: AMBER_TOP });
  const apex = project(0.4 * B, H, T, S);
  const foot = project(0.4 * B, H, 0, S);
  const lbl: [Pt, string, 'start' | 'middle' | 'end', string][] = [
    [add(project(B / 2, 0, 0, S), 0, 20), `底 ${b} cm`, 'middle', '#be123c'],
    [add([(apex[0] + foot[0]) / 2, (apex[1] + foot[1]) / 2], 6, 0), `高 ${th} cm`, 'start', '#0369a1'],
    [add(project(B, H / 2, 0, S), 8, 5), `柱高 ${height} cm`, 'start', '#be123c'],
  ];
  return (
    <svg viewBox={viewBoxOf([...faces.flatMap((f) => f.points), ...lbl.map((x) => x[0]), add(lbl[2][0], 80, 0)], 30)} className="w-full max-w-72" role="img" aria-label={`底面是三角形的三角柱：三角形底 ${b} 公分、高 ${th} 公分，柱高 ${height} 公分`}>
      <Faces faces={faces} />
      <line x1={apex[0]} y1={apex[1]} x2={foot[0]} y2={foot[1]} stroke="#0369a1" strokeWidth="2.5" strokeDasharray="5 4" />
      {lbl.map(([p, t, a, c]) => (
        <Label key={t} at={p} anchor={a} color={c}>
          {t}
        </Label>
      ))}
    </svg>
  );
}

export function CylinderFig({ kind, value, h }: { kind: 'r' | 'd'; value: number; h: number }) {
  const R = 1.6;
  const H = disp(h, Math.max(h, kind === 'r' ? value * 2 : value), 1.4, 2.6);
  const faces = solidFaces(circleBase(R), 0, H, S, { sideFill: () => BLUE, topFill: BLUE_TOP, strokeSides: false });
  const outline = solidFaces(circleBase(R), 0, H, S, { sideFill: () => 'none', topFill: 'none' }).filter((f) => f.key === 'top' || f.key === 'bottom');
  const c = project(R, H, R, S);
  const e = project(2 * R, H, R, S);
  const w0 = project(0, H, R, S);
  const left = [project(0, 0, R, S), project(0, H, R, S)];
  const right = [project(2 * R, 0, R, S), project(2 * R, H, R, S)];
  const hLabel = add(project(2 * R, H / 2, R, S), 8, 5);
  return (
    <svg viewBox={viewBoxOf([...faces.flatMap((f) => f.points), hLabel, add(hLabel, 60, 0)], 30)} className="w-full max-w-60" role="img" aria-label={`${kind === 'r' ? '底面半徑' : '底面直徑'} ${value} 公分、高 ${h} 公分的圓柱`}>
      <Faces faces={faces} />
      <Faces faces={outline} />
      <line x1={left[0][0]} y1={left[0][1]} x2={left[1][0]} y2={left[1][1]} stroke="#0f172a" strokeWidth="1.5" />
      <line x1={right[0][0]} y1={right[0][1]} x2={right[1][0]} y2={right[1][1]} stroke="#0f172a" strokeWidth="1.5" />
      {kind === 'r' ? (
        <line x1={c[0]} y1={c[1]} x2={e[0]} y2={e[1]} stroke="#be123c" strokeWidth="3" />
      ) : (
        <line x1={w0[0]} y1={w0[1]} x2={e[0]} y2={e[1]} stroke="#be123c" strokeWidth="3" />
      )}
      <circle cx={c[0]} cy={c[1]} r="2.5" fill="#0f172a" />
      <Label at={add(kind === 'r' ? [(c[0] + e[0]) / 2, c[1]] : c, 0, -8)}>{`${value} cm`}</Label>
      <Label at={hLabel} anchor="start">{`${h} cm`}</Label>
    </svg>
  );
}

/** 排水法：長方體水箱，放入石頭後水面上升 */
export function TankFig({ l, w, rise }: { l: number; w: number; rise: string }) {
  const L = 4.2;
  const W = 2;
  const H = 3;
  const before = 1.3;
  const after = 2;
  const water = solidFaces(rectBase(L, W), 0, after, S, { sideFill: () => '#7dd3fc', topFill: '#bae6fd' });
  const tank = solidFaces(rectBase(L, W), 0, H, S, { sideFill: () => 'none', topFill: 'none', stroke: '#334155' });
  const rock = project(L * 0.55, 0.35, W * 0.4, S);
  const b0 = project(0, before, 0, S);
  const b1 = project(L, before, 0, S);
  const a1 = project(L, after, 0, S);
  const riseLabel = add([(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2], 10, 5);
  const lLabel = add(project(L / 2, 0, 0, S), 0, 20);
  const wLabel = add(project(L, 0, W / 2, S), 8, 12);
  return (
    <svg viewBox={viewBoxOf([...tank.flatMap((f) => f.points), riseLabel, add(riseLabel, 110, 0), lLabel, wLabel], 30)} className="w-full max-w-80" role="img" aria-label={`長 ${l}、寬 ${w} 公分的水箱，放入石頭後水面上升 ${rise} 公分`}>
      <g opacity={0.75}>
        <Faces faces={water} />
      </g>
      <ellipse cx={rock[0]} cy={rock[1]} rx={26} ry={14} fill="#78716c" stroke="#44403c" strokeWidth="1.5" />
      <Faces faces={tank} />
      <line x1={b0[0]} y1={b0[1]} x2={b1[0]} y2={b1[1]} stroke="#0369a1" strokeWidth="2" strokeDasharray="6 4" />
      <line x1={b1[0] + 4} y1={b1[1]} x2={a1[0] + 4} y2={a1[1]} stroke="#be123c" strokeWidth="3" />
      <Label at={riseLabel} anchor="start">{`上升 ${rise} cm`}</Label>
      <Label at={lLabel}>{`${l} cm`}</Label>
      <Label at={wLabel} anchor="start">{`${w} cm`}</Label>
    </svg>
  );
}
