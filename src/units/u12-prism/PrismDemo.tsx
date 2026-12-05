// 動畫示範：三角形底面一層一層疊高變成三角柱；再把圓柱的包裝紙攤平成長方形
import type { CSSProperties } from 'react';
import Demo, { ease, moveTo, type DemoStep } from '../../components/Demo';

// 斜投影：X 往右、D 往右上（深度）、Z 往上
const O = [90, 300];
const P = (X: number, D: number, Z: number) => `${O[0] + 40 * X + 26 * D},${O[1] - 18 * D - 32 * Z}`;
const LAYER = 32; // 1 公分高
const HEIGHT = 4;
const layersAt = [0, 1, 2, 4, 4, 4, 4];

// 圓柱：半徑 2 公分、高 4 公分，每公分 20 px
const CYL_X = 520;
const CYL_TOP = 220;
const CYL_R = 40;
const CYL_H = 80;
const CIRC = 2 * 2 * 3.14; // 12.56 公分
const UNROLL_W = CIRC * 20;

const steps: DemoStep[] = [
  { say: <>底面是一個三角形，兩邊 4 公分、3 公分，面積 = 4 × 3 ÷ 2 = <b>6 平方公分</b>。</>, ms: 4000 },
  { say: <>把底面往上疊 <b>1 公分</b>：體積是 <b>6 立方公分</b>。</>, sound: { cue: 'step', delay: 800 }, ms: 3200 },
  { say: <>再疊 1 層：2 層 → 6 × 2 = <b>12 立方公分</b>。</>, ms: 3000 },
  { say: <>一直疊到 4 層，高 4 公分 → 6 × 4 = <b>24 立方公分</b>。</>, ms: 3600 },
  { say: <>所以<b>柱體的體積 = 底面積 × 高</b>。底面疊了幾層，就有幾個底面積。</>, ms: 4000 },
  { say: <>圓柱也是柱體。它的側面就像包著一張<b>包裝紙</b>。</>, ms: 3200 },
  {
    say: (
      <>
        把包裝紙攤平，變成<b>長方形</b>！長就是圓周長 4 × 3.14 = 12.56 公分，寬是高 4 公分。側面積 = 12.56 × 4 = <b>50.24 平方公分</b>。
      </>
    ),
  },
];

function Slab() {
  return (
    <g stroke="#7c2d12" strokeWidth="2" strokeLinejoin="round">
      <polygon points={`${P(0, 0, 0)} ${P(4, 0, 0)} ${P(4, 0, 1)} ${P(0, 0, 1)}`} fill="#fb923c" />
      <polygon points={`${P(4, 0, 0)} ${P(0, 3, 0)} ${P(0, 3, 1)} ${P(4, 0, 1)}`} fill="#ea580c" />
      <polygon points={`${P(0, 0, 1)} ${P(4, 0, 1)} ${P(0, 3, 1)}`} fill="#fed7aa" />
    </g>
  );
}

function unrollStyle(x: number, y: number, sx: number): CSSProperties {
  return {
    transform: `translate(${x}px, ${y}px) scale(${sx}, 1)`,
    transformBox: 'view-box',
    transformOrigin: '0 0',
    transition: 'transform 1200ms ease-in-out, opacity 600ms ease',
  };
}

export default function PrismDemo() {
  return (
    <Demo title="疊出柱體，再攤開圓柱的側面" steps={steps}>
      {(step) => {
        const layers = layersAt[step];
        const showCyl = step >= 5;
        const unrolled = step >= 6;
        return (
          <svg viewBox="0 0 900 360" className="block h-auto w-full" role="img" aria-label="三角形底面疊成三角柱，以及圓柱側面攤平的動畫">
            {/* 地面上的底面 */}
            <polygon points={`${P(0, 0, 0)} ${P(4, 0, 0)} ${P(0, 3, 0)}`} fill="#fde68a" stroke="#b45309" strokeWidth="3" strokeDasharray="6 4" />
            <text x={O[0] + 80} y={O[1] + 26} textAnchor="middle" fontSize="18" fontWeight="700" fill="#334155">
              4 公分
            </text>
            <text x={O[0] + 6} y={O[1] - 36} textAnchor="end" fontSize="18" fontWeight="700" fill="#334155" opacity={layers === 0 ? 1 : 0} style={ease(400)}>
              3 公分
            </text>

            {/* 一層一層疊上去 */}
            {Array.from({ length: HEIGHT }, (_, k) => {
              const on = k < layers;
              return (
                <g key={k} style={moveTo(0, on ? -LAYER * k : -LAYER * k - 120, { opacity: on ? 1 : 0, ms: 800, delay: step === 3 ? (k - 2) * 450 : 0 })}>
                  <Slab />
                  <text x={O[0] + 80} y={O[1] - 10} textAnchor="middle" fontSize="15" fontWeight="800" fill="#7c2d12">
                    第 {k + 1} 層
                  </text>
                </g>
              );
            })}

            {/* 高度尺 */}
            <g opacity={layers > 0 ? 1 : 0} style={ease(500)}>
              <path d={`M${O[0] - 30} ${O[1]} V${O[1] - LAYER * layers}`} stroke="#0369a1" strokeWidth="4" style={ease(800)} />
              {Array.from({ length: layers }, (_, k) => (
                <text key={k} x={O[0] - 38} y={O[1] - LAYER * (k + 1) + 6} textAnchor="end" fontSize="15" fill="#0369a1">
                  {k + 1}
                </text>
              ))}
            </g>
            <text x="200" y="40" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
              {layers === 0 ? '底面積 6 平方公分' : `6 × ${layers} = ${6 * layers} 立方公分`}
            </text>

            {/* 圓柱 */}
            <g opacity={showCyl ? 1 : 0} style={ease(700)}>
              <path
                d={`M${CYL_X} ${CYL_TOP} V${CYL_TOP + CYL_H} A${CYL_R} 12 0 0 0 ${CYL_X + 2 * CYL_R} ${CYL_TOP + CYL_H} V${CYL_TOP}`}
                fill={unrolled ? '#f8fafc' : '#38bdf8'}
                stroke="#075985"
                strokeWidth="3"
                style={ease(800)}
              />
              <ellipse cx={CYL_X + CYL_R} cy={CYL_TOP} rx={CYL_R} ry="12" fill="#bae6fd" stroke="#075985" strokeWidth="3" />
              <path d={`M${CYL_X + CYL_R} ${CYL_TOP} h${CYL_R}`} stroke="#075985" strokeWidth="2" />
              <text x={CYL_X + CYL_R} y={CYL_TOP - 22} textAnchor="middle" fontSize="16" fill="#075985">
                半徑 2 公分
              </text>
              <text x={CYL_X + CYL_R} y={CYL_TOP + CYL_H + 40} textAnchor="middle" fontSize="16" fill="#075985">
                高 4 公分
              </text>
            </g>

            {/* 包裝紙：攤開成長方形 */}
            <g
              style={unrollStyle(unrolled ? 640 : CYL_X, CYL_TOP, unrolled ? UNROLL_W / (2 * CYL_R) : 1)}
              opacity={showCyl ? 1 : 0}
            >
              <rect width={2 * CYL_R} height={CYL_H} fill="#38bdf8" stroke="#075985" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              {[0.25, 0.5, 0.75].map((t) => (
                <path key={t} d={`M${t * 2 * CYL_R} 0 v${CYL_H}`} stroke="#e0f2fe" strokeWidth="2" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
              ))}
            </g>
            {unrolled && (
              <g>
                <path d={`M640 ${CYL_TOP + CYL_H + 14} h${UNROLL_W}`} stroke="#0f172a" strokeWidth="2" />
                <text x={640 + UNROLL_W / 2} y={CYL_TOP + CYL_H + 38} textAnchor="middle" fontSize="17" fontWeight="800" fill="#0f172a">
                  圓周長 12.56 公分
                </text>
                <text x={640 + UNROLL_W / 2} y={CYL_TOP - 16} textAnchor="middle" fontSize="18" fontWeight="900" fill="#0369a1">
                  側面積 = 12.56 × 4 = 50.24
                </text>
              </g>
            )}
          </svg>
        );
      }}
    </Demo>
  );
}
