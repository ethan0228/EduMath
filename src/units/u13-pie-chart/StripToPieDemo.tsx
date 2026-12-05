// 動畫示範：20 位同學的投票 → 排成用長條表示的百分率 → 彎成一圈 → 圓形圖
import Demo, { ease, moveTo, type DemoStep } from '../../components/Demo';
import { PIE_COLORS } from './pie';

const CATS = [
  { name: '躲避球', n: 8 },
  { name: '跳繩', n: 5 },
  { name: '盪鞦韆', n: 4 },
  { name: '下棋', n: 3 },
];
const TOTAL = 20;
const CELL = 36;
const STRIP_X = (900 - TOTAL * CELL) / 2;
const STRIP_Y = 170;
const CX = 320;
const CY = 190;
const RING = 125;
const R = 140;

// 每位同學屬於哪一類（依類別排好）
const tokenCat: number[] = CATS.flatMap((c, i) => Array.from({ length: c.n }, () => i));

/** 第 j 位同學一開始站的位置：用 j×7 打散，看起來亂亂的 */
function scatter(j: number): [number, number] {
  const p = (j * 7) % TOTAL;
  return [110 + (p % 10) * 75 + (p < 10 ? 0 : 36), 110 + Math.floor(p / 10) * 110 + (p % 3) * 16];
}

function polar(deg: number, r: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180;
  return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
}

function sector(from: number, to: number): string {
  const [x1, y1] = polar(from, R);
  const [x2, y2] = polar(to, R);
  return `M${CX} ${CY} L${x1} ${y1} A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}Z`;
}

const steps: DemoStep[] = [
  { say: <>六年級 <b>20 位</b>同學投票：下課最喜歡什麼活動？每個圓點是一位同學。</>, ms: 3500 },
  { say: <>把投一樣的排在一起，排成一條長條。整條是全部的 <b>100%</b>。</>, ms: 3500 },
  { say: <>每 1 格是 20 人裡的 1 人 = <b>5%</b>。躲避球 8 格 = <b>40%</b>，跳繩 5 格 = <b>25%</b>。</>, ms: 4200 },
  { say: <>把長條<b>彎成一圈</b>，頭尾接起來！</>, ms: 3500 },
  { say: <>一圈是 <b>360°</b>，每格 360° ÷ 20 = <b>18°</b>。塗滿就成了圓形圖。</>, sound: { cue: 'step', delay: 500 }, ms: 4000 },
  {
    say: (
      <>
        跳繩 25% 佔 360° 的四分之一，就是 <b>90°</b>。圓心角 = 百分率 × 360°。
      </>
    ),
  },
];

export default function StripToPieDemo() {
  return (
    <Demo title="用圓形圖表示各項的百分率" steps={steps}>
      {(step) => {
        let acc = 0;
        const ranges = CATS.map((c) => {
          const start = acc;
          acc += c.n;
          return { ...c, start, end: acc };
        });
        return (
          <svg viewBox="0 0 900 380" className="block h-auto w-full" role="img" aria-label="用長條和圓形圖表示同一組資料的百分率">
            {/* 扇形：最後才出現 */}
            {ranges.map((c, i) => (
              <path
                key={c.name}
                d={sector((c.start / TOTAL) * 360, (c.end / TOTAL) * 360)}
                fill={PIE_COLORS[i]}
                stroke="#fff"
                strokeWidth="3"
                opacity={step >= 4 ? 1 : 0}
                style={ease(900, i * 150)}
              />
            ))}

            {/* 長條的外框與標示 */}
            <g opacity={step >= 1 && step <= 2 ? 1 : 0} style={ease(500)}>
              <rect x={STRIP_X - 4} y={STRIP_Y - 22} width={TOTAL * CELL + 8} height="44" rx="8" fill="none" stroke="#334155" strokeWidth="3" />
              <text x={STRIP_X} y={STRIP_Y + 52} fontSize="16" fill="#64748b">
                0%
              </text>
              <text x={STRIP_X + TOTAL * CELL} y={STRIP_Y + 52} textAnchor="end" fontSize="16" fill="#64748b">
                100%
              </text>
            </g>
            {ranges.map((c, i) => (
              <g key={c.name} opacity={step >= 1 && step <= 2 ? 1 : 0} style={ease(500)}>
                <text x={STRIP_X + ((c.start + c.end) / 2) * CELL} y={STRIP_Y - 34} textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">
                  {c.name} {c.n} 人
                </text>
                {step >= 2 && (
                  <text x={STRIP_X + ((c.start + c.end) / 2) * CELL} y={STRIP_Y + 54} textAnchor="middle" fontSize="18" fontWeight="900" fill={PIE_COLORS[i] === '#F0E442' ? '#854d0e' : PIE_COLORS[i]}>
                    {c.n * 5}%
                  </text>
                )}
              </g>
            ))}

            {/* 20 位同學 */}
            {tokenCat.map((cat, j) => {
              let pos: [number, number];
              if (step === 0) pos = scatter(j);
              else if (step <= 2) pos = [STRIP_X + (j + 0.5) * CELL, STRIP_Y];
              else pos = polar((j + 0.5) * 18, RING);
              return (
                <g key={j} style={moveTo(pos[0], pos[1], { ms: 1100, delay: step === 3 ? j * 40 : (j % 5) * 60, opacity: step >= 4 ? 0 : 1 })}>
                  <circle r="16" fill={PIE_COLORS[cat]} stroke="#fff" strokeWidth="3" />
                  <circle cy="-3" r="5" fill="#fff" opacity="0.8" />
                  <path d="M-7 8 q7 -8 14 0" fill="#fff" opacity="0.8" />
                </g>
              );
            })}

            {/* 圓形圖標示 */}
            {step >= 4 &&
              ranges.map((c) => {
                const mid = ((c.start + c.end) / 2 / TOTAL) * 360;
                const [x, y] = polar(mid, R * 0.6);
                return (
                  <g key={c.name}>
                    <text x={x} y={y - 4} textAnchor="middle" fontSize="18" fontWeight="900" fill="#0f172a" stroke="#fff" strokeWidth="5" paintOrder="stroke">
                      {c.name}
                    </text>
                    <text x={x} y={y + 18} textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a" stroke="#fff" strokeWidth="5" paintOrder="stroke">
                      {c.n * 5}%{step >= 5 ? `・${c.n * 18}°` : ''}
                    </text>
                  </g>
                );
              })}
            {step >= 5 && (
              <g>
                <text x="530" y="120" fontSize="20" fontWeight="900" fill="#0f172a">
                  圓心角 = 百分率 × 360°
                </text>
                {ranges.map((c, i) => (
                  <text key={c.name} x="530" y={156 + i * 30} fontSize="17" fill="#334155">
                    {c.name}：{c.n * 5}% × 360° = {c.n * 18}°
                  </text>
                ))}
              </g>
            )}
          </svg>
        );
      }}
    </Demo>
  );
}
