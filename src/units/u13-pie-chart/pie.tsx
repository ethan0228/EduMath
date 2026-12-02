// 圓形圖共用元件：百等分格線、從 12 點鐘方向順時針畫

/** 色盲友善配色（Okabe–Ito），每一項同時有文字標籤，不只靠顏色辨認 */
export const PIE_COLORS = ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#CC79A7', '#0072B2', '#D55E00'];

export interface Slice {
  label: string;
  pct: number; // 0–100 的整數
  color?: string;
}

const toXY = (cx: number, cy: number, r: number, pct: number) => {
  const a = (pct / 100) * 2 * Math.PI - Math.PI / 2;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};

/** 扇形路徑：從百分比 start 畫到 end（0 = 12 點鐘方向，順時針） */
export function slicePath(cx: number, cy: number, r: number, start: number, end: number): string {
  if (end - start >= 100) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
  }
  const p1 = toXY(cx, cy, r, start);
  const p2 = toXY(cx, cy, r, end);
  const large = end - start > 50 ? 1 : 0;
  return `M ${cx} ${cy} L ${p1.x} ${p1.y} A ${r} ${r} 0 ${large} 1 ${p2.x} ${p2.y} Z`;
}

/** 百等分格線：每 1% 一條短線、每 5% 中線、每 10% 長線 */
export function Ticks({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g aria-hidden>
      {Array.from({ length: 100 }, (_, i) => {
        const len = i % 10 === 0 ? 10 : i % 5 === 0 ? 7 : 4;
        const a = toXY(cx, cy, r, i);
        const b = toXY(cx, cy, r + len, i);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#475569" strokeWidth={i % 10 === 0 ? 1.6 : 0.8} />;
      })}
    </g>
  );
}

export interface PieProps {
  slices: Slice[];
  /** 扇形上要不要寫百分率；'hide' 時只寫名稱 */
  showPct?: boolean | 'hide';
  /** 把某一項的百分率改成「?」 */
  unknownIndex?: number;
  ticks?: boolean;
  size?: number;
  title?: string;
  /** 沒有分配到的部分（學生還沒畫完）用灰色 */
  remainderGrey?: boolean;
  className?: string;
}

export function PieChart({ slices, showPct = true, unknownIndex, ticks = true, size = 260, title, remainderGrey, className = '' }: PieProps) {
  const cx = 130;
  const cy = 130;
  const r = 100;
  let acc = 0;
  const parts = slices.map((s, i) => {
    const start = acc;
    acc += s.pct;
    return { ...s, start, end: acc, color: s.color ?? PIE_COLORS[i % PIE_COLORS.length], i };
  });
  const label = (p: (typeof parts)[number]) => {
    if (p.i === unknownIndex) return `${p.label} ?%`;
    if (showPct === true) return `${p.label} ${p.pct}%`;
    return p.label;
  };
  const describe = (p: (typeof parts)[number]) => {
    if (p.i === unknownIndex) return `${p.label}，百分率未知`;
    if (showPct === true) return `${p.label} ${p.pct}%`;
    return `${p.label}，從百分之 ${p.start} 的位置畫到百分之 ${p.end} 的位置`;
  };
  return (
    <svg
      viewBox="0 0 260 260"
      width={size}
      className={`h-auto max-w-full ${className}`}
      role="img"
      aria-label={title ?? `圓形圖：${parts.map(describe).join('；')}`}
    >
      <circle cx={cx} cy={cy} r={r} fill={remainderGrey ? '#e2e8f0' : '#f8fafc'} stroke="#94a3b8" />
      {parts.map(
        (p) =>
          p.pct > 0 && <path key={p.i} d={slicePath(cx, cy, r, p.start, Math.min(p.end, 100))} fill={p.color} stroke="white" strokeWidth="2" />,
      )}
      {ticks && <Ticks cx={cx} cy={cy} r={r} />}
      {parts.map((p) => {
        if (p.pct <= 0) return null;
        const mid = (p.start + Math.min(p.end, 100)) / 2;
        const rr = p.pct >= 12 ? r * 0.58 : r * 0.72;
        const { x, y } = toXY(cx, cy, rr, mid);
        return (
          <text
            key={`t${p.i}`}
            x={x}
            y={y + 5}
            textAnchor="middle"
            fontSize={p.pct >= 10 ? 14 : 11}
            fontWeight="bold"
            fill="#0f172a"
            stroke="white"
            strokeWidth="3.5"
            paintOrder="stroke"
          >
            {label(p)}
          </text>
        );
      })}
      <text x={cx} y={14} textAnchor="middle" fontSize="10" fill="#64748b">
        0%
      </text>
    </svg>
  );
}

/** 依人數算百分率（四捨五入到整數，並用最大餘數法讓總和剛好 100） */
export function toPercents(counts: number[]): { pcts: number[]; exact: boolean } {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total === 0) return { pcts: counts.map(() => 0), exact: true };
  const raw = counts.map((c) => (c * 100) / total);
  const floors = raw.map(Math.floor);
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => ({ i, rem: x - Math.floor(x) })).sort((a, b) => b.rem - a.rem);
  const pcts = [...floors];
  for (const { i } of order) {
    if (left <= 0) break;
    pcts[i] += 1;
    left -= 1;
  }
  return { pcts, exact: raw.every((x) => Number.isInteger(x)) };
}
