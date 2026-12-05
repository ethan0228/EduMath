// 動畫示範：輪子滾一圈，量量看圓周長裡可以放幾條直徑
import type { CSSProperties } from 'react';
import Demo, { moveTo, type DemoStep } from '../../components/Demo';

const D = 120; // 直徑（像素）
const C = Math.round(D * Math.PI); // 圓周長 ≈ 377
const START = 80; // 起點 x
const ROAD = 270; // 路面 y
const CY = ROAD - D / 2;

const steps: DemoStep[] = [
  {
    say: (
      <>
        這是一個輪子，藍色棒子就是它的<b>直徑</b>。紅點貼在地上，當作起點。
      </>
    ),
    ms: 3200,
  },
  {
    say: (
      <>
        讓輪子往前滾<b>一整圈</b>，紅點又回到地面。黃色的路，就是<b>圓周長</b>！
      </>
    ),
    ms: 3800,
  },
  { say: <>拿一條和直徑一樣長的棒子，放到黃色的路上……1 條！</>, sound: { cue: 'step', delay: 900 }, ms: 2600 },
  { say: <>2 條、3 條……放了 3 條還沒到底！</>, ms: 3000 },
  {
    say: (
      <>
        最後還多出<b>一小段</b>，大約是 0.14 條直徑。
      </>
    ),
    ms: 3200,
  },
  {
    say: (
      <>
        不管輪子多大，圓周長都是直徑的 <b>3.14 倍</b>左右：<b>圓周長 = 直徑 × 3.14</b>
      </>
    ),
  },
];

function Wheel() {
  return (
    <g>
      <circle r={D / 2} fill="#334155" />
      <circle r={D / 2 - 12} fill="#e2e8f0" />
      {[0, 60, 120].map((a) => (
        <path key={a} d={`M${-(D / 2 - 12)} 0 H${D / 2 - 12}`} stroke="#94a3b8" strokeWidth="5" transform={`rotate(${a})`} />
      ))}
      {/* 直徑 */}
      <rect x={-D / 2} y={-6} width={D} height={12} rx={3} fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
      <circle r="9" fill="#475569" />
      {/* 起點紅點（在輪子正下方） */}
      <circle cy={D / 2 - 4} r="9" fill="#ef4444" stroke="#fff" strokeWidth="3" />
    </g>
  );
}

export default function WheelDemo() {
  return (
    <Demo title="輪子滾一圈：圓周長是直徑的幾倍？" steps={steps}>
      {(step) => {
        const rolled = step >= 1;
        const track: CSSProperties = {
          transform: `translate(${START}px, ${ROAD}px) scaleX(${rolled ? 1 : 0})`,
          transformBox: 'view-box',
          transformOrigin: '0 0',
          transition: 'transform 2500ms ease-in-out',
        };
        return (
          <svg viewBox="0 0 760 340" className="block h-auto w-full" role="img" aria-label="輪子滾一圈，用直徑去量圓周長的動畫">
            {/* 地面 */}
            <rect x="0" y={ROAD} width="760" height="70" fill="#d6d3d1" />
            <path d={`M0 ${ROAD} H760`} stroke="#78716c" strokeWidth="3" />
            <circle cx={START} cy={ROAD} r="7" fill="#ef4444" />
            <text x={START} y={ROAD + 60} textAnchor="middle" fontSize="18" fill="#57534e">
              起點
            </text>

            {/* 滾過的路＝圓周長 */}
            <rect width={C} height={14} fill="#fcd34d" style={track} />
            <g style={{ opacity: rolled ? 1 : 0, transition: `opacity 600ms ease ${rolled ? 2200 : 0}ms` }}>
              <circle cx={START + C} cy={ROAD} r="7" fill="#ef4444" />
              <path d={`M${START} ${ROAD + 30} H${START + C}`} stroke="#b45309" strokeWidth="2" />
              <path d={`M${START} ${ROAD + 22} v16 M${START + C} ${ROAD + 22} v16`} stroke="#b45309" strokeWidth="2" />
              <text x={START + C / 2 - 40} y={ROAD + 58} textAnchor="middle" fontSize="20" fontWeight="800" fill="#92400e">
                圓周長
              </text>
            </g>

            {/* 輪子：一邊往前、一邊轉一圈 */}
            <g style={moveTo(START + (rolled ? C : 0), CY, { rotate: rolled ? 360 : 0, ms: 2500 })}>
              <Wheel />
            </g>

            {/* 3 條和直徑一樣長的棒子，從輪子那邊搬到路上 */}
            {[0, 1, 2].map((i) => {
              const placed = step >= (i === 0 ? 2 : 3);
              const x = placed ? START + i * D : START + C - D / 2;
              const y = placed ? ROAD - 3 : CY - 10;
              return (
                <g key={i} style={moveTo(x, y, { ms: 900, delay: i === 2 ? 500 : 0, opacity: placed ? 1 : 0 })}>
                  <rect width={D - 2} height={20} rx={4} fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
                  <text x={D / 2} y={15} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">
                    直徑 {i + 1}
                  </text>
                </g>
              );
            })}

            {/* 多出的一小段 */}
            <g style={{ opacity: step >= 4 ? 1 : 0, transition: 'opacity 600ms ease' }}>
              <rect x={START + 3 * D} y={ROAD - 3} width={C - 3 * D} height={20} fill="#f43f5e" />
              <text x={START + 3 * D + 8} y={ROAD + 58} fontSize="18" fontWeight="800" fill="#be123c">
                ↑ 還多一點點（約 0.14 條）
              </text>
            </g>

            {step >= 5 && (
              <text x="380" y="50" textAnchor="middle" fontSize="28" fontWeight="900" fill="#0f172a">
                圓周長 ≈ 直徑 × 3.14
              </text>
            )}
          </svg>
        );
      }}
    </Demo>
  );
}
