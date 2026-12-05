// 動畫示範：兩隻青蛙一隻每次跳 4 格、一隻每次跳 6 格，第一次落在同一格就是最小公倍數
import Demo, { ease, moveTo, type DemoStep } from '../../components/Demo';

const UNIT = 28; // 每一格的寬
const X0 = 50; // 0 的位置
const MAX = 24;

const FROGS = [
  { name: '跳跳', jump: 4, color: '#22c55e', dark: '#15803d', lane: 115, pos: [0, 4, 8, 12, 24] },
  { name: '蹦蹦', jump: 6, color: '#a78bfa', dark: '#6d28d9', lane: 245, pos: [0, 6, 12, 12, 24] },
];

const steps: DemoStep[] = [
  { say: <>青蛙「跳跳」每次跳 <b>4 格</b>，青蛙「蹦蹦」每次跳 <b>6 格</b>，兩隻都從 0 出發。牠們會在哪一格碰面？</>, ms: 3800 },
  { say: <>各跳一次：跳跳到 4，蹦蹦到 6。還沒碰面。</>, sound: { cue: 'step', delay: 1000 }, ms: 3000 },
  { say: <>再跳一次：跳跳到 8，蹦蹦到 12。蹦蹦先在 12 等一下……</>, ms: 3200 },
  {
    say: (
      <>
        跳跳再跳一次，也到 12，碰面了！12 是 4 的倍數，也是 6 的倍數，而且是最小的那個：<b>4 和 6 的最小公倍數是 12</b>。
      </>
    ),
    ms: 4500,
  },
  { say: <>一直跳下去，下一次碰面在 <b>24</b>。公倍數 12、24、36……都是最小公倍數 12 的倍數！</> },
];

function Frog({ color, dark }: { color: string; dark: string }) {
  // 以腳底中心為原點
  return (
    <g>
      <ellipse cx="0" cy="-16" rx="20" ry="15" fill={color} stroke={dark} strokeWidth="3" />
      <circle cx="-9" cy="-31" r="7" fill="#fff" stroke={dark} strokeWidth="3" />
      <circle cx="9" cy="-31" r="7" fill="#fff" stroke={dark} strokeWidth="3" />
      <circle cx="-8" cy="-31" r="3" fill="#0f172a" />
      <circle cx="10" cy="-31" r="3" fill="#0f172a" />
      <path d="M-7 -14 q7 6 14 0" stroke={dark} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M-20 -2 h10 M10 -2 h10" stroke={dark} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

const xOf = (n: number) => X0 + n * UNIT;

export default function FrogDemo() {
  return (
    <Demo title="兩隻青蛙在哪裡碰面？" steps={steps}>
      {(step) => (
        <svg viewBox="0 0 780 320" className="block h-auto w-full" role="img" aria-label="兩隻青蛙分別每次跳 4 格和 6 格，在 12 碰面的動畫">
          {/* 共同落點：兩隻都到過才亮起來 */}
          {[12, 24].map((n) => {
            const met = FROGS.every((f) => f.pos[step] >= n);
            return (
              <g key={n} opacity={met ? 1 : 0} style={ease(600, 600)}>
                <rect x={xOf(n) - 20} y="40" width="40" height="240" rx="12" fill="#fde68a" />
                <text x={xOf(n)} y="32" textAnchor="middle" fontSize="20" fontWeight="900" fill="#b45309">
                  {n === 12 ? '★ 最小公倍數' : '公倍數'}
                </text>
              </g>
            );
          })}

          {FROGS.map((f) => {
            const landings = Array.from({ length: MAX / f.jump }, (_, i) => (i + 1) * f.jump);
            const here = f.pos[step];
            return (
              <g key={f.name}>
                {/* 數線 */}
                <line x1={X0} y1={f.lane} x2={xOf(MAX) + 10} y2={f.lane} stroke="#475569" strokeWidth="3" />
                {Array.from({ length: MAX + 1 }, (_, n) => (
                  <g key={n}>
                    <line x1={xOf(n)} y1={f.lane - 5} x2={xOf(n)} y2={f.lane + 5} stroke="#475569" strokeWidth="2" />
                    <text x={xOf(n)} y={f.lane + 26} textAnchor="middle" fontSize="15" fill={n % f.jump === 0 ? f.dark : '#94a3b8'} fontWeight={n % f.jump === 0 ? 800 : 400}>
                      {n}
                    </text>
                  </g>
                ))}
                {/* 跳過的弧線與腳印 */}
                {landings.map((n) => (
                  <g key={n} opacity={here >= n ? 1 : 0} style={ease(500, 500)}>
                    <path
                      d={`M${xOf(n - f.jump)} ${f.lane - 6} Q${xOf(n - f.jump / 2)} ${f.lane - 70} ${xOf(n)} ${f.lane - 6}`}
                      fill="none"
                      stroke={f.color}
                      strokeWidth="3"
                      strokeDasharray="6 6"
                    />
                    <circle cx={xOf(n)} cy={f.lane} r="7" fill={f.color} stroke={f.dark} strokeWidth="2" />
                  </g>
                ))}
                <text x={X0 - 8} y={f.lane - 50} fontSize="18" fontWeight="800" fill={f.dark}>
                  {f.name}：每次 {f.jump} 格
                </text>
                <g style={moveTo(xOf(here), f.lane - 4, { ms: 1000 })}>
                  <Frog color={f.color} dark={f.dark} />
                </g>
              </g>
            );
          })}
        </svg>
      )}
    </Demo>
  );
}
