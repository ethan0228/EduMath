// 題目用的示意圖（不按實際比例）

const STROKE = '#0f172a';
const FILL = '#bae6fd';
const SHADE = '#fcd34d';

export function sectorPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const rad = (d: number) => ((d - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cy + r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cy + r * Math.sin(rad(endDeg));
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize="16" fontWeight="bold" fill="#be123c" stroke="white" strokeWidth="4" paintOrder="stroke">
      {children}
    </text>
  );
}

export function CircleFig({ kind, value }: { kind: 'r' | 'd'; value: number }) {
  return (
    <svg viewBox="0 0 220 200" className="w-52" role="img" aria-label={kind === 'r' ? `半徑 ${value} 公分的圓` : `直徑 ${value} 公分的圓`}>
      <circle cx="110" cy="100" r="80" fill={FILL} stroke={STROKE} strokeWidth="2.5" />
      <circle cx="110" cy="100" r="3" fill={STROKE} />
      {kind === 'r' ? (
        <>
          <line x1="110" y1="100" x2="190" y2="100" stroke="#be123c" strokeWidth="3" />
          <Label x={150} y={92}>{`${value} cm`}</Label>
        </>
      ) : (
        <>
          <line x1="30" y1="100" x2="190" y2="100" stroke="#be123c" strokeWidth="3" />
          <Label x={110} y={92}>{`${value} cm`}</Label>
        </>
      )}
    </svg>
  );
}

export function SectorFig({ r, angle }: { r: number; angle: number }) {
  return (
    <svg viewBox="0 0 220 210" className="w-52" role="img" aria-label={`半徑 ${r} 公分、圓心角 ${angle} 度的扇形`}>
      <circle cx="110" cy="105" r="85" fill="none" stroke="#cbd5e1" strokeDasharray="5 5" />
      <path d={sectorPath(110, 105, 85, 0, angle)} fill={SHADE} stroke={STROKE} strokeWidth="2.5" />
      <Label x={110 + 22} y={95}>{`${angle}°`}</Label>
      <Label x={96} y={60}>{`${r} cm`}</Label>
    </svg>
  );
}

export function SemicircleFig({ d }: { d: number }) {
  return (
    <svg viewBox="0 0 220 130" className="w-56" role="img" aria-label={`直徑 ${d} 公分的半圓`}>
      <path d="M 20 110 A 90 90 0 0 1 200 110 Z" fill={FILL} stroke={STROKE} strokeWidth="2.5" />
      <Label x={110} y={102}>{`${d} cm`}</Label>
    </svg>
  );
}

export function SquareCircleFig({ s }: { s: number }) {
  return (
    <svg viewBox="0 0 220 220" className="w-52" role="img" aria-label={`邊長 ${s} 公分的正方形，裡面有最大的圓，著色部分是正方形扣掉圓`}>
      <rect x="20" y="20" width="180" height="180" fill={SHADE} stroke={STROKE} strokeWidth="2.5" />
      <circle cx="110" cy="110" r="90" fill="white" stroke={STROKE} strokeWidth="2.5" />
      <Label x={110} y={16}>{`${s} cm`}</Label>
    </svg>
  );
}

export function RingFig({ R, r }: { R: number; r: number }) {
  const inner = (r / R) * 90;
  return (
    <svg viewBox="0 0 220 220" className="w-52" role="img" aria-label={`大圓半徑 ${R} 公分、小圓半徑 ${r} 公分，兩圓之間塗色`}>
      <circle cx="110" cy="110" r="90" fill={SHADE} stroke={STROKE} strokeWidth="2.5" />
      <circle cx="110" cy="110" r={inner} fill="white" stroke={STROKE} strokeWidth="2.5" />
      <line x1="110" y1="110" x2={110 + 90 * Math.cos(-0.6)} y2={110 + 90 * Math.sin(-0.6)} stroke="#be123c" strokeWidth="3" />
      <line x1="110" y1="110" x2={110 + inner * Math.cos(2.4)} y2={110 + inner * Math.sin(2.4)} stroke="#0369a1" strokeWidth="3" />
      <Label x={110 + 60 * Math.cos(-0.6)} y={110 + 60 * Math.sin(-0.6) - 6}>{`${R} cm`}</Label>
      <text x={110 + inner * 0.5 * Math.cos(2.4)} y={110 + inner * 0.5 * Math.sin(2.4) + 22} textAnchor="middle" fontSize="16" fontWeight="bold" fill="#0369a1" stroke="white" strokeWidth="4" paintOrder="stroke">
        {`${r} cm`}
      </text>
    </svg>
  );
}
