// 用 SVG 斜投影畫柱體（不需要 3D 函式庫）
// 底面在「地板」上，座標 (x, z)：x 往右、z 往後（畫面上往右上）；y 往上。

import type { ReactNode } from 'react';

export type Pt = [number, number]; // 底面上的點 (x, z)

const KX = 0.55; // 往後一單位，畫面往右多少
const KY = 0.4; // 往後一單位，畫面往上多少

export function project(x: number, y: number, z: number, s: number): Pt {
  return [(x + z * KX) * s, -(y + z * KY) * s];
}

export interface Face {
  points: Pt[]; // 已投影的螢幕座標
  fill: string;
  stroke?: string;
  key: string;
}

export interface SolidStyle {
  /** 第 i 條邊（base[i] → base[i+1]）形成的側面顏色 */
  sideFill: (edge: number) => string;
  topFill: string;
  /** 側面要不要描邊（圓柱用很多邊近似，不描邊比較好看） */
  strokeSides?: boolean;
  stroke?: string;
}

/** 把一個柱體（或一層）切成要畫的面，已經依前後順序排好 */
export function solidFaces(base: Pt[], y0: number, y1: number, s: number, style: SolidStyle, keyPrefix = ''): Face[] {
  const stroke = style.stroke ?? '#0f172a';
  const P = (p: Pt, y: number) => project(p[0], y, p[1], s);
  const n = base.length;
  const sides = base.map((p, i) => {
    const q = base[(i + 1) % n];
    return {
      depth: (p[1] + q[1]) / 2,
      face: {
        key: `${keyPrefix}s${i}`,
        points: [P(p, y0), P(q, y0), P(q, y1), P(p, y1)],
        fill: style.sideFill(i),
        stroke: style.strokeSides === false ? undefined : stroke,
      } as Face,
    };
  });
  // 遠的先畫（z 大的在後面）
  sides.sort((a, b) => b.depth - a.depth);
  return [
    { key: `${keyPrefix}bottom`, points: base.map((p) => P(p, y0)), fill: style.topFill, stroke },
    ...sides.map((x) => x.face),
    { key: `${keyPrefix}top`, points: base.map((p) => P(p, y1)), fill: style.topFill, stroke },
  ];
}

export function circleBase(r: number, cx = r, cz = r, n = 40): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return [cx + r * Math.cos(t), cz + r * Math.sin(t)] as Pt;
  });
}

export function rectBase(l: number, w: number): Pt[] {
  return [
    [0, 0],
    [l, 0],
    [l, w],
    [0, w],
  ];
}

export function triBase(b: number, h: number, apex = 0.4): Pt[] {
  return [
    [0, 0],
    [b, 0],
    [b * apex, h],
  ];
}

export function pathOf(points: Pt[]): string {
  return points.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ') + ' Z';
}

/** 依所有點計算 viewBox，四邊留白 pad */
export function viewBoxOf(points: Pt[], pad = 24): string {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  return `${minX.toFixed(1)} ${minY.toFixed(1)} ${(Math.max(...xs) - minX + pad).toFixed(1)} ${(Math.max(...ys) - minY + pad).toFixed(1)}`;
}

export function Faces({ faces, opacity = 1 }: { faces: Face[]; opacity?: number }) {
  return (
    <g opacity={opacity}>
      {faces.map((f) => (
        <path key={f.key} d={pathOf(f.points)} fill={f.fill} stroke={f.stroke ?? 'none'} strokeWidth={1.5} strokeLinejoin="round" />
      ))}
    </g>
  );
}

/** 有白色外框的紅色標籤，跟 u05-circle 的圖一致 */
export function Label({ at, children, anchor = 'middle', color = '#be123c' }: { at: Pt; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; color?: string }) {
  return (
    <text x={at[0]} y={at[1]} textAnchor={anchor} fontSize="15" fontWeight="bold" fill={color} stroke="white" strokeWidth="4" paintOrder="stroke">
      {children}
    </text>
  );
}
