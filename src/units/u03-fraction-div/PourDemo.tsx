// 動畫示範：2 公升果汁倒進每杯 ¾ 公升的杯子，可以倒幾杯？
import Demo, { moveTo, type DemoStep } from '../../components/Demo';
import { F } from '../../components/Frac';

const BLOCK_W = 64;
const BLOCK_H = 28;
const POUR_DURATION = 900;
const POUR_STAGGER = 150;
const N = 8; // 2 公升 = 8 個 ¼ 公升
const PER_CUP = 3; // 一杯 ¾ 公升 = 3 個 ¼ 公升
const CUPS = [270, 430, 590]; // 杯子左邊的 x
const FLOOR = 290; // 杯底、壺底的 y

const steps: DemoStep[] = [
  { say: <>壺裡有 2 公升果汁。每個杯子可以裝 <F n={3} d={4} /> 公升，可以倒滿幾杯？</>, ms: 3500 },
  { say: <>先把果汁用 <F n={1} d={4} /> 公升來量：2 公升就是 <b>8 個 <F n={1} d={4} /></b> 公升。</>, ms: 3500 },
  { say: <>一杯要 <b>3 個 <F n={1} d={4} /></b>，倒滿第 1 杯！</>, sound: { cue: 'pour', delay: POUR_DURATION + 2 * POUR_STAGGER }, ms: 2800 },
  { say: <>再倒 3 個，第 2 杯也滿了！</>, sound: { cue: 'pour', delay: POUR_DURATION + 2 * POUR_STAGGER }, ms: 2800 },
  { say: <>只剩 <b>2 個 <F n={1} d={4} /></b>，第 3 杯裝不滿，只裝了 3 份裡的 2 份，也就是 <F n={2} d={3} /> 杯。</>, sound: { cue: 'pour', delay: POUR_DURATION + POUR_STAGGER }, ms: 4000 },
  {
    say: (
      <>
        所以 2 ÷ <F n={3} d={4} /> = 8 ÷ 3 = <b>2<F n={2} d={3} /> 杯</b>。這就是為什麼可以寫成 2 × <F n={4} d={3} />！
      </>
    ),
    sound: { cue: 'complete' },
  },
];

/** 第 j 個 ¼ 公升（0 = 壺裡最上面那個）在這一步的位置 */
function blockPos(j: number, step: number): [number, number] {
  const cup = Math.floor(j / PER_CUP);
  const slot = j % PER_CUP;
  if (step >= 2 + cup) return [CUPS[cup] + 8, FLOOR - BLOCK_H * (slot + 1)];
  // 還在壺裡：由下往上疊，j 越小越上面
  return [48, FLOOR - BLOCK_H * (N - j)];
}

export default function PourDemo() {
  return (
    <Demo title={<>2 ÷ <F n={3} d={4} />：可以倒幾杯？</>} steps={steps}>
      {(step) => (
        <svg viewBox="0 0 760 330" className="block h-auto w-full" role="img" aria-label="把 2 公升果汁倒進四分之三公升杯子的動畫">
          {/* 壺 */}
          <path d="M40 40 h80 v250 h-80z" fill="#f8fafc" stroke="#64748b" strokeWidth="4" />
          <path d="M120 70 q34 10 30 60 q-4 30 -30 40" fill="none" stroke="#64748b" strokeWidth="6" />
          <text x="80" y="318" textAnchor="middle" fontSize="20" fontWeight="700" fill="#334155">
            2 公升
          </text>

          {/* 杯子 */}
          {CUPS.map((x, c) => (
            <g key={x}>
              <path d={`M${x} ${FLOOR - PER_CUP * BLOCK_H - 14} v${PER_CUP * BLOCK_H + 14} h80 v-${PER_CUP * BLOCK_H + 14}`} fill="#f0f9ff" stroke="#0369a1" strokeWidth="4" />
              {[1, 2].map((k) => (
                <path key={k} d={`M${x} ${FLOOR - k * BLOCK_H} h10 M${x + 70} ${FLOOR - k * BLOCK_H} h10`} stroke="#0369a1" strokeWidth="2" />
              ))}
              <text x={x + 40} y="318" textAnchor="middle" fontSize="20" fontWeight="700" fill="#334155">
                第 {c + 1} 杯
              </text>
              {step >= 2 + c && (
                <text x={x + 40} y={FLOOR - PER_CUP * BLOCK_H - 26} textAnchor="middle" fontSize="22" fontWeight="900" fill={c < 2 ? '#059669' : '#d97706'}>
                  {c < 2 ? '滿了 ✓' : '⅔ 杯'}
                </text>
              )}
            </g>
          ))}
          <text x="510" y="40" textAnchor="middle" fontSize="18" fill="#0369a1">
            每杯 ¾ 公升（3 格）
          </text>

          {/* 8 個 ¼ 公升 */}
          {Array.from({ length: N }, (_, j) => {
            const [x, y] = blockPos(j, step);
            const cut = step >= 1;
            return (
              <g key={j} style={moveTo(x, y, { ms: POUR_DURATION, delay: (j % PER_CUP) * POUR_STAGGER })}>
                <rect width={BLOCK_W} height={BLOCK_H} fill="#fb923c" stroke="#fff" strokeWidth={cut ? 3 : 0} />
                {cut && (
                  <text x={BLOCK_W / 2} y={20} textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">
                    ¼
                  </text>
                )}
              </g>
            );
          })}

          {step >= 5 && (
            <g>
              <text x="510" y="70" textAnchor="middle" fontSize="26" fontWeight="900" fill="#0f172a">
                8 個 ¼ ÷ 每杯 3 個 = 2 杯又 ⅔ 杯
              </text>
            </g>
          )}
        </svg>
      )}
    </Demo>
  );
}
