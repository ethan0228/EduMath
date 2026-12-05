// 動畫示範：把真實的操場縮小畫到地圖上，再用比例尺算回真實長度
import type { CSSProperties } from 'react';
import Demo, { moveTo, type DemoStep } from '../../components/Demo';

const PARK_W = 600;
const PARK_H = 240;
const MAP_SCALE = 0.35; // 縮小後的大小
const MAP_X = 500;
const MAP_Y = 110;
const CM = (PARK_W * MAP_SCALE) / 5; // 地圖上 1 公分 = 42 像素

const steps: DemoStep[] = [
  {
    say: (
      <>
        這是學校的操場，從左邊走到右邊，<b>實際長 100 公尺</b>。這麼大，地圖紙放不下！
      </>
    ),
    ms: 3600,
  },
  {
    say: (
      <>
        把操場<b>每一段都縮小成一樣的倍數</b>，畫到地圖上。形狀不變，只是變小了。
      </>
    ),
    ms: 3400,
  },
  {
    say: (
      <>
        拿尺量地圖上的操場：<b>5 公分</b>。
      </>
    ),
    ms: 3000,
  },
  {
    say: (
      <>
        地圖上寫著比例尺 <b>1 : 2000</b>：地圖上 1 公分，代表實際 2000 公分，也就是 <b>20 公尺</b>。
      </>
    ),
    ms: 4000,
  },
  { say: <>把 5 個 1 公分都變回真實的大小：每一段都是 20 公尺……</>, sound: { cue: 'step', delay: 1200 }, ms: 3400 },
  {
    say: (
      <>
        5 × 2000 = 10000 公分 = <b>100 公尺</b>，和真實的操場一樣長！
      </>
    ),
  },
];

function Park() {
  return (
    <g>
      <rect width={PARK_W} height={PARK_H} rx="18" fill="#86efac" stroke="#15803d" strokeWidth="6" />
      <rect
        x="60"
        y="40"
        width={PARK_W - 120}
        height={PARK_H - 80}
        rx={(PARK_H - 80) / 2}
        fill="#fca5a5"
        stroke="#b91c1c"
        strokeWidth="5"
      />
      <rect x="100" y="78" width={PARK_W - 200} height={PARK_H - 156} rx={(PARK_H - 156) / 2} fill="#4ade80" />
      <path d={`M${PARK_W / 2} 78 V${PARK_H - 78}`} stroke="#fff" strokeWidth="4" />
      <circle cx={PARK_W / 2} cy={PARK_H / 2} r="22" fill="none" stroke="#fff" strokeWidth="4" />
      {[30, PARK_W - 30].map((x) => (
        <g key={x} transform={`translate(${x} 26)`}>
          <circle r="16" fill="#16a34a" />
          <rect x="-3" y="12" width="6" height="12" fill="#92400e" />
        </g>
      ))}
    </g>
  );
}

export default function MapDemo() {
  return (
    <Demo title="比例尺：地圖上的 5 公分，實際有多長？" steps={steps}>
      {(step) => {
        const onMap = step >= 1;
        const fade = (show: boolean, delay = 0): CSSProperties => ({
          opacity: show ? 1 : 0,
          transition: `opacity 700ms ease ${show ? delay : 0}ms`,
        });
        return (
          <svg
            viewBox="0 0 760 380"
            className="block h-auto w-full"
            role="img"
            aria-label="把操場縮小畫到地圖上，再用比例尺算回真實長度的動畫"
          >
            {/* 地圖紙 */}
            <g style={fade(onMap)}>
              <rect x={MAP_X - 30} y="30" width="270" height="330" rx="10" fill="#fef3c7" stroke="#b45309" strokeWidth="4" />
              <text x={MAP_X + 105} y="68" textAnchor="middle" fontSize="22" fontWeight="900" fill="#78350f">
                學校地圖
              </text>
            </g>

            {/* 真實的操場 → 縮小到地圖上 */}
            <g style={moveTo(onMap ? MAP_X : 20, onMap ? MAP_Y : 70, { scale: onMap ? MAP_SCALE : 1, ms: 1500 })}>
              <Park />
            </g>
            <g style={fade(!onMap)}>
              <path d="M20 335 H620" stroke="#0f172a" strokeWidth="3" />
              <path d="M20 325 v20 M620 325 v20" stroke="#0f172a" strokeWidth="3" />
              <text x="320" y="368" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0f172a">
                實際長 100 公尺
              </text>
            </g>

            {/* 尺：量出 5 公分 */}
            <g style={moveTo(MAP_X, step >= 2 ? MAP_Y + PARK_H * MAP_SCALE + 14 : MAP_Y + 160, { ms: 800, opacity: step >= 2 ? 1 : 0 })}>
              <rect width={5 * CM + 16} height="34" x="-8" fill="#fde047" stroke="#a16207" strokeWidth="2" />
              {Array.from({ length: 6 }, (_, i) => (
                <g key={i}>
                  <path d={`M${i * CM} 0 v14`} stroke="#713f12" strokeWidth="2" />
                  <text x={i * CM} y="30" textAnchor="middle" fontSize="14" fontWeight="700" fill="#713f12">
                    {i}
                  </text>
                </g>
              ))}
              <text x={5 * CM + 12} y="-6" textAnchor="end" fontSize="16" fontWeight="800" fill="#a16207">
                5 公分
              </text>
            </g>

            {/* 比例尺 */}
            <g style={fade(step >= 3)}>
              <text x={MAP_X + 105} y="285" textAnchor="middle" fontSize="20" fontWeight="900" fill="#0f172a">
                比例尺 1 : 2000
              </text>
              <rect x={MAP_X + 10} y="300" width={CM} height="12" fill="#0f172a" />
              <text x={MAP_X + 18 + CM} y="312" fontSize="15" fill="#334155">
                1 公分 = 實際 20 公尺
              </text>
            </g>

            {/* 5 個 1 公分，變回真實大小 */}
            {Array.from({ length: 5 }, (_, i) => {
              const big = step >= 4;
              const x = big ? 20 + i * 88 : MAP_X + i * CM;
              const y = big ? 160 : MAP_Y + PARK_H * MAP_SCALE + 14;
              return (
                <g key={i} style={moveTo(x, y, { scale: big ? 88 / CM : 1, ms: 900, delay: big ? i * 200 : 0, opacity: big ? 1 : 0 })}>
                  <rect width={CM - 2} height="18" rx="3" fill="#38bdf8" stroke="#0369a1" strokeWidth={1.5 * (CM / 88)} />
                  <text x={(CM - 2) / 2} y="13" textAnchor="middle" fontSize={11 * (CM / 88) + 1} fontWeight="800" fill="#fff">
                    20 公尺
                  </text>
                </g>
              );
            })}
            <g style={fade(step >= 4, 1200)}>
              <text x="240" y="140" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0369a1">
                地圖上的每 1 公分 → 實際 20 公尺
              </text>
            </g>

            {step >= 5 && (
              <text x="240" y="240" textAnchor="middle" fontSize="26" fontWeight="900" fill="#0f172a">
                5 × 20 = 100 公尺 ✓
              </text>
            )}
          </svg>
        );
      }}
    </Demo>
  );
}
