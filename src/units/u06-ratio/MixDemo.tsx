// 動畫示範：原汁 2 杯＋水 3 杯，和原汁 4 杯＋水 6 杯，哪一壺比較濃？
import Demo, { moveTo, type DemoStep } from '../../components/Demo';
import { F } from '../../components/Frac';

const JUICE = '#f97316';
const WATER = '#bae6fd';
const CUP_W = 38;
const CUP_H = 46;
const UNIT = 19; // 每杯在壺裡的高度
const PITCHER_W = 100;
const PITCHER_BOTTOM = 300;
const PITCHER_H = 10 * UNIT + 16;
const PITCHERS = { A: 500, B: 640 };

/** 把原汁的顏色和水的顏色依濃度混合 */
function mix(juice: number, water: number): string {
  const t = juice + water === 0 ? 0 : juice / (juice + water);
  const a = [0xba, 0xe6, 0xfd];
  const b = [0xf9, 0x73, 0x16];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
}

interface Cup {
  key: string;
  kind: 'juice' | 'water';
  pitcher: 'A' | 'B';
  x: number;
  y: number;
  pourAt: number; // 第幾步倒進壺裡
  order: number;
}

const cups: Cup[] = [
  ...[0, 1].map((i) => ({ key: `aj${i}`, kind: 'juice' as const, pitcher: 'A' as const, x: 30 + i * 48, y: 70, pourAt: 1, order: i })),
  ...[0, 1, 2].map((i) => ({ key: `aw${i}`, kind: 'water' as const, pitcher: 'A' as const, x: 150 + i * 48, y: 70, pourAt: 2, order: i })),
  ...[0, 1, 2, 3].map((i) => ({
    key: `bj${i}`,
    kind: 'juice' as const,
    pitcher: 'B' as const,
    x: 30 + i * 44,
    y: 220,
    pourAt: 3,
    order: i,
  })),
  ...[0, 1, 2, 3, 4, 5].map((i) => ({
    key: `bw${i}`,
    kind: 'water' as const,
    pitcher: 'B' as const,
    x: 200 + i * 44,
    y: 220,
    pourAt: 4,
    order: i,
  })),
];

/** 每一步之後，各壺裡有幾杯原汁、幾杯水 */
function contents(p: 'A' | 'B', step: number) {
  const inside = cups.filter((c) => c.pitcher === p && step >= c.pourAt);
  return { juice: inside.filter((c) => c.kind === 'juice').length, water: inside.filter((c) => c.kind === 'water').length };
}

const steps: DemoStep[] = [
  {
    say: (
      <>
        A 壺要倒 <b>原汁 2 杯、水 3 杯</b>；B 壺要倒 <b>原汁 4 杯、水 6 杯</b>。哪一壺比較濃？
      </>
    ),
    ms: 3800,
  },
  { say: <>先把 2 杯原汁倒進 A 壺。</>, sound: { cue: 'pour', delay: 1080 }, ms: 2600 },
  {
    say: (
      <>
        再倒 3 杯水。A 壺的原汁和水是 <b>2 : 3</b>。
      </>
    ),
    ms: 3000,
  },
  { say: <>B 壺倒 4 杯原汁……</>, ms: 2600 },
  {
    say: (
      <>
        再倒 6 杯水。B 壺是 <b>4 : 6</b>。看看顏色，一模一樣！
      </>
    ),
    ms: 3600,
  },
  {
    say: (
      <>
        4 : 6 就是 2 : 3 的<b>每一項都 × 2</b>，所以一樣濃：<b>2 : 3 = 4 : 6</b>，比值都是 <F n={2} d={3} />。
      </>
    ),
  },
];

function CupShape({ kind }: { kind: 'juice' | 'water' }) {
  return (
    <g>
      <path d={`M0 0 L4 ${CUP_H} H${CUP_W - 4} L${CUP_W} 0`} fill="#f8fafc" stroke="#475569" strokeWidth="3" />
      <path d={`M2 10 L5 ${CUP_H - 2} H${CUP_W - 5} L${CUP_W - 2} 10z`} fill={kind === 'juice' ? JUICE : WATER} />
    </g>
  );
}

export default function MixDemo() {
  return (
    <Demo title="調果汁：2 : 3 和 4 : 6 哪一壺比較濃？" steps={steps}>
      {(step) => (
        <svg viewBox="0 0 780 350" className="block h-auto w-full" role="img" aria-label="把原汁和水倒進兩個壺裡比較濃度的動畫">
          <text x="30" y="55" fontSize="20" fontWeight="800" fill="#334155">
            A 壺要倒：
          </text>
          <text x="30" y="205" fontSize="20" fontWeight="800" fill="#334155">
            B 壺要倒：
          </text>

          {/* 兩個壺 */}
          {(['A', 'B'] as const).map((p) => {
            const x = PITCHERS[p];
            const { juice, water } = contents(p, step);
            const h = (juice + water) * UNIT;
            return (
              <g key={p}>
                <rect
                  x={x + 4}
                  y={PITCHER_BOTTOM - h}
                  width={PITCHER_W - 8}
                  height={h}
                  style={{ fill: mix(juice, water), transition: 'all 900ms ease-in-out 500ms' }}
                />
                <path
                  d={`M${x} ${PITCHER_BOTTOM - PITCHER_H} V${PITCHER_BOTTOM} H${x + PITCHER_W} V${PITCHER_BOTTOM - PITCHER_H}`}
                  fill="none"
                  stroke="#475569"
                  strokeWidth="4"
                />
                <text x={x + PITCHER_W / 2} y={PITCHER_BOTTOM + 30} textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
                  {p} 壺
                </text>
                <text
                  x={x + PITCHER_W / 2}
                  y={PITCHER_BOTTOM - PITCHER_H - 14}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="800"
                  fill="#9a3412"
                >
                  {juice + water > 0 ? `${juice} : ${water}` : ''}
                </text>
              </g>
            );
          })}

          {/* 倒完的杯子在原位留下淡淡的空杯，讓旁邊的標示還看得懂 */}
          {cups.map((c) =>
            step >= c.pourAt ? (
              <g key={`ghost-${c.key}`} transform={`translate(${c.x} ${c.y})`} opacity="0.2">
                <CupShape kind={c.kind} />
              </g>
            ) : null,
          )}

          {/* 杯子：倒的時候飛到壺口上方、傾斜，然後消失 */}
          {cups.map((c) => {
            const poured = step >= c.pourAt;
            const px = PITCHERS[c.pitcher] + 30;
            return (
              <g
                key={c.key}
                style={moveTo(poured ? px : c.x, poured ? 30 : c.y, {
                  rotate: poured ? 70 : 0,
                  ms: 800,
                  delay: c.order * 180,
                  opacity: poured ? 0 : 1,
                })}
              >
                <CupShape kind={c.kind} />
              </g>
            );
          })}

          {/* 杯子旁的標示 */}
          <g fontSize="16" fill="#64748b">
            <text x="30" y="140">
              原汁
            </text>
            <text x="150" y="140">
              水
            </text>
            <text x="30" y="290">
              原汁
            </text>
            <text x="200" y="290">
              水
            </text>
          </g>

          {step >= 5 && (
            <g>
              <text x={PITCHERS.B - 20} y="30" textAnchor="middle" fontSize="26" fontWeight="900" fill="#059669">
                一樣濃！
              </text>
              <text x="200" y="335" textAnchor="middle" fontSize="24" fontWeight="900" fill="#0f172a">
                2 : 3 = 4 : 6（每一項 × 2）
              </text>
            </g>
          )}
        </svg>
      )}
    </Demo>
  );
}
